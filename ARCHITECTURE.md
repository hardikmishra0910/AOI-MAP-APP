# Architecture Documentation

## System Overview

The AOI Map Creator is a client-side single-page application (SPA) built with modern web technologies. It follows a component-based architecture with unidirectional data flow.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         Browser (Client)                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │                    React Application                      │ │
│  │                                                           │ │
│  │  ┌─────────────┐  ┌──────────────┐  ┌────────────────┐  │ │
│  │  │   Sidebar   │  │  SearchBar   │  │    MapView     │  │ │
│  │  │             │  │              │  │                │  │ │
│  │  │ - Tools     │  │ - Geocoding  │  │ - Leaflet Map  │  │ │
│  │  │ - Layers    │  │ - Search     │  │ - WMS Layer    │  │ │
│  │  │ - Drawings  │  │              │  │ - Drawings     │  │ │
│  │  └──────┬──────┘  └──────┬───────┘  └───────┬────────┘  │ │
│  │         │                │                   │           │ │
│  │         └────────────────┼───────────────────┘           │ │
│  │                          │                               │ │
│  │                  ┌───────▼────────┐                      │ │
│  │                  │  Zustand Store │                      │ │
│  │                  │                │                      │ │
│  │                  │ - Map State    │                      │ │
│  │                  │ - Drawings     │                      │ │
│  │                  │ - Layers       │                      │ │
│  │                  └───────┬────────┘                      │ │
│  │                          │                               │ │
│  │                  ┌───────▼────────┐                      │ │
│  │                  │  localStorage  │                      │ │
│  │                  │  (Persist)     │                      │ │
│  │                  └────────────────┘                      │ │
│  └───────────────────────────────────────────────────────────┘ │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ HTTP Requests
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
        ▼                     ▼                     ▼
┌───────────────┐   ┌──────────────────┐   ┌──────────────┐
│  NRW WMS API  │   │  Nominatim API   │   │ OpenStreetMap│
│               │   │                  │   │   Tiles      │
│ - Orthophotos │   │ - Geocoding      │   │ - Base Layer │
└───────────────┘   └──────────────────┘   └──────────────┘
```

## Component Hierarchy

```
App
└── HomePage
    ├── Sidebar
    │   ├── DrawingTools
    │   ├── LayerManager
    │   └── DrawingsList
    ├── SearchBar
    └── MapView
        ├── MapContainer (Leaflet)
        ├── TileLayer (OSM)
        ├── WMSTileLayer (NRW)
        ├── MapController
        ├── DrawingHandler
        └── DrawingsLayer
            ├── Marker (Points)
            ├── Polyline (Lines)
            └── Polygon (Polygons)
```

## Data Flow

### 1. User Interaction Flow

```
User Action → Component Event Handler → Zustand Action → State Update → Component Re-render
```

Example: Drawing a point
```
1. User clicks "Point" button
2. Sidebar calls setDrawingMode('point')
3. Zustand updates drawingMode state
4. MapView re-renders with new mode
5. User clicks on map
6. DrawingHandler captures click
7. Calls addDrawing() with coordinates
8. Zustand adds drawing to state
9. DrawingsLayer re-renders with new marker
10. Persist middleware saves to localStorage
```

### 2. Map Interaction Flow

```
Map Event → Leaflet Handler → React Component → Zustand Store → UI Update
```

### 3. Search Flow

```
User Input → Geocoding Hook → Nominatim API → Coordinates → Map Center Update
```

## State Management

### Zustand Store Structure

```typescript
{
  // Map viewport state
  center: [51.2277, 6.7735],
  zoom: 13,
  
  // Layer configuration
  layers: [
    { id: 'wms-orthophoto', name: 'NRW Orthophotos', visible: true, type: 'wms' },
    { id: 'drawings', name: 'My Drawings', visible: true, type: 'drawing' }
  ],
  
  // User drawings
  drawings: [
    {
      id: '1234-5678',
      type: 'point',
      coordinates: [51.2277, 6.7735],
      name: 'Point 1234567890',
      createdAt: '2024-01-15T10:30:00Z'
    }
  ],
  
  // UI state
  drawingMode: null, // 'point' | 'line' | 'polygon' | null
  selectedFeature: null // drawing id or null
}
```

### State Persistence

- **What's Persisted:** Only `drawings` array
- **Storage:** Browser localStorage
- **Key:** `map-storage`
- **Format:** JSON
- **Hydration:** Automatic on app load

## API Integration

### 1. WMS Service (NRW Orthophotos)

**Type:** Raster tile service
**Protocol:** WMS 1.3.0
**Usage:** Direct integration via Leaflet WMSTileLayer

```typescript
<WMSTileLayer
  url="https://www.wms.nrw.de/geobasis/wms_nw_dop"
  layers="nw_dop_rgb"
  format="image/png"
  transparent={true}
