# CasaOS acceptance test

The UAT image is `libkiwix-mod:0.1.0-uat.3-amd64`. It runs on an x86-64
CasaOS host with Docker and uses port 18181 on the host. The application
runs as UID 65532 and reads ZIM files from a separate read-only mount.
The archive and Compose file work offline once transferred to the host.

## Upgrade an existing UAT instance

Extract the new kit and load its image on the CasaOS host.

```sh
sha256sum --check SHA256SUMS
sudo docker load -i kiwix-mod-0.1.0-uat.3-amd64.tar.gz
```

For a Compose-managed instance, update the existing service's `image`
to `libkiwix-mod:0.1.0-uat.3-amd64` and run
`sudo docker compose -f compose.casaos.yml up -d --pull never` from the
existing Compose directory. The supplied Compose file uses the same
project name, port, and archive path as the first kit. For a
dashboard-managed instance, edit the existing app's image tag and keep
its port and archive mount. Reload the page after restarting the app.

## Start the UAT instance

1. Extract the UAT kit and copy it to the CasaOS host. Run the commands
   below from the extracted kit directory. The included ZIM is a small
   repository fixture for the first run.

   ```sh
   sha256sum --check SHA256SUMS
   uname -m
   sudo docker load -i kiwix-mod-0.1.0-uat.3-amd64.tar.gz
   sudo install -d -m 0755 /DATA/AppData/kiwix-mod-uat/zim
   sudo install -m 0644 fixtures/zimfile.zim /DATA/AppData/kiwix-mod-uat/zim/zimfile.zim
   ```

2. Use Docker Compose v2 on the CasaOS host to start from the local
   image. Open `http://<CasaOS-host>:18181/`. If 18181 is in use, choose a
   free host port and update both `published` and `port_map` in the
   Compose file.

   ```sh
   sudo docker compose -f compose.casaos.yml up -d --pull never
   sudo docker compose -f compose.casaos.yml ps
   ```

   To try managing the app from the dashboard instead, use
   **Install a customized app → Import** and select `compose.casaos.yml`.
   Check the read-only `/data` mount and host port before starting it.
   CasaOS AppManagement can attempt a registry pull during import, even
   with a local image. The Compose command above starts the image
   offline. Use one launch method at a time.
   [CasaOS import workflow](https://github.com/IceWhaleTech/CasaOS/issues/1737) ·
   [AppManagement install path](https://github.com/IceWhaleTech/CasaOS-AppManagement/blob/debfa317f0f996b91b43210e8d57799461388704/service/compose_app.go#L491)

3. To test your own archive, copy a representative ZIM into the UAT
   directory and restart the service. The container UID must be able to
   read the files and traverse the mounted directory. For a startup
   failure, check the service logs for the listen address or ZIM path.

   ```sh
   sudo docker compose -f compose.casaos.yml logs --tail=80
   ```

## Acceptance checks

| Check | Expected result |
| --- | --- |
| Library header | The Kiwix mark and **POLLARD OFFLINE KB** share one row with the theme icon. The unfiltered library shows every archive. |
| First visit and OS appearance | In a fresh profile the sun or moon follows the browser. Open the icon to see **System** selected. Changing the OS or browser preference changes the library colors. |
| Explicit modes and persistence | Select **Dark**, open the fixture from the library, then reload and open another tab. The library and viewer toolbar use Dark. Try Light, then System. Browser back/forward and scroll remain usable. |
| Search | Search for **Ray** in the viewer. Results follow the viewer's current appearance and links open archived pages. The same search opened directly follows System. |
| Archive presentation | Compare the article before and after changing the appearance. The viewer controls change and the article keeps its own styling. Repeat with one of your own ZIMs. |
| Narrow layout and keyboard | Repeat at phone width. Tab to the sun/moon picker, change it with the keyboard or touch, and check that the focused control remains visible. Check that the library header fits and the viewer suggestions are legible in both palettes. |
| No-JS library | Disable JavaScript and open `/nojs`. The library follows System and its basic browse and content links still work. |
| Offline restart | With the image already loaded, restart the container without internet access. Open the library and read a local archive. |

If a check fails, capture the CasaOS version, browser version, page URL,
appearance choice, expected result, and actual result. For startup or
file access failures include the container log. Stop the UAT app from
CasaOS if you imported it there. For a Compose-started app, run
`sudo docker compose -f compose.casaos.yml down`. The UAT directory can
be reused for the next image.

## Rebuild from source

The kit includes the fork source, the pinned libzim and kiwix-tools
source archives, and the runtime Debian package list. To rebuild from
the fork checkout with Docker BuildKit, run the following at the
repository root. The build compiles the pinned libraries and runs the
24 Linux Meson targets before producing the runtime image.

```sh
docker build --platform linux/amd64 -f docker/Dockerfile \
  --build-arg "SOURCE_REVISION=$(git rev-parse HEAD)" \
  -t libkiwix-mod:0.1.0-uat.3-amd64 .
```

When a build proxy requires its own trusted CA, add
`--secret id=build_ca,src=/path/to/ca-bundle.pem` to use that CA only
inside the relevant build steps. The Dockerfile uses signed Debian
repositories and checksums for the two pinned upstream source archives.
[Image recipe](../../docker/Dockerfile) ·
[Appearance design](APPEARANCE.md) ·
[Baseline](BASELINE.md)
