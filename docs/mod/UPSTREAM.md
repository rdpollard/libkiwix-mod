# Upstream synchronization and releases

At discovery, the fork's `main` and upstream `main` both resolve to
`9ea17433bb5c77f22671783b55f90b53955846a1`. The source identifies itself as
libkiwix 15.0.0. The compatible kiwix-tools revision verified independently
is `bfacc5f17706852626fc87e16159ea39c13cccc8`, which declares kiwix-tools 4.0.0.
Use immutable commits when pairing these projects. The shared-library major
and the tools build constraint matter more than matching tag numbers.
[Fork](https://github.com/rdpollard/libkiwix-mod) ·
[Upstream](https://github.com/kiwix/libkiwix) ·
[Tools constraints](https://github.com/kiwix/kiwix-tools/blob/bfacc5f17706852626fc87e16159ea39c13cccc8/meson.build)

## Synchronization

Use `origin` for the fork and `upstream` for Kiwix libkiwix. Keep the fork's
`main` reviewable. Periodically review upstream releases and security
fixes, and bring upstream changes into a dedicated synchronization PR. An
upstream merge preserves commit ancestry and reuses Git's merge base on
future updates. Record the incoming upstream SHA and any intentional fork
differences in the PR. Preserve merge ancestry when integrating a sync PR.
Avoid rebasing shared branches or combining routine syncs with features.

Review upstream changes to templates, resource manifests, tests, private
server code, dependency constraints, and workflows. Resolve conflicts first,
then run the native suite and verify a paired tools build and image smoke
test. Submit fixes of general interest upstream as small, independent
patches. Keep fork branding, packaging, and product policy local.

The inherited [CI](../../.github/workflows/ci.yml) obtains upstream
dependency archives through a moving `kiwix-build` action. The inherited
[package workflow](../../.github/workflows/package.yml) targets Kiwix's
Launchpad PPAs on `main` or release events when credentials are available.
Give the fork-owned image workflow its own credentials and destinations.
Before the first fork merge or GitHub Release, verify the inherited
publishing workflow cannot publish to upstream destinations. Keep build
and PR verification available without publishing credentials.

## Distribution and rollbacks

Start with one Linux amd64 image. Track a release manifest with the exact
libkiwix, kiwix-tools, libzim, and packaging commits, the base-image digest,
and the resolved dependencies. Publish a fork-specific version and the final
image digest, with an SBOM, source reference, and documented build and smoke
test results. Keep upstream ABI/version metadata intact while the fork is
source- and ABI-compatible. Use separate tag and image names for fork
releases so they cannot be confused with upstream artifacts.

Pin critical release inputs. Track updates to the runtime base and bundled
libraries even when the UI is unchanged. Rebuild and publish a new image tag
and digest when security updates require it. Keep a prior tested digest
available. Reader deployments should mount archives separately, preferably
read-only, so dropping back to that digest requires no data migration.
The upstream Docker build is manually dispatched and already has a report
requesting a base-image refresh. [Docker workflow](https://github.com/kiwix/kiwix-tools/blob/bfacc5f17706852626fc87e16159ea39c13cccc8/.github/workflows/docker.yml) ·
[kiwix-tools #852](https://github.com/kiwix/kiwix-tools/issues/852)

## Licensing and attribution

libkiwix and kiwix-tools declare GPL-3.0-or-later. libzim declares
GPL-2.0-or-later. Preserve notices, upstream author history, and license
texts. Inventory the redistributable libraries, fonts, icons, and
JavaScript assets actually shipped and carry their notices. Mark modified
works with appropriate notices and dates. When shipping an image or
binary, provide the applicable GPL Corresponding Source through a
compliant distribution method, including the exact modified sources,
relevant interface definitions and build/install scripts, and the
corresponding source or notices for bundled components as required.
Publish the source adjacent to each release, tied to its digest, and keep
it available through the applicable distribution period. ZIM content has
its own licensing and should be mounted separately.
[libkiwix COPYING](../../COPYING) ·
[kiwix-tools license](https://github.com/kiwix/kiwix-tools/blob/bfacc5f17706852626fc87e16159ea39c13cccc8/README.md#license) ·
[libzim license](https://github.com/openzim/libzim/blob/6af445d4a8df4c5da5346c63611ae98d67722729/README.md#license) ·
[GPLv3 sections 5 and 6](https://www.gnu.org/licenses/gpl-3.0.html)
