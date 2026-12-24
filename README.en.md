# DeepSeek tariff indicator

[Русский](README.md) · **English** · [简体中文](README.zh.md) · [日本語](README.ja.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português](README.pt.md)

> **AI-generated.** This plugin — code, tests, documentation, translations, and artwork — was generated entirely by AI.

`@local/deepseek-tariff-indicator` is a DeepSeek Harness plugin. It shows the
current DeepSeek API tariff — **PEAK** or **OFF-PEAK** — right in the model
selector in the chat composer and updates the countdown to the next tariff
change every second.

Repository: [mpu3275/deepseek-tariff-indicator](https://github.com/mpu3275/deepseek-tariff-indicator).

- The indicator appears only for official DeepSeek routes
  (`deepseek-account` and `deepseek-official`); third-party models and
  resellers do not show it.
- In **PEAK**, the badge, dot, and text turn red. **OFF-PEAK** uses the theme's
  green.
- Hovering shows exactly when the tariff changes and which tariff comes next,
  in your local time zone.
- Everything is calculated in the browser from the system clock. The plugin
  makes no network requests, does not read conversations, and sends no data.

## Screenshots

### OFF-PEAK

![Green OFF-PEAK badge with a countdown beside the selected model](docs/screenshots/off-peak.png)

### PEAK

![Red PEAK badge with a countdown beside the selected model](docs/screenshots/peak.png)

The screenshots were taken in a running DeepSeek Harness. The PEAK state in the
second screenshot was reproduced by temporarily shifting the clock in DevTools;
the badge and its styling are real.

## Languages

The tariff tooltips and the plugin description shown in Plugin Manager are
translated for the built-in DeepSeek Harness languages `ru`, `en`, `zh`, `ja`,
`es`, `fr`, `de`, and `pt` — Russian, English, Simplified Chinese, Japanese,
Spanish, French, German, and Portuguese. Descriptions and titles live in
`locale/*.json`; interface strings live in `client.js`. English is used when
no translation is available. The README is translated into all eight languages.

## Schedule

The plugin follows the [official DeepSeek pricing page](https://api-docs.deepseek.com/quick_start/pricing/):

- **PEAK** — weekdays from 01:00 to 04:00 and from 06:00 to 10:00 UTC, except
  Chinese public holidays.
- **OFF-PEAK** — all other times, including weekends and Chinese public
  holidays in full.

The boundaries are in UTC, so the result does not depend on the user's time
zone. The Chinese public holiday calendar for 2026 and 2027 is included from
official Government of China notices:

- [2026](https://www.gov.cn/zhengce/zhengceku/202511/content_7047091.htm);
- [2027](https://www.gov.cn/zhengce/content/202611/content_7085101.htm).

Make-up working weekends do not make weekends peak: DeepSeek explicitly says
that all weekend hours are OFF-PEAK. For years outside 2026–2027 only the
weekday rule applies; the calendar needs to be extended when the next schedule
is published. While the calendar does not cover the current year or the year of
the next change, the hover tooltip explicitly warns that holiday exceptions are
not applied.

## Where the indicator appears

The plugin integrates into the standard `conversation.input.model.label` slot
inside the model selector. It is not repeated in the dropdown list or its rows:
the regular model name remains there. If the toolbar runs out of room,
DeepSeek Harness collapses the model label to an icon just as it does for the
standard selector.

Examples:

- `PEAK · 03:25:18` — red badge;
- `OFF-PEAK · 11:56:03` — green badge;
- at weekends the countdown can exceed one day, for example `OFF-PEAK · 63:00:00`.

## Installation

Download the `.tgz` archive from
[GitHub Releases](https://github.com/mpu3275/deepseek-tariff-indicator/releases/latest)
and paste its direct link into **Plugins → Add plugin**. DSH installs the plugin
with its bundled package manager; Git and npm are not required.

For local development, the `deepseek-tariff-indicator` directory is a local
bundle package. Install it through **Plugins → Add plugin** by selecting this
directory, or with the `plugin_manager` `install_bundle` action and the absolute
path to it. The package has no dependencies.

After installation, refresh the DeepSeek Harness window if the interface did
not update automatically. The plugin needs no configuration. Disabling or
removing the plugin removes the badge, its styles, the timer, and the
dictionaries.

## Tests

The tests run with the built-in Node.js:

```text
node --test tests/*.test.mjs
```

They check the peak window boundaries, weekends, the 2026–2027 holidays, the
countdown, formatting, provider detection, translations for eight languages,
metadata, screenshots, and slot registration.
