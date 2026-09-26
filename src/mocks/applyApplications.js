export default [
    {
        id: '5bd3e081-9abd-47c2-a8fb-70a6e68d870b',
        name: {
            firstName: 'John',
            lastName: 'Smith',
        },
        externalId: 'EXT-12345',
        source: 'Online',
        templateSourceCode: 'ONLINE_APP',
        submissionConfirmationCode: 'CONF-20260801-001',
        status: 'COMPLETE',
        person: {
            id: 'PERSON-001',
            erpId: {
                identifier: '67890',
            },
        },
        personQuery: {
            id: 'PQ-001',
        },
        alternativeCredentials: [
            {
                type: 'SLAT',
                value: 'SLATE-12345',
            },
        ],
        enrollment: {
            studentType: 'Freshman',
            academicPeriod: '202409',
            academicPrograms: ['BSCS'],
            major: 'Computer Science',
            academicLevel: 'Undergraduate',
            admissionType: 'Freshman Admission',
            applicationType: 'Freshman',
        },
        transferJobs: [
            {
                runId: 'RUN-001',
                runDate: '2026-09-01T10:00:00Z',
                pipeline: 'SLATE-APS-Banner',
                log: [
                    {
                        resource: 'admission-application',
                        success: true,
                        error: 'Application created successfully',
                    },
                ],
            },
        ],
    },
    {
        id: 'a1b2c3d4-e5f6-47a8-b9c0-d1e2f3a4b5c6',
        name: {
            firstName: 'Jane',
            lastName: 'Doe',
        },
        externalId: 'EXT-12346',
        source: 'Paper',
        templateSourceCode: 'PAPER_APP',
        submissionConfirmationCode: 'CONF-20260802-002',
        status: 'STARTED',
        person: {
            id: 'PERSON-002',
            erpId: {
                identifier: null,
            },
        },
        personQuery: {
            id: 'PQ-002',
        },
        alternativeCredentials: [
            {
                type: 'SLAT',
                value: 'SLATE-12346',
            },
        ],
        enrollment: {
            studentType: 'Freshman',
            academicPeriod: '202409',
            academicPrograms: ['BAENG'],
            major: 'English',
            academicLevel: 'Undergraduate',
            admissionType: 'Freshman Admission',
            applicationType: 'Freshman',
        },
        transferJobs: [],
    },
    {
        id: 'b2c3d4e5-f6a7-48b9-c0d1-e2f3a4b5c6d7',
        name: {
            firstName: 'Michael',
            lastName: 'Johnson',
        },
        externalId: 'EXT-12347',
        source: 'Online',
        templateSourceCode: 'ONLINE_APP',
        submissionConfirmationCode: 'CONF-20260803-003',
        status: 'PENDING',
        person: {
            id: 'PERSON-003',
            erpId: {
                identifier: null,
            },
        },
        personQuery: {
            id: 'PQ-003',
        },
        alternativeCredentials: [
            {
                type: 'SLAT',
                value: 'SLATE-12347',
            },
        ],
        enrollment: {
            studentType: 'Transfer',
            academicPeriod: '202409',
            academicPrograms: ['BSMATH'],
            major: 'Mathematics',
            academicLevel: 'Undergraduate',
            admissionType: 'Transfer Admission',
            applicationType: 'Transfer',
        },
        transferJobs: [
            {
                runId: 'RUN-002',
                runDate: '2026-09-02T11:30:00Z',
                pipeline: 'SLATE-APS-Banner',
                log: [
                    {
                        resource: 'person-lookup',
                        success: true,
                        error: 'Duplicate person found, linking to existing record',
                    },
                ],
            },
        ],
    },
    {
        id: 'c3d4e5f6-a7b8-49ca-d1e2-f3a4b5c6d7e8',
        name: {
            firstName: 'Sarah',
            lastName: 'Williams',
        },
        externalId: 'EXT-12348',
        source: 'Online',
        templateSourceCode: 'ONLINE_APP',
        submissionConfirmationCode: 'CONF-20260804-004',
        status: 'INTEGRATION_ERROR',
        person: {
            id: 'PERSON-004',
            erpId: {
                identifier: null,
            },
        },
        personQuery: {
            id: 'PQ-004',
        },
        alternativeCredentials: [
            {
                type: 'SLAT',
                value: 'SLATE-12348',
            },
        ],
        enrollment: {
            studentType: 'Freshman',
            academicPeriod: '202409',
            academicPrograms: ['BSBIO'],
            major: 'Biology',
            academicLevel: 'Undergraduate',
            admissionType: 'Freshman Admission',
            applicationType: 'Freshman',
        },
        transferJobs: [
            {
                runId: 'RUN-003',
                runDate: '2026-09-03T14:15:00Z',
                pipeline: 'SLATE-APS-Banner',
                log: [
                    {
                        resource: 'banner-sync',
                        success: false,
                        error: 'Failed to sync application to Banner: Invalid admission status code',
                    },
                ],
            },
        ],
    },
];
