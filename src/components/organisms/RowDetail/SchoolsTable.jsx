import { Table, TableBody, TableCell, TableHead, TableRow } from '@ellucian/react-design-system/core';

import { SCHOOL_COLUMNS } from '../../../domain/applicationFieldGroups';
import { schoolRows } from '../../../domain/applicationDetail';

/**
 * SchoolsTable
 *
 * The school1..school5 blocks of an applications row as a five-row table, empty schools
 * included, so every school column of the file is visible.
 *
 * @param {Object} props
 * @param {Record<string, string>} props.fileRow
 */
const SchoolsTable = ({ fileRow }) => (
    <Table aria-label="Schools">
        <TableHead>
            <TableRow>
                <TableCell>School</TableCell>
                {SCHOOL_COLUMNS.map(({ suffix, label }) => (
                    <TableCell key={suffix}>{label}</TableCell>
                ))}
            </TableRow>
        </TableHead>
        <TableBody>
            {schoolRows(fileRow).map(({ number, cells }) => (
                <TableRow key={number}>
                    <TableCell component="th" scope="row">{number}</TableCell>
                    {cells.map((text, index) => (
                        <TableCell key={SCHOOL_COLUMNS[index].suffix}>{text}</TableCell>
                    ))}
                </TableRow>
            ))}
        </TableBody>
    </Table>
);

export default SchoolsTable;
