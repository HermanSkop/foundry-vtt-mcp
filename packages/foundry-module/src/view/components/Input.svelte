<script lang="ts">
  interface Props {
    value?: string;
    placeholder?: string;
    label?: string;
    error?: string;
    disabled?: boolean;
    type?: 'text' | 'password' | 'email' | 'number' | 'search';
    id?: string;
    class?: string;
    oninput?: (event: Event) => void;
    onchange?: (event: Event) => void;
  }

  let {
    value = $bindable(''),
    placeholder = '',
    label = '',
    error = '',
    disabled = false,
    type = 'text',
    id = '',
    class: className = '',
    oninput,
    onchange,
  }: Props = $props();

  const internalId = `daa-input-${Math.random().toString(36).slice(2, 9)}`;
  let inputId = $derived(id || internalId);
</script>

<div class="daa-input-wrapper {className}">
  {#if label}
    <label class="daa-label" for={inputId}>{label}</label>
  {/if}

  <input
    {type}
    id={inputId}
    class="daa-input"
    class:daa-input--error={!!error}
    bind:value
    {placeholder}
    {disabled}
    {oninput}
    {onchange}
  />

  {#if error}
    <span class="daa-input-error">{error}</span>
  {/if}
</div>

<style>
  .daa-input-wrapper {
    display: flex;
    flex-direction: column;
  }
</style>
