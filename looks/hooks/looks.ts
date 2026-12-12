import type { ThemeColors, ThemeStyle } from 'claude-code'

import { makeColors } from './make-colors.js'

export type LookId = 'strata' | 'composition' | 'squares'

export type Look = {
  id: LookId
  name: string
  blurb: string
  alt: string
  colors: ThemeColors
  problems: string[]
  style: ThemeStyle
}

type Inputs = Record<'bg-user-message' | 'text-user-message', `#${string}`>

function build(
  id: LookId,
  name: string,
  blurb: string,
  alt: string,
  definition: Parameters<typeof makeColors>[0],
  messages: { light: Inputs; dark: Inputs },
  style: ThemeStyle,
): Look {
  const { theme, problems } = makeColors(definition)
  const inputs = (theme as { inputs: Record<'light' | 'dark', Record<string, string>> }).inputs
  Object.assign(inputs.light, messages.light)
  Object.assign(inputs.dark, messages.dark)
  return { id, name, blurb, alt, colors: theme, problems, style }
}

const bubble = {
  backgroundColor: 'bg-user-message',
  color: 'text-user-message',
  borderColor: 'border',
  borderWidth: 1,
  radius: 12,
} as const

export const LOOKS: Record<LookId, Look> = {
  strata: build(
    'strata',
    'Strata',
    'terracotta contours on sand by day, basalt night with ochre lines',
    'Survey contour lines turning slowly round a sun at the top right, dunes along the bottom and a small caravan crossing them',
    {
      label: 'Strata',
      light: {
        roles: { accent: '#b8542a', danger: '#b3392f', success: '#4e7d3a', warning: '#a86f14', pro: '#7a4f8a' },
        gray: {
          anchors: {
            'surface-0': '#f3e9d8',
            'surface-1': '#f7efe2',
            'surface-2': '#fbf6ee',
            'text-primary': '#2b2118',
            'text-secondary': '#4d3f31',
            'text-muted': '#6e5d4b',
          },
        },
      },
      dark: {
        roles: { accent: '#e58a5c', danger: '#e0645a', success: '#b8c98a', warning: '#e0b060', pro: '#b49ad6' },
        gray: {
          anchors: {
            'surface-0': '#131418',
            'surface-1': '#18191e',
            'surface-2': '#1d1e24',
            'surface-3': '#222329',
            'text-primary': '#f1ebe2',
            'text-secondary': '#cfc6ba',
            'text-muted': '#a9a196',
          },
        },
      },
    },
    {
      light: { 'bg-user-message': '#ecd7bb', 'text-user-message': '#3d2410' },
      dark: { 'bg-user-message': '#2a2320', 'text-user-message': '#f6ece2' },
    },
    { UserMessage: bubble },
  ),
  composition: build(
    'composition',
    'Composition',
    'Miró on cream paper by day, the same shapes on ink black by night',
    'Wiry black lines ending in dots, a red sun, a pale crescent, a blue shape and a turning star floating at the right edge',
    {
      label: 'Composition',
      light: {
        roles: { accent: '#1f4fa3', danger: '#d6302a', success: '#2f8f4e', warning: '#b07a00', pro: '#6a3fa0' },
        gray: {
          anchors: {
            'surface-0': '#f4efe4',
            'surface-1': '#f8f4eb',
            'surface-2': '#fbf8f1',
            'text-primary': '#161616',
            'text-secondary': '#3a3732',
            'text-muted': '#5f5a52',
          },
        },
      },
      dark: {
        roles: { accent: '#e2685a', danger: '#e0645a', success: '#7fbf8f', warning: '#d9b45a', pro: '#8fa8ff' },
        gray: {
          anchors: {
            'surface-0': '#141414',
            'surface-1': '#191919',
            'surface-2': '#1e1e1e',
            'surface-3': '#232323',
            'text-primary': '#f1ede6',
            'text-secondary': '#cfc9bf',
            'text-muted': '#a39d93',
          },
        },
      },
    },
    {
      light: { 'bg-user-message': '#fbe3df', 'text-user-message': '#5a1410' },
      dark: { 'bg-user-message': '#2a1d1b', 'text-user-message': '#f6e9e5' },
    },
    { UserMessage: bubble },
  ),
  squares: build(
    'squares',
    'Magic squares',
    'a column of Klee colour tiles melting slowly, dusty rose at night',
    'A column of soft colour tiles down the right edge, each slowly fading into another colour, with small ink signs on a few',
    {
      label: 'Magic squares',
      light: {
        roles: { accent: '#3f7f7a', danger: '#b3392f', success: '#5a7d3a', warning: '#a86f14', pro: '#8a5a9a' },
        gray: {
          anchors: {
            'surface-0': '#f6f1e7',
            'surface-1': '#f9f5ee',
            'surface-2': '#fbf8f2',
            'text-primary': '#2a2622',
            'text-secondary': '#4a433b',
            'text-muted': '#6b6258',
          },
        },
      },
      dark: {
        roles: { accent: '#e0948a', danger: '#e0645a', success: '#8fc2b8', warning: '#d9a44a', pro: '#a98ad6' },
        gray: {
          anchors: {
            'surface-0': '#121119',
            'surface-1': '#16151f',
            'surface-2': '#1b1a25',
            'surface-3': '#201f2b',
            'text-primary': '#efe7d6',
            'text-secondary': '#cbc3b4',
            'text-muted': '#a59e92',
          },
        },
      },
    },
    {
      light: { 'bg-user-message': '#f2dcc8', 'text-user-message': '#3d2410' },
      dark: { 'bg-user-message': '#2b2f5c', 'text-user-message': '#efe7d6' },
    },
    {
      UserMessage: [
        bubble,
        { ...bubble, backgroundColor: 'bg-accent', color: 'text-primary' },
      ],
    },
  ),
}

const ALIASES: Record<string, LookId> = {
  strata: 'strata',
  composition: 'composition',
  miro: 'composition',
  'miró': 'composition',
  squares: 'squares',
  'magic-squares': 'squares',
  magic: 'squares',
  klee: 'squares',
}

export function lookOf(word: string): LookId | undefined {
  return ALIASES[word.trim().toLowerCase()]
}
