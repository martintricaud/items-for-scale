import { clamp } from 'remeda';
import { CSS_PIXELS_PER_MM, Extent, Offset, lerped } from './geometry';

/**
 * The layout math for the gallery, as pure functions of the viewport, the
 * article count, and a single animation progress value.
 *
 * `progress` 0 is browse mode: tiles are laid out to fill the viewport width.
 * `progress` 1 is true-to-scale mode: one tile fills `FOCUSED_FILL` of the
 * viewport's shorter side, the focused tile sits at the viewport centre, and
 * every image is drawn at the physical size of the object it depicts.
 *
 * Nothing here reads the DOM, so the whole layout is reproducible from its
 * arguments alone.
 */

/** Outer margin of the grid in browse mode, in CSS pixels. */
const GUTTER = 24;

/** Space between tiles, in CSS pixels. Constant across both modes. */
const GAP = 16;

/** Tile side the column count aims for in browse mode, in CSS pixels. */
const PREFERRED_TILE_SIDE = 220;

const MIN_COLUMNS = 2;
const MAX_COLUMNS = 6;

/** Fraction of the viewport's shorter side that one tile occupies when focused. */
const FOCUSED_FILL = 0.8;

/** Fraction of a tile's side left clear around the image in browse mode. */
const TILE_INSET = 0.09;

/** The most of a tile's side the longest side of a picked article may cover. */
const PICKED_FILL = 0.9;

/**
 * The gap kept between an article and the bottom of its square in true-to-scale
 * mode, as a fraction of the square's side.
 *
 * It is half the room `PICKED_FILL` leaves over, so a picked article sits evenly
 * between the bottom gap and the top of its square while every smaller article
 * still stands on the same line.
 */
const GROUND_INSET = (1 - PICKED_FILL) / 2;

/**
 * Which article the gallery is focused on, and whether that focus is engaged.
 *
 * `index` survives disengagement so the exit animation keeps centring on the
 * tile the user is leaving. `Focus.released` is the neutral value and the
 * gallery's initial state.
 */
export type Focus = {
	readonly index: number;
	readonly engaged: boolean;
};

export const Focus = {
	released: { index: 0, engaged: false } satisfies Focus as Focus,

	engagedAt: (index: number): Focus => ({ index, engaged: true }),

	releasedFrom: (focus: Focus): Focus => ({ index: focus.index, engaged: false }),
} as const;

/** Everything the gallery needs to place its tiles at one instant of the animation. */
export type GalleryLayout = {
	readonly columnCount: number;
	readonly cellSide: number;
	readonly gap: number;
	/** Space between the scroll container's edge and the first tile. */
	readonly padding: Offset;
	/** Scroll offset at which the focused tile sits at the viewport's centre. */
	readonly centeredOffset: Offset;
};

export const columnCount = (viewport: Extent, articleCount: number): number =>
	clamp(Math.round((viewport.width - 2 * GUTTER) / PREFERRED_TILE_SIDE), {
		min: MIN_COLUMNS,
		max: Math.max(MIN_COLUMNS, Math.min(MAX_COLUMNS, articleCount)),
	});

/** Tile side in browse mode: columns divide the viewport width, gutters and gaps removed. */
export const browsedCellSide = (viewport: Extent, columns: number): number =>
	Math.max(0, (viewport.width - 2 * GUTTER - (columns - 1) * GAP) / columns);

/**
 * Tile side in true-to-scale mode. Taking the shorter viewport side keeps both
 * paddings in `galleryLayout` positive for every viewport, so every tile in the
 * grid is reachable by scrolling and none is centred outside the scroll range.
 */
export const focusedCellSide = (viewport: Extent): number =>
	FOCUSED_FILL * Extent.shorterSide(viewport);

