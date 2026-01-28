/**
 * Performance Monitor Utility
 * Tracks operation performance metrics with threshold-based alerting
 *
 * @module PerformanceMonitor
 */

import { Logger } from '../logger.js';

/**
 * Performance metrics for a single operation execution
 */
export interface PerformanceMetrics {
  /** Name of the operation being measured */
  operationName: string;
  /** Start timestamp (performance.now()) */
  startTime: number;
  /** End timestamp (performance.now()) */
  endTime: number;
  /** Duration in milliseconds */
  durationMs: number;
  /** Whether the operation completed successfully */
  success: boolean;
  /** Error message if operation failed */
  error?: string;
  /** Additional metadata about the operation */
  metadata?: Record<string, unknown>;
}

/**
 * Performance threshold configuration for alerting
 */
export interface PerformanceThresholds {
  /** Warn threshold in milliseconds */
  warn?: number;
  /** Error threshold in milliseconds */
  error?: number;
}

/**
 * Performance Monitor
 * Tracks and reports operation performance with configurable thresholds
 * Maintains a rolling window of the last 1000 metrics
 */
export class PerformanceMonitor {
  private static metrics: PerformanceMetrics[] = [];
  private static readonly MAX_METRICS = 1000;
  private static enabled = true;

  /**
   * Enable or disable performance monitoring
   * @param enabled - Whether to enable monitoring
   */
  static setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  /**
   * Measure async operation performance with automatic tracking
   * Records timing, success/failure, and checks against thresholds
   *
   * @template T - Return type of the operation
   * @param operationName - Human-readable operation name
   * @param operation - Async function to measure
   * @param thresholds - Optional warn/error thresholds in milliseconds
   * @param metadata - Optional metadata to attach to metrics
   * @returns Promise resolving to operation result
   * @throws Re-throws any error from the operation after recording metrics
   *
   * @example
   * ```typescript
   * const result = await PerformanceMonitor.measure(
   *   'database-query',
   *   async () => await db.query('SELECT * FROM users'),
   *   { warn: 100, error: 500 },
   *   { queryType: 'SELECT' }
   * );
   * ```
   */
  static async measure<T>(
    operationName: string,
    operation: () => Promise<T>,
    thresholds?: PerformanceThresholds,
    metadata?: Record<string, unknown>
  ): Promise<T> {
    if (!this.enabled) {
      return operation();
    }

    const startTime = performance.now();
    let success = true;
    let error: string | undefined;

    try {
      const result = await operation();
      return result;
    } catch (err) {
      success = false;
      error = err instanceof Error ? err.message : String(err);
      throw err;
    } finally {
      const endTime = performance.now();
      const durationMs = endTime - startTime;

      const metric: PerformanceMetrics = {
        operationName,
        startTime,
        endTime,
        durationMs,
        success,
        error,
        metadata
      };

      this.recordMetric(metric);
      this.checkThresholds(metric, thresholds);
    }
  }

  /**
   * Measure synchronous operation performance with automatic tracking
   * Records timing, success/failure, and checks against thresholds
   *
   * @template T - Return type of the operation
   * @param operationName - Human-readable operation name
   * @param operation - Synchronous function to measure
   * @param thresholds - Optional warn/error thresholds in milliseconds
   * @param metadata - Optional metadata to attach to metrics
   * @returns Operation result
   * @throws Re-throws any error from the operation after recording metrics
   *
   * @example
   * ```typescript
   * const result = PerformanceMonitor.measureSync(
   *   'data-transform',
   *   () => transformData(input),
   *   { warn: 50, error: 200 }
   * );
   * ```
   */
  static measureSync<T>(
    operationName: string,
    operation: () => T,
    thresholds?: PerformanceThresholds,
    metadata?: Record<string, unknown>
  ): T {
    if (!this.enabled) {
      return operation();
    }

    const startTime = performance.now();
    let success = true;
    let error: string | undefined;

    try {
      const result = operation();
      return result;
    } catch (err) {
      success = false;
      error = err instanceof Error ? err.message : String(err);
      throw err;
    } finally {
      const endTime = performance.now();
      const durationMs = endTime - startTime;

      const metric: PerformanceMetrics = {
        operationName,
        startTime,
        endTime,
        durationMs,
        success,
        error,
        metadata
      };

      this.recordMetric(metric);
      this.checkThresholds(metric, thresholds);
    }
  }

