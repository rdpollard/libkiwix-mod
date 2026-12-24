# Architecture and modification boundaries

This assessment is based on libkiwix
[`9ea17433`](https://github.com/kiwix/libkiwix/commit/9ea17433bb5c77f22671783b55f90b53955846a1)
and kiwix-tools
[`bfacc5f`](https://github.com/kiwix/kiwix-tools/commit/bfacc5f17706852626fc87e16159ea39c13cccc8).

| Component | Ownership and boundary |
| --- | --- |
| libzim | Reads and writes ZIM containers, resolves entries and redirects, decompresses data, and exposes indexed search and suggestions through Xapian-enabled APIs. Keep the stock library and ZIM format. [libzim](https://github.com/openzim/libzim/tree/6af445d4a8df4c5da5346c63611ae98d67722729) |
| libkiwix | Provides library metadata and name mapping, OPDS, search orchestration and rendering, and the libmicrohttpd server. It owns the packaged Serve interface. See [public headers](../../include), [Server](../../src/server.cpp), [InternalServer](../../src/server/internalServer.cpp), and [catalog handlers](../../src/server/internalServer_catalog.cpp). |
| kiwix-tools | Builds the `kiwix-serve` executable and tools such as `kiwix-manage`. The Serve CLI loads local ZIMs or a library file, configures `kiwix::Server`, and owns startup and library-file reload. Keep its source upstream for frontend work and rebuild it against the fork. [Serve CLI](https://github.com/kiwix/kiwix-tools/blob/bfacc5f17706852626fc87e16159ea39c13cccc8/src/server/kiwix-serve.cpp) |
| Build and distribution | Upstream uses kiwix-build dependency artifacts in CI. The upstream Docker runtime wraps release binaries assembled elsewhere. The fork needs a packaging recipe that selects its libkiwix commit and a compatible tools/libzim pair. A tools fork becomes necessary only if CLI or reload behavior needs to change. [kiwix-build](https://github.com/kiwix/kiwix-build) · [Image recipe](https://github.com/kiwix/kiwix-tools/blob/bfacc5f17706852626fc87e16159ea39c13cccc8/docker/Dockerfile) |

## How the browser receives the UI

There is no Node build. [Meson](../../static/meson.build) reads
[`resources_list.txt`](../../static/resources_list.txt). Python tools in
[`scripts/`](../../scripts) resolve `KIWIXCACHEID` references and generate C++
resources. A separate target generates i18n C++ resources from the locale list.
[`src/meson.build`](../../src/meson.build) links both into libkiwix.
`/skin/*` serves the embedded assets. Cache IDs derive from asset content
and appear in [server test expectations](../../test/server.cpp).
Change source assets and rebuild the library.

| Surface | How it works and where to change it |
| --- | --- |
| Library `/` | A C++ Mustache template loads bundled JavaScript and CSS. `index.js` populates cards and filters from OPDS v3 XML at `/catalog/v3/entries`, `/languages`, and `/categories` under the catalog prefix. The bundled UI includes Isotope, Mustache, fonts, icons, and locale files. An updated layout can reuse the same endpoints. [Template](../../static/templates/index.html) · [Library behavior](../../static/skin/index.js) |
| Fallback `/nojs` | `HTMLDumper` renders the library and its download view server-side. Maintain this route and share applicable CSS without requiring JS. [HTML dumper](../../src/html_dumper.cpp) · [Template](../../static/templates/no_js_library_page.html) |
| Viewer `/viewer#…` | The shell embeds ZIM content or search results in an iframe. `viewer.js` manages hash URLs, history, links, titles, favicons, and toolbar behavior. `/viewer_settings.js` supplies server flags for the toolbar, library button, and external-link handling. Restyling the shell is straightforward. Replacing the controller requires deep-link, fragment, back/forward, PDF, and subpath coverage. [Shell](../../static/viewer.html) · [Viewer behavior](../../static/skin/viewer.js) |
| Search and archive data | `/search` serves rendered results, `/suggest` serves suggestions, and `/content/<book>/<path>` serves a ZIM item with its MIME type, redirects, caching, and byte ranges. Direct content links skip the viewer. `/raw` is a separate endpoint. Preserve all routes and existing response behavior. [Request routing](../../src/server/internalServer.cpp) · [Response generation](../../src/server/response.cpp) |
| Local overrides | `--customIndex` and `Server::setCustomIndexTemplate()` are useful for a local catalog prototype. The default template has a root variable and the server can also accept local resource overrides through its API. A custom index alone leaves the fallback and viewer on their own templates. Ship changes to the built-in UI through its sources. [Upstream usage](../../README.md#custom-index-page) · [Server API](../../include/server.h) |

Successful HTML search results use a self-contained template shared with
other `SearchRenderer` callers. Keep its CSS usable without access to
`/skin/`. The server's search error view uses a separate stylesheet.
[Search results template](../../static/templates/search_result.html) ·
[Search handler](../../src/server/internalServer.cpp)

## Appearance boundaries

Use CSS custom properties for app colors and `color-scheme` for browser
controls. Start with CSS `prefers-color-scheme` for automatic appearance and
a small shared local script to apply an explicit Light or Dark override.
Use a prefixed browser storage key, scoped to the Serve URL root if multiple
instances share an origin. Apply the override before paint where practical
and keep System working when storage or JavaScript is unavailable.
[CSS Color Adjustment](https://www.w3.org/TR/css-color-adjust-1/) ·
[Embedded color-scheme behavior](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-color-scheme#embedded_elements)

The iframe is a separate document. Application CSS variables cannot style
it directly. Keep the iframe's color scheme outside the app theme in the
first milestone so the override does not affect archived CSS indirectly.
Later, the shell can set the iframe's used color scheme and test
whether a given producer's responsive CSS honors the embedded preference.
Use the archive's own theme control when it offers one. Three archive cases
need distinct validation.

| Archive content | Approach |
| --- | --- |
| HTML with native themes | Confirm how the exact archive generation handles system preference and embedded appearance. Include current and older MediaWiki ZIMs with different skins before claiming coverage. [mwoffliner #1136](https://github.com/openzim/mwoffliner/issues/1136) · [mwoffliner #2564](https://github.com/openzim/mwoffliner/issues/2564) |
| Legacy HTML or captured applications | Hard-coded colors, inline SVG, code highlighting, dynamic templates, replay scripts, and nested frames vary by producer. If demand warrants it, test an opt-in, producer-specific stylesheet only against a supported archive family and accessible same-origin HTML. Verify initial and subsequent navigations and retain an Original setting. |
| PDFs, images, maps, video, and canvas | Preserve the colors and native viewer behavior. Validate through the viewer and via direct content links. Embedded PDFs already have a documented Chromium limitation. [libkiwix #1410](https://github.com/kiwix/libkiwix/issues/1410) |

Favor archive-native styling and explicit opt-in coverage. Global iframe
inversion distorts images and UI semantics. Generic server-side HTML rewriting
would add charset, compression, cache, range, and compatibility obligations
across arbitrary archives. The first milestone can be completed entirely in
the app's embedded resources.

## Trust and deployment boundaries

The viewer has its own CSP and a same-origin frame policy. Archive responses
apply a sandbox/content CSP with scripts and same-origin access allowed,
and set `Referrer-Policy: no-referrer`. The archive response policy has a
PDF exception for browser rendering. Archived scripts can share the app
origin. Keep the reader on a trusted LAN or behind
access control where appropriate, use trusted archives, and preserve the
existing policies. Keep any future privileged administration interface on
a separately authenticated origin, with its own authorization and request
validation. `--blockexternal` controls viewer links and should be evaluated
as a user-facing navigation setting. [Content handler](../../src/server/internalServer.cpp) ·
[Viewer CSP](../../static/viewer.html) · [External-link issue #1166](https://github.com/kiwix/libkiwix/issues/1166)

For archive management, assess authenticated operations, CSRF protection,
download source and path validation, metadata escaping, safe staged
writes, available-space limits, concurrent updates, and atomic promotion
or rollback. Check whether the existing library-reload mechanism can
publish a new inventory. Defer a new service or database until those
requirements establish a need.
