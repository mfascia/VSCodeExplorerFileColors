# Explorer File Colors

Color and badge files in the VS Code Explorer based on file extension or regex rules.

This extension uses VS Code's `FileDecorationProvider` API. That means it can add Explorer decoration colors, badges, and tooltips. It does not use unsupported CSS hacks and does not change Explorer row backgrounds.

## Features

- Match files by JavaScript regular expression.
- Match against both the file name and the full file path.
- Add a short Explorer badge, such as `TS`, `T`, or `G`.
- Use 10 overrideable color presets contributed by the extension.
- Reuse built-in VS Code theme color IDs, including `gitDecoration.*` and `charts.*`.
- Refresh decorations when settings change.

## Example settings

Add rules to your user or workspace `settings.json`:

```json
{
  "explorerFileColors.rules": [
    {
      "pattern": "\\.tsx?$",
      "color": "explorerFileColors.custom01",
      "badge": "TS",
      "tooltip": "TypeScript file"
    },
    {
      "pattern": "\\.(spec|test)\\.",
      "color": "explorerFileColors.custom02",
      "badge": "T",
      "tooltip": "Test file"
    },
    {
      "pattern": "src/generated/.*\\.json$",
      "color": "explorerFileColors.custom03",
      "badge": "G",
      "tooltip": "Generated JSON"
    }
  ]
}
```

## Customizing colors

Rules use VS Code **theme color IDs**, not raw hex colors. You can point a rule at:

- One of the extension's 10 preset IDs: `explorerFileColors.custom01` through `explorerFileColors.custom10`
- VS Code built-in decoration colors such as `gitDecoration.*`
- VS Code built-in chart colors such as `charts.*`
- Other theme color IDs like `foreground`, `descriptionForeground`, `errorForeground`, or `warningForeground`

For example, this rule points at the preset color ID `explorerFileColors.custom02`:

```json
{
  "explorerFileColors.rules": [
    {
      "pattern": "_test\\.go$",
      "color": "explorerFileColors.custom02",
      "badge": "T",
      "tooltip": "Go test file"
    }
  ]
}
```

To change what a preset looks like, override it with VS Code's built-in `workbench.colorCustomizations` setting:

```json
{
  "workbench.colorCustomizations": {
    "explorerFileColors.custom01": "#4FC1FF",
    "explorerFileColors.custom02": "#00FFAA",
    "explorerFileColors.custom03": "#D7BA7D",
    "explorerFileColors.custom10": "#6A9955"
  }
}
```

You can put this in either user settings or workspace settings. Workspace settings are useful when a project wants its own file-color scheme.

For example, to make Go test files bright green in a specific workspace:

```json
{
  "explorerFileColors.rules": [
    {
      "pattern": "_test\\.go$",
      "color": "explorerFileColors.custom02",
      "badge": "T",
      "tooltip": "Go test file"
    }
  ],
  "workbench.colorCustomizations": {
    "explorerFileColors.custom02": "#00FFAA"
  }
}
```

The extension contributes these 10 preset color IDs by default:

- `explorerFileColors.custom01`
- `explorerFileColors.custom02`
- `explorerFileColors.custom03`
- `explorerFileColors.custom04`
- `explorerFileColors.custom05`
- `explorerFileColors.custom06`
- `explorerFileColors.custom07`
- `explorerFileColors.custom08`
- `explorerFileColors.custom09`
- `explorerFileColors.custom10`

All 10 presets are overrideable with `workbench.colorCustomizations`.

You can also use VS Code's built-in theme color IDs directly in a rule, for example:

```json
{
  "explorerFileColors.rules": [
    {
      "pattern": "_test\\.go$",
      "color": "gitDecoration.modifiedResourceForeground",
      "badge": "T"
    }
  ]
}
```

Useful built-in color IDs from the contributed setting enum include:

```text
gitDecoration.addedResourceForeground
gitDecoration.modifiedResourceForeground
gitDecoration.deletedResourceForeground
gitDecoration.untrackedResourceForeground
gitDecoration.ignoredResourceForeground
gitDecoration.conflictingResourceForeground
charts.red
charts.blue
charts.yellow
charts.orange
charts.green
charts.purple
foreground
descriptionForeground
errorForeground
warningForeground
```

This does **not** work in `explorerFileColors.rules`:

```json
{
  "pattern": "_test\\.go$",
  "color": "#00FFAA",
  "badge": "T"
}
```

Use a theme color ID in the rule, then customize that ID through `workbench.colorCustomizations`.

## Rule format

```ts
type Rule = {
  pattern: string;
  color: string;
  badge?: string;
  tooltip?: string;
  flags?: string;
  propagate?: boolean;
};
```

- `pattern`: JavaScript regular expression string.
- `flags`: optional regex flags, for example `i` for case-insensitive matching. The extension strips `g` and `y` because those flags are stateful when regexes are reused.
- `color`: a VS Code theme color ID.
- `badge`: optional one- or two-character badge. Longer badges are trimmed.
- `tooltip`: optional tooltip text.
- `propagate`: whether the decoration should propagate to parent folders.

## Regex examples

Match TypeScript files:

```json
{
  "pattern": "\\.tsx?$",
  "color": "explorerFileColors.custom01",
  "badge": "TS"
}
```

Match any Go test file ending in `_test.go`:

```json
{
  "pattern": "_test\\.go$",
  "color": "explorerFileColors.custom02",
  "badge": "T",
  "tooltip": "Go test file"
}
```

Match generated files:

```json
{
  "pattern": "\\.generated\\.",
  "color": "explorerFileColors.custom03",
  "badge": "G",
  "tooltip": "Generated file"
}
```

Match files inside a specific folder:

```json
{
  "pattern": "src/generated/.*\\.json$",
  "color": "explorerFileColors.custom03",
  "badge": "G"
}
```

Case-insensitive match:

```json
{
  "pattern": "\\.md$",
  "flags": "i",
  "color": "descriptionForeground",
  "badge": "MD"
}
```

## Development

Install dependencies:

```bash
npm install
```

Compile:

```bash
npm run compile
```

Run in an Extension Development Host:

1. Open this folder in VS Code.
2. Press `F5`.
3. In the new VS Code window, open a folder and create files such as `example.ts`, `example.test.ts`, and `schema.generated.json`.
4. Adjust `explorerFileColors.rules` in settings.

Run tests:

```bash
npm test
```

Package a VSIX:

```bash
npm run package
```

Install the packaged extension:

```bash
code --install-extension explorer-file-colors-0.0.1.vsix
```

## Before publishing

Update these fields in `package.json`:

- `publisher`
- `repository`
- `version`
- `displayName` and `description`, if desired

Also update the extension ID in `src/test/extension.test.ts` if you change the publisher or extension name.
