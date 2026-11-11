import {
    StatusLabel,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
} from '@ellucian/react-design-system/core';

import { matchLabel } from '../../../domain/matchers';
import { fieldText, matchMarker, recordColumns } from '../../../domain/rowDetail';

/**
 * BannerRecordsTable
 *
 * Every Banner record returned for a row (SARADAP applications, deposits), with every
 * field as a column (spec D5). A leading Match column marks the record the matcher
 * inferred, or the candidates when it is ambiguous; nothing is hidden.
 *
 * @param {Object} props
 * @param {object[]} props.records
 * @param {string[]} props.preferredColumns - fields shown first
 * @param {{ status: string, indexes: number[] }} props.match - matcher result for the row
 * @param {string} props.label - accessible table name
 */
const BannerRecordsTable = ({ records, preferredColumns, match, label }) => {
    const columns = recordColumns(records, preferredColumns);

    return (
        <Table aria-label={`${label}: ${matchLabel(match.status)}`}>
            <TableHead>
                <TableRow>
                    <TableCell>Match</TableCell>
                    {columns.map((column) => (
                        <TableCell key={column}>{column}</TableCell>
                    ))}
                </TableRow>
            </TableHead>
            <TableBody>
                {records.map((record, index) => {
                    const marker = matchMarker(match, index);
                    return (
                        // Banner records have no shared id field, so position is the key.
                        // eslint-disable-next-line react/no-array-index-key
                        <TableRow key={index}>
                            <TableCell>{marker ? <StatusLabel text={marker.text} type={marker.type} /> : null}</TableCell>
                            {columns.map((column) => (
                                <TableCell key={column}>{fieldText(record[column])}</TableCell>
                            ))}
                        </TableRow>
                    );
                })}
            </TableBody>
        </Table>
    );
};

export default BannerRecordsTable;
