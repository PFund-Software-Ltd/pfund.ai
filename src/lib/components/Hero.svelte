<script lang="ts">
  import type { Component } from "svelte";
  import type { SvelteHTMLElements } from "svelte/elements";
  import alphafundLogo from "#lib/assets/logos/alphafund.svg";
  import Github from "~icons/simple-icons/github";
  import Discord from "~icons/simple-icons/discord";
  import X from "~icons/simple-icons/x";
  import ChevronRight from "~icons/lucide/chevron-right";
  import Bot from "~icons/lucide/bot";
  import Plug from "~icons/lucide/plug";
  // TEMP: unused while the terminal CTA points to X; restore with the "star on GitHub" link when AlphaFund is public
  // import Star from "~icons/lucide/star";
  import Terminal from "./Terminal.svelte";
  import ConceptPreview from "./ConceptPreview.svelte";
  import SubscribeForm from "./SubscribeForm.svelte";
  import TickerTape from "./TickerTape.svelte";
  import { ALPHAFUND_READY } from "#lib/config.ts";
  import { LOGOS } from "#lib/logos.ts";

  const GITHUB_URL = "https://github.com/PFund-Software-Ltd/AlphaFund";
  const DISCORD_URL = "https://discord.gg/vqpS94tpdp";
  const X_URL = "https://x.com/PFund_AI";
  // TEMP: pre-launch stand-in for GITHUB_URL (the AlphaFund repo is private). Remove once ALPHAFUND_READY.
  const GITHUB_ORG_URL = "https://github.com/PFund-Software-Ltd/";
  // raw SVG, rendered inline so its currentColor takes the surrounding text colour
  const HYPERLIQUID_LOGO = LOGOS.find((it) => it.id === "hyperliquid")!.logo;
</script>

