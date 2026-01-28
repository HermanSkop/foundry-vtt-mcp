<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
    size?: 'sm' | 'md' | 'lg';
    disabled?: boolean;
    type?: 'button' | 'submit' | 'reset';
    class?: string;
    onclick?: (event: MouseEvent) => void;
    children: Snippet;
  }

  let {
    variant = 'primary',
    size = 'md',
    disabled = false,
    type = 'button',
    class: className = '',
    onclick,
    children,
  }: Props = $props();

  const sizeClass = $derived(size !== 'md' ? `daa-btn--${size}` : '');
</script>

<button {type} {disabled} class="daa-btn daa-btn--{variant} {sizeClass} {className}" {onclick}>
  {@render children()}
</button>

<style>
  /* Component inherits styles from global _components.scss */
</style>
