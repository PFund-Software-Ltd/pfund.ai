<script lang="ts">
	import './layout.css';
	// TEMP: demo routes parked in .local/references/demo (see its README); restore with them
	// import DemoLinks from './demo/DemoLinks.svelte';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';
  import Navbar from '#lib/components/Navbar.svelte';
  import Footer from '#lib/components/Footer.svelte';
	import { dev } from '$app/env';
	import { page } from '$app/state';
	import { inject, pageview } from '@vercel/analytics';

	let { children }: LayoutProps = $props();

	// Vercel Web Analytics. Not using `@vercel/analytics/sveltekit`: it still imports
	// `$app/stores`, which SvelteKit 3 removed. Same logic, rebuilt on `$app/state`.
	inject({ mode: dev ? 'development' : 'production', framework: 'sveltekit', disableAutoTrack: true });
	$effect(() => {
		if (page.route.id) pageview({ route: page.route.id, path: page.url.pathname });
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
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
