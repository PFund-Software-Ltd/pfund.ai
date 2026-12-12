<script lang="ts">
	import './layout.css';
	// TEMP: demo routes parked in .local/references/demo (see its README); restore with them
	// import DemoLinks from './demo/DemoLinks.svelte';
	import type { LayoutProps } from './$types';
  import Navbar from '#lib/components/Navbar.svelte';
  import Footer from '#lib/components/Footer.svelte';
	import { dev } from '$app/env';
	import { page } from '$app/state';
	import { inject, pageview } from '@vercel/analytics';

	let { children }: LayoutProps = $props();

	// what Google results and link previews (X, Discord, Slack, iMessage) show. TODO: placeholder copy
	const SITE_URL = 'https://pfund.ai';
	const TITLE = 'AlphaFund: AI Hedge Fund Team on your laptop | PFund.ai';
	const DESCRIPTION =
		'AlphaFund is a team of AI trading agents that research, backtest, trade and monitor your strategies on Hyperliquid. All in Python, deterministic, and fully in your control.';

	// Vercel Web Analytics. Not using `@vercel/analytics/sveltekit`: it still imports
	// `$app/stores`, which SvelteKit 3 removed. Same logic, rebuilt on `$app/state`.
	inject({ mode: dev ? 'development' : 'production', framework: 'sveltekit', disableAutoTrack: true });
	$effect(() => {
		if (page.route.id) pageview({ route: page.route.id, path: page.url.pathname });
	});
</script>

<svelte:head>
	<title>{TITLE}</title>
	<meta name="description" content={DESCRIPTION} />

	<!-- favicons as real files in static/ (stable URLs): the old imported SVG was inlined by Vite as a data: URI,
	     which browsers show but Google's favicon crawler can't fetch, so search results showed a grey globe -->
	<link rel="icon" href="/favicon.ico" sizes="48x48" />
	<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
	<link rel="icon" href="/favicon-96x96.png" type="image/png" sizes="96x96" />
	<link rel="apple-touch-icon" href="/apple-touch-icon.png" />

	<!-- Open Graph / X: the card shown when the link is shared -->
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="PFund.ai" />
	<meta property="og:url" content={SITE_URL} />
	<meta property="og:title" content={TITLE} />
	<meta property="og:description" content={DESCRIPTION} />
	<!-- TODO: og:image (1200×630 share image) + switch twitter:card to summary_large_image once it exists;
	     until then platforms pick an image from the page themselves (the AlphaFund elephant) -->
	<meta name="twitter:card" content="summary" />
	<meta name="twitter:site" content="@PFund_AI" />
	<meta name="twitter:title" content={TITLE} />
	<meta name="twitter:description" content={DESCRIPTION} />
	<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,200..800&display=swap" />
	<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fira+Sans:wght@800&display=swap" />
	<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@100..800&display=swap" />
</svelte:head>

<Navbar />
<main>
  {@render children()}
</main>
<Footer />
<!-- TEMP: see the DemoLinks import above -->
<!-- <DemoLinks /> -->
