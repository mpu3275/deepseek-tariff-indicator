window.__ModuleLoader__.load({
  id: '@local/deepseek-tariff-indicator',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    // ---- PURE HELPERS START ----
    const NS = 'deepseekTariff'

    const HOUR_MS = 60 * 60 * 1000
    const DEEPSEEK_PROVIDER_IDS = new Set(['deepseek-account', 'deepseek-official'])
    const CHINA_HOLIDAY_CALENDAR_YEARS = new Set([2026, 2027])
    const PEAK_WINDOWS_UTC = Object.freeze([
      Object.freeze([1, 4]),
      Object.freeze([6, 10]),
    ])

    // Official State Council holiday days-off for the two years current at the
    // time of writing. Make-up working weekends stay OFF-PEAK because DeepSeek
    // prices all weekend hours as off-peak. Sources are listed in README.md.
    const CHINA_PUBLIC_HOLIDAYS = new Set([
      // 2026
      '2026-01-01', '2026-01-02', '2026-01-03',
      '2026-02-15', '2026-02-16', '2026-02-17', '2026-02-18', '2026-02-19',
      '2026-02-20', '2026-02-21', '2026-02-22', '2026-02-23',
      '2026-04-04', '2026-04-05', '2026-04-06',
      '2026-05-01', '2026-05-02', '2026-05-03', '2026-05-04', '2026-05-05',
      '2026-06-19', '2026-06-20', '2026-06-21',
      '2026-09-25', '2026-09-26', '2026-09-27',
      '2026-10-01', '2026-10-02', '2026-10-03', '2026-10-04',
      '2026-10-05', '2026-10-06', '2026-10-07',
      // 2027
      '2027-01-01', '2027-01-02', '2027-01-03',
      '2027-02-05', '2027-02-06', '2027-02-07', '2027-02-08', '2027-02-09',
      '2027-02-10', '2027-02-11', '2027-02-12', '2027-02-13',
      '2027-04-03', '2027-04-04', '2027-04-05',
      '2027-05-01', '2027-05-02', '2027-05-03', '2027-05-04', '2027-05-05',
      '2027-06-09',
      '2027-09-15',
      '2027-10-01', '2027-10-02', '2027-10-03', '2027-10-04',
      '2027-10-05', '2027-10-06', '2027-10-07',
    ])

    const EN = {
      'tariff.aria': 'DeepSeek tariff: {tariff}. Changes to {next} in {countdown}.',
      'tariff.tooltip': 'DeepSeek tariff: {tariff}. Next tariff: {next} on {when} (in {countdown}). PEAK: weekdays 01:00–04:00 and 06:00–10:00 UTC, excluding Chinese public holidays.',
      'tariff.tooltipUncovered': 'DeepSeek tariff: {tariff}. Next tariff: {next} on {when} (in {countdown}). PEAK: weekdays 01:00–04:00 and 06:00–10:00 UTC. The Chinese public-holiday calendar for this year is not bundled, so holiday exceptions are not applied.',
    }

    const RU = {
      'tariff.aria': 'Тариф DeepSeek: {tariff}. Через {countdown} сменится на {next}.',
      'tariff.tooltip': 'Тариф DeepSeek: {tariff}. Следующая смена — {next}, {when} (через {countdown}). PEAK действует по будням с 01:00 до 04:00 и с 06:00 до 10:00 UTC, кроме государственных праздников Китая.',
      'tariff.tooltipUncovered': 'Тариф DeepSeek: {tariff}. Следующая смена — {next}, {when} (через {countdown}). PEAK действует по будням с 01:00 до 04:00 и с 06:00 до 10:00 UTC. Календарь государственных праздников Китая на этот год не встроен, поэтому праздничные исключения не применяются.',
    }

    const ZH = {
      'tariff.aria': 'DeepSeek 费率：{tariff}。将在 {countdown} 后切换为 {next}。',
      'tariff.tooltip': 'DeepSeek 费率：{tariff}。下次切换为 {next}：{when}（剩余 {countdown}）。PEAK 时段为工作日 UTC 01:00–04:00 和 06:00–10:00，中国法定节假日除外。',
      'tariff.tooltipUncovered': 'DeepSeek 费率：{tariff}。下次切换为 {next}：{when}（剩余 {countdown}）。PEAK 时段为工作日 UTC 01:00–04:00 和 06:00–10:00。未内置本年度中国法定节假日日历，因此未应用节假日例外。',
    }

    const JA = {
      'tariff.aria': 'DeepSeek 料金: {tariff}。{countdown} 後に {next} に切り替わります。',
      'tariff.tooltip': 'DeepSeek 料金: {tariff}。次の料金: {next}（{when}、残り {countdown}）。PEAK は平日の 01:00–04:00 と 06:00–10:00 UTC（中国の法定祝日を除く）。',
      'tariff.tooltipUncovered': 'DeepSeek 料金: {tariff}。次の料金: {next}（{when}、残り {countdown}）。PEAK は平日の 01:00–04:00 と 06:00–10:00 UTC。今年の中国の法定祝日カレンダーは含まれていないため、祝日の例外は適用されません。',
    }

    const ES = {
      'tariff.aria': 'Tarifa de DeepSeek: {tariff}. Cambia a {next} en {countdown}.',
      'tariff.tooltip': 'Tarifa de DeepSeek: {tariff}. Próxima tarifa: {next}, el {when} (en {countdown}). PEAK: días laborables de 01:00 a 04:00 y de 06:00 a 10:00 UTC, excepto festivos chinos.',
      'tariff.tooltipUncovered': 'Tarifa de DeepSeek: {tariff}. Próxima tarifa: {next}, el {when} (en {countdown}). PEAK: días laborables de 01:00 a 04:00 y de 06:00 a 10:00 UTC. El calendario de festivos chinos de este año no está incluido, por lo que no se aplican las excepciones festivas.',
    }

    const FR = {
      'tariff.aria': 'Tarif DeepSeek : {tariff}. Passage à {next} dans {countdown}.',
      'tariff.tooltip': 'Tarif DeepSeek : {tariff}. Prochain tarif : {next}, le {when} (dans {countdown}). PEAK : jours ouvrés de 01:00 à 04:00 et de 06:00 à 10:00 UTC, hors jours fériés chinois.',
      'tariff.tooltipUncovered': 'Tarif DeepSeek : {tariff}. Prochain tarif : {next}, le {when} (dans {countdown}). PEAK : jours ouvrés de 01:00 à 04:00 et de 06:00 à 10:00 UTC. Le calendrier des jours fériés chinois pour cette année n’est pas inclus ; les exceptions pour jours fériés ne sont donc pas appliquées.',
    }

    const DE = {
      'tariff.aria': 'DeepSeek-Tarif: {tariff}. Wechsel zu {next} in {countdown}.',
      'tariff.tooltip': 'DeepSeek-Tarif: {tariff}. Nächster Tarif: {next} am {when} (in {countdown}). PEAK: Werktags 01:00–04:00 und 06:00–10:00 UTC, außer an chinesischen Feiertagen.',
      'tariff.tooltipUncovered': 'DeepSeek-Tarif: {tariff}. Nächster Tarif: {next} am {when} (in {countdown}). PEAK: Werktags 01:00–04:00 und 06:00–10:00 UTC. Der chinesische Feiertagskalender für dieses Jahr ist nicht enthalten; Feiertagsausnahmen werden daher nicht angewendet.',
    }

    const PT = {
      'tariff.aria': 'Tarifa DeepSeek: {tariff}. Muda para {next} em {countdown}.',
      'tariff.tooltip': 'Tarifa DeepSeek: {tariff}. Próxima tarifa: {next}, em {when} (daqui a {countdown}). PEAK: dias úteis das 01:00 às 04:00 e das 06:00 às 10:00 UTC, exceto feriados chineses.',
      'tariff.tooltipUncovered': 'Tarifa DeepSeek: {tariff}. Próxima tarifa: {next}, em {when} (daqui a {countdown}). PEAK: dias úteis das 01:00 às 04:00 e das 06:00 às 10:00 UTC. O calendário de feriados chineses deste ano não está incluído, portanto as exceções de feriado não são aplicadas.',
    }

    const UI_DICTIONARIES = Object.freeze({
      zh: ZH,
      en: EN,
      ja: JA,
      es: ES,
      fr: FR,
      de: DE,
      ru: RU,
      pt: PT,
    })

    function pad2(value) {
      return String(value).padStart(2, '0')
    }

    /** UTC calendar date as YYYY-MM-DD. */
    function utcDateKey(date) {
      return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`
    }

    /** True only for official DeepSeek provider routes, never resellers. */
    function isDeepSeekProvider(provider) {
      const id = typeof provider === 'string' ? provider : provider?.id
      return typeof id === 'string' && DEEPSEEK_PROVIDER_IDS.has(id)
    }

    /** Resolve a provider-authored literal or locale dictionary to display text. */
    function resolveLocalizedText(value, locale) {
      if (typeof value === 'string') return value
      if (!value || typeof value !== 'object') return ''
      const language = String(locale ?? 'en').toLowerCase().split(/[-_]/)[0]
      if (typeof value[language] === 'string') return value[language]
      return typeof value.en === 'string' ? value.en : ''
    }

    /** Whether a UTC date is a Monday–Friday non-holiday pricing day. */
    function isPeakDay(date) {
      const weekday = date.getUTCDay()
      return weekday >= 1 && weekday <= 5 && !CHINA_PUBLIC_HOLIDAYS.has(utcDateKey(date))
    }

    /** Whether a Date or timestamp falls on a bundled Chinese public holiday date. */
    function isChinesePublicHoliday(value) {
      const date = value instanceof Date ? value : new Date(value)
      return !Number.isNaN(date.getTime()) && CHINA_PUBLIC_HOLIDAYS.has(utcDateKey(date))
    }

    function utcHour(date, hour) {
      return Date.UTC(
        date.getUTCFullYear(),
        date.getUTCMonth(),
        date.getUTCDate(),
        hour,
        0,
        0,
        0,
      )
    }

    function tariffResult(tariff, nextChangeAt, nowMs) {
      const next = new Date(nextChangeAt)
      const current = new Date(nowMs)
      return {
        tariff,
        nextTariff: tariff === 'PEAK' ? 'OFF-PEAK' : 'PEAK',
        nextChangeAt,
        remainingMs: Math.max(0, nextChangeAt - nowMs),
        calendarCovered: CHINA_HOLIDAY_CALENDAR_YEARS.has(current.getUTCFullYear())
          && CHINA_HOLIDAY_CALENDAR_YEARS.has(next.getUTCFullYear()),
      }
    }

    /**
     * Compute the DeepSeek token-price tier at one instant and the next tier
     * boundary. Peak is weekday 01:00–04:00 and 06:00–10:00 UTC, excluding
     * Chinese public holidays; every other instant is OFF-PEAK.
     * @param {number|Date} nowMs - instant to classify.
     * @returns {{tariff: 'PEAK'|'OFF-PEAK', nextTariff: 'PEAK'|'OFF-PEAK', nextChangeAt: number, remainingMs: number}}
     */
    function getTariffState(nowMs) {
      const ms = typeof nowMs === 'number'
        ? nowMs
        : nowMs instanceof Date ? nowMs.getTime() : Number(nowMs)
      if (!Number.isFinite(ms)) throw new TypeError('nowMs must be a finite timestamp')

      const date = new Date(ms)
      const msOfDay = ((date.getUTCHours() * 60 + date.getUTCMinutes()) * 60
        + date.getUTCSeconds()) * 1000 + date.getUTCMilliseconds()

      if (isPeakDay(date)) {
        for (const [startHour, endHour] of PEAK_WINDOWS_UTC) {
          if (msOfDay >= startHour * HOUR_MS && msOfDay < endHour * HOUR_MS) {
            return tariffResult('PEAK', utcHour(date, endHour), ms)
          }
        }
      }

      // Look for the next weekday, non-holiday PEAK opening. A holiday block
      // plus a weekend is far shorter than 32 days.
      for (let dayOffset = 0; dayOffset < 32; dayOffset += 1) {
        const day = new Date(Date.UTC(
          date.getUTCFullYear(),
          date.getUTCMonth(),
          date.getUTCDate() + dayOffset,
        ))
        if (!isPeakDay(day)) continue
        for (const [startHour] of PEAK_WINDOWS_UTC) {
          const start = utcHour(day, startHour)
          if (start > ms) return tariffResult('OFF-PEAK', start, ms)
        }
      }
      throw new RangeError('No upcoming PEAK window was found')
    }

    /** Format remaining milliseconds as a stable HH:MM:SS countdown. */
    function formatCountdown(remainingMs) {
      const totalSeconds = Math.max(0, Math.ceil(Number.isFinite(remainingMs) ? remainingMs / 1000 : 0))
      const hours = Math.floor(totalSeconds / 3600)
      const minutes = Math.floor((totalSeconds % 3600) / 60)
      const seconds = totalSeconds % 60
      return `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`
    }

    /** Format the next boundary in the viewer's local timezone. */
    function formatChangeTime(timestamp, locale) {
      const date = new Date(timestamp)
      try {
        return new Intl.DateTimeFormat(
          typeof locale === 'string' && locale !== '' ? locale : 'en',
          {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
            timeZoneName: 'short',
          },
        ).format(date)
      } catch {
        return date.toISOString()
      }
    }
    // ---- PURE HELPERS END ----

    const CSS = `
.dtt-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 100%;
  min-width: 0;
  vertical-align: middle;
  line-height: 20px;
  color: inherit;
}

.dtt-model-name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: inherit;
}

.dtt-inline {
  display: inline;
  white-space: nowrap;
  color: inherit;
}

.dtt-provider-badge {
  display: inline-flex;
  align-items: center;
  flex: 0 0 auto;
  border-radius: 999px;
  corner-shape: round;
  padding: 1px 8px;
  font-size: 11px;
  line-height: 17px;
  font-weight: 500;
  white-space: nowrap;
}

.dtt-provider-badge[data-tone="neutral"] {
  background: var(--dsw-alias-bg-module-platform);
  color: var(--dsw-alias-label-secondary);
}

.dtt-provider-badge[data-tone="info"] {
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 10%, transparent);
  color: var(--dsw-alias-state-business-primary);
}

