// Схемы курса: рисуются кодом в двух вариантах — с подписями (теория) и пустые (задания «подпишите» / «найдите»).
// node scripts/figures.mjs  →  public/img/<id>.svg, public/img/<id>-blank.svg и src/content/images.json.
// Точки-якоря (в % ширины/высоты) экспортируются для генератора вопросов: FIGURES[id].anchors[key] = [x, y].
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const FONT = "'Segoe UI', Arial, sans-serif";
const INK = '#1f2937';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Многострочный текст (\n), по центру точки. */
function text(x, y, s, { size = 16, weight = 400, fill = INK, anchor = 'middle', lh = 1.2 } = {}) {
  const lines = String(s).split('\n');
  const y0 = y - ((lines.length - 1) * size * lh) / 2;
  return `<text x="${x}" y="${y0}" font-family="${FONT}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" dominant-baseline="middle">${lines
    .map((l, i) => `<tspan x="${x}" dy="${i ? size * lh : 0}">${esc(l)}</tspan>`)
    .join('')}</text>`;
}
const box = (cx, cy, w, h, { fill = '#fff', stroke = INK, rx = 10, dash = false, sw = 2 } = {}) =>
  `<rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${dash ? ' stroke-dasharray="6 5"' : ''}/>`;
const line = (x1, y1, x2, y2, { stroke = INK, sw = 2, dash = false, arrow = false } = {}) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${sw}"${dash ? ' stroke-dasharray="8 6"' : ''}${arrow ? ' marker-end="url(#arr)"' : ''}/>`;
const defs = `<defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${INK}"/></marker></defs>`;
const svg = (W, H, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/>${defs}${body}</svg>\n`;

/** Пустая рамка под подпись в «чистом» варианте. */
const slot = (cx, cy, w = 150, h = 40) => box(cx, cy, w, h, { dash: true, stroke: '#9ca3af', fill: '#f9fafb' });

// ---------------------------------------------------------------------------
// Каждая схема: W, H, title, draw(labels:boolean) → svg-тело, anchors: {key: [x, y] в пикселях}
const defsList = [];
const fig = (id, W, H, title, draw, anchors) => defsList.push({ id, W, H, title, draw, anchors });

// 1. Диаграмма Исикавы («рыбья кость»), 6M
{
  const W = 960, H = 500, sy = 250;
  const bonesX = [250, 450, 650];
  const top = ['Персонал', 'Методы', 'Оборудование'];
  const bottom = ['Материалы', 'Окружающая\nсреда', 'Измерения'];
  const subTop = [['нехватка кадров', 'нет обучения'], ['нет алгоритма', 'устаревший протокол'], ['неисправен аппарат', 'мало компьютеров']];
  const subBot = [['нет бланков', 'нет реактивов'], ['тесный коридор', 'плохая навигация'], ['нет учёта времени', 'разные формы отчёта']];
  const anchors = { effect: [850, sy], spine: [140, sy] };
  fig('ishikawa', W, H, 'Диаграмма Исикавы («рыбья кость»): причины проблемы по 6 группам', (L) => {
    let b = '';
    b += line(60, sy, 740, sy, { sw: 5, arrow: true });
    b += box(850, sy, 200, 110, { fill: '#fee2e2' });
    b += L ? text(850, sy, 'ПРОБЛЕМА\n(следствие):\nдолгое ожидание\nприёма', { size: 16, weight: 700 }) : '';
    bonesX.forEach((x, i) => {
      for (const [dir, names, subs] of [[-1, top, subTop], [1, bottom, subBot]]) {
        const y1 = sy + dir * 170;
        b += line(x - 110, y1, x, sy, { sw: 3 });
        b += L ? box(x - 110, y1 + dir * 30, 160, 48, { fill: '#e0f2fe' }) + text(x - 110, y1 + dir * 30, names[i], { size: 16, weight: 700 }) : slot(x - 110, y1 + dir * 30, 160, 48);
        subs[i].forEach((s, k) => {
          const t = 0.35 + k * 0.3; // доля пути от начала кости к хребту
          const px = x - 110 + 110 * t, py = y1 + (sy - y1) * t;
          b += line(px - 95, py, px, py, { sw: 1.5 });
          if (L) b += text(px - 98, py - 11, s, { size: 12, anchor: 'start', fill: '#374151' });
        });
      }
    });
    if (L) b += text(140, sy - 18, 'хребет', { size: 13, fill: '#6b7280' });
    return b;
  }, anchors);
  bonesX.forEach((x, i) => {
    anchors['top' + i] = [x - 110, sy - 200];
    anchors['bot' + i] = [x - 110, sy + 200];
  });
}

// 2. Диаграмма Парето
{
  const W = 880, H = 520;
  const X0 = 100, X1 = 760, Y0 = 430, Y1 = 60; // оси
  const vals = [45, 25, 12, 8, 5, 3, 2];
  const names = ['Ожидание', 'Грубость', 'Нет\nлекарств', 'Грязь', 'Шум', 'Парковка', 'Прочее'];
  const bw = (X1 - X0) / vals.length;
  const yOf = (v) => Y0 - ((Y0 - Y1) * v) / 50; // левая ось 0–50
  const yPct = (p) => Y0 - ((Y0 - Y1) * p) / 100; // правая ось 0–100 %
  let cum = 0;
  const pts = vals.map((v, i) => [X0 + bw * (i + 0.5), yPct((cum += v))]);
  const anchors = { bar: [X0 + bw * 0.5, yOf(45) + 60], curve: pts[3], line80: [X1 - 30, yPct(80)], rightAxis: [X1 + 30, yPct(55)], leftAxis: [X0 - 45, yOf(30)] };
  fig('pareto', W, H, 'Диаграмма Парето: причины жалоб пациентов (100 жалоб)', (L) => {
    let b = '';
    vals.forEach((v, i) => {
      b += `<rect x="${X0 + bw * i + 8}" y="${yOf(v)}" width="${bw - 16}" height="${Y0 - yOf(v)}" fill="${i < 2 ? '#60a5fa' : '#bfdbfe'}" stroke="${INK}" stroke-width="1.5"/>`;
      if (L) b += text(X0 + bw * (i + 0.5), Y0 + 26, names[i], { size: 13 }) + text(X0 + bw * (i + 0.5), yOf(v) - 12, v, { size: 13, weight: 700 });
    });
    b += line(X0, Y0, X1, Y0) + line(X0, Y0, X0, Y1) + line(X1, Y0, X1, Y1);
    for (let v = 0; v <= 50; v += 10) b += line(X0 - 6, yOf(v), X0, yOf(v)) + (L ? text(X0 - 12, yOf(v), v, { size: 12, anchor: 'end' }) : '');
    for (let p = 0; p <= 100; p += 20) b += line(X1, yPct(p), X1 + 6, yPct(p)) + (L ? text(X1 + 12, yPct(p), p + '%', { size: 12, anchor: 'start' }) : '');
    b += line(X0, yPct(80), X1, yPct(80), { stroke: '#dc2626', dash: true });
    b += `<polyline points="${pts.map((p) => p.join(',')).join(' ')}" fill="none" stroke="#ea580c" stroke-width="3"/>`;
    b += pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#ea580c"/>`).join('');
    if (L) {
      b += text(X1 - 60, yPct(80) - 14, 'линия 80 %', { size: 13, fill: '#dc2626', weight: 700 });
      b += text(40, (Y0 + Y1) / 2, 'Число жалоб', { size: 14 }).replace('<text ', `<text transform="rotate(-90 40 ${(Y0 + Y1) / 2})" `);
      b += text(W - 30, (Y0 + Y1) / 2, 'Накопленный %', { size: 14 }).replace('<text ', `<text transform="rotate(90 ${W - 30} ${(Y0 + Y1) / 2})" `);
      b += text((X0 + X1) / 2, 30, 'Причины — по убыванию частоты', { size: 15, weight: 700 });
    }
    return b;
  }, anchors);
}

