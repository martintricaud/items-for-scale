import { Extent, millimetres } from './geometry';

/**
 * The objects on display.
 *
 * `trueTenthScale` is the factor an image's intrinsic size is multiplied by to
 * reach one tenth of the object's real size, so ten times it draws the object at
 * life size. It is a property of the image file, not of the object: reshoot the
 * same chair at twice the resolution and the number halves.
 *
 * Every figure below is `realWidthMm * 96 / 25.4 / 10 / intrinsicWidthPx`. Each
 * image is cropped to the bounding box of its visible pixels, so the image's width
 * is the object's width and nothing else. The real size is given in each comment
 * so the number can be checked by hand, and `Article.realExtentMm` recovers it at
 * runtime from the loaded image.
 *
 * Sources and licences are listed in `public/articles/CREDITS.md`.
 *
 * To display your own photographs, drop them in `public/articles/` and give each
 * entry the object's real width in millimetres divided by the photograph's pixel
 * width, times 0.37795, which is `96 / 25.4 / 10`. Nothing else needs to change.
 */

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
	 * The object's real size, recovered from the image the browser actually loaded.
	 * `Extent.zero` until the image reports its intrinsic size.
	 *
	 * Only the width is recorded per article; the height follows from the image's
	 * aspect ratio, which is trustworthy because every image is cropped tight, so the
	 * object touches all four edges.
	 */
	realExtentMm: (article: Article, intrinsic: Extent): Extent =>
		Extent.of(
			millimetres(intrinsic.width * article.trueTenthScale * 10),
			millimetres(intrinsic.height * article.trueTenthScale * 10),
		),
} as const;

/**
 * Shuffled, not graded by size. A grid running smallest to largest gives the scale
 * away before anything is clicked; shuffled, the jump between neighbours is
 * unpredictable and the true-to-scale view is the thing that reveals it.
 */
