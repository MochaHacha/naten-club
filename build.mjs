import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import data from './assets/schedule-data.js';
import { activities, coaches, hallDetails, holidayNews } from './club-content.mjs';

const { sports, halls, hallOrder, days, shortDays, formats, selectSessions } = data;
const stylesheetVersion = createHash('sha256').update(await readFile('assets/site.css')).digest('hex').slice(0, 12);
const scheduleVersion = createHash('sha256').update(await readFile('assets/schedule-data.js')).digest('hex').slice(0, 12);
const scriptVersion = createHash('sha256').update(await readFile('assets/site.js')).digest('hex').slice(0, 12);
const official = 'https://naten.club/';
const clubPhotos = base => base + 'assets/club/';
const galleryPhotos = ['nat_galer1.png', 'nat_galer2.png', 'nat_galer3.png'];
const pages = new Map();
const mainNav = [
  ['raspisanie', 'Расписание'], ['badminton', 'Бадминтон'], ['nastolnyy-tennis', 'Настольный теннис'],
  ['zaly', 'Универсальные залы'], ['sbory', 'Сборы'], ['o-klube', 'О клубе'],
];
const mail = '<a href="mailto:ball@naten.club">ball@naten.club</a>';
const phone = hall => 'tel:' + hall.phone.replace(/[^+\d]/g, '');
const contactIcons = {
  phone: 'M6 3H4a1 1 0 0 0-1 1c0 9.4 7.6 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 2a14 14 0 0 1-7-7l2-2-2-5Z',
  telegram: 'M22 3 2 10l7 3 3 7 10-17ZM9 13l7-5',
  whatsapp: 'M5 18 3 22l5-1a9 9 0 1 0-3-3ZM9 8l-1 1c0 3 3 6 6 7l2-2-3-2-1 1-2-2 1-1-2-2Z',
  max: 'M6 19l-3 2v-8a9 9 0 1 1 9 8c-2 0-4-.7-6-2ZM8 15v-5l4 4 4-4v5',
  contacts: 'M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 1 1 16 0ZM15 10a3 3 0 1 0-6 0 3 3 0 0 0 6 0Z',
};
const contactLink = (icon, href, label) =>
  '<a class="contact-link contact-' + icon + '" href="' + href + '" title="' + label + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="' +
  contactIcons[icon] + '"/></svg><span>' + label + '</span></a>';
const messengerLinks = (hall, maxUrl) =>
  contactLink('telegram', 'https://t.me/' + phone(hall).slice(4), 'Telegram') +
  contactLink('whatsapp', 'https://wa.me/' + phone(hall).slice(5), 'WhatsApp') +
  contactLink('max', maxUrl, 'MAX');
const photo = (base, name, alt, cls = '') => '<img class="' + cls + '" data-club-photo loading="lazy" decoding="async" src="' + clubPhotos(base) + name + '" alt="' + alt + '">';
const mapQuery = hall => 'text=' + encodeURIComponent('Москва, ' + hall.street);
const map = (hall, key) => {
  const constructor = hallDetails[key].mapConstructor;
  return 'https://yandex.ru/maps/?' + (constructor ? 'um=constructor%3A' + constructor + '&amp;source=constructorLink' : mapQuery(hall));
};
const mapWidget = (hall, key) => {
  const constructor = hallDetails[key].mapConstructor;
  const query = constructor ? 'um=constructor%3A' + constructor + '&amp;source=constructor' : mapQuery(hall) + '&amp;z=16';
  return 'https://yandex.ru/map-widget/v1/?' + query;
};
const url = (base, route = '') => base + (route ? route + '/' : '') + 'index.html';
const link = (base, route, label, cls = '', suffix = '') => '<a class="' + cls + '" href="' + url(base, route) + suffix + '">' + label + '</a>';
const button = (base, route, label, secondary = false, suffix = '') => link(base, route, label, 'button' + (secondary ? ' secondary' : ''), suffix);
const add = (route, title, description, body, lang = 'ru') => pages.set(route, { title, description, body, lang });
const section = (title, content) => '<section class="section wrap"><h2>' + title + '</h2>' + content + '</section>';
const tile = (base, route, title, text, label = 'Подробнее') => '<article class="plain-card"><h3>' + title + '</h3><p>' + text + '</p>' + link(base, route, label, 'text-link') + '</article>';
const cards = (...items) => '<div class="cards">' + items.join('') + '</div>';
const note = text => '<p class="note">' + text + '</p>';