// 3. Цикл PDSA
{
  const W = 560, H = 560, cx = 280, cy = 280, R = 220;
  const q = [
    { key: 'plan', a0: -90, name: 'P — ПЛАНИРОВАНИЕ', sub: 'цель, прогноз,\nплан теста', fill: '#dbeafe' },
    { key: 'do', a0: 0, name: 'D — ВЫПОЛНЕНИЕ', sub: 'провести тест\nв малом масштабе,\nсобрать данные', fill: '#dcfce7' },
    { key: 'study', a0: 90, name: 'S — ИЗУЧЕНИЕ', sub: 'анализ данных,\nсравнение\nс прогнозом', fill: '#fef9c3' },
    { key: 'act', a0: 180, name: 'A — ДЕЙСТВИЕ', sub: 'принять, изменить\nили отказаться;\nследующий цикл', fill: '#fce7f3' },
  ];
  const rad = (a) => (a * Math.PI) / 180;
  const anchors = {};
  for (const s of q) {
    const m = rad(s.a0 + 45);
    anchors[s.key] = [cx + Math.cos(m) * R * 0.55, cy + Math.sin(m) * R * 0.55];
  }
  fig('pdsa', W, H, 'Цикл PDSA (Plan – Do – Study – Act)', (L) => {
    let b = '';
    for (const s of q) {
      const a1 = rad(s.a0), a2 = rad(s.a0 + 90);
      b += `<path d="M${cx} ${cy} L${cx + R * Math.cos(a1)} ${cy + R * Math.sin(a1)} A${R} ${R} 0 0 1 ${cx + R * Math.cos(a2)} ${cy + R * Math.sin(a2)} Z" fill="${s.fill}" stroke="${INK}" stroke-width="2"/>`;
      // стрелка по часовой стрелке на внешнем краю
      const am = rad(s.a0 + 80), am2 = rad(s.a0 + 92);
      b += `<path d="M${cx + (R + 14) * Math.cos(am)} ${cy + (R + 14) * Math.sin(am)} A${R + 14} ${R + 14} 0 0 1 ${cx + (R + 14) * Math.cos(am2)} ${cy + (R + 14) * Math.sin(am2)}" fill="none" stroke="${INK}" stroke-width="3" marker-end="url(#arr)"/>`;
      const [x, y] = anchors[s.key];
      if (L) b += text(x, y - 34, s.name, { size: 15, weight: 700 }) + text(x, y + 16, s.sub, { size: 13, fill: '#374151' });
    }
    b += `<circle cx="${cx}" cy="${cy}" r="46" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
    if (L) b += text(cx, cy, 'PDSA', { size: 20, weight: 800 });
    return b;
  }, anchors);
}

// 4. Контрольная карта Шухарта
{
  const W = 900, H = 460;
  const X0 = 90, X1 = 760, ucl = 110, cl = 230, lcl = 350;
  const data = [228, 248, 205, 262, 219, 240, 196, 233, 270, 212, 225, 251, 207, 78, 236, 214, 259, 222, 244, 218];
  const dx = (X1 - X0) / (data.length - 1);
  const pts = data.map((y, i) => [X0 + dx * i, y]);
  const anchors = { ucl: [X1 + 30, ucl], cl: [X1 + 30, cl], lcl: [X1 + 30, lcl], special: pts[13], axis: [(X0 + X1) / 2, 420] };
  fig('control-chart', W, H, 'Контрольная карта: время ожидания приёма по неделям', (L) => {
    let b = '';
    b += line(X0 - 20, 400, X1 + 10, 400, { arrow: true }) + line(X0 - 20, 400, X0 - 20, 50, { arrow: true });
    b += line(X0 - 20, ucl, X1 + 10, ucl, { stroke: '#dc2626', dash: true, sw: 2.5 });
    b += line(X0 - 20, lcl, X1 + 10, lcl, { stroke: '#dc2626', dash: true, sw: 2.5 });
    b += line(X0 - 20, cl, X1 + 10, cl, { stroke: '#16a34a', sw: 2.5 });
    b += `<polyline points="${pts.map((p) => p.join(',')).join(' ')}" fill="none" stroke="#2563eb" stroke-width="2.5"/>`;
    b += pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === 13 ? 9 : 5}" fill="${i === 13 ? '#dc2626' : '#2563eb'}"/>`).join('');
    if (L) {
      b += text(X1 + 22, ucl, 'ВКГ', { size: 15, weight: 700, fill: '#dc2626', anchor: 'start' }) + text(X1 + 22, ucl + 20, 'верхняя\nконтрольная граница', { size: 11, anchor: 'start', fill: '#374151' });
      b += text(X1 + 22, cl, 'Среднее', { size: 15, weight: 700, fill: '#16a34a', anchor: 'start' }) + text(X1 + 22, cl + 20, 'центральная линия', { size: 11, anchor: 'start', fill: '#374151' });
      b += text(X1 + 22, lcl, 'НКГ', { size: 15, weight: 700, fill: '#dc2626', anchor: 'start' }) + text(X1 + 22, lcl + 20, 'нижняя\nконтрольная граница', { size: 11, anchor: 'start', fill: '#374151' });
      b += text(pts[13][0], pts[13][1] - 26, 'особая причина', { size: 13, weight: 700, fill: '#dc2626' });
      b += text((X0 + X1) / 2, 425, 'Время (недели)', { size: 14 });
      b += text(40, 225, 'Показатель', { size: 14 }).replace('<text ', `<text transform="rotate(-90 40 225)" `);
    }
    return b;
  }, anchors);
}

