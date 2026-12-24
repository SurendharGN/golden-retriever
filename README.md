# Golden Hour

[Mac ZIP](https://github.com/SurendharGN/golden-retriever/releases/latest/download/Golden-Hour-Mac.zip) · [iPad setup card](https://github.com/SurendharGN/golden-retriever/releases/latest/download/Golden-Hour-iPad.zip) · [Open on iPad](https://surendhargn.github.io/golden-retriever/web/)

On Mac, unzip the universal app and move it into Applications. The build uses an ad-hoc signature and has no Apple notarization. On iPad open the app in Safari, choose Share → Add to Home Screen, enable Open as Web App and tap Add. It runs in its own window.

Pet the retriever, watch her chase leaves or start a game of fetch. On desktop you can pick her up and throw her. On iPad tap the meadow to call her. Her name and favorite spot are local to each device.

## Publishing

Run `node test.cjs` and test the preview before release. Push approved changes under web/ to main. Pages serves the repository root and forwards the root URL straight to the app. The clients compare the HTML, scripts and manifest on focus, on reconnection and every three minutes while running. Updates need an internet connection and may be delayed by caches. The Mac app bundles a fallback copy. The iPad app caches the meadow after its first online visit.

For native changes, run the Golden Hour workflow on main. It builds and publishes both ZIPs. New native functionality requires installing the new Mac build. No private signing credentials are included.

