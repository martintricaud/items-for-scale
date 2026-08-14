<script module lang="ts">
	/** A real length, written the way a tape measure would read it. */
	const formattedLength = (mm: number): string =>
		mm >= 1000
			? `${(mm / 1000).toFixed(2)} m`
			: mm >= 10
				? `${(mm / 10).toFixed(1)} cm`
				: `${mm.toFixed(1)} mm`;
</script>

<script lang="ts">
	import { Article } from './articles';
	import { fittingMagnification, imageFactor } from './gallery';
	import { Extent } from './geometry';

	let {
		article,
		cellSide,
		progress,
		magnification,
		engaged,
		onpick,
	}: {
		article: Article;
		cellSide: number;
		progress: number;
		magnification: number;
		engaged: boolean;
		/** Receives the magnification at which this article would exactly fill its square. */
		onpick: (fitting: number) => void;
	} = $props();

	/** Both stay 0 until the image loads, which `Extent.containFactor` reads as "nothing to draw". */
	let naturalWidth = $state(0);
	let naturalHeight = $state(0);

	const intrinsic = $derived(Extent.of(naturalWidth, naturalHeight));
	const drawn = $derived(
		Extent.scaled(
			intrinsic,
			imageFactor(intrinsic, article.trueTenthScale, cellSide, progress, magnification),
		),
	);
	const fitting = $derived(fittingMagnification(intrinsic, article.trueTenthScale, cellSide));
	const realWidth = $derived(Article.realWidthMm(article, intrinsic));

	/**
	 * The image's top edge inside its square: centred while browsing, standing on
	 * the square's bottom edge at full progress.
	 *
	 * This is set explicitly rather than left to grid alignment, because grid
	 * `place-items: center` falls back to top alignment for an item taller than
	 * its cell, which is exactly the case true-to-scale mode creates. An image
	 * taller than its square gets a negative top and is clipped along the top edge
	 * only, so the object still meets the bottom edge.
	 */
	const drawnTop = $derived(((cellSide - drawn.height) * (1 + progress)) / 2);
</script>

<button
	class="tile"
	class:engaged
	type="button"
	aria-label="{article.label}, {formattedLength(realWidth)} wide"
	onclick={() => onpick(fitting)}
>
	<img
		src={article.imageUrl}
		alt={article.label}
		style:width="{drawn.width}px"
		style:height="{drawn.height}px"
		style:top="{drawnTop}px"
		bind:naturalWidth
		bind:naturalHeight
	/>

	<span class="caption" style:opacity={progress}>
		<span>{article.label}</span>
		<span class="measure">{formattedLength(realWidth)}</span>
	</span>
</button>

<style>
	.tile {
		position: relative;
		display: grid;
		place-items: center;
		inline-size: var(--cell-side);
		block-size: var(--cell-side);
		/* Grid items default to `min-*: auto`, which lets an oversized image push
		   its own track wider. Zeroing it keeps every square exactly equal. */
		min-inline-size: 0;
		min-block-size: 0;
		padding: 0;
		border: none;
		border-radius: 3px;
		/* Clips any image whose true-to-scale size overflows the square. */
		overflow: hidden;
		background: var(--tile-surface);
		color: inherit;
		cursor: pointer;
		transition: background-color 240ms ease;
	}

	.tile:hover,
	.tile:focus-visible {
		background: var(--tile-surface-raised);
	}

	.tile:focus-visible {
		outline: 2px solid var(--ink);
		outline-offset: 2px;
	}

	.tile.engaged {
		background: var(--tile-surface-raised);
	}

	/*
	 * Placed explicitly rather than by grid alignment, which resolves `center` to
	 * top alignment once an item is taller than its cell. `top` carries the
	 * vertical placement; the horizontal half stays centred at every size.
	 */
	img {
		position: absolute;
		inset-inline-start: 50%;
		translate: -50% 0;
		/* The default `max-width: 100%` would silently cap the true-to-scale size. */
		max-inline-size: none;
		max-block-size: none;
		display: block;
	}

	/* Sits at the top: at full progress the object stands on the bottom edge. */
	.caption {
		position: absolute;
		inset-inline: 0;
		inset-block-start: 0;
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.6rem 0.75rem;
		font-size: 0.75rem;
		letter-spacing: 0.02em;
		background: linear-gradient(color-mix(in oklab, var(--page) 88%, transparent), transparent);
		pointer-events: none;
	}

	.measure {
		font-variant-numeric: tabular-nums;
		color: var(--ink-muted);
	}

	@media (prefers-reduced-motion: reduce) {
		.tile {
			transition: none;
		}
	}
</style>
