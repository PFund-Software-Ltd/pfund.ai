<script lang="ts">
  // Mailing-list signup ("follow the build"), reusable anywhere on the site. TODO: placeholder copy/colours/sizes
  import { subscribe } from "#lib/subscribe.remote.ts";
  import Mail from "~icons/lucide/mail";
  import { ALPHAFUND_READY } from "#lib/config.ts";

  // where this form sits, e.g. "hero"; saved with the email to see which spots bring people in
  let {
    source,
    heading,
    class: className,
  }: {
    source: string;
    heading?: string; // optional title above the form, e.g. for a standalone section; none in the hero
    class?: string; // outer spacing from where it's placed
  } = $props();
  // one form instance per spot, so two forms on the same page don't share their state
  const f = $derived(subscribe.for(source));

  // Hyperliquid mint on dark surfaces (the hero card); a darker teal on light pages, where the mint is unreadable.
  // light-dark() follows the surrounding color-scheme, so the same form works in both places. TODO: placeholder colours
  const UP = "light-dark(#0f766e, #97fce4)";
  const DOWN = "#f0718a"; // same red as the ticker tape
  // text on the UP-coloured button: near-black on the mint, white on the darker teal. TODO: placeholder colours
  const UP_TEXT = "light-dark(#ffffff, #04211c)";

  let input = $state<HTMLInputElement>();

  // type-to-focus: typing anywhere on the page goes straight into the email field, while it's on screen.
  // Not `autofocus`: that would pop the keyboard open on phones and pull screen readers past the hero.
  function typeToFocus(e: KeyboardEvent) {
    if (!input || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key.length !== 1 || e.key === " ") return; // printable characters only; space still scrolls
    if (document.activeElement !== document.body) return; // don't steal from another field or button
    const { top, bottom } = input.getBoundingClientRect();
    if (bottom < 0 || top > window.innerHeight) return; // scrolled away: leave the page alone
    input.focus(); // focusing during keydown lets this same keystroke land in the field
  }
</script>

<svelte:window onkeydown={typeToFocus} />

