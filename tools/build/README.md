# Models for tools.html

`shapes.mjs` holds the shape helpers. `models/*.mjs` holds the models, one file per family. `build.mjs` tests them and writes `../models/<id>.json`. `look.sh` makes pictures.
Run `npm install` in `joinery/build` once (or in the folder that holds `solid.mjs`), then:

    node build.mjs planes          test and write the models of one file, or give ids
    node build.mjs --draft ID      write it even when a test fails, to look at it
    ./look.sh out.png ID ID        one row of pictures for each: at rest, from the other side, half way, at the end
    node build.mjs                 everything, and report.json
    node data.mjs                  check the text and write ../data.json

A model is `M['id'] = () => ({ view, slide, pieces, steps })`; the id is the id of the entry in `data/*.json`.

* Units are millimetres at real size. y is up, x is the length of the tool. The table is under the lowest point.
* `view`: [turn, height] of the eye in radians. 0 looks along -z, so a negative turn shows the left end nearer.
* `pieces`: `{ name: P(solid, material, grain) }`. Woods: soft beech ash box walnut mahogany rosewood ebony oak whiteoak green (fresh wood) bark. The rest are in `STUFF` in viewer.js: steel bright dark iron black brass copper alu paint pale blue red plastic rubber clear leather cord cloth paper stone water slate grit bone ink glue. Grain is x, y or z and matters for wood only. `many: true` on a piece lets it be several separate solids (bristles, teeth on a belt).
* `slide`: the short label of the slider, such as "take apart" or "raise the blade". Leave it and `steps` out when nothing moves.
* `steps` run one after the other. Each is `[pieces, [dx,dy,dz]]`, or `{ move: [[pieces, d], ...], turn: [[pieces, point, axis, degrees], ...], path: [[pieces, point, axis, t => ({ deg, d: [dx,dy,dz] })], ...], share }`. Pieces are named in one string with spaces. Everything in one step happens together: first the turns, then the paths, then the moves, in the order listed. Points and axes are fixed in the room. `share` is how much of the slider the step takes (1 if left out).
* `loose`: names of pieces that may lie free at rest, such as a piece of wood beside the tool.

The tests: every piece is one closed solid; at rest no two pieces overlap and every piece touches the rest; nothing collides at any sampled point of the movement.
