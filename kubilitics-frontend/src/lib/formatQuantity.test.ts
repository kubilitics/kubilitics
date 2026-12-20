import { describe, it, expect } from 'vitest';
import { formatMemoryQuantity, formatCpuQuantity, formatBytesIEC, formatMemoryDisplay, formatCpuDisplay } from './formatQuantity';

describe('formatQuantity', () => {
  it('formats the exact strings OpenShift reports for node memory', () => {
    // 131994912Ki capacity and 125243932016640m allocatable (milli-bytes) from a real node
    expect(formatMemoryQuantity('131994912Ki')).toBe('125.9 GiB');
    expect(formatMemoryQuantity('125243932016640m')).toBe('116.6 GiB');
  });
  it('formats common forms', () => {
    expect(formatMemoryQuantity('512Mi')).toBe('512 MiB');
    expect(formatMemoryQuantity('129e6')).toBe('123 MiB');
    expect(formatBytesIEC(0)).toBe('0 B');
    expect(formatBytesIEC(null)).toBe('-');
  });
  it('formats CPU', () => {
    expect(formatCpuQuantity('31840m')).toBe('31.8 cores');
    expect(formatCpuQuantity('964m')).toBe('964m');
    expect(formatCpuQuantity('32')).toBe('32 cores');
    expect(formatCpuQuantity('1')).toBe('1 core');
    expect(formatCpuQuantity('2500m')).toBe('2.5 cores');
    expect(formatCpuQuantity(null)).toBe('-');
  });

  it('display helpers keep absent/unparseable values visible and normalise the rest', () => {
    expect(formatMemoryDisplay(undefined)).toBe('-');
    expect(formatMemoryDisplay('-', '–')).toBe('–');
    expect(formatMemoryDisplay('not-a-quantity')).toBe('not-a-quantity');
    expect(formatMemoryDisplay('10Gi')).toBe('10 GiB');
    expect(formatMemoryDisplay('131994912Ki')).toBe('125.9 GiB');
    expect(formatCpuDisplay('250m')).toBe('250m');
    expect(formatCpuDisplay(null)).toBe('-');
  });
});
