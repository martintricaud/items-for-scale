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
	// 25 mm wide, 1234 px intrinsic
	{ id: 'billiard-chalk', label: 'Billiard chalk', imageUrl: 'articles/billiard-chalk.webp', trueTenthScale: 0.0076571 },
	// 35 mm wide, 536 px intrinsic
	{ id: 'airmens-medal', label: 'Airman\'s medal', imageUrl: 'articles/airmens-medal.webp', trueTenthScale: 0.0246798 },
	// 40 mm wide, 1000 px intrinsic
	{ id: 'cpu', label: 'Processor', imageUrl: 'articles/cpu.webp', trueTenthScale: 0.0151181 },
	// 45 mm wide, 960 px intrinsic
	{ id: 'dreamcast-vmu', label: 'Memory card display', imageUrl: 'articles/dreamcast-vmu.webp', trueTenthScale: 0.0177165 },
	// 50 mm wide, 592 px intrinsic
	{ id: 'mobile-phone', label: 'Mobile phone', imageUrl: 'articles/mobile-phone.webp', trueTenthScale: 0.0319217 },
	// 60 mm wide, 236 px intrinsic
	{ id: 'lightbulb', label: 'Light bulb', imageUrl: 'articles/lightbulb.webp', trueTenthScale: 0.0960897 },
	// 65 mm wide, 411 px intrinsic
	{ id: 'cola-bottle', label: 'Cola bottle', imageUrl: 'articles/cola-bottle.webp', trueTenthScale: 0.0597736 },
	// 75 mm wide, 439 px intrinsic
	{ id: 'water-bottle', label: 'Water bottle', imageUrl: 'articles/water-bottle.webp', trueTenthScale: 0.0645705 },
	// 75 mm wide, 416 px intrinsic
	{ id: 'badge', label: 'Badge', imageUrl: 'articles/badge.webp', trueTenthScale: 0.0681405 },
	// 76 mm wide, 1114 px intrinsic
	{ id: 'medal', label: 'Prize medal', imageUrl: 'articles/medal.webp', trueTenthScale: 0.0257849 },
	// 78 mm wide, 1014 px intrinsic
	{ id: 'handheld-console', label: 'Handheld games console', imageUrl: 'articles/handheld-console.webp', trueTenthScale: 0.0290733 },
	// 80 mm wide, 210 px intrinsic
	{ id: 'apple', label: 'Apple', imageUrl: 'articles/apple.webp', trueTenthScale: 0.1439820 },
	// 110 mm wide, 1400 px intrinsic
	{ id: 'mouse', label: 'Computer mouse', imageUrl: 'articles/mouse.webp', trueTenthScale: 0.0296963 },
	// 120 mm wide, 567 px intrinsic
	{ id: 'compact-disc', label: 'Compact disc', imageUrl: 'articles/compact-disc.webp', trueTenthScale: 0.0799900 },
	// 132 mm wide, 1400 px intrinsic
	{ id: 'camera-body', label: 'Camera body', imageUrl: 'articles/camera-body.webp', trueTenthScale: 0.0356355 },
	// 134 mm wide, 1400 px intrinsic
	{ id: 'dual-screen-handheld', label: 'Dual-screen handheld', imageUrl: 'articles/dual-screen-handheld.webp', trueTenthScale: 0.0361755 },
	// 145 mm wide, 704 px intrinsic
	{ id: 'camera-with-lens', label: 'Camera with lens', imageUrl: 'articles/camera-with-lens.webp', trueTenthScale: 0.0778454 },
	// 149 mm wide, 1400 px intrinsic
	{ id: 'folding-handheld', label: 'Folding handheld', imageUrl: 'articles/folding-handheld.webp', trueTenthScale: 0.0402250 },
	// 150 mm wide, 808 px intrinsic
	{ id: 'canteen', label: 'Army canteen', imageUrl: 'articles/canteen.webp', trueTenthScale: 0.0701645 },
	// 152 mm wide, 1400 px intrinsic
	{ id: 'game-controller', label: 'Game controller', imageUrl: 'articles/game-controller.webp', trueTenthScale: 0.0410349 },
	// 160 mm wide, 1188 px intrinsic
	{ id: 'gamepad', label: 'Gamepad', imageUrl: 'articles/gamepad.webp', trueTenthScale: 0.0509027 },
	// 165 mm wide, 1344 px intrinsic
	{ id: 'controller-with-screen', label: 'Controller with screen', imageUrl: 'articles/controller-with-screen.webp', trueTenthScale: 0.0464004 },
	// 175 mm wide, 699 px intrinsic
	{ id: 'seven-inch-single', label: '7-inch single', imageUrl: 'articles/seven-inch-single.webp', trueTenthScale: 0.0946234 },
	// 175 mm wide, 984 px intrinsic
	{ id: 'vinyl-single', label: 'Vinyl single', imageUrl: 'articles/vinyl-single.webp', trueTenthScale: 0.0672172 },
	// 180 mm wide, 799 px intrinsic
	{ id: 'mask', label: 'Mask', imageUrl: 'articles/mask.webp', trueTenthScale: 0.0851458 },
	// 200 mm wide, 1400 px intrinsic
	{ id: 'cartridge-console', label: 'Cartridge console', imageUrl: 'articles/cartridge-console.webp', trueTenthScale: 0.0539933 },
	// 200 mm wide, 1400 px intrinsic
	{ id: 'palmtop-computer', label: 'Palmtop computer', imageUrl: 'articles/palmtop-computer.webp', trueTenthScale: 0.0539933 },
	// 200 mm wide, 519 px intrinsic
	{ id: 'pincers', label: 'Pincers', imageUrl: 'articles/pincers.webp', trueTenthScale: 0.1456465 },
	// 239 mm wide, 1400 px intrinsic
	{ id: 'hybrid-console', label: 'Hybrid console', imageUrl: 'articles/hybrid-console.webp', trueTenthScale: 0.0645219 },
	// 240 mm wide, 308 px intrinsic
	{ id: 'basketball', label: 'Basketball', imageUrl: 'articles/basketball.webp', trueTenthScale: 0.2945086 },
	// 260 mm wide, 796 px intrinsic
	{ id: 'disc-console', label: 'Disc console', imageUrl: 'articles/disc-console.webp', trueTenthScale: 0.1234519 },
	// 260 mm wide, 1400 px intrinsic
	{ id: 'handheld-tv-console', label: 'Handheld console', imageUrl: 'articles/handheld-tv-console.webp', trueTenthScale: 0.0701912 },
	// 280 mm wide, 1400 px intrinsic
	{ id: 'home-console', label: 'Home console', imageUrl: 'articles/home-console.webp', trueTenthScale: 0.0755906 },
	// 285 mm wide, 1400 px intrinsic
	{ id: 'handheld-widescreen', label: 'Widescreen handheld', imageUrl: 'articles/handheld-widescreen.webp', trueTenthScale: 0.0769404 },
	// 290 mm wide, 1400 px intrinsic
	{ id: 'slim-console', label: 'Slim console', imageUrl: 'articles/slim-console.webp', trueTenthScale: 0.0782902 },
	// 294 mm wide, 1400 px intrinsic
	{ id: 'portable-computer', label: 'Portable computer', imageUrl: 'articles/portable-computer.webp', trueTenthScale: 0.0793701 },
	// 295 mm wide, 1400 px intrinsic
	{ id: 'white-console', label: 'White console', imageUrl: 'articles/white-console.webp', trueTenthScale: 0.0796400 },
	// 300 mm wide, 128 px intrinsic
	{ id: 'wall-clock', label: 'Wall clock', imageUrl: 'articles/wall-clock.webp', trueTenthScale: 0.8858268 },
	// 300 mm wide, 877 px intrinsic
	{ id: 'greek-vase', label: 'Greek vase', imageUrl: 'articles/greek-vase.webp', trueTenthScale: 0.1292883 },
	// 300 mm wide, 656 px intrinsic
	{ id: 'bucket', label: 'Bucket', imageUrl: 'articles/bucket.webp', trueTenthScale: 0.1728442 },
	// 300 mm wide, 1400 px intrinsic
	{ id: 'arcade-stick', label: 'Arcade stick', imageUrl: 'articles/arcade-stick.webp', trueTenthScale: 0.0809899 },
	// 301 mm wide, 1147 px intrinsic
	{ id: 'tower-console', label: 'Tower console', imageUrl: 'articles/tower-console.webp', trueTenthScale: 0.0991838 },
	// 330 mm wide, 1400 px intrinsic
	{ id: 'turntable', label: 'Turntable', imageUrl: 'articles/turntable.webp', trueTenthScale: 0.0890889 },
	// 340 mm wide, 1400 px intrinsic
	{ id: 'wood-grain-console', label: 'Wood-grain console', imageUrl: 'articles/wood-grain-console.webp', trueTenthScale: 0.0917885 },
	// 350 mm wide, 105 px intrinsic
	{ id: 'amphora', label: 'Amphora', imageUrl: 'articles/amphora.webp', trueTenthScale: 1.2598425 },
	// 350 mm wide, 1242 px intrinsic
	{ id: 'hatchet', label: 'Hatchet', imageUrl: 'articles/hatchet.webp', trueTenthScale: 0.1065084 },
	// 350 mm wide, 1400 px intrinsic
	{ id: 'ladle', label: 'Ladle', imageUrl: 'articles/ladle.webp', trueTenthScale: 0.0944882 },
	// 350 mm wide, 1400 px intrinsic
	{ id: 'console-with-keypad', label: 'Console with keypad', imageUrl: 'articles/console-with-keypad.webp', trueTenthScale: 0.0944882 },
	// 400 mm wide, 1389 px intrinsic
	{ id: 'all-in-one-computer', label: 'All-in-one computer', imageUrl: 'articles/all-in-one-computer.webp', trueTenthScale: 0.1088417 },
	// 400 mm wide, 1055 px intrinsic
	{ id: 'monitor', label: 'Monitor', imageUrl: 'articles/monitor.webp', trueTenthScale: 0.1432996 },
	// 400 mm wide, 930 px intrinsic
	{ id: 'mill', label: 'Bench mill', imageUrl: 'articles/mill.webp', trueTenthScale: 0.1625603 },
	// 404 mm wide, 1400 px intrinsic
	{ id: 'home-computer', label: 'Home computer', imageUrl: 'articles/home-computer.webp', trueTenthScale: 0.1090664 },
	// 440 mm wide, 1400 px intrinsic
	{ id: 'keyboard', label: 'Keyboard', imageUrl: 'articles/keyboard.webp', trueTenthScale: 0.1187852 },
	// 450 mm wide, 134 px intrinsic
	{ id: 'tuba', label: 'Tuba', imageUrl: 'articles/tuba.webp', trueTenthScale: 1.2692443 },
	// 500 mm wide, 1400 px intrinsic
	{ id: 'crossbow', label: 'Crossbow', imageUrl: 'articles/crossbow.webp', trueTenthScale: 0.1349831 },
	// 500 mm wide, 266 px intrinsic
	{ id: 'cash-register', label: 'Cash register', imageUrl: 'articles/cash-register.webp', trueTenthScale: 0.7104375 },
	// 950 mm wide, 633 px intrinsic
	{ id: 'harp', label: 'Concert harp', imageUrl: 'articles/harp.webp', trueTenthScale: 0.5672277 },
	// 1.1 m wide, 1400 px intrinsic
	{ id: 'forklift', label: 'Forklift', imageUrl: 'articles/forklift.webp', trueTenthScale: 0.2969629 },
	// 4.9 m wide, 882 px intrinsic
	{ id: 'car', label: 'Car', imageUrl: 'articles/car.webp', trueTenthScale: 2.0997375 },
];
