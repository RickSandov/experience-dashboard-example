const firstCurriculum = (banner) => banner.curricula?.[0] ?? {};
const majorOf = (banner) => (firstCurriculum(banner).fieldsOfStudy ?? [])
    .find((fieldOfStudy) => fieldOfStudy.fieldOfStudyType === 'MAJOR')?.fieldOfStudyCode;

/** fileRow field → Banner value, in display order (spec § RowDetailPage, File vs Banner). */
const COMPARED_FIELDS = Object.freeze([
    { field: 'applTerm', label: 'Term', banner: (b) => b.applicationTermCode },
    { field: 'studentType', label: 'Student type', banner: (b) => b.studentTypeCode },
    { field: 'admitType', label: 'Admit type', banner: (b) => b.admitCode },
    { field: 'residence', label: 'Residence', banner: (b) => b.residencyCode },
    { field: 'level', label: 'Level', banner: (b) => firstCurriculum(b).levelCode },
    { field: 'academicProgram', label: 'Program', banner: (b) => firstCurriculum(b).program },
    { field: 'degree', label: 'Degree', banner: (b) => firstCurriculum(b).degreeCode },
    { field: 'college', label: 'College', banner: (b) => firstCurriculum(b).collegeCode },
    { field: 'campus', label: 'Campus', banner: (b) => firstCurriculum(b).campusCode },
    { field: 'intendedMajor', label: 'Major', banner: majorOf },
]);

const clean = (value) => String(value ?? '').trim();

/**
 * Side-by-side comparison of the key application fields between the Slate file row and
 * the Banner admission application. Values are compared trimmed; returns [] when there
 * is no Banner data (pending or not found).
 * @param {Record<string, string>} fileRow
 * @param {object|null} banner - BannerAdmissionApplication
 * @returns {{ field: string, label: string, fileValue: string, bannerValue: string, differs: boolean }[]}
 */
export function compareApplication(fileRow, banner) {
    if (banner == null) return [];
    return COMPARED_FIELDS.map(({ field, label, banner: read }) => {
        const fileValue = clean(fileRow?.[field]);
        const bannerValue = clean(read(banner));
        return { field, label, fileValue, bannerValue, differs: fileValue !== bannerValue };
    });
}
