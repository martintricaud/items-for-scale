<script lang="ts">
	import { cubicOut } from 'svelte/easing';
	import { Tween } from 'svelte/motion';
	import { MediaQuery } from 'svelte/reactivity';
	import { PressedKeys } from 'runed';
	import ArticleTile from './ArticleTile.svelte';
	import { articles } from './articles';
	import {
		Focus,
		HAND_FILL_PATH,
		HAND_FINGERTIP,
		HAND_GRID,
		HAND_OUTLINE_PATH,
		HAND_VIEW_BOX,
		HAND_WIDTH_MM,
		Hover,
		galleryLayout,
		pixelsPerMillimetre,
		scrollSlack,
	} from './gallery';
	import { Extent, Offset } from './geometry';

	const TRANSITION_MS = 720;

	const reducedMotion = new MediaQuery('prefers-reduced-motion: reduce');

	let viewportWidth = $state(0);
	let viewportHeight = $state(0);
	/** Grows when the hint wraps under the title; the scroller starts below it. */
	let headerHeight = $state(0);
	let scroller: HTMLDivElement | undefined = $state();

	let focus = $state(Focus.released);

	/**
	 * The two scroll offsets the transition runs between. `steering` says whether
	 * the app is currently writing the scroll offset; once a transition settles it
	 * goes false and the container is the user's to scroll.
	 */
	let browsedAnchor = $state(Offset.zero);
	let focusedAnchor = $state(Offset.zero);
	let steering = $state(false);

	const progress = new Tween(0, { duration: TRANSITION_MS, easing: cubicOut });

	/**
	 * One multiplier over every article's true-to-scale size. It starts at 1, where
	 * each article is at its physical size, and drops when the reader picks a
	 * clipped article, which pulls the whole grid down by that one factor so the
	 * article fits its square and every comparison between articles survives.
	 */
	const magnification = new Tween(1, { duration: TRANSITION_MS, easing: cubicOut });

	const viewport = $derived(Extent.of(viewportWidth, viewportHeight));
	const layout = $derived(galleryLayout(viewport, articles.length, focus, progress.current));
	const browsedLayout = $derived(galleryLayout(viewport, articles.length, focus, 0));
	const focusedLayout = $derived(galleryLayout(viewport, articles.length, focus, 1));
	const steeredOffset = $derived(Offset.lerped(browsedAnchor, focusedAnchor, progress.current));

	/**
	 * Holding command replaces the pointer with a hand drawn at the scale of
	 * whatever it is over, which says how big that thing is before you click it.
	 * Released, the browser's own hand comes back and the gallery behaves normally.
	 */
	const keys = new PressedKeys();
	const measuring = $derived(keys.has('meta'));

	let hover = $state(Hover.none);
	let pointer = $state(Offset.zero);

	/**
	 * Tracked whether or not command is held, so the hand is already the right size
	 * the instant it appears, and so moving between tiles eases rather than jumps.
	 */
	const handScale = Tween.of(
		() => pixelsPerMillimetre(hover, layout.cellSide, progress.current, magnification.current),
		{ duration: 200, easing: cubicOut },
	);
	const slack = $derived(scrollSlack(viewport, articles.length, layout, steeredOffset));

	/**
	 * The grid grows and the container scrolls on the same clock. Native smooth
	 * scrolling cannot do this, because it aims at a fixed offset while the tile
	 * it is aiming at is still changing size.
	 */
	$effect(() => {
		if (!steering || scroller === undefined) return;
		scroller.scrollLeft = steeredOffset.x;
		scroller.scrollTop = steeredOffset.y;
	});

	const currentOffset = (element: HTMLElement): Offset =>
		Offset.of(element.scrollLeft, element.scrollTop);

	const transition = $derived({ duration: reducedMotion.current ? 0 : TRANSITION_MS });

	async function engageArticle(index: number, fitting: number): Promise<void> {
		if (scroller === undefined) return;

		// Already true to scale: the tiles are not resizing, so the browser's own
		// smooth scrolling is aiming at a target that will not move.
		if (focus.engaged) {
			focus = Focus.engagedAt(index);
			scroller.scrollTo({
				left: focusedLayout.centeredOffset.x,
				top: focusedLayout.centeredOffset.y,
				behavior: reducedMotion.current ? 'instant' : 'smooth',
			});
			return;
		}

		browsedAnchor = currentOffset(scroller);
		focus = Focus.engagedAt(index);
		focusedAnchor = focusedLayout.centeredOffset;
		steering = true;
		// Arriving from the grid obeys the same rule as a pick made once there: the
		// article arrives at its physical size unless that overflows the square, in
		// which case it arrives filling the square. Arriving at physical size
		// unconditionally is what used to deliver a clipped article to a reader who
		// had not asked to zoom into anything. Instant, because at progress 0 the
		// magnification has no effect on anything drawn.
		void magnification.set(reachable(fitting), { duration: 0 });
		await progress.set(1, transition);
		steering = false;
	}

	/** Falls back to physical size when the image has not reported its size yet. */
	const reachable = (fitting: number): number =>
		Number.isFinite(fitting) && fitting > 0 ? fitting : 1;

	async function releaseFocus(): Promise<void> {
		if (scroller === undefined || !focus.engaged) return;

		focusedAnchor = currentOffset(scroller);
		focus = Focus.releasedFrom(focus);
		browsedAnchor = browsedLayout.centeredOffset;
		steering = true;
		await progress.set(0, transition);
		steering = false;
		// Only once the tiles are back to browse size, where it cannot be seen.
		void magnification.set(1, { duration: 0 });
	}

	/**
	 * While true to scale, a click on any article rescales the whole grid by the one
	 * factor that brings that article to the smaller of its physical size and
	 * `PICKED_FILL` of its square, and centres on it. One factor over every article
	 * means the sizes stay comparable however far the grid has been rescaled. No
	 * click ever leaves true-to-scale mode; only the button, a pinch inwards, and
	 * Escape do that.
	 */
	function pickArticle(index: number, fitting: number): void {
		if (!focus.engaged) {
			void engageArticle(index, fitting);
			return;
		}

		// Infinite when the image has not reported its intrinsic size, and there is
		// no size to scale it to until it does.
		if (Number.isFinite(fitting) && fitting > 0) void magnification.set(fitting, transition);
		if (focus.index !== index) void engageArticle(index, fitting);
	}

	function handleKey(event: KeyboardEvent): void {
		if (event.key === 'Escape') void releaseFocus();
	}

	/**
	 * How much a pinch has to travel inwards before it leaves true-to-scale mode,
	 * as a fraction of the distance between the two fingers. Small enough to feel
	 * responsive, large enough that an unsteady two-finger scroll does not trip it.
	 */
	const PINCH_OUT_RATIO = 0.14;

	/** Accumulated zoom-out of the pinch in progress, in the same fraction. */
	let pinchedOut = $state(0);
	/** Distance between the two fingers when the current touch pinch started. */
	let pinchSpread = $state(0);

	/** A trackpad pinch reaches the page as a wheel event holding the control key. */
	function handleWheel(event: WheelEvent): void {
		if (!event.ctrlKey) return;
		// Otherwise the browser zooms the whole page instead.
		event.preventDefault();
		if (!focus.engaged) return;

		pinchedOut = Math.max(0, pinchedOut + event.deltaY / 100);
		if (pinchedOut > PINCH_OUT_RATIO) {
			pinchedOut = 0;
			void releaseFocus();
		}
	}

	const spreadOf = (touches: TouchList): number => {
		const [first, second] = [touches.item(0), touches.item(1)];
		return first === null || second === null
			? 0
			: Math.hypot(first.clientX - second.clientX, first.clientY - second.clientY);
	};

	function handleTouchStart(event: TouchEvent): void {
		pinchSpread = event.touches.length === 2 ? spreadOf(event.touches) : 0;
	}

	function handleTouchMove(event: TouchEvent): void {
		if (pinchSpread <= 0 || event.touches.length !== 2 || !focus.engaged) return;

		if (spreadOf(event.touches) < pinchSpread * (1 - PINCH_OUT_RATIO)) {
			pinchSpread = 0;
			void releaseFocus();
		}
	}
