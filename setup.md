# Setup for the Boilerplate

Use [bun](https://bun.sh/).

Install dependencies with `bun install`

(You are free to use node, npm etc. Some Code adjustments might be needed)

## Typescript

Ensure Typescript has no errors. If you work with errors, `any` or have other issues that disable part of TypeScript checks, you will not understand why stuff might not work.

Make sure you are using the typescript of the workspace, else the effect language-server plugin will not be active.

For VS-Code, open Command Palette (F1 / CTRL+SHIFT+P) and Select `Typescript: Select Typescript Version` and then `Use Workspace Version` (might only work when inside a Typescript file).

