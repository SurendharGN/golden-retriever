# Golden Retriever

An unnamed adult golden retriever for macOS and iPad. [Open the installation page](https://surendhargn.github.io/golden-retriever/).

The golden walks, sniffs, watches, bows, retrieves a ball, offers a paw and rests after inactivity. Tap the dog to pet, tap the meadow to call, or use the controls. The last place you petted the dog is remembered. On Mac use the menu bar dog and click the desktop dog to pet.

The meadow title accepts an optional name. This and the resting spot use device-local storage. No account, shared network, analytics or cloud memory is required. GitHub hosts the app and receives normal web requests.

## Development

Use Node.js and run `npm test`. To run the desktop host, use `npm install` then `npm start`. The host uses the published meadow with a transparent background and the bundled web folder as an offline fallback. Serve web/ locally with any static server for artwork development.

Push tested web changes to main. GitHub Pages serves the repository root. Clients compare the meadow HTML, behavior and sprite scripts every three minutes and on focus. Network and CDN caching can delay updates. The Mac launcher and native host need a new download for native changes. To package a release, run `git archive --format=zip --prefix=Golden-Retriever/ -o Golden-Retriever-Mac.zip HEAD Start.command mac web package.json LICENSE` and attach the archive to a GitHub release.

The Mac kit downloads the matching Electron runtime, verifies its checksum and builds an ad-hoc signed app locally. It is not Apple notarized. iPad runs the standalone meadow within its own window.

