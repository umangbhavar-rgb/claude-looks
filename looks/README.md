# Looks

Three themes for the Claude Code desktop app. Each one comes in light and dark, and it follows whichever mode the app is in.

| Look | Light | Dark |
|---|---|---|
| Strata | Terracotta contour lines turning round a sun on sand, with dunes and a small caravan | Basalt night: charcoal ground, soft ochre lines, a clay moon |
| Composition | After Miró: wiry black lines, a red sun, a yellow crescent and a blue shape on cream | The same shapes in cream on ink black, with small stars |
| Magic squares | After Klee: a column of ochre, rose and teal tiles that slowly melt into new colours | Indigo, plum and teal tiles with a dusty rose accent |

The art sits at the right edge, away from the text. Words stay near-black on light and near-white on dark.

## Use it

| Type | What happens |
|---|---|
| `/look` | Lists the looks and marks the one that's on |
| `/look strata` | Strata |
| `/look composition` (or `/look miro`) | Composition |
| `/look squares` (or `/look klee`) | Magic squares |
| `/look off` | The app's own theme, in every chat |

- Your pick is remembered. Every new chat opens with it.
- Other chats that are already open switch when you next send a message in them.
- Light or dark comes from the app's own appearance setting. Change that, and the look follows on its own.
- The first time, open a new chat. A chat that was open before the install keeps its old theme until you run `/reload-plugins` in it.

## It reacts to the session

The picture is redrawn only when Claude finishes a reply, so nothing flickers while it works.

- **Strata:** each reply adds a contour line, up to 6 more, so the map fills in.
- **Composition:** in dark mode, each tool call adds a star. The red sun rises a little with each reply.
- **Magic squares:** each reply changes the colour of one tile.

## Change it

The easiest way is to ask Claude in any chat, for example "make the Strata dark ground a bit warmer in my looks mod". Everything lives in `~/.claude/mods/looks/hooks/`:

| File | Holds |
|---|---|
| `looks.ts` | The app colours for each look and mode: page, text, accent (the prompt box border), and your message bubble |
| `scenes.ts` | The backdrop drawings. Each colour is set twice: once at the top for light and once in the dark block |
| `register.tsx` | The `/look` command, remembering your pick, and the redraws |
| `looks.test.tsx` | The tests |

After a change:

1. Run the tests: `claude plugin test ~/.claude/mods/looks`
2. Open a new chat, or run `/reload-plugins` in an open one.

## Remove it

`/look off` turns it off and keeps it installed. To remove it completely:

```bash
claude plugin uninstall looks@umang-mods --scope user
```

## Good to know

- The prompt box border always takes the look's accent colour. The app doesn't let a theme style that box, so each accent is picked to sit inside its palette.
- Code blocks, permission prompts and the prompt box keep the app's own shapes.
- If you've asked your Mac to reduce motion, the scenes hold still.
