<script lang="ts">
  // Scrolling strip of live Hyperliquid prices, right under the hero. TODO: placeholder sizes/speed/colours
  import { onMount } from "svelte";
  import { getTickers } from "#lib/hyperliquid.remote.ts";
  import { FALLBACK, type Ticker } from "#lib/hyperliquid.ts";

  const SECONDS_PER_ITEM = 3; // keeps the speed constant whatever the number of markets
  const UP = "#97fce4"; // Hyperliquid mint, same as the hero's venue line
  const DOWN = "#f0718a";

  // symbols first, prices fetched in the browser: awaiting them here made the server hold the whole page on Hyperliquid
  let tickers = $state<Ticker[]>(FALLBACK);
  onMount(async () => {
    tickers = await getTickers();
  });

  // "47521.0" → "47,521.0": keep Hyperliquid's own decimals, only group the thousands
  const formatPrice = (price: string) => {
    const [int, dec] = price.split(".");
    return int.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (dec ? `.${dec}` : "");
  };
  const formatChange = (change: number) => `${change >= 0 ? "+" : ""}${(change * 100).toFixed(2)}%`;
</script>

{#snippet item(t: Ticker)}
  <li class="flex shrink-0 items-baseline gap-2 px-6">
    <span class="font-semibold text-foreground">{t.symbol}</span>
    {#if t.price !== undefined && t.change !== undefined}
      <span class="text-foreground/70">{formatPrice(t.price)}</span>
      <span style:color={t.change >= 0 ? UP : DOWN}>{t.change >= 0 ? "▲" : "▼"} {formatChange(t.change)}</span>
    {/if}
  </li>
{/snippet}

{#snippet itemSet()}
  <ul class="flex shrink-0 items-center divide-x divide-foreground/10">
    {#each tickers as t (t.symbol)}
      {@render item(t)}
    {/each}
  </ul>
{/snippet}

<!-- a bare strip: it sits inside the hero card (see Hero.svelte), which gives it the dark surface -->
<div class="flex items-center font-mono text-sm">
    <p class="flex shrink-0 items-center gap-2 py-3 pl-6 pr-4 text-xs font-medium uppercase tracking-wider text-muted-foreground">
      <span class="size-1.5 animate-pulse rounded-full" style:background={UP} aria-hidden="true"></span>
      Hyperliquid perps · 24h
    </p>

    <!-- screen readers get the list once; the moving duplicate is hidden from them -->
    <ul class="sr-only">
      {#each tickers as t (t.symbol)}
        <li>{t.symbol}{t.price ? ` ${t.price}, ${formatChange(t.change!)}` : ""}</li>
      {/each}
    </ul>

    <div class="tape min-w-0 flex-1 overflow-hidden py-3" aria-hidden="true">
      <!-- two identical sets; sliding by exactly one set (-50%) lands on an identical frame, so the loop is seamless -->
      <div class="track flex w-max" style:--duration="{tickers.length * SECONDS_PER_ITEM}s">
        {@render itemSet()}
        {@render itemSet()}
      </div>
    </div>
</div>

<style>
  /* fade both edges so prices don't pop in/out at a hard line */
  .tape {
    mask-image: linear-gradient(to right, transparent, black 5%, black 95%, transparent);
  }
  .track {
    animation: scroll var(--duration) linear infinite;
  }
  .tape:hover .track {
    animation-play-state: paused;
  }
  @keyframes scroll {
    to {
      translate: -50%;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .track {
      animation: none;
    }
  }
</style>
