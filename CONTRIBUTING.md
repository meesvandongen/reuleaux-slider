# Contributing

Thanks for helping out! Bug reports, ideas and pull requests are all welcome.

## Setup

You need [Node.js](https://nodejs.org) 22.18 or newer and [pnpm](https://pnpm.io) (via
[Corepack](https://github.com/nodejs/corepack): `npm install -g corepack@latest && corepack enable`).

```sh
pnpm install
# The component tests run in a real browser.
pnpm --filter @mvd/reuleaux-slider exec playwright install chromium
```

## Commands

| Command                           | What it does                                                          |
| --------------------------------- | --------------------------------------------------------------------- |
| `pnpm dev`                        | Runs the demo at http://localhost:5173, using the library's source.   |
| `pnpm check`                      | Formats, lints and type checks everything (`vp check`).               |
| `pnpm test`                       | Runs the tests in headless Chromium (Vitest browser mode).            |
| `pnpm build`                      | Builds the library to `packages/reuleaux-slider/dist` and the demo.        |
| `pnpm ready`                      | All of the above, as CI runs it.                                      |

## Releasing

Releases use [Changesets](https://changesets.dev). If your change affects users of the package, add
a changeset with `pnpm changeset` and describe the change for the changelog.

When changesets land on `main`, the release workflow opens a "chore: version packages" pull request.
Merging it publishes the new version to npm through trusted publishing, with provenance.

## The demo

The demo in `apps/demo` is a static site on Cloudflare Workers. Workers Builds builds and deploys it
from `main` to https://reuleaux-slider.mvd.im, and uploads a preview for every other branch.
