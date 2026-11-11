// Fictitious applicants for mock data. Deterministic so tests and demos are stable.
const FIRST_NAMES = ['Ana', 'Ben', 'Cleo', 'Dario', 'Elena', 'Femi', 'Grace', 'Hugo', 'Iris', 'Jonah', 'Kira', 'Liam'];
const LAST_NAMES = ['Rivera', 'Okafor', 'Nakamura', 'Lindqvist', 'Moreau', 'Haddad', 'Kowalski', 'Tan', 'Silva', 'Brennan'];

const pad = (n, width) => String(n).padStart(width, '0');

/**
 * @param {number} n - 1-based sequence number; also seeds IDs, so pass a different
 *   base per file to avoid the same people across files.
 */
export function mockPerson(n) {
    const firstName = FIRST_NAMES[n % FIRST_NAMES.length];
    const lastName = LAST_NAMES[(n * 7) % LAST_NAMES.length];
    return {
        sisId: `9106${pad(n, 5)}`,
        refId: `6${pad(n * 37, 8)}`,
        applicationId: `7${pad(n * 53, 8)}`,
        firstName,
        lastName,
        netId: `${firstName}.${lastName}${n}@example.edu`.toLowerCase(),
        email: `${firstName}.${lastName}${n}@example.com`.toLowerCase(),
    };
}

export const pendingRow = (row) => ({ ...row, bannerData: null, result: { status: 'pending', message: null } });
