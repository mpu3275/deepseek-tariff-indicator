import assert from 'node:assert/strict'
import fs from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'

const source = fs.readFileSync(new URL('../client.js', import.meta.url), 'utf8')
const FIXED_NOW = Date.parse('2026-12-24T13:00:00.000Z')

function loadModule(now = FIXED_NOW) {
  class FixedDate extends Date {
    constructor(...args) {
      super(...(args.length === 0 ? [now] : args))
    }

    static now() {
      return now
    }
  }

  let loaded
  const styles = []
  const intervals = []
  const effects = []
  const sandbox = {
    window: {
      __ModuleLoader__: { load(module) { loaded = module } },
      setInterval(callback, delay) { intervals.push({ callback, delay }); return intervals.length },
      clearInterval(id) { intervals[id - 1].cleared = true },
    },
    document: {
      createElement(tag) {
        return {
          tag,
          attributes: {},
          textContent: '',
          setAttribute(name, value) { this.attributes[name] = value },
          remove() { this.removed = true },
        }
      },
      head: { appendChild(node) { styles.push(node) } },
    },
    Intl,
    Date: FixedDate,
    Number,
    String,
    Set,
    Math,
    Object,
    Array,
    RegExp,
    TypeError,
    RangeError,
  }
  vm.runInNewContext(source, sandbox)
  assert.equal(loaded.id, '@local/deepseek-tariff-indicator')

  const hookEffects = []
  const react = {
    createElement(type, props, ...children) {
      return { type, props: props ?? {}, children }
    },
    useState(initial) {
      return [typeof initial === 'function' ? initial() : initial, () => {}]
    },
    useEffect(effect) {
      hookEffects.push(effect)
    },
  }
  const module = loaded.factory(name => {
    assert.equal(name, 'react')
    return react
  })
  return { module, styles, intervals, effects, hookEffects, react }
}

test('apply registers dictionaries, scoped styles, and the inline model label slot', () => {
  const { module, styles, effects } = loadModule()
  const localeCalls = []
  const slotCalls = []
  const ctx = {
    effect(effect, label) {
      effects.push({ label, dispose: effect() })
    },
    locale: {
      register(namespace, dictionaries) {
        localeCalls.push({ namespace, dictionaries })
        return () => { localeCalls[0].disposed = true }
      },
      getSnapshot() { return { active: 'ru' } },
    },
    slots: {
      inject(name, callback) {
        assert.equal(name, 'conversation.input.model.label')
        callback()
      },
      register(options, component) {
        slotCalls.push({ options, component })
        return () => {}
      },
    },
  }

  module.apply(ctx)
  assert.equal(localeCalls.length, 1)
  assert.equal(localeCalls[0].namespace, 'deepseekTariff')
  assert.deepEqual(
    Object.keys(localeCalls[0].dictionaries).slice().sort(),
    ['de', 'en', 'es', 'fr', 'ja', 'pt', 'ru', 'zh'],
  )
  assert.equal(slotCalls.length, 1)
  assert.deepEqual(slotCalls[0].options.name, 'conversation.input.model.label')
  assert.equal(slotCalls[0].options.locale, 'deepseekTariff')
  assert.equal(typeof slotCalls[0].component, 'function')
  assert.equal(styles.length, 1)
  assert.equal(styles[0].tag, 'style')
  assert.equal(styles[0].attributes['data-dsh-plugin'], '@local/deepseek-tariff-indicator')
  assert.match(styles[0].textContent, /--dsw-alias-state-error-primary/)

  for (const effect of effects) effect.dispose()
  assert.equal(styles[0].removed, true)
  assert.equal(localeCalls[0].disposed, true)
})

