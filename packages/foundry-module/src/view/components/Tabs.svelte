<script lang="ts">
    import type { Snippet } from "svelte";

    interface Tab {
        id: string;
        label: string;
        icon?: string;
    }

    interface Props {
        tabs: Tab[];
        activeTab?: string;
        class?: string;
        onchange?: (tabId: string) => void;
        children: Snippet<[string]>;
    }

    let {
        tabs,
        activeTab = $bindable(tabs[0]?.id ?? ""),
        class: className = "",
        onchange,
        children,
    }: Props = $props();

    function selectTab(tabId: string) {
        activeTab = tabId;
        onchange?.(tabId);
    }
</script>

<div class="daa-tabs {className}">
    <div class="daa-tabs__list" role="tablist">
        {#each tabs as tab (tab.id)}
            <button
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                class="daa-tabs__tab"
                class:daa-tabs__tab--active={activeTab === tab.id}
                onclick={() => selectTab(tab.id)}
            >
                {#if tab.icon}
                    <i class={tab.icon}></i>
                {/if}
                {tab.label}
            </button>
        {/each}
    </div>

    <div class="daa-tabs__content" role="tabpanel">
        {@render children(activeTab)}
    </div>
</div>

<style>
    /* Component inherits styles from global _components.scss */
</style>
