import { Table, TableBody, TableCell, TableHead, TableRow } from '@ellucian/react-design-system/core';

import { fieldText } from '../../../domain/rowDetail';

/**
 * RecordsTable
 *
 * Plain table of records, one column per field name (columns come from recordColumns,
 * which already excludes redacted fields; values go through fieldText).
 *
 * @param {Object} props
 * @param {object[]} props.records
 * @param {string[]} props.columns
 * @param {string} props.label - accessible table name
 */
const RecordsTable = ({ records, columns, label }) => (
    <Table aria-label={label}>
        <TableHead>
            <TableRow>
                {columns.map((column) => (
                    <TableCell key={column}>{column}</TableCell>
                ))}
            </TableRow>
        </TableHead>
        <TableBody>
            {records.map((record, index) => (
                // Records have no shared id field, so position is the key.
                // eslint-disable-next-line react/no-array-index-key
                <TableRow key={index}>
                    {columns.map((column) => (
                        <TableCell key={column}>{fieldText(record[column])}</TableCell>
                    ))}
                </TableRow>
            ))}
        </TableBody>
    </Table>
);

export default RecordsTable;
