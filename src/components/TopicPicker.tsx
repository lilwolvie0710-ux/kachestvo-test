import { questionsForTraining } from '../content/bank';
import type { Topic } from '../content/topics';
import { useI18n } from '../i18n';
import { shuffled } from '../core/random';
import type { Question } from '../types';

/** «1 вопрос», «3 вопроса», «30 вопросов». */
export function questionsLabel(n: number): string {
  const word = n % 10 === 1 && n % 100 !== 11 ? 'вопрос' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'вопроса' : 'вопросов';
  return `${n} ${word}`;
}

/**
 * Случайная выборка для тренировки по нескольким темам: темы берутся по очереди,
 * чтобы каждая была представлена поровну (насколько хватает вопросов), затем всё перемешивается.
 */
export function pickTraining(topicIds: number[], count: number): Question[] {
  const pools = topicIds.map((id) => shuffled(questionsForTraining([id]))).filter((p) => p.length > 0);
  const out: Question[] = [];
  for (let round = 0; out.length < count && pools.some((p) => p.length > round); round++) {
    for (const p of shuffled(pools)) {
      if (out.length >= count) break;
      if (round < p.length) out.push(p[round]);
    }
  }
  return shuffled(out);
}

export const COUNT_OPTIONS = [5, 10, 20, 30, 50, 100];

/** Выбор одной или нескольких тем для тренировки. */
export function TopicPicker({ topics, value, onChange }: { topics: Topic[]; value: number[]; onChange: (v: number[]) => void }) {
  const { tr, t } = useI18n();
  const withQuestions = topics.filter((tp) => questionsForTraining([tp.id]).length > 0).map((tp) => tp.id);
  const all = withQuestions.length > 0 && withQuestions.every((id) => value.includes(id));
  const toggle = (id: number) => onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id].sort((a, b) => a - b));
  return (
    <>
      <h2>{t('chooseTopic')}</h2>
      <p className="muted small">Отметьте одну или несколько тем — вопросы из них перемешаются.</p>
      <div className="row" style={{ gap: 8, marginBottom: 8 }}>
        <button className="btn" onClick={() => onChange(all ? [] : withQuestions)}>
          {all ? 'Снять все' : 'Все темы'}
        </button>
      </div>
      <div className="stack">
        {topics.map((tp) => {
          const n = questionsForTraining([tp.id]).length;
          const on = value.includes(tp.id);
          return (
            <button
              key={tp.id}
              className={'opt' + (on ? ' selected' : '')}
              aria-pressed={on}
              onClick={() => toggle(tp.id)}
              disabled={n === 0}
              style={n === 0 ? { opacity: 0.5 } : undefined}
            >
              <span className="mark">{tp.id}</span>
              <span style={{ flex: 1 }}>
                {tr(tp.title)}
                <br />
                <span className="muted small">{n ? questionsLabel(n) : t('noQuestions')}</span>
              </span>
              {on && <span aria-hidden>✓</span>}
            </button>
          );
        })}
      </div>
    </>
  );
}

/** Поле «Число вопросов» для выбранного пула. */
export function CountSelect({ available, value, onChange }: { available: number; value: number; onChange: (v: number) => void }) {
  const { t } = useI18n();
  const opts = [...COUNT_OPTIONS.filter((v) => v < available), available];
  return (
    <label className="field">
      {t('questionsCount')}
      <select className="input" value={Math.min(value, available)} onChange={(e) => onChange(Number(e.target.value))}>
        {opts.map((v) => (
          <option key={v} value={v}>
            {v === available && available > COUNT_OPTIONS[0] ? `${v} (все)` : v}
          </option>
        ))}
      </select>
    </label>
  );
}
