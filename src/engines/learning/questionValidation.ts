import { LEARNING_CATEGORIES, type LearningCategory, type QuizQuestion, type QuestionDifficulty, type QuestionReviewStatus } from '../../features/learning/types.ts';

const DIFFICULTIES: readonly QuestionDifficulty[] = ['leicht', 'mittel'];
const REVIEW_STATUSES: readonly QuestionReviewStatus[] = ['pending-scholar-review'];
const ID_PATTERN = /^[\p{Ll}0-9]+(?:-[\p{Ll}0-9]+)*$/u;
const QURAN_REFERENCE_PATTERN = /^Quran \d{1,3}:\d{1,3}$/;
const QURAN_URL_PATTERN = /^https:\/\/quran\.com\/\d{1,3}\/\d{1,3}$/;

export interface QuestionPoolValidation { readonly valid: boolean; readonly errors: readonly string[]; }

export function validateQuestionPool(value: unknown): QuestionPoolValidation {
  const errors: string[] = [];
  if (!Array.isArray(value) || value.length === 0) return { valid: false, errors: ['Fragenpool fehlt oder ist leer.'] };
  const ids = new Set<string>();
  value.forEach((item, index) => validateQuestion(item, index, ids, errors));
  return { valid: errors.length === 0, errors };
}

export function assertValidQuestionPool(value: unknown): asserts value is readonly QuizQuestion[] {
  const result = validateQuestionPool(value);
  if (!result.valid) throw new Error(`Ungültiger Fragenpool: ${result.errors.join(' | ')}`);
}

function validateQuestion(value: unknown, index: number, ids: Set<string>, errors: string[]): void {
  const label = `Frage ${index + 1}`;
  if (!isRecord(value)) { errors.push(`${label}: kein Objekt.`); return; }
  if (typeof value.id !== 'string' || !ID_PATTERN.test(value.id)) errors.push(`${label}: ungültige ID.`);
  else if (ids.has(value.id)) errors.push(`${label}: doppelte ID ${value.id}.`);
  else ids.add(value.id);
  if (!LEARNING_CATEGORIES.includes(value.category as LearningCategory)) errors.push(`${label}: ungültige Kategorie.`);
  if (!DIFFICULTIES.includes(value.difficulty as QuestionDifficulty)) errors.push(`${label}: ungültige Schwierigkeit.`);
  for (const field of ['prompt', 'explanation'] as const) {
    if (typeof value[field] !== 'string' || value[field].trim().length < 8 || value[field].length > 280) errors.push(`${label}: ${field} ist ungültig.`);
  }
  if (!Array.isArray(value.options) || value.options.length !== 4 || value.options.some((option) => typeof option !== 'string' || option.trim().length === 0 || option.length > 100) || new Set(value.options).size !== 4) errors.push(`${label}: genau vier eindeutige Antworten erforderlich.`);
  if (typeof value.correctIndex !== 'number' || !Number.isInteger(value.correctIndex) || value.correctIndex < 0 || value.correctIndex > 3) errors.push(`${label}: ungültiger Antwortindex.`);
  if (!REVIEW_STATUSES.includes(value.reviewStatus as QuestionReviewStatus)) errors.push(`${label}: Reviewstatus fehlt.`);
  if (!Array.isArray(value.sources) || value.sources.length === 0) errors.push(`${label}: Quelle fehlt.`);
  else value.sources.forEach((source, sourceIndex) => validateSource(source, `${label}, Quelle ${sourceIndex + 1}`, errors));
}

function validateSource(value: unknown, label: string, errors: string[]): void {
  if (!isRecord(value)) { errors.push(`${label}: kein Objekt.`); return; }
  if (value.kind !== 'quran') errors.push(`${label}: nur Quran-Primärquellen sind in diesem Pool erlaubt.`);
  if (typeof value.title !== 'string' || value.title.trim().length < 3) errors.push(`${label}: Titel fehlt.`);
  if (typeof value.reference !== 'string' || !QURAN_REFERENCE_PATTERN.test(value.reference)) errors.push(`${label}: Referenz ungültig.`);
  if (typeof value.url !== 'string' || !QURAN_URL_PATTERN.test(value.url)) errors.push(`${label}: nur direkte HTTPS-Links zu Quran-Versen sind erlaubt.`);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
