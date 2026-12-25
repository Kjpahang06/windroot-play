# Windroot, playable in the browser

The web build of [Windroot](https://windroot-web.vercel.app), a pixel art action roguelite about the wind, by Klynt James, Pzytrix Studio.

- `index.html` and `page/`: the page around the game (start, loading, errors)
- `Build/` and `StreamingAssets/`: the build from Unity, compressed with Brotli
- `vercel.json`: how the files are served (the `.br` files need their `Content-Encoding`) and the security headers

To put up a new build, replace `Build/` and `StreamingAssets/`, and write the new file names into `page/build.js`.

All art, music, sound and text belong to Pzytrix Studio. They are here to be played, not to be reused.