export const galleryLayout = (
	viewport: Extent,
	articleCount: number,
	focus: Focus,
	progress: number,
): GalleryLayout => {
	const columns = columnCount(viewport, articleCount);
	const focusedSide = focusedCellSide(viewport);
	const browsedSide = browsedCellSide(viewport, columns);
	const cellSide = lerped(browsedSide, focusedSide, progress);

	// Browsing centres the whole block of rows in the viewport; focusing centres
	// one square. Both are the same idea, so the two ends interpolate cleanly.
	const rowCount = Math.ceil(articleCount / columns);
	const browsedRowsSide = rowCount * browsedSide + (rowCount - 1) * GAP;
	const padding = Offset.of(
		lerped(GUTTER, (viewport.width - focusedSide) / 2, progress),
		lerped(
			Math.max(GUTTER, (viewport.height - browsedRowsSide) / 2),
			(viewport.height - focusedSide) / 2,
			progress,
		),
	);
	const column = focus.index % columns;
	const row = Math.floor(focus.index / columns);

	return {
		columnCount: columns,
		cellSide,
		gap: GAP,
		padding,
		centeredOffset: Offset.of(
			padding.x + column * (cellSide + GAP) + cellSide / 2 - viewport.width / 2,
			padding.y + row * (cellSide + GAP) + cellSide / 2 - viewport.height / 2,
		),
	};
};

/**
 * Empty space added past the last tile so the container can actually reach
 * `offset`.
 *
 * Mid-transition the grid has not finished growing, so the scroll range is still
 * shorter than the offset that centres the focused tile, and the browser clamps
 * the write. The tile then drifts away from the centre and snaps back when the
 * grid catches up. Trailing space fixes that: it lengthens the scroll range
 * without moving any tile, because tiles are laid out from the start edge.
 */
export const scrollSlack = (
	viewport: Extent,
	articleCount: number,
	layout: GalleryLayout,
	offset: Offset,
): Offset => {
	const rowCount = Math.ceil(articleCount / layout.columnCount);
	const spanned = (tracks: number): number =>
		tracks * layout.cellSide + Math.max(0, tracks - 1) * layout.gap;

	return Offset.of(
		Math.max(0, offset.x + viewport.width - 2 * layout.padding.x - spanned(layout.columnCount)),
		Math.max(0, offset.y + viewport.height - 2 * layout.padding.y - spanned(rowCount)),
	);
};

/**
 * The factor an image's intrinsic size is multiplied by at this instant.
 *
 * At `progress` 0 the image is contained within its tile's inset box. At
 * `progress` 1 it is drawn at ten times `trueTenthScale` times `magnification`,
 * whether or not that overflows the tile.
 *
 * `magnification` is one common multiplier over every article, so it changes how
 * much of the grid fits on screen without ever changing how the articles compare
 * to each other. At `magnification` 1 each article is at its physical size.
 */
export const imageFactor = (
	intrinsic: Extent,
	trueTenthScale: number,
	cellSide: number,
	progress: number,
	magnification: number,
): number =>
	lerped(
		Extent.containFactor(intrinsic, Extent.square(cellSide * (1 - 2 * TILE_INSET))),
		trueTenthScale * 10 * magnification,
		progress,
	);

/**
 * The image's top edge inside its square.
 *
 * Browsing centres it. True to scale, it stands on a line `GROUND_INSET` above
 * the square's bottom edge, the way an object stands on a shelf rather than
 * flush against the floor. An image taller than its square gets a negative top
 * and is clipped along the top edge only, so it still meets that line.
 *
 * This is computed rather than left to CSS alignment, because grid
 * `place-items: center` falls back to top alignment for an item taller than its
 * cell, which is exactly the case true-to-scale mode creates.
 */
export const imageTop = (drawnHeight: number, cellSide: number, progress: number): number =>
	lerped(
		(cellSide - drawnHeight) / 2,
		cellSide * (1 - GROUND_INSET) - drawnHeight,
		progress,
	);

/** Width of a hand across the knuckles, in millimetres. The cursor draws one. */
export const HAND_WIDTH_MM = 95;

