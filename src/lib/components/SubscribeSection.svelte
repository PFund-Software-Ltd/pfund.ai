<script lang="ts">
  // Closing call to action at the bottom of the landing page: catches people who read everything,
  // when the hero's form is far above them. TODO: placeholder copy/sizes
  import SubscribeForm from "./SubscribeForm.svelte";
</script>

<!-- no card: sits on the page background, so it reads as the page's closing note rather than another block -->
<section class="max-w-380 mx-auto px-4 py-8 lg:py-16">
  <div class="mx-auto max-w-xl">
    <!-- same form as the hero's, plus a heading: the hook, while the form's label says what they'll get -->
    <SubscribeForm source="bottom" heading="Stay in the loop" />
  </div>
</section>
