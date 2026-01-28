<script lang="ts">
  interface Props {
    value?: string;
    placeholder?: string;
    label?: string;
    error?: string;
    disabled?: boolean;
    rows?: number;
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
    rows = 4,
    id = '',
    class: className = '',
    oninput,
    onchange,
  }: Props = $props();

  const internalId = `daa-textarea-${Math.random().toString(36).slice(2, 9)}`;
  let inputId = $derived(id || internalId);
</script>

<div class="daa-textarea-wrapper {className}">
  {#if label}
    <label class="daa-label" for={inputId}>{label}</label>
  {/if}

  <textarea
    id={inputId}
    class="daa-textarea"
    class:daa-input--error={!!error}
    bind:value
    {placeholder}
    {disabled}
    {rows}
    {oninput}
    {onchange}
  ></textarea>

  {#if error}
    <span class="daa-input-error">{error}</span>
  {/if}
</div>

<style>
  .daa-textarea-wrapper {
    display: flex;
    flex-direction: column;
  }
</style>