function banner(base, title, text, actions = '', image = '') {
  return '<section class="page-banner"><div class="wrap banner-inner"><div><p class="breadcrumb">' +
    link(base, '', 'Главная') + ' <span>/</span> ' + title + '</p><h1>' + title + '</h1><p class="lede">' + text +
    '</p>' + (actions ? '<div class="actions">' + actions + '</div>' : '') + '</div>' +
    (image ? '<div class="banner-photo">' + photo(base, image, title) + '</div>' : '') + '</div></section>';
}

function schedule(base, compact, sport = 'all') {
  const control = (key, title, entries, all) => '<label><span>' + title + '</span><select name="' + key +
    '"><option value="all">' + all + '</option>' + entries.map(([value, name]) =>
      '<option value="' + value + '"' + (key === 'sport' && value === sport ? ' selected' : '') + '>' + name + '</option>').join('') + '</select></label>';
  const dayButtons = ['all', ...Object.keys(days)].map((key, index) => '<button type="button" aria-pressed="' +
    (key === 'all') + '" data-day="' + key + '" aria-label="' + (days[key] || 'Вся неделя') + '">' +
    (shortDays[index - 1] || 'Вся неделя') + '</button>').join('');
  const displayedFormats = Object.entries(formats).filter(([key]) => !compact || key !== 'tournament');
  const fallback = '<noscript><p>Фильтры расписания требуют JavaScript.</p>' + (!compact ? '<ul>' +
    selectSessions({ sport }).map(row => '<li>' + days[row.day] + ', ' + (row.time || 'время уточняйте') + ' — ' + sports[row.sport] +
      ', ' + row.title + ', ' + halls[row.hall].name + '</li>').join('') + '</ul>' : '') + '</noscript>';
  return '<div class="schedule" data-schedule data-base="' + base + '"' + (compact ? ' data-compact="true"' : '') + '>' +
    '<form class="filters" aria-label="Фильтры расписания">' + control('sport', 'Вид спорта', Object.entries(sports), 'Все виды спорта') +
    control('hall', 'Зал', hallOrder.map(key => [key, halls[key].name]), 'Все залы') +
    control('format', 'Формат', displayedFormats, 'Все занятия') +
    '</form><div class="day-picker" role="group" aria-label="День недели">' + dayButtons + '</div>' +
    '<p class="results-count" data-summary aria-live="polite"></p><div data-results></div>' + fallback +
    '<div class="schedule-foot"><p>Еженедельный график, время московское. Перед визитом уточните время и наличие мест в зале.</p>' +
    (compact ? '<a class="button secondary" data-full-link href="' + url(base, 'raspisanie') + '">Полное расписание</a>' : '') + '</div></div>';
}

function activityCards(base, keys = Object.keys(activities)) {
  return cards(...keys.map(key => {
    const item = activities[key];
    return '<article class="image-card ' + key + '"><div class="card-photo">' + photo(base, item.photo, item.name) +
      '</div><div class="card-body"><h3>' + item.name + '</h3><p>' + item.intro + '</p>' +
      link(base, item.url, 'О направлении', 'text-link') + '</div></article>';
  }));
}

function prices(item) {
  return '<div class="price-list"><dl>' + item.prices.map(([label, amount]) =>
    '<div><dt>' + label + '</dt><dd>' + amount + '</dd></div>').join('') + '</dl>' +
    note(item.note) + '</div>';
}

