/**
 * The objects on display.
 *
 * `trueTenthScale` is the factor an image's intrinsic size is multiplied by to
 * reach one tenth of the object's real size, so ten times it draws the object at
 * life size. It is a property of the image file, not of the object: reshoot the
 * same chair at twice the resolution and the number halves.
 *
 * Each figure below is `realWidthMm * 96 / 25.4 / 10 / intrinsicWidthPx`. The
 * real width is given in each comment so the number can be checked by hand, and
 * `Article.realWidthMm` recovers it at runtime from the loaded image.
 *
 * To display your own photographs, drop them in `public/articles/` and give each
 * entry the object's real width in millimetres divided by the photograph's pixel
 * width, times 0.37795, which is `96 / 25.4 / 10`. Nothing else needs to change.
 */

import { millimetres, type Extent } from './geometry';

export type Article = {
	readonly id: string;
	readonly label: string;
	readonly imageUrl: string;
	/** Multiplier from the image's intrinsic size to one tenth of the object's real size. */
	readonly trueTenthScale: number;
};

export const Article = {
	/**
	 * A slot with nothing in it. `trueTenthScale` 0 collapses the drawn image to
	 * zero rather than to an undefined size, so a missing article renders as an
	 * empty tile instead of breaking the layout.
	 */
	absent: {
		id: '',
		label: '',
		imageUrl: '',
		trueTenthScale: 0,
	} satisfies Article as Article,

	/**
	 * The object's real width, recovered from the image the browser actually
	 * loaded. `0` until the image reports its intrinsic size.
	 */
	realWidthMm: (article: Article, intrinsic: Extent): number =>
		millimetres(intrinsic.width * article.trueTenthScale * 10),
} as const;

/** Ordered by real size, smallest first, so the grid reads as a progression. */
export const articles: readonly Article[] = [
	// 22 mm wide, 330 px intrinsic
	{ id: 'stamp', label: 'Postage stamp', imageUrl: 'articles/stamp.svg', trueTenthScale: 0.0251968 },
	// 25.75 mm wide, 400 px intrinsic
	{ id: 'coin', label: 'Two-euro coin', imageUrl: 'articles/coin.svg', trueTenthScale: 0.0243307 },
	// 55 mm wide, 480 px intrinsic
	{ id: 'key', label: 'House key', imageUrl: 'articles/key.svg', trueTenthScale: 0.0433071 },
	// 71.5 mm wide, 520 px intrinsic
	{ id: 'smartphone', label: 'Smartphone', imageUrl: 'articles/smartphone.svg', trueTenthScale: 0.0519685 },
	// 85.6 mm wide, 640 px intrinsic
	{ id: 'credit-card', label: 'Bank card', imageUrl: 'articles/credit-card.svg', trueTenthScale: 0.0505512 },
	// 110 mm wide, 560 px intrinsic
	{ id: 'book', label: 'Paperback book', imageUrl: 'articles/book.svg', trueTenthScale: 0.0742407 },
	// 175 mm wide, 900 px intrinsic
	{ id: 'pencil', label: 'Pencil', imageUrl: 'articles/pencil.svg', trueTenthScale: 0.0734908 },
	// 210 mm wide, 620 px intrinsic
	{ id: 'a4-sheet', label: 'A4 sheet', imageUrl: 'articles/a4-sheet.svg', trueTenthScale: 0.1280163 },
	// 302 mm wide, 700 px intrinsic
	{ id: 'vinyl', label: 'Vinyl record', imageUrl: 'articles/vinyl.svg', trueTenthScale: 0.1630596 },
	// 440 mm wide, 880 px intrinsic
	{ id: 'keyboard', label: 'Keyboard', imageUrl: 'articles/keyboard.svg', trueTenthScale: 0.1889764 },
	// 450 mm wide, 600 px intrinsic
	{ id: 'chair', label: 'Chair', imageUrl: 'articles/chair.svg', trueTenthScale: 0.2834646 },
	// 830 mm wide, 520 px intrinsic
	{ id: 'door', label: 'Door', imageUrl: 'articles/door.svg', trueTenthScale: 0.6032707 },
];
