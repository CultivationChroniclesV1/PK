# Progress Knight

A static, build-free version of Progress Knight using HTML, CSS, and vanilla JavaScript.

## Run locally

Serve this directory with any static web server, then open its address in a browser. For example:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000`. IndexedDB requires a browser origin, so serving the directory is recommended over opening `index.html` directly.

## Saves

Progress autosaves in the browser's IndexedDB database. Use **Settings → Export JSON save** to download a backup, or **Import JSON save** to load one. Save files are validated before replacing the current save. Reset removes the game save from IndexedDB.

## Source

The game is based on the [2021 vanilla HTML/CSS/JavaScript snapshot](https://github.com/ihtasham42/progress-knight/tree/f6dd0c3c444d838f80325bbdca918160b99e89e5) of Progress Knight. The source is released under the Unlicense; see [LICENSE](LICENSE).