function gallery(base, names, label = 'NATEN', offset = 0) {
  return '<div class="gallery">' + names.map((name, index) =>
    '<a href="' + clubPhotos(base) + name + '" aria-label="Открыть фото ' + (offset + index + 1) + ' — ' + label + '">' +
    photo(base, name, label + ', фото ' + (offset + index + 1)) + '<span>Увеличить фото</span></a>'
  ).join('') + '</div>';
}

const hallAlbums = Object.fromEntries(await Promise.all(hallOrder.map(async key => {
  const directory = 'halls/' + halls[key].url + '/';
  const files = await readdir('assets/club/' + directory);
  return [key, files.filter(name => name.endsWith('.webp')).sort().slice(0, 5).map(name => directory + name)];
})));

function hallPhotoSections(base, keys) {
  return keys.map(key => {
    const hall = halls[key];
    return section(hall.name, '<p>' + hall.street + '</p><div class="photo-carousel">' +
      gallery(base, hallAlbums[key], hall.name) + '<div class="carousel-controls" hidden>' +
      '<button type="button" class="button secondary" data-slide="-1" aria-label="Предыдущая фотография">←</button>' +
      '<button type="button" class="button secondary" data-slide="1" aria-label="Следующая фотография">→</button></div></div>' +
      link(base, hall.url, 'О зале', 'text-link'));
  }).join('');
}

function coachCard(base, [name, description, portrait]) {
  return '<article class="image-card coach">' +
    (portrait ? '<div class="coach-photo">' + photo(base, portrait, name) + '</div>' : '<div class="coach-mark">' + photo(base, 'nat_logo.png', '') + '</div>') +
    '<div class="card-body"><h3>' + name + '</h3><p>' + description + '</p></div></article>';
}

function newsCard(base) {
  return '<article class="plain-card"><time datetime="2024-04-22">22 апреля 2024</time><h3>' +
    link(base, holidayNews, 'График работы на майских праздниках') + '</h3></article>';
}

add('', 'Бадминтон и настольный теннис в Москве', 'NATEN — тренировки для детей и взрослых, аренда кортов и столов. Расписание трёх залов Москвы.', base =>
  '<section class="hero"><div class="wrap hero-inner"><div class="hero-copy"><p class="eyebrow">Спортивный клуб NATEN</p>' +
  '<h1>Бадминтон и<br>настольный теннис</h1><p class="lede">Тренировки для детей и взрослых в трёх залах Москвы.</p><div class="actions">' +
  '<a class="button" href="#schedule">Смотреть расписание</a>' + button(base, 'kontakty', 'Найти зал', true) +
  '</div></div></div></section>' +
  '<section id="schedule" class="section wrap schedule-section"><div class="section-head"><div><p class="eyebrow">Тренировки</p>' +
  '<h2>Расписание</h2></div><p>Выберите день, спорт и зал.</p></div>' + schedule(base, true) + '</section>' +
  section('Новости', cards(newsCard(base))) +
  '<section class="club-band"><div class="wrap"><div><h2>О клубе</h2>' +
  '<p>С 2007 года проводим групповые и индивидуальные тренировки, турниры и спортивные сборы.</p></div>' +
  button(base, 'o-klube', 'Познакомиться с клубом') + '</div></section>' +
  section('Тренеры', cards(...[coaches.badminton[0], coaches.tennis[0]].map(coach => coachCard(base, coach))) +
    '<div class="actions">' + button(base, 'trenery', 'Все тренеры', true) + '</div>'));

add('raspisanie', 'Расписание тренировок', 'Еженедельный график NATEN. Фильтры по залу, виду спорта, дню и формату.', base =>
  banner(base, 'Расписание тренировок', 'Найдите занятие по виду спорта, залу и дню недели.') +
  '<section class="section wrap schedule-section">' + schedule(base, false) + '</section>');
