# Foundry MCP Bridge - Architecture Documentation

## Overview

The Foundry MCP Bridge is a Foundry VTT v13 module that provides AI assistant integration through the Model Context Protocol (MCP). This document describes the architecture, design patterns, and key components.

## Architecture Principles

### 1. **Clean Architecture**
- **Separation of Concerns**: Each module has a single, well-defined responsibility
- **Dependency Injection**: Services are injected through a centralized DI container
- **Interface-Based Design**: All major components implement interfaces for testability

### 2. **Type Safety**
- **Strict TypeScript**: All code uses strict TypeScript with no `any` types
- **Interface Definitions**: Comprehensive type definitions in `src/types/`
- **Type Guards**: Runtime type validation for external data

### 3. **Error Handling**
- **Centralized ErrorHandler**: All errors flow through `ErrorHandler` service
- **Consistent Logging**: Structured logging with context and severity levels
- **User-Friendly Messages**: Technical errors translated to user-friendly notifications

### 4. **Performance**
- **Performance Monitoring**: All critical operations tracked with `PerformanceMonitor`
- **Retry Logic**: Transient failures handled with exponential backoff via `RetryHandler`
- **Lazy Loading**: Services initialized only when needed

## Core Components

### Main Entry Point (`main.ts`)

**Responsibilities:**
- Module initialization and lifecycle management
- Dependency injection container setup
- Foundry VTT hook registration
- Global state management

**Key Classes:**
- `FoundryMCPBridge`: Main module class orchestrating all components

### Query System

#### QueryHandlers (`queries.ts`)
**Purpose**: Implements 40+ MCP query handlers for AI assistant operations

**Key Features:**
- GM-only access validation
- Input sanitization for all user data
- Comprehensive error handling
- Performance monitoring integration

**Handler Categories:**
- **Character**: Character info, actor lists, creature searches
- **Compendium**: Search, indexing, creature filtering
- **Scene**: Scene management, token operations
- **World**: World state, settings, system info
- **Journal**: Journal entry CRUD operations
- **Write**: Actor creation, journal updates, ownership changes
- **Dice**: Roll requests, roll state management
- **Campaign**: Campaign structure, progress tracking
- **Map**: Map generation via ComfyUI integration

#### QueryRegistry (`core/QueryRegistry.ts`)
**Purpose**: Centralized registry for query handlers

**Key Features:**
- Automatic method prefixing (e.g., `foundry-mcp-bridge.get-character-info`)
- Metadata support (category, risk level, description)
- Type-safe handler storage
- Query execution with logging

**Replaces**: Global `CONFIG.queries` pollution

#### QueryMetadata (`core/QueryMetadata.ts`)
**Purpose**: Metadata definitions for all 40+ queries

**Structure:**
```typescript
{
  method: string;           // Query method name
  metadata: {
    category: QueryCategory;  // character, compendium, scene, etc.
    riskLevel: RiskLevel;     // low, medium, high
    description: string;      // Human-readable description
    requirements: string[];   // Prerequisites (e.g., "GM access")
  }
}
```

### Communication Layer

#### SocketBridge (`socket-bridge.ts`)
**Purpose**: Manages WebSocket/WebRTC connections to MCP server

**Key Features:**
- Dual connection strategy (WebSocket for HTTP, WebRTC for HTTPS)
- Automatic reconnection with exponential backoff
- Connection state management
- Performance monitoring for all MCP queries

**Connection Flow:**
1. Detect protocol (HTTP vs HTTPS)
2. Attempt WebRTC for HTTPS, WebSocket for HTTP
3. Fallback to alternative if primary fails
4. Automatic reconnection on disconnect

#### WebRTCConnection (`webrtc-connection.ts`)
**Purpose**: WebRTC data channel implementation for HTTPS environments

**Key Features:**
- Signaling via WebSocket
- ICE candidate exchange
- Data channel management
- Connection state tracking

### Data Access Layer

#### FoundryDataAccess (`data-access.ts`)
**Purpose**: Abstraction layer for Foundry VTT API access

