ARG DEBIAN_BASE=debian:13-slim@sha256:faa19aad47c2bab02ff384beff2e98af8a452d6a089015a639b502e123d48979

FROM ${DEBIAN_BASE} AS build
RUN --mount=type=bind,source=docker/apt-install.sh,target=/run/apt-install.sh \
    --mount=type=secret,id=build_ca,mode=0444 \
    sh /run/apt-install.sh build-essential ca-certificates curl meson ninja-build pkg-config python3 \
      libicu-dev libpugixml-dev libcurl4-openssl-dev libmicrohttpd-dev zlib1g-dev \
      libkainjow-mustache-dev libxapian-dev liblzma-dev libzstd-dev libgtest-dev libdocopt-dev

WORKDIR /work
RUN --mount=type=secret,id=build_ca,mode=0444 \
    set -eu; \
    if [ -r /run/secrets/build_ca ]; then export CURL_CA_BUNDLE=/run/secrets/build_ca; fi; \
    curl -fsSL --retry 2 -o libzim.tar.gz https://codeload.github.com/openzim/libzim/tar.gz/6af445d4a8df4c5da5346c63611ae98d67722729; \
    curl -fsSL --retry 2 -o kiwix-tools.tar.gz https://codeload.github.com/kiwix/kiwix-tools/tar.gz/bfacc5f17706852626fc87e16159ea39c13cccc8; \
    printf '%s  libzim.tar.gz\n%s  kiwix-tools.tar.gz\n' \
      c60aed944073d7f2721afc9968bdc253d17f9e437e83f491c6f4eb8349f5590d \
      e5b15908fc07dccc78068aac76a98ce3da2b025606fa1bf51d7c2d4931ee1b07 | sha256sum -c -

ENV PKG_CONFIG_PATH=/opt/kiwix/lib/pkgconfig
ENV LD_LIBRARY_PATH=/opt/kiwix/lib
ARG BUILD_JOBS=2
RUN --network=none --mount=type=bind,source=.,target=/src \
    set -eu; \
    mkdir libzim kiwix-tools; \
    tar -xzf libzim.tar.gz --strip-components=1 -C libzim; \
    tar -xzf kiwix-tools.tar.gz --strip-components=1 -C kiwix-tools; \
    meson setup --wrap-mode=nodownload --buildtype=release --prefix=/opt/kiwix --libdir=lib \
      -Dstrip=true -Dtests=false -Dexamples=false -Dwith_xapian=true build-zim libzim; \
    meson compile -C build-zim -j "$BUILD_JOBS"; \
    meson install -C build-zim --no-rebuild; \
    meson setup --wrap-mode=nodownload --buildtype=release --prefix=/opt/kiwix --libdir=lib \
      -Dstrip=true -Dcpp_args=-Wno-error=deprecated-declarations build-kiwix /src; \
    meson compile -C build-kiwix -j "$BUILD_JOBS"; \
    meson test -C build-kiwix --no-rebuild --num-processes 1 --print-errorlogs; \
    meson install -C build-kiwix --no-rebuild; \
    meson setup --wrap-mode=nodownload --buildtype=release --prefix=/opt/kiwix --libdir=lib \
      -Dstrip=true build-tools kiwix-tools; \
    meson compile -C build-tools -j "$BUILD_JOBS"; \
    meson install -C build-tools --no-rebuild; \
    mkdir -p /runtime/usr/local/bin /runtime/opt/kiwix/lib /runtime/usr/share/licenses/kiwix; \
    cp /opt/kiwix/bin/kiwix-serve /runtime/usr/local/bin/; \
    cp -a /opt/kiwix/lib/libkiwix.so.15* /opt/kiwix/lib/libzim.so.9* /runtime/opt/kiwix/lib/; \
    cp /src/COPYING /runtime/usr/share/licenses/kiwix/libkiwix.txt; \
    cp kiwix-tools/COPYING /runtime/usr/share/licenses/kiwix/kiwix-tools.txt; \
    cp libzim/COPYING /runtime/usr/share/licenses/kiwix/libzim.txt; \
    rm -rf build-zim build-kiwix build-tools libzim kiwix-tools /opt/kiwix

FROM ${DEBIAN_BASE} AS runtime
RUN --mount=type=bind,source=docker/apt-install.sh,target=/run/apt-install.sh \
    --mount=type=secret,id=build_ca,mode=0444 \
    sh /run/apt-install.sh ca-certificates libicu76 libpugixml1v5 libcurl4t64 libmicrohttpd12t64 \
      zlib1g libxapian30 liblzma5 libzstd1 libdocopt0 && mkdir /data
COPY --from=build /runtime/ /
ARG SOURCE_REVISION=unknown
LABEL org.opencontainers.image.source="https://github.com/rdpollard/libkiwix-mod" \
      org.opencontainers.image.revision="${SOURCE_REVISION}" \
      org.opencontainers.image.licenses="GPL-3.0-or-later"
ENV LD_LIBRARY_PATH=/opt/kiwix/lib
WORKDIR /data
USER 65532:65532
EXPOSE 8080
ENTRYPOINT ["/usr/local/bin/kiwix-serve"]
CMD ["--port=8080", "/data"]
