import { Table, TableBody, TableCell, TableRow } from '@ellucian/react-design-system/core';

/**
 * KeyValueTable
 *
 * Semantic two-column table of [field, text] pairs (see keyValueEntries in
 * src/domain/rowDetail.js, which already drops redacted fields).
 *
 * @param {Object} props
 * @param {[string, string][]} props.entries
 * @param {string} props.label - accessible table name
 */
const KeyValueTable = ({ entries, label }) => (
    <Table aria-label={label}>
        <TableBody>
            {entries.map(([field, text]) => (
                <TableRow key={field}>
                    <TableCell component="th" scope="row">{field}</TableCell>
                    <TableCell>{text}</TableCell>
                </TableRow>
            ))}
        </TableBody>
    </Table>
);

export default KeyValueTable;