</script>

<svelte:window onkeydown={handleKey} />

<div
	class="scroller"
	class:engaged={focus.engaged}
	class:measuring
	bind:this={scroller}
	bind:clientWidth={viewportWidth}
	bind:clientHeight={viewportHeight}
	style:inset-block-start={headerHeight > 0 ? `${headerHeight}px` : undefined}
	onpointerleave={() => (hover = Hover.none)}
	role="group"
	aria-label="Objects, ordered by size"
	onwheel={handleWheel}
	ontouchstart={handleTouchStart}
	ontouchmove={handleTouchMove}
	ontouchend={() => (pinchSpread = 0)}
	onpointermove={(event) => (pointer = Offset.of(event.clientX, event.clientY))}
	style:--cell-side="{layout.cellSide}px"
	style:--gap="{layout.gap}px"
	style:--pad-x="{layout.padding.x}px"
	style:--pad-y="{layout.padding.y}px"
	style:--slack-x="{slack.x}px"
	style:--slack-y="{slack.y}px"
	style:--columns={layout.columnCount}
>
	<div class="grid">
		{#each articles as article, index (article.id)}
			<ArticleTile
				{article}
				cellSide={layout.cellSide}
				focusedCellSide={focusedLayout.cellSide}
				progress={progress.current}
				magnification={magnification.current}
				engaged={focus.engaged && focus.index === index}
				onpick={(fitting) => pickArticle(index, fitting)}
				onhover={(next) => (hover = next)}
			/>
		{/each}
	</div>
</div>

<!--
	The cursor. Its viewBox is measured in millimetres, so one viewBox unit is one
	millimetre of real hand and the whole thing scales by `handScale` alone. The
	fingertip sits at (36, 4), which is subtracted so it lands on the pointer.
-->
{#if measuring && handScale.current > 0}
	{@const handWidth = HAND_WIDTH_MM * handScale.current}
	{@const unit = handWidth / HAND_GRID.width}
	<svg
		class="hand"
		width={handWidth}
		height={HAND_GRID.height * unit}
		viewBox={HAND_VIEW_BOX}
		aria-hidden="true"
		shape-rendering="crispEdges"
		style:left="{pointer.x}px"
		style:top="{pointer.y}px"
		style:translate="{-HAND_FINGERTIP.x * unit}px {-HAND_FINGERTIP.y * unit}px"
	>
		<path d={HAND_OUTLINE_PATH} fill="#111" />
		<path d={HAND_FILL_PATH} fill="#fff" />
	</svg>
{/if}

<header bind:offsetHeight={headerHeight} style:--release-progress={progress.current}>
	<h1>ITEMS FOR S(C)ALE</h1>
	<p>Pick an object to see it at its real size.</p>
	<button
		class="release"
		type="button"
		style:pointer-events={focus.engaged ? 'auto' : 'none'}
		onclick={() => void releaseFocus()}
		aria-label="Back to the grid"
		title="Back to the grid"
	>
		←
	</button>
</header>

<style>
	.scroller {
		position: fixed;
		/* Below the header, so the layout measures only the area the tiles can use.
		   The markup replaces this top edge with the header's measured height. */
		inset: var(--header-block-size) 0 0 0;
		overflow: auto;
		overscroll-behavior: contain;
		/* Panning stays with the container; pinching is handled in script. */
		touch-action: pan-x pan-y;
	}

	/* Read by ArticleTile, so the tiles give up the browser's hand only while the
	   gallery is drawing its own. */
	.scroller.measuring {
		--tile-cursor: none;
	}

	/*
	 * Every track is a fixed length and every row is the same fixed length, so the
	 * grid stays a true grid at every point of the transition: equal squares,
	 * equal gaps, whatever the images inside them do.
	 */
	.grid {
		display: grid;
		grid-template-columns: repeat(var(--columns), var(--cell-side));
		grid-auto-rows: var(--cell-side);
		gap: var(--gap);
		padding: var(--pad-y) var(--pad-x);
		/* Trailing space only. It lengthens the scroll range; it moves no tile. */
		padding-inline-end: calc(var(--pad-x) + var(--slack-x));
		padding-block-end: calc(var(--pad-y) + var(--slack-y));
		inline-size: max-content;
	}

	header {
		position: fixed;
		inset-block-start: 0;
		inset-inline: 0;
		min-block-size: var(--header-block-size);
		z-index: 1;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		align-content: center;
		row-gap: 0.4rem;
		/*
		 * The back button grows from nothing to a square as the zoom runs, and
		 * `--release-room` is the room it takes from the hint's line: from the
		 * plain 1.5rem margin to the button's width plus a 0.5rem gap.
		 */
		--release-room: calc(
			(var(--header-block-size) + 0.5rem - 1.5rem) * var(--release-progress, 0)
		);
		padding-block: 0.75rem;
		padding-inline: 1.5rem calc(1.5rem + var(--release-room));
		border-block-end: 1px solid var(--rule);
		background: var(--page);
	}

	h1 {
		margin: 0;
		font-family: 'Coral Pixels', ui-monospace, monospace;
		font-size: 1.5rem;
		font-weight: 400;
		line-height: 1;
	}

	/*
	 * Fills the rest of the title's line, which pushes the hint to the right edge.
	 * When the hint does not fit beside the title, it wraps to the start of the
	 * next line, under the title, and this filler stays behind on the first line.
	 * Its minimum shrinks by exactly the room the button takes, so the hint wraps
	 * at the same window width in both modes and the header never changes height
	 * during a zoom, which would resize the grid area mid-transition.
	 */
	header::after {
		content: '';
		order: 1;
		flex: 1 0 calc(var(--header-block-size) + 0.5rem - var(--release-room));
	}

	p {
		order: 2;
		margin: 0;
		font-size: 1rem;
		color: var(--ink-muted);
	}

	/* At the header's right end and as tall as the header, so the whole corner is
	   clickable and not only the arrow glyph. Its width goes from 0 when browsing
	   to a square when zoomed, and the arrow is clipped while it grows. */
	.release {
		position: absolute;
		inset-block: 0;
		inset-inline-end: 0;
		display: grid;
		place-items: center;
		inline-size: calc(var(--header-block-size) * var(--release-progress, 0));
		overflow: hidden;
		padding: 0;
		border: none;
		background: none;
		color: inherit;
		font-family: 'Press Start 2P', ui-monospace, monospace;
		font-size: 1rem;
		line-height: 1;
		/* Press Start 2P draws "←" 0.22em above the middle of its line box (measured
		   from the rendered pixels). Top padding of twice that moves the centred
		   content down by 0.22em, without moving the clickable area. */
		padding-block-start: 0.44em;
		cursor: pointer;
		-webkit-user-select: none;
		user-select: none;
	}

	.release:hover {
		background: var(--tile-surface-raised);
	}

	.hand {
		position: fixed;
		inset-block-start: 0;
		inset-inline-start: 0;
		/* It must never intercept the pointer, or it would hover itself. */
		pointer-events: none;
		z-index: 10;
	}
</style>
