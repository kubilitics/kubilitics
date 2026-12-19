/**
 * Human-readable formatting for Kubernetes quantities, built on the canonical
 * parsers in k8sQuantity.ts. One formatter so memory/CPU read the same on every
 * page: raw API strings like `131994912Ki` or `125243932016640m` (a valid
 * milli-byte quantity that OpenShift reports for node memory) are never shown.
 */
import { parseK8sQuantityToBytes, parseK8sCpuToMillicores } from './k8sQuantity';

const UNITS = ['B', 'KiB', 'MiB', 'GiB', 'TiB', 'PiB'] as const;

/** 125243932016.64 -> "116.6 GiB". Returns '-' for unknown. */
export function formatBytesIEC(bytes: number | null | undefined): string {
  if (bytes == null || !Number.isFinite(bytes) || bytes < 0) return '-';
  if (bytes === 0) return '0 B';
  let i = 0;
  let v = bytes;
  while (v >= 1024 && i < UNITS.length - 1) {
    v /= 1024;
    i++;
  }
  // GiB and above: one decimal (matches the dashboard, e.g. 2731.1 GiB); smaller units drop decimals when large.
  const digits = i === 0 ? 0 : i >= 3 ? (v < 10 ? 2 : 1) : v >= 100 ? 0 : v >= 10 ? 1 : 2;
  return `${v.toFixed(digits)} ${UNITS[i]}`;
}

/** Any Kubernetes memory quantity string -> "116.6 GiB". */
export function formatMemoryQuantity(q: string | number | null | undefined): string {
  return formatBytesIEC(parseK8sQuantityToBytes(q));
}

/** 31840 -> "31.84 cores", 964 -> "964m". */
export function formatCpuMillicores(m: number | null | undefined): string {
  if (m == null || !Number.isFinite(m) || m < 0) return '-';
  if (m < 1000) return `${Math.round(m)}m`;
  const cores = m / 1000;
  return `${cores >= 100 ? cores.toFixed(0) : cores >= 10 ? cores.toFixed(1) : cores.toFixed(2)} cores`;
}

/** Any Kubernetes CPU quantity string -> "31.84 cores". */
export function formatCpuQuantity(q: string | number | null | undefined): string {
  return formatCpuMillicores(parseK8sCpuToMillicores(q));
}

export { parseK8sQuantityToBytes, parseK8sCpuToMillicores };
