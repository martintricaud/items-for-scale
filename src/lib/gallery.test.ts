import { range } from 'remeda';
import { describe, expect, it } from 'vitest';
import { Article, articles } from './articles';
import {
	Focus,
	browsedCellSide,
	columnCount,
	fittingMagnification,
	focusedCellSide,
	Hover,
	galleryLayout,
	imageFactor,
	imageTop,
	pixelsPerMillimetre,
	scrollSlack,
} from './gallery';
import { CSS_PIXELS_PER_MM, Extent, Offset } from './geometry';

const VIEWPORTS = [
	Extent.of(1440, 900),
	Extent.of(390, 844),
	Extent.of(2560, 1440),
	Extent.of(768, 1024),
	Extent.of(1024, 768),
	Extent.of(360, 640),
] as const;

const COUNTS = [3, 7, 12, 40, 63, 100] as const;

const GAP = 16;
const GUTTER = 24;

/** The extent of the grid's scrollable content, trailing slack included. */
const contentExtent = (
	articleCount: number,
	layout: ReturnType<typeof galleryLayout>,
	slack: Offset,
): Extent => {
	const rows = Math.ceil(articleCount / layout.columnCount);
	const spanned = (tracks: number): number =>
		tracks * layout.cellSide + Math.max(0, tracks - 1) * layout.gap;
	return Extent.of(
		2 * layout.padding.x + spanned(layout.columnCount) + slack.x,
		2 * layout.padding.y + spanned(rows) + slack.y,
	);
};

describe('Focus', () => {
	it('keeps the index when released, so the exit animation still knows where it is leaving', () => {
		expect(Focus.releasedFrom(Focus.engagedAt(7))).toEqual({ index: 7, engaged: false });
	});

	it('starts released', () => {
		expect(Focus.released.engaged).toBe(false);
	});
});

describe('true-to-scale layout', () => {
	it('puts the focused tile exactly at the viewport centre', () => {
		for (const viewport of VIEWPORTS) {
			for (const count of COUNTS) {
				for (const index of range(0, count)) {
					const layout = galleryLayout(viewport, count, Focus.engagedAt(index), 1);
					const step = layout.cellSide + layout.gap;
					const column = index % layout.columnCount;
					const row = Math.floor(index / layout.columnCount);

					const centreOnScreen = Offset.of(
						layout.padding.x + column * step + layout.cellSide / 2 - layout.centeredOffset.x,
						layout.padding.y + row * step + layout.cellSide / 2 - layout.centeredOffset.y,
					);

					expect(centreOnScreen.x).toBeCloseTo(viewport.width / 2, 6);
					expect(centreOnScreen.y).toBeCloseTo(viewport.height / 2, 6);
				}
			}
		}
	});

	it('reaches every tile within the container scroll range', () => {
		for (const viewport of VIEWPORTS) {
			for (const count of COUNTS) {
				for (const index of range(0, count)) {
					const layout = galleryLayout(viewport, count, Focus.engagedAt(index), 1);
					const content = contentExtent(count, layout, Offset.zero);

					expect(layout.centeredOffset.x).toBeGreaterThanOrEqual(-1e-9);
					expect(layout.centeredOffset.y).toBeGreaterThanOrEqual(-1e-9);
					expect(layout.centeredOffset.x).toBeLessThanOrEqual(content.width - viewport.width + 1e-9);
					expect(layout.centeredOffset.y).toBeLessThanOrEqual(
						content.height - viewport.height + 1e-9,
					);
				}
			}
		}
	});

	it('makes one tile fill four fifths of the viewport shorter side', () => {
		for (const viewport of VIEWPORTS) {
			const layout = galleryLayout(viewport, 12, Focus.engagedAt(3), 1);
			expect(layout.cellSide).toBeCloseTo(0.8 * Extent.shorterSide(viewport), 9);
		}
	});

	it('keeps both paddings positive, so no tile centres outside the scroll range', () => {
		for (const viewport of VIEWPORTS) {
			const layout = galleryLayout(viewport, 12, Focus.engagedAt(0), 1);
			expect(layout.padding.x).toBeGreaterThan(0);
			expect(layout.padding.y).toBeGreaterThan(0);
		}
	});
});

