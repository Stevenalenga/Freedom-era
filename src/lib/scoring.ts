export type ScoreTier = 'Hot' | 'Warm' | 'Cold';

export type ScoringOption = {
  id: number;
  points: number;
};

export type ScoringQuestion = {
  id: number;
  weight: number;
  options: ScoringOption[];
  multi?: boolean;
};

export type ScoringThresholds = {
  hot: number;
  warm: number;
};

export const DEFAULT_THRESHOLDS: ScoringThresholds = { hot: 70, warm: 40 };

/** Highest points a question can contribute (before weight). */
function maxQuestionPoints(question: ScoringQuestion): number {
  const positive = question.options.map((option) => Math.max(option.points, 0));
  if (positive.length === 0) {
    return 0;
  }
  return question.multi ? positive.reduce((sum, value) => sum + value, 0) : Math.max(...positive);
}

/**
 * Normalised 0-100 score. `selected` maps questionId -> chosen optionIds.
 * Unanswered questions contribute 0 but still count toward the maximum.
 */
export function computeScore(questions: ScoringQuestion[], selected: Map<number, number[]>): number {
  let earned = 0;
  let possible = 0;

  for (const question of questions) {
    const weight = Math.max(question.weight, 0);
    possible += maxQuestionPoints(question) * weight;

    const chosenIds = selected.get(question.id) ?? [];
    const chosen = question.options.filter((option) => chosenIds.includes(option.id));
    const points = chosen.reduce((sum, option) => sum + option.points, 0);
    earned += points * weight;
  }

  if (possible <= 0) {
    return 0;
  }

  return Math.min(100, Math.max(0, Math.round((earned / possible) * 100)));
}

export function tierForScore(score: number, thresholds: ScoringThresholds = DEFAULT_THRESHOLDS): ScoreTier {
  if (score >= thresholds.hot) {
    return 'Hot';
  }
  if (score >= thresholds.warm) {
    return 'Warm';
  }
  return 'Cold';
}

/**
 * NINJA (No Income, No Job, No Assets) vs MACHO (Married, Adults with Careers,
 * Homeowners, Obligations). Each MACHO question counts as a trait when the chosen
 * option scores at least MACHO_TRAIT_MIN_POINTS.
 */
export const MACHO_QUESTION_KEYS = [
  'macho_marital',
  'macho_employment',
  'macho_dependents',
  'macho_home',
  'macho_assets',
] as const;
export const MACHO_TRAIT_MIN_POINTS = 8;
export const MACHO_MIN_TRAITS = 3;

export type Segment = 'MACHO' | 'NINJA';

/** `chosenPoints` maps MACHO question key -> points of the chosen option (omit unanswered). Returns null if none answered. */
export function computeSegment(chosenPoints: Map<string, number>): Segment | null {
  if (chosenPoints.size === 0) {
    return null;
  }
  let traits = 0;
  chosenPoints.forEach((points) => {
    if (points >= MACHO_TRAIT_MIN_POINTS) {
      traits += 1;
    }
  });
  return traits >= MACHO_MIN_TRAITS ? 'MACHO' : 'NINJA';
}
