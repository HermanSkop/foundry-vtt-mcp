/**
 * DM Assistant Application
 * Foundry ApplicationV2 wrapper for the Svelte UI
 */

import App from './App.svelte';
import { mount, unmount } from 'svelte';
import { MODULE_ID } from '../constants.js';
import { Logger } from '../logger.js';

// Check Foundry version and ApplicationV2 availability
Logger.group('🔍 ApplicationV2 Compatibility Check', true);
Logger.value('Foundry version', game?.version || 'unknown');
Logger.value('foundry object exists', !!foundry);
Logger.value('foundry.applications exists', !!foundry?.applications);
Logger.value('foundry.applications.api exists', !!foundry?.applications?.api);
Logger.value('ApplicationV2 exists', !!foundry?.applications?.api?.ApplicationV2);
Logger.groupEnd();

if (!foundry?.applications?.api?.ApplicationV2) {
    Logger.error('ApplicationV2 not available - Foundry v13+ required!');
    Logger.error(`Current Foundry version: ${game?.version}`);
    Logger.error('Please upgrade to Foundry VTT v13 or higher to use this module.');
}

// Type-safe access to Foundry v13 ApplicationV2
const ApplicationV2Base = foundry?.applications?.api?.ApplicationV2 || class FallbackApp {
    constructor() {
        const version = (game as any)?.version || 'unknown';
        throw new Error(`ApplicationV2 not available. Foundry v13+ required (current: ${version})`);
    }
};

// Type-safe access to HandlebarsApplicationMixin
const HandlebarsApplicationMixin = foundry?.applications?.api?.HandlebarsApplicationMixin || ((base: any) => base);

export class DMAssistantApp extends HandlebarsApplicationMixin(ApplicationV2Base) {
    private svelteComponent: ReturnType<typeof mount> | null = null;

    static override DEFAULT_OPTIONS = {
        id: `${MODULE_ID}-app`,
        tag: 'div',
        window: {
            title: 'Foundry MCP Assistant',
            icon: 'fas fa-robot',
            resizable: true,
            minimizable: true,
        },
        classes: [MODULE_ID, 'app-v2', 'dm-ai-assistant'],
        position: {
            width: 400,
            height: 500,
        },
    };

    static override PARTS = {
        main: {
            template: 'modules/foundry-mcp-bridge/templates/dm-assistant.html',
        },
    };

    protected async _prepareContext(_options: object): Promise<object> {
        Logger.debug('_prepareContext called');
        return {
            moduleId: MODULE_ID,
        };
    }

    protected override _onRender(context: object, options: object): void {
        Logger.log('🎨 Rendering DM Assistant App...');
        Logger.value('element', this.element);
        super._onRender(context, options);

        // Mount Svelte component if not already mounted
        if (this.svelteComponent) {
            Logger.debug('Svelte component already mounted, skipping');
            return;
        }

        // Find the container in the rendered content
        const container = this.element.querySelector(`#${MODULE_ID}-svelte-root`);
        if (!container) {
            Logger.error('Svelte container not found in rendered content!');
            Logger.value('Element HTML', this.element.innerHTML);
            return;
        }

        Logger.log('📦 Mounting Svelte component...');
        Logger.value('container', container);
        this.svelteComponent = mount(App, {
            target: container,
            props: {
                moduleId: MODULE_ID,
            },
        });
        Logger.success('Svelte component mounted successfully!');
    }

    override async _onClose(options: object): Promise<void> {
        Logger.debug('_onClose called');
        if (this.svelteComponent) {
            unmount(this.svelteComponent);
            this.svelteComponent = null;
        }
        await super._onClose(options);
    }
}
