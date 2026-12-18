# Cultivation Chronicles

A build-free cultivation idle game made with HTML, CSS, and vanilla JavaScript. It keeps the original age, progression, economy, skill, and rebirth mechanics while presenting them through sect paths, Dao arts, spirit stones, qi, and cultivation realms.

## Run locally

Serve this directory with any static web server:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000`. IndexedDB requires a browser origin, so serve the directory rather than opening `index.html` directly.

On phones, the interface fits a landscape play area and rotates the game view while the device is held in portrait. The Settings screen also has a fullscreen/fit control; fullscreen orientation locking depends on browser support.

## Save states

Autosaves are stored only in this browser's `cultivation-chronicles` IndexedDB database. The spirit archive in Settings generates and imports a Base64-encoded JSON save code using the `cultivation-chronicles-save` format, version 1. Copy the code to back up or transfer a save. The importer also accepts the original Progress Knight Base64 JSON save shape. Existing IndexedDB saves from the earlier static build are migrated when possible.

Other games can interoperate by encoding a compatible versioned envelope: `{ "format": "cultivation-chronicles-save", "version": 1, "data": <save state> }`. Save data is validated before replacing the current IndexedDB state.

## Source

The original progression systems are based on the [2021 vanilla HTML/CSS/JavaScript snapshot](https://github.com/ihtasham42/progress-knight/tree/f6dd0c3c444d838f80325bbdca918160b99e89e5) of Progress Knight. The source is released under the Unlicense; see [LICENSE](LICENSE).
