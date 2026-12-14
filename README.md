# ITEMS FOR S(C)ALE

A grid of everyday objects. Click one and the grid resizes every object to its real
physical size, so a postage stamp stays a thumbnail while a door runs several
screens wide.

Built with Svelte 5, Vite and TypeScript under `strict`.

## Commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | Serves the app with hot reloading. |
| `pnpm build` | Writes a static site to `dist/`. |
| `pnpm check` | Type-checks the TypeScript and the Svelte components. |
| `pnpm test` | Runs the layout and geometry tests. |

## Scale

Each entry in `src/lib/articles.ts` carries an image URL and a `trueTenthScale`:
the factor its image's intrinsic size is multiplied by to reach one tenth of the
object's real size. Ten times that factor therefore draws the object life size.

The number belongs to the image file rather than to the object. Photograph the
same chair at twice the resolution and the number halves, which is why it is
stored per entry instead of being derived from a real-world measurement.

Turning that into pixels relies on CSS fixing one inch at exactly 96 pixels. A
display that is not 96 dpi, or a browser at anything other than 100% zoom, shifts
the result: the objects are true to the size the display reports about itself. On
a typical laptop the error is around ten to twenty percent, so the bank card comes
out close to a real one but not exactly.

The caption reads both real dimensions back out of the loaded image rather than
from stored fields, so a wrong `trueTenthScale` shows up as a wrong measurement
instead of hiding behind a hard-coded label. Only the width is recorded; the
height follows from the image's aspect ratio, which is trustworthy because every
image is cropped tight.

## The transition

Entering true-to-scale mode changes three things at once, all driven from one
`Tween` so they cannot drift apart:

1. Every square grows until one square covers 80% of the viewport's shorter side.
2. The container scrolls so the chosen square lands at the viewport centre.
3. Every image grows from fitting its square to its real physical size, and is
   clipped by its square if it no longer fits.

Two details make that work, and both are load-bearing.

**The grid carries half a viewport of padding at full scale.** With it, the scroll
offset that centres a square is exactly `column * (side + gap)`, and the last
square's centred offset is exactly the container's maximum scroll. Every square is
therefore reachable and exactly centrable, with no clamping and no special case at
the edges.

**Trailing space is added past the last tile while the transition runs.**
Mid-transition the grid has not finished growing, so the scroll range is still
shorter than the offset that centres the focused square, and the browser clamps
the write. Without the trailing space the focused square drifts off centre by
around 70px and snaps back when the grid catches up. Space added *after* the last
tile lengthens the scroll range without moving any tile, because tiles are laid
out from the start edge. `scrollSlack` computes it, and it falls to zero on its
own once the grid has settled.

Native smooth scrolling cannot do this job: it aims at a fixed offset while the
square it is aiming at is still changing size.

## Interaction

- Clicking any object, whether from the grid or once already true to scale,
  rescales the whole grid by the single factor that brings that object's longest
  side to the smaller of its physical length and 90% of its square, and centres on
  it. Every other object moves by the same factor. Physical size is the ceiling, so
  picking never magnifies past life size: picking the traction engine pulls the
  whole grid down until the engine fits, and picking anything that already fits
  returns the grid to physical size. The objects stay in proportion to each other
  at every magnification.
- A picked object is therefore never clipped. That rule holds on the way in as
  well: entering at physical size unconditionally would hand a reader a clipped
  6-metre traction engine before they had asked to zoom into anything.
- Holding command replaces the pointer with a hand drawn at the scale of whatever
  it is over, which says how big that thing is before you click it. Released, the
  browser's own hand comes back.
- No click ever leaves true-to-scale mode. Only the "Back to the grid" button, a
  pinch inwards, and the Escape key do.
- The grid stays a true grid throughout: every square is the same size and exactly
  square at every frame, whatever the images inside them do.

## The cursor

The hand is sized by the one rule the objects follow: `handWidthInMm × the pixels
per millimetre currently in force where it points`. That single line covers both
modes without a special case. True to scale, every object shares one
magnification, so the hand holds one size as it moves and changes only when a pick
rescales the grid. Browsing, each object is fitted to its square on its own terms,
so the hand takes the scale of whatever it is over: it fills the screen above a
10 mm trimmer potentiometer shown at tile size, and shrinks to three pixels above a
traction engine shown at the same tile size.

