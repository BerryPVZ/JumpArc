Open index.html or maker.html. Configure the artwork, and choose Play Test.
The test uses a single selected route (or the placed wheel layout).
Space or tap: jump; F: parry; P / Escape: pause; R: restart.
The maker remains unchanged while the test runs in an iframe.
The test HTML loads playtest-engine.js, playtest.css and playtest-assets/.
No full game HTML, other skins, multiplayer, game menus or pack editor are included.
Keep these files and folders together when hosting.

Wheel artwork: one shared texture for all normal wheel instances. The maker starts with one wheel; add further instances if making a custom route.
Coin textures: upload individual gold, red and blue images under Custom coin textures. Restore default returns to the included coin animations.
Jump landing: successful jumps arc upward, descend toward the top rim, and align the configured foot anchor to the contact point. Incorrectly timed jumps can still miss.

Gameplay Studio update:
- Canvas tab: resolution presets, custom 240–4096 px dimensions, scale composition or preserve authored pixel sizes, grid/snap and preview zoom.
- Layers tab: rename, lock, opacity, shared wheel artwork, coin layers and foot contacts.
- HUD tab: live {score}, {combos}, {lives}, {wheel}, {total}, {time} tokens, font/upload, exact pixel size/position/alignment, outline, controls and progress.
- Items tab: coin textures and sizes, rocket, exit and pause artwork.
- Objects tab: enemy (requires a midair double jump), cannon, projectile launcher (direction, speed, interval and texture), spikes, extra life, jump boost. Object artwork can be uploaded.
- Level tab: generate/add wheels, horizontally scrollable and draggable route, exact positions, delete objects, import/export standalone level JSON with placed artwork. The level JSON includes layout and images; editor HUD/audio settings are separate.
- For gameplay objects and placed coins, use Play this level in the Level tab or select Use maker wheel positions in Play test. The original route mode uses the original level layouts.
- Play-test resolution uses the exact selected canvas size. At normal camera zoom, wheel and hero widths are expressed in actual canvas pixels; changing camera zoom magnifies them. The HUD uses the chosen pixel size, placement and font.

Character sprites
In Layers, select a character. Its normal image is the standing pose. Upload separate jump and fall images and choose Preview pose for the canvas and PNG export. Clear either image to reuse the standing pose during that part of a jump.
Play Test uses the first character in the layer list. It switches images as the character rises, descends and lands. Each pose keeps its own aspect ratio at the layer width. Upright air sprites use a bottom-center anchor without the layer tilt. Turn this off to reuse the standing image's anchor and tilt.
Save level includes the pose images and preview setting. Older levels open with just the standing pose.

Export HTML saves one offline playable game with the selected play-test route, artwork, sounds and HUD. Open the saved HTML in a browser to play. Use Import HTML in Gameplay Studio and choose Open project for editing to restore the project. Opening a project replaces the current composition. Save it first if you need both.
To reuse a sprite without replacing the composition, select the destination layer before importing. Choose a target and click an image in the picker. Other HTML files support inline base64 PNG, JPEG, WebP and GIF images only. Linked files and game scripts are not imported.

Coin pickup sounds
Under Items, choose All coins or an individual color. Upload an audio clip, set the pickup volume and press Preview. A color uses its own clip first, then All coins, then the original sound. Restore default clears the selected override. The Play Test tab's Coin sound picker also sets All coins. HTML projects and level JSON preserve the clips and volume.
