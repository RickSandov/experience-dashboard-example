/**
 * When a file was processed. The files pipeline leaves processedAt empty; a processed
 * file only lands in its folder once it is processed, so its receivedAt is the
 * processing time. A pending file has none.
 * @param {{ status?: string, receivedAt?: string, processedAt?: string|null }|null} file - FileSummary
 * @returns {string|null}
 */
export function processedAtOf(file) {
    if (String(file?.status ?? '').trim().toLowerCase() !== 'processed') return null;
    return file.processedAt || file.receivedAt || null;
}
