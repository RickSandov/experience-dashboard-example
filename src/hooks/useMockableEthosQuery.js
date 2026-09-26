import { useQuery } from '@tanstack/react-query';
import useEthosQuery from './useEthosQuery';

/**
 * useEthosQuery wrapper that can return mock fixture data instead of hitting the real endpoint.
 * Both the live and mock queries are called unconditionally on every render (rules of hooks);
 * only the returned result is conditional on `mock`.
 * @param {Array} queryKey - TanStack Query key
 * @param {string} url - resource path/URL passed to useEthosQuery
 * @param {object} [options]
 * @param {boolean} [options.mock=false] - return mock data instead of calling the live endpoint
 * @param {*} [options.mockData] - value resolved by the mock query when `mock` is true
 * @param {number} [options.mockDelay=300] - simulated latency (ms) for the mock query
 */
export default function useMockableEthosQuery(queryKey, url, { mock = false, mockData, mockDelay = 300, ...options } = {}) {
    const liveQuery = useEthosQuery(queryKey, mock ? undefined : url, options);

    const mockQuery = useQuery({
        queryKey,
        queryFn: () => new Promise((resolve) => window.setTimeout(() => resolve(mockData), mockDelay)),
        ...options,
        enabled: mock && (options.enabled ?? true)
    });

    return mock ? mockQuery : liveQuery;
}
