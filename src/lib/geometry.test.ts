import { describe, expect, it } from 'vitest';
import { CSS_PIXELS_PER_MM, Extent, Offset, lerped, millimetres } from './geometry';

describe('Extent', () => {
	it('scales to zero from the neutral extent, whatever the factor', () => {
		expect(Extent.scaled(Extent.zero, 12)).toEqual(Extent.zero);
	});

	it('reports no contain factor for an unmeasured image rather than infinity', () => {
		expect(Extent.containFactor(Extent.zero, Extent.square(500))).toBe(0);
		expect(Extent.containFactor(Extent.of(0, 300), Extent.square(500))).toBe(0);
		expect(Extent.containFactor(Extent.of(300, 0), Extent.square(500))).toBe(0);
	});

	it('contains by the side that runs out first', () => {
		// Wider than tall: the width is what limits it.
		expect(Extent.containFactor(Extent.of(400, 100), Extent.square(200))).toBe(0.5);
		// Taller than wide: the height is what limits it.
		expect(Extent.containFactor(Extent.of(100, 400), Extent.square(200))).toBe(0.5);
	});

	it('fits the contained content inside the box on both axes', () => {
		const content = Extent.of(1272, 520);
		const box = Extent.square(300);
		const fitted = Extent.scaled(content, Extent.containFactor(content, box));

		expect(fitted.width).toBeLessThanOrEqual(box.width + 1e-9);
		expect(fitted.height).toBeLessThanOrEqual(box.height + 1e-9);
		expect(Math.max(fitted.width, fitted.height)).toBeCloseTo(300, 9);
	});

	it('takes the shorter side, zero for the neutral extent', () => {
		expect(Extent.shorterSide(Extent.of(1440, 900))).toBe(900);
		expect(Extent.shorterSide(Extent.zero)).toBe(0);
	});
});

describe('Offset', () => {
	it('returns each end of the interpolation exactly', () => {
		const from = Offset.of(10, 20);
		const to = Offset.of(110, 220);

		expect(Offset.lerped(from, to, 0)).toEqual(from);
		expect(Offset.lerped(from, to, 1)).toEqual(to);
		expect(Offset.lerped(from, to, 0.5)).toEqual(Offset.of(60, 120));
	});

	it('leaves the origin alone when both ends are the origin', () => {
		expect(Offset.lerped(Offset.zero, Offset.zero, 0.4)).toEqual(Offset.zero);
	});
});

describe('physical units', () => {
	it('round-trips millimetres through CSS pixels', () => {
		expect(millimetres(85.6 * CSS_PIXELS_PER_MM)).toBeCloseTo(85.6, 9);
	});

	it('puts one inch at 96 pixels, as CSS defines it', () => {
		expect(25.4 * CSS_PIXELS_PER_MM).toBeCloseTo(96, 9);
	});
});

describe('lerped', () => {
	it('returns each end exactly', () => {
		expect(lerped(4, 10, 0)).toBe(4);
		expect(lerped(4, 10, 1)).toBe(10);
	});
});
