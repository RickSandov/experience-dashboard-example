import { APPLICATION_FIELD_GROUPS } from '../domain/applicationFieldGroups.js';
import { mockPerson } from './mockPeople.js';

const EMPTY_ROW = Object.freeze(Object.fromEntries(
    APPLICATION_FIELD_GROUPS.flatMap((group) => group.fields).map((field) => [field, ''])
));

const PROGRAMS = [
    { academicProgram: 'BS', degree: 'BS', intendedMajor: 'AT32', department: 'DHSC', majorDesc: 'Health Sciences 3+2' },
    { academicProgram: 'BS', degree: 'BS', intendedMajor: 'PS24', department: 'DPH', majorDesc: 'Public Health' },
    { academicProgram: 'BA', degree: 'BA', intendedMajor: 'EN10', department: 'DENG', majorDesc: 'English' },
];

function fileRowFor(n) {
    const person = mockPerson(n);
    const program = PROGRAMS[n % PROGRAMS.length];
    return {
        ...EMPTY_ROW,
        sisId: person.sisId, refPersonId: person.refId, applicationId: person.applicationId, une_user_id: `u${n}`,
        nameType: 'legal', firstName: person.firstName, lastName: person.lastName, preferred: person.firstName,
        gender: 'F', genderMarker: 'F', hispanic: '0', race: 'White', citizenshipStatus: 'US', deceased: 'No',
        emailAddress: person.email, mobilePhone: `+1 207-555-${String(1000 + n).slice(-4)}`,
        permanentStreet1: `${10 + n} Example Rd`, permanentCity: 'Portland', permanentRegion: 'ME', permanentPostal: '04101', permanentCountry: 'USA',
        mailingStreet1: `${10 + n} Example Rd`, mailingCity: 'Portland', mailingRegion: 'ME', mailingPostal: '04101', mailingCountry: 'USA',
        parent1Type: 'M', parent1FirstName: 'Pat', parent1LastName: person.lastName, parent1Deceased: 'No', firstGen: n % 2 ? 'FGEN' : '',
        applSubmitted: '2026-10-18', applTerm: '202820', studentType: 'B', level: 'UG',
        academicProgram: program.academicProgram, degree: program.degree, intendedMajor: program.intendedMajor, department: program.department,
        campus: 'U', college: 'NE', site: '1', applStatus: 'D', applStatusDate: '20261102', admitType: '01', fullPartTime: 'F', residence: 'R',
        faMeritAwardAmount: '24000', highSchoolGPA: '3.67',
        school1Institution: 'Example High School', school1Type: 'H', school1Code: '999998',
        instFlag1: 'Y', instData1: '12000',
    };
}

function bannerFor(fileRow, n, majorCode = fileRow.intendedMajor) {
    const program = PROGRAMS.find((p) => p.intendedMajor === fileRow.intendedMajor) ?? PROGRAMS[0];
    return {
        id: String(270000 + n), admissionApplicationsId: `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`,
        bannerId: fileRow.sisId, applicationNumber: '1', applicationTermCode: fileRow.applTerm,
        applicationStatusCode: 'D', applicationStatusDate: '2026-11-09', applicationDecisionCode: '00', applicationDecisionDate: '2026-11-09',
        admitCode: fileRow.admitType, studentTypeCode: fileRow.studentType, residencyCode: fileRow.residence, outstandingRequirement: 'Y',
        curricula: [{
            priorityNo: '1', curriculaTermCode: fileRow.applTerm, termCodeCatalog: fileRow.applTerm,
            levelCode: fileRow.level, levelDesc: 'Undergraduate', campusCode: fileRow.campus, campusDesc: 'Main Campus',
            collegeCode: fileRow.college, collegeDesc: 'Example College', degreeCode: fileRow.degree, degreeDesc: 'Bachelor',
            program: fileRow.academicProgram, programDesc: 'Bachelor Program',
            fieldsOfStudy: [{
                fieldOfStudyType: 'MAJOR', fieldOfStudyCode: majorCode, fieldOfStudyDesc: program.majorDesc,
                fieldOfStudyPriorityNo: '1', fieldOfStudyTermCode: fileRow.applTerm,
                departmentCode: fileRow.department, departmentDesc: 'Example Department',
            }],
        }],
    };
}

/**
 * Rows of a processed applications file. Row variety by position (1-based, mod 10):
 * 3 mismatch (Banner major differs), 5 notFound, 7 error, 9 unknown status, else processed.
 */
export function applicationsRows(seed, count) {
    return Array.from({ length: count }, (_, index) => {
        const rowNumber = index + 1;
        const n = seed + rowNumber;
        const fileRow = fileRowFor(n);
        const kind = rowNumber % 10;
        if (kind === 3) return { rowNumber, fileRow, bannerData: bannerFor(fileRow, n, 'BIO1'), result: { status: 'mismatch', message: 'Major in Banner differs from the file.' } };
        if (kind === 5) return { rowNumber, fileRow, bannerData: null, result: { status: 'notFound', message: 'No admission application found in Banner.' } };
        if (kind === 7) return { rowNumber, fileRow, bannerData: null, result: { status: 'error', message: 'Banner API timed out.' } };
        if (kind === 9) return { rowNumber, fileRow, bannerData: bannerFor(fileRow, n), result: { status: 'retrying', message: null } };
        return { rowNumber, fileRow, bannerData: bannerFor(fileRow, n), result: { status: 'processed', message: null } };
    });
}
