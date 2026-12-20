import { parseK8sQuantityToBytes } from '@/lib/k8sQuantity';
/**
 * parseQuantityToNum converts a Kubernetes quantity string (e.g. "500m", "1Gi", "128Mi")
 * to a pure number for comparison and calculation.
 *
 * Units handled:
 * - CPU: m (milli-cores)
 * - Memory: Ki, Mi, Gi, Ti, Pi, Ei (binary powers of 1024)
 * - Memory: k, M, G, T, P, E (decimal powers of 1000)
 */
export function parseQuantityToNum(q: string | number | undefined | null): number | null {
    if (q === undefined || q === null || q === '') return null;
    if (typeof q === 'number') return q;
    // Canonical Kubernetes quantity grammar (binary/decimal suffixes, n/u/m, exponents).
    // The previous local regex silently returned the bare number for an unknown suffix.
    return parseK8sQuantityToBytes(q);
}

/**
 * formatUsagePercent calculates the usage percentage between 'used' and 'hard' quantities.
 */
export function formatUsagePercent(used: string | undefined | null, hard: string | undefined | null): number | null {
    const uNum = parseQuantityToNum(used || '0');
    const hNum = parseQuantityToNum(hard);

    if (hNum === null || hNum <= 0 || uNum === null) return null;
    return Math.round((uNum / hNum) * 100);
}
