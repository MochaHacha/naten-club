const test = require('node:test');
const assert = require('node:assert/strict');
const { selectSessions } = require('../assets/schedule-data.js');

test('фильтры спорта, зала, дня и формата работают вместе', () => {
  const rows = selectSessions({ sport: 'badminton', hall: 'south', day: 'mon', format: 'kids' });
  assert.deepEqual(rows.map(row => row.time), ['18:00–19:00']);
});

test('детская группа на Серпуховской показана даже без опубликованного времени', () => {
  const rows = selectSessions({ sport: 'badminton', hall: 'serp', day: 'tue', format: 'kids' });
  assert.equal(rows[0].time, '');
});

test('несовместимые спорт и зал возвращают пустой список', () => {
  assert.deepEqual(selectSessions({ sport: 'badminton', hall: '1905' }), []);
});

test('расписание сохраняет время тренировок на 1905 года и сортирует день по времени', () => {
  const rows = selectSessions({ sport: 'tennis', hall: '1905', day: 'wed', format: 'group' });
  assert.deepEqual(rows.map(row => row.time), ['09:00–10:30', '21:00–23:00']);
});
