function createSchedule() {
  const sports = { badminton: 'Бадминтон', tennis: 'Настольный теннис' };
  const days = { mon: 'Понедельник', tue: 'Вторник', wed: 'Среда', thu: 'Четверг', fri: 'Пятница', sat: 'Суббота', sun: 'Воскресенье' };
  const shortDays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
  const halls = {
    south: { name: 'Юго-Западная', street: 'Проспект Вернадского, 82с5', phone: '+7 499 553-09-96', url: 'yugo-zapadnaya' },
    serp: { name: 'Серпуховская', street: '1-й Щипковский переулок, 23с2', phone: '+7 499 653-60-20', url: 'serpukhovskaya' },
    1905: { name: 'Улица 1905 года', street: 'Улица 1905 года, 7с1', phone: '+7 495 929-70-73', url: '1905-goda' },
  };
  const hallOrder = ['south', 'serp', '1905'];
  const formats = { group: 'Группы', kids: 'Детские группы', play: 'Свободные игры', individual: 'Аренда и индивидуальные', tournament: 'Турниры' };
  const allDays = Object.keys(days);
  const sessions = [];
  function add(sport, hall, format, title, daysString, time, note = '') {
    for (const day of daysString.split(' ')) sessions.push({ sport, hall, format, title, day, time, note });
  }
  const bad = (...entry) => add('badminton', ...entry);
  const tennis = (...entry) => add('tennis', ...entry);

  bad('south', 'kids', 'Детская группа', 'mon wed fri', '18:00–19:00', 'Андрей Якушев');
  bad('south', 'group', 'Группа для детей и взрослых', 'sat', '13:00–15:00', 'Сергей Сверчков · техника и игры');
  bad('south', 'group', 'Вечерняя группа', 'mon', '20:00–23:00', 'Ярослав Мартынов · техника и игры');
  bad('south', 'group', 'Вечерняя группа', 'tue thu', '20:00–23:00', 'Елена Ларченко · техника и игры');
  bad('south', 'group', 'Вечерняя группа', 'wed', '20:00–23:00', 'Никита Емельянов · техника и игры');
  bad('south', 'group', 'Вечерняя группа', 'fri', '20:00–23:00', 'Илья Обидин · разминка и игры');
  bad('south', 'group', 'Группа для детей и взрослых', 'sun', '19:00–22:00', 'Илья Обидин · разминка и игры');
  bad('south', 'play', 'Парные игры', 'mon tue', '19:00–22:00', 'Марина Огородник');
  bad('south', 'play', 'Парные игры', 'thu', '20:00–23:00', 'Марина Огородник');
  bad('south', 'play', 'Парные игры', 'fri', '18:00–22:00', 'Марина Огородник');
  bad('south', 'play', 'Парные игры', 'sat', '17:30–20:00', 'Марина Огородник');
  bad('south', 'play', 'Парные игры', 'sun', '19:00–22:00', 'Марина Огородник');
  bad('south', 'play', 'Одиночные игры', 'sat', '10:00–12:00');
  bad('south', 'play', 'Одиночные игры', 'sun', '16:00–19:00', 'Елена Ковалёва · игры на счёт');
  bad('south', 'play', 'Одиночные игры', 'sun', '17:00–19:00');
  bad('serp', 'kids', 'Детская группа', 'tue thu', '');
  bad('serp', 'group', 'Вечерняя группа', 'mon', '20:30–23:00', 'Сергей Игошин / Владимир Игошин');
  bad('serp', 'group', 'Вечерняя группа', 'tue', '21:00–23:00', 'Илья Обидин');
  bad('serp', 'group', 'Вечерняя группа', 'thu', '21:00–23:00', 'Иван Васюков');
  bad('serp', 'group', 'Вечерняя группа', 'fri', '20:00–23:00', 'Сергей Игошин / Владимир Игошин');
  bad('serp', 'group', 'Вечерняя группа', 'sat', '20:00–22:00', 'Сергей Игошин / Владимир Игошин');
  bad('serp', 'group', 'Вечерняя группа', 'sun', '19:00–22:00', 'Иван Васюков');

  tennis('south', 'group', 'Вечерняя группа', 'mon wed', '19:00–21:00');
  tennis('south', 'group', 'Вечерняя группа', 'tue thu', '19:00–21:00', 'Зафар Шодиев');
  tennis('south', 'group', 'Группа для детей и взрослых', 'sat', '12:00–15:00', 'Зафар Шодиев');
  tennis('south', 'group', 'Группа для детей и взрослых', 'sun', '17:00–19:00', 'Зафар Шодиев');
  tennis('serp', 'group', 'Группа для детей и взрослых', 'tue thu', '19:00–21:00');
  tennis('serp', 'group', 'Группа для детей и взрослых', 'sat', '12:00–14:00');
  tennis('serp', 'individual', 'Аренда и индивидуальные занятия', 'mon tue thu fri', '18:00–23:00');
  tennis('serp', 'individual', 'Аренда и индивидуальные занятия', 'sat sun', '10:00–22:00');
  tennis('1905', 'group', 'Утренняя группа', 'wed', '09:00–10:30');
  tennis('1905', 'group', 'Утренняя группа', 'sat sun', '11:00–13:00');
  tennis('1905', 'group', 'Вечерняя группа', 'mon wed', '21:00–23:00');
  tennis('1905', 'group', 'Вечерняя группа', 'tue thu fri', '21:00–23:00', 'Александр Шушкин');
  tennis('1905', 'group', 'Вечерняя группа', 'sat', '16:30–18:30');
  tennis('1905', 'group', 'Вечерняя группа', 'sun', '20:00–22:00');
  const tournaments = [
    ['mon', '10:30', 190], ['mon', '12:30', 385], ['wed', '12:30', 290],
    ['fri', '12:30', 225], ['sat', '13:30', 225], ['sat', '19:00', 255],
    ['sun', '13:30', 125], ['sun', '17:00', 175],
  ];
  for (const [day, time, max] of tournaments) tennis('1905', 'tournament', 'Турнир МАКС-' + max, day, time);

  function selectSessions(filters = {}) {
    return sessions.filter(row => Object.entries(filters).every(([key, value]) => !value || value === 'all' || value === row[key]))
      .sort((a, b) => allDays.indexOf(a.day) - allDays.indexOf(b.day) || (a.time || '99').localeCompare(b.time || '99'));
  }
  return { days, shortDays, sports, halls, hallOrder, formats, selectSessions };
}

if (typeof module !== 'undefined') module.exports = createSchedule();
else window.natenSchedule = createSchedule();
