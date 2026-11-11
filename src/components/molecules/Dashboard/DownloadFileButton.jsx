import {
    Alert,
    CircularProgress,
    IconButton,
    INLINE_VARIANT,
    makeStyles,
} from '@ellucian/react-design-system/core';
import { spacing200 } from '@ellucian/react-design-system/core/styles/tokens';
import { Download } from '@ellucian/ds-icons/lib';

import useFileDownload from '../../../hooks/useFileDownload';

const useStyles = makeStyles({ name: 'DownloadFileButton' })(() => ({
    root: {
        display: 'flex',
        alignItems: 'center',
        gap: spacing200,
    },
}));

/**
 * DownloadFileButton
 *
 * Downloads the original file (ssn/birthdate blanked by the backend, spec D10). Its own
 * component so each table row gets its own useFileDownload (rules of hooks).
 *
 * @param {Object} props
 * @param {Object} props.config - file type config (organisms/Dashboard/config)
 * @param {string} props.fileName
 */
const DownloadFileButton = ({ config, fileName }) => {
    const { classes } = useStyles();
    const { download, isDownloading, error } = useFileDownload({
        url: config.downloadUrl(fileName),
        mock: config.mock.download,
        mockData: () => config.mockDownload(fileName),
    });

    return (
        <div className={classes.root}>
            {isDownloading ? (
                <CircularProgress aria-label={`Downloading ${fileName}`} />
            ) : (
                <IconButton aria-label={`Download ${fileName}`} color="gray" onClick={() => download(fileName)}>
                    <Download />
                </IconButton>
            )}
            {error ? (
                <Alert alertType="error" variant={INLINE_VARIANT} open text="Unable to download file." />
            ) : null}
        </div>
    );
};

export default DownloadFileButton;