// 5. Этапы формирования команды (Такман)
{
  const W = 900, H = 420;
  const st = [
    ['forming', 'Формирование', 'знакомство,\nвежливость'],
    ['storming', 'Шторм', 'конфликты,\nборьба за роли'],
    ['norming', 'Нормирование', 'правила,\nсплочённость'],
    ['performing', 'Функционирование', 'высокая\nрезультативность'],
    ['adjourning', 'Расформирование', 'завершение,\nподведение итогов'],
  ];
  const h = [70, 120, 190, 260, 150];
  const anchors = {};
  st.forEach(([k], i) => (anchors[k] = [80 + i * 165 + 75, 360 - h[i] - 28]));
  fig('tuckman', W, H, 'Этапы развития команды по Такману', (L) => {
    let b = line(50, 380, 870, 380, { arrow: true }) + line(50, 380, 50, 40, { arrow: true });
    st.forEach(([, name, sub], i) => {
      const x = 80 + i * 165, top = 360 - h[i];
      b += `<rect x="${x}" y="${top}" width="150" height="${h[i]}" fill="${['#e0e7ff', '#fee2e2', '#fef9c3', '#dcfce7', '#f3f4f6'][i]}" stroke="${INK}" stroke-width="2"/>`;
      b += L ? text(x + 75, top - 28, `${i + 1}. ${name}`, { size: 15, weight: 700 }) : slot(x + 75, top - 28, 158, 36);
      if (L && h[i] > 100) b += text(x + 75, top + 40, sub, { size: 12, fill: '#374151' });
    });
    if (L) b += text(470, 402, 'Время', { size: 14 }) + text(28, 210, 'Результативность', { size: 14 }).replace('<text ', `<text transform="rotate(-90 28 210)" `);
    return b;
  }, anchors);
}

