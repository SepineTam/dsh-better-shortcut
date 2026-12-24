# Build and Release

## Build the package

Clone the repository, use a Node.js version satisfying `engines.node` in [package.json](https://github.com/SepineTam/dsh-better-shortcut/blob/main/package.json), and run:

```sh
npm ci
npm run typecheck
npm run build
npm pack --dry-run
```

`npm run build` clears `dist/`, compiles TypeScript, then bundles the browser entry with esbuild into `dist/client.bundle.js`. The bundle targets ES2022, is wrapped for DSH's module loader, and leaves React/React DOM to the host. The npm package includes compiled entry points, `cordis.patch.yml` and `icon.svg` on the development branch.

`npm run dev` watches `src/` and rebuilds local artifacts; it does not automatically install or reload the plugin in DSH. Use a compatible DSH host to test after each build. Test navigation, modifier release, keypad handling on macOS/Windows, collapsed groups and switching from another main panel before releasing.

## Releases

The repository's Release workflow runs Release Please on pushes to `main`. When a release is created, the publish job installs dependencies using the Node version configured in the [Release workflow](https://github.com/SepineTam/dsh-better-shortcut/blob/main/.github/workflows/release-please.yml) and runs `npm publish --provenance`. The prepack script rebuilds the package. Merging a docs-only branch need not imply a new package version. See the [changelog](https://github.com/SepineTam/dsh-better-shortcut/blob/main/CHANGELOG.md) for published changes.

## Documentation

Documentation uses MkDocs Material and the folder-based i18n plugin. Each page has matching paths under `docs/en/` and `docs/zh/`; English defines the navigation, with Chinese titles in `nav_translations`.

Install [uv](https://docs.astral.sh/uv/) once if you do not already have it. From the repository root, run the documentation server without creating a project virtual environment:

```sh
uv run --no-project --with-requirements docs/requirements.txt mkdocs serve
```

Open the local URL printed by the server (normally `http://127.0.0.1:8000/`), then use the language selector to preview both languages. Stop the server with Ctrl+C. A local edit should refresh the browser.

!!! warning "macOS: missing Cairo library"
    If the output references `cairosvg` or missing `libcairo.2.dylib`, install the system graphics library once with Homebrew:

    ```sh
    brew install cairo
    DYLD_FALLBACK_LIBRARY_PATH="$(brew --prefix)/lib" uv run --no-project --with-requirements docs/requirements.txt mkdocs serve
    ```

    Cairo renders social-sharing preview images; installing the Python packages with uv alone cannot install its macOS system library. See the [image-processing requirements](https://squidfunk.github.io/mkdocs-material/plugins/requirements/image-processing/).

Before creating the documentation PR, run the strict build (use the Cairo environment prefix on macOS if needed):

```sh
uv run --no-project --with-requirements docs/requirements.txt mkdocs build --strict
```

Check both languages, internal links and screenshots, then submit the paired files together. GitHub Pages deployment is configured to run after pushes to `main`; a docs pull request is not itself a live deployment.
