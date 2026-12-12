import type { ThemeSetArgs } from 'claude-code'
import { expect, test } from 'claude-code/testing'

import { LOOKS, lookOf, type LookId } from './looks'
import { checkColors } from './make-colors.js'
import { SCENES } from './scenes'

const DRAWN = { value: { isDrawn: true, requestId: 'backdrop' } } as const
const IDS = Object.keys(LOOKS) as LookId[]

const RUN = {
  command: 'look',
  origin: { kind: 'composer' },
  presentation: { isFullscreen: false, columns: 100 },
} as const

type Hooks = Parameters<Extract<Parameters<typeof test>[1], (...args: never[]) => unknown>>[1]

function engine(on: Hooks, saved?: unknown, refuseStyle = false) {
  const sets: ThemeSetArgs[] = []
  const stored: Record<string, unknown> = saved === undefined ? {} : { look: saved }
  const seen = { cleared: 0, commands: [] as string[], stored }
  on('command.register', (_, e) => {
    seen.commands.push(e.name)
    return { value: { command: e.name } }
  })
  on('theme.set', (_, e) => {
    sets.push(e)
    if (refuseStyle && e.style !== undefined) throw new Error('theme.set: unknown attribute style')
    return DRAWN
  })
  on('clock.now', () => ({ value: 1_765_000_000_000 }))
  on('theme.clear', () => {
    seen.cleared++
    return { value: { isDrawn: false, reason: 'cleared' } }
  })
  on('store.get', (_, e) => ({ value: stored[e.key] }))
  on('store.set', (_, e) => {
    stored[e.key] = e.value
    return { value: undefined }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  return { sets, seen }
}

const START = { cwd: '/', surface: 'desktop', isInteractive: true } as const

test('a new chat opens with Strata in both modes and registers /look', async ($, on) => {
  const { sets, seen } = engine(on)
  await $.session.start(START)

  expect(seen.commands).toEqual(['look'])
  expect(sets.length).toBe(1)
  const look = sets[0]!
  expect(look.colors?.label).toBe('Strata')
  expect(look.overrideColorScheme).toBeUndefined()
  expect(look.backdrop).toEqual({ scene: 'strata', glass: false })
  expect(look.style?.UserMessage).toBeDefined()
  expect(look.sound).toBeUndefined()
})

test('a new chat opens with the look picked earlier', async ($, on) => {
  const { sets } = engine(on, 'squares')
  await $.session.start(START)
  expect(sets[0]!.colors?.label).toBe('Magic squares')
})

test('a saved "off" keeps the app theme', async ($, on) => {
  const { sets, seen } = engine(on, 'off')
  await $.session.start(START)
  expect(sets.length).toBe(0)
  expect(seen.cleared).toBe(1)
})

test('/look lists, switches, remembers and turns off', async ($, on) => {
  const { sets, seen } = engine(on)

  const list = await $.command.run({ ...RUN, args: '' })
  expect(list.text).toMatch(/\/look strata/)
  expect(list.text).toMatch(/\/look composition/)
  expect(list.text).toMatch(/\/look squares/)

  const miro = await $.command.run({ ...RUN, args: 'miro' })
  expect(miro.text).toBe('Composition is on. New chats will open with it too.')
  expect(sets.at(-1)!.colors?.label).toBe('Composition')
  expect(seen.stored.look).toBe('composition')

  const off = await $.command.run({ ...RUN, args: 'off' })
  expect(off.text).toMatch(/off in every chat/)
  expect(seen.cleared).toBe(1)
  expect(seen.stored.look).toBe('off')

  const bad = await $.command.run({ ...RUN, args: 'jungle' })
  expect(bad.text).toMatch(/No look called "jungle"/)
})

test('a build that refuses style still gets the colours and scene', async ($, on) => {
  const { sets } = engine(on, undefined, true)
  await $.session.start(START)
  expect(sets.length).toBe(2)
  expect(sets[1]!.style).toBeUndefined()
  expect(sets[1]!.backdrop).toEqual({ scene: 'strata', glass: false })
})

test('every look paints on desktop', () => {
  for (const id of IDS) {
    const look = LOOKS[id]
    const blocking = (line: string) => line.startsWith("Desktop won't paint") || !line.includes(':1')
    expect(checkColors(look.colors).filter(blocking)).toEqual([])
    expect(look.problems.filter(blocking)).toEqual([])
  }
})

test('names and aliases resolve', () => {
  expect(lookOf('Strata')).toBe('strata')
  expect(lookOf('klee')).toBe('squares')
  expect(lookOf('magic-squares')).toBe('squares')
  expect(lookOf('miró')).toBe('composition')
  expect(lookOf('jungle')).toBeUndefined()
})

test('scenes stay inside what the desktop app draws', () => {
  const moment = { t: 1_765_000_000, turns: 40, tools: 400 }
  for (const id of IDS) {
    const source = SCENES[id](moment)
    expect(source.length < 55_000).toBe(true)
    expect(source.startsWith('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000"')).toBe(true)
    expect(source).toMatch(/prefers-color-scheme:dark/)
    expect(source).toMatch(/prefers-reduced-motion:reduce/)
    expect(/<image|foreignObject|href|url\(|\\|\bon[a-z]+=|\d(vw|vh)\b|<!\[CDATA/.test(source)).toBe(false)
    expect(source.split('<').length).toBe(source.split('>').length)
  }
})

test('scenes grow with the session', () => {
  const quiet = { t: 100, turns: 0, tools: 0 }
  const busy = { t: 100, turns: 5, tools: 30 }
  const count = (s: string, needle: string) => s.split(needle).length - 1
  expect(count(SCENES.strata(busy), 'class="l') - count(SCENES.strata(quiet), 'class="l')).toBe(5)
  expect(count(SCENES.composition(busy), ' tw"') - count(SCENES.composition(quiet), ' tw"')).toBe(30)
  expect(SCENES.squares(busy) === SCENES.squares(quiet)).toBe(false)
})
