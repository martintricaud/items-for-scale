<script module lang="ts">
	/** The unit a tape measure would read a length of this size in. */
	const unitFor = (mm: number): { readonly per: number; readonly name: string } =>
		mm >= 1000 ? { per: 1000, name: 'm' } : mm >= 10 ? { per: 10, name: 'cm' } : { per: 1, name: 'mm' };

	/**
	 * Both dimensions, in one unit chosen from the larger of the two, so a shape
	 * like a pencil reads `17.5 × 0.8 cm` rather than mixing centimetres with
	 * millimetres across the multiplication sign.
	 */
	const formattedExtent = (extent: Extent): string => {
		const { per, name } = unitFor(Math.max(extent.width, extent.height));
		const figure = (mm: number): string => (mm / per).toFixed(per === 1000 ? 2 : 1);
		return `${figure(extent.width)} × ${figure(extent.height)} ${name}`;
	};

	/** The same, in words, for a screen reader that would read `×` as a letter. */
	const spokenExtent = (extent: Extent): string => {
		const { per, name } = unitFor(Math.max(extent.width, extent.height));
		const spelled = { m: 'metres', cm: 'centimetres', mm: 'millimetres' }[name] ?? name;
		const figure = (mm: number): string => (mm / per).toFixed(per === 1000 ? 2 : 1);
		return `${figure(extent.width)} by ${figure(extent.height)} ${spelled}`;
	};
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
	const realExtent = $derived(Article.realExtentMm(article, intrinsic));

	const drawnTop = $derived(imageTop(drawn.height, cellSide, progress));
</script>

<button
	class="tile"
	class:engaged
	type="button"
	aria-label="{article.label}, {spokenExtent(realExtent)}"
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

	<!-- The name always shows; the dimensions fade in as the article reaches true scale. -->
	<span class="caption">
		<span class="name">{article.label}</span>
		<!-- Out of the layout while fully hidden, so it takes no room from the name. -->
		<span
			class="measure"
			style:opacity={progress}
			style:display={progress > 0 ? undefined : 'none'}>{formattedExtent(realExtent)}</span
		>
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
		/* Clips any image whose true-to-scale size overflows the square. */
		overflow: hidden;
		background: var(--tile-surface);
		color: inherit;
		/* `none` while the gallery is drawing its own hand, otherwise the browser's. */
		cursor: var(--tile-cursor, pointer);
		transition: background-color 240ms ease;
	}

	/*
	 * The 1px edge is a layer over the whole square, not a border, so the square's
	 * inner size stays the cell side. It comes after the image and the caption in
	 * the markup, so it is painted over both and stays visible where they touch
	 * the edge.
	 */
	.tile::after {
		content: '';
		position: absolute;
		inset: 0;
		border: 1px solid var(--rule);
		pointer-events: none;
	}

	.tile:hover,
	.tile:focus-visible {
		background: var(--tile-surface-raised);
	}

	.tile:focus-visible {
		outline: 2px solid var(--ink);
		outline-offset: 2px;
	}

	/* The picked object stands directly on the page. Keyboard focus still shows its ring. */
	.tile.engaged {
		background: none;
	}

	.tile.engaged::after {
		content: none;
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
		align-items: start;
		gap: 1rem;
		font-family: 'VT323', ui-monospace, monospace;
		font-size: 1.25rem;
		line-height: 1;
		/* The tile is a button, which centres its text. */
		text-align: start;
		white-space: nowrap;
		pointer-events: none;
	}

	/* Each string sits on its own patch of page colour, so it stays legible over a
	   dark object without covering the whole top of the square. */
	.caption > span {
		padding: 0.15rem 0.35rem;
		border: 1px solid var(--rule);
		background: var(--page);
	}

	/* One line always; a name longer than its square ends in an ellipsis. */
	.name {
		min-inline-size: 0;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.measure {
		flex-shrink: 0;
		color: var(--ink-muted);
	}

	@media (prefers-reduced-motion: reduce) {
		.tile {
			transition: none;
		}
	}
</style>
