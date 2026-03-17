/**
 * AIAG-VDA 2019 Action Priority (AP) lookup matrix
 * Replaces the older RPN-only approach with structured S/O/D matrix
 */

export type ActionPriority = 'H' | 'M' | 'L';

export function computeActionPriority(s: number, o: number, d: number): ActionPriority {
  if (!s || !o || !d) return 'L';

  // Severity 9-10: always High regardless of O and D
  if (s >= 9) return 'H';

  // Severity 7-8
  if (s >= 7) {
    if (o >= 4 && d >= 6) return 'H';
    if (o >= 2 && d >= 4) return 'M';
    return 'L';
  }

  // Severity 5-6
  if (s >= 5) {
    if (o >= 6 && d >= 7) return 'H';
    if (o >= 4 && d >= 5) return 'M';
    if (o >= 2 && d >= 3) return 'M';
    return 'L';
  }

  // Severity 3-4
  if (s >= 3) {
    if (o >= 5 && d >= 8) return 'M';
    if (o >= 3 && d >= 6) return 'M';
    return 'L';
  }

  // Severity 1-2: almost always Low
  return 'L';
}

export function computeRPN(s: number, o: number, d: number): number {
  return (s || 1) * (o || 1) * (d || 1);
}
