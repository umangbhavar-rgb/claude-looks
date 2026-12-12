// Looks: Strata, Composition and Magic squares for every Claude Code desktop chat.
// /look <name> switches and remembers the pick for every new chat; /look off turns it off everywhere.

import type { EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import { LOOKS, lookOf, type LookId } from './looks'
import { SCENES, type Moment } from './scenes'

const COMMAND = 'look'
const KEY = 'look'
const DEFAULT: LookId = 'strata'

type Pick = LookId | 'off'

let current: Pick = DEFAULT
let turns = 0
let tools = 0
// The backdrop hook must answer at once, so the scene is built ahead of time and kept here.
let source = ''

async function readPick($: EngineInterface): Promise<Pick> {
  const saved = await $.store.get(KEY).catch(() => undefined)
  if (saved === 'off') return 'off'
  return (typeof saved === 'string' && lookOf(saved)) || DEFAULT
}

async function rebuild($: EngineInterface): Promise<void> {
  if (current === 'off') return
  const moment: Moment = { t: (await $.clock.now()) / 1000, turns, tools }
  source = SCENES[current](moment)
  $.ui.invalidate('ui.render')
}

async function show($: EngineInterface): Promise<string> {
  if (current === 'off') {
    await $.theme.clear()
    return 'Looks are off.'
  }
  const look = LOOKS[current]
  const unpainted = look.problems.find(line => line.startsWith("Desktop won't paint"))
  if (unpainted !== undefined) return unpainted

  await rebuild($)
  // No glass: in this app any glass, even a light unblurred veil, covers the scene completely.
  const base = { colors: look.colors, backdrop: { scene: look.id, glass: false } } satisfies ThemeSetArgs
  let set
  try {
    set = await $.theme.set({ ...base, style: look.style })
  } catch (error) {
    $.ui.log(String(error))
    set = await $.theme.set(base)
  }
  return set.isDrawn ? `${look.name} is on.` : `${look.name} is set, but this window doesn't draw themes: ${set.reason}`
}

function menu(): string {
  const rows = (Object.keys(LOOKS) as LookId[]).map(
    id => `${id === current ? '●' : '○'} /look ${id}: ${LOOKS[id].blurb}`,
  )
  return [...rows, `${current === 'off' ? '●' : '○'} /look off: the app's own theme`].join('\n')
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const result = await next(e)
    await $.command.register({
      name: COMMAND,
      description: 'Switch theme: strata, composition, squares or off. Alone, lists them.',
      argumentHint: '[strata|composition|squares|off]',
    })
    current = await readPick($)
    // Not drawn yet is normal here: the window attaches later, and session.attach sets it again.
    await show($).catch(() => undefined)
    return result
  })

  // A new session starts before its window attaches, and a theme set then is not drawn.
  on('session.attach', { surface: 'desktop' }, async ($, e, next) => {
    const result = await next(e)
    await show($).catch(() => undefined)
    return result
  })

  // Another chat may have switched looks since this one started: follow it at the next turn.
  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) {
      const pick = await readPick($)
      if (pick !== current) {
        current = pick
        await show($)
      }
    }
    return next(e)
  }).catch(($, e, next) => next(e))

  on('tool.call', async ($, e, next) => {
    tools++
    return next(e)
  }).catch(($, e, next) => next(e))

  // The only redraw: once per reply, so nothing flickers while Claude works.
  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined) {
      turns++
      await rebuild($)
    }
    return next(e)
  }).catch(($, e, next) => next(e))

  on('command.run', { command: COMMAND }, async ($, e) => {
    const word = e.args.trim().toLowerCase()
    if (word === '') return { text: menu() }
    const pick: Pick | undefined = word === 'off' ? 'off' : lookOf(word)
    if (pick === undefined) return { text: `No look called "${word}".\n${menu()}` }
    current = pick
    await $.store.set(KEY, pick)
    const said = await show($)
    return { text: pick === 'off' ? "Looks are off in every chat. /look strata (or any other) brings one back." : `${said} New chats will open with it too.` }
  }).catch(() => ({ text: 'The look hit an error. Run /look again.' }))

  // Not async, on purpose: a late answer is drawn as a still picture.
  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (current === 'off' || e.surface !== 'desktop' || e.props.scene !== current || source === '') return next(e)
    const { Svg } = $.ui.resolve(e)
    return <Svg isInteractive alt={LOOKS[current].alt} source={source} />
  })
}
