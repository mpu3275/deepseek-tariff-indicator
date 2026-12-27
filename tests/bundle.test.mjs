import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const read = relative => fs.readFileSync(path.join(root, relative), 'utf8')

test('bundle manifest exposes the Host, Client, locale and icon resources', () => {
  const pkg = JSON.parse(read('package.json'))
  assert.equal(pkg.name, '@local/deepseek-tariff-indicator')
  assert.equal(pkg.version, '1.1.3')
  assert.equal(pkg.type, 'module')
  assert.equal(pkg.private, true)
  assert.equal(pkg.engines.dsh, '^0.3.0-rc.5 || ^0.4.0-rc.1')
  assert.equal(pkg.exports['.'], './index.js')
  assert.equal(pkg.exports['./client'], './client.js')
  assert.equal(pkg.exports['./locale/*.json'], './locale/*.json')
  assert.equal(pkg.exports['./icon'], './icon.svg')
  assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml')
  assert.equal(pkg.dsh.client.platform, 'web')
  assert.equal(pkg.dsh.client.immediately, true)
  assert.ok(pkg.dsh.client.inject.includes('@deepseek-ai/dsh-client-ui-model-selection'))
  assert.ok(pkg.files.includes('docs'))
  assert.ok(pkg.files.includes('README*.md'))
  for (const file of ['index.js', 'client.js', 'cordis.patch.yml', 'locale/en.json', 'locale/ru.json', 'icon.svg', 'README.md']) {
    assert.ok(fs.statSync(path.join(root, file)).size > 0, file)
  }
})

