import assert from 'node:assert/strict'
import fs from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'

const source = fs.readFileSync(new URL('../client.js', import.meta.url), 'utf8')
const startMarker = '// ---- PURE HELPERS START ----'
const endMarker = '// ---- PURE HELPERS END ----'
const start = source.indexOf(startMarker)
const end = source.indexOf(endMarker)
assert.ok(start >= 0 && end > start, 'client.js must keep the pure helper markers')

const names = [
  'CHINA_PUBLIC_HOLIDAYS',
  'PEAK_WINDOWS_UTC',
  'UI_DICTIONARIES',
  'formatChangeTime',
  'formatCountdown',
  'getTariffState',
  'isChinesePublicHoliday',
  'isDeepSeekProvider',
  'isPeakDay',
  'resolveLocalizedText',
  'utcDateKey',
]
const helperCode = `${source.slice(start, end)}\n;({ ${names.join(', ')} })`
const helpers = vm.runInNewContext(helperCode, {
  Intl,
  Date,
  Number,
  String,
  Set,
  Math,
  Object,
  Array,
  RegExp,
  TypeError,
  RangeError,
})

const at = iso => Date.parse(iso)
const stateAt = iso => helpers.getTariffState(at(iso))

test('uses the official peak windows in UTC', () => {
  assert.deepEqual(JSON.parse(JSON.stringify(helpers.PEAK_WINDOWS_UTC)), [[1, 4], [6, 10]])
  assert.equal(helpers.isDeepSeekProvider({ id: 'deepseek-account' }), true)
  assert.equal(helpers.isDeepSeekProvider('deepseek-official'), true)
  assert.equal(helpers.isDeepSeekProvider('deepseek'), false)
  assert.equal(helpers.isDeepSeekProvider('deepseek-reseller'), false)
  assert.equal(helpers.isDeepSeekProvider('openai'), false)
  assert.equal(helpers.isDeepSeekProvider('my-deepseek-reseller'), false)
  assert.equal(helpers.isDeepSeekProvider(null), false)
})

test('provider-authored model badge text falls back to English', () => {
  assert.equal(helpers.resolveLocalizedText('Beta', 'ru-RU'), 'Beta')
  assert.equal(helpers.resolveLocalizedText({ en: 'New', ru: 'Новинка' }, 'en-US'), 'New')
  assert.equal(helpers.resolveLocalizedText({ en: 'New', ru: 'Новинка' }, 'ru-RU'), 'Новинка')
  assert.equal(helpers.resolveLocalizedText({ en: 'New' }, 'de-DE'), 'New')
  assert.equal(helpers.resolveLocalizedText(undefined, 'en'), '')
})

test('Thursday afternoon is OFF-PEAK and counts down to Friday PEAK', () => {
  const state = stateAt('2026-12-24T13:00:00.000Z')
  assert.equal(state.tariff, 'OFF-PEAK')
  assert.equal(state.nextTariff, 'PEAK')
  assert.equal(new Date(state.nextChangeAt).toISOString(), '2026-12-25T01:00:00.000Z')
  assert.equal(state.remainingMs, 12 * 60 * 60 * 1000)
  assert.equal(helpers.formatCountdown(state.remainingMs), '12:00:00')
})

test('both weekday peak windows switch at the exact UTC boundary', () => {
  const cases = [
    ['2026-12-25T00:59:59.999Z', 'OFF-PEAK', '2026-12-25T01:00:00.000Z'],
    ['2026-12-25T01:00:00.000Z', 'PEAK', '2026-12-25T04:00:00.000Z'],
    ['2026-12-25T03:59:59.999Z', 'PEAK', '2026-12-25T04:00:00.000Z'],
    ['2026-12-25T04:00:00.000Z', 'OFF-PEAK', '2026-12-25T06:00:00.000Z'],
    ['2026-12-25T05:59:59.999Z', 'OFF-PEAK', '2026-12-25T06:00:00.000Z'],
    ['2026-12-25T06:00:00.000Z', 'PEAK', '2026-12-25T10:00:00.000Z'],
    ['2026-12-25T09:59:59.999Z', 'PEAK', '2026-12-25T10:00:00.000Z'],
  ]
  for (const [instant, tariff, next] of cases) {
    const state = stateAt(instant)
    assert.equal(state.tariff, tariff, instant)
    assert.equal(state.nextTariff, tariff === 'PEAK' ? 'OFF-PEAK' : 'PEAK', instant)
    assert.equal(new Date(state.nextChangeAt).toISOString(), next, instant)
    assert.ok(state.remainingMs > 0 && state.remainingMs <= 4 * 60 * 60 * 1000, instant)
  }
})

