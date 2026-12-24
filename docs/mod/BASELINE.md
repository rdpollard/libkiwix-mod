# Build and test baseline

The discovery baseline is
[`9ea17433bb5c77f22671783b55f90b53955846a1`](https://github.com/kiwix/libkiwix/commit/9ea17433bb5c77f22671783b55f90b53955846a1)
on Debian 13 x86-64. libkiwix identifies itself as 15.0.0. The verified
toolchain includes GCC 14.2.0, Meson 1.7.0, Ninja 1.12.1, pkgconf 1.8.1,
and GoogleTest 1.15.0. Meson detected libzim 9.9.1, ICU 76.1, pugixml 1.14,
curl 8.14.1, libmicrohttpd 1.0.1, zlib 1.3.1, and Xapian 1.4.29.
[Requirements](../../meson.build) · [Test targets](../../test/meson.build)

## Clean local build

Run the following in Bash on a Debian 13 development machine or disposable
VM. Run the build as a regular user from the checkout root. The commands
install the source-built libraries into a user-owned staging prefix beside
the checkout. Install the distro packages first with an administrator
account. Current APT revisions depend on your Debian mirrors.

```sh
sudo apt-get update
sudo apt-get install --no-install-recommends \
  build-essential git ca-certificates curl python3 meson ninja-build pkg-config \
  libicu-dev libpugixml-dev libcurl4-openssl-dev libmicrohttpd-dev zlib1g-dev \
  libkainjow-mustache-dev libxapian-dev liblzma-dev libzstd-dev libgtest-dev
```

Debian 13 supplies libzim 9.2.3, while this checkout requires
`>=9.4.0,<10.0.0` with Xapian. The following uses the verified
[libzim 9.9.1 commit](https://github.com/openzim/libzim/commit/6af445d4a8df4c5da5346c63611ae98d67722729).
Use a fresh directory for a clean rerun. The inherited Debian package
metadata still permits libzim 9.0, so use the Meson constraint to select
the dependency. [Debian package metadata](../../debian/control)

```sh
set -eu
kiwix_src="$PWD"
kiwix_build="$(mktemp -d "$(dirname "$kiwix_src")/libkiwix-baseline.XXXXXXXX")"
kiwix_prefix="$kiwix_build/prefix"
zim_sha=6af445d4a8df4c5da5346c63611ae98d67722729
zim_archive="$kiwix_build/libzim.tar.gz"

curl --fail --silent --show-error --location --retry 2 \
  "https://codeload.github.com/openzim/libzim/tar.gz/$zim_sha" -o "$zim_archive"
printf '%s  %s\n' \
  c60aed944073d7f2721afc9968bdc253d17f9e437e83f491c6f4eb8349f5590d \
  "$zim_archive" | sha256sum --check
tar -xzf "$zim_archive" -C "$kiwix_build"

export PKG_CONFIG_PATH="$kiwix_prefix/lib/pkgconfig${PKG_CONFIG_PATH:+:$PKG_CONFIG_PATH}"
export LD_LIBRARY_PATH="$kiwix_prefix/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"

meson setup --wrap-mode=nodownload --buildtype=release \
  --prefix="$kiwix_prefix" --libdir=lib \
  -Dtests=false -Dexamples=false -Dwith_xapian=true \
  "$kiwix_build/build-zim" "$kiwix_build/libzim-$zim_sha"
meson compile -C "$kiwix_build/build-zim" -j 3
meson install -C "$kiwix_build/build-zim" --no-rebuild
pkg-config --modversion libzim

meson setup --wrap-mode=nodownload --default-library=shared \
  --buildtype=debugoptimized --prefix="$kiwix_prefix" --libdir=lib \
  -Dcpp_args=-Wno-error=deprecated-declarations \
  "$kiwix_build/build-kiwix" "$kiwix_src"
meson compile -C "$kiwix_build/build-kiwix" -j 3
meson test -C "$kiwix_build/build-kiwix" --no-rebuild --num-processes 1 --print-errorlogs
```

The installed Mustache header is found in the distribution's
`/usr/include/kainjow` fallback. The compiler flag allows GoogleTest's
deprecated `INSTANTIATE_TEST_CASE_P` in `test/library_server.cpp` while
retaining warnings-as-errors for other diagnostics. Meson 1.7 also warns
about upstream uses of `ExternalProgram.path()`. The build uses the distro
GoogleTest package with wrap downloads disabled. If GoogleTest cannot be
found, Meson can build the library while registering no test targets.
Confirm 24 test entries in a native Linux build with
`meson test -C "$kiwix_build/build-kiwix" --list`.
[GoogleTest use](../../test/library_server.cpp) ·
[Meson scripts](../../scripts/meson.build)

## Tests and CI

The clean Cloud rebuild passed all 24 Meson targets, with zero failures,
skips, or timeouts. The Cloud-specific wrapper described below supplied
isolated sockets for two suites. The remaining tests used host sockets,
including the negative bind subtest. A separate clean Docker build also
passed all 24 targets, with no failures, skips, or timeouts. It used
kernel sockets in an isolated network namespace for the entire suite.

The 24 Linux Meson targets cover utility functions, XML and OPDS, i18n,
archive metadata and management, spell correction, search, response
generation, and live HTTP behavior. The live HTTP suites exercise the
fixture library, old and current content paths, resource caching,
redirects, and byte ranges including large sparse items. Meson excludes
three live HTTP suites from Windows builds and skips test target generation
for cross builds. This is an HTTP and C++ baseline. Visual rendering,
contrast, and keyboard usability need browser-level checks in the
appearance milestone.

`server` and `library_server` share port 8001. Serial execution avoids
overlap on a normal development machine. Give the suite an isolated
network namespace when 8001 is reserved by the host. The managed Cloud
executor already uses 8001. Its prepared setup runs those suites with
a separate `libsocket_wrapper` directory per suite, and runs
`ServerNegativeTest.UnusablePort` directly on the host so port 8910
is tested using the kernel's bind behavior. That subtest fails if it is
run through the socket emulator.

```sh
source /workspace/.libkiwix-dev/activate.sh
meson test -C /workspace/scratch/libkiwix-baseline --no-rebuild \
  --wrapper=/workspace/.libkiwix-dev/bin/kiwix-test-sockets --print-errorlogs
```

The upstream [CI](../../.github/workflows/ci.yml) builds Linux static and
dynamic variants, Windows, macOS, Android, and iOS. Native jobs run tests
where configured. Linux static publishes coverage. The
[package workflow](../../.github/workflows/package.yml) builds Ubuntu
packages and has upstream publishing steps. The
[CMS-language workflow](../../.github/workflows/check_languages.yml) is a
networked metadata check, separate from the native tests. Review
[CMS issue #1206](https://github.com/kiwix/libkiwix/issues/1206) for context.

## Build a compatible standalone server

Install `libdocopt-dev` from Debian in addition to the build dependencies.
Continue with the same shell and staging prefix from the previous recipe.

```sh
meson install -C "$kiwix_build/build-kiwix" --no-rebuild

tools_sha=bfacc5f17706852626fc87e16159ea39c13cccc8
git init "$kiwix_build/kiwix-tools"
git -C "$kiwix_build/kiwix-tools" fetch --depth 1 \
  https://github.com/kiwix/kiwix-tools.git "$tools_sha"
git -C "$kiwix_build/kiwix-tools" checkout --detach FETCH_HEAD

pkg-config --modversion libkiwix libzim
meson setup --wrap-mode=nodownload --buildtype=release \
  --prefix="$kiwix_prefix" --libdir=lib \
  "$kiwix_build/build-tools" "$kiwix_build/kiwix-tools"
meson compile -C "$kiwix_build/build-tools" -j 3
meson install -C "$kiwix_build/build-tools" --no-rebuild
"$kiwix_prefix/bin/kiwix-serve" --version
```

Use the checked-in `test/data/zimfile.zim` fixture for an integration check.
In an ordinary development environment, serve it on loopback and a free
port. The exact browser route for content can be found via
`/catalog/v3/entries`.

```sh
"$kiwix_prefix/bin/kiwix-serve" --address=127.0.0.1 --port=8090 \
  "$kiwix_src/test/data/zimfile.zim"
```

## Docker assessment

A local amd64 prototype ran kiwix-tools 4.0.0 linked against this libkiwix
15.0.0 build and libzim 9.9.1. Its Debian 13 slim base was pinned to
`sha256:faa19aad47c2bab02ff384beff2e98af8a452d6a089015a639b502e123d48979`.
The runtime measured 140.6 MB uncompressed after stripping debug
symbols. `ldd` resolved all dependencies from the image. The smoke test
ran as UID 65532 with no container network, a read-only root filesystem,
and a read-only test ZIM mount. Loopback HTTP checks under `/fixture`
passed for the library, cache-keyed CSS, no-JS view, viewer and settings,
OPDS, search, and direct archive access. A byte-range request for an image
returned 206 with the expected `Content-Range`. The server stopped cleanly and the
test fixture checksum was unchanged.

The Cloud Docker daemon's VFS storage exhausted the available disk during
the first combined build. Exporting the compiled files, reclaiming the
build's own cache entries, and assembling the runtime separately completed
the same packaging check. This result covers Linux amd64 and the HTTP
surface. Browser rendering, CasaOS import, and target-host resource
measurements are pending.

Build from the three source revisions above in the first stage. For the
initial Linux amd64 image, use a matching Debian slim runtime and copy
`kiwix-serve`, `libkiwix.so.15` and `libzim.so.9` with their real versioned
files. Install the required Debian runtime libraries in that stage, including
Docopt, ICU, pugixml, curl, libmicrohttpd, zlib, Xapian, xz and zstd
libraries. Verify every dynamic dependency with `ldd` in the runtime stage.
Use an exec-form entrypoint, non-root UID, port 8080 inside the container,
and an explicit read-only `/data` mount. Mount or pass a library file or
explicit ZIM filenames the process can read. Ship OCI source labels and
license/source references with the release.

The upstream Dockerfile downloads a precompiled tools release. Its dedicated
server image runs as an unprivileged user and wraps the binary with a start
script that can optionally download a ZIM at startup. A fork image needs a
build linked against the fork, with a matching runtime ABI. Copying a
Debian-built library into that Alpine image would mix libc/toolchain
assumptions. A shared-library Debian prototype gives a simple first path.
Upstream-style static builds using kiwix-build are a later size and portability
tradeoff. [Base image recipe](https://github.com/kiwix/kiwix-tools/blob/bfacc5f17706852626fc87e16159ea39c13cccc8/docker/Dockerfile) ·
[Serve image recipe](https://github.com/kiwix/kiwix-tools/blob/bfacc5f17706852626fc87e16159ea39c13cccc8/docker/server/Dockerfile) ·
[Upstream Compose example](https://github.com/kiwix/kiwix-tools/blob/bfacc5f17706852626fc87e16159ea39c13cccc8/docker/server/docker-compose.yml.example)

For Compose and CasaOS, keep the host port and host path configurable,
grant the container UID read/traverse access, and pass an argument list
with `/data` paths. Persist archives externally and allow offline startup.
Validate the deployment on a disposable CasaOS host and record the
selected policy for upgrade, health checks, and rollback. If distributing
through an IceWhale app catalog, validate its `x-casaos` metadata and
web UI port against the target version. The Serve runtime itself uses
ordinary Compose service fields.
[IceWhale Compose example](https://github.com/IceWhaleTech/CasaOS-AppStore/blob/main/Apps/Nextcloud/docker-compose.yml)

## Relevant upstream reports

- [kiwix-tools #421](https://github.com/kiwix/kiwix-tools/issues/421) requests
  dark mode in the Serve UI. [mwoffliner #2564](https://github.com/openzim/mwoffliner/issues/2564)
  tracks older MediaWiki skins without native dark mode.
- [libkiwix #1410](https://github.com/kiwix/libkiwix/issues/1410) tracks PDFs
  inside nested frames in Chromium. [libkiwix #1166](https://github.com/kiwix/libkiwix/issues/1166)
  tracks an external link target behavior.
- [kiwix-tools #824](https://github.com/kiwix/kiwix-tools/issues/824) reports
  confusion about the container's port. [kiwix-tools #852](https://github.com/kiwix/kiwix-tools/issues/852)
  requests a runtime base refresh.

Issue status was checked on December 24, 2026 UTC. These reports are
inputs for deployment and regression checks, separate from the observed
local test results.
