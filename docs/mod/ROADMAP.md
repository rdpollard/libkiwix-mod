# Roadmap

Treat each milestone as a separate PR or small series with its own test
results. The discovery phase establishes the [baseline](BASELINE.md).
The following phases are recommendations for subsequent authorization.

## 1. Native appearance for the application

[Implementation design](APPEARANCE.md)

Build a vertical slice around the library and article viewer chrome.
Introduce a small shared theme stylesheet and preference handling for
Light, Dark, and System. Default to System and follow OS changes while
System is selected. Persist explicit choices locally and apply them before
first paint where practical. Put an accessible mode control in the library
and a reachable control in the viewer when its toolbar is enabled.

Theme the interactive library, viewer toolbar and loading state, search
results, and no-JS library. The no-JS page can follow System through CSS
alone. Cover controls, menus, dialogs, text links, focus, and loading
states. Retain the current light palette where practical. Keep print
legibility and browser forced-colors support. This milestone covers
application surfaces. Archive content retains its existing behavior.

**Acceptance.** All three modes, keyboard and touch operation, reload and
cross-page persistence, denied storage fallback, no-JS System mode, and
an OS preference change are exercised. Check WCAG 2.2 AA contrast for text
and interactive component states. Smoke test Chromium and Firefox at
desktop and narrow widths under both `/` and a URL prefix. Cover the
toolbar-disabled and custom-index configurations, archive navigation and
back/forward, search, OPDS, and offline asset loading. Run the native
suite and update any affected resource cache IDs.
[WCAG 2.2](https://www.w3.org/TR/WCAG22/)

## 2. Repeatable x86-64 image and rollback

Package a pinned upstream tools build with this libkiwix fork and pinned
libzim. Produce a small, non-root, single-process runtime with a local
read-only archive mount. Add the minimal Compose configuration, license
and source references, and image provenance. Exercise the Compose
configuration in a disposable CasaOS instance and record UID and port
requirements.

**Acceptance.** The image starts offline with test ZIMs, serves the
library, viewer, search, and a byte-range request, and stops cleanly.
Replacing it with the preceding digest preserves the mounted data.
Record image size, startup time, and memory on the target class of host.

## 3. Validate archive-native appearance

Use current and older MediaWiki archives plus a non-Wiki capture,
PDF, and image or video examples. Track which exact generations follow
the frame's color scheme, supply their own switch, or keep their
original styling. Explore one opt-in CSS adapter for a specific producer
only if native support leaves a material gap.

**Acceptance.** Publish the compatibility matrix. Test deep links,
in-archive navigation, code, media, nested frames, and PDFs. The
Original option must restore the archive presentation. Preserving
current URLs and serving behavior is a release gate.

## 4. Improve library navigation and reading

Use the existing OPDS and archive interfaces to improve responsive
discovery, sorting, and filters. Evaluate reading typography for
supported archive families and browser-local bookmarks, favorites,
and history in separate slices.

**Acceptance.** Existing URLs and filter semantics continue to work.
Keyboard and touch users can complete the same main reading flows.
Any local reading data has clear retention and deletion behavior.

## 5. Design archive administration

Define the operator model, auth boundary, data ownership, disk limits, and
failure handling before adding write operations. Start with read-only
metadata and storage utilization. Consider authenticated download and
update, then removal after staging, rollback, and concurrent requests are
defined and tested.

**Acceptance.** Reader requests cannot mutate archives. Failed or
interrupted transfers preserve the active archive and library listing.
Removal is authorized and explicit. Prefer existing reload and inventory
mechanisms where they satisfy these requirements.

## Open decisions

- Select representative archive generations and a small, redistributable
  browser test matrix before the archive appearance milestone.
- Confirm the target CasaOS version, host path conventions, and operator
  UID/GID before packaging acceptance.
- Decide whether archive administration belongs in this project after
  documenting the deployment's trust model and testing existing reload
  options.
