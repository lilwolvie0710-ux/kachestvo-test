import type { L10n, Question } from '../types';
import { BANK } from './bank';

/** Текст: строка (только русский) или пара [узбекский, русский]. Термины выделяются *звёздочками*. */
export type Pair = string | [string, string];

export interface TheorySection {
  h: Pair;
  /** Абзацы/пункты списка. */
  p?: Pair[];
  /** Необязательная таблица: заголовки и строки (латынь — без перевода, строка). */
  table?: { head: Pair[]; rows: Pair[][] };
  /** Необязательная схема: id из реестра картинок и подпись. */
  fig?: string;
  figCaption?: Pair;
}

export interface TheoryTopic {
  topic: number;
  intro: Pair;
  sections: TheorySection[];
}

const modules = import.meta.glob<{ default: TheoryTopic }>('./theory/*.ts', { eager: true });

export const THEORY: Map<number, TheoryTopic> = new Map(
  Object.values(modules).map((m) => [m.default.topic, m.default]),
);

export const l10n = (p: Pair): L10n => (typeof p === 'string' ? { uz: p, ru: p } : { uz: p[0], ru: p[1] });

/** Словарь темы: из заданий «напишите по-латыни». */
export function topicTerms(topic: number): { term: L10n; latin: string }[] {
  const strip = (s: string) => s.replace(/^[^:]*:\s*/, '');
  return BANK.filter((q): q is Extract<Question, { type: 'latin' }> => q.topic === topic && q.type === 'latin').map((q) => ({
    term: { uz: strip(q.prompt.uz), ru: strip(q.prompt.ru) },
    latin: q.accepted[0],
  }));
}

/** Атлас темы: рисунки из заданий «подпишите» с подписями. */
export function topicAtlas(topic: number) {
  return BANK.filter((q): q is Extract<Question, { type: 'labels' }> => q.topic === topic && q.type === 'labels').map((q) => ({
    id: q.id,
    title: q.prompt,
    image: q.image,
    targets: q.targets,
  }));
}
