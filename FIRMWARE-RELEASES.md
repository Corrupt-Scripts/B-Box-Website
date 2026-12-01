# Firmware updates folder

Boulder Box units and the B-Box Link apps read `https://b-boxuk.co.uk/firmware/latest.json`. That address is built into them, so it must never change.

## What is in the repo

- `firmware/` is the public folder (published at `/firmware/`). It holds the release files.
- `_headers` sets the rules for that folder: CORS open, and `latest.json` never cached.
- `firmware.html` + `js/firmware.js` is a page that reads `latest.json` and shows the version, notes and a "Download for USB" button. It never needs editing for a new release.

## One-off setup in Cloudflare

The build command only copies the folders it is told to, so add `_headers` and `firmware` to it.
In Cloudflare, open the project, then Settings, then Build, and set the build command to:

    mkdir -p out && cp *.html _headers out/ && cp -r css js assets calculator firmware out/

Output directory stays `out`.

## Publishing a release

Each release puts three files in `firmware/`:

| File | What it is |
|---|---|
| `OTA-boulderbox-stage<version>.bin` | the update file boxes download |
| `USB-boulderbox-stage<version>-factory.bin` | the full USB image, manual downloads only |
| `latest.json` | says which version is newest (written by the release tool, never by hand) |

1. Put the two `.bin` files and the new `latest.json` in `firmware/`.
2. Commit and push them together. Cloudflare publishes the whole folder in one go, so a box can never see a version whose file is missing.
3. Keep the old `.bin` files. Do not delete them.

Each `.bin` must stay under 25 MiB (a Cloudflare limit per file).

## Checking it after a release

    curl -I https://b-boxuk.co.uk/firmware/latest.json

Expect `200`, `content-type: application/json`, `cache-control: no-cache` and `access-control-allow-origin: *`. A file that does not exist must give a real `404`.
