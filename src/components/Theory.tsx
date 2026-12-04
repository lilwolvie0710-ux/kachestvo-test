import { Fragment, type ReactNode } from 'react';
import { useI18n } from '../i18n';
import { TOPICS } from '../content/topics';
import { THEORY, l10n, topicAtlas, topicTerms, type Pair } from '../content/theory';
import { Figure } from './Figure';

/** *латынь* → курсив. */
function Rich({ text }: { text: string }) {
  const parts = text.split('*');
  return (
    <>
      {parts.map((s, i) => (i % 2 ? <i key={i} className="lat">{s}</i> : <Fragment key={i}>{s}</Fragment>))}
    </>
  );
}

export function TheoryTopicList({ onOpen }: { onOpen: (id: number) => void }) {
  const { tr } = useI18n();
  return (
    <div className="stack">
      {TOPICS.filter((tp) => THEORY.has(tp.id)).map((tp) => (
        <button key={tp.id} className="opt" onClick={() => onOpen(tp.id)}>
          <span className="mark">{tp.id}</span>
          <span style={{ flex: 1 }}>
            {tr(tp.title)}
            <br />
            <span className="muted small">{tr(tp.summary)}</span>
          </span>
          <span aria-hidden>›</span>
        </button>
      ))}
    </div>
  );
}

export function TheoryContent({ topicId, footer }: { topicId: number; footer?: ReactNode }) {
  const { lang, tr, t } = useI18n();
  const P = (p: Pair) => tr(l10n(p));
  const topic = TOPICS.find((x) => x.id === topicId);
  const th = THEORY.get(topicId);
  if (!topic || !th) return <p className="muted">{t('noData')}</p>;
  const terms = topicTerms(topicId);
  const atlas = topicAtlas(topicId);

  return (
    <article className="theory stack" data-testid="theory">
      <h2>
        {topicId}. {tr(topic.title)}
      </h2>
      <p className="muted">
        <Rich text={P(th.intro)} />
      </p>
      <nav className="card small toc">
        <b>{t('contents')}</b>
        <ol>
          {th.sections.map((s, i) => (
            <li key={i}>
              <a href={`#sec-${i}`} onClick={(e) => { e.preventDefault(); document.getElementById(`sec-${i}`)?.scrollIntoView({ behavior: 'smooth' }); }}>
                {P(s.h)}
              </a>
            </li>
          ))}
          {terms.length > 0 && <li><a href="#sec-terms" onClick={(e) => { e.preventDefault(); document.getElementById('sec-terms')?.scrollIntoView({ behavior: 'smooth' }); }}>{t('glossary')}</a></li>}
          {atlas.length > 0 && <li><a href="#sec-atlas" onClick={(e) => { e.preventDefault(); document.getElementById('sec-atlas')?.scrollIntoView({ behavior: 'smooth' }); }}>{t('atlas')}</a></li>}
        </ol>
      </nav>

      {th.sections.map((s, i) => (
        <section key={i} id={`sec-${i}`} className="card">
          <h3>{P(s.h)}</h3>
          {s.p && s.p.length > 0 && (
            <ul>
              {s.p.map((p, j) => (
                <li key={j}>
                  <Rich text={P(p)} />
                </li>
              ))}
            </ul>
          )}
          {s.fig && (
            <figure className="stack" style={{ margin: '8px 0' }}>
              <Figure image={s.fig} />
              {s.figCaption && <figcaption className="muted small center">{P(s.figCaption)}</figcaption>}
            </figure>
          )}
          {s.table && (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>{s.table.head.map((h, j) => <th key={j}>{P(h)}</th>)}</tr>
                </thead>
                <tbody>
                  {s.table.rows.map((r, j) => (
                    <tr key={j}>
                      {r.map((c, k) => (
                        <td key={k}><Rich text={P(c)} /></td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ))}

      {terms.length > 0 && (
        <section id="sec-terms" className="card">
          <h3>{t('glossary')}</h3>
          <div className="table-wrap">
            <table>
              <tbody>
                {terms.map((x, i) => (
                  <tr key={i}>
                    <td><b>{x.latin}</b></td>
                    <td>{tr(x.term)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {atlas.map((a, ai) => (
        <section key={a.id} id={ai === 0 ? 'sec-atlas' : undefined} className="card stack">
          <h3>
            {t('atlas')}: {tr(a.title).replace(/belgilang|Подпишите/i, '').replace(/^\s*/, '')}
          </h3>
          <Figure image={a.image}>
            {a.targets.map((tg, i) => (
              <div key={tg.id} className="target filled-num" style={{ left: tg.x + '%', top: tg.y + '%' }}>
                {i + 1}
              </div>
            ))}
          </Figure>
          <ol className="small" style={{ margin: 0, paddingLeft: 22 }}>
            {a.targets.map((tg) => (
              <li key={tg.id}>
                {tr(tg.label)}
              </li>
            ))}
          </ol>
        </section>
      ))}
      {footer}
      <p className="muted small center">{lang === 'ru' ? 'Конспект для подготовки; основной источник — учебник и лекции.' : 'Tayyorgarlik uchun konspekt; asosiy manba — darslik va ma’ruzalar.'}</p>
    </article>
  );
}