add('trenirovki', 'Тренировки', 'Направления спортивного клуба NATEN.', base =>
  banner(base, 'Тренировки', 'Бадминтон и настольный теннис для детей и взрослых. Командные виды спорта и аренда залов.',
    button(base, 'raspisanie', 'Смотреть расписание')) +
  section('Выберите направление', activityCards(base)) +
  section('Форматы занятий', cards(
    tile(base, 'detskie-gruppy', 'Детские группы', 'Занятия для юных игроков.', 'О секциях'),
    tile(base, 'ceny', 'Индивидуальные занятия', 'Персональная работа с тренером.', 'Смотреть цены'),
    tile(base, 'zaly', 'Самостоятельная игра', 'Аренда кортов, столов и командных площадок.', 'Выбрать зал'))));

for (const [key, item] of Object.entries(activities)) {
  add(item.url, item.name, item.intro, base => banner(base, item.name, item.intro,
    item.prices ? '' : button(base, 'kontakty', 'Связаться с залом'), item.photo) +
    (item.prices ? section('Расписание', schedule(base, false, key)) : '') +
    hallPhotoSections(base, item.halls) +
    (item.prices ? section('Цены', prices(item) + button(base, 'trenery', 'Тренеры', true, '#' + key)) +
      section('Ещё в клубе', cards(
        tile(base, 'sbory', 'Спортивные сборы', 'Выездные занятия для детей и взрослых.'),
        tile(base, 'turniry', 'Турниры', 'Соревнования для любителей и опытных игроков.'),
        tile(base, 'pravila-igry', 'Правила игры', 'Основные правила и документы.'))) : '') +
    (key === 'badminton' ? section('Игровые сообщества', '<div class="messenger-links">' +
      contactLink('telegram', 'https://t.me/NATEN_badm_sw', 'Группы NATEN в Telegram') +
      contactLink('telegram', 'https://t.me/naten_free_games', 'Свободные игры') + '</div>') : ''));
}

add('zaly', 'Универсальные залы', 'Площадки для командных игр в двух залах клуба NATEN.', base =>
  banner(base, 'Универсальные залы', 'Площадки для волейбола, мини-футбола и баскетбола на Юго-Западной и Серпуховской.') +
  hallPhotoSections(base, ['south', 'serp']));

for (const key of hallOrder) {
  const hall = halls[key];
  const detail = hallDetails[key];
  const albumPath = 'halls/' + hall.url + '/';
  const album = (await readdir('assets/club/' + albumPath)).filter(name => name.endsWith('.webp')).sort().map(name => albumPath + name);
  add(hall.url, hall.name, detail.intro, base => banner(base, hall.name, detail.intro,
    button(base, 'raspisanie', 'Расписание зала', false, '?hall=' + key) +
    '<a class="button secondary" href="' + phone(hall) + '">Позвонить в зал</a>', detail.photo) +
    section('Что есть в зале', '<dl class="hall-specs">' + detail.specs.map(([label, value]) =>
      '<div><dt>' + label + '</dt><dd>' + value + '</dd></div>').join('') + '</dl>') +
    section('Фотографии зала', gallery(base, album.slice(0, 3), hall.name) +
      '<details class="album-more"><summary>Весь альбом (' + album.length + ' фото)</summary>' +
      gallery(base, album.slice(3), hall.name, 3) + '</details>') +
    section('Как добраться', '<div class="split"><div><h3>' + hall.street + '</h3><p><a class="text-link" href="' +
      map(hall, key) + '">Открыть в Яндекс Картах</a></p><p><a href="' + phone(hall) + '">' + hall.phone +
      '</a></p></div><p>' + (detail.entrance || '') + '</p></div>') +
    section('Виды спорта', activityCards(base, Object.keys(activities).filter(sport => activities[sport].halls.includes(key)))) +
    section('Перед посещением', '<p>Возьмите спортивную обувь с чистой подошвой, которая не оставляет следов.</p>'));
}

