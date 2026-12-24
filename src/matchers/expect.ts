import { expect as baseExpect } from '@playwright/test';

/**
 * Suite-wide extended assertions.
 * `toBeSorted` turns sort verification into a first-class expect() matcher,
 * instead of hand-rolled copy-sort-compare logic inside page objects.
 */
export const expect = baseExpect.extend({
  async toBeSorted(received: number[], direction: 'asc' | 'desc') {
    const sorted =
      direction === 'asc' ? received.toSorted((a, b) => a - b) : received.toSorted((a, b) => b - a);
    const pass = received.length === sorted.length && received.every((value, index) => value === sorted[index]);
    return {
      message: () =>
        `expected [${received.join(', ')}] to be sorted ${direction === 'asc' ? 'ascending' : 'descending'}`,
      pass,
    };
  },
});
