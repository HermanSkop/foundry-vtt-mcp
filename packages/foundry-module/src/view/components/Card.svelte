<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    elevated?: boolean;
    interactive?: boolean;
    class?: string;
    header?: Snippet;
    footer?: Snippet;
    children: Snippet;
  }

  let {
    elevated = false,
    interactive = false,
    class: className = '',
    header,
    footer,
    children,
  }: Props = $props();

  let modifierClasses = $derived(
    [elevated ? 'daa-card--elevated' : '', interactive ? 'daa-card--interactive' : '']
      .filter(Boolean)
      .join(' ')
  );
</script>

<div class="daa-card {modifierClasses} {className}">
  {#if header}
    <div class="daa-card__header">
      {@render header()}
    </div>
  {/if}

  <div class="daa-card__body">
    {@render children()}
  </div>

  {#if footer}
    <div class="daa-card__footer">
      {@render footer()}
    </div>
  {/if}
</div>

<style>
  /* Component inherits styles from global _components.scss */
</style>
