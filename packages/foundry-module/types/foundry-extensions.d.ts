// Extended Foundry VTT type definitions for MCP module

declare global {
  // Foundry VTT v13 ApplicationV2 base class
  namespace foundry {
    namespace applications {
      namespace api {
        interface ApplicationV2Options {
          id?: string;
          tag?: string;
          window?: {
            title?: string;
            icon?: string;
            resizable?: boolean;
            minimizable?: boolean;
          };
          classes?: string[];
          position?: {
            width?: number;
            height?: number;
            top?: number;
            left?: number;
          };
        }

        interface ApplicationV2Parts {
          [key: string]: {
            template?: string;
            id?: string;
            classes?: string[];
          };
        }

        class ApplicationV2 {
          static DEFAULT_OPTIONS: ApplicationV2Options;
          static PARTS: ApplicationV2Parts;

          element: HTMLElement;
          options: ApplicationV2Options;
          position: { width: number; height: number; top?: number; left?: number };

          constructor(options?: Partial<ApplicationV2Options>);

          render(force?: boolean | { force?: boolean }): Promise<this>;
          close(options?: object): Promise<this>;

          protected _prepareContext(options: object): Promise<object>;
          protected _renderHTML(context: object, options: object): Promise<HTMLElement>;
          protected _replaceHTML(result: HTMLElement, content: HTMLElement, options: object): void;
          protected _onRender(context: object, options: object): void;
          protected _onClose(options: object): Promise<void>;
          protected _attachFrameListeners(): void;
        }

        /**
         * Mixin function that adds Handlebars template rendering to ApplicationV2
         * Usage: class MyApp extends HandlebarsApplicationMixin(ApplicationV2) {}
         */
        function HandlebarsApplicationMixin<T extends typeof ApplicationV2>(
          base: T
        ): T & {
          new(...args: any[]): InstanceType<T> & {
            _renderHTML(context: object, options: object): Promise<HTMLElement>;
            _replaceHTML(result: HTMLElement, content: HTMLElement, options: object): void;
          };
        };
      }
      const instances: Map<string, any>;
    }
  }

  interface Game {
    socket: {
      on(event: string, handler: (...args: any[]) => void): void;
      off(event: string, handler?: (...args: any[]) => void): void;
      emit(event: string, data?: any): void;
    };
    settings: {
      get(module: string, key: string): any;
      set(module: string, key: string, value: any): Promise<any>;
      register(module: string, key: string, options: any): void;
    };
    user: {
      id: string;
      name: string;
      isGM: boolean;
    };
    world: {
      id: string;
      title: string;
    };
    system: {
      id: string;
      version: string;
    };
    version: string;
    actors: Collection<Actor>;
    scenes: Collection<Scene>;
    packs: Collection<CompendiumCollection>;
    users: Collection<User>;
  }

  interface CONFIG {
    queries: Record<string, (...args: any[]) => any>;
  }

  interface Hooks {
    on(event: string, fn: Function): number;
    once(event: string, fn: Function): number;
    off(event: string, hookId: number): void;
    call(event: string, ...args: any[]): void;
  }

  interface UI {
    notifications: {
      info(message: string): void;
      warn(message: string): void;
      error(message: string): void;
    };
  }

  const game: Game;
  const CONFIG: CONFIG;
  const Hooks: Hooks;
  const ui: UI;
  const console: Console;

  // Module-specific window extensions
  interface Window {
    foundryMCPBridge?: any;
  }
}

export {};