test('Friday evening, weekends, and Monday pre-open are OFF-PEAK', () => {
  const fridayEvening = stateAt('2026-12-25T10:00:00.000Z')
  assert.equal(fridayEvening.tariff, 'OFF-PEAK')
  assert.equal(new Date(fridayEvening.nextChangeAt).toISOString(), '2026-12-28T01:00:00.000Z')
  assert.equal(helpers.formatCountdown(fridayEvening.remainingMs), '63:00:00')

  const saturdayPeakTime = stateAt('2026-12-26T02:30:00.000Z')
  assert.equal(saturdayPeakTime.tariff, 'OFF-PEAK')
  assert.equal(new Date(saturdayPeakTime.nextChangeAt).toISOString(), '2026-12-28T01:00:00.000Z')

  const sundayPeakTime = stateAt('2026-12-27T07:30:00.000Z')
  assert.equal(sundayPeakTime.tariff, 'OFF-PEAK')
  assert.equal(new Date(sundayPeakTime.nextChangeAt).toISOString(), '2026-12-28T01:00:00.000Z')

  const mondayBeforeOpen = stateAt('2026-12-28T00:59:59.500Z')
  assert.equal(mondayBeforeOpen.tariff, 'OFF-PEAK')
  assert.equal(new Date(mondayBeforeOpen.nextChangeAt).toISOString(), '2026-12-28T01:00:00.000Z')
  assert.equal(helpers.formatCountdown(mondayBeforeOpen.remainingMs), '00:00:01')
})

test('official 2026 and 2027 China holiday dates suppress PEAK', () => {
  assert.equal(helpers.CHINA_PUBLIC_HOLIDAYS.size, 62)
  assert.equal(helpers.isChinesePublicHoliday(at('2026-10-01T02:00:00.000Z')), true)
  assert.equal(helpers.isChinesePublicHoliday(at('2026-10-08T02:00:00.000Z')), false)
  assert.equal(helpers.isChinesePublicHoliday(at('2027-02-10T02:00:00.000Z')), true)
  assert.equal(helpers.isChinesePublicHoliday(at('2027-02-15T02:00:00.000Z')), false)

  const nationalDay = stateAt('2026-10-01T02:00:00.000Z')
  assert.equal(nationalDay.tariff, 'OFF-PEAK')
  assert.equal(new Date(nationalDay.nextChangeAt).toISOString(), '2026-10-08T01:00:00.000Z')
  assert.equal(helpers.formatCountdown(nationalDay.remainingMs), '167:00:00')

  const springFestival = stateAt('2027-02-10T07:00:00.000Z')
  assert.equal(springFestival.tariff, 'OFF-PEAK')
  assert.equal(new Date(springFestival.nextChangeAt).toISOString(), '2027-02-15T01:00:00.000Z')

  assert.equal(stateAt('2027-01-04T01:00:00.000Z').tariff, 'PEAK')
  assert.equal(stateAt('2027-09-15T02:00:00.000Z').tariff, 'OFF-PEAK')
  assert.equal(stateAt('2027-09-16T02:00:00.000Z').tariff, 'PEAK')
})

test('a make-up working Saturday remains OFF-PEAK while the next Monday can be PEAK', () => {
  const workSaturday = stateAt('2027-05-08T02:00:00.000Z')
  assert.equal(workSaturday.tariff, 'OFF-PEAK')
  assert.equal(new Date(workSaturday.nextChangeAt).toISOString(), '2027-05-10T01:00:00.000Z')
  assert.equal(stateAt('2027-05-10T01:00:00.000Z').tariff, 'PEAK')
})

