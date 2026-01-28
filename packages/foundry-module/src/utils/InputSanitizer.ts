/**
 * Input Sanitization and Validation Utilities
 * Provides centralized input validation and sanitization to prevent security vulnerabilities
 */

import { MODULE_ID } from '../constants.js';
import { ValidationError } from '../types/errors.js';

/**
 * Validation result interface
 */
export interface ValidationResult {
  valid: boolean;
  sanitized: string;
  error?: string;
}

/**
 * Input Sanitizer
 * Centralized utilities for validating and sanitizing user inputs
 */
export class InputSanitizer {
  /**
   * Sanitize HTML content for journal entries
   * Removes potentially dangerous HTML while preserving safe formatting
   *
   * @param html - Raw HTML content
   * @returns Sanitized HTML safe for rendering
   */
  static sanitizeHtml(html: string): string {
    if (!html || typeof html !== 'string') {
      return '';
    }

    // Create a temporary DOM element to parse HTML
    const temp = document.createElement('div');
    temp.innerHTML = html;

    // Remove script tags and event handlers
    const scripts = temp.querySelectorAll('script');
    scripts.forEach(script => script.remove());

    // Remove event handler attributes
    const allElements = temp.querySelectorAll('*');
    allElements.forEach(element => {
      // Remove all on* event attributes
      Array.from(element.attributes).forEach(attr => {
        if (attr.name.startsWith('on')) {
          element.removeAttribute(attr.name);
        }
      });

      // Remove javascript: URLs
      ['href', 'src', 'action', 'formaction'].forEach(attrName => {
        const attrValue = element.getAttribute(attrName);
        if (attrValue && attrValue.trim().toLowerCase().startsWith('javascript:')) {
          element.removeAttribute(attrName);
        }
      });
    });

    return temp.innerHTML;
  }