add('ceny', 'Цены и абонементы', 'Стоимость занятий, абонементов и аренды в клубе NATEN.', base =>
  banner(base, 'Цены и абонементы', 'Занятия в группе, индивидуальные тренировки и аренда. Условия и наличие мест уточняйте в зале.',
    button(base, 'kontakty', 'Контакты залов')) +
  section('Бадминтон', prices(activities.badminton)) + section('Настольный теннис', prices(activities.tennis)) +
  section('Командные площадки', activityCards(base, ['volleyball', 'football'])));

add('trenery', 'Тренеры', 'Тренерский состав по бадминтону и настольному теннису.', base =>
  banner(base, 'Тренеры', 'Тренеры клуба по бадминтону и настольному теннису.', button(base, 'raspisanie', 'Подобрать тренировку')) +
  Object.entries(coaches).map(([key, group]) => '<section class="section wrap" id="' + key + '"><h2>' + sports[key] +
    '</h2>' + cards(...group.map(coach => coachCard(base, coach))) + '</section>').join(''));

add('detskie-gruppy', 'Детские группы', 'Секции бадминтона и настольного тенниса для детей.', base =>
  banner(base, 'Детские группы', 'Занятия по бадминтону и настольному теннису для детей. Администратор подскажет, какая группа подойдёт ребёнку.',
    button(base, 'raspisanie', 'График детских групп', false, '?format=kids')) +
  section('Выберите спорт', activityCards(base, ['badminton', 'tennis'])) +
  section('Группы для детей и взрослых', '<p>В клубе также есть смешанные группы. Они отмечены в расписании.</p>' +
    button(base, 'raspisanie', 'Открыть расписание', true)));

add('o-klube', 'О клубе', 'О спортивном клубе NATEN, его направлениях и услугах.', base =>
  banner(base, 'О клубе', 'Спортивный клуб NATEN был основан в 2007 году. В наших залах можно поиграть в бадминтон и настольный теннис.',
    button(base, 'kontakty', 'Посмотреть залы'), 'nat_kart6.png') +
  section('Услуги', '<p>В клубах работают детские и взрослые секции, проводятся игровые групповые занятия и индивидуальные спарринги, организовываются профессиональные и любительские турниры, а также предоставляются площадки для бадминтона и столы для настольного тенниса.</p><ul class="club-services">' + [
    'Индивидуальные занятия', 'Детская секция', 'Групповые занятия', 'Спортивные сборы',
    'Продажа оборудования и инвентаря', 'Любительские соревнования', 'Профессиональные турниры',
    'Корпоративные тренировки и турниры', 'Столы для настольного тенниса', 'Площадки и корты для бадминтона',
    'Перетяжка ракеток', 'Аренда оборудования настольного тенниса и бадминтона',
    'Ремонт ракеток', 'Площадки для мини-футбола и волейбола', 'Аренда универсального зала',
  ].map(service => '<li>' + service + '</li>').join('') + '</ul>') +
  section('Фотографии клуба', gallery(base, ['shablon_glavnaya_foto_sportsmenov.png', ...galleryPhotos])));

add('sbory', 'Спортивные сборы', 'Информация о выездных сборах NATEN.', base =>
  banner(base, 'Спортивные сборы', 'Клуб проводит выездные тренировки по бадминтону и настольному теннису для детей и взрослых.',
    button(base, 'novosti', 'Новости клуба')) +
  section('Как проходят сборы', '<p>Клуб описывает короткие выезды в Подмосковье и более длительные программы в Кисловодске. Ближайшие даты, условия участия и наличие мест уточняйте у клуба.</p>' +
    button(base, 'kontakty', 'Связаться с клубом', true)));

add('turniry', 'Турниры', 'Любительские турниры NATEN и корпоративные соревнования.', base =>
  banner(base, 'Турниры', 'В NATEN проводят любительские и профессиональные соревнования по настольному теннису и бадминтону.',
    button(base, 'raspisanie', 'График турниров', false, '?format=tournament')) +
  section('Настольный теннис', '<p>Опубликованный еженедельный график включает турниры с ограничением по рейтингу в зале на Улице 1905 года.</p>' +
    button(base, '1905-goda', 'Посмотреть зал', true)) +
  section('Бадминтон и корпоративные турниры', '<p>Условия участия и организацию турнира для команды можно обсудить с администратором клуба.</p>' +
    button(base, 'kontakty', 'Контакты', true)));