export const articles: readonly Article[] = [
	// 145 mm by 140.1 mm, 704 px intrinsic
	{ id: 'camera-with-lens', label: 'Camera with lens', imageUrl: 'articles/camera-with-lens.webp', trueTenthScale: 0.0778454 },
	// 404 mm by 209.2 mm, 1400 px intrinsic
	{ id: 'home-computer', label: 'Home computer', imageUrl: 'articles/home-computer.webp', trueTenthScale: 0.1090664 },
	// 600 mm by 1.5363 m, 546 px intrinsic
	{ id: 'dry-suit', label: 'Dry suit', imageUrl: 'articles/dry-suit.webp', trueTenthScale: 0.4153327 },
	// 140 mm by 88.1 mm, 1400 px intrinsic
	{ id: 'handheld-media-player', label: 'Handheld media player', imageUrl: 'articles/handheld-media-player.webp', trueTenthScale: 0.0377953 },
	// 400 mm by 678.4 mm, 421 px intrinsic
	{ id: 'camisole', label: 'Camisole', imageUrl: 'articles/camisole.webp', trueTenthScale: 0.3591000 },
	// 60 mm by 102.2 mm, 236 px intrinsic
	{ id: 'lightbulb', label: 'Light bulb', imageUrl: 'articles/lightbulb.webp', trueTenthScale: 0.0960897 },
	// 440 mm by 207.7 mm, 1400 px intrinsic
	{ id: 'keyboard', label: 'Keyboard', imageUrl: 'articles/keyboard.webp', trueTenthScale: 0.1187852 },
	// 110 mm by 107.7 mm, 1400 px intrinsic
	{ id: 'mouse', label: 'Computer mouse', imageUrl: 'articles/mouse.webp', trueTenthScale: 0.0296963 },
	// 500 mm by 535.7 mm, 266 px intrinsic
	{ id: 'cash-register', label: 'Cash register', imageUrl: 'articles/cash-register.webp', trueTenthScale: 0.7104375 },
	// 250 mm by 173.2 mm, 1400 px intrinsic
	{ id: 'iron-hat', label: 'Iron hat', imageUrl: 'articles/iron-hat.webp', trueTenthScale: 0.0674916 },
	// 120 mm by 120.2 mm, 567 px intrinsic
	{ id: 'compact-disc', label: 'Compact disc', imageUrl: 'articles/compact-disc.webp', trueTenthScale: 0.0799900 },
	// 150 mm by 252.4 mm, 832 px intrinsic
	{ id: 'canteen', label: 'Army canteen', imageUrl: 'articles/canteen.webp', trueTenthScale: 0.0681405 },
	// 76 mm by 75.7 mm, 1114 px intrinsic
	{ id: 'medal', label: 'Prize medal', imageUrl: 'articles/medal.webp', trueTenthScale: 0.0257849 },
	// 200 mm by 467.4 mm, 599 px intrinsic
	{ id: 'halberd', label: 'Halberd', imageUrl: 'articles/halberd.webp', trueTenthScale: 0.1261946 },
	// 40 mm by 30.5 mm, 1000 px intrinsic
	{ id: 'cpu', label: 'Processor', imageUrl: 'articles/cpu.webp', trueTenthScale: 0.0151181 },
	// 300 mm by 446.8 mm, 940 px intrinsic
	{ id: 'sling-bag', label: 'Sling bag', imageUrl: 'articles/sling-bag.webp', trueTenthScale: 0.1206232 },
	// 400 mm by 439.8 mm, 1055 px intrinsic
	{ id: 'monitor', label: 'Monitor', imageUrl: 'articles/monitor.webp', trueTenthScale: 0.1432996 },
	// 100 mm by 303.8 mm, 159 px intrinsic
	{ id: 'detergent-bottle', label: 'Detergent bottle', imageUrl: 'articles/detergent-bottle.webp', trueTenthScale: 0.2377061 },
	// 10 mm by 5.6 mm, 1400 px intrinsic
	{ id: 'trimmer-potentiometer', label: 'Trimmer potentiometer', imageUrl: 'articles/trimmer-potentiometer.webp', trueTenthScale: 0.0026997 },
	// 110 mm by 98.1 mm, 1400 px intrinsic
	{ id: 'porcelain-cup', label: 'Porcelain cup', imageUrl: 'articles/porcelain-cup.webp', trueTenthScale: 0.0296963 },
	// 150 mm by 283.8 mm, 740 px intrinsic
	{ id: 'rhinoceros-bone', label: 'Woolly rhinoceros bone', imageUrl: 'articles/rhinoceros-bone.webp', trueTenthScale: 0.0766120 },
	// 160 mm by 456.9 mm, 277 px intrinsic
	{ id: 'climbing-hammer', label: 'Climbing hammer', imageUrl: 'articles/climbing-hammer.webp', trueTenthScale: 0.2183121 },
	// 200 mm by 213.3 mm, 1307 px intrinsic
	{ id: 'skull', label: 'Animal skull', imageUrl: 'articles/skull.webp', trueTenthScale: 0.0578352 },
	// 900 mm by 1.6258 m, 775 px intrinsic
	{ id: 'cot', label: 'Bedside cot', imageUrl: 'articles/cot.webp', trueTenthScale: 0.4389129 },
	// 132 mm by 106 mm, 1400 px intrinsic
	{ id: 'camera-body', label: 'Camera body', imageUrl: 'articles/camera-body.webp', trueTenthScale: 0.0356355 },
	// 324 mm by 1.0476 m, 433 px intrinsic
	{ id: 'electric-guitar', label: 'Electric guitar', imageUrl: 'articles/electric-guitar.webp', trueTenthScale: 0.2828099 },
	// 250 mm by 77.9 mm, 1400 px intrinsic
	{ id: 'vernier-caliper', label: 'Vernier caliper', imageUrl: 'articles/vernier-caliper.webp', trueTenthScale: 0.0674916 },
	// 400 mm by 331.2 mm, 640 px intrinsic
	{ id: 'running-shorts', label: 'Running shorts', imageUrl: 'articles/running-shorts.webp', trueTenthScale: 0.2362205 },
	// 890 mm by 456.4 mm, 1400 px intrinsic
	{ id: 'crossbow', label: 'Crossbow', imageUrl: 'articles/crossbow.webp', trueTenthScale: 0.2402700 },
	// 3.9 m by 2.1283 m, 1400 px intrinsic
	{ id: 'forklift', label: 'Forklift', imageUrl: 'articles/forklift.webp', trueTenthScale: 1.0528684 },
	// 240 mm by 242.4 mm, 305 px intrinsic
	{ id: 'basketball', label: 'Basketball', imageUrl: 'articles/basketball.webp', trueTenthScale: 0.2974054 },
	// 120 mm by 160.8 mm, 1045 px intrinsic
	{ id: 'uruk-figure', label: 'Priest-king of Uruk', imageUrl: 'articles/uruk-figure.webp', trueTenthScale: 0.0434013 },
	// 4.6 m by 1.4687 m, 1400 px intrinsic
	{ id: 'sports-car', label: 'Sports car', imageUrl: 'articles/sports-car.webp', trueTenthScale: 1.2418448 },
	// 1.8 m by 1.7502 m, 217 px intrinsic
	{ id: 'beach-umbrella', label: 'Beach umbrella', imageUrl: 'articles/beach-umbrella.webp', trueTenthScale: 3.1350920 },
	// 90 mm by 71.5 mm, 1400 px intrinsic
	{ id: 'trilobite', label: 'Trilobite fossil', imageUrl: 'articles/trilobite.webp', trueTenthScale: 0.0242970 },
	// 120 mm by 94.7 mm, 1376 px intrinsic
	{ id: 'mango', label: 'Mango', imageUrl: 'articles/mango.webp', trueTenthScale: 0.0329610 },
	// 215 mm by 587.3 mm, 328 px intrinsic
	{ id: 'violin', label: 'Violin', imageUrl: 'articles/violin.webp', trueTenthScale: 0.2477434 },
	// 25 mm by 30 mm, 1166 px intrinsic
	{ id: 'fish-hook', label: 'Fish hook', imageUrl: 'articles/fish-hook.webp', trueTenthScale: 0.0081036 },
	// 330 mm by 183.4 mm, 1400 px intrinsic
	{ id: 'turntable', label: 'Turntable', imageUrl: 'articles/turntable.webp', trueTenthScale: 0.0890889 },
	// 200 mm by 518.5 mm, 540 px intrinsic
	{ id: 'bambara-mask', label: 'Bambara mask', imageUrl: 'articles/bambara-mask.webp', trueTenthScale: 0.1399825 },
	// 130 mm by 274.5 mm, 663 px intrinsic
	{ id: 'jewelled-egg', label: 'Jewelled egg', imageUrl: 'articles/jewelled-egg.webp', trueTenthScale: 0.0741084 },
	// 145 mm by 80 mm, 961 px intrinsic
	{ id: 'sunglasses', label: 'Sunglasses', imageUrl: 'articles/sunglasses.webp', trueTenthScale: 0.0570272 },
	// 75 mm by 239 mm, 439 px intrinsic
	{ id: 'water-bottle', label: 'Water bottle', imageUrl: 'articles/water-bottle.webp', trueTenthScale: 0.0645705 },
	// 150 mm by 62 mm, 1400 px intrinsic
	{ id: 'pliers', label: 'Pliers', imageUrl: 'articles/pliers.webp', trueTenthScale: 0.0404949 },
	// 239 mm by 128.9 mm, 1400 px intrinsic
	{ id: 'hybrid-console', label: 'Hybrid console', imageUrl: 'articles/hybrid-console.webp', trueTenthScale: 0.0645219 },
	// 850 mm by 1.8799 m, 633 px intrinsic
	{ id: 'harp', label: 'Concert harp', imageUrl: 'articles/harp.webp', trueTenthScale: 0.5075195 },
	// 233 mm by 141.6 mm, 1400 px intrinsic
	{ id: 'rubber-key-computer', label: 'Rubber-key computer', imageUrl: 'articles/rubber-key-computer.webp', trueTenthScale: 0.0629021 },
	// 65 mm by 221.4 mm, 411 px intrinsic
	{ id: 'cola-bottle', label: 'Cola bottle', imageUrl: 'articles/cola-bottle.webp', trueTenthScale: 0.0597736 },
	// 75 mm by 109.3 mm, 416 px intrinsic
	{ id: 'badge', label: 'Badge', imageUrl: 'articles/badge.webp', trueTenthScale: 0.0681405 },
	// 22 mm by 20.8 mm, 529 px intrinsic
	{ id: 'ball-bearing', label: 'Ball bearing', imageUrl: 'articles/ball-bearing.webp', trueTenthScale: 0.0157183 },
	// 9.5 m by 3.0129 m, 1400 px intrinsic
	{ id: 'cement-mixer', label: 'Cement mixer', imageUrl: 'articles/cement-mixer.webp', trueTenthScale: 2.5646794 },
	// 50 mm by 107.3 mm, 592 px intrinsic
	{ id: 'mobile-phone', label: 'Mobile phone', imageUrl: 'articles/mobile-phone.webp', trueTenthScale: 0.0319217 },
	// 70 mm by 101.6 mm, 965 px intrinsic
	{ id: 'coral-fossil', label: 'Coral fossil', imageUrl: 'articles/coral-fossil.webp', trueTenthScale: 0.0274163 },
	// 25 mm by 28.4 mm, 1234 px intrinsic
	{ id: 'billiard-chalk', label: 'Billiard chalk', imageUrl: 'articles/billiard-chalk.webp', trueTenthScale: 0.0076571 },
	// 78 mm by 107.7 mm, 1014 px intrinsic
	{ id: 'handheld-console', label: 'Handheld games console', imageUrl: 'articles/handheld-console.webp', trueTenthScale: 0.0290733 },
	// 50 mm by 32.8 mm, 1400 px intrinsic
	{ id: 'screw', label: 'Screw', imageUrl: 'articles/screw.webp', trueTenthScale: 0.0134983 },
	// 40 mm by 32.2 mm, 1400 px intrinsic
	{ id: 'sewing-needle', label: 'Sewing needle', imageUrl: 'articles/sewing-needle.webp', trueTenthScale: 0.0107987 },
	// 2.5 m by 2.9686 m, 1179 px intrinsic
	{ id: 'road-roller', label: 'Road roller', imageUrl: 'articles/road-roller.webp', trueTenthScale: 0.8014265 },
	// 152 mm by 106.1 mm, 1400 px intrinsic
	{ id: 'game-controller', label: 'Game controller', imageUrl: 'articles/game-controller.webp', trueTenthScale: 0.0410349 },
	// 250 mm by 188.6 mm, 1400 px intrinsic
	{ id: 'mammoth-molar', label: 'Mammoth molar', imageUrl: 'articles/mammoth-molar.webp', trueTenthScale: 0.0674916 },
	// 140 mm by 71.7 mm, 1400 px intrinsic
	{ id: 'razor', label: 'Razor', imageUrl: 'articles/razor.webp', trueTenthScale: 0.0377953 },
	// 200 mm by 108.7 mm, 495 px intrinsic
	{ id: 'ankle-ring', label: 'Prisoner\'s ankle ring', imageUrl: 'articles/ankle-ring.webp', trueTenthScale: 0.1527082 },
	// 340 mm by 173.4 mm, 1400 px intrinsic
	{ id: 'wood-grain-console', label: 'Wood-grain console', imageUrl: 'articles/wood-grain-console.webp', trueTenthScale: 0.0917885 },
	// 40 mm by 144.7 mm, 387 px intrinsic
	{ id: 'flashlight', label: 'Flashlight', imageUrl: 'articles/flashlight.webp', trueTenthScale: 0.0390649 },
	// 250 mm by 457.5 mm, 765 px intrinsic
	{ id: 'senoufo-mask', label: 'Senoufo mask', imageUrl: 'articles/senoufo-mask.webp', trueTenthScale: 0.1235140 },
	// 35 mm by 64.4 mm, 536 px intrinsic
	{ id: 'airmens-medal', label: 'Airman\'s medal', imageUrl: 'articles/airmens-medal.webp', trueTenthScale: 0.0246798 },
	// 5.7 m by 4.3116 m, 1400 px intrinsic
	{ id: 'traction-engine', label: 'Traction engine', imageUrl: 'articles/traction-engine.webp', trueTenthScale: 1.5388076 },
	// 250 mm by 192.3 mm, 1400 px intrinsic
	{ id: 'stromatolite', label: 'Stromatolite', imageUrl: 'articles/stromatolite.webp', trueTenthScale: 0.0674916 },
];
