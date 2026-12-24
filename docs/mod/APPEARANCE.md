# Native appearance for Kiwix Serve

Milestone 1 gives readers one browser-local **Appearance** preference for
Kiwix Serve. **System** follows the OS or browser preference. **Light** and
**Dark** override it for the built-in interface. Deliver the milestone as
embedded libkiwix resources using the stock `kiwix-serve` executable built
against the fork. See the [roadmap](ROADMAP.md) and
[architecture boundaries](ARCHITECTURE.md).

## Reader experience

| Surface | Behavior |
| --- | --- |
| Library `/` | Show the **Appearance** picker as a sun or moon icon beside the RSS and language actions. Theme the navigation, filter and search controls, cards, tag and load states, footer, and library dialogs. |
| Viewer `/viewer#…` | Put the same icon and picker beside the viewer's language control, outside the group collapsed on narrow screens. Theme the toolbar, suggestions, language dialog, and loading overlay. When the toolbar is disabled, the viewer still reads the preference and readers can change it from the library. |
| Search `/search` | Results and the search-unavailable page inside the viewer follow its preference. Opened directly, the same HTML follows System. Links, snippets, pagination, and XML format keep their existing behavior. |
| No-JS library `/nojs` | The library and its download-links page follow System through CSS. The regular library's no-JS message and fallback link also follow System. |
| Archive `/content/…` | The document retains its own behavior, including any theme control or system preference it already supports. PDFs, images, and media keep their presentation. |
| Custom index | An operator-supplied `--customIndex` template keeps its presentation. The built-in viewer can still use a preference previously set on this instance. |

