import { MODULE_ID } from '../constants.js';

const DialogV2 = foundry?.applications?.api?.DialogV2;

export interface ConnectionFailureInfo {
  url: string;
  error: Error;
  attemptNumber: number;
  maxAttempts: number;
  willRetry: boolean;
}

export interface ConnectionStatusDialogCallbacks {
  onRetry: () => Promise<void>;
  onConfigure: () => void;
}

export class ConnectionStatusDialog {
  private dialog: InstanceType<typeof DialogV2> | null = null;
  private isShowing = false;
  private lastFailureInfo: ConnectionFailureInfo | null = null;

  constructor(private readonly callbacks: ConnectionStatusDialogCallbacks) {}

  show(failureInfo: ConnectionFailureInfo): void {
    if (this.isShowing) {
      return;
    }

    if (!DialogV2) {
      console.error(`${MODULE_ID} | DialogV2 not available - Foundry v13+ required`);
      return;
    }

    this.lastFailureInfo = failureInfo;
    this.isShowing = true;

    const content = this.buildContent(failureInfo);

    this.dialog = new DialogV2({
      window: {
        title: 'DM AI Assistant - Connection Error',
        icon: 'fas fa-exclamation-triangle'
      },
      content,
      buttons: [
        {
          action: 'retry',
          icon: 'fas fa-sync-alt',
          label: 'Retry Connection',
          default: true,
          callback: () => this.handleRetry()
        },
        {
          action: 'configure',
          icon: 'fas fa-cog',
          label: 'Configure Settings',
          callback: () => this.handleConfigure()
        },
        {
          action: 'dismiss',
          icon: 'fas fa-times',
          label: 'Dismiss',
          callback: () => this.handleDismiss()
        }
      ],
      close: () => {
        this.isShowing = false;
        this.dialog = null;
      },
      position: {
        width: 450
      },
      classes: ['dm-ai-assistant', 'connection-status-dialog']
    });

    this.dialog.render(true);
  }

  private buildContent(failureInfo: ConnectionFailureInfo): string {
    const statusMessage = failureInfo.willRetry
      ? `<p class="hint">Automatic reconnection will continue in the background.</p>`
      : `<p class="notification warning">All automatic reconnection attempts have been exhausted.</p>`;

    return `
      <div class="connection-error-content">
        <div class="error-icon">
          <i class="fas fa-exclamation-triangle fa-3x" style="color: var(--color-level-warning, #f0ad4e);"></i>
        </div>
        <div class="error-details">
          <p><strong>Unable to connect to the AI Assistant bridge server.</strong></p>
          <p>The module cannot communicate with Layer 2 (Unified Bridge).</p>
          <div class="form-group">
            <label>Server URL:</label>
            <code>${this.escapeHtml(failureInfo.url)}</code>
          </div>
          <div class="form-group">
            <label>Error:</label>
            <span class="error-message">${this.escapeHtml(failureInfo.error.message)}</span>
          </div>
          <div class="form-group">
            <label>Attempts:</label>
            <span>${failureInfo.attemptNumber} of ${failureInfo.maxAttempts}</span>
          </div>
          ${statusMessage}
          <p class="hint">The module will continue to work in offline mode. AI features will be unavailable until connection is restored.</p>
        </div>
      </div>
    `;
  }

  private escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  private async handleRetry(): Promise<void> {
    this.close();
    try {
      await this.callbacks.onRetry();
    } catch (error) {
      console.error(`${MODULE_ID} | Retry connection failed:`, error);
    }
  }

  private handleConfigure(): void {
    this.close();
    this.callbacks.onConfigure();
  }

  private handleDismiss(): void {
    this.close();
  }

  close(): void {
    if (this.dialog) {
      this.dialog.close();
      this.dialog = null;
    }
    this.isShowing = false;
  }

  isVisible(): boolean {
    return this.isShowing;
  }

  getLastFailureInfo(): ConnectionFailureInfo | null {
    return this.lastFailureInfo;
  }
}

