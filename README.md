# Mozart Wurfelspiel

A static browser app inspired by Mozart's *Musikalisches Wurfelspiel*.

The app assembles a new 24-measure minuet from local phrase recordings, lets you preview individual phrase cells, and includes playback for the original source minuetti. The interface supports both English and Chinese.

## Features

- Generates a 12-phrase minuet from local audio fragments
- Supports optional seeded generation for repeatable results
- Lets you enable or mute source minuetti `A` through `L`
- Plays complete source minuetti as full recordings
- Provides a phrase grid for direct phrase preview
- Highlights the active phrase during generated playback
- Runs entirely in the browser with no build step

## Run Locally

### Requirements

- `python3`

### Start a local server

```bash
python3 -m http.server 4173
```

Then open [http://localhost:4173](http://localhost:4173) in your browser.

Serving over HTTP is recommended because browser audio loading is not reliable when opening `index.html` directly via `file://`.

## How It Works

- `Roll New Minuet` creates a 12-fragment sequence.
- Each fragment represents one two-bar phrase slot.
- For each slot, the app chooses one enabled source minuet letter and loads the matching local audio clip.
- Entering a seed makes generation repeatable as long as the enabled source set stays the same.
- `Play Minuet` plays the generated sequence in order using the Web Audio API.
- The phrase grid and score panel update to show the phrase currently playing.

## Project Structure

```text
.
├── index.html          # App shell
├── styles.css          # Visual design and responsive layout
├── app.js              # UI, i18n, seeded randomisation, and audio playback
├── assets/
│   └── audio/
│       ├── randomiser/ # Generated-playback phrase fragments
│       ├── cells/      # Individual phrase preview clips
│       └── full/       # Full original minuetti recordings
└── data/
    ├── notes.json
    ├── notes.cjs
    ├── tables.json
    └── tables.cjs
```

## Implementation Notes

- The app is built with plain HTML, CSS, and JavaScript.
- Audio playback uses `AudioContext` plus decoded-buffer caching for smoother repeat playback.
- The current generator selects phrase fragments by source letter and slot.
- Historical reference data still exists in `data/`, but the active UI logic does not currently build the minuet directly from those tables.

## License

No license file is currently included in this repository.
