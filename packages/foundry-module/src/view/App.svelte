<script lang="ts">
  import { Button, Card, Badge, Tabs, IconButton, Tooltip } from './components';

  interface Props {
    moduleId: string;
  }

  let { moduleId }: Props = $props();

  const tabs = [
    { id: 'chat', label: 'Chat', icon: 'fas fa-comments' },
    { id: 'tools', label: 'Tools', icon: 'fas fa-wand-magic-sparkles' },
    { id: 'settings', label: 'Settings', icon: 'fas fa-cog' },
  ];

  function sendHelloToChat() {
    ChatMessage.create({
      content: '<h2>👋 Hello from DM AI Assistant!</h2><p>The module is working!</p>',
      speaker: {
        alias: 'DM AI Assistant',
      },
    });
  }
</script>

<div class="dm-assistant-container">
  <header class="dm-assistant-header">
    <div class="header-content">
      <h1>DM AI Assistant</h1>
      <Badge variant="accent">Beta</Badge>
    </div>
    <p class="subtitle">Your AI-powered Dungeon Master helper</p>
  </header>

  <Tabs {tabs} class="dm-assistant-tabs">
    {#snippet children(activeTab)}
      {#if activeTab === 'chat'}
        <Card class="content-card">
          {#snippet header()}
            <h3>Quick Actions</h3>
          {/snippet}

          <div class="action-group">
            <Button variant="primary" onclick={sendHelloToChat}>
              <i class="fas fa-comment"></i>
              Say Hello to Chat
            </Button>

            <Button variant="secondary">
              <i class="fas fa-dice-d20"></i>
              Roll Initiative
            </Button>
          </div>

          <div class="button-showcase">
            <h4>Button Variants</h4>
            <div class="button-row">
              <Button variant="primary" size="sm">Primary</Button>
              <Button variant="secondary" size="sm">Secondary</Button>
              <Button variant="ghost" size="sm">Ghost</Button>
              <Button variant="danger" size="sm">Danger</Button>
            </div>
          </div>
        </Card>
      {:else if activeTab === 'tools'}
        <Card class="content-card">
          {#snippet header()}
            <h3>DM Tools</h3>
          {/snippet}

          <div class="tools-grid">
            <Tooltip text="Generate random NPC">
              <IconButton icon="fas fa-user-plus" variant="secondary" title="Generate NPC" />
            </Tooltip>
            <Tooltip text="Roll on random table">
              <IconButton icon="fas fa-dice" variant="secondary" title="Random Table" />
            </Tooltip>
            <Tooltip text="Weather generator">
              <IconButton icon="fas fa-cloud-sun" variant="secondary" title="Weather" />
            </Tooltip>
            <Tooltip text="Name generator">
              <IconButton icon="fas fa-signature" variant="secondary" title="Names" />
            </Tooltip>
          </div>

          <div class="badge-showcase">
            <h4>Status Badges</h4>
            <div class="badge-row">
              <Badge variant="success">Active</Badge>
              <Badge variant="warning">Pending</Badge>
              <Badge variant="danger">Error</Badge>
              <Badge variant="info">Info</Badge>
            </div>
          </div>
        </Card>
      {:else if activeTab === 'settings'}
        <Card class="content-card">
          {#snippet header()}
            <h3>Settings</h3>
          {/snippet}

          <p class="text-muted">Settings will be available in a future update.</p>
        </Card>
      {/if}
    {/snippet}
  </Tabs>

  <footer class="dm-assistant-footer">
    <span>Module: {moduleId}</span>
  </footer>
</div>

<style lang="scss">
  .dm-assistant-container {
    display: flex;
    flex-direction: column;
    height: 100%;
    padding: var(--daa-spacing-md);
    box-sizing: border-box;
    font-family: var(--daa-font-primary);
    background: var(--daa-bg-primary);
    color: var(--daa-text-primary);
  }

  .dm-assistant-header {
    text-align: center;
    margin-bottom: var(--daa-spacing-md);
    padding-bottom: var(--daa-spacing-md);
    border-bottom: 1px solid var(--daa-border);

    .header-content {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: var(--daa-spacing-sm);
    }

    h1 {
      margin: 0;
      font-size: 1.5rem;
      color: var(--daa-text-primary);
    }

    .subtitle {
      margin: var(--daa-spacing-xs) 0 0;
      font-size: 0.85rem;
      color: var(--daa-text-secondary);
    }
  }

  .action-group {
    display: flex;
    flex-direction: column;
    gap: var(--daa-spacing-sm);
    margin-bottom: var(--daa-spacing-lg);
  }

  .button-showcase,
  .badge-showcase {
    margin-top: var(--daa-spacing-md);

    h4 {
      margin: 0 0 var(--daa-spacing-sm);
      font-size: 0.875rem;
      color: var(--daa-text-secondary);
      font-weight: 500;
    }
  }

  .button-row,
  .badge-row {
    display: flex;
    flex-wrap: wrap;
    gap: var(--daa-spacing-xs);
  }

  .tools-grid {
    display: flex;
    justify-content: space-around;
    align-items: center;
    gap: var(--daa-spacing-sm);
    margin-bottom: var(--daa-spacing-lg);
  }

  .text-muted {
    color: var(--daa-text-muted);
    font-size: 0.875rem;
  }

  .dm-assistant-footer {
    margin-top: var(--daa-spacing-md);
    padding-top: var(--daa-spacing-sm);
    border-top: 1px solid var(--daa-border);
    text-align: center;
    font-size: 0.75rem;
    color: var(--daa-text-muted);
  }
</style>
