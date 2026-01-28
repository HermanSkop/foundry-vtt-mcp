<script lang="ts">
  interface Props {
    icon: string;
    title?: string;
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
    size?: 'sm' | 'md' | 'lg';
    disabled?: boolean;
    class?: string;
    onclick?: (event: MouseEvent) => void;
  }

  let {
    icon,
    title = '',
    variant = 'ghost',
    size = 'md',
    disabled = false,
    class: className = '',
    onclick,
  }: Props = $props();

  let sizeClass = $derived(size !== 'md' ? `daa-btn--${size}` : '');
</script>

<button
  type="button"
  {disabled}
  {title}
  aria-label={title}
  class="daa-btn daa-btn--icon daa-btn--{variant} {sizeClass} {className}"
  {onclick}
>
  <i class={icon}></i>
</button>

<style>
  /* Component inherits styles from global _components.scss */
</style>
