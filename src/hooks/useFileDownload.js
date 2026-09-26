import { useMutation } from '@tanstack/react-query';
import { useCallback } from 'react';
import useEthosMutation from './useEthosMutation';

function saveToBrowser(payload, fileName) {
    if (payload?.url) {
        window.open(payload.url, '_blank', 'noopener');
        return;
    }

    if (payload?.content !== undefined) {
        const blob = new window.Blob([payload.content], { type: payload.contentType || 'text/plain' });
        const objectUrl = window.URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = objectUrl;
        anchor.download = fileName;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        window.URL.revokeObjectURL(objectUrl);
    }
}

/**
 * Triggers a browser file download, either via a live GET request or mock fixture data.
 * Both the live and mock mutations are called unconditionally on every render (rules of hooks);
 * only which mutation `download` invokes is conditional on `mock`.
 * @param {object} [config]
 * @param {string} [config.url] - resource path/URL to GET when `mock` is false
 * @param {boolean} [config.mock=false] - resolve `mockData` instead of calling the live endpoint
 * @param {*} [config.mockData] - value resolved by the mock path when `mock` is true
 * @param {number} [config.mockDelay=300] - simulated latency (ms) for the mock path
 */
export default function useFileDownload({ url, mock = false, mockData, mockDelay = 300 } = {}) {
    const liveMutation = useEthosMutation();

    const mockMutation = useMutation({
        mutationFn: () => new Promise((resolve) => window.setTimeout(() => resolve(mockData), mockDelay))
    });

    const download = useCallback(
        (fileName) => {
            if (mock) {
                mockMutation.mutate(undefined, { onSuccess: (data) => saveToBrowser(data, fileName) });
            } else {
                liveMutation.mutate({ url, method: 'GET' }, { onSuccess: (data) => saveToBrowser(data, fileName) });
            }
        },
        [mock, url, liveMutation, mockMutation]
    );

    const activeMutation = mock ? mockMutation : liveMutation;

    return {
        download,
        isDownloading: activeMutation.isPending,
        error: activeMutation.error
    };
}