/>
```

### 2. Nominatim Geocoding

**Type:** REST API
**Protocol:** HTTPS
**Rate Limit:** 1 req/sec
**Usage:** Custom hook with fetch

```typescript
const response = await fetch(
  `https://nominatim.openstreetmap.org/search?format=json&q=${query}`
);
```

### 3. OpenStreetMap Tiles

**Type:** Raster tile service
**Protocol:** HTTPS
**Usage:** Base layer via Leaflet TileLayer

## Performance Optimizations

### 1. Rendering Optimizations

- **React.memo** - Memoize expensive components
- **useMemo/useCallback** - Prevent unnecessary recalculations
- **Key Props** - Stable keys for list rendering
- **Conditional Rendering** - Only render visible layers

### 2. State Optimizations

- **Selective Subscriptions** - Components subscribe to specific state slices
- **Shallow Equality** - Zustand uses shallow comparison
- **Batched Updates** - React 18 automatic batching

### 3. Bundle Optimizations

- **Code Splitting** - Vite automatic chunking
- **Tree Shaking** - Remove unused code
- **Minification** - Terser for production builds
- **Compression** - Gzip/Brotli enabled

### 4. Network Optimizations

- **Tile Caching** - Browser caches map tiles
- **HTTP/2** - Multiplexed connections
- **CDN** - Static assets served from CDN (production)

## Security Considerations

### Current Implementation

- ✅ HTTPS for all API calls
- ✅ No sensitive data stored
- ✅ Client-side only (no backend vulnerabilities)
- ✅ TypeScript type safety

### Production Requirements

- ⚠️ Content Security Policy (CSP) headers
- ⚠️ Input sanitization for search queries
- ⚠️ Rate limiting for API calls
- ⚠️ CORS configuration
- ⚠️ XSS protection

## Scalability Considerations

### Current Limitations

- **Client-side storage** - Limited to ~5-10MB localStorage
- **No backend** - Can't share drawings between users
- **Single user** - No collaboration features
- **Browser-dependent** - Data lost if localStorage cleared

### Scaling Strategy

#### Phase 1: Backend Integration
```
React App → REST API → PostgreSQL + PostGIS
```

#### Phase 2: Real-time Collaboration
```
React App → WebSocket → Redis → PostgreSQL
```

#### Phase 3: Microservices
```
React App → API Gateway → [Auth, Drawing, Map, Export] Services
```

## Testing Strategy

### Test Pyramid

```
        ┌─────────────┐
        │   E2E (10%) │  ← Playwright
        ├─────────────┤
        │ Integration │  ← React Testing Library
        │    (30%)    │
        ├─────────────┤
        │    Unit     │  ← Vitest
        │    (60%)    │
        └─────────────┘
```

### Current Coverage

- ✅ E2E Tests (Playwright) - 7 test cases
- ⚠️ Integration Tests - Not implemented
- ⚠️ Unit Tests - Not implemented

### Recommended Tests

**Unit Tests:**
- `mapUtils.ts` - Helper functions
- `useGeocoding.ts` - API hook
- Zustand store actions

**Integration Tests:**
- Component interactions
- State updates
- API mocking

**E2E Tests:**
- Critical user flows
- Cross-browser compatibility
- Performance benchmarks

## Deployment Architecture

### Development
```
Local Machine → Vite Dev Server (Port 3000)
```

### Production (Recommended)

```
GitHub → GitHub Actions → Build → Deploy → CDN
                                    ↓
                              Vercel/Netlify
                                    ↓
                              Edge Locations
```

### Infrastructure Requirements

- **Hosting:** Static hosting (Vercel, Netlify, AWS S3 + CloudFront)
- **CDN:** Global edge locations for low latency
- **SSL:** Automatic HTTPS
- **CI/CD:** Automated builds and deployments
- **Monitoring:** Error tracking (Sentry), analytics (Plausible)

## Technology Decisions

### Why React?
- Component-based architecture
- Large ecosystem
- Excellent TypeScript support
- Virtual DOM for performance
- Hooks for state management

### Why TypeScript?
- Type safety prevents runtime errors
- Better IDE support
- Self-documenting code
- Easier refactoring
- Catches bugs at compile time

### Why Vite?
- Lightning-fast HMR
- Native ES modules
- Optimized builds
- Plugin ecosystem
- Better DX than Webpack

### Why Tailwind CSS?
- Utility-first approach
- No CSS naming conflicts
- Smaller bundle size
- Consistent design system
- Rapid prototyping

### Why Leaflet?
- Lightweight (40KB)
- Native WMS support
- Mature ecosystem
- Excellent documentation
- React integration

### Why Zustand?
- Minimal boilerplate
- Excellent TypeScript support
- Built-in persistence
- Better performance than Context
- Smaller than Redux

## Future Architecture Improvements

### Short Term
1. Add error boundaries
2. Implement loading states
3. Add toast notifications
4. Improve accessibility
5. Add unit tests

### Medium Term
1. Backend API with Node.js/Express
2. PostgreSQL with PostGIS extension
3. User authentication (JWT)
4. Drawing sharing features
5. Export to multiple formats

### Long Term
1. Microservices architecture
2. Real-time collaboration (WebSockets)
3. Mobile app (React Native)
4. Offline support (PWA)
5. Advanced analytics

## Conclusion

The current architecture is well-suited for a client-side MVP with room for growth. The modular design, type safety, and modern tooling provide a solid foundation for future enhancements while maintaining code quality and developer experience.
