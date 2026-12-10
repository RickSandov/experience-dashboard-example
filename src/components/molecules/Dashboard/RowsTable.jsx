import { useHistory } from 'react-router-dom';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    TextLink,
} from '@ellucian/react-design-system/core';

import StatusBadge from './StatusBadge';
import { matchLabel } from '../../../domain/matchers';
import { fieldText } from '../../../domain/rowDetail';
import { contextSearch, rowPath } from '../../../pages/routes';

/**
 * RowsTable
 *
 * One page of a file's rows, with the columns from the type config. The row number
 * links to the row detail page; `result` columns render a StatusBadge and `match`
 * columns the matcher label.
 *
 * @param {Object} props
 * @param {Object} props.config - file type config
 * @param {string} props.fileName
 * @param {Array} props.rows - RowEnvelope[]
 * @param {{ levelCode?: string, status?: string }} [props.context] - file context kept in row links
 */
const RowsTable = ({ config, fileName, rows, context }) => {
    const history = useHistory();

    const renderCell = (column, row) => {
        const value = column.value(row);
        if (column.id === 'rowNumber') {
            const to = { pathname: rowPath(config.type, fileName, row.rowNumber), search: contextSearch(context) };
            return (
                <TextLink
                    href={history.createHref(to)}
                    onClick={(event) => {
                        event.preventDefault();
                        history.push(to);
                    }}
                    aria-label={`Open row ${row.rowNumber}`}
                >
                    {row.rowNumber}
                </TextLink>
            );
        }
        if (column.kind === 'result') return <StatusBadge status={value} />;
        if (column.kind === 'match') return matchLabel(value);
        return fieldText(value, column.id);
    };

    return (
        <Table aria-label={`Rows of ${fileName}`}>
            <TableHead>
                <TableRow>
                    {config.rowColumns.map((column) => (
                        <TableCell key={column.id}>{column.header}</TableCell>
                    ))}
                </TableRow>
            </TableHead>
            <TableBody>
                {rows.map((row) => (
                    <TableRow key={row.rowNumber}>
                        {config.rowColumns.map((column) => (
                            <TableCell key={column.id}>{renderCell(column, row)}</TableCell>
                        ))}
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
};

export default RowsTable;