<form {...f} class={["flex flex-col gap-2", className]}>
  {#if heading}
    <h2 class="mb-4 font-display text-[2rem] lg:text-[2.4rem] font-extrabold leading-[1.1] tracking-tight text-balance">
      {heading}
    </h2>
  {/if}
  {#if f.result?.subscribed}
    <p class="font-medium" style:color={UP}>
      ✓ You're in. {ALPHAFUND_READY ? "Watch your inbox for updates." : "We'll email you when AlphaFund is ready."}
    </p>
  {:else}
    <!-- visible label: says what the field is for before anyone has to guess -->
    <!-- pre-launch the hook is "tell me when it's ready"; after launch, plain updates -->
    <label for="subscribe-email-{source}" class="font-medium text-foreground/85"
      >{ALPHAFUND_READY ? "Get AlphaFund updates by email" : "Get an email when AlphaFund is ready"}</label
    >
    <input {...f.fields.source.as("hidden", source)} />
    <!-- a bordered field with a mail icon, so it reads as an input and not another pill. -->
    <!-- stacks below sm: side by side, the email field gets squeezed to a few characters on phones -->
    <div class="flex flex-col gap-2 sm:flex-row">
      <div
        class="field-glow relative flex min-w-0 flex-1 items-center gap-3 rounded-full border border-foreground/30 bg-foreground/5 px-5 transition-[box-shadow,border-color] focus-within:border-foreground/60"
        style:--up={UP}
      >
        <Mail class="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <div class="relative flex min-w-0 flex-1 items-center">
          <input
            {...f.fields.email.as("email")}
            bind:this={input}
            id="subscribe-email-{source}"
            placeholder="Enter your email"
            autocomplete="email"
            required
            class="min-w-0 flex-1 border-0 bg-transparent p-0 py-3 outline-none placeholder:text-foreground/50 focus:ring-0"
          />
          <!-- fake blinking caret while the field is empty and unfocused: says "type here" before anyone clicks.
            Pure CSS (see .caret below); once focused, the browser's real caret takes over. -->
          <span class="caret" aria-hidden="true"></span>
        </div>
      </div>
      <!-- sweep: a light band slides across every few seconds to draw the eye (see .sweep below);
        the arrow nudges right on hover. TODO: placeholder colours/timing -->
      <button
        disabled={f.pending > 0}
        class="sweep group relative shrink-0 overflow-hidden rounded-full px-4 py-3 transition-[filter,scale,box-shadow] hover:scale-105 hover:brightness-110 disabled:opacity-50"
        style:--up={UP}
        style:background-color={UP}
        style:color={UP_TEXT}
      >
        <span class="flex items-center justify-center gap-1.5 font-bold">
          {f.pending > 0 ? "Sending…" : "Join"}
          <span aria-hidden="true" class="transition-transform group-hover:translate-x-1">→</span>
        </span>
      </button>
    </div>
    {#each f.fields.email.issues() ?? [] as issue (issue.message)}
      <p class="text-sm" style:color={DOWN}>{issue.message}</p>
    {/each}
    <!-- says what they're signing up for: sets expectations, and is the consent Canada's anti-spam law (CASL) needs -->
    <p class="text-sm text-muted-foreground">Launch news and progress updates. Unsubscribe anytime.</p>
  {/if}
</form>

<style>
  .caret {
    display: none;
    position: absolute;
    left: 0;
    width: 2px;
    height: 1.25rem;
    background: currentColor;
    animation: blink 1s steps(1) infinite;
    pointer-events: none;
  }
  /* only while empty (placeholder showing) and not focused */
  input:placeholder-shown:not(:focus) + .caret {
    display: block;
  }
  @keyframes blink {
    50% {
      opacity: 0;
    }
  }
  /* glow on the email field: a near-white edge (border-foreground, set in the markup) with a matching white halo, so it isn't a dead dark box; brighter while typing.
    weaker than the button's glow so the button stays the brightest thing. TODO: placeholder strength */
  /* TEMP: white halo off now that the liquid edge flows round the field; restore if needed
  .field-glow {
    box-shadow:
      0 0 14px -2px color-mix(in oklab, var(--color-foreground) 35%, transparent),
      0 0 32px -8px color-mix(in oklab, var(--color-foreground) 25%, transparent);
  }
  .field-glow:focus-within {
    box-shadow:
      0 0 18px 0 color-mix(in oklab, var(--color-foreground) 50%, transparent),
      0 0 40px -6px color-mix(in oklab, var(--color-foreground) 35%, transparent);
  }
  */
  /* liquid edge: a mint streak that keeps flowing round the field's border. TODO: placeholder colour/speed */
  @property --flow {
    syntax: "<angle>";
    initial-value: 0deg;
    inherits: false;
  }
  .field-glow::before {
    content: "";
    position: absolute;
    inset: -1px; /* sits on top of the 1px border */
    border-radius: inherit;
    padding: 2px; /* the streak's thickness */
    background: conic-gradient(
      from var(--flow),
      transparent 0% 60%,
      color-mix(in oklab, var(--up) 60%, transparent) 75%,
      var(--up) 88%,
      white 92%,
      transparent 100%
    );
    /* keep only the ring: cut the inside (content-box) out of the full box */
    mask:
      linear-gradient(#000 0 0) content-box exclude,
      linear-gradient(#000 0 0);
    filter: drop-shadow(0 0 6px var(--up));
    animation: flow 4s linear infinite;
    pointer-events: none;
  }
  @keyframes flow {
    to {
      --flow: 360deg;
    }
  }
  /* glow: the button lights up its surroundings in its own colour, stronger on hover. TODO: placeholder strength */
  .sweep {
    box-shadow:
      0 0 18px -2px color-mix(in oklab, var(--up) 60%, transparent),
      0 0 42px -8px color-mix(in oklab, var(--up) 45%, transparent);
  }
  .sweep:hover {
    box-shadow:
      0 0 24px 0 color-mix(in oklab, var(--up) 75%, transparent),
      0 0 60px -6px color-mix(in oklab, var(--up) 55%, transparent);
  }
  .sweep::after {
    content: "";
    position: absolute;
    inset: 0;
    /* white shine across the mint button. TODO: placeholder colour */
    background: linear-gradient(110deg, transparent 30%, rgb(255 255 255 / 0.85) 50%, transparent 70%);
    transform: translateX(-100%);
    animation: sweep 2.8s ease-in-out infinite;
    pointer-events: none;
  }
  /* sweeps in the first ~third, then rests, so it isn't constantly moving */
  @keyframes sweep {
    0% {
      transform: translateX(-100%);
    }
    35%,
    100% {
      transform: translateX(100%);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .caret,
    .sweep::after,
    .field-glow::before {
      animation: none;
    }
    .sweep::after {
      display: none;
    }
  }
</style>