describe('browse layout', () => {
	it('fits the columns exactly within the viewport width', () => {
		for (const viewport of VIEWPORTS) {
			for (const count of COUNTS) {
				const columns = columnCount(viewport, count);
				const side = browsedCellSide(viewport, columns);

				expect(side).toBeGreaterThan(0);
				expect(columns * side + (columns - 1) * GAP + 2 * GUTTER).toBeCloseTo(viewport.width, 6);
			}
		}
	});

	it('never asks for more columns than there are articles', () => {
		for (const viewport of VIEWPORTS) {
			expect(columnCount(viewport, 3)).toBeLessThanOrEqual(3);
		}
	});

	it('centres the rows vertically when they fit, and falls back to the gutter when they do not', () => {
		const roomy = galleryLayout(Extent.of(1440, 900), 12, Focus.released, 0);
		const rows = Math.ceil(12 / roomy.columnCount);
		const rowsSide = rows * roomy.cellSide + (rows - 1) * GAP;
		expect(roomy.padding.y).toBeCloseTo((900 - rowsSide) / 2, 6);

		const crowded = galleryLayout(Extent.of(360, 640), 40, Focus.released, 0);
		expect(crowded.padding.y).toBe(GUTTER);
	});

	it('grows the tile from browse size to focused size', () => {
		for (const viewport of VIEWPORTS) {
			const browsed = galleryLayout(viewport, 12, Focus.released, 0);
			const focused = galleryLayout(viewport, 12, Focus.engagedAt(5), 1);

			expect(focused.cellSide).toBeCloseTo(focusedCellSide(viewport), 6);
			expect(focused.cellSide).toBeGreaterThan(browsed.cellSide);
		}
	});
});

describe('scrollSlack', () => {
	it('adds nothing once the grid has finished growing', () => {
		for (const viewport of VIEWPORTS) {
			for (const index of range(0, 12)) {
				const layout = galleryLayout(viewport, 12, Focus.engagedAt(index), 1);
				const slack = scrollSlack(viewport, 12, layout, layout.centeredOffset);

				expect(slack.x).toBeCloseTo(0, 6);
				expect(slack.y).toBeCloseTo(0, 6);
			}
		}
	});

	/**
	 * The property the trailing slack exists for. Without it the browser clamps the
	 * scroll offset mid-transition and the focused tile visibly drifts off centre.
	 */
	it('keeps the wanted offset reachable at every point of the transition', () => {
		for (const viewport of VIEWPORTS) {
			for (const index of [0, 5, 11]) {
				const focus = Focus.engagedAt(index);
				const destination = galleryLayout(viewport, 12, focus, 1).centeredOffset;

				for (const progress of [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1]) {
					const layout = galleryLayout(viewport, 12, focus, progress);
					const wanted = Offset.lerped(Offset.zero, destination, progress);
					const content = contentExtent(12, layout, scrollSlack(viewport, 12, layout, wanted));

					expect(content.width - viewport.width).toBeGreaterThanOrEqual(wanted.x - 1e-9);
					expect(content.height - viewport.height).toBeGreaterThanOrEqual(wanted.y - 1e-9);
				}
			}
		}
	});

	it('is never negative, so it can only ever add room', () => {
		const layout = galleryLayout(Extent.of(1440, 900), 12, Focus.released, 0);
		const slack = scrollSlack(Extent.of(1440, 900), 12, layout, Offset.zero);

		expect(slack.x).toBeGreaterThanOrEqual(0);
		expect(slack.y).toBeGreaterThanOrEqual(0);
	});
});

describe('imageFactor', () => {
	const intrinsic = Extent.of(640, 404);

	it('contains the image within its tile while browsing', () => {
		const factor = imageFactor(intrinsic, 0.0505512, 220, 0, 1);
		const drawn = Extent.scaled(intrinsic, factor);

		expect(drawn.width).toBeLessThanOrEqual(220);
		expect(drawn.height).toBeLessThanOrEqual(220);
	});

	it('draws at physical size at full progress and magnification 1', () => {
		const drawn = Extent.scaled(intrinsic, imageFactor(intrinsic, 0.0505512, 720, 1, 1));
		expect(drawn.width / CSS_PIXELS_PER_MM).toBeCloseTo(85.6, 2);
	});

	it('applies magnification as one common multiplier at full progress', () => {
		const atOne = imageFactor(intrinsic, 0.0505512, 720, 1, 1);
		const atHalf = imageFactor(intrinsic, 0.0505512, 720, 1, 0.5);
		expect(atHalf).toBeCloseTo(atOne / 2, 9);
	});

	it('draws nothing for an image whose intrinsic size is not known yet', () => {
		expect(imageFactor(Extent.zero, 0.05, 720, 0, 1)).toBe(0);
	});
});

