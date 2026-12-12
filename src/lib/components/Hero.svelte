<script lang="ts">
  import type { Component } from "svelte";
  import type { SvelteHTMLElements } from "svelte/elements";
  import alphafundLogo from "#lib/assets/logos/alphafund.svg";
  import pythonLogo from "#lib/assets/logos/python.svg";
  import Github from "~icons/simple-icons/github";
  import Discord from "~icons/simple-icons/discord";
  import X from "~icons/simple-icons/x";
  import ChevronRight from "~icons/lucide/chevron-right";
  // TEMP: for the terminal's "star on GitHub" link, restore when AlphaFund is public (see the TEMP in the terminal below)
  // import Star from "~icons/lucide/star";
  import Terminal from "./Terminal.svelte";
  import ConceptPreviewFlow from "./ConceptPreviewFlow.svelte";
  import SubscribeForm from "./SubscribeForm.svelte";
  import RotatingWord from "./RotatingWord.svelte";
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
    class="flex items-center gap-2 rounded-full bg-foreground/10 px-4.5 py-2.5 hover:bg-foreground/15"
  >
    <Icon class="size-4.5" aria-hidden="true" />
    <span class="text-[0.9375rem] font-medium">{label}</span>
    <ChevronRight class="size-3.5 text-muted-foreground" aria-hidden="true" />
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
            <!-- Hyperliquid-only for the next ~2 years, so framed as a focus, not a limitation -->
            <span>Built for</span>
            <!-- inline wordmark: its currentColor takes the mint, so it reads as part of the highlighted phrase -->
            <span class="h-[1.4rem] sm:h-[1.7rem] [&>svg]:h-full [&>svg]:w-auto" role="img" aria-label="Hyperliquid"
              >{@html HYPERLIQUID_LOGO}</span
            >
          </p>
        </div>
      </div>

      <h1 class="font-display text-[2.25rem] sm:text-[2.8rem] lg:text-[3.6rem] font-extrabold leading-[1.1] tracking-tight text-balance">
        <!-- once AlphaFund is known, the community headline returns: The AI trading community building in the open -->
        AI Hedge Fund Team on your laptop.
      </h1>
      <!-- subheadline, then the subscription banner. TODO: placeholder sizes/colours -->
      <div class="flex flex-col gap-5">
        <!-- subheadline: says what AlphaFund is in plain words. TODO: placeholder size/colour -->
        <p class="text-lg sm:text-xl lg:text-2xl font-semibold text-foreground text-pretty">
          <!-- product name in the code font: reads like a package name, fits the Python audience. TODO: placeholder font -->
          <span class="font-mono font-bold">AlphaFund</span>
          is a team of AI trading agents that
          <!-- forced break: the rotating verb starts its own line -->
          <br />
          <RotatingWord words={["research", "backtest", "trade", "monitor"]} class="text-[#97fce4]" />
          your strategies, all in
          <!-- official two-colour logo before the word (alt="": the word already says it); nowrap keeps logo + word
            together; align nudges it onto the text baseline -->
          <span class="whitespace-nowrap"
            ><img src={pythonLogo} alt="" class="mr-1 inline size-[0.9em] align-[-0.1em]" />Python.</span
          >
          <!-- forced break: the control line stands on its own -->
          <br />
          Deterministic, and fully in your control.
        </p>
        <!-- answers "do I need another AI subscription?" up front.
          banner: full-width strip, accent bar on the left, fading out to the right. TODO: placeholder colours -->
        <p
          class="flex items-center gap-2 rounded-r-md border-l-2 border-foreground/60 bg-linear-to-r from-foreground/10 to-transparent px-3 py-1.5"
        >
          <span class="text-base sm:text-lg font-medium text-foreground/85"
            >Reuse your Claude or ChatGPT subscription — no extra AI bill</span
          >
        </p>
      </div>

      <!-- email form right after the pitch, while interest is highest (pre-launch only) -->
      {#if !ALPHAFUND_READY}
        <SubscribeForm source="hero" class="my-4 max-w-lg" />
      {/if}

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
            <!-- TEMP: the terminal's call to action. It was "star on GitHub", then pointed to X while the repo is private (a 404
            for visitors); now off, since the X pill above does the same job and the email form is the main call to action.
            When AlphaFund is public: bring it back as "star on GitHub" (GITHUB_URL + the Star import at the top).
            pl-[2ch]: lines up under the text, past the spinner + space
            <span class="block pl-[2ch]"
              ><a
                href={X_URL}
                target="_blank"
                rel="noreferrer"
                class="rounded-sm text-foreground underline decoration-primary/50 underline-offset-4 outline-none transition-colors hover:decoration-primary focus-visible:ring-2 focus-visible:ring-ring"
                ><X class="inline size-4 align-[-0.125em] text-primary" aria-hidden="true" /> follow on X for updates</a
              ></span
            >
            -->
          {/snippet}
        </Terminal>
      {/if}
    </div>

    <!-- RHS -->
    {#if !ALPHAFUND_READY}
      <!-- pre-launch stand-in for the demo video (the earlier version is ConceptPreviewDeprecated.svelte) -->
      <ConceptPreviewFlow />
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
