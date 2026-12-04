import { useEffect, useState } from 'react';
import { getProfile, setKV } from '../db';
import { useI18n } from '../i18n';
import { navigate } from '../router';
import { Screen } from '../components/Layout';
import type { Profile } from '../types';

export const FACULTIES = [
  'Акушерство и гинекология',
  'Аллергология и иммунология',
  'Анестезиология и реаниматология',
  'Гастроэнтерология',
  'Гематология',
  'Генетика медицинская',
  'Гериатрия',
  'Дерматовенерология',
  'Детская кардиология и ревматология',
  'Детская неврология',
  'Детская онкология',
  'Детская стоматология',
  'Детская хирургия',
  'Детская эндокринология',
  'Диетология',
  'Инфекционные болезни',
  'Кардиология',
  'Кардиохирургия',
  'Клиническая лабораторная диагностика',
  'Клиническая фармакология',
  'Колопроктология',
  'Комбустиология',
  'Лучевая диагностика (радиология)',
  'Лучевая терапия',
  'Медицинская психология',
  'Медицинская реабилитация',
  'Народная медицина',
  'Неврология',
  'Нейрохирургия',
  'Неонатология',
  'Нефрология',
  'Общая врачебная практика (семейная медицина)',
  'Общественное здравоохранение',
  'Онкология',
  'Ортодонтия',
  'Ортопедическая стоматология',
  'Оториноларингология',
  'Офтальмология',
  'Паразитология',
  'Патологическая анатомия',
  'Педиатрия',
  'Пластическая хирургия',
  'Профпатология',
  'Психиатрия',
  'Психиатрия-наркология',
  'Пульмонология',
  'Ревматология',
  'Сердечно-сосудистая хирургия',
  'Скорая медицинская помощь',
  'Спортивная медицина',
  'Стоматология терапевтическая',
  'Судебно-медицинская экспертиза',
  'Сурдология',
  'Терапия (внутренние болезни)',
  'Токсикология',
  'Торакальная хирургия',
  'Травматология и ортопедия',
  'Трансфузиология',
  'Ультразвуковая диагностика',
  'Управление здравоохранением',
  'Урология',
  'Фармация',
  'Физиотерапия',
  'Фтизиатрия',
  'Функциональная диагностика',
  'Хирургическая стоматология',
  'Хирургия',
  'Челюстно-лицевая хирургия',
  'Эндокринология',
  'Эндоскопия',
  'Эпидемиология',
  'Другое',
];

export function ProfileScreen() {
  const { t } = useI18n();
  const [p, setP] = useState<Profile>({ fullName: '', group: '', faculty: '' });
  useEffect(() => {
    getProfile().then((x) => x && setP(x));
  }, []);
  const valid = p.fullName.trim().length >= 3 && p.group.trim().length >= 1 && p.faculty !== '';
  const save = async () => {
    await setKV('profile', { fullName: p.fullName.trim().replace(/\s+/g, ' '), group: p.group.trim(), faculty: p.faculty });
    navigate('/');
  };
  return (
    <Screen
      title={t('profile')}
      bottom={
        <button className="btn primary" disabled={!valid} onClick={save}>
          {t('save')}
        </button>
      }
    >
      <label className="field">
        {t('fullName')}
        <input className="input" autoComplete="name" value={p.fullName} onChange={(e) => setP({ ...p, fullName: e.target.value })} />
      </label>
      <label className="field">
        {t('group')}
        <input className="input" value={p.group} onChange={(e) => setP({ ...p, group: e.target.value })} />
      </label>
      <label className="field">
        {t('faculty')}
        <select className="input" value={p.faculty} onChange={(e) => setP({ ...p, faculty: e.target.value })}>
          {p.faculty === '' && <option value="">— выберите —</option>}
          {p.faculty !== '' && !FACULTIES.includes(p.faculty) && <option>{p.faculty}</option>}
          {FACULTIES.map((f) => (
            <option key={f}>{f}</option>
          ))}
        </select>
      </label>
      <p className="muted small">{t('profileHint')}</p>
    </Screen>
  );
}