// 6. Модель Донабедиана: ресурс → процесс → результат
{
  const W = 900, H = 300;
  const cols = [
    ['structure', 'РЕСУРСЫ\n(структура)', 'кадры, здания,\nоборудование,\nлекарства, финансы', '#dbeafe'],
    ['process', 'ПРОЦЕСС', 'что и как делают:\nобследование,\nлечение, общение', '#fef9c3'],
    ['outcome', 'РЕЗУЛЬТАТ', 'здоровье,\nосложнения, смертность,\nудовлетворённость', '#dcfce7'],
  ];
  const anchors = {};
  cols.forEach(([k], i) => (anchors[k] = [150 + i * 300, 90]));
  fig('donabedian', W, H, 'Три группы стандартов и показателей (по А. Донабедиану)', (L) => {
    let b = '';
    cols.forEach(([, name, sub, fill], i) => {
      const x = 150 + i * 300;
      b += box(x, 90, 220, 90, { fill });
      b += L ? text(x, 90, name, { size: 18, weight: 800 }) : '';
      b += box(x, 215, 220, 100, { fill: '#fff', stroke: '#9ca3af' }) + (L ? text(x, 215, sub, { size: 13, fill: '#374151' }) : '');
      if (i < 2) b += line(x + 112, 90, x + 186, 90, { sw: 3, arrow: true });
    });
    return b;
  }, anchors);
}

