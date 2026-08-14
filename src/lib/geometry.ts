/**
 * Two-dimensional primitives shared by the layout math.
 *
 * Every operation here is total: it returns a value for every input, including
 * the neutral values `Extent.zero` and `Offset.zero`. Divisions guard against a
 * zero denominator rather than returning `Infinity` or `NaN`, so a not-yet-
 * measured element propagates as "nothing to show" instead of as a broken number.
 */

export type Extent = {
	readonly width: number;
	readonly height: number;
};

export const Extent = {
	/** An unmeasured element. Absorbing under `scaled`, neutral under `containFactor`. */
	zero: { width: 0, height: 0 } satisfies Extent as Extent,

	of: (width: number, height: number): Extent => ({ width, height }),

	square: (side: number): Extent => ({ width: side, height: side }),

	scaled: (extent: Extent, factor: number): Extent => ({
		width: extent.width * factor,
		height: extent.height * factor,
	}),

	/** The shorter of the two sides. `0` for `Extent.zero`. */
	shorterSide: (extent: Extent): number => Math.min(extent.width, extent.height),

	/**
	 * The factor that scales `content` to fit entirely inside `box`, preserving
	 * aspect ratio. Returns `0` when `content` has a zero side, so an image whose
	 * intrinsic size has not been reported yet renders at zero rather than at
	 * `Infinity`.
	 */
	containFactor: (content: Extent, box: Extent): number =>
		content.width <= 0 || content.height <= 0
			? 0
			: Math.min(box.width / content.width, box.height / content.height),
} as const;

export type Offset = {
	readonly x: number;
	readonly y: number;
};

export const Offset = {
	/** The origin. Neutral under `lerped` at `weight` 0. */
	zero: { x: 0, y: 0 } satisfies Offset as Offset,

	of: (x: number, y: number): Offset => ({ x, y }),

	lerped: (from: Offset, to: Offset, weight: number): Offset => ({
		x: lerped(from.x, to.x, weight),
		y: lerped(from.y, to.y, weight),
	}),
} as const;

/** Linear interpolation. `weight` 0 yields `from`, `weight` 1 yields `to`. */
export const lerped = (from: number, to: number, weight: number): number =>
	from + (to - from) * weight;

/**
 * CSS fixes one inch at exactly 96 pixels, so a physical length in millimetres
 * has one and only one CSS pixel length. That fixed ratio is what lets the
 * gallery draw an object at life size. Displays that are not 96 dpi, and browser
 * zoom, both shift the result, so "true to scale" is true to whatever the
 * display reports about itself.
 */
export const CSS_PIXELS_PER_MM = 96 / 25.4;

export const millimetres = (cssPixels: number): number => cssPixels / CSS_PIXELS_PER_MM;
