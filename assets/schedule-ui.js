(() => {
  const data = window.natenSchedule;
  const board = document.querySelector('[data-schedule]');
  if (!board || !data) return;

  const form = board.querySelector('form');
  const results = board.querySelector('[data-results]');
  const summary = board.querySelector('[data-summary]');
  const days = [...board.querySelectorAll('[data-day]')];
  const params = new URLSearchParams(location.search);
  const initialDay = board.dataset.compact
    ? new Intl.DateTimeFormat('en', { weekday: 'short', timeZone: 'Europe/Moscow' }).format().toLowerCase()
    : 'all';
  let day = days.some(button => button.dataset.day === params.get('day')) ? params.get('day') : initialDay;
  for (const select of form.querySelectorAll('select')) {
    if ([...select.options].some(option => option.value === params.get(select.name))) select.value = params.get(select.name);
  }

  function render() {
    const filters = Object.fromEntries(new FormData(form));
    filters.day = day;
    const sessions = data.selectSessions(filters).filter(row => !board.dataset.compact || row.format !== 'tournament');
    for (const button of days) button.setAttribute('aria-pressed', String(button.dataset.day === day));

    const linkParams = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) if (value !== 'all') linkParams.set(key, value);
    const fullLink = board.querySelector('[data-full-link]');
    if (fullLink) {
      fullLink.href = board.dataset.base + 'raspisanie/index.html' + (linkParams.size ? '?' + linkParams : '');
    } else if (location.protocol !== 'file:') {
      history.replaceState(null, '', location.pathname + (linkParams.size ? '?' + linkParams : '') + location.hash);
    }

    const shown = board.dataset.compact ? sessions.slice(0, 3) : sessions;
    summary.textContent = sessions.length ? (board.dataset.compact && sessions.length > 3
      ? 'Показано ' + shown.length + ' из ' + sessions.length
      : 'Найдено: ' + sessions.length) : '';
    if (!shown.length) {
      results.innerHTML = '<div class="empty"><strong>Занятий по этим фильтрам нет</strong><p>Выберите другой зал, вид спорта или день.</p><button class="button secondary" type="button" data-reset>Сбросить фильтры</button></div>';
      return;
    }
    results.innerHTML = Object.keys(data.days).map(dayKey => {
      const rows = shown.filter(row => row.day === dayKey);
      if (!rows.length) return '';
      return '<section class="day-group">' + (day === 'all' ? '<h3>' + data.days[dayKey] + '</h3>' : '') + rows.map(row => {
        const hall = data.halls[row.hall];
        const call = 'tel:' + hall.phone.replace(/[^+\d]/g, '');
        return '<article class="session"><div class="session-time ' + (row.time ? '' : 'unspecified') + '">' +
          (row.time || 'Время уточняйте') + '</div><div class="session-description"><span class="sport-label ' + row.sport +
          '">' + data.sports[row.sport] + '</span><strong>' + row.title + '</strong>' +
          (row.note ? '<small>' + row.note + '</small>' : '') + '</div><a class="session-hall" href="' +
          board.dataset.base + hall.url + '/index.html">' + hall.name + '</a><a href="' + call +
          '" class="session-call" aria-label="Позвонить в зал «' + hall.name + '»">Позвонить</a></article>';
      }).join('') + '</section>';
    }).join('');
  }

  for (const button of days) button.addEventListener('click', () => { day = button.dataset.day; render(); });
  form.addEventListener('change', render);
  form.addEventListener('submit', event => event.preventDefault());
  results.addEventListener('click', event => {
    if (!event.target.closest('[data-reset]')) return;
    form.reset();
    day = 'all';
    render();
    days.find(button => button.dataset.day === 'all').focus();
  });
  render();
})();