// 7. Блок-схема процесса
{
  const W = 620, H = 640, cx = 230;
  const anchors = { start: [cx, 50], action: [cx, 150], decision: [cx, 275], end: [cx, 590], arrow: [cx + 8, 95] };
  fig('flowchart', W, H, 'Блок-схема процесса: запись пациента к специалисту', (L) => {
    let b = '';
    b += `<ellipse cx="${cx}" cy="50" rx="95" ry="30" fill="#dcfce7" stroke="${INK}" stroke-width="2"/>`;
    b += line(cx, 80, cx, 122, { arrow: true });
    b += box(cx, 150, 210, 56, { fill: '#dbeafe', rx: 2 });
    b += line(cx, 178, cx, 213, { arrow: true });
    b += `<polygon points="${cx},215 ${cx + 120},275 ${cx},335 ${cx - 120},275" fill="#fef9c3" stroke="${INK}" stroke-width="2"/>`;
    b += line(cx, 335, cx, 397, { arrow: true });
    b += box(cx, 425, 210, 56, { fill: '#dbeafe', rx: 2 });
    b += line(cx + 120, 275, 470, 275) + line(470, 275, 470, 397, { arrow: true });
    b += box(470, 425, 190, 56, { fill: '#dbeafe', rx: 2 });
    b += line(cx, 453, cx, 557, { arrow: true }) + line(470, 453, 470, 520) + line(470, 520, cx + 4, 556, { arrow: true });
    b += `<ellipse cx="${cx}" cy="590" rx="95" ry="30" fill="#fee2e2" stroke="${INK}" stroke-width="2"/>`;
    if (L) {
      b += text(cx, 50, 'Начало', { size: 16, weight: 700 });
      b += text(cx, 150, 'Регистрация\nв регистратуре', { size: 14 });
      b += text(cx, 275, 'Есть\nнаправление?', { size: 14, weight: 700 });
      b += text(cx - 18, 365, 'да', { size: 14, weight: 700 }) + text(400, 260, 'нет', { size: 14, weight: 700 });
      b += text(cx, 425, 'Запись\nк специалисту', { size: 14 });
      b += text(470, 425, 'Приём терапевта,\nвыдача направления', { size: 13 });
      b += text(cx, 590, 'Конец', { size: 16, weight: 700 });
    }
    return b;
  }, anchors);
}

// 8. Матрица заинтересованных сторон (влияние / интерес)
{
  const W = 640, H = 590, X0 = 110, Y0 = 500, S = 460;
  const qd = [
    ['manage', 'ТЕСНО\nСОТРУДНИЧАТЬ', 'главврач, минздрав', X0 + S * 0.75, Y0 - S * 0.75, '#fee2e2'],
    ['satisfy', 'УДОВЛЕТВОРЯТЬ\nЗАПРОСЫ', 'страховщик, хокимият', X0 + S * 0.25, Y0 - S * 0.75, '#fef9c3'],
    ['inform', 'ИНФОРМИРОВАТЬ', 'пациенты, медсёстры', X0 + S * 0.75, Y0 - S * 0.25, '#dbeafe'],
    ['monitor', 'НАБЛЮДАТЬ', 'поставщики, СМИ', X0 + S * 0.25, Y0 - S * 0.25, '#f3f4f6'],
  ];
  const anchors = {};
  qd.forEach(([k, , , x, y]) => (anchors[k] = [x, y]));
  fig('stakeholders', W, H, 'Матрица заинтересованных сторон: влияние и интерес', (L) => {
    let b = '';
    qd.forEach(([, name, ex, x, y, fill]) => {
      b += `<rect x="${x - S / 4}" y="${y - S / 4}" width="${S / 2}" height="${S / 2}" fill="${fill}" stroke="${INK}" stroke-width="2"/>`;
      if (L) b += text(x, y - 14, name, { size: 16, weight: 800 }) + text(x, y + 40, ex, { size: 12, fill: '#374151' });
    });
    b += line(X0, Y0, X0 + S + 20, Y0, { arrow: true }) + line(X0, Y0, X0, Y0 - S - 20, { arrow: true });
    if (L) {
      b += text(X0 + S / 2, Y0 + 32, 'ИНТЕРЕС к проекту →', { size: 15, weight: 700 });
      b += text(60, Y0 - S / 2, 'ВЛИЯНИЕ на проект →', { size: 15, weight: 700 }).replace('<text ', `<text transform="rotate(-90 60 ${Y0 - S / 2})" `);
      b += text(X0 + S * 0.25, Y0 + 12, 'низкий', { size: 12, fill: '#6b7280' }) + text(X0 + S * 0.75, Y0 + 12, 'высокий', { size: 12, fill: '#6b7280' });
    }
    return b;
  }, anchors);
}

