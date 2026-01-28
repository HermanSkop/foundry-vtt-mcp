/**
 * Simple async lock/mutex implementation to prevent race conditions
 * Ensures only one async operation can execute at a time
 */
export class AsyncLock {
  private queue: Array<() => void> = [];
  private locked = false;

  /**
   * Acquire the lock. If already locked, waits until released.
   * Returns a release function that must be called when done.
   */
  async acquire(): Promise<() => void> {
    // If not locked, acquire immediately
    if (!this.locked) {
      this.locked = true;
      return this.createReleaseFunction();
    }

    // If locked, wait in queue
    await new Promise<void>(resolve => {
      this.queue.push(resolve);
    });

    // When we get here, the lock has been granted
    this.locked = true;
    return this.createReleaseFunction();
  }

  /**
   * Execute a function with the lock held
   * Automatically acquires and releases the lock
   */
  async withLock<T>(fn: () => Promise<T>): Promise<T> {
    const release = await this.acquire();
    try {
      return await fn();
    } finally {
      release();
    }
  }

  /**
   * Check if the lock is currently held
   */
  isLocked(): boolean {
    return this.locked;
  }

  /**
   * Create a release function that releases the lock
   */
  private createReleaseFunction(): () => void {
    return () => {
      // If there are waiters in queue, grant lock to next one
      if (this.queue.length > 0) {
        const resolve = this.queue.shift()!;
        resolve(); // This will cause the next waiter's acquire() to complete
      } else {
        // No one waiting, unlock
        this.locked = false;
      }
    };
  }
}