.dtt-provider-badge[data-tone="success"] {
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 10%, transparent);
  color: var(--dsw-alias-state-success-primary);
}

.dtt-provider-badge[data-tone="warning"] {
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 12%, transparent);
  color: var(--dsw-alias-state-warn-primary);
}

.dtt-badge {
  --dtt-tone: var(--dsw-alias-label-secondary);
  display: inline-flex;
  align-items: center;
  flex: 0 0 auto;
  gap: 4px;
  min-height: 18px;
  padding: 0 6px;
  border: 1px solid color-mix(in srgb, var(--dtt-tone) 42%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, var(--dtt-tone) 10%, transparent);
  color: var(--dtt-tone);
  font: inherit;
  font-size: 11px;
  font-weight: 600;
  line-height: 16px;
  letter-spacing: 0.01em;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.dtt-badge[data-tariff="PEAK"] {
  --dtt-tone: var(--dsw-alias-state-error-primary);
}

.dtt-badge[data-tariff="OFF-PEAK"] {
  --dtt-tone: var(--dsw-alias-state-success-primary);
}

.dtt-dot {
  flex: 0 0 auto;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.dtt-countdown {
  font-weight: 500;
}

.dtt-sep {
  opacity: 0.65;
}
`

    function DeepSeekTariffLabel({ provider, model, placement, t, getActiveLocale }) {
      const active = placement === 'trigger' && isDeepSeekProvider(provider)
      const [now, setNow] = React.useState(() => Date.now())

      React.useEffect(() => {
        if (!active) return undefined
        setNow(Date.now())
        const timer = window.setInterval(() => setNow(Date.now()), 1000)
        return () => window.clearInterval(timer)
      }, [active])

      const name = typeof model?.name === 'string' && model.name !== ''
        ? model.name
        : typeof model?.id === 'string' ? model.id : ''
      const locale = typeof getActiveLocale === 'function' ? getActiveLocale() : 'en'
      const badgeText = resolveLocalizedText(model?.badge?.text, locale)
      const providerBadge = badgeText === ''
        ? null
        : h('span', {
            className: 'dtt-provider-badge',
            'data-tone': typeof model?.badge?.tone === 'string' ? model.badge.tone : 'neutral',
          }, badgeText)
      const nameNode = h('span', { className: 'dtt-model-name' }, name)

      if (!active) {
        if (placement === 'trigger') {
          return h('span', { className: 'dtt-label' }, providerBadge, providerBadge === null ? null : ' ', nameNode)
        }
        return h('span', { className: 'dtt-inline' }, nameNode, providerBadge === null ? null : ' ', providerBadge)
      }

      const view = getTariffState(now)
      const countdown = formatCountdown(view.remainingMs)
      const when = formatChangeTime(view.nextChangeAt, locale)
      const values = { tariff: view.tariff, next: view.nextTariff, countdown, when }
      const tooltipKey = view.calendarCovered ? 'tariff.tooltip' : 'tariff.tooltipUncovered'

      return h('span', { className: 'dtt-label' },
        providerBadge,
        providerBadge === null ? null : ' ',
        nameNode,
        h('span', {
          className: 'dtt-badge',
          'data-tariff': view.tariff,
          title: t(tooltipKey, values),
          'aria-label': t('tariff.aria', values),
        },
        h('span', { className: 'dtt-dot', 'aria-hidden': true }),
        h('span', { className: 'dtt-tariff' }, view.tariff),
        h('span', { className: 'dtt-sep', 'aria-hidden': true }, '·'),
        h('span', { className: 'dtt-countdown' }, countdown)),
      )
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(
          () => ctx.locale.register(NS, UI_DICTIONARIES),
          'deepseek-tariff-indicator: dictionaries',
        )
        ctx.effect(() => {
          const style = document.createElement('style')
          style.setAttribute('data-dsh-plugin', '@local/deepseek-tariff-indicator')
          style.textContent = CSS
          document.head.appendChild(style)
          return () => { style.remove() }
        }, 'deepseek-tariff-indicator: styles')

        ctx.slots.inject('conversation.input.model.label', () => ctx.slots.register({
          name: 'conversation.input.model.label',
          locale: NS,
          inject: () => ({
            getActiveLocale: () => ctx.locale.getSnapshot().active,
          }),
        }, DeepSeekTariffLabel))
      },
    }
  },
})
