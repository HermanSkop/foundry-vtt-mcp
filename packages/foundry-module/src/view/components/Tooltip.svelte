<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    text: string;
    position?: 'top' | 'bottom' | 'left' | 'right';
    class?: string;
    children: Snippet;
  }

  let { text, position = 'top', class: className = '', children }: Props = $props();
</script>

<span class="daa-tooltip daa-tooltip--{position} {className}">
  {@render children()}
  <span class="daa-tooltip__content" role="tooltip">
    {text}
  </span>
</span>

<style>
  /* Component inherits styles from global _components.scss */
</style>