/**
 * The pointing-hand cursor, taken from the public-domain
 * `Mouse-cursor-hand-pointer.svg` on Wikimedia Commons and reduced to the hand,
 * which the original draws alongside an arrow.
 * https://commons.wikimedia.org/wiki/File:Mouse-cursor-hand-pointer.svg
 *
 * Its outline steps along whole units, so drawing it with `shape-rendering:
 * crispEdges` keeps the stepped silhouette people read as a cursor at any size,
 * where a scaled bitmap would blur.
 */
export const HAND_OUTLINE_PATH =
	'M19 1h2v1h1v4h2v1h3v1h2v1h1v1h1v7h-1v3h-1v3H19v-3h-1v-2h-1v-2h-1v-2h-1v-1h-1v-3h3v1h1V2h1';

export const HAND_FILL_PATH =
	'M21 2v9h1V7h2v4h1V8h2v4h1V9h1v1h1v7h-1v3h-1v2h-8v-2h-1v-2h-1v-2h-1v-2h-1v-1h-1v-2h2v1h1v1h1V2';

/** The hand's box within the original drawing, measured from the rendered paths. */
export const HAND_VIEW_BOX = '14 1 17 22';
export const HAND_GRID = Extent.of(17, 22);

/** The index fingertip, in grid units from the box's top-left, to sit under the pointer. */
export const HAND_FINGERTIP = Offset.of(6, 0);

/**
 * What the cursor is currently over. `Hover.none` is the neutral: nothing under
 * the pointer, which `pixelsPerMillimetre` reports as a scale of zero and so
 * draws no hand at all.
 */
export type Hover = {
	readonly intrinsic: Extent;
	readonly trueTenthScale: number;
};

export const Hover = {
	none: { intrinsic: Extent.zero, trueTenthScale: 0 } satisfies Hover as Hover,

	of: (intrinsic: Extent, trueTenthScale: number): Hover => ({ intrinsic, trueTenthScale }),
} as const;

/**
 * How many CSS pixels one millimetre of the hovered article currently occupies.
 *
 * This is what sizes the cursor. True to scale it comes to
 * `CSS_PIXELS_PER_MM * magnification` whatever is hovered, because every article
 * shares one magnification there, so the hand keeps one size as it moves and
 * changes only when a pick rescales the grid. Browsing, each article is fitted to
 * its square on its own terms, so the hand takes the scale of whatever it is over:
 * huge above a postage stamp shown at tile size, a few pixels above a traction
 * engine shown at the same tile size.
 *
 * `0` when nothing is hovered, and the article's intrinsic size cancels out, so
 * the result depends only on how much the article has been scaled.
 */
export const pixelsPerMillimetre = (
	hover: Hover,
	cellSide: number,
	progress: number,
	magnification: number,
): number =>
	hover.trueTenthScale <= 0
		? 0
		: (imageFactor(hover.intrinsic, hover.trueTenthScale, cellSide, progress, magnification) *
				CSS_PIXELS_PER_MM) /
			(hover.trueTenthScale * 10);

/**
 * The magnification that brings this article's longest side to the smaller of its
 * physical length and `PICKED_FILL` of its square.
 *
 * Picking an article sets the whole grid to this one magnification, and every
 * other article moves by the same factor. The physical length is the ceiling, so
 * picking never magnifies past life size: an article that already fits its square
 * returns 1, which is a return to physical size from wherever the grid had been
 * rescaled to. Only an article too big for its square returns less than 1, enough
 * to bring it inside.
 *
 * Articles whose intrinsic size the browser has not reported yet return infinity,
 * which the caller reads as "no magnification to go to" and ignores.
 */
export const fittingMagnification = (
	intrinsic: Extent,
	trueTenthScale: number,
	cellSide: number,
): number => {
	const fitted = Extent.containFactor(intrinsic, Extent.square(cellSide * PICKED_FILL));
	return fitted <= 0 || trueTenthScale <= 0
		? Number.POSITIVE_INFINITY
		: Math.min(1, fitted / (trueTenthScale * 10));
};
