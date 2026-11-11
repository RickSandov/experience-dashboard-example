import {
    StatusLabel,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    Typography,
    makeStyles,
} from '@ellucian/react-design-system/core';
import { spacing400 } from '@ellucian/react-design-system/core/styles/tokens';

import KeyValueTable from './KeyValueTable';
import RecordsTable from './RecordsTable';
import { compareApplication } from '../../../domain/compareApplication';
import { displayValue } from '../../../domain/format';
import { emptyBannerMessage } from '../../../domain/rowDetail';
import {
    applicationSummaryEntries,
    curriculumColumns,
    differenceCount,
    fieldOfStudyColumns,
} from '../../../domain/applicationDetail';

const useStyles = makeStyles({ name: 'ApplicationBannerPanel' })(() => ({
    panel: {
        display: 'flex',
        flexDirection: 'column',
        gap: spacing400,
    },
    tableWrapper: {
        overflowX: 'auto',
    },
}));

/**
 * ApplicationBannerPanel
 *
 * Banner tab of an applications row: the File vs Banner comparison (differences flagged),
 * the admission application fields, and the curricula with their fields of study.
 *
 * @param {Object} props
 * @param {Object} props.row - RowEnvelope of an applications file
 */
const ApplicationBannerPanel = ({ row }) => {
    const { classes } = useStyles();
    const banner = row.bannerData;

    if (banner == null) {
        return <Typography>{emptyBannerMessage(row.result?.status)}</Typography>;
    }

    const comparison = compareApplication(row.fileRow, banner);
    const differences = differenceCount(row.fileRow, banner);
    const curricula = banner.curricula ?? [];

    return (
        <div className={classes.panel}>
            <Typography variant="h3">
                File vs Banner ({differences === 0 ? 'no differences' : `${differences} difference${differences === 1 ? '' : 's'}`})
            </Typography>
            <div className={classes.tableWrapper}>
                <Table aria-label="File vs Banner">
                    <TableHead>
                        <TableRow>
                            <TableCell>Field</TableCell>
                            <TableCell>File</TableCell>
                            <TableCell>Banner</TableCell>
                            <TableCell>Check</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {comparison.map((item) => (
                            <TableRow key={item.field}>
                                <TableCell component="th" scope="row">{item.label}</TableCell>
                                <TableCell>{displayValue(item.fileValue)}</TableCell>
                                <TableCell>{displayValue(item.bannerValue)}</TableCell>
                                <TableCell>
                                    {item.differs ? <StatusLabel text="Differs" type="error" /> : <StatusLabel text="Same" type="success" />}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            <Typography variant="h3">Admission application</Typography>
            <KeyValueTable entries={applicationSummaryEntries(banner)} label="Admission application" />

            <Typography variant="h3">Curricula</Typography>
            {curricula.length === 0 ? (
                <Typography>No curricula in Banner.</Typography>
            ) : (
                <>
                    <div className={classes.tableWrapper}>
                        <RecordsTable records={curricula} columns={curriculumColumns(curricula)} label="Curricula" />
                    </div>
                    {curricula.map((curriculum, index) => (
                        // Curricula have no id; priorityNo may repeat, so position is the key.
                        // eslint-disable-next-line react/no-array-index-key
                        <div key={index} className={classes.tableWrapper}>
                            <Typography variant="h4">
                                Fields of study, curriculum {displayValue(curriculum.priorityNo ?? index + 1)}
                            </Typography>
                            {(curriculum.fieldsOfStudy ?? []).length === 0 ? (
                                <Typography>No fields of study.</Typography>
                            ) : (
                                <RecordsTable
                                    records={curriculum.fieldsOfStudy}
                                    columns={fieldOfStudyColumns(curriculum.fieldsOfStudy)}
                                    label={`Fields of study, curriculum ${displayValue(curriculum.priorityNo ?? index + 1)}`}
                                />
                            )}
                        </div>
                    ))}
                </>
            )}
        </div>
    );
};

export default ApplicationBannerPanel;