test('component renders a red-coded badge for a DeepSeek trigger and leaves other placements plain', () => {
  const { module, hookEffects } = loadModule()
  const registration = {}
  module.apply({
    effect() {},
    locale: { register() { return () => {} }, getSnapshot() { return { active: 'ru' } } },
    slots: {
      inject(_name, callback) { callback() },
      register(options, component) { registration.options = options; registration.component = component },
    },
  })
  const injected = registration.options.inject()
  const t = (key, values) => `${key}:${Object.values(values).join('|')}`
  const component = registration.component

  const deepSeek = component({
    provider: { id: 'deepseek-account', name: 'DeepSeek Account' },
    model: { id: 'deepseek-flash', name: 'DeepSeek V4.1 Flash' },
    placement: 'trigger',
    selected: true,
    t,
    ...injected,
  })
  assert.equal(deepSeek.type, 'span')
  assert.equal(deepSeek.props.className, 'dtt-label')
  assert.equal(deepSeek.children[2].children[0], 'DeepSeek V4.1 Flash')
  const badge = deepSeek.children[3]
  assert.equal(badge.props['data-tariff'], 'OFF-PEAK')
  assert.match(badge.props.title, /OFF-PEAK\|PEAK\|12:00:00\|/)
  assert.match(badge.props['aria-label'], /OFF-PEAK\|PEAK\|12:00:00/)
  assert.equal(badge.children[1].children[0], 'OFF-PEAK')
  assert.equal(badge.children[3].children[0], '12:00:00')
  assert.equal(hookEffects.length, 1)
  assert.equal(typeof hookEffects[0](), 'function')

  const nonDeepSeek = component({
    provider: { id: 'openai', name: 'OpenAI' },
    model: { id: 'gpt', name: 'GPT', badge: { tone: 'info', text: { en: 'New', ru: 'Новинка' } } },
    placement: 'trigger',
    selected: true,
    t,
    ...injected,
  })
  assert.equal(nonDeepSeek.props.className, 'dtt-label')
  assert.equal(nonDeepSeek.children[0].props.className, 'dtt-provider-badge')
  assert.deepEqual(nonDeepSeek.children[0].children, ['Новинка'])
  assert.equal(nonDeepSeek.children[2].children[0], 'GPT')

  const option = component({
    provider: { id: 'deepseek-account', name: 'DeepSeek Account' },
    model: { id: 'deepseek-flash', name: 'DeepSeek V4.1 Flash' },
    placement: 'option',
    selected: false,
    t,
    ...injected,
  })
  assert.equal(option.props.className, 'dtt-inline')
  assert.equal(option.children[0].children[0], 'DeepSeek V4.1 Flash')
})

test('the active trigger effect starts a one-second timer and cleans it up', () => {
  const { module, intervals, hookEffects } = loadModule()
  let component
  module.apply({
    effect() {},
    locale: { register() { return () => {} }, getSnapshot() { return { active: 'en' } } },
    slots: {
      inject(_name, callback) { callback() },
      register(_options, registered) { component = registered },
    },
  })
  component({
    provider: { id: 'deepseek-official' },
    model: { id: 'deepseek-flash', name: 'DeepSeek V4.1 Flash' },
    placement: 'trigger',
    selected: true,
    t: (_key, values) => JSON.stringify(values),
    getActiveLocale: () => 'en',
  })
  const cleanup = hookEffects[0]()
  assert.equal(intervals.length, 1)
  assert.equal(intervals[0].delay, 1000)
  assert.equal(typeof cleanup, 'function')
  cleanup()
  assert.equal(intervals[0].cleared, true)
})

test('a PEAK instant renders a PEAK tariff with the countdown to its OFF-PEAK boundary', () => {
  const { module } = loadModule(Date.parse('2026-12-25T01:00:00.000Z'))
  let registration
  module.apply({
    effect() {},
    locale: { register() { return () => {} }, getSnapshot() { return { active: 'ru' } } },
    slots: {
      inject(_name, callback) { callback() },
      register(options, component) { registration = { options, component } },
    },
  })
  const output = registration.component({
    provider: { id: 'deepseek-account' },
    model: { id: 'deepseek-flash', name: 'DeepSeek-V4.1-Flash' },
    placement: 'trigger',
    selected: true,
    t: (_key, values) => JSON.stringify(values),
    ...registration.options.inject(),
  })
  const badge = output.children[3]
  assert.equal(badge.props['data-tariff'], 'PEAK')
  assert.equal(badge.children[1].children[0], 'PEAK')
  assert.equal(badge.children[3].children[0], '03:00:00')
  const values = JSON.parse(badge.props.title)
  assert.equal(values.tariff, 'PEAK')
  assert.equal(values.next, 'OFF-PEAK')
  assert.equal(values.countdown, '03:00:00')
})