{#snippet pill(href: string, Icon: Component<SvelteHTMLElements["svg"]>, label: string)}
  <a
    {href}
    target="_blank"
    rel="noreferrer"
    class="flex items-center gap-2 rounded-full bg-foreground/10 px-5 py-3 font-medium hover:bg-foreground/15"
  >
    <Icon class="size-5" aria-hidden="true" />
    <span>{label}</span>
    <ChevronRight class="size-4 text-muted-foreground" aria-hidden="true" />
  </a>
{/snippet}

<section class="max-w-380 mx-auto px-4 pb-4 pt-6 lg:pt-12">
  <!--
    always-dark card: tokens use light-dark(), so color-scheme:dark flips them to dark values here.
    bg-muted (not bg-background) so the card still stands out from the page in dark mode.
    TODO: placeholder padding/radius
  -->
  <div class="scheme-dark bg-muted text-foreground rounded-3xl overflow-hidden">
    <!-- live prices as the card's top strip, so ticker + hero read as one block -->
    <div class="border-b border-foreground/10">
      <TickerTape />
    </div>
  <!-- grid-cols-1 = minmax(0,1fr): without it the single mobile column grows to its widest line and the card clips it -->
  <div class="p-5 sm:p-8 lg:p-16 grid grid-cols-1 gap-12 lg:grid-cols-2 lg:items-center">
    <!-- LHS -->
    <div class="flex flex-col gap-6">
      <!--
        logo + venue line: Hyperliquid traders decide relevance in ~3s, so their logo shows before the headline.
        The limit is in Hyperliquid's mint (their logo's droplet colour). TODO: placeholder sizes/colour
      -->
      <div class="flex flex-col gap-2">
        <!-- launch status beside the logo, at the elephant's feet; -ml-4 cancels the image's empty right edge -->
        <div class="flex items-end gap-2">
          <img src={alphafundLogo} alt="AlphaFund" class="h-20 sm:h-28 w-auto" />
          {#if !ALPHAFUND_READY}
            <span class="mb-2 -ml-4 animate-pulse text-lg font-medium text-muted-foreground">Coming soon</span>
          {/if}
        </div>
        <!-- grouped: the footnote hangs right under the main line, tighter than the gap to the logo -->
        <div class="flex flex-col gap-0.5">
          <p class="flex flex-wrap items-center gap-x-2 text-xl sm:text-2xl font-semibold text-[#97fce4]">
            <!-- inline wordmark: its currentColor takes the mint, so it reads as part of the highlighted phrase -->
            <span class="h-[1.4rem] sm:h-[1.7rem] [&>svg]:h-full [&>svg]:w-auto" role="img" aria-label="Hyperliquid"
              >{@html HYPERLIQUID_LOGO}</span
            >
            <span>only for now.</span>
          </p>
          <!-- footnote: small and quiet so the line above is what people read -->
          <p class="text-xs text-foreground">More brokers and exchanges to come…</p>
        </div>
      </div>

      <h1 class="font-display text-[2.25rem] sm:text-[2.8rem] lg:text-[3.6rem] font-extrabold leading-[1.1] tracking-tight text-balance">
        The AI trading community building in the open
      </h1>
      <!--
        three kinds of thing instead of a paragraph: a chat bubble (the problem, a pun on "chat window"),
        the big answer, then two scannable fact rows. TODO: placeholder sizes/colours
      -->
      <div class="flex flex-col gap-5">
        <div class="flex flex-col gap-3">
          <!-- banner: full-width strip, accent bar on the left, fading out to the right. TODO: placeholder colours -->
          <p
            class="rounded-r-md border-l-2 border-foreground/60 bg-linear-to-r from-foreground/10 to-transparent px-4 py-2.5 text-base sm:text-lg lg:text-xl font-medium text-foreground/85"
          >
            Your money deserves more than a chat window.
          </p>
          <p class="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-pretty">Be Your Own Fund Manager.</p>
        </div>
        <!-- fact rows: short and iconed so they scan, not read -->
        <ul class="flex flex-col gap-2 text-base sm:text-lg font-medium text-foreground/80">
          <li class="flex items-center gap-2">
            <Bot class="size-5 text-foreground" aria-hidden="true" />
            <span>Run your own AI-powered fund</span>
          </li>
          <!-- answers "do I need another AI subscription?" up front -->
          <li class="flex items-center gap-2">
            <Plug class="size-5 shrink-0 text-foreground" aria-hidden="true" />
            <span>Reuse your Claude or ChatGPT subscription — no extra AI bill</span>
          </li>
        </ul>
      </div>

      <div class="flex flex-wrap gap-4">
        <!-- pre-launch: the repo is private (404 for visitors), so GitHub points to the org page, plus X for updates -->
        {#if ALPHAFUND_READY}
          {@render pill(GITHUB_URL, Github, "GitHub")}
        {:else}
          {@render pill(GITHUB_ORG_URL, Github, "GitHub")}
          {@render pill(X_URL, X, "X")}
        {/if}
        {@render pill(DISCORD_URL, Discord, "Discord")}
      </div>

      {#if ALPHAFUND_READY}
        <Terminal commands={["pip install alphafund", "alpha run"]} />
      {:else}
        <!-- pre-launch: no command (nothing installable yet), just a spinner that reads as "still being built" -->
        <Terminal commands={[]}>
          {#snippet pending()}
            building alphafund… in development
            <!-- pl-[2ch]: lines up under the text, past the spinner + space -->
            <!-- what's being built, so the logo + headline aren't read as "AlphaFund = a community". TODO: placeholder copy -->
            <!-- whitespace-normal: prose wraps instead of scrolling the <pre> sideways -->
            <span class="block whitespace-normal pl-[2ch] text-muted-foreground"
              >AlphaFund is an app where AI agents help you build and run trading strategies.</span
            >
            <!-- the call to action: links to X (the repo is private pre-launch, a 404 for visitors) -->
            <span class="block pl-[2ch]"
              ><a
                href={X_URL}
                target="_blank"
                rel="noreferrer"
                class="rounded-sm text-foreground underline decoration-primary/50 underline-offset-4 outline-none transition-colors hover:decoration-primary focus-visible:ring-2 focus-visible:ring-ring"
                ><X class="inline size-4 align-[-0.125em] text-primary" aria-hidden="true" /> follow on X for updates</a
              ></span
            >
          {/snippet}
        </Terminal>
        <SubscribeForm source="hero" class="mt-4" />
      {/if}
    </div>

    <!-- RHS -->
    {#if !ALPHAFUND_READY}
      <ConceptPreview />
    {:else}
      <div class="grid aspect-video place-items-center border">
        <!--
          TODO: replace with AlphaFund demo, use <video> not GIF
          (GIF: ~10x larger, 256 colours, no pause/scrub)
          <video autoplay muted loop playsinline poster={...}>
            <source src={...} type="video/webm" />
            <source src={...} type="video/mp4" />
          </video>
          - muted: required for autoplay
          - playsinline: stops iOS forcing fullscreen
          - poster: still frame shown while loading
          - webm first (smaller), mp4 (H.264) as fallback
        -->
        <p>AlphaFund demo coming soon</p>
      </div>
    {/if}
  </div>
  </div>
</section>
