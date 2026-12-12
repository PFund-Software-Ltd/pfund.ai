<script lang="ts">
  // One slot in a sentence that cycles through words, e.g. research → backtest → trade → monitor.
  // TODO: placeholder timing/animation
  import { fly } from "svelte/transition";
  import { MediaQuery } from "svelte/reactivity";

  let {
    words,
    interval = 2000, // ms each word stays on screen
    class: className,
  }: {
    words: string[];
    interval?: number;
    class?: string;
  } = $props();

  // reduced motion: no cycling, just the full list written out
  const reducedMotion = new MediaQuery("(prefers-reduced-motion: reduce)");

  let i = $state(0);
  $effect(() => {
    if (reducedMotion.current) return;
    const id = setInterval(() => (i = (i + 1) % words.length), interval);
    return () => clearInterval(id);
  });

  // "research, backtest, trade and monitor": what screen readers (and reduced-motion users) get
  const all = $derived(words.length > 1 ? `${words.slice(0, -1).join(", ")} and ${words.at(-1)}` : words[0]);
</script>

{#if reducedMotion.current}
  <span class={className}>{all}</span>
{:else}
  <span class="sr-only">{all}</span>
  <!-- inline-grid: the outgoing and incoming word share one cell, so they cross over instead of stacking -->
  <span aria-hidden="true" class={["inline-grid overflow-hidden align-bottom", className]}>
    <!-- invisible copies of every word in the same cell: the slot is always as wide as the longest word,
      so the text after it doesn't jump when a shorter word comes in -->
    {#each words as word (word)}
      <span class="invisible [grid-area:1/1]">{word}</span>
    {/each}
    {#key i}
      <span class="[grid-area:1/1]" in:fly={{ y: "0.9em", duration: 450 }} out:fly={{ y: "-0.9em", duration: 450 }}
        >{words[i]}</span
      >
    {/key}
  </span>
{/if}