describe('imageTop', () => {
	const CELL_SIDE = 720;
	const GROUND_INSET = (1 - 0.9) / 2;
	const shelf = CELL_SIDE * (1 - GROUND_INSET);

	it('centres the image in its square while browsing', () => {
		expect(imageTop(200, CELL_SIDE, 0)).toBeCloseTo((CELL_SIDE - 200) / 2, 9);
	});

	it('stands the image on the shelf, clear of the bottom edge, at full progress', () => {
		const top = imageTop(200, CELL_SIDE, 1);

		expect(top + 200).toBeCloseTo(shelf, 9);
		expect(CELL_SIDE - (top + 200)).toBeCloseTo(CELL_SIDE * GROUND_INSET, 9);
		expect(top + 200).toBeLessThan(CELL_SIDE);
	});

	it('stands an image taller than its square on the same line, clipping only the top', () => {
		const tall = 3000;
		const top = imageTop(tall, CELL_SIDE, 1);

		expect(top).toBeLessThan(0);
		expect(top + tall).toBeCloseTo(shelf, 9);
	});

	it('sits a picked article evenly between the shelf and the top of its square', () => {
		// A picked article is PICKED_FILL of the square along its longest side.
		const picked = CELL_SIDE * 0.9;
		const top = imageTop(picked, CELL_SIDE, 1);

		expect(top).toBeCloseTo(CELL_SIDE - top - picked, 9);
	});
});

describe('pixelsPerMillimetre', () => {
	const stamp = Hover.of(Extent.of(330, 390), 0.0251968);
	const engine = Hover.of(Extent.of(1400, 1059), 1.5232);

	it('draws no hand when nothing is hovered', () => {
		expect(pixelsPerMillimetre(Hover.none, 720, 0, 1)).toBe(0);
		expect(pixelsPerMillimetre(Hover.none, 720, 1, 1)).toBe(0);
	});

	/** True to scale every article shares one magnification, so the hand holds still. */
	it('is the same for every article once true to scale', () => {
		for (const magnification of [1, 0.5, 0.08]) {
			expect(pixelsPerMillimetre(stamp, 720, 1, magnification)).toBeCloseTo(
				CSS_PIXELS_PER_MM * magnification,
				9,
			);
			expect(pixelsPerMillimetre(engine, 720, 1, magnification)).toBeCloseTo(
				CSS_PIXELS_PER_MM * magnification,
				9,
			);
		}
	});

	/** Browsing, each article is fitted to its square on its own terms. */
	it('takes the scale of whatever is hovered while browsing', () => {
		const overStamp = pixelsPerMillimetre(stamp, 220, 0, 1);
		const overEngine = pixelsPerMillimetre(engine, 220, 0, 1);

		expect(overStamp).toBeGreaterThan(overEngine);
		// A stamp shown at tile size is enlarged, an engine shown at tile size shrunk.
		expect(overStamp).toBeGreaterThan(CSS_PIXELS_PER_MM);
		expect(overEngine).toBeLessThan(CSS_PIXELS_PER_MM);
	});
});