  /**
   * Record a performance metric
   * Maintains a rolling window of MAX_METRICS entries
   * @private
   */
  private static recordMetric(metric: PerformanceMetrics): void {
    this.metrics.push(metric);

    if (this.metrics.length > this.MAX_METRICS) {
      this.metrics.shift();
    }
  }

  /**
   * Check metric against thresholds and log warnings/errors
   * @private
   */
  private static checkThresholds(metric: PerformanceMetrics, thresholds?: PerformanceThresholds): void {
    if (!thresholds) return;

    if (thresholds.error && metric.durationMs > thresholds.error) {
      Logger.error(`Performance: ${metric.operationName} took ${metric.durationMs.toFixed(2)}ms (threshold: ${thresholds.error}ms)`);
    } else if (thresholds.warn && metric.durationMs > thresholds.warn) {
      Logger.warn(`Performance: ${metric.operationName} took ${metric.durationMs.toFixed(2)}ms (threshold: ${thresholds.warn}ms)`);
    } else {
      Logger.debug(`Performance: ${metric.operationName} completed in ${metric.durationMs.toFixed(2)}ms`);
    }
  }

  /**
   * Get recorded metrics, optionally filtered by operation name
   *
   * @param operationName - Optional operation name to filter by
   * @returns Array of performance metrics
   */
  static getMetrics(operationName?: string): PerformanceMetrics[] {
    if (operationName) {
      return this.metrics.filter(m => m.operationName === operationName);
    }
    return [...this.metrics];
  }

  /**
   * Calculate average execution time for an operation
   *
   * @param operationName - Operation name to calculate average for
   * @returns Average time in milliseconds, or null if no metrics found
   */
  static getAverageTime(operationName: string): number | null {
    const operationMetrics = this.getMetrics(operationName);
    if (operationMetrics.length === 0) return null;

    const total = operationMetrics.reduce((sum, m) => sum + m.durationMs, 0);
    return total / operationMetrics.length;
  }

  /**
   * Clear all recorded metrics
   */
  static clearMetrics(): void {
    this.metrics = [];
  }

  /**
   * Get performance summary for all operations
   * Aggregates metrics by operation name with count, average time, and success rate
   *
   * @returns Summary object keyed by operation name
   *
   * @example
   * ```typescript
   * const summary = PerformanceMonitor.getSummary();
   * // {
   * //   'database-query': { count: 150, avgMs: 45.2, successRate: 98.7 },
   * //   'api-call': { count: 80, avgMs: 120.5, successRate: 95.0 }
   * // }
   * ```
   */
  static getSummary(): Record<string, { count: number; avgMs: number; successRate: number }> {
    const summary: Record<string, { count: number; totalMs: number; successes: number }> = {};

    for (const metric of this.metrics) {
      if (!summary[metric.operationName]) {
        summary[metric.operationName] = { count: 0, totalMs: 0, successes: 0 };
      }

      summary[metric.operationName].count++;
      summary[metric.operationName].totalMs += metric.durationMs;
      if (metric.success) {
        summary[metric.operationName].successes++;
      }
    }

    const result: Record<string, { count: number; avgMs: number; successRate: number }> = {};
    for (const [name, data] of Object.entries(summary)) {
      result[name] = {
        count: data.count,
        avgMs: data.totalMs / data.count,
        successRate: (data.successes / data.count) * 100
      };
    }

    return result;
  }
}