// 9. Модель коммуникации
{
  const W = 960, H = 340;
  const nodes = [
    ['sender', 'Отправитель', 'кодирует мысль', 110],
    ['message', 'Сообщение', 'слова, жесты,\nдокумент', 350],
    ['channel', 'Канал', 'устно, письменно,\nэлектронно', 590],
    ['receiver', 'Получатель', 'декодирует,\nпонимает', 840],
  ];
  const anchors = { feedback: [475, 290], noise: [470, 40] };
  nodes.forEach(([k, , , x]) => (anchors[k] = [x, 130]));
  fig('communication', W, H, 'Модель коммуникации: от отправителя к получателю и обратная связь', (L) => {
    let b = '';
    nodes.forEach(([, name, sub, x], i) => {
      b += box(x, 130, 180, 80, { fill: ['#dbeafe', '#fef9c3', '#e0e7ff', '#dcfce7'][i] });
      if (L) b += text(x, 115, name, { size: 17, weight: 800 }) + text(x, 148, sub, { size: 12, fill: '#374151' });
      if (i < 3) b += line(x + 92, 130, nodes[i + 1][3] - 94, 130, { sw: 3, arrow: true });
    });
    b += `<path d="M840 172 L840 290 L110 290 L110 174" fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="10 6" marker-end="url(#arr)"/>`;
    b += `<path d="M400 40 q20 -26 45 -8 q25 -22 50 0 q30 -14 40 10 q-10 24 -40 16 q-25 20 -50 2 q-30 16 -45 -20z" fill="#f3f4f6" stroke="#6b7280" stroke-width="2"/>`;
    b += line(470, 58, 470, 86, { stroke: '#6b7280', dash: true, arrow: true });
    if (L) b += text(475, 310, 'ОБРАТНАЯ СВЯЗЬ', { size: 15, weight: 800 }) + text(470, 38, 'Шум, помехи', { size: 14, weight: 700 });
    return b;
  }, anchors);
}

// 10. Цикл Колба (обучение на опыте)
{
  const W = 600, H = 560, cx = 300, cy = 280, R = 190;
  const nd = [
    ['experience', 'Конкретный\nопыт', 'делаю', cx, cy - R],
    ['reflection', 'Рефлексивное\nнаблюдение', 'обдумываю', cx + R, cy],
    ['concept', 'Абстрактная\nконцептуализация', 'делаю выводы', cx, cy + R],
    ['experiment', 'Активное\nэкспериментирование', 'пробую иначе', cx - R, cy],
  ];
  const anchors = {};
  nd.forEach(([k, , , x, y]) => (anchors[k] = [x, y]));
  fig('kolb', W, H, 'Цикл обучения на опыте (Д. Колб)', (L) => {
    let b = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${INK}" stroke-width="2.5" stroke-dasharray="2 0"/>`;
    for (let i = 0; i < 4; i++) {
      const a = ((i * 90 - 90 + 50) * Math.PI) / 180, a2 = ((i * 90 - 90 + 62) * Math.PI) / 180;
      b += `<path d="M${cx + R * Math.cos(a)} ${cy + R * Math.sin(a)} A${R} ${R} 0 0 1 ${cx + R * Math.cos(a2)} ${cy + R * Math.sin(a2)}" fill="none" stroke="${INK}" stroke-width="4" marker-end="url(#arr)"/>`;
    }
    nd.forEach(([, name, sub, x, y], i) => {
      b += box(x, y, 190, 78, { fill: ['#dbeafe', '#fef9c3', '#dcfce7', '#fce7f3'][i] });
      if (L) b += text(x, y - 8, name, { size: 15, weight: 800 }) + text(x, y + 28, '«' + sub + '»', { size: 12, fill: '#374151' });
    });
    return b;
  }, anchors);
}

