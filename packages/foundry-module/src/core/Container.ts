/**
 * Service with lifecycle support
 */
export interface IDisposable {
  cleanup?(): void | Promise<void>;
  dispose?(): void | Promise<void>;
}

interface RegistrationOptions {
  singleton?: boolean;
  name?: string | undefined; // Human-readable name for debugging
}

interface Registration<T> {
  factory: () => T;
  singleton: boolean;
  instance?: T | undefined;
  name?: string | undefined;
  createdAt?: Date | undefined;
}

/**
 * Enhanced Dependency Injection Container
 * Features:
 * - Singleton and transient lifetimes
 * - Lifecycle management (cleanup/dispose)
 * - Better error messages with token names
 * - Instance tracking for debugging
 */
export class Container {
  private registrations: Map<symbol, Registration<unknown>> = new Map();
  private resolving: Set<symbol> = new Set(); // Circular dependency detection

  /**
   * Register a service with the container
   */
  register<T>(token: symbol, factory: () => T, options: RegistrationOptions = {}): this {
    if (this.registrations.has(token)) {
      const existing = this.registrations.get(token);
      console.warn(`[Container] Overwriting existing registration for ${options.name || token.toString()}`);

      // Cleanup existing instance if it exists
      if (existing?.instance && this.isDisposable(existing.instance)) {
        this.disposeInstance(existing.instance);
      }
    }

    this.registrations.set(token, {
      factory,
      singleton: options.singleton ?? false,
      instance: undefined,
      name: options.name
    });

    return this; // Fluent API
  }

  /**
   * Register a singleton service
   */
  registerSingleton<T>(token: symbol, factory: () => T, name?: string): this {
    return this.register(token, factory, { singleton: true, name });
  }

  /**
   * Register a value directly (always singleton)
   */
  registerValue<T>(token: symbol, value: T, name?: string): this {
    return this.register(token, () => value, { singleton: true, name });
  }

  /**
   * Resolve a service from the container
   */
  resolve<T>(token: symbol): T {
    // Circular dependency detection
    if (this.resolving.has(token)) {
      const registration = this.registrations.get(token);
      const name = registration?.name || token.toString();
      throw new Error(`[Container] Circular dependency detected while resolving: ${name}`);
    }

    const registration = this.registrations.get(token);

    if (!registration) {
      throw new Error(`[Container] No registration found for token: ${token.toString()}. Did you forget to register it?`);
    }

    if (registration.singleton) {
      if (registration.instance === undefined) {
        this.resolving.add(token);
        try {
          registration.instance = registration.factory();
          registration.createdAt = new Date();

          // Call lifecycle hook if available
          if (this.hasLifecycleMethod(registration.instance, 'init')) {
            (registration.instance as any).init();
          }
        } finally {
          this.resolving.delete(token);
        }
      }
      return registration.instance as T;
    }

    // Transient - create new instance each time
    this.resolving.add(token);
    try {
      return registration.factory() as T;
    } finally {
      this.resolving.delete(token);
    }
  }

  /**
   * Try to resolve a service, return undefined if not registered
   */
  tryResolve<T>(token: symbol): T | undefined {
    if (!this.has(token)) {
      return undefined;
    }
    try {
      return this.resolve<T>(token);
    } catch {
      return undefined;
    }
  }

  /**
   * Check if a service is registered
   */
  has(token: symbol): boolean {
    return this.registrations.has(token);
  }

  /**
   * Unregister a service and cleanup its instance
   */
  unregister(token: symbol): void {
    const registration = this.registrations.get(token);

    if (registration?.instance && this.isDisposable(registration.instance)) {
      this.disposeInstance(registration.instance);
    }

    this.registrations.delete(token);
  }

  /**
   * Clear all registrations and dispose all instances
   */
  async clear(): Promise<void> {
    await this.disposeAll();
    this.registrations.clear();
  }

  /**
   * Get all registered token symbols
   */
  getRegisteredTokens(): symbol[] {
    return Array.from(this.registrations.keys());
  }

  /**
   * Get debug information about registered services
   */
  getDebugInfo(): Array<{
    name: string;
    singleton: boolean;
    instantiated: boolean;
    createdAt?: Date | undefined;
  }> {
    return Array.from(this.registrations.entries()).map(([token, reg]) => ({
      name: reg.name || token.toString(),
      singleton: reg.singleton,
      instantiated: reg.instance !== undefined,
      createdAt: reg.createdAt
    }));
  }

  /**
   * Dispose all singleton instances (cleanup lifecycle)
   */
  async disposeAll(): Promise<void> {
    const disposals: Promise<void>[] = [];

    for (const registration of this.registrations.values()) {
      if (registration.instance && this.isDisposable(registration.instance)) {
        disposals.push(this.disposeInstance(registration.instance));
      }
    }

    await Promise.all(disposals);
  }

  /**
   * Check if an instance has a cleanup/dispose method
   */
  private isDisposable(instance: unknown): instance is IDisposable {
    return (
      instance !== null &&
      typeof instance === 'object' &&
      ('cleanup' in instance || 'dispose' in instance)
    );
  }

  /**
   * Check if an instance has a specific lifecycle method
   */
  private hasLifecycleMethod(instance: unknown, method: string): boolean {
    return (
      instance !== null &&
      typeof instance === 'object' &&
      method in instance &&
      typeof (instance as any)[method] === 'function'
    );
  }

  /**
   * Dispose a single instance
   */
  private async disposeInstance(instance: IDisposable): Promise<void> {
    try {
      if (instance.cleanup) {
        const result = instance.cleanup();
        if (result instanceof Promise) {
          await result;
        }
      } else if (instance.dispose) {
        const result = instance.dispose();
        if (result instanceof Promise) {
          await result;
        }
      }
    } catch (error) {
      console.error('[Container] Error disposing instance:', error);
    }
  }
}

