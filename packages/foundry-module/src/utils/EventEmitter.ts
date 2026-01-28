type EventCallback<T extends unknown[]> = (...args: T) => void;

export class TypedEventEmitter<TEvents extends Record<string, unknown[]>> {
  private listeners: Map<keyof TEvents, Set<EventCallback<unknown[]>>> = new Map();

  on<K extends keyof TEvents>(event: K, callback: EventCallback<TEvents[K]>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback as EventCallback<unknown[]>);

    return () => this.off(event, callback);
  }

  off<K extends keyof TEvents>(event: K, callback: EventCallback<TEvents[K]>): void {
    this.listeners.get(event)?.delete(callback as EventCallback<unknown[]>);
  }

  emit<K extends keyof TEvents>(event: K, ...args: TEvents[K]): void {
    this.listeners.get(event)?.forEach(callback => {
      try {
        callback(...args);
      } catch (error) {
        console.error(`Error in event listener for ${String(event)}:`, error);
      }
    });
  }

  once<K extends keyof TEvents>(event: K, callback: EventCallback<TEvents[K]>): () => void {
    const wrapper = ((...args: TEvents[K]) => {
      this.off(event, wrapper);
      callback(...args);
    }) as EventCallback<TEvents[K]>;

    return this.on(event, wrapper);
  }

  removeAllListeners<K extends keyof TEvents>(event?: K): void {
    if (event) {
      this.listeners.delete(event);
    } else {
      this.listeners.clear();
    }
  }

  listenerCount<K extends keyof TEvents>(event: K): number {
    return this.listeners.get(event)?.size ?? 0;
  }
}

