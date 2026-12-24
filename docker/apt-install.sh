#!/bin/sh
set -eu

if [ -r /run/secrets/build_ca ]; then
    export CURL_CA_BUNDLE=/run/secrets/build_ca
    sed -i 's|http://deb.debian.org|https://deb.debian.org|g' /etc/apt/sources.list.d/debian.sources
    printf 'Acquire::https::CaInfo "/run/secrets/build_ca";\n' > /etc/apt/apt.conf.d/99-build-ca
fi
apt-get update
apt-get install -y --no-install-recommends "$@"
rm -f /etc/apt/apt.conf.d/99-build-ca
rm -rf /var/lib/apt/lists/*
