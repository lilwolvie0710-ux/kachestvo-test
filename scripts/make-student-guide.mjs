// Создаёт единый файл для студентов: docs/Instrukciya_studenta_Kachestvo.pdf (+ .html).
// Запуск: npm run guide   (адрес приложения можно передать: npm run guide -- https://...)
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import QRCode from 'qrcode';
import { chromium } from '@playwright/test';

const APP_URL = process.argv[2] ?? 'https://lilwolvie0710-ux.github.io/kachestvo-test/';
const OFFLINE = 'Kachestvo_offline.html';
const qr = await QRCode.toString(APP_URL, { type: 'svg', errorCorrectionLevel: 'M', margin: 1 });

const step = (n, text) => `<li><span class="n">${n}</span><div><p>${text}</p></div></li>`;
const steps = (list) => `<ol class="steps">${list.map((s, i) => step(i + 1, s)).join('')}</ol>`;
const section = (icon, title, body) => `<section><h2><span class="ico">${icon}</span>${title}</h2>${body}</section>`;

const html = `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<title>Качество медпомощи: тест — инструкция для студента</title>
<style>
  @page { size: A4; margin: 14mm 13mm; }
  * { box-sizing: border-box; }
  :root { color-scheme: light; }
  html { background: #fff; }
  body { background: #fff; font-family: 'Segoe UI', Arial, sans-serif; font-size: 10.5pt; line-height: 1.38; color: #14171c; margin: 0; }
  header { display: flex; gap: 16px; align-items: center; border-bottom: 3px solid #0f766e; padding-bottom: 10px; margin-bottom: 10px; }
  header .qr { width: 118px; flex: none; }
  header h1 { font-size: 20pt; margin: 0 0 2px; color: #0f766e; }
  header .sub { font-size: 11pt; margin: 0; }
  header .url { font-family: Consolas, monospace; font-size: 10.5pt; background: #eef6f5; padding: 3px 6px; border-radius: 5px; display: inline-block; margin-top: 6px; }
  h2 { font-size: 12.5pt; margin: 12px 0 6px; padding: 5px 9px; background: #0f766e; color: #fff; border-radius: 6px; display: flex; align-items: baseline; gap: 8px; break-after: avoid; }
  h2 .ico { font-size: 12pt; }
  h3 { font-size: 11pt; margin: 8px 0 4px; color: #0f766e; break-after: avoid; }
  p { margin: 0 0 3px; }
  section { break-inside: auto; }
  .steps { list-style: none; padding: 0; margin: 0; }
  .steps li { display: flex; gap: 8px; margin: 0 0 5px; break-inside: avoid; }
  .steps .n { flex: none; width: 20px; height: 20px; border-radius: 50%; background: #0f766e; color: #fff; font-weight: 700; font-size: 9.5pt; display: grid; place-items: center; margin-top: 1px; }
  .cols { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .box { border: 1.5px solid #cfd6df; border-radius: 8px; padding: 8px 10px; break-inside: avoid; }
  .warn { border-color: #b45309; background: #fff7ed; }
  .ok { border-color: #15803d; background: #f0fdf4; }
  table { width: 100%; border-collapse: collapse; font-size: 9.8pt; }
  td, th { border: 1px solid #cfd6df; padding: 4px 6px; vertical-align: top; text-align: left; }
  th { background: #eef6f5; }
  .big { font-size: 11.5pt; font-weight: 700; }
  b.k { background: #eef0f4; border: 1px solid #cfd6df; border-radius: 4px; padding: 0 4px; font-weight: 600; }
  footer { margin-top: 10px; font-size: 8.5pt; color: #5b6372; border-top: 1px solid #cfd6df; padding-top: 6px; }
</style>
</head>
<body>
<header>
  <div class="qr">${qr}</div>
  <div>
    <h1>Качество медпомощи: тест</h1>
    <p class="sub"><b>Инструкция для студента</b> · «Повышение качества медицинской помощи», магистратура</p>
    <span class="url">${APP_URL}</span>
  </div>
</header>

${section('📲', '1. Установка (один раз, с интернетом)', `
<div class="cols">
  <div class="box">
    <h3>iPhone (Safari)</h3>
    ${steps([
      'Отсканируйте QR или откройте ссылку <b>в Safari</b>. Если открылось в Telegram: <b class="k">⋯</b> → «Открыть в Safari».',
      'Кнопка <b class="k">Поделиться</b> → <b>«На экран “Домой”»</b> → «Добавить».',
      'Запускайте приложение со значка <b>Качество МП</b> на главном экране.',
    ])}
  </div>
  <div class="box">
    <h3>Android (Chrome)</h3>
    ${steps([
      'Отсканируйте QR или откройте ссылку <b>в Chrome</b>.',
      'Меню <b class="k">⋮</b> → <b>«Установить приложение»</b> (или «Добавить на главный экран»).',
      'Запускайте приложение со значка <b>Качество МП</b> на главном экране.',
    ])}
  </div>
