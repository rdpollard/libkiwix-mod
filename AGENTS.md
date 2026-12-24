# Working on libkiwix-mod

This is a fork of Kiwix libkiwix. The project scope, architecture, build
baseline, roadmap, and upstream policy are under [docs/mod](docs/mod/PROJECT.md).
The initial assignment is discovery and documentation. Begin feature work
only when its scope is authorized.

- Keep fork-specific documentation in `docs/mod/`. Preserve upstream history,
  licensing, attribution, and documentation. Keep changes focused and follow
  the conventions of the files you touch.
- Prefer small changes to the embedded web UI in `static/`. Use the existing
  templates, CSS, JavaScript, resource manifest, and i18n tooling. Keep runtime
  assets local. Justify any new dependency or public interface.
- Preserve standard ZIM compatibility, library and viewer URLs, subpath
  deployments, OPDS feeds, and the no-JavaScript library. Preserve the viewer
  and content security policies and external-link handling. Keep browser
  preferences out of the server and archive formats unless an approved design
  requires a change.
- Edit resource sources instead of generated build output. Register new assets
  in the resource manifest, add user-facing strings through the existing i18n
  pipeline, and update the resource cache-ID assertions when those IDs change.
- Use the native Meson suite and fixtures for server changes. For browser
  changes, exercise keyboard operation, narrow screens, dark and light modes,
  and the affected routes under a non-root URL prefix. Report skipped checks
  and environmental differences in the PR.
- Use a dedicated branch and reviewable PR for each milestone. Make upstream
  synchronization a separate PR and keep release builds traceable to libkiwix,
  kiwix-tools, libzim, and the build environment.
- Use isolated builds, test archives, and disposable mounts. Keep development
  builds and smoke tests away from production installations and ZIM libraries.

See the [baseline](docs/mod/BASELINE.md) for build and test commands and the
[roadmap](docs/mod/ROADMAP.md) for milestone boundaries.
