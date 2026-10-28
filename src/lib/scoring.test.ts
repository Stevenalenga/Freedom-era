import { describe, expect, it } from 'vitest';
import { computeScore, computeSegment, tierForScore, type ScoringQuestion } from './scoring';

const questions: ScoringQuestion[] = [
  {
    id: 1,
    weight: 2,
    options: [
      { id: 10, points: 10 },
      { id: 11, points: 0 },
    ],
  },
  {
    id: 2,
    weight: 1,
    options: [
      { id: 20, points: 5 },
      { id: 21, points: 1 },
    ],
  },
];

describe('computeScore', () => {
  it('returns 100 for best answers', () => {
    expect(computeScore(questions, new Map([[1, [10]], [2, [20]]]))).toBe(100);
  });

  it('returns 0 for worst or missing answers', () => {
    expect(computeScore(questions, new Map())).toBe(0);
    expect(computeScore(questions, new Map([[1, [11]]]))).toBe(0);
  });

  it('applies weights', () => {
    // earned = 10*2 + 1*1 = 21; possible = 10*2 + 5*1 = 25
    expect(computeScore(questions, new Map([[1, [10]], [2, [21]]]))).toBe(84);
  });

  it('handles multi-select by summing options', () => {
    const multi: ScoringQuestion[] = [
      {
        id: 1,
        weight: 1,
        multi: true,
        options: [
          { id: 1, points: 3 },
          { id: 2, points: 7 },
        ],
      },
    ];
    expect(computeScore(multi, new Map([[1, [1]]]))).toBe(30);
    expect(computeScore(multi, new Map([[1, [1, 2]]]))).toBe(100);
  });

  it('returns 0 when there are no questions', () => {
    expect(computeScore([], new Map())).toBe(0);
  });
});

describe('tierForScore', () => {
  it('uses inclusive thresholds', () => {
    expect(tierForScore(70)).toBe('Hot');
    expect(tierForScore(69)).toBe('Warm');
    expect(tierForScore(40)).toBe('Warm');
    expect(tierForScore(39)).toBe('Cold');
  });

  it('respects custom thresholds', () => {
    expect(tierForScore(50, { hot: 50, warm: 20 })).toBe('Hot');
  });
});

describe('computeSegment', () => {
  it('returns null when no MACHO questions were answered', () => {
    expect(computeSegment(new Map())).toBeNull();
  });

  it('returns MACHO at 3 or more traits', () => {
    const chosen = new Map([['macho_marital', 10], ['macho_employment', 10], ['macho_home', 8], ['macho_assets', 1]]);
    expect(computeSegment(chosen)).toBe('MACHO');
  });

  it('returns NINJA below 3 traits', () => {
    const chosen = new Map([['macho_marital', 10], ['macho_employment', 1], ['macho_home', 2]]);
    expect(computeSegment(chosen)).toBe('NINJA');
  });
});