test('client artifact identifies itself as the package module', () => {
  const source = read('client.js')
  assert.match(source, /window\.__ModuleLoader__\.load\(\{/)
  assert.match(source, /id: '@local\/deepseek-tariff-indicator'/)
  assert.match(source, /inject: \['slots', 'locale'\]/)
  assert.match(source, /ctx\.slots\.inject\('conversation\.input\.model\.label'/)
  assert.match(source, /name: 'conversation\.input\.model\.label'/)
  assert.match(source, /data-dsh-plugin', '@local\/deepseek-tariff-indicator'/)
  assert.doesNotMatch(source, /@deepseek-ai\/dsh-client-ui-primitives|document\.body|document\.querySelector/)
})

test('CSS uses only theme tokens for color, including red for PEAK', () => {
  const source = read('client.js')
  const start = source.indexOf('const CSS = `')
  const end = source.indexOf('`\n\n    function DeepSeekTariffLabel', start)
  assert.ok(start >= 0 && end > start)
  const css = source.slice(start, end)
  assert.doesNotMatch(css, /#[0-9a-fA-F]{3,8}\b/)
  assert.doesNotMatch(css, /\b(?:rgb|rgba|hsl|hsla)\s*\(/)
  assert.match(css, /\.dtt-badge\[data-tariff="PEAK"\]\s*\{\s*--dtt-tone: var\(--dsw-alias-state-error-primary\);/)
  assert.match(css, /\.dtt-badge\[data-tariff="OFF-PEAK"\]\s*\{\s*--dtt-tone: var\(--dsw-alias-state-success-primary\);/)
  assert.match(css, /font-variant-numeric: tabular-nums;/)
  assert.doesNotMatch(css, /@import|url\(/)
})

test('provider model badges keep the built-in DSH Tag tone palette', () => {
  const source = read('client.js')
  assert.match(source, /\.dtt-provider-badge\s*\{[^}]*border-radius:\s*999px;[^}]*font-size:\s*11px;[^}]*line-height:\s*17px;[^}]*font-weight:\s*500;/)
  assert.match(source, /\.dtt-provider-badge\[data-tone="neutral"\]\s*\{[^}]*background:\s*var\(--dsw-alias-bg-module-platform\);[^}]*color:\s*var\(--dsw-alias-label-secondary\);/)
  assert.match(source, /\.dtt-provider-badge\[data-tone="info"\]\s*\{[^}]*background:\s*color-mix\(in srgb, var\(--dsw-alias-state-business-primary\) 10%, transparent\);[^}]*color:\s*var\(--dsw-alias-state-business-primary\);/)
  assert.match(source, /\.dtt-provider-badge\[data-tone="success"\]\s*\{[^}]*background:\s*color-mix\(in srgb, var\(--dsw-alias-state-success-primary\) 10%, transparent\);[^}]*color:\s*var\(--dsw-alias-state-success-primary\);/)
  assert.match(source, /\.dtt-provider-badge\[data-tone="warning"\]\s*\{[^}]*background:\s*color-mix\(in srgb, var\(--dsw-alias-state-warn-primary\) 12%, transparent\);[^}]*color:\s*var\(--dsw-alias-state-warn-primary\);/)
  assert.doesNotMatch(source, /--dsw-alias-brand-primary/)
})

test('patch inserts the package once and locale metadata is localized for eight languages', () => {
  const patch = read('cordis.patch.yml')
  assert.equal((patch.match(/@local\/deepseek-tariff-indicator/g) ?? []).length, 1)
  const languages = ['de', 'en', 'es', 'fr', 'ja', 'pt', 'ru', 'zh']
  const localeFiles = fs.readdirSync(path.join(root, 'locale')).sort()
  assert.deepEqual(localeFiles, languages.map(language => `${language}.json`))
  for (const language of languages) {
    const meta = JSON.parse(read(`locale/${language}.json`)).meta
    assert.ok(meta.title.trim().length > 0)
    assert.ok(meta.description.includes('PEAK') && meta.description.includes('OFF-PEAK'))
    assert.equal('detail' in meta, false, 'no single-image detail document is declared')
  }
  assert.notEqual(
    JSON.parse(read('locale/en.json')).meta.description,
    JSON.parse(read('locale/zh.json')).meta.description,
  )
})

test('README embeds real PNG screenshots for OFF-PEAK and PEAK', () => {
  const readme = read('README.md')
  for (const name of ['off-peak.png', 'peak.png']) {
    const relative = `docs/screenshots/${name}`
    assert.ok(readme.includes(`](${relative})`), `${name} is embedded in README`)
    const bytes = fs.readFileSync(path.join(root, relative))
    assert.ok(bytes.length > 50_000, `${name} is a non-trivial screenshot`)
    assert.deepEqual([...bytes.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
    assert.equal(bytes.toString('ascii', 12, 16), 'IHDR')
    assert.ok(bytes.readUInt32BE(16) >= 1200, `${name} is readable at GitHub width`)
    assert.ok(bytes.readUInt32BE(20) >= 200, `${name} shows the composer context`)
  }
})

test('README translations cover all eight languages and visibly disclose AI generation', () => {
  const notices = {
    'README.md': 'Сгенерировано ИИ.',
    'README.en.md': 'AI-generated.',
    'README.zh.md': '由 AI 生成。',
    'README.ja.md': 'AI 生成。',
    'README.es.md': 'Generado por IA.',
    'README.fr.md': 'Généré par IA.',
    'README.de.md': 'KI-generiert.',
    'README.pt.md': 'Gerado por IA.',
  }
  const docs = Object.keys(notices)
  for (const file of docs) {
    const text = read(file)
    assert.match(text, /^# .+\n/, `${file} has a translated title`)
    assert.ok(text.includes(`> **${notices[file]}**`), `${file} visibly states that AI generated the plugin`)
    assert.ok(text.includes('docs/screenshots/off-peak.png'), `${file} embeds the OFF-PEAK screenshot`)
    assert.ok(text.includes('docs/screenshots/peak.png'), `${file} embeds the PEAK screenshot`)
    for (const target of docs) {
      if (target === file) continue
      assert.ok(text.includes(`](${target})`), `${file} links to ${target}`)
    }
  }
})

test('icon is self-contained, small, original vector artwork with no scripts or text', () => {
  const icon = read('icon.svg')
  assert.ok(Buffer.byteLength(icon) < 256 * 1024)
  assert.match(icon, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="36" height="36" viewBox="0 0 36 36">/)
  assert.match(icon, /<\/svg>\s*$/)
  assert.doesNotMatch(icon, /<script|on\w+\s*=|foreignObject|<text|<style|<image|href=/i)
})
