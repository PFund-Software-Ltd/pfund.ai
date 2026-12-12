<script lang="ts">
  // Pre-launch stand-in for the AlphaFund demo video, v3: a chat window that shows the flow.
  // Step 1: your idea → agent writes code → it becomes a strategy.
  // Step 2: you hit "Run backtest" → tool chip → equity curve draws → the agent's honest take.
  // Step 3: you hit "Go live" → live chart ticks in real time → the strategy asks to trade → the agent
  //         weighs in → you approve → filled, entry marked on the still-moving chart.
  // The idea and the strategy are real examples (one per loop); the code stays abstract on purpose.
  import { onMount } from "svelte";
  import { MediaQuery } from "svelte/reactivity";
  import { getTickers } from "#lib/hyperliquid.remote.ts";

  // TODO: placeholder copy (trading ideas + strategy names)
  const EXAMPLES = [
    {
      idea: "Short ETH when funding spikes and open interest keeps climbing",
      file: "funding_squeeze_eth.py",
      meta: "ETH-PERP · 1h · Hyperliquid",
      span: "2 years of ETH-PERP",
      take: "Strong when funding is extreme, bleeds a little in quiet weeks. I'd add a volume filter.",
      curve: [10, 12, 9, 13, 15, 11, 8, 10, 14, 13, 17, 16, 12, 9, 7, 10, 14, 18, 17, 21, 19, 15, 16, 20, 23, 22, 19, 22, 25, 24],
      pair: "ETH-PERP",
      symbol: "ETH",
      vol: 0.0011,
      order: "SHORT 0.5 ETH",
      opinion: "Funding just spiked, but open interest is flattening. I'd halve the size.",
      sizes: ["0.25", "0.5"],
    },
    {
      idea: "Buy BTC breakouts above the Asia-session high, only if volume confirms",
      file: "asia_breakout_btc.py",
      meta: "BTC-PERP · 15m · Hyperliquid",
      span: "3 years of BTC-PERP",
      take: "Fewer trades, cleaner entries. Most losses come on weekends, so I'd skip those.",
      curve: [10, 10, 13, 12, 12, 16, 15, 14, 14, 18, 17, 13, 11, 12, 12, 16, 19, 18, 18, 17, 21, 20, 16, 17, 21, 24, 23, 23, 26, 27],
      pair: "BTC-PERP",
      symbol: "BTC",
      vol: 0.0007,
      order: "BUY 0.1 BTC",
      opinion: "Breakout looks real, but it's Sunday and liquidity is thin. I'd halve the size.",
      sizes: ["0.05", "0.1"],
    },
    {
      idea: "Fade HYPE when it pumps 10% in an hour on thin volume",
      file: "hype_pump_fade.py",
      meta: "HYPE-PERP · 5m · Hyperliquid",
      span: "1 year of HYPE-PERP",
      take: "Profitable but jumpy: a few pumps kept running. I'd add a stop-loss above the high.",
      curve: [10, 13, 15, 14, 18, 20, 12, 14, 17, 19, 22, 21, 13, 10, 12, 15, 18, 21, 20, 24, 26, 18, 20, 23, 25, 28, 27, 22, 25, 29],
      pair: "HYPE-PERP",
      symbol: "HYPE",
      vol: 0.0022,
      order: "SHORT 200 HYPE",
      opinion: "The pump is still extending on rising volume. I'd start smaller and add later.",
      sizes: ["100", "200"],
    },
  ];

  // timeline, in seconds (also handed to CSS as custom properties)
  const T = {
    type: 0.3, // composer starts typing
    send: 1.7, // idea sent
    agent: 2.0, // agent replies, "thinking"
    code: 2.8, // code box starts writing
  };
  const CHAR_MS = 18;

  // abstract code: each line = indent (in steps) + segments [colour class, width in rem]
  const LINES: { indent: number; segs: [string, number][] }[] = [
    { indent: 0, segs: [["kw", 2.5], ["tx", 3], ["kw", 1.25], ["tx", 1]] },
    { indent: 0, segs: [] },
    { indent: 0, segs: [["kw", 2.25], ["fn", 5.5], ["tx", 4]] },
    { indent: 1, segs: [["kw", 1.5], ["fn", 2.75], ["tx", 3.5]] },
    { indent: 2, segs: [["tx", 2.5], ["str", 3.5], ["tx", 4.5], ["num", 1]] },
    { indent: 2, segs: [["kw", 1], ["tx", 2.5], ["num", 1.75]] },
    { indent: 3, segs: [["kw", 3], ["fn", 3.5], ["num", 1.25]] },
    { indent: 2, segs: [["kw", 3], ["tx", 1.5]] },
  ];
  const LINE_STEP = 0.25;
  const CODE_END = T.code + 0.1 + LINES.length * LINE_STEP;

  // step 2 timeline (seconds), continues after the strategy card lands (~CODE_END + 1.4)
  const B = {
    chip: CODE_END + 1.7, // "Run backtest" chip appears
    press: CODE_END + 2.4, // ...and gets clicked
    run: CODE_END + 2.7, // agent replies with a running tool chip
    curve: CODE_END + 3.0, // equity curve starts drawing
    done: CODE_END + 5.0, // tool chip turns ✓
    take: CODE_END + 5.3, // agent's take streams in
  };
  const WORD_STEP = 0.05;

  // step 3 timeline (seconds): going live
  const TAKE_END = B.take + 16 * WORD_STEP;
  const L = {
    chip: TAKE_END + 0.6, // "Go live" chip appears
    press: TAKE_END + 1.3, // ...and gets clicked
    live: TAKE_END + 1.6, // live status + ticking chart
    order: TAKE_END + 3.6, // the strategy asks to trade
    opinion: TAKE_END + 4.6, // the trader agent weighs in
    buttons: TAKE_END + 5.8, // your call
    click: TAKE_END + 7.0, // you approve the suggested size
    filled: TAKE_END + 7.4, // filled, entry marked on the chart
  };
  const LOOP_MS = (L.filled + 4) * 1000;
  const TICK_MS = 300;
  const N = 60; // points visible on the live chart

  // chart geometry: fixed shape per example, no axis values (a curve is a demo, a number is a claim)
  const W = 300;
  const H = 80;
  function toPoints(curve: number[]) {
    const lo = Math.min(...curve);
    const hi = Math.max(...curve);
    return curve.map((v, i) => `${(i / (curve.length - 1)) * W},${H - 4 - ((v - lo) / (hi - lo)) * (H - 8)}`).join(" ");
  }

  const reducedMotion = new MediaQuery("(prefers-reduced-motion: reduce)");
  let cycle = $state(0);
  let typed = $state(0);
  const ex = $derived(EXAMPLES[cycle % EXAMPLES.length]);

  // live chart: a random walk that keeps ticking while you watch (illustrative, not market data)
  let prices = $state<number[]>([]);
  let entry = $state<number | null>(null);
  let lastMove = $state(0);
  const walk = (v: number, vol: number) => v * (1 + (Math.random() - 0.5) * 2 * vol);
  function seed(start: number, vol: number) {
    const out = [start];
    for (let i = 1; i < N; i++) out.push(walk(out[i - 1], vol));
    return out;
  }
  const LH = 90;
  const live = $derived.by(() => {
    if (!prices.length) return { points: "", last: { x: 0, y: 0 }, entryY: null as number | null };
    const all = entry === null ? prices : [...prices, entry];
    const lo = Math.min(...all);
    const hi = Math.max(...all);
    const y = (v: number) => LH - 6 - ((v - lo) / (hi - lo || 1)) * (LH - 12);
    const pts = prices.map((v, i) => ({ x: (i / (N - 1)) * W, y: y(v) }));
    return {
      points: pts.map((p) => `${p.x},${p.y}`).join(" "),
      last: pts[pts.length - 1],
      entryY: entry === null ? null : y(entry),
    };
  });
  // real Hyperliquid mark prices (same query as the ticker tape, so no extra request): the live chart starts from
  // today's real price. Until they arrive, or if the API is down, the chart still moves but shows no price label
  let marks = $state<Record<string, string>>({});
  onMount(async () => {
    const tickers = await getTickers();
    marks = Object.fromEntries(tickers.filter((t) => t.price).map((t) => [t.symbol, t.price!]));
  });
  let decimals = $state<number | null>(null); // null = no real price, hide the label
  const fmt = (v: number) =>
    v.toLocaleString("en-US", { minimumFractionDigits: decimals ?? 0, maximumFractionDigits: decimals ?? 0 });

  $effect(() => {
    if (reducedMotion.current) return;
    const text = ex.idea; // re-runs every cycle (ex depends on cycle)
    typed = 0;
    let tick: ReturnType<typeof setInterval> | undefined;
    const start = setTimeout(() => {
      tick = setInterval(() => {
        typed++;
        if (typed >= text.length) clearInterval(tick);
      }, CHAR_MS);
    }, T.type * 1000);
    // live chart: pre-filled so it never starts empty, ticks from the moment you go live
    const { symbol, vol } = ex;
    prices = seed(1, vol);
    entry = null;
    decimals = null;
    let ticker: ReturnType<typeof setInterval> | undefined;
    const goLive = setTimeout(() => {
      // rescale the walk so it ends exactly at the real price (read here, in a callback, so it isn't tracked)
      const mark = marks[symbol];
      if (mark) {
        const scale = Number(mark) / prices[prices.length - 1];
        prices = prices.map((v) => v * scale);
        decimals = mark.split(".")[1]?.length ?? 0;
      }
      ticker = setInterval(() => {
        const prev = prices[prices.length - 1];
        const next = walk(prev, vol);
        lastMove = Math.sign(next - prev);
        prices = [...prices.slice(1), next];
      }, TICK_MS);
    }, L.live * 1000);
    const fill = setTimeout(() => (entry = prices[prices.length - 1]), L.filled * 1000);

    const next = setTimeout(() => cycle++, LOOP_MS);
    return () => {
      clearTimeout(start);
      clearInterval(tick);
      clearTimeout(goLive);
      clearInterval(ticker);
      clearTimeout(fill);
      clearTimeout(next);
    };
  });