The drawing is the hand from the public-domain
[`Mouse-cursor-hand-pointer.svg`](https://commons.wikimedia.org/wiki/File:Mouse-cursor-hand-pointer.svg)
on Wikimedia Commons, reduced to the hand, which the original draws beside an
arrow. Its outline steps along whole units, so `shape-rendering: crispEdges` keeps
the stepped silhouette sharp at any size where a scaled bitmap would blur.

Its size is tweened rather than set, so moving between tiles eases instead of
jumping, and the tween runs whether or not command is held, so the hand is already
the right size the instant it appears.

## Naming conventions

Names are meant to be read for their grammar, so that the shape of a name tells
you what kind of thing it is.

| Form | Means | Examples |
| --- | --- | --- |
| Singular noun | A type. | `Article`, `Extent`, `Focus` |
| The same identifier as the type | Its companion object: the neutral value plus total operations on that type. | `Extent.zero`, `Focus.released`, `Article.absent` |
| Noun phrase, often a past participle plus a noun | A pure function or derived value, named for the value it returns. | `browsedCellSide`, `steeredOffset`, `containFactor` |
| Infinitive verb plus the noun it acts on | A function that has an effect. | `engageArticle`, `releaseFocus`, `pickArticle` |
| Plural noun | A collection of that element. | `articles` |

Every type that can be absent has a companion object holding a meaningful neutral
value, so functions over it are total and no call site needs a null check.
`Extent.zero` is an element nobody has measured yet, and `Extent.containFactor`
returns `0` for it rather than dividing by zero, which is what makes an image
render at nothing until it loads instead of at `Infinity`. `Focus.released` keeps
the index of the article it was last engaged on, so the exit animation still knows
which square it is leaving.

`tsconfig.app.json` turns on `noUncheckedIndexedAccess` for the same reason: it
makes `articles[i]` return `Article | undefined`, so a lookup cannot be assumed to
hit.

## Your own photographs

Drop the images in `public/articles/` and give each entry in
`src/lib/articles.ts` a `trueTenthScale` of:

```
realWidthInMillimetres / imageWidthInPixels * 0.37795
```

The constant is `96 / 25.4 / 10`: pixels per millimetre, then a tenth of it.

Nothing else needs to change. The intrinsic size is read from the loaded image, so
photographs at any resolution and any aspect ratio work, and an entry whose image
has not loaded renders as an empty square rather than breaking the grid.

## The shipped images

The sixty-eight objects here are photographs from Wikimedia Commons. Those
under public domain or CC0 carry no attribution requirement; those under CC BY or
CC BY-SA do, and their author is named in `public/articles/CREDITS.md`.

They are meant to spread across epochs, domains and sizes rather than cluster: a
trilobite and a Sumerian figure sit alongside a games console and a cement mixer,
and the range runs from a 22 mm ball bearing to a 9.5 m truck. They are shuffled
rather than graded by size: a grid running smallest to largest gives the scale
away before anything is clicked. An earlier version
drew about sixty percent of its objects from retro computing, which is what the
transparent-background categories on Commons happen to hold most of.

Every one is a photograph. No drawings, no clip art, no flat vector graphics: an
illustration has no true size to be drawn at, only the size someone drew it.

Each is cropped so that its first row, last row, first column and last column all
contain a visible pixel. That step is what makes the scale honest: once the margin
is gone, the image's width *is* the object's width, and no separate record of how
much padding surrounded the object is needed. Any breathing room around an object
belongs to the cell, which owns it through `TILE_INSET` and `GROUND_INSET`.

"Visible" there means an alpha of at least 12 of 255. Cropping at any alpha above
zero is not enough, because a soft drop shadow or an anti-aliased halo holds the
bounding box open with pixels nobody can see. That margin is not harmless: it
shrinks the object against the width assigned to it, and it holds the object off
the shelf line the gallery stands it on. The crop is retaken after downscaling,
since resampling spreads an edge across new pixels that fall below the threshold.

Files are re-encoded as WebP because a 1400px PNG carrying an alpha channel runs to
megabytes, which is not something to commit sixty times over.

Only the width is recorded. The height follows from the cropped image's aspect
ratio, which is trustworthy only because the crop is tight on all four sides.
Recording both would over-determine the scale, since the gallery applies one
uniform factor and could not represent a height that disagreed with width times
aspect.

The implied height is worth reading back as a check on the width. A forklift that
came out 1.10 m wide and 0.60 m tall was the give-away that its width had been
recorded as its track width while the photograph shows it side on, where the
horizontal extent is its length. The same error was in the crossbow.

The sizes are nominal for a representative example of each object, not measurements
of the particular specimen photographed. Where a published specification exists, it
was used: a compact disc is 120 mm, an AM4 processor 40 mm, a basketball 240 mm.
Elsewhere the figure is a reasonable size for the object, so the caption should be
read as "an object of this kind is about this big".
