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
	import { Hover, fittingMagnification, imageFactor, imageTop } from './gallery';
	import { Extent } from './geometry';

	let {
		article,
		cellSide,
		focusedCellSide,
		progress,
		magnification,
		engaged,
		onpick,
		onhover,
	}: {
		article: Article;
		/** The square's side right now, which is mid-transition for most of a transition. */
		cellSide: number;
		/** The square's side once true to scale, which is what a pick is measured against. */
		focusedCellSide: number;
		progress: number;
		magnification: number;
		engaged: boolean;
		/** Receives the magnification this article would need to fit its square. */
		onpick: (fitting: number) => void;
		/** Reports what the pointer is over, so the cursor can take this article's scale. */
		onhover: (hover: Hover) => void;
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
	/**
	 * Measured against the focused square rather than the square as it stands now.
	 * A pick made while browsing has to answer "how will this sit once the squares
	 * have grown", and the browsing square is a third of that size.
	 */
	const fitting = $derived(
		fittingMagnification(intrinsic, article.trueTenthScale, focusedCellSide),
	);
	const realWidth = $derived(Article.realWidthMm(article, intrinsic));

	const drawnTop = $derived(imageTop(drawn.height, cellSide, progress));
</script>

<button
	class="tile"
	class:engaged
	type="button"
	aria-label="{article.label}, {formattedLength(realWidth)} wide"
	onclick={() => onpick(fitting)}
	onpointerenter={() => onhover(Hover.of(intrinsic, article.trueTenthScale))}
	onfocus={() => onhover(Hover.of(intrinsic, article.trueTenthScale))}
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
		/* `none` while the gallery is drawing its own hand, otherwise the browser's. */
		cursor: var(--tile-cursor, pointer);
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