</script>

<!-- lg:self-stretch + lg:h-0 lg:min-h-full: fill the hero row's height (set by the LHS) without the growing
     chat ever pushing the row taller; on small screens a fixed height does the same job -->
<figure
  class="flex h-[36rem] flex-col overflow-hidden rounded-xl border bg-background lg:h-0 lg:min-h-full lg:self-stretch"
  style:--send="{T.send}s"
  style:--agent="{T.agent}s"
  style:--code="{T.code}s"
  style:--code-end="{CODE_END}s"
  style:--loop="{LOOP_MS}ms"
  style:--b-chip="{B.chip}s"
  style:--b-press="{B.press}s"
  style:--b-run="{B.run}s"
  style:--b-curve="{B.curve}s"
  style:--b-done="{B.done}s"
  style:--l-chip="{L.chip}s"
  style:--l-press="{L.press}s"
  style:--l-click="{L.click}s"
>
  <div class="flex items-center justify-between border-b px-4 py-2 text-sm text-muted-foreground">
    <span>AlphaFund · concept preview</span>
    <span class="flex items-center gap-2 font-mono text-xs uppercase tracking-wider">
      <span class="live-dot size-2 rounded-full bg-primary" aria-hidden="true"></span>
      in development
    </span>
  </div>

  {#key cycle}
    <div class="scene flex min-h-0 flex-1 flex-col" class:still={reducedMotion.current} aria-hidden="true">
      <!-- messages: pinned to the bottom like a real chat -->
      <!-- overflow-hidden + justify-end: older messages slide up out of view, like a chat scrolling -->
      <div class="flex min-h-0 flex-1 flex-col justify-end gap-5 overflow-hidden p-6">
        <!-- you: the idea -->
        <div class="user-msg max-w-[85%] self-end rounded-2xl rounded-br-sm bg-primary/15 px-4 py-3 text-pretty">
          {ex.idea}
        </div>

        <!-- agent: thinks, writes code, hands back a strategy -->
        <div class="agent-msg flex items-start gap-3">
          <span class="grid size-8 shrink-0 place-items-center rounded-full bg-foreground/10 text-sm">◆</span>
          <div class="flex min-w-0 flex-1 flex-col gap-2.5 pt-1">
            <!-- status line: shimmers while working, settles when done -->
            <div class="grid text-sm">
              <span class="working shimmer-text col-start-1 row-start-1">Turning your idea into a strategy…</span>
              <span class="done col-start-1 row-start-1 text-muted-foreground">
                Done. Your strategy is ready to backtest.
              </span>
            </div>

            <!-- code and strategy share one cell: the code folds away, the card is what's left -->
            <div class="grid">
            <!-- the code block writes itself, then folds away -->
            <div class="code col-start-1 row-start-1 grid">
              <div class="min-h-0 overflow-hidden">
                <div class="codebox flex flex-col gap-2 rounded-xl border bg-foreground/5 p-4">
                  <span class="mb-1 font-mono text-[0.6875rem] text-muted-foreground">{ex.file}</span>
                  {#each LINES as line, i (i)}
                    <div
                      class="line flex h-2.5 gap-1.5"
                      style:padding-left="{line.indent * 1.25}rem"
                      style:--d="{T.code + 0.1 + i * LINE_STEP}s"
                    >
                      {#each line.segs as [c, w], j (j)}
                        <span class="seg {c} rounded-full" style:width="{w}rem"></span>
                      {/each}
                    </div>
                  {/each}
                </div>
              </div>
            </div>

            <!-- the result: a strategy -->
            <div class="strategy col-start-1 row-start-1 flex items-center gap-3 self-start rounded-xl border bg-foreground/5 px-4 py-3">
              <span class="grid size-9 place-items-center rounded-lg bg-primary/20 font-mono text-xs text-primary">py</span>
              <span class="flex flex-col">
                <span class="font-mono text-sm font-semibold">{ex.file}</span>
                <span class="text-xs text-muted-foreground">{ex.meta}</span>
              </span>
              <span class="ml-2 rounded-full bg-primary/15 px-2.5 py-1 font-mono text-[0.6875rem] uppercase tracking-wider text-primary">
                strategy ✓
              </span>
            </div>
            </div>

            <!-- quick action under the strategy: you give the go-ahead -->
            <span class="bt-chip self-start rounded-full border border-primary/40 px-3 py-1.5 text-sm text-primary">
              ▶ Run backtest
            </span>
          </div>
        </div>

        <!-- step 2: the backtest (wrapper grows from 0 height, so the thread scrolls up as it arrives) -->
        <div class="bt-wrap grid">
        <div class="min-h-0 overflow-hidden">
        <div class="bt-msg flex items-start gap-3">
          <span class="grid size-8 shrink-0 place-items-center rounded-full bg-foreground/10 text-sm">◆</span>
          <div class="flex min-w-0 flex-1 flex-col gap-2.5 pt-1">
            <!-- tool chip: running → done -->
            <span class="grid self-start font-mono text-xs">
              <span class="tool-running col-start-1 row-start-1 flex items-center gap-2 rounded-full border px-3 py-1 text-muted-foreground">
                <span class="spinner size-3 rounded-full border-2 border-foreground/20 border-t-primary"></span>
                backtesting on {ex.span}…
              </span>
              <span class="tool-done col-start-1 row-start-1 flex items-center gap-2 rounded-full border px-3 py-1 text-muted-foreground">
                <span class="text-primary">✓</span> backtested on {ex.span}
              </span>
            </span>

            <!-- result card: the curve draws itself -->
            <div class="bt-card rounded-xl border bg-foreground/5 p-4">
              <div class="mb-3 flex items-center justify-between font-mono text-[0.6875rem] uppercase tracking-wider text-muted-foreground">
                <span>equity · {ex.file}</span>
                <span>illustrative</span>
              </div>
              <svg viewBox="0 0 {W} {H}" class="h-20 w-full overflow-visible" preserveAspectRatio="none">
                <polyline
                  points={toPoints(ex.curve)}
                  pathLength="1"
                  class="curve fill-none stroke-primary"
                  stroke-width="2"
                  stroke-linejoin="round"
                />
              </svg>
            </div>

            <!-- the agent's take, streamed word by word -->
            <p class="text-pretty">
              {#each ex.take.split(" ") as word, i (i)}<span class="word" style:--d="{B.take + i * WORD_STEP}s"
                  >{word}</span
                >{" "}{/each}
            </p>

            <span class="go-chip self-start rounded-full border border-primary/40 px-3 py-1.5 text-sm text-primary">
              ▶ Go live
            </span>
          </div>
        </div>
        </div>
        </div>

        <!-- step 3: live trading. each block grows in, so the thread keeps scrolling up -->
        <div class="reveal" style:--at="{L.live}s">
          <div class="flex items-start gap-3">
            <span class="grid size-8 shrink-0 place-items-center rounded-full bg-foreground/10 text-sm">◆</span>
            <div class="flex min-w-0 flex-1 flex-col gap-2.5 pt-1">
              <span class="flex items-center gap-2 self-start rounded-full border px-3 py-1 font-mono text-xs text-muted-foreground">
                <span class="live-dot size-2 rounded-full bg-[#22c55e]"></span>
                {ex.file.replace(".py", "")} is live on Hyperliquid
              </span>

              <!-- live chart: keeps ticking for the rest of the loop -->
              <div class="rounded-xl border bg-foreground/5 p-4">
                <div class="mb-2 flex items-baseline justify-between font-mono text-xs">
                  <span class="uppercase tracking-wider text-muted-foreground">{ex.pair} · live</span>
                  <span
                    class={[
                      "tabular-nums font-semibold transition-colors",
                      lastMove > 0 && "text-[#22c55e]",
                      lastMove < 0 && "text-[#ef4444]",
                    ]}>{decimals !== null ? fmt(prices[prices.length - 1]) : ""}</span
                  >
                </div>
                <div class="relative">
                <svg viewBox="0 0 {W} {LH}" class="h-24 w-full overflow-visible" preserveAspectRatio="none">
                  {#if live.entryY !== null}
                    <line x1="0" x2={W} y1={live.entryY} y2={live.entryY} class="entry stroke-primary" stroke-dasharray="4 4" />
                  {/if}
                  <polyline points={live.points} class="fill-none stroke-foreground/70" stroke-width="1.5" stroke-linejoin="round" />
                </svg>
                <!-- last-price dot in HTML so the stretched SVG can't squash it into an oval -->
                <span
                  class="absolute size-1.5 -translate-1/2 rounded-full bg-foreground"
                  style:left="{(live.last.x / W) * 100}%"
                  style:top="{(live.last.y / LH) * 100}%"
                >
                  <span class="ping absolute inset-0 rounded-full bg-foreground"></span>
                </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- the strategy (code, not the AI) asks before it trades -->
        <div class="reveal" style:--at="{L.order}s">
          <div class="ml-11 rounded-xl border border-primary/40 bg-primary/5 px-4 py-3">
            <p class="font-mono text-xs uppercase tracking-wider text-muted-foreground">▸ strategy {ex.file.replace(".py", "")}</p>
            <p class="mt-1">wants to <span class="font-mono font-semibold text-primary">{ex.order}-PERP</span></p>
            <p class="mt-0.5 text-sm text-muted-foreground">⏸ paused, waiting for your approval</p>
          </div>
        </div>

        <!-- the trader agent weighs in -->
        <div class="reveal" style:--at="{L.opinion}s">
          <div class="flex items-start gap-3">
            <span class="grid size-8 shrink-0 place-items-center rounded-full bg-foreground/10 text-sm">◆</span>
            <p class="min-w-0 flex-1 pt-1 text-pretty">
              {#each ex.opinion.split(" ") as word, i (i)}<span class="word" style:--d="{L.opinion + 0.2 + i * WORD_STEP}s"
                  >{word}</span
                >{" "}{/each}
            </p>
          </div>
        </div>

        <!-- you make the call -->
        <div class="reveal" style:--at="{L.buttons}s">
          <div class="ml-11 flex flex-wrap items-center gap-2 p-1 text-sm font-medium">
            <span class="approve rounded-lg border border-primary px-3 py-1.5 text-primary">Approve {ex.sizes[0]}</span>
            <span class="rounded-lg border px-3 py-1.5">Approve {ex.sizes[1]}</span>
            <span class="rounded-lg border px-3 py-1.5">Reject</span>
          </div>
        </div>
        <div class="reveal" style:--at="{L.filled}s">
          <p class="ml-11 font-mono text-sm text-muted-foreground">
            <span class="text-primary">✓</span> filled {ex.sizes[0]} {ex.pair} · entry marked on chart
          </p>
        </div>
      </div>

      <!-- composer: your idea gets typed here first -->
      <div class="m-4 mt-0 flex items-center gap-3 rounded-2xl border px-4 py-3">
        <span class="composer-text min-w-0 flex-1 truncate text-sm">
          {#if typed === 0}<span class="text-muted-foreground">Describe a trading idea…</span>{:else}{ex.idea.slice(
              0,
              typed,
            )}{/if}<span class="caret ml-0.5 inline-block h-4 w-0.5 translate-y-0.5 bg-foreground/70"></span>
        </span>
        <span class="send grid size-8 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">↑</span>
      </div>
    </div>
  {/key}

  <figcaption class="sr-only">
    Concept preview: you describe a trading idea in the chat, for example "{EXAMPLES[0].idea}", and AlphaFund's AI agent
    writes the code and turns it into a strategy.
  </figcaption>
</figure>

<style>
  .scene {
    animation: scene-out 0.5s ease-in calc(var(--loop) - 600ms) forwards;
  }
  @keyframes scene-out {
    to {
      opacity: 0;
    }
  }

  /* composer: text is typed (JS), then cleared when "sent" */
  .composer-text {
    animation: hide 0.1s var(--send) forwards;
  }
  .caret {
    animation: blink 1s steps(1) infinite;
  }
  @keyframes blink {
    50% {
      opacity: 0;
    }
  }
  .send {
    animation: press 0.3s calc(var(--send) - 0.15s);
  }
  @keyframes press {
    50% {
      scale: 0.85;
    }
  }

  .user-msg {
    animation: pop 0.35s ease-out var(--send) both;
  }
  .agent-msg {
    animation: pop 0.35s ease-out var(--agent) both;
  }
  @keyframes pop {
    from {
      opacity: 0;
      transform: translateY(8px);
    }
  }
  @keyframes hide {
    to {
      opacity: 0;
    }
  }

  /* status line: shimmering "working" text, swapped for "done" when the strategy lands */
  .shimmer-text {
    background: linear-gradient(
        90deg,
        var(--muted-foreground) 0%,
        var(--foreground) 50%,
        var(--muted-foreground) 100%
      )
      0 0 / 200% 100%;
    background-clip: text;
    color: transparent;
    animation:
      shimmer 1.6s linear infinite,
      hide 0.2s calc(var(--code-end) + 0.9s) forwards;
  }
  @keyframes shimmer {
    to {
      background-position: -200% 0;
    }
  }
  .done {
    animation: pop 0.3s ease-out calc(var(--code-end) + 1s) both;
  }

  /* code: the box appears, each line is "typed" left to right, then the block folds away */
  .codebox {
    animation: pop 0.25s ease-out var(--code) both;
  }
  .line {
    animation: write 0.3s steps(6) var(--d) both;
  }
  @keyframes write {
    from {
      clip-path: inset(0 100% 0 0);
    }
    to {
      clip-path: inset(0 0 0 0);
    }
  }
  .seg {
    opacity: 0.8;
  }
  .seg.kw {
    background: light-dark(#7c3aed, #c4b5fd);
  }
  .seg.fn {
    background: light-dark(#0369a1, #7dd3fc);
  }
  .seg.str {
    background: light-dark(#15803d, #86efac);
  }
  .seg.num {
    background: light-dark(#b45309, #fcd34d);
  }
  .seg.tx {
    background: color-mix(in oklch, var(--foreground) 35%, transparent);
  }

  .code {
    grid-template-rows: 1fr;
    animation: fold 0.5s ease-in-out calc(var(--code-end) + 0.5s) forwards;
  }
  @keyframes fold {
    to {
      grid-template-rows: 0fr;
      opacity: 0;
    }
  }

  /* the strategy card arrives, then pulses once */
  .strategy {
    animation:
      pop 0.4s ease-out calc(var(--code-end) + 1s) both,
      ready 1.2s ease-out calc(var(--code-end) + 1.3s);
  }
  @keyframes ready {
    0% {
      box-shadow: 0 0 0 0 color-mix(in oklch, var(--primary) 60%, transparent);
    }
    100% {
      box-shadow: 0 0 0 14px transparent;
    }
  }

  /* step 2: chip appears, gets clicked, then the backtest message runs */
  .bt-chip {
    animation:
      pop 0.35s ease-out var(--b-chip) both,
      click 0.35s ease-in-out var(--b-press) forwards;
  }
  @keyframes click {
    40% {
      scale: 0.92;
    }
    100% {
      background: color-mix(in oklch, var(--primary) 20%, transparent);
    }
  }
  .bt-wrap {
    grid-template-rows: 1fr;
    animation: grow 0.5s ease-out var(--b-run) both;
  }
  @keyframes grow {
    from {
      grid-template-rows: 0fr;
    }
  }
  .bt-msg {
    animation: pop 0.35s ease-out calc(var(--b-run) + 0.15s) both;
  }
  .spinner {
    animation: spin 0.8s linear infinite;
  }
  @keyframes spin {
    to {
      rotate: 1turn;
    }
  }
  .tool-running {
    animation: hide 0.15s var(--b-done) forwards;
  }
  .tool-done {
    animation: pop 0.3s ease-out calc(var(--b-done) + 0.1s) both;
  }
  .bt-card {
    animation: pop 0.35s ease-out calc(var(--b-curve) - 0.2s) both;
  }
  .curve {
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
    animation: draw 1.9s ease-in-out var(--b-curve) forwards;
  }
  @keyframes draw {
    to {
      stroke-dashoffset: 0;
    }
  }
  .word {
    animation: word 0.25s ease-out var(--d) both;
  }
  @keyframes word {
    from {
      opacity: 0;
      filter: blur(3px);
    }
  }

  /* step 3 */
  .go-chip {
    animation:
      pop 0.35s ease-out var(--l-chip) both,
      click 0.35s ease-in-out var(--l-press) forwards;
  }
  /* a block that grows from 0 height (thread scrolls up), then fades its content in */
  .reveal {
    display: grid;
    grid-template-rows: 1fr;
    animation: grow 0.45s ease-out var(--at) both;
  }
  .reveal > * {
    min-height: 0;
    overflow: hidden;
    animation: pop 0.35s ease-out calc(var(--at) + 0.1s) both;
  }
  .approve {
    animation: approve 0.4s ease-in-out var(--l-click) forwards;
  }
  @keyframes approve {
    40% {
      scale: 0.92;
    }
    100% {
      background: var(--primary);
      color: var(--primary-foreground);
    }
  }
  .ping {
    animation: ping 1.2s ease-out infinite;
  }
  @keyframes ping {
    to {
      scale: 3;
      opacity: 0;
    }
  }
  .entry {
    animation: hide 0.4s reverse both;
  }

  .live-dot {
    animation: pulse 2s ease-in-out infinite;
  }
  @keyframes pulse {
    50% {
      opacity: 0.35;
    }
  }

  /* reduced motion: a still picture of the result (idea sent, strategy ready) */
  .still :global(*),
  .still {
    animation: none !important;
  }
  .still .curve {
    stroke-dashoffset: 0;
  }
  .still .tool-running,
  .still .working,
  .still .code,
  .still .composer-text {
    display: none;
  }
</style>
