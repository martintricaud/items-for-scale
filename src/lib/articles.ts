import { millimetres, type Extent } from './geometry';

/**
 * The objects on display.
 *
 * `trueTenthScale` is the factor an image's intrinsic size is multiplied by to
 * reach one tenth of the object's real size, so ten times it draws the object at
 * life size. It is a property of the image file, not of the object: reshoot the
 * same chair at twice the resolution and the number halves.
 *
 * Every figure below is `realWidthMm * 96 / 25.4 / 10 / intrinsicWidthPx`. Each
 * image is cropped to its alpha bounding box, so the image's width is the
 * object's width and nothing else. The real width is given in each comment so the
 * number can be checked by hand, and `Article.realWidthMm` recovers it at runtime
 * from the loaded image.
 *
 * Sources and licences are listed in `public/articles/CREDITS.md`. Every file is
 * public domain or CC0.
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
	 * The object's real width, recovered from the image the browser actually
	 * loaded. `0` until the image reports its intrinsic size.
	 */
	realWidthMm: (article: Article, intrinsic: Extent): number =>
		millimetres(intrinsic.width * article.trueTenthScale * 10),
} as const;

/** Ordered by real size, smallest first, so the grid reads as a progression. */
export const articles: readonly Article[] = [
	// 10 mm wide, 1400 px intrinsic
	{ id: 'trimmer-potentiometer', label: 'Trimmer potentiometer', imageUrl: 'articles/trimmer-potentiometer.webp', trueTenthScale: 0.0026997 },
	// 22 mm wide, 529 px intrinsic
	{ id: 'ball-bearing', label: 'Ball bearing', imageUrl: 'articles/ball-bearing.webp', trueTenthScale: 0.0157183 },
	// 25 mm wide, 1234 px intrinsic
	{ id: 'billiard-chalk', label: 'Billiard chalk', imageUrl: 'articles/billiard-chalk.webp', trueTenthScale: 0.0076571 },
	// 25 mm wide, 1166 px intrinsic
	{ id: 'fish-hook', label: 'Fish hook', imageUrl: 'articles/fish-hook.webp', trueTenthScale: 0.0081036 },
	// 35 mm wide, 536 px intrinsic
	{ id: 'airmens-medal', label: 'Airman\'s medal', imageUrl: 'articles/airmens-medal.webp', trueTenthScale: 0.0246798 },
	// 40 mm wide, 1000 px intrinsic
	{ id: 'cpu', label: 'Processor', imageUrl: 'articles/cpu.webp', trueTenthScale: 0.0151181 },
	// 40 mm wide, 1400 px intrinsic
	{ id: 'sewing-needle', label: 'Sewing needle', imageUrl: 'articles/sewing-needle.webp', trueTenthScale: 0.0107987 },
	// 40 mm wide, 387 px intrinsic
	{ id: 'flashlight', label: 'Flashlight', imageUrl: 'articles/flashlight.webp', trueTenthScale: 0.0390649 },
	// 50 mm wide, 592 px intrinsic
	{ id: 'mobile-phone', label: 'Mobile phone', imageUrl: 'articles/mobile-phone.webp', trueTenthScale: 0.0319217 },
	// 50 mm wide, 1400 px intrinsic
	{ id: 'screw', label: 'Screw', imageUrl: 'articles/screw.webp', trueTenthScale: 0.0134983 },
	// 60 mm wide, 236 px intrinsic
	{ id: 'lightbulb', label: 'Light bulb', imageUrl: 'articles/lightbulb.webp', trueTenthScale: 0.0960897 },
	// 65 mm wide, 411 px intrinsic
	{ id: 'cola-bottle', label: 'Cola bottle', imageUrl: 'articles/cola-bottle.webp', trueTenthScale: 0.0597736 },
	// 70 mm wide, 965 px intrinsic
	{ id: 'coral-fossil', label: 'Coral fossil', imageUrl: 'articles/coral-fossil.webp', trueTenthScale: 0.0274163 },
	// 75 mm wide, 439 px intrinsic
	{ id: 'water-bottle', label: 'Water bottle', imageUrl: 'articles/water-bottle.webp', trueTenthScale: 0.0645705 },
	// 75 mm wide, 416 px intrinsic
	{ id: 'badge', label: 'Badge', imageUrl: 'articles/badge.webp', trueTenthScale: 0.0681405 },
	// 76 mm wide, 1114 px intrinsic
	{ id: 'medal', label: 'Prize medal', imageUrl: 'articles/medal.webp', trueTenthScale: 0.0257849 },
	// 78 mm wide, 1014 px intrinsic
	{ id: 'handheld-console', label: 'Handheld games console', imageUrl: 'articles/handheld-console.webp', trueTenthScale: 0.0290733 },
	// 80 mm wide, 682 px intrinsic
	{ id: 'apple', label: 'Apple', imageUrl: 'articles/apple.webp', trueTenthScale: 0.0443346 },
	// 90 mm wide, 1400 px intrinsic
	{ id: 'trilobite', label: 'Trilobite fossil', imageUrl: 'articles/trilobite.webp', trueTenthScale: 0.0242970 },
	// 100 mm wide, 159 px intrinsic
	{ id: 'detergent-bottle', label: 'Detergent bottle', imageUrl: 'articles/detergent-bottle.webp', trueTenthScale: 0.2377061 },
	// 110 mm wide, 1400 px intrinsic
	{ id: 'mouse', label: 'Computer mouse', imageUrl: 'articles/mouse.webp', trueTenthScale: 0.0296963 },
	// 110 mm wide, 1400 px intrinsic
	{ id: 'porcelain-cup', label: 'Porcelain cup', imageUrl: 'articles/porcelain-cup.webp', trueTenthScale: 0.0296963 },
	// 120 mm wide, 567 px intrinsic
	{ id: 'compact-disc', label: 'Compact disc', imageUrl: 'articles/compact-disc.webp', trueTenthScale: 0.0799900 },
	// 120 mm wide, 1045 px intrinsic
	{ id: 'uruk-figure', label: 'Priest-king of Uruk', imageUrl: 'articles/uruk-figure.webp', trueTenthScale: 0.0434013 },
	// 120 mm wide, 1376 px intrinsic
	{ id: 'mango', label: 'Mango', imageUrl: 'articles/mango.webp', trueTenthScale: 0.0329610 },
	// 130 mm wide, 663 px intrinsic
	{ id: 'jewelled-egg', label: 'Jewelled egg', imageUrl: 'articles/jewelled-egg.webp', trueTenthScale: 0.0741084 },
	// 132 mm wide, 1400 px intrinsic
	{ id: 'camera-body', label: 'Camera body', imageUrl: 'articles/camera-body.webp', trueTenthScale: 0.0356355 },
	// 140 mm wide, 1400 px intrinsic
	{ id: 'handheld-media-player', label: 'Handheld media player', imageUrl: 'articles/handheld-media-player.webp', trueTenthScale: 0.0377953 },
	// 140 mm wide, 1400 px intrinsic
	{ id: 'razor', label: 'Razor', imageUrl: 'articles/razor.webp', trueTenthScale: 0.0377953 },
	// 145 mm wide, 704 px intrinsic
	{ id: 'camera-with-lens', label: 'Camera with lens', imageUrl: 'articles/camera-with-lens.webp', trueTenthScale: 0.0778454 },
	// 145 mm wide, 961 px intrinsic
	{ id: 'sunglasses', label: 'Sunglasses', imageUrl: 'articles/sunglasses.webp', trueTenthScale: 0.0570272 },
	// 150 mm wide, 832 px intrinsic
	{ id: 'canteen', label: 'Army canteen', imageUrl: 'articles/canteen.webp', trueTenthScale: 0.0681405 },
	// 150 mm wide, 740 px intrinsic
	{ id: 'rhinoceros-bone', label: 'Woolly rhinoceros bone', imageUrl: 'articles/rhinoceros-bone.webp', trueTenthScale: 0.0766120 },
	// 150 mm wide, 1400 px intrinsic
	{ id: 'pliers', label: 'Pliers', imageUrl: 'articles/pliers.webp', trueTenthScale: 0.0404949 },
	// 152 mm wide, 1400 px intrinsic
	{ id: 'game-controller', label: 'Game controller', imageUrl: 'articles/game-controller.webp', trueTenthScale: 0.0410349 },
	// 160 mm wide, 277 px intrinsic
	{ id: 'climbing-hammer', label: 'Climbing hammer', imageUrl: 'articles/climbing-hammer.webp', trueTenthScale: 0.2183121 },
	// 175 mm wide, 699 px intrinsic
	{ id: 'seven-inch-single', label: '7-inch single', imageUrl: 'articles/seven-inch-single.webp', trueTenthScale: 0.0946234 },
	// 175 mm wide, 984 px intrinsic
	{ id: 'vinyl-single', label: 'Vinyl single', imageUrl: 'articles/vinyl-single.webp', trueTenthScale: 0.0672172 },
	// 180 mm wide, 799 px intrinsic
	{ id: 'mask', label: 'Mask', imageUrl: 'articles/mask.webp', trueTenthScale: 0.0851458 },
	// 200 mm wide, 1307 px intrinsic
	{ id: 'skull', label: 'Animal skull', imageUrl: 'articles/skull.webp', trueTenthScale: 0.0578352 },
	// 200 mm wide, 599 px intrinsic
	{ id: 'halberd', label: 'Halberd', imageUrl: 'articles/halberd.webp', trueTenthScale: 0.1261946 },
	// 200 mm wide, 495 px intrinsic
	{ id: 'ankle-ring', label: 'Prisoner\'s ankle ring', imageUrl: 'articles/ankle-ring.webp', trueTenthScale: 0.1527082 },
	// 200 mm wide, 540 px intrinsic
	{ id: 'bambara-mask', label: 'Bambara mask', imageUrl: 'articles/bambara-mask.webp', trueTenthScale: 0.1399825 },
	// 215 mm wide, 328 px intrinsic
	{ id: 'violin', label: 'Violin', imageUrl: 'articles/violin.webp', trueTenthScale: 0.2477434 },
	// 233 mm wide, 1400 px intrinsic
	{ id: 'rubber-key-computer', label: 'Rubber-key computer', imageUrl: 'articles/rubber-key-computer.webp', trueTenthScale: 0.0629021 },
	// 239 mm wide, 1400 px intrinsic
	{ id: 'hybrid-console', label: 'Hybrid console', imageUrl: 'articles/hybrid-console.webp', trueTenthScale: 0.0645219 },
	// 240 mm wide, 305 px intrinsic
	{ id: 'basketball', label: 'Basketball', imageUrl: 'articles/basketball.webp', trueTenthScale: 0.2974054 },
	// 250 mm wide, 1400 px intrinsic
	{ id: 'stromatolite', label: 'Stromatolite', imageUrl: 'articles/stromatolite.webp', trueTenthScale: 0.0674916 },
	// 250 mm wide, 1400 px intrinsic
	{ id: 'mammoth-molar', label: 'Mammoth molar', imageUrl: 'articles/mammoth-molar.webp', trueTenthScale: 0.0674916 },
	// 250 mm wide, 1400 px intrinsic
	{ id: 'iron-hat', label: 'Iron hat', imageUrl: 'articles/iron-hat.webp', trueTenthScale: 0.0674916 },
	// 250 mm wide, 765 px intrinsic
	{ id: 'senoufo-mask', label: 'Senoufo mask', imageUrl: 'articles/senoufo-mask.webp', trueTenthScale: 0.1235140 },
	// 250 mm wide, 1400 px intrinsic
	{ id: 'vernier-caliper', label: 'Vernier caliper', imageUrl: 'articles/vernier-caliper.webp', trueTenthScale: 0.0674916 },
	// 300 mm wide, 940 px intrinsic
	{ id: 'sling-bag', label: 'Sling bag', imageUrl: 'articles/sling-bag.webp', trueTenthScale: 0.1206232 },
	// 324 mm wide, 433 px intrinsic
	{ id: 'electric-guitar', label: 'Electric guitar', imageUrl: 'articles/electric-guitar.webp', trueTenthScale: 0.2828099 },
	// 330 mm wide, 1400 px intrinsic
	{ id: 'turntable', label: 'Turntable', imageUrl: 'articles/turntable.webp', trueTenthScale: 0.0890889 },
	// 340 mm wide, 1400 px intrinsic
	{ id: 'wood-grain-console', label: 'Wood-grain console', imageUrl: 'articles/wood-grain-console.webp', trueTenthScale: 0.0917885 },
	// 400 mm wide, 1055 px intrinsic
	{ id: 'monitor', label: 'Monitor', imageUrl: 'articles/monitor.webp', trueTenthScale: 0.1432996 },
	// 400 mm wide, 640 px intrinsic
	{ id: 'running-shorts', label: 'Running shorts', imageUrl: 'articles/running-shorts.webp', trueTenthScale: 0.2362205 },
	// 400 mm wide, 421 px intrinsic
	{ id: 'camisole', label: 'Camisole', imageUrl: 'articles/camisole.webp', trueTenthScale: 0.3591000 },
	// 404 mm wide, 1400 px intrinsic
	{ id: 'home-computer', label: 'Home computer', imageUrl: 'articles/home-computer.webp', trueTenthScale: 0.1090664 },
	// 440 mm wide, 1400 px intrinsic
	{ id: 'keyboard', label: 'Keyboard', imageUrl: 'articles/keyboard.webp', trueTenthScale: 0.1187852 },
	// 500 mm wide, 266 px intrinsic
	{ id: 'cash-register', label: 'Cash register', imageUrl: 'articles/cash-register.webp', trueTenthScale: 0.7104375 },
	// 600 mm wide, 546 px intrinsic
	{ id: 'dry-suit', label: 'Dry suit', imageUrl: 'articles/dry-suit.webp', trueTenthScale: 0.4153327 },
	// 850 mm wide, 633 px intrinsic
	{ id: 'harp', label: 'Concert harp', imageUrl: 'articles/harp.webp', trueTenthScale: 0.5075195 },
	// 890 mm wide, 1400 px intrinsic
	{ id: 'crossbow', label: 'Crossbow', imageUrl: 'articles/crossbow.webp', trueTenthScale: 0.2402700 },
	// 900 mm wide, 775 px intrinsic
	{ id: 'cot', label: 'Bedside cot', imageUrl: 'articles/cot.webp', trueTenthScale: 0.4389129 },
	// 1.8 m wide, 217 px intrinsic
	{ id: 'beach-umbrella', label: 'Beach umbrella', imageUrl: 'articles/beach-umbrella.webp', trueTenthScale: 3.1350920 },
	// 2.5 m wide, 1179 px intrinsic
	{ id: 'road-roller', label: 'Road roller', imageUrl: 'articles/road-roller.webp', trueTenthScale: 0.8014265 },
	// 2.8 m wide, 954 px intrinsic
	{ id: 'vintage-car', label: 'Vintage car', imageUrl: 'articles/vintage-car.webp', trueTenthScale: 1.1092953 },
	// 3.9 m wide, 1400 px intrinsic
	{ id: 'forklift', label: 'Forklift', imageUrl: 'articles/forklift.webp', trueTenthScale: 1.0528684 },
	// 4.6 m wide, 1400 px intrinsic
	{ id: 'sports-car', label: 'Sports car', imageUrl: 'articles/sports-car.webp', trueTenthScale: 1.2418448 },
	// 5.7 m wide, 1400 px intrinsic
	{ id: 'traction-engine', label: 'Traction engine', imageUrl: 'articles/traction-engine.webp', trueTenthScale: 1.5388076 },
	// 9.5 m wide, 1400 px intrinsic
	{ id: 'cement-mixer', label: 'Cement mixer', imageUrl: 'articles/cement-mixer.webp', trueTenthScale: 2.5646794 },
];
