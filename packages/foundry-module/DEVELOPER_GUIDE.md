# Foundry MCP Bridge - Developer Guide

## Getting Started

### Prerequisites

- Node.js 18+ and pnpm
- Foundry VTT v13 installed
- TypeScript 5.9+
- Basic understanding of Foundry VTT module development

### Development Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd foundry-vtt-mcp
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Build the module**
   ```bash
   cd packages/foundry-module
   pnpm build
   ```

4. **Development mode (watch)**
   ```bash
   pnpm dev
   ```

5. **Type checking**
   ```bash
   pnpm typecheck
   ```

### Project Structure

```
packages/foundry-module/
├── src/
│   ├── core/              # Core infrastructure
│   │   ├── Container.ts   # Dependency injection
│   │   ├── ErrorHandler.ts
│   │   ├── QueryRegistry.ts
│   │   └── QueryMetadata.ts
│   ├── services/          # Business logic services
│   │   ├── CreatureIndexService.ts
│   │   ├── JournalService.ts
│   │   └── PermissionService.ts
│   ├── utils/             # Utility functions
│   │   ├── RetryHandler.ts
│   │   ├── PerformanceMonitor.ts
│   │   └── InputSanitizer.ts
│   ├── types/             # TypeScript type definitions
│   ├── view/              # UI components (Svelte)
│   ├── main.ts            # Entry point
│   ├── queries.ts         # Query handlers
│   ├── socket-bridge.ts   # WebSocket/WebRTC
│   └── data-access.ts     # Foundry API wrapper
├── templates/             # HTML templates
├── styles/                # CSS/SCSS styles
├── dist/                  # Build output
└── module.json            # Foundry module manifest
```

## Adding a New Query Handler

### Step 1: Define the Query Metadata

Add to `src/core/QueryMetadata.ts`:

```typescript
{
  method: 'my-new-query',
  metadata: {
    category: 'character',  // or compendium, scene, world, etc.
    riskLevel: 'low',       // low, medium, or high
    description: 'Description of what this query does',
    requirements: ['GM access']  // Optional requirements
  }
}
```

### Step 2: Add Type Definitions

Add to `src/types/queries.ts`:

```typescript
export interface MyNewQueryRequest {
  param1: string;
  param2?: number;
}

export interface MyNewQueryResponse {
  success: boolean;
  data?: SomeType;
  error?: string;
}
```

### Step 3: Implement the Handler

Add to `src/queries.ts`:

```typescript
private async handleMyNewQuery(data: MyNewQueryRequest): Promise<MyNewQueryResponse> {
  return this.errorHandler.handleAsync('myNewQuery', async () => {
    // 1. Validate GM access (if needed)
    const gmCheck = this.validateGMAccess();
    if (!gmCheck.allowed) {
      return { error: 'Access denied', success: false };
    }

    // 2. Validate Foundry state
    this.dataAccess.validateFoundryState();

    // 3. Sanitize inputs
    const param1 = InputSanitizer.sanitizeString(data.param1);
    const param2 = data.param2 
      ? InputSanitizer.sanitizeNumericInput(data.param2, 0, 100, 50)
      : undefined;

    // 4. Perform operation
    const result = await this.dataAccess.someOperation(param1, param2);

    // 5. Return result
    return { success: true, data: result };
  }, { 
    notify: true,  // Show user notification on error
    rethrow: true, // Re-throw error after handling
    userMessage: 'Failed to execute my new query'
  }) as Promise<MyNewQueryResponse>;
}
```

### Step 4: Register the Handler

The handler is automatically registered via `QueryMetadata.ts`. The registry uses reflection to find the handler method:

```typescript
// Method name must match: handle + PascalCase(method-name)
// my-new-query → handleMyNewQuery
```

### Step 5: Test the Handler

```typescript
// In Foundry console:
const result = await game.modules.get('foundry-mcp-bridge')
  .api.queryHandlers.executeQuery('my-new-query', {
    param1: 'test',
    param2: 42
  });
console.log(result);
```

## Best Practices

### 1. Error Handling

**Always use ErrorHandler:**
```typescript
// ✅ Good
return this.errorHandler.handleAsync('operation', async () => {
  // operation code
}, { notify: true, rethrow: true });

// ❌ Bad
try {
  // operation code
} catch (error) {
  console.error(error);
  throw error;
}
```

### 2. Input Validation

**Always sanitize user inputs:**
```typescript
// ✅ Good
const name = InputSanitizer.sanitizeString(data.name);
const count = InputSanitizer.sanitizeNumericInput(data.count, 1, 100, 10);

// ❌ Bad
const name = data.name;
const count = data.count;
```

### 3. Performance Monitoring

**Monitor critical operations:**
```typescript
// ✅ Good
await PerformanceMonitor.measure(
  'expensive-operation',
  async () => await expensiveOperation(),
  { warn: 1000, error: 5000 }
);

// ❌ Bad
await expensiveOperation();
```

### 4. Retry Logic

**Use retry for transient failures:**
```typescript
// ✅ Good
await RetryHandler.withRetryAndTimeout(
  async () => await networkOperation(),
  'networkOperation',
  { maxAttempts: 3, delayMs: 1000 },
  10000
);

// ❌ Bad
await networkOperation();
```

### 5. Type Safety

