# Build and Release

## Build the package

Clone the repository, use Node.js 24 or newer, and run:

```sh
npm ci
npm run typecheck
npm run build
npm pack --dry-run
```

`npm run build` clears `dist/`, compiles TypeScript, then bundles the browser entry with esbuild into `dist/client.bundle.js`. The bundle targets ES2022, is wrapped for DSH's module loader, and leaves React/React DOM to the host. The npm package includes compiled entry points, `cordis.patch.yml` and `icon.svg` on the development branch.

`npm run dev` watches `src/` and rebuilds local artifacts; it does not automatically install or reload the plugin in DSH. Use a compatible DSH host to test after each build. Test navigation, modifier release, keypad handling on macOS/Windows, collapsed groups and switching from another main panel before releasing.

## Releases

The repository's Release workflow runs Release Please on pushes to `main`. When a release is created, the publish job installs dependencies on Node 24 and runs `npm publish --provenance`. The prepack script rebuilds the package. Merging a docs-only branch need not imply a new package version. See the [changelog](https://github.com/SepineTam/dsh-better-shortcut/blob/main/CHANGELOG.md) for published changes.

## Documentation

Documentation uses MkDocs Material and the folder-based i18n plugin. Each page has matching paths under `docs/en/` and `docs/zh/`; English defines the navigation, with Chinese titles in `nav_translations`.

From the repository root:

```sh
python -m venv .venv
# macOS/Linux
source .venv/bin/activate
# Windows PowerShell: .venv\Scripts\Activate.ps1
python -m pip install -r docs/requirements.txt
mkdocs build --strict
mkdocs serve
```

Check both languages, internal links and screenshots, then submit the paired files together. GitHub Pages deployment is configured to run after pushes to `main`; a docs pull request is not itself a live deployment.
