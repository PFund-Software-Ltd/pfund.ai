<script lang="ts">
  import Hero from "#lib/components/Hero.svelte";
  // TEMP: venue logos overpromise while AlphaFund is Hyperliquid-only. Restore when more venues work
  // import LogoMarquee from "#lib/components/LogoMarquee.svelte";
  import AutonomyDial from "#lib/components/AutonomyDial.svelte";
  import PackageShowcase from "#lib/components/packages/PackageShowcase.svelte";
  import SubscribeSection from "#lib/components/SubscribeSection.svelte";
</script>

<Hero />
<!-- TEMP: see the LogoMarquee import above -->
<!-- <LogoMarquee /> -->
<AutonomyDial />
<PackageShowcase />
<SubscribeSection />