// 11. Цикл улучшения качества (3 этапа курса)
{
  const W = 640, H = 520, cx = 320, cy = 270, R = 175;
  const st = [
    ['stage1', 'ЭТАП 1\nЦель проекта', 'проблема, Парето,\nSMART-цель', -90],
    ['stage2', 'ЭТАП 2\nАнализ системы', 'стандарты,\nпоказатели, мониторинг', 30],
    ['stage3', 'ЭТАП 3\nВнедрение изменений', 'циклы PDSA,\nоценка результата', 150],
  ];
  const anchors = { center: [cx, cy] };
  st.forEach(([k, , , a]) => (anchors[k] = [cx + R * Math.cos((a * Math.PI) / 180), cy + R * Math.sin((a * Math.PI) / 180)]));
  fig('qi-cycle', W, H, 'Цикл улучшения качества: три этапа проекта', (L) => {
    let b = '';
    st.forEach(([, , , a]) => {
      const a1 = ((a + 28) * Math.PI) / 180, a2 = ((a + 92) * Math.PI) / 180;
      b += `<path d="M${cx + R * Math.cos(a1)} ${cy + R * Math.sin(a1)} A${R} ${R} 0 0 1 ${cx + R * Math.cos(a2)} ${cy + R * Math.sin(a2)}" fill="none" stroke="${INK}" stroke-width="4" marker-end="url(#arr)"/>`;
    });
    st.forEach(([k, name, sub], i) => {
      const [x, y] = anchors[k];
      b += box(x, y, 210, 96, { fill: ['#dbeafe', '#fef9c3', '#dcfce7'][i] });
      if (L) b += text(x, y - 14, name, { size: 15, weight: 800 }) + text(x, y + 28, sub, { size: 12, fill: '#374151' });
    });
    b += `<circle cx="${cx}" cy="${cy}" r="62" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
    if (L) b += text(cx, cy, 'Улучшение\nкачества', { size: 15, weight: 800 });
    return b;
  }, anchors);
}

// ---------------------------------------------------------------------------
/** Якоря в процентах для заданий: FIGURES[id].anchors[key] = [x%, y%]. */
export const FIGURES = Object.fromEntries(
  defsList.map((f) => [
    f.id,
    {
      title: f.title,
      W: f.W,
      H: f.H,
      anchors: Object.fromEntries(Object.entries(f.anchors).map(([k, [x, y]]) => [k, [+((x / f.W) * 100).toFixed(1), +((y / f.H) * 100).toFixed(1)]])),
    },
  ]),
);

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  mkdirSync('public/img', { recursive: true });
  const reg = [];
  for (const f of defsList) {
    for (const blank of [false, true]) {
      const id = f.id + (blank ? '-blank' : '');
      writeFileSync(`public/img/${id}.svg`, svg(f.W, f.H, f.draw(!blank)));
      reg.push({
        id,
        file: `img/${id}.svg`,
        width: f.W,
        height: f.H,
        title: f.title + (blank ? ' — без подписей' : ''),
        author: 'Схема нарисована для приложения',
        source: 'Собственная схема (SVG)',
        sourceUrl: '',
        license: 'Свободное использование в учебных целях',
        licenseUrl: '',
      });
    }
  }
  writeFileSync('src/content/images.json', JSON.stringify(reg, null, 2) + '\n');
  console.log(`✓ ${reg.length} схем → public/img, src/content/images.json`);
}
