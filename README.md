# Cultivation Chronicles

A build-free cultivation idle game made with HTML, CSS, and vanilla JavaScript. It keeps the original age, progression, economy, skill, and rebirth mechanics while presenting them through sect paths, Dao arts, spirit stones, qi, and cultivation realms.

## Run locally

Serve this directory with any static web server:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000`. IndexedDB requires a browser origin, so serve the directory rather than opening `index.html` directly.

The responsive interface supports portrait and landscape mobile screens, with an optional fullscreen landscape mode on phones. Hunt creatures and market treasures use the locally bundled Font Awesome Free 7.3.1 solid webfont; its license is included in `assets/fontawesome/LICENSE.txt`.

## Cultivation and combat

Dao arts and meditation generate qi for the current stage. Qi/day is based on Meditation level and the selected skill's level and Qi bonus. Each realm has 12 stages; each stage gained adds two lifespan years. Breakthrough attempts happen automatically at stage 12 and succeed 65% of the time. Success grants seven additional lifespan years; a failed tribulation drops three stages (minimum stage 1) and shortens the lifespan limit by three years. Realm-gated path progress appears in the Foundational Dao, Body & Sword Arts, and Qi & Longevity tables. Story Log records major events and breakthroughs, while Battle Log records hunt victories, defeats, spirit-stone rewards, and item drops.

The Misc tab appears when hunting unlocks at age 18 and the first beast's realm, stage, and strength requirements are met; unlocking it displays a notification. It groups hunting and optional automation, with each control shown at its own unlock. Selecting a beast starts an automatic hunt cycle; each battle takes longer for stronger enemies, and combat health persists between fights. Defeat stops the hunt until recovery. Item drops are individually below 2.5%, and duplicate loot can be sold automatically. Inventory also supports manual item sales. Realm-gated cultivation Paths replace the old purchased path upgrades and grant a qi bonus while selected.

The Spirit Market has separate equipment and rotating Items panes. Items are offered once per refresh cycle, refresh hourly, and use Common-to-Mythical tiers with higher prices for stronger treasures. Item descriptions and effects open in a details panel on mobile. The Story and Battle Logs appear side by side on desktop and switch between views on mobile. On phones, the game follows the device orientation without forcing a rotated screen; the fullscreen control requests landscape orientation when the browser supports it. Task tables support both vertical and horizontal scrolling.

The status-panel Insight value is the combined level of Meditation and Concentration; it is informational and does not grant a separate bonus. Meditation contributes to Qi/day and the practice multiplier, while Concentration boosts skill practice. The practice multiplier increases job and skill XP, not Qi directly; selected Qi paths separately increase Qi/day. Job rows show spirit-stone income and XP gained per day as distinct values, while skill rows show their effect and XP gained.

## Save states

Autosaves are stored only in this browser's `cultivation-chronicles` IndexedDB database. The spirit archive in Settings generates and imports a Base64-encoded JSON save code using the `cultivation-chronicles-save` format, version 1. Copy the code to back up or transfer a save. The importer also accepts the original Progress Knight Base64 JSON save shape. Existing IndexedDB saves from earlier game versions are migrated when possible.

Other games can interoperate by encoding a compatible versioned envelope: `{ "format": "cultivation-chronicles-save", "version": 1, "data": <save state> }`. Save data is validated before replacing the current IndexedDB state.

## Source

The original progression systems are based on the [2021 vanilla HTML/CSS/JavaScript snapshot](https://github.com/ihtasham42/progress-knight/tree/f6dd0c3c444d838f80325bbdca918160b99e89e5) of Progress Knight. The source is released under the Unlicense; see [LICENSE](LICENSE).