  /**
   * Sanitize folder or file name
   * Prevents path traversal and invalid characters
   *
   * @param name - Raw folder/file name
   * @returns Sanitized name safe for file system
   * @throws {ValidationError} If name is invalid or empty after sanitization
   */
  static sanitizeFolderName(name: string): string {
    if (!name || typeof name !== 'string') {
      throw new ValidationError('INVALID_FOLDER_NAME', 'Folder name must be a non-empty string');
    }

    // Remove path traversal attempts and invalid characters
    const sanitized = name
      .replace(/\.\./g, '')           // Remove parent directory references
      .replace(/[\/\\]/g, '')          // Remove path separators
      .replace(/[<>:"|?*]/g, '')       // Remove invalid filename characters
      .replace(/[\x00-\x1F\x7F]/g, '') // Remove control characters
      .trim();

    if (sanitized.length === 0) {
      throw new ValidationError('INVALID_FOLDER_NAME', 'Folder name cannot be empty after sanitization');
    }

    if (sanitized.length > 255) {
      throw new ValidationError('INVALID_FOLDER_NAME', 'Folder name too long (max 255 characters)');
    }

    return sanitized;
  }

  /**
   * Sanitize search query
   * Prevents ReDoS attacks and validates query format
   *
   * @param query - Raw search query
   * @returns Sanitized query safe for searching
   * @throws {ValidationError} If query is invalid
   */
  static sanitizeSearchQuery(query: string): string {
    if (!query || typeof query !== 'string') {
      throw new ValidationError('INVALID_SEARCH_QUERY', 'Search query must be a non-empty string');
    }

    const trimmed = query.trim();

    if (trimmed.length < 2) {
      throw new ValidationError('INVALID_SEARCH_QUERY', 'Search query must be at least 2 characters');
    }

    if (trimmed.length > 200) {
      throw new ValidationError('INVALID_SEARCH_QUERY', 'Search query too long (max 200 characters)');
    }

    // Remove special regex characters that could cause ReDoS
    // Keep basic characters safe for searching
    const sanitized = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    return sanitized;
  }

  /**
   * Validate and sanitize dice roll formula
   * Only allows valid dice notation to prevent code injection
   *
   * @param formula - Raw dice formula
   * @returns Validation result with sanitized formula
   */
  static validateRollFormula(formula: string): ValidationResult {
    if (!formula || typeof formula !== 'string') {
      return {
        valid: false,
        sanitized: '1d20',
        error: 'Invalid formula: empty or not a string'
      };
    }

    const trimmed = formula.trim();

    // Only allow: digits, d, +, -, *, /, (, ), spaces, and common dice modifiers
    // This regex is intentionally restrictive to prevent code injection
    const validFormulaPattern = /^[\d\s+\-*/()d.khlrxKHLRX]+$/;

    if (!validFormulaPattern.test(trimmed)) {
      console.warn(`[${MODULE_ID}] Invalid roll formula rejected: ${trimmed}`);
      return {
        valid: false,
        sanitized: '1d20',
        error: `Invalid characters in roll formula: ${trimmed}`
      };
    }

    // Additional check: must contain at least one 'd' for dice or be a simple number/expression
    const hasDice = /\d+d\d+/i.test(trimmed);
    const isSimpleNumber = /^[\d+\-*/() ]+$/.test(trimmed);

    if (!hasDice && !isSimpleNumber) {
      console.warn(`[${MODULE_ID}] Roll formula must contain dice notation: ${trimmed}`);
      return {
        valid: false,
        sanitized: '1d20',
        error: `Roll formula must contain dice notation: ${trimmed}`
      };
    }

    return { valid: true, sanitized: trimmed };
  }

  /**
   * Escape HTML attribute value
   * Prevents attribute injection attacks
   *
   * @param str - Raw attribute value
   * @returns Escaped attribute value
   */
  static escapeHtmlAttribute(str: string): string {
    if (!str || typeof str !== 'string') {
      return '';
    }

    return str
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  /**
   * Validate Foundry document ID
   * Ensures ID is a valid format
   *
   * @param id - Document ID to validate
   * @param minLength - Minimum expected length (default: 16)
   * @returns True if valid ID format
   */
  static isValidDocumentId(id: string, minLength: number = 16): boolean {
    if (!id || typeof id !== 'string') {
      return false;
    }

    // Foundry IDs are typically 16+ alphanumeric characters
    const idPattern = /^[a-zA-Z0-9]+$/;
    return idPattern.test(id) && id.length >= minLength;
  }

  /**
   * Validate and sanitize actor/document name
   * Ensures name is safe for display and storage
   *
   * @param name - Raw name
   * @returns Sanitized name
   * @throws {ValidationError} If name is invalid
   */
  static sanitizeDocumentName(name: string): string {
    if (!name || typeof name !== 'string') {
      throw new ValidationError('INVALID_NAME', 'Name must be a non-empty string');
    }

    const trimmed = name.trim();

    if (trimmed.length === 0) {
      throw new ValidationError('INVALID_NAME', 'Name cannot be empty');
    }

    if (trimmed.length > 100) {
      throw new ValidationError('INVALID_NAME', 'Name too long (max 100 characters)');
    }

    // Remove control characters but keep unicode
    const sanitized = trimmed.replace(/[\x00-\x1F\x7F]/g, '');

    if (sanitized.length === 0) {
      throw new ValidationError('INVALID_NAME', 'Name cannot be empty after sanitization');
    }

    return sanitized;
  }

  /**
   * Validate numeric value within range
   *
   * @param value - Value to validate
   * @param min - Minimum allowed value
   * @param max - Maximum allowed value
   * @param fieldName - Field name for error messages
   * @returns Validated number
   * @throws {ValidationError} If value is invalid or out of range
   */
  static validateNumber(
    value: unknown,
    min: number,
    max: number,
    fieldName: string = 'value'
  ): number {
    if (typeof value !== 'number' || isNaN(value)) {
      throw new ValidationError('INVALID_NUMBER', `${fieldName} must be a valid number`);
    }

    if (value < min || value > max) {
      throw new ValidationError(
        'OUT_OF_RANGE',
        `${fieldName} must be between ${min} and ${max}`
      );
    }

    return value;
  }

  /**
   * Validate array of IDs
   * Ensures all IDs are valid format
   *
   * @param ids - Array of IDs to validate
   * @param maxLength - Maximum array length
   * @returns Validated array of IDs
   * @throws {ValidationError} If array is invalid
   */
  static validateIdArray(ids: unknown, maxLength: number = 100): string[] {
    if (!Array.isArray(ids)) {
      throw new ValidationError('INVALID_ARRAY', 'IDs must be an array');
    }

    if (ids.length === 0) {
      throw new ValidationError('INVALID_ARRAY', 'IDs array cannot be empty');
    }

    if (ids.length > maxLength) {
      throw new ValidationError('INVALID_ARRAY', `Too many IDs (max ${maxLength})`);
    }

    // Validate each ID
    const validIds: string[] = [];
    for (const id of ids) {
      if (typeof id !== 'string' || !this.isValidDocumentId(id)) {
        throw new ValidationError('INVALID_ID', `Invalid ID format: ${id}`);
      }
      validIds.push(id);
    }

    return validIds;
  }

  /**
   * Sanitize URL to prevent XSS
   * Only allows http, https, and data URLs
   *
   * @param url - Raw URL
   * @returns Sanitized URL or empty string if invalid
   */
  static sanitizeUrl(url: string): string {
    if (!url || typeof url !== 'string') {
      return '';
    }

    const trimmed = url.trim();

    // Only allow safe protocols
    const safeProtocols = ['http:', 'https:', 'data:'];
    try {
      const parsed = new URL(trimmed);
      if (!safeProtocols.includes(parsed.protocol)) {
        console.warn(`[${MODULE_ID}] Unsafe URL protocol rejected: ${parsed.protocol}`);
        return '';
      }
      return trimmed;
    } catch {
      // Not a valid URL, might be a relative path
      // Check for javascript: or other dangerous patterns
      if (trimmed.toLowerCase().includes('javascript:')) {
        console.warn(`[${MODULE_ID}] Dangerous URL pattern rejected: ${trimmed}`);
        return '';
      }
      return trimmed;
    }
  }
}