test('unknown years fall back to the weekday-only rule', () => {
  // The bundled official holiday calendar ends in 2027. This is intentionally
  // documented in README and should be updated with the next State Council list.
  const monday2028 = stateAt('2028-01-03T02:00:00.000Z')
  assert.equal(monday2028.tariff, 'PEAK')
  assert.equal(monday2028.calendarCovered, false)
  const saturday2028 = stateAt('2028-01-01T02:00:00.000Z')
  assert.equal(saturday2028.tariff, 'OFF-PEAK')
  assert.equal(saturday2028.calendarCovered, false)
  assert.equal(stateAt('2027-12-31T11:00:00.000Z').calendarCovered, false)
  assert.equal(stateAt('2027-12-31T02:00:00.000Z').calendarCovered, true)
  assert.equal(stateAt('2026-12-24T13:00:00.000Z').calendarCovered, true)
})

test('every minute of a full week has a strictly future, exact boundary', () => {
  const start = at('2026-12-21T00:00:00.000Z')
  for (let minute = 0; minute < 7 * 24 * 60; minute += 1) {
    const now = start + minute * 60_000
    const state = helpers.getTariffState(now)
    assert.ok(state.nextChangeAt > now)
    assert.ok(state.nextChangeAt < now + 8 * 24 * 60 * 60 * 1000)
    assert.equal(helpers.getTariffState(state.nextChangeAt).tariff, state.nextTariff, new Date(now).toISOString())
    assert.equal(
      helpers.getTariffState(state.nextChangeAt - 1).tariff,
      state.tariff,
      `tier just before boundary after ${new Date(now).toISOString()}`,
    )
  }
})

test('a boundary instant always reports the new tier, never the old one', () => {
  const starts = [
    '2026-12-24T01:00:00.000Z',
    '2026-12-24T04:00:00.000Z',
    '2026-12-24T06:00:00.000Z',
    '2026-12-24T10:00:00.000Z',
    '2027-02-15T01:00:00.000Z',
  ]
  for (const instant of starts) {
    assert.equal(helpers.getTariffState(at(instant)).tariff, helpers.getTariffState(at(instant) - 1).nextTariff)
  }
})

test('countdown formatting is stable, zero-padded, and supports multi-day gaps', () => {
  assert.equal(helpers.formatCountdown(0), '00:00:00')
  assert.equal(helpers.formatCountdown(-50), '00:00:00')
  assert.equal(helpers.formatCountdown(1), '00:00:01')
  assert.equal(helpers.formatCountdown(59_001), '00:01:00')
  assert.equal(helpers.formatCountdown(3_600_000), '01:00:00')
  assert.equal(helpers.formatCountdown(63 * 3_600_000), '63:00:00')
  assert.equal(helpers.formatCountdown(167 * 3_600_000), '167:00:00')
  assert.equal(helpers.formatCountdown(Number.NaN), '00:00:00')
})

test('change time formatting yields a non-empty local date string and survives invalid locales', () => {
  const value = at('2026-12-25T01:00:00.000Z')
  assert.match(helpers.formatChangeTime(value, 'en-US'), /\d{2}:\d{2}/)
  assert.match(helpers.formatChangeTime(value, 'ru-RU'), /\d{2}:\d{2}/)
  assert.equal(helpers.formatChangeTime(value, 'not a locale !!!'), new Date(value).toISOString())
})

test('all eight UI dictionaries have identical keys and placeholders', () => {
  const dictionaries = helpers.UI_DICTIONARIES
  const locales = Object.keys(dictionaries)
  assert.deepEqual(locales.slice().sort(), ['de', 'en', 'es', 'fr', 'ja', 'pt', 'ru', 'zh'])
  for (const locale of locales) {
    assert.deepEqual(Object.keys(dictionaries[locale]).sort(), Object.keys(dictionaries.en).sort(), locale)
  }
  for (const key of Object.keys(dictionaries.en)) {
    const placeholders = text => [...text.matchAll(/\{(\w+)\}/g)].map(match => match[1]).sort()
    for (const locale of locales) {
      const text = dictionaries[locale][key]
      assert.deepEqual(placeholders(text), placeholders(dictionaries.en[key]), `${locale}:${key}`)
      assert.ok(text.length > 0, `${locale}:${key}`)
      if (locale !== 'en') assert.notEqual(text, dictionaries.en[key], `${locale}:${key} is translated`)
    }
  }
})