**Key Features:**
- Foundry state validation
- Sensitive data filtering
- Compendium search and indexing
- Actor/Scene/Journal CRUD operations
- Roll state management

**Security:**
- Removes sensitive fields (passwords, tokens, API keys)
- Circular reference protection
- Depth-limited recursion
- XSS prevention in HTML content

### Service Layer

#### CreatureIndexService (`services/CreatureIndexService.ts`)
**Purpose**: Builds and maintains searchable creature index

**Key Features:**
- Multi-system support (D&D 5e, Pathfinder 2e)
- Persistent index storage in world data
- Incremental updates
- Progress notifications

**Index Structure:**
- Challenge Rating / Level
- Creature Type
- Size
- Alignment
- Special Abilities (legendary actions, spells)
- Source compendium

#### JournalService (`services/JournalService.ts`)
**Purpose**: Journal entry management and campaign tracking

**Key Features:**
- Journal CRUD operations
- Campaign structure management
- Progress tracking
- Dashboard generation

#### PermissionService (`services/PermissionService.ts`)
**Purpose**: Permission validation and access control

**Key Features:**
- GM access validation
- User permission checks
- Risk level assessment

### Utilities

#### ErrorHandler (`core/ErrorHandler.ts`)
**Purpose**: Centralized error handling with logging and notifications

**Key Methods:**
- `handle()`: Synchronous error handling
- `handleAsync()`: Async operation wrapper
- `handleSync()`: Sync operation wrapper

**Features:**
- Structured error payloads
- User-friendly notifications
- Contextual logging
- Configurable severity levels

#### RetryHandler (`utils/RetryHandler.ts`)
**Purpose**: Exponential backoff retry logic for transient failures

**Key Methods:**
- `withRetry()`: Retry with exponential backoff
- `withTimeout()`: Timeout protection
- `withRetryAndTimeout()`: Combined retry + timeout

**Use Cases:**
- Network failures
- Temporary API errors
- Race conditions
- Resource contention

#### PerformanceMonitor (`utils/PerformanceMonitor.ts`)
**Purpose**: Operation performance tracking and alerting

**Key Methods:**
- `measure()`: Async operation measurement
- `measureSync()`: Sync operation measurement
- `getSummary()`: Aggregated metrics

**Features:**
- Threshold-based alerting (warn/error)
- Success rate tracking
- Rolling window (last 1000 metrics)
- Metadata support

#### InputSanitizer (`utils/InputSanitizer.ts`)
**Purpose**: Input validation and sanitization

**Key Methods:**
- `sanitizeHtml()`: XSS prevention for HTML
- `sanitizeString()`: String trimming and validation
- `sanitizeSearchQuery()`: Search query normalization
- `sanitizeRollFormula()`: Dice formula validation
- `sanitizeNumericInput()`: Number range validation

### UI Components

#### DMAssistantApp (`view/DMAssistantApp.ts`)
**Purpose**: Main assistant UI window (ApplicationV2)

**Features:**
- Svelte-based reactive UI
- Connection status display
- Service control buttons
- Settings integration

#### ConnectionStatusDialog (`view/ConnectionStatusDialog.ts`)
**Purpose**: Connection error dialog (DialogV2)

**Features:**
- Retry/Cancel options
- Error message display
- User-friendly error translation

## Design Patterns

### 1. Dependency Injection

**Container** (`core/Container.ts`):
```typescript
container.registerSingleton(TOKENS.QueryHandlers, () => new QueryHandlers(...));
const handlers = container.resolve<IQueryHandlers>(TOKENS.QueryHandlers);
```

**Benefits:**
- Testability (easy mocking)
- Loose coupling
- Lifecycle management

### 2. Registry Pattern

**QueryRegistry**:
- Centralized handler storage
- Metadata-driven registration
- Type-safe execution

### 3. Strategy Pattern

**Connection Strategy**:
- WebSocket for HTTP
- WebRTC for HTTPS
- Automatic fallback

### 4. Observer Pattern

