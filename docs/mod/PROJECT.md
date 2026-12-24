# libkiwix-mod

libkiwix-mod is a fork of Kiwix libkiwix for a self-hosted, browser-based offline
knowledge library. The target operators are households, homelabs, schools,
and other small installations. The initial deployment target is low-resource
x86-64 Linux. [Fork](https://github.com/rdpollard/libkiwix-mod) ·
[Upstream](https://github.com/kiwix/libkiwix)

## Scope

- Improve the responsive library and viewer using local assets and accessible
  controls. Preserve existing archive, search, and navigation behavior.
- Support Light, Dark, and System appearance in the web interface. Evaluate
  archived pages by content type and producer before promising wider coverage.
- Make a self-contained Docker deployment practical, with existing ZIMs
  mounted separately so an image upgrade or rollback leaves the library data
  available. Validate a Compose definition on CasaOS as a separate step.
- Evaluate easier discovery, reading typography, bookmarks, favorites, and
  history after the first UI slice. Evaluate archive administration only after
  the storage, trust, and update models are defined.

## Constraints and non-goals

Standard ZIM files, existing links and OPDS clients, reverse-proxy path
prefixes, and the no-JavaScript library remain compatibility requirements.
Search, indexing, and archive serving stay with Kiwix and libzim. The core
reading experience must run offline with no mandatory cloud service,
telemetry, CDN, database, or additional service. The build and image release
may fetch pinned dependencies. Archive acquisition is an explicit online
operation when introduced.

The discovery phase delivers engineering documentation and baseline evidence.
Its scope excludes feature development and production changes. The first
feature milestone covers application appearance. A full UI replacement,
universal recoloring of archived pages, archive management, and a public
multi-user administration service are outside that milestone.

Success means a user can browse and read a compatible local library with
keyboard, touch, or mouse, and an operator can reproduce and roll back a
deployment without migrating archives. Track compatibility, accessibility,
image size, startup time, and memory against the inherited baseline when
those changes are proposed.

[Architecture](ARCHITECTURE.md) · [Baseline](BASELINE.md) ·
[Roadmap](ROADMAP.md) · [Upstream and releases](UPSTREAM.md)
