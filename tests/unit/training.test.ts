import { describe, expect, it } from 'vitest';
import { pickTraining, questionsLabel } from '../../src/components/TopicPicker';

describe('тренировка по нескольким темам', () => {
  it('берёт вопросы поровну из выбранных тем и без повторов', () => {
    const qs = pickTraining([1, 4, 15], 30);
    expect(qs.length).toBe(30);
    expect(new Set(qs.map((q) => q.id)).size).toBe(30);
    for (const t of [1, 4, 15]) expect(qs.filter((q) => q.topic === t).length).toBe(10);
  });
  it('не берёт вопросы из невыбранных тем и не превышает пул', () => {
    const qs = pickTraining([2, 3], 1000);
    expect(qs.length).toBe(60);
    expect(qs.every((q) => q.topic === 2 || q.topic === 3)).toBe(true);
  });
  it('склоняет «вопрос»', () => {
    expect([1, 3, 11, 21, 30, 112].map(questionsLabel)).toEqual(['1 вопрос', '3 вопроса', '11 вопросов', '21 вопрос', '30 вопросов', '112 вопросов']);
  });
});
