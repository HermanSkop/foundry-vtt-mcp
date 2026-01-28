<script lang="ts">
    import type { Snippet } from "svelte";

    interface Props {
        variant?:
            | "default"
            | "success"
            | "warning"
            | "danger"
            | "info"
            | "accent";
        class?: string;
        children: Snippet;
    }

    let {
        variant = "default",
        class: className = "",
        children,
    }: Props = $props();
</script>

<span class="daa-badge daa-badge--{variant} {className}">
    {@render children()}
</span>

<style>
    /* Component inherits styles from global _components.scss */
</style>