Show a sun for the effective light scheme and a moon for the effective
dark scheme. Opening the picker reveals **System**, **Light**, and **Dark**,
with the active choice selected. The header uses four locally bundled
Lucide icons for RSS, language, light, and dark. A change takes effect immediately and retains focus,
scroll, filters, active book, and history. Use the existing translation
flow and English fallback for the label and choices. For narrow layouts,
let the control wrap within the header or toolbar. Keep it outside
overflow clipping and suspend header auto-hiding while it has focus.
Target a 44 CSS px touch height, with 24 CSS px as the minimum. Use the
native select's keyboard and screen-reader behavior.
[Library template](../../static/templates/index.html) ·
[Viewer template](../../static/viewer.html) ·
[WCAG 2.2 target size](https://www.w3.org/TR/WCAG22/#target-size-minimum)

## Preference and rendering

| Condition | Effective appearance |
| --- | --- |
| First visit, cleared setting, or unrecognized stored value | System. Use a light fallback if the browser lacks the media feature. |
| Explicit Light or Dark | Apply immediately. Ignore changes to OS preference while the override is selected. |
| Switch back to System | Remove the stored override and follow subsequent OS changes through CSS. |
| Storage blocked or write fails | Start in System if reading fails. Apply a user selection for the current document even when it cannot be saved. A new load uses the last successfully stored value if readable, or System. |
| Another tab on the same Serve instance updates the setting | Reapply the saved mode and update the select without a reload. Tabs on other URL prefixes retain their preferences. |

Add a small cache-keyed `skin/theme.js` as a blocking classic script
before stylesheet links on the built-in library and viewer. Use
`new URL('../', document.currentScript.src).pathname` to derive the
instance's encoded URL path with its trailing slash. The library and
viewer share a key of the form `kiwix-mod.appearance:/` or
`kiwix-mod.appearance:/offline/`. The browser partitions keys by
origin. Persist only the enumerated values `light` and `dark` in
`localStorage`. Use the root element's `data-kiwix-appearance` attribute
for an explicit mode and omit it for System. CSS handles System with
`prefers-color-scheme`. The bootstrap reads the setting before first
paint, then binds a control only where the template supplies one.
Reconcile a matching storage event or a browser back-forward cache
restore without disrupting an unsaved choice in that document.

Guard both access to `localStorage` itself and its operations. The
existing catalog filter and language code also reads and writes storage
without guards. Make those call sites tolerate blocked storage so
the library and viewer can finish loading in the same browser session.
Keep their existing keys and successful-storage behavior. The appearance
setting needs no cookies, URL parameters, server settings, or request
varying by preference.
[Library initialization](../../static/skin/index.js) ·
[Language initialization](../../static/skin/i18n.js) ·
[CSS color scheme](https://www.w3.org/TR/css-color-adjust-1/#color-scheme-prop)

### Viewer and search boundary

Scope `color-scheme` on the viewer to its chrome, including app dialogs.
Keep the outer viewer document and archive iframe on their inherited
scheme behavior. The shell may use its own canvas and loader colors.
Keep the iframe's baseline background and avoid overlays or filters over
archived pages.

The successful search template has inline CSS because other libkiwix
clients can use the public `SearchRenderer` without a Serve resource
endpoint. Keep those results self-contained and add screen-only
System colors plus selectors for the explicit attribute. Use equivalent
colors for the search-unavailable stylesheet. For embedded search,
the viewer sets or clears the explicit attribute on the loaded document
before revealing the frame when possible and when the preference changes.
Check the current frame's final origin, exact Serve-root `/search` path,
and HTML document type. Require a search-result marker in the successful
template or the existing Serve search-results stylesheet in the error
template. Treat an inaccessible frame, XML, or any other document as
outside this hook. Keep search history and URL synchronization in their
existing paths.
[Search template](../../static/templates/search_result.html) ·
[Search error stylesheet](../../static/skin/search_results.css) ·
[Viewer frame handling](../../static/skin/viewer.js) ·
[Embedded color schemes](https://www.w3.org/TR/css-color-adjust-1/#color-scheme-page)

## Visual system

Use CSS custom properties in `skin/theme.css` and apply them through the
existing component selectors. Use the original values as `var()`
fallbacks in shared stylesheets so custom index templates can continue
loading those styles by themselves. Keep the current layout and the
neutral light palette. Set foreground and background together. Adopt
the following role colors as the starting palette.

| Role | Light | Dark |
| --- | --- | --- |
| Page canvas | `#FFFFFF` | `#141922` |
| Header, card, and dialog surface | `#F4F6F8` | `#202938` |
| Input surface | `#FFFFFF` | `#192231` |
| Selected or hovered surface | `#E3EFF8` | `#31445D` |
| Main and secondary text | `#202124` / `#4A5563` | `#F2F5FA` / `#B3BFCC` |
| Link and visited link | `#0044CC` / `#663399` | `#8CC8FF` / `#CFB6FF` |
| Control outline and focus ring | `#687588` / `#005FCC` | `#8392A6` / `#9BD1FF` |
| Primary action fill and label | `#005B80` / `#FFFFFF` | `#89DAF2` / `#10232D` |

These flat pairs clear 4.5:1 for text and 3:1 for control outlines against
the proposed surfaces. The lowest text pair is 5.31:1 and the lowest
outline pair is 3.13:1. Check the actual composed states, including
placeholder and visited text, keyboard focus over filled buttons,
selection highlights, the modal overlay, and icons. Keep links
identifiable by more than color. Use app-owned monochrome icons that can
follow the foreground color. Respect forced-colors substitutions and
use a light print treatment with no toolbar. Omit the fixed white
browser theme-color metadata on the themed routes.
[Text contrast](https://www.w3.org/TR/WCAG22/#contrast-minimum) ·
[Non-text contrast](https://www.w3.org/TR/WCAG22/#non-text-contrast)

## Implementation sequence

1. Add the shared resources and their manifest entries. Wire the two built-in
   selectors and translation strings. Verify storage fallback and the
   saved choice before paint on both entry routes.
2. Apply the palette to the existing library, viewer and no-JS surfaces.
   Update search HTML and search-unavailable CSS, then add the viewer's
   scoped search hook. Use inline System colors for the self-contained
   no-JS download template. Keep archive handlers, CSP, external-link handling,
   routes, and data formats intact.
3. Rebuild the resource bundle, update affected cache IDs and HTTP
   expectations in `test/server.cpp`, and run the
   [baseline suite](BASELINE.md). Record the browser results below.
   The previous release remains the rollback path and can ignore the new
   local preference key.
   [Resource manifest](../../static/resources_list.txt) ·
   [Server tests](../../test/server.cpp)

## Acceptance checks

| Check | Pass condition |
| --- | --- |
| Appearance and persistence | On a fresh visit, System follows light and dark OS preferences and updates live. Explicit Light and Dark ignore OS changes. The saved mode applies before first content paint in the library and viewer and survives navigation, reload, and a new tab. Returning to System clears the override. |
| Browser storage | Verify same-prefix tab sync, isolation between two prefixes, invalid values, blocked storage access, and a write failure. The current page remains usable with functional language and filter defaults. |
| Keyboard, touch, and contrast | Use Chromium and Firefox at 320 and 1,280 CSS px. Verify keyboard focus, native select announcements, no loss of focus on scroll, and the 200% zoom and RTL layouts. Validate WCAG 2.2 AA contrast in both palettes and verify forced-colors and print. |
| Route and navigation coverage | Exercise root and prefixed deployments, including a prefix with encoded characters. Check library browsing and dialogs, no-JS fallback and downloads, a custom index, the toolbar-disabled viewer, search hits, empty results, the no-index error surface, deep links, history, and return to the library. |
| Archive isolation | Toggle all modes across article and search transitions, including pagination and back/forward. Verify a self-themed HTML fixture still sees the baseline color preference and a PDF or image keeps its presentation. Compare direct content bodies, CSP, redirects, and byte ranges against baseline. |
| Offline and regression | Test against the real Serve binary and local fixtures with external requests blocked. App-owned assets resolve locally, search and OPDS keep their existing contracts, and all 24 Linux Meson targets pass. |

The milestone is complete when the controls, persistence, and route behavior
pass together on the built-in UI. Archive theme adapters, restyling for
arbitrary captured pages, and Docker packaging are later milestones.

A synthetic Chromium 156 check confirmed that scoping `color-scheme` to
the controls left an adjacent iframe on its emulated System preference in
both modes. The storage-key derivation was checked for root, ordinary
prefix, and encoded-prefix asset URLs. The full acceptance checks apply
to the implementation.