</div>
<div class="box ok" style="margin-top:8px">
  <p><b>Проверка:</b> включите авиарежим и откройте приложение — оно должно открыться без интернета. Если нет — откройте ещё раз с интернетом и подождите 1 минуту.</p>
</div>`)}

${section('👤', '2. Профиль', steps([
  'На главном экране нажмите <b>«Профиль»</b>: введите <b>ФИО</b> (полностью, как в паспорте), <b>группу</b> и <b>специальность</b> → «Сохранить».',
  'Профиль вводится один раз и хранится только в телефоне. Он попадает в результат экзамена — проверьте, что без ошибок.',
]))}

${section('📖', '3. Теория и тренировка (подготовка)', steps([
  '<b>«Теория»</b> — конспект по каждой из 15 тем: таблицы, схемы (диаграмма Исикавы, Парето, цикл PDSA, контрольная карта и др.) и словарь терминов. Внизу — кнопка «Тренировка по этой теме».',
  '<b>«Тренировка»</b> → выберите тему → число вопросов → «Начать». Ответьте и нажмите <b>«Проверить»</b>: появится правильный ответ и объяснение. Время не ограничено.',
  'В <b>«Статистике»</b> — ваши результаты, слабые темы и график прогресса.',
]))}

${section('📎', '3а. Тренажёр-файл из Telegram (без интернета)', steps([
  `Преподаватель присылает в группу файл <b>${OFFLINE}</b> (или скачайте с сайта: …/${OFFLINE}).`,
  '<b>Android:</b> нажмите на файл → откройте в Chrome. <b>iPhone:</b> во встроенном просмотре Telegram кнопки могут не работать — тогда пользуйтесь приложением (оно тоже работает без интернета).',
  'Внутри: <b>Теория</b>, <b>Тренировка</b> (с объяснениями) и <b>Пробный тест</b> (30 вопросов, 40 минут, балл 0–2.0). Это для подготовки, не официальный экзамен.',
]))}

${section('✍️', '4. Типы заданий — как отвечать', `
<table>
<tr><th style="width:28%">Тип</th><th>Как отвечать</th></tr>
<tr><td>Один / несколько ответов</td><td>Нажмите вариант(ы). Если несколько — отметьте все верные. Часто это мини-кейс из практики клиники.</td></tr>
<tr><td>Верно / неверно</td><td>Нажмите одну из двух кнопок.</td></tr>
<tr><td>Впишите термин</td><td>Напишите термин словом или словосочетанием. Регистр, «ё/е», дефисы и лишние пробелы не важны, но опечатка — ошибка.</td></tr>
<tr><td>Сопоставление</td><td>Для каждого элемента слева выберите пару из списка.</td></tr>
<tr><td>Расставьте по порядку</td><td>Меняйте порядок стрелками <b class="k">▲</b> <b class="k">▼</b> (этапы PDSA, этапы Такмана и т. п.). Если порядок уже верный — нажмите <b>«Сохранить»</b>.</td></tr>
<tr><td>Вставьте пропущенное</td><td>Впишите слово или <b>число</b> в каждое поле. В расчётах можно писать «75», «75%» или «75 %»; дробную часть — через точку или запятую.</td></tr>
<tr><td>Найдите на схеме</td><td>Коснитесь нужного места на схеме — появится метка. Можно перенести.</td></tr>
<tr><td>Подпишите схему</td><td>Выберите подпись, затем коснитесь точки с номером (или перетащите). Повторное касание — очистить.</td></tr>
</table>`)}

${section('📝', '5. Порядок экзамена', `
<h3>До занятия</h3>
${steps([
  'Приложение установлено, профиль заполнен. Телефон заряжен <b>минимум на 50%</b>.',
  'Перед занятием один раз откройте приложение <b>с интернетом</b> — подтянутся обновления.',
])}
<h3>На занятии</h3>
${steps([
  'Преподаватель присылает в Telegram <b>файл теста</b> (.json). Сохраните его: iPhone — «Сохранить в Файлы», Android — «Загрузки».',
  'В приложении: <b>«Экзамен» → «Загрузить файл теста»</b> → выберите сохранённый файл.',
  'Введите <b>код старта</b>, который назовёт преподаватель (например, K7MP-4QX9) → «Далее».',
  '<b>Включите авиарежим</b>, выключите Wi-Fi и мобильные данные. На экране должно появиться «Устройство офлайн».',
  '<b>iPhone:</b> трижды нажмите боковую кнопку → «Гид-доступ». Код <b>вводит преподаватель</b>. (Заранее: Настройки → Универсальный доступ → Гид-доступ → включить.) <b>Android:</b> при старте приложение перейдёт в полноэкранный режим.',
  'Нажмите <b>«Начать»</b>. Обычно <b>30 заданий, 40 минут</b>. Порядок вопросов и вариантов у каждого свой.',
  'Переходите <b>«Далее» / «Назад»</b>; кнопка с номером вверху слева открывает список всех вопросов. Ответы сохраняются автоматически.',
  'В конце: <b>«Сдать тест»</b> → подтвердите. Когда время выйдет, тест сдастся сам.',
  'На экране — <b>балл, процент, время и QR-код</b>. <b>Покажите QR преподавателю</b> — он его отсканирует. После этого преподаватель выключит Гид-доступ.',
])}`)}

${section('⚠️', '6. Правила', `
<div class="box warn">
${steps([
  '<b>Уход из приложения</b> (другое приложение, сворачивание, закрытие) — нарушение. <b>1-й раз — предупреждение, 2-й — тест сдаётся автоматически.</b>',
  'Если во время теста <b>появится интернет</b> — записывается нарушение. Не выключайте авиарежим.',
  'Перевод часов на телефоне тоже записывается как нарушение.',
  'Все нарушения со временем попадают в результат и QR-код; преподаватель их видит.',
  'Копирование и выделение текста отключены.',
])}
</div>`)}

${section('📊', '7. Оценка', `
<p><span class="big">Балл: от 0 до 2.0 с шагом 0.1.</span> Балл = доля верных ответов × 2, с округлением вниз до десятых. Например: 24 из 30 верно → 80% → <b>1.6</b>.</p>
<p>Преподаватель пересчитывает балл по своему ключу — изменять QR бесполезно.</p>`)}

${section('❓', '8. Если что-то не так', `
<table>
<tr><th style="width:30%">Проблема</th><th>Что делать</th></tr>
<tr><td>«Устройство ещё онлайн»</td><td>Включите авиарежим и выключите <b>ещё и Wi-Fi</b>.</td></tr>
<tr><td>«Неверный код»</td><td>Введите код ещё раз (дефис не обязателен). Проверьте, что файл именно для этого занятия.</td></tr>
<tr><td>Файл не выбирается (iPhone)</td><td>В Telegram нажмите на файл → <b class="k">Поделиться</b> → «Сохранить в Файлы», затем выберите в приложении.</td></tr>
<tr><td>Приложение закрылось / телефон выключился</td><td>Откройте приложение снова — тест продолжится, ответы сохранены. Время не останавливается; уход записывается как нарушение.</td></tr>
<tr><td>QR-код не сканируется</td><td>Прибавьте яркость. Если не помогает: <b>«Сохранить результат файлом»</b> → отправьте файл преподавателю в Telegram.</td></tr>
<tr><td>Показать последний результат ещё раз</td><td>Главный экран → <b>«Последний результат»</b>.</td></tr>
</table>`)}

<footer>Качество медпомощи: тест · ${APP_URL} · Схемы нарисованы для приложения. Банк вопросов — черновик, проходит проверку преподавателем.</footer>
</body>
</html>`;

mkdirSync('docs', { recursive: true });
writeFileSync('docs/instrukciya-studenta.html', html, 'utf8');
const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(html, { waitUntil: 'load' });
await page.pdf({ path: 'docs/Instrukciya_studenta_Kachestvo.pdf', format: 'A4', printBackground: true, preferCSSPageSize: true });
await browser.close();
copyFileSync('docs/Instrukciya_studenta_Kachestvo.pdf', 'public/instrukciya.pdf');
console.log('✓ docs/Instrukciya_studenta_Kachestvo.pdf (+ public/instrukciya.pdf)');