**Foundry Hooks**:
- `init`: Module initialization
- `ready`: Post-initialization setup
- `renderJournalTextPageSheet`: Campaign dashboard hooks

## Data Flow

### MCP Query Execution

```
1. MCP Server → SocketBridge (WebSocket/WebRTC)
2. SocketBridge → QueryHandlers.executeQuery()
3. QueryRegistry → Specific Handler (e.g., handleGetCharacterInfo)
4. Handler → FoundryDataAccess (Foundry API)
5. FoundryDataAccess → Foundry VTT
6. Response ← Foundry VTT
7. Response ← FoundryDataAccess (sanitized)
8. Response ← Handler (validated)
9. Response ← QueryRegistry
10. Response ← SocketBridge → MCP Server
```

### Performance Monitoring

```
1. PerformanceMonitor.measure() wraps operation
2. Record start time (performance.now())
3. Execute operation
4. Record end time
5. Calculate duration
6. Check against thresholds (warn/error)
7. Log performance metrics
8. Store in rolling window
```

### Error Handling

```
1. Error occurs in handler
2. ErrorHandler.handleAsync() catches error
3. Convert to ErrorPayload
4. Log with context and severity
5. Notify user (if configured)
6. Rethrow (if configured)
```

## Security Considerations

### 1. GM-Only Access
All write operations and sensitive queries require GM access

### 2. Input Sanitization
All user inputs sanitized before processing:
- HTML: XSS prevention
- Strings: Trimming, length limits
- Numbers: Range validation
- Roll formulas: Pattern validation

### 3. Sensitive Data Filtering
Automatic removal of:
- Passwords
- API keys
- Tokens
- User credentials
- Private fields

### 4. Risk Levels
Queries categorized by risk:
- **Low**: Read-only, safe operations
- **Medium**: Write operations with validation
- **High**: Destructive operations requiring confirmation

## Performance Optimizations

### 1. Lazy Loading
Services initialized only when needed

### 2. Caching
- Creature index persisted to world data
- Compendium data cached during searches

### 3. Batch Operations
- Bulk actor creation
- Batch compendium indexing

### 4. Debouncing
- Search queries debounced
- UI updates throttled

## Testing Strategy

### Unit Tests
- Service layer (PermissionService, JournalService)
- Utilities (InputSanitizer, RetryHandler)
- Error handling

### Integration Tests
- Query execution flow
- Connection management
- Data access layer

### E2E Tests
- Full MCP query cycle
- UI interactions
- Error scenarios

## Migration Guide (v12 → v13)

### Deprecated APIs Replaced

1. **Dialog → DialogV2**
   - `Dialog.confirm()` → `DialogV2.wait()`
   - Button configuration changed to array format

2. **FormApplication → ApplicationV2**
   - Lifecycle methods updated
   - Render system modernized
   - Data flow simplified

3. **CONFIG.queries → QueryRegistry**
   - Global pollution eliminated
   - Type-safe handler storage
   - Metadata support added

## Future Enhancements

### Planned Features
1. **Advanced Retry Logic**: Circuit breaker pattern
2. **Metrics Dashboard**: Performance visualization
3. **Query Caching**: Response caching for read queries
4. **Batch API**: Bulk query execution
5. **Webhook Support**: Event-driven updates

### Technical Debt
1. Complete ErrorHandler integration (38+ remaining handlers)
2. Add retry logic to critical operations
3. Expand performance monitoring coverage
4. Add comprehensive unit tests
5. Document all public APIs

## Contributing

### Code Style
- Use TypeScript strict mode
- Follow existing patterns
- Add JSDoc comments
- Include error handling
- Add performance monitoring

### Pull Request Checklist
- [ ] TypeScript compiles without errors
- [ ] All handlers use ErrorHandler
- [ ] Critical operations have retry logic
- [ ] Performance monitoring added
- [ ] JSDoc comments added
- [ ] No `any` types used
- [ ] Input validation added
- [ ] Tests added/updated

## License

See LICENSE file in repository root.

