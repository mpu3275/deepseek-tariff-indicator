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
  assert.equal(pkg.type, 'module')
  assert.equal(pkg.private, true)
  assert.equal(pkg.engines.dsh, '^0.3.0-rc.5')
  assert.equal(pkg.exports['.'], './index.js')
  assert.equal(pkg.exports['./client'], './client.js')
  assert.equal(pkg.exports['./locale/*.json'], './locale/*.json')
  assert.equal(pkg.exports['./icon'], './icon.svg')
  assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml')
  assert.equal(pkg.dsh.client.platform, 'web')
  assert.equal(pkg.dsh.client.immediately, true)
  assert.ok(pkg.dsh.client.inject.includes('@deepseek-ai/dsh-client-ui-model-selection'))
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

test('patch inserts the package once and locale metadata is localized', () => {
  const patch = read('cordis.patch.yml')
  assert.equal((patch.match(/@local\/deepseek-tariff-indicator/g) ?? []).length, 1)
  for (const language of ['en', 'ru']) {
    const meta = JSON.parse(read(`locale/${language}.json`)).meta
    assert.ok(meta.title.trim().length > 0)
    assert.ok(meta.description.includes('PEAK') && meta.description.includes('OFF-PEAK'))
    assert.equal('detail' in meta, false, 'no single-image detail document is declared')
  }
})

test('icon is self-contained, small, original vector artwork with no scripts or text', () => {
  const icon = read('icon.svg')
  assert.ok(Buffer.byteLength(icon) < 256 * 1024)
  assert.match(icon, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="36" height="36" viewBox="0 0 36 36">/)
  assert.match(icon, /<\/svg>\s*$/)
  assert.doesNotMatch(icon, /<script|on\w+\s*=|foreignObject|<text|<style|<image|href=/i)
})