add('pravila-igry', 'Правила игры', 'Основы правил бадминтона и настольного тенниса.', base =>
  banner(base, 'Правила игры', 'Основные правила для тех, кто готовится к первой игре.') +
  section('Настольный теннис', '<p>Игрок возвращает мяч после одного отскока на своей половине стола. Партия идёт до 11 очков с преимуществом хотя бы в два очка.</p><a class="text-link" href="' +
    'https://b32a6a5d-1138-406e-9d2c-12a6caca1858.filesusr.com/ugd/281f70_5063a3693c0a46df83b91455029b226d.pdf">Полные правила (PDF)</a>') +
  section('Бадминтон', '<p>Волан перебивают через сетку и стараются направить в границы площадки соперника. Правила различают одиночную и парную игру.</p><a class="text-link" href="' +
    'https://b32a6a5d-1138-406e-9d2c-12a6caca1858.filesusr.com/ugd/281f70_15b38be5bcb346179560b40f36a03849.pdf">Полные правила (PDF)</a>'));

add('kontakty', 'Контакты', 'Телефоны, адреса и электронная почта клуба NATEN.', base =>
  banner(base, 'Контакты', 'Для записи, аренды и вопросов по расписанию позвоните в нужный зал.') +
  section('Залы на карте', '<label class="map-picker" hidden>Выберите зал <select>' + hallOrder.map(key =>
    '<option value="' + mapWidget(halls[key], key) + '">' + halls[key].name + '</option>').join('') +
    '</select></label><iframe class="hall-map" src="' + mapWidget(halls.south, 'south') +
    '" title="Залы NATEN на Яндекс Картах" loading="lazy"></iframe>' + cards(...hallOrder.map(key => {
    const hall = halls[key];
    return '<article class="plain-card"><h3>' + link(base, hall.url, hall.name) + '</h3><p>' + hall.street +
      '</p><div class="messenger-links">' + contactLink('phone', phone(hall), hall.phone) + '</div><div class="messenger-links icon-links">' +
      messengerLinks(hall, '#max-contact') + '</div><p><a href="' + map(hall, key) + '">Открыть в Яндекс Картах</a></p></article>';
  })) + '<p id="max-contact">В MAX найдите нужный зал по указанному номеру телефона.</p>') +
  section('Электронная почта', '<p>' + mail + '</p>'));

add('novosti', 'Новости клуба', 'Объявления и архив новостей NATEN.', base =>
  banner(base, 'Новости клуба', 'Объявления о работе залов и событиях клуба.') +
  section('Архив', cards(newsCard(base))));
add(holidayNews, 'График работы на праздниках', 'Архивное объявление от 22 апреля 2024 года.', base =>
  banner(base, 'График работы на праздниках', 'Архив, 22 апреля 2024') +
  section('Майские праздники 2024', '<div class="price-list"><dl><div><dt>Улица 1905 года</dt><dd>27 апреля — будний график, 9 мая зал закрыт.</dd></div>' +
    '<div><dt>Серпуховская</dt><dd>27 апреля — будний график, 1–9 мая зал закрыт.</dd></div>' +
    '<div><dt>Юго-Западная</dt><dd>27 апреля — будний график, 2–8 мая — обычный. 29–30 апреля, 1 и 9–12 мая зал закрыт.</dd></div></dl></div>' +
    button(base, 'raspisanie', 'Недельное расписание', true)));

add('policy', 'Политика конфиденциальности', 'Политика обработки персональных данных NATEN.', base =>
  banner(base, 'Политика конфиденциальности', 'Официальную редакцию публикует спортивный клуб NATEN.') +
  section('Документ клуба', '<a class="text-link" href="' + official + 'policy/">Открыть действующую редакцию</a><p>По вопросам работы клуба: ' + mail + '.</p>'));

