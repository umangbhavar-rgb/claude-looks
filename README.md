# umang-mods

Umang's mods for the Claude Code desktop app. One for now: [looks](looks/README.md), with the Strata, Composition and Magic squares themes.

## Install on a device

The repo is private, so sign in to GitHub first:

```bash
gh auth login
```

```bash
claude plugin marketplace add umangbhavar-rgb/claude-looks
```

```bash
claude plugin install looks@umang-mods --scope user
```

Open a new chat and type `/look strata` (or `composition` or `squares`).

## Get the latest changes

```bash
claude plugin marketplace update umang-mods
```

```bash
claude plugin update looks@umang-mods
```

Then open a new chat, or run `/reload-plugins` in an open one.

## Works on

The Claude Code desktop app on a Mac or Windows PC. Mods don't run in the phone app or on claude.ai in a browser.
