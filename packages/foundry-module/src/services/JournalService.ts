/**
 * Journal Service
 * Manages journal entries and quest notes
 */

import type { IJournalService } from './interfaces.js';
import { permissionManager } from '../permissions.js';

export class JournalService implements IJournalService {
  private moduleId = 'foundry-mcp-bridge';

  /**
   * Validate Foundry is ready
   */
  private validateFoundryState(): void {
    if (!game.ready) {
      throw new Error('Foundry VTT is not ready yet');
    }
  }

  /**
   * Audit logging helper
   */
  private auditLog(action: string, request: any, result: 'success' | 'failure', error?: string): void {
    const logEntry = {
      timestamp: new Date().toISOString(),
      action,
      user: game.user?.name || 'Unknown',
      result,
      request,
      error,
    };
    console.log(`[${this.moduleId}] Audit:`, logEntry);
  }

  /**
   * Get or create a folder for organizing content
   */
  async getOrCreateFolder(folderName: string, type: 'JournalEntry'): Promise<string | null> {
    try {
      // Look for existing folder
      const existingFolder = game.folders?.find((f: any) =>
        f.name === folderName && f.type === type
      );

      if (existingFolder) {
        return existingFolder.id;
      }

      // Create folder for journals
      const description = `Quest and content for: ${folderName}`;

      const folderData = {
        name: folderName,
        type: type,
        description: description,
        color: '#f39c12', // Orange for journals
        sort: 0,
        parent: null,
        flags: {
          'foundry-mcp-bridge': {
            mcpGenerated: true,
            createdAt: new Date().toISOString(),
            questContext: folderName
          }
        }
      };

      const folder = await Folder.create(folderData);
      return folder?.id || null;
    } catch (error) {
      console.warn(`[${this.moduleId}] Failed to create folder "${folderName}":`, error);
      // Return null so items are created without folders rather than failing
      return null;
    }
  }

  /**
   * Create journal entry for quests
   */
  async createJournalEntry(request: { name: string; content: string; folderName?: string }): Promise<{ id: string; name: string }> {
    this.validateFoundryState();

    // Use permission system for journal creation
    const permissionCheck = permissionManager.checkWritePermission('createActor', {
      quantity: 1, // Treat journal creation similar to actor creation for permissions
    });

    if (!permissionCheck.allowed) {
      throw new Error(`Journal creation denied: ${permissionCheck.reason}`);
    }

    try {
      // Create journal entry with proper Foundry v13 structure
      const journalData = {
        name: request.name,
        pages: [{
          type: 'text',
          name: 'Quest Details', // Use generic page name to avoid title repetition
          text: {
            content: request.content
          }
        }],
        ownership: { default: 0 }, // GM only by default
        folder: await this.getOrCreateFolder(request.folderName || request.name, 'JournalEntry')
      };

      const journal = await JournalEntry.create(journalData);

      if (!journal) {
        throw new Error('Failed to create journal entry');
      }

      const result = {
        id: journal.id,
        name: journal.name || request.name,
      };

      this.auditLog('createJournalEntry', request, 'success');
      return result;

    } catch (error) {
      this.auditLog('createJournalEntry', request, 'failure', error instanceof Error ? error.message : 'Unknown error');
      throw error;
    }
  }

  /**
   * List all journal entries
   */
  async listJournals(): Promise<Array<{ id: string; name: string; type: string }>> {
    this.validateFoundryState();

    return game.journal.map((journal: any) => ({
      id: journal.id || '',
      name: journal.name || '',
      type: 'JournalEntry',
    }));
  }

  /**
   * Get journal entry content
   */
  async getJournalContent(journalId: string): Promise<{ content: string } | null> {
    this.validateFoundryState();

    const journal = game.journal.get(journalId);
    if (!journal) {
      return null;
    }

    // Get first text page content
    const firstPage = journal.pages.find((page: any) => page.type === 'text');
    if (!firstPage) {
      return { content: '' };
    }

    return {
      content: firstPage.text?.content || '',
    };
  }

  /**
   * Update journal entry content
   */
  async updateJournalContent(request: { journalId: string; content: string }): Promise<{ success: boolean }> {
    this.validateFoundryState();

    // Use permission system for journal updates - treating as createActor permission level
    const permissionCheck = permissionManager.checkWritePermission('createActor', {
      quantity: 1, // Treat journal updates similar to actor creation for permissions
    });

    if (!permissionCheck.allowed) {
      throw new Error(`Journal update denied: ${permissionCheck.reason}`);
    }

    try {

      const journal = game.journal.get(request.journalId);
      if (!journal) {
        throw new Error('Journal entry not found');
      }


      // Update first text page or create one if none exists
      const firstPage = journal.pages.find((page: any) => page.type === 'text');

      if (firstPage) {
        // Update existing page
        await firstPage.update({
          'text.content': request.content,
        });
      } else {
        // Create new text page
        await journal.createEmbeddedDocuments('JournalEntryPage', [{
          type: 'text',
          name: 'Quest Details', // Use generic page name to avoid title repetition
          text: {
            content: request.content,
          },
        }]);
      }

      this.auditLog('updateJournalContent', request, 'success');
      return { success: true };

    } catch (error) {
      this.auditLog('updateJournalContent', request, 'failure', error instanceof Error ? error.message : 'Unknown error');
      throw error;
    }
  }

  /**
   * Cleanup method for IDisposable (no cleanup needed for journal service)
   */
  async cleanup(): Promise<void> {
    // No resources to clean up
  }
}