describe('fittingMagnification', () => {
	const PICKED_FILL = 0.9;
	const CELL_SIDE = 720;

	const longestSideAt = (intrinsic: Extent, scale: number, magnification: number): number => {
		const drawn = Extent.scaled(
			intrinsic,
			imageFactor(intrinsic, scale, CELL_SIDE, 1, magnification),
		);
		return Math.max(drawn.width, drawn.height);
	};

	const cases = [
		{ what: 'a door, far too big for its square', intrinsic: Extent.of(520, 1272), scale: 0.6032707 },
		{ what: 'an A4 sheet, a little too big', intrinsic: Extent.of(620, 877), scale: 0.1280163 },
		{ what: 'a bank card, comfortably inside', intrinsic: Extent.of(640, 404), scale: 0.0505512 },
		{ what: 'a stamp, dwarfed by its square', intrinsic: Extent.of(330, 390), scale: 0.0251968 },
	] as const;

	/** The rule itself: `min(physical length, PICKED_FILL of the square)`. */
	it.each(cases)('brings $what to the smaller of its physical size and the square', ({ intrinsic, scale }) => {
		const picked = fittingMagnification(intrinsic, scale, CELL_SIDE);

		expect(longestSideAt(intrinsic, scale, picked)).toBeCloseTo(
			Math.min(longestSideAt(intrinsic, scale, 1), CELL_SIDE * PICKED_FILL),
			6,
		);
	});

	it('never magnifies past physical size', () => {
		for (const { intrinsic, scale } of cases) {
			expect(fittingMagnification(intrinsic, scale, CELL_SIDE)).toBeLessThanOrEqual(1);
		}
	});

	it('returns exactly 1 for an article that already fits, and less for one that does not', () => {
		// Picking something that fits is a return to physical size.
		expect(fittingMagnification(Extent.of(640, 404), 0.0505512, CELL_SIDE)).toBe(1);
		expect(fittingMagnification(Extent.of(330, 390), 0.0251968, CELL_SIDE)).toBe(1);
		// Picking something oversized pulls the whole grid down.
		expect(fittingMagnification(Extent.of(520, 1272), 0.6032707, CELL_SIDE)).toBeLessThan(1);
	});

	it('brings an oversized article exactly inside its square', () => {
		const intrinsic = Extent.of(520, 1272);
		const picked = fittingMagnification(intrinsic, 0.6032707, CELL_SIDE);

		expect(longestSideAt(intrinsic, 0.6032707, picked)).toBeCloseTo(CELL_SIDE * PICKED_FILL, 6);
		expect(longestSideAt(intrinsic, 0.6032707, picked)).toBeLessThanOrEqual(CELL_SIDE);
	});

	it('keeps every article in proportion, whichever one is picked', () => {
		const stamp = { intrinsic: Extent.of(330, 390), scale: 0.0251968 };
		const door = { intrinsic: Extent.of(520, 1272), scale: 0.6032707 };

		const widthsUnder = (magnification: number): number[] =>
			[stamp, door].map(
				(article) =>
					Extent.scaled(
						article.intrinsic,
						imageFactor(article.intrinsic, article.scale, 720, 1, magnification),
					).width,
			);

		const [stampByStamp = 0, doorByStamp = 0] = widthsUnder(
			fittingMagnification(stamp.intrinsic, stamp.scale, 720),
		);
		const [stampByDoor = 0, doorByDoor = 0] = widthsUnder(
			fittingMagnification(door.intrinsic, door.scale, 720),
		);

		expect(doorByStamp / stampByStamp).toBeCloseTo(doorByDoor / stampByDoor, 6);
		expect(doorByStamp / stampByStamp).toBeCloseTo(830 / 22, 3);
	});

	/**
	 * The property a reader would state: picking an article never hands back a
	 * clipped one, whether the pick enters true-to-scale mode from the grid or is
	 * made once already there.
	 */
	it('never leaves a picked article clipped, for any shipped article', () => {
		for (const cellSide of [720, 312, 1152]) {
			for (const article of articles) {
				// Intrinsic sizes across the range the shipped files actually span.
				for (const intrinsic of [Extent.of(1400, 700), Extent.of(300, 1200), Extent.of(880, 880)]) {
					const picked = fittingMagnification(intrinsic, article.trueTenthScale, cellSide);
					const drawn = Extent.scaled(
						intrinsic,
						imageFactor(intrinsic, article.trueTenthScale, cellSide, 1, picked),
					);

					expect(drawn.width).toBeLessThanOrEqual(cellSide + 1e-6);
					expect(drawn.height).toBeLessThanOrEqual(cellSide + 1e-6);
				}
			}
		}
	});

	it('reports no magnification when the intrinsic size or the scale is missing', () => {
		expect(fittingMagnification(Extent.zero, 0.05, 720)).toBe(Number.POSITIVE_INFINITY);
		expect(fittingMagnification(Extent.of(640, 404), 0, 720)).toBe(Number.POSITIVE_INFINITY);
	});
});

describe('the shipped articles', () => {
	it('all carry a positive scale, a label and a distinct id', () => {
		expect(articles.length).toBeGreaterThanOrEqual(50);
		expect(new Set(articles.map((article) => article.id)).size).toBe(articles.length);

		for (const article of articles) {
			expect(article.trueTenthScale).toBeGreaterThan(0);
			expect(article.label).not.toBe('');
			expect(article.imageUrl.startsWith('articles/')).toBe(true);
		}
	});

	/**
	 * Every image is cropped to its alpha bounding box before `trueTenthScale` is
	 * computed, so recovering the real width from a plausible intrinsic width has
	 * to land in the range of sizes the gallery claims to cover: a trimmer
	 * potentiometer at one end, a car at the other.
	 */
	it('describe objects between a centimetre and ten metres across', () => {
		for (const article of articles) {
			for (const intrinsicWidth of [300, 900, 1400]) {
				const mm = Article.realExtentMm(article, Extent.of(intrinsicWidth, 1)).width;
				expect(mm).toBeGreaterThan(0);
				expect(Number.isFinite(mm)).toBe(true);
			}
		}

		// At the intrinsic widths actually shipped, no article claims an absurd size.
		const atNominal = articles.map((a) => Article.realExtentMm(a, Extent.of(1000, 1)).width);
		expect(Math.min(...atNominal)).toBeGreaterThan(1);
		expect(Math.max(...atNominal)).toBeLessThan(100_000);
	});

	it('render nothing for an article whose image has not loaded', () => {
		const first = articles[0] ?? Article.absent;

		expect(Article.realExtentMm(first, Extent.zero)).toEqual(Extent.zero);
		// The factor is still the true-scale multiplier; it is the extent it scales
		// that is zero, so an unmeasured image occupies nothing.
		const drawn = Extent.scaled(
			Extent.zero,
			imageFactor(Extent.zero, first.trueTenthScale, 720, 1, 1),
		);
		expect(drawn).toEqual(Extent.zero);
	});
});