add('en/glavnaya-stranica-english', 'NATEN Sports Club', 'Badminton and table tennis in Moscow.', base =>
  '<section class="page-banner"><div class="wrap"><h1>NATEN Sports Club</h1><p class="lede">Badminton and table tennis for children and adults in Moscow.</p><div class="actions">' +
  button(base, 'raspisanie', 'Training schedule') + button(base, 'kontakty', 'Club contacts', true) + '</div></div></section>' +
  section('Our locations', cards(...hallOrder.map(key => {
    const hall = halls[key];
    return '<article class="plain-card"><h3>' + ({ south: 'Yugo-Zapadnaya', serp: 'Serpukhovskaya', 1905: 'Ulitsa 1905 Goda' })[key] +
      '</h3><p>' + hall.street + '</p><a href="' + phone(hall) + '">' + hall.phone + '</a></article>';
  }))), 'en');

function layout(base, route, entry) {
  const { title, description, body, lang } = entry;
  const nav = mainNav.map(([slug, label]) => '<a href="' + url(base, slug) + '"' +
    (route === slug ? ' aria-current="page"' : '') + '>' + label + '</a>').join('');
  const brand = '<a class="wordmark" href="' + url(base) + '" aria-label="NATEN — главная"><img src="' + clubPhotos(base) + 'nat_logo_new1.png" width="32" height="32" alt="">NATEN</a>';
  return '<!doctype html><html lang="' + lang + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<meta name="description" content="' + description + '"><meta name="theme-color" content="#102720"><title>' +
    title + ' | NATEN</title><link rel="icon" href="' + clubPhotos(base) + 'nat_logo_new1.png"><link rel="stylesheet" href="' + base + 'assets/site.css' +
    '?v=' + stylesheetVersion + '"><script defer src="' + base +
    'assets/site.js?v=' + scriptVersion + '"></script><script defer src="' + base + 'assets/schedule-data.js?v=' + scheduleVersion + '"></script><script defer src="' + base +
    'assets/schedule-ui.js"></script></head><body><a class="skip" href="#main">К содержанию</a><header class="masthead">' +
    '<div class="wrap header-inner">' + brand + '<nav class="main-nav" aria-label="Основное меню">' + nav +
    '</nav><div class="header-actions">' + contactLink('phone', phone(halls.south), halls.south.phone) +
    '<details class="mobile-menu"><summary>Меню</summary><nav aria-label="Основное меню">' + nav +
    '</nav></details></div></div><div class="wrap header-contacts icon-links">' +
    messengerLinks(halls.south, url(base, 'kontakty') + '#max-contact') + contactLink('contacts', url(base, 'kontakty'), 'Контакты') +
    '</div></header><main id="main">' + body(base) +
    '</main><footer><div class="wrap footer-grid"><div>' + brand + '<p>Спортивный клуб в Москве</p>' + mail +
    '</div><nav aria-label="Разделы сайта">' + mainNav.map(([slug, label]) => link(base, slug, label)).join('') + '</nav>' +
    '<nav aria-label="Дополнительно">' + link(base, 'kontakty', 'Контакты') + link(base, 'ceny', 'Цены') + link(base, 'novosti', 'Новости') +
    link(base, 'turniry', 'Турниры') + link(base, 'sbory', 'Сборы') + link(base, 'policy', 'Политика конфиденциальности') +
    link(base, 'en/glavnaya-stranica-english', 'English') + '</nav></div><div class="wrap footer-bottom">© NATEN</div></footer></body></html>';
}

for (const [route, entry] of pages) {
  const base = route ? '../'.repeat(route.split('/').length) : './';
  const directory = path.join('dist', route);
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, 'index.html'), layout(base, route, entry), 'utf8');
}
await cp('assets', 'dist/assets', { recursive: true });
console.log('Готово страниц: ' + pages.size);