**Never use `any`:**
```typescript
// ✅ Good
function processData(data: MyDataType): ResultType {
  // ...
}

// ❌ Bad
function processData(data: any): any {
  // ...
}
```

## Common Patterns

### Pattern 1: GM-Only Query

```typescript
private async handleGMOnlyQuery(data: RequestType): Promise<ResponseType> {
  return this.errorHandler.handleAsync('gmOnlyQuery', async () => {
    const gmCheck = this.validateGMAccess();
    if (!gmCheck.allowed) {
      return { error: 'Access denied', success: false };
    }

    this.dataAccess.validateFoundryState();
    
    // Query logic here
    
    return { success: true, data: result };
  }, { notify: true, rethrow: true });
}
```

### Pattern 2: Compendium Search

```typescript
private async handleSearchQuery(data: SearchRequest): Promise<SearchResult[]> {
  return this.errorHandler.handleAsync('searchQuery', async () => {
    const gmCheck = this.validateGMAccess();
    if (!gmCheck.allowed) {
      return { error: 'Access denied', success: false };
    }

    this.dataAccess.validateFoundryState();

    const query = InputSanitizer.sanitizeSearchQuery(data.query);
    const packType = data.packType 
      ? InputSanitizer.sanitizeString(data.packType) 
      : undefined;

    return await this.dataAccess.searchCompendium(query, packType, data.filters);
  }, { notify: false, rethrow: true });
}
```

### Pattern 3: Write Operation

```typescript
private async handleWriteOperation(data: WriteRequest): Promise<WriteResponse> {
  return this.errorHandler.handleAsync('writeOperation', async () => {
    const gmCheck = this.validateGMAccess();
    if (!gmCheck.allowed) {
      return { error: 'Access denied', success: false };
    }

    this.dataAccess.validateFoundryState();

    const name = InputSanitizer.sanitizeString(data.name);
    const content = InputSanitizer.sanitizeHtml(data.content);

    // Perform write operation with retry
    return await RetryHandler.withRetry(
      async () => await this.dataAccess.writeOperation(name, content),
      'writeOperation',
      { maxAttempts: 3, delayMs: 1000 }
    );
  }, { 
    notify: true, 
    rethrow: true,
    userMessage: 'Failed to perform write operation'
  });
}
```

## Debugging

### Enable Debug Logging

In Foundry settings:
```
Module Settings → Foundry MCP Bridge → Debug Logging: ON
```

### Console Debugging

```javascript
// Access module instance
const bridge = game.modules.get('foundry-mcp-bridge').api;

// Check connection status
bridge.socketBridge.getConnectionState();

// List registered queries
bridge.queryHandlers.getRegisteredMethods();

// Get query metadata
bridge.queryHandlers.registry.getMetadata('get-character-info');

// Execute query manually
await bridge.queryHandlers.executeQuery('get-character-info', {
  characterName: 'Test Character'
});

// View performance metrics
PerformanceMonitor.getSummary();

// Clear performance metrics
PerformanceMonitor.clearMetrics();
```

### Common Issues

**Issue: Handler not found**
- Check method name matches pattern: `handle + PascalCase(method-name)`
- Verify query is in `QueryMetadata.ts`
- Check handler is bound correctly in `registerHandlers()`

**Issue: Type errors**
- Run `pnpm typecheck` to see all type errors
- Ensure all types are imported correctly
- Check for missing type definitions

**Issue: Connection fails**
- Check MCP server is running
- Verify WebSocket/WebRTC configuration
- Check browser console for CORS errors
- Try both connection types (WebSocket/WebRTC)

## Testing

### Manual Testing

1. **Build the module**
   ```bash
   pnpm build
   ```

2. **Copy to Foundry modules directory**
   ```bash
   cp -r dist/* /path/to/foundry/Data/modules/foundry-mcp-bridge/
   ```

3. **Restart Foundry VTT**

4. **Enable module in world**

5. **Test in console**
   ```javascript
   const bridge = game.modules.get('foundry-mcp-bridge').api;
   await bridge.queryHandlers.executeQuery('test-query', { ... });
   ```

### Automated Testing

```bash
# Run type checking
pnpm typecheck

# Run linter (if configured)
pnpm lint

# Run tests (if configured)
pnpm test
```

## Deployment

### Building for Production

```bash
# Clean build
rm -rf dist
pnpm build

# Verify build
ls -la dist/
```

### Module Manifest

Update `module.json`:
- Version number
- Compatibility range
- Dependencies
- Changelog

### Release Checklist

- [ ] All TypeScript compiles without errors
- [ ] All handlers use ErrorHandler
- [ ] Performance monitoring added to critical paths
- [ ] Input validation on all user inputs
- [ ] JSDoc comments on public APIs
- [ ] CHANGELOG.md updated
- [ ] Version bumped in module.json
- [ ] Build tested in Foundry VTT
- [ ] No console errors
- [ ] All features working

## Resources

- [Foundry VTT API Documentation](https://foundryvtt.com/api/)
- [Foundry VTT v13 Migration Guide](https://foundryvtt.com/article/v13/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Svelte Documentation](https://svelte.dev/docs)

## Getting Help

- Check ARCHITECTURE.md for system design
- Review existing handlers for examples
- Search Foundry VTT Discord
- Open GitHub issue for bugs

## Contributing

See ARCHITECTURE.md for contribution guidelines and code style requirements.

