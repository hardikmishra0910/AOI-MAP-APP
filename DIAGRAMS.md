# Visual Diagrams & Schemas

## System Architecture Diagram

```mermaid
graph TB
    subgraph "Client Browser"
        A[React App] --> B[Zustand Store]
        B --> C[localStorage]
        A --> D[Leaflet Map]
        D --> E[WMS Layer]
        D --> F[Drawing Layer]
        D --> G[Base Tiles]
    end
    
    subgraph "External Services"
        H[NRW WMS API]
        I[Nominatim API]
        J[OpenStreetMap Tiles]
    end
    
    E --> H
    A --> I
    G --> J
    
    style A fill:#61dafb
    style B fill:#ffa500
    style D fill:#77dd77
```

## Component Hierarchy

```mermaid
graph TD
    A[App.tsx] --> B[HomePage]
    B --> C[Sidebar]
    B --> D[SearchBar]
    B --> E[MapView]
    
    C --> C1[Drawing Tools]
    C --> C2[Layer Manager]
    C --> C3[Drawings List]
    
    E --> E1[MapContainer]
    E1 --> E2[TileLayer]
    E1 --> E3[WMSTileLayer]
    E1 --> E4[MapController]
    E1 --> E5[DrawingHandler]
    E1 --> E6[DrawingsLayer]
    
    E6 --> E7[Markers]
    E6 --> E8[Polylines]
    E6 --> E9[Polygons]
    
    style A fill:#61dafb
    style B fill:#61dafb
    style C fill:#90ee90
    style D fill:#90ee90
    style E fill:#90ee90
```

## State Flow Diagram

```mermaid
sequenceDiagram
    participant U as User
    participant C as Component
    participant Z as Zustand Store
    participant L as localStorage
    participant M as Map
    
    U->>C: Click "Draw Point"
    C->>Z: setDrawingMode('point')
    Z->>C: State Updated
    C->>M: Re-render with mode
    
    U->>M: Click on Map
    M->>C: Click Event
    C->>Z: addDrawing(feature)
    Z->>L: Persist
    Z->>C: State Updated
    C->>M: Render Marker
```

## Data Model ER Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                         MapStore                            │
│                      (Zustand State)                        │
├─────────────────────────────────────────────────────────────┤
│ PK │ id: string (implicit)                                  │
│    │ center: [lat, lng]                                     │
│    │ zoom: number                                           │
│    │ drawingMode: DrawingMode                               │
│    │ selectedFeature: string | null                         │
└─────────────────────────────────────────────────────────────┘
                    │                    │
                    │ 1:N                │ 1:N
                    │                    │
         ┌──────────┘                    └──────────┐
         │                                          │
         ▼                                          ▼
┌──────────────────────┐              ┌──────────────────────────┐
│      MapLayer        │              │    DrawingFeature        │
├──────────────────────┤              ├──────────────────────────┤
│ PK │ id: string      │              │ PK │ id: string          │
│    │ name: string    │              │    │ type: enum          │
│    │ visible: bool   │              │    │ coordinates: array  │
│    │ type: enum      │              │    │ name: string        │
└──────────────────────┘              │    │ createdAt: ISO8601  │
                                      └──────────────────────────┘
```

## User Flow Diagram

```mermaid
flowchart TD
    Start([User Opens App]) --> Load[Load Application]
    Load --> Hydrate[Hydrate from localStorage]
    Hydrate --> Display[Display Map & UI]
    
    Display --> Action{User Action?}
    
    Action -->|Search| Search[Enter Location]
    Search --> Geocode[Call Nominatim API]
    Geocode --> Pan[Pan to Location]
    Pan --> Display
    
    Action -->|Draw| SelectTool[Select Drawing Tool]
    SelectTool --> ClickMap[Click on Map]
    ClickMap --> CreateFeature[Create Feature]
    CreateFeature --> SaveLocal[Save to localStorage]
    SaveLocal --> Display
    
    Action -->|Toggle Layer| ToggleLayer[Toggle Layer Visibility]
    ToggleLayer --> UpdateMap[Update Map Rendering]
    UpdateMap --> Display
    
    Action -->|Delete| SelectDrawing[Select Drawing]
    SelectDrawing --> ClickDelete[Click Delete]
    ClickDelete --> RemoveFeature[Remove from State]
    RemoveFeature --> UpdateLocal[Update localStorage]
    UpdateLocal --> Display
    
    Action -->|Exit| End([Close App])
    
    style Start fill:#90ee90
    style End fill:#ff6b6b
    style Display fill:#61dafb
```

## Drawing Creation Flow

```mermaid
stateDiagram-v2
    [*] --> Idle: App Loaded
    
    Idle --> PointMode: Click Point Tool
    Idle --> LineMode: Click Line Tool
    Idle --> PolygonMode: Click Polygon Tool
    
    PointMode --> Idle: Click Map (1 point)
    LineMode --> LineMode: Click Map (1st point)
    LineMode --> Idle: Click Map (2nd point)
    
    PolygonMode --> PolygonMode: Click Map (1st point)
    PolygonMode --> PolygonMode: Click Map (2nd point)
    PolygonMode --> Idle: Click Map (3rd+ point)
    
    Idle --> Idle: Toggle Layer
    Idle --> Idle: Search Location
    Idle --> Idle: Delete Drawing
    
    note right of PointMode
        Drawing mode active
        Cursor changes
        Instructions shown
    end note
    
    note right of Idle
        Default state
        Can interact with map
        Can select drawings
    end note
```

## Technology Stack Layers

```
┌─────────────────────────────────────────────────────────────┐
│                      User Interface                         │
│                   React Components                          │
│              (Sidebar, MapView, SearchBar)                  │
├─────────────────────────────────────────────────────────────┤
│                    State Management                         │
│                    Zustand + Persist                        │
├─────────────────────────────────────────────────────────────┤
│                    Business Logic                           │
│              (Hooks, Utils, Type Definitions)               │
├─────────────────────────────────────────────────────────────┤
│                   Map Rendering Layer                       │
│                  Leaflet + react-leaflet                    │
├─────────────────────────────────────────────────────────────┤
│                      Styling Layer                          │
│                     Tailwind CSS                            │
├─────────────────────────────────────────────────────────────┤
│                    Build & Dev Tools                        │
│              Vite + TypeScript + PostCSS                    │
├─────────────────────────────────────────────────────────────┤
│                      Testing Layer                          │
│                      Playwright                             │
└─────────────────────────────────────────────────────────────┘
```

## Performance Optimization Strategy

```mermaid
graph LR
    A[User Interaction] --> B{Optimization Layer}
    
    B --> C[React Optimization]
    C --> C1[Memoization]
    C --> C2[Lazy Loading]
    C --> C3[Code Splitting]
    
    B --> D[State Optimization]
    D --> D1[Selective Subscriptions]
    D --> D2[Shallow Equality]
    D --> D3[Batched Updates]
    
    B --> E[Rendering Optimization]
    E --> E1[Canvas Rendering]
    E --> E2[Conditional Rendering]
    E --> E3[Viewport Culling]
    
    B --> F[Network Optimization]
    F --> F1[Tile Caching]
    F --> F2[HTTP/2]
    F --> F3[Compression]
    
    C1 --> G[Fast UI]
    C2 --> G
    C3 --> G
    D1 --> G
    D2 --> G
    D3 --> G
    E1 --> G
    E2 --> G
    E3 --> G
    F1 --> G
    F2 --> G
    F3 --> G
    
    style G fill:#90ee90
```

## Deployment Pipeline

```mermaid
graph LR
    A[Local Development] --> B[Git Commit]
    B --> C[Push to GitHub]
    C --> D[GitHub Actions]
    
    D --> E[Install Dependencies]
    E --> F[Run TypeScript Check]
    F --> G[Run Tests]
    G --> H[Build Production]
    
    H --> I{Tests Pass?}
    I -->|Yes| J[Deploy to Vercel]
    I -->|No| K[Notify Developer]
    
    J --> L[CDN Distribution]
    L --> M[Live Application]
    
    K --> A
    
    style M fill:#90ee90
    style K fill:#ff6b6b
```

## Feature Interaction Matrix

```
┌──────────────┬─────────┬─────────┬──────────┬──────────┬─────────┐
│   Feature    │  Map    │ Drawing │  Search  │  Layers  │ Storage │
├──────────────┼─────────┼─────────┼──────────┼──────────┼─────────┤
│ Map          │    -    │   ✓     │    ✓     │    ✓     │    -    │
│ Drawing      │    ✓    │    -    │    -     │    ✓     │    ✓    │
│ Search       │    ✓    │    -    │    -     │    -     │    -    │
│ Layers       │    ✓    │   ✓     │    -     │    -     │    -    │
│ Storage      │    -    │   ✓     │    -     │    -     │    -    │
└──────────────┴─────────┴─────────┴──────────┴──────────┴─────────┘

Legend:
✓ = Direct interaction
- = No direct interaction
```

## Browser Compatibility Matrix

```
┌──────────────┬─────────┬─────────┬─────────┬─────────┬─────────┐
│   Browser    │ Desktop │ Mobile  │ Leaflet │  WMS    │ Storage │
├──────────────┼─────────┼─────────┼─────────┼─────────┼─────────┤
│ Chrome 90+   │   ✓✓    │   ✓✓    │   ✓✓    │   ✓✓    │   ✓✓    │
│ Firefox 88+  │   ✓✓    │   ✓✓    │   ✓✓    │   ✓✓    │   ✓✓    │
│ Safari 14+   │   ✓✓    │   ✓✓    │   ✓✓    │   ✓✓    │   ✓✓    │
│ Edge 90+     │   ✓✓    │   ✓     │   ✓✓    │   ✓✓    │   ✓✓    │
│ Opera 76+    │   ✓✓    │   ✓     │   ✓✓    │   ✓✓    │   ✓✓    │
└──────────────┴─────────┴─────────┴─────────┴─────────┴─────────┘

Legend:
✓✓ = Fully supported & tested
✓  = Supported but not extensively tested
✗  = Not supported
```

## API Request Flow

```mermaid
sequenceDiagram
    participant U as User
    participant UI as React UI
    participant H as useGeocoding Hook
    participant N as Nominatim API
    participant S as Zustand Store
    participant M as Map Component
    
    U->>UI: Types "Düsseldorf"
    U->>UI: Presses Enter
    UI->>H: searchLocation("Düsseldorf")
    H->>H: Set loading = true
    H->>N: GET /search?q=Düsseldorf
    
    alt Success
        N->>H: [{lat: 51.22, lon: 6.77}]
        H->>H: Set loading = false
        H->>UI: Return coordinates
        UI->>S: setCenter([51.22, 6.77])
        UI->>S: setZoom(15)
        S->>M: State updated
        M->>M: Fly to location
        M->>U: Map centered on Düsseldorf
    else Error
        N->>H: Error response
        H->>H: Set error message
        H->>UI: Return null
        UI->>U: Show error toast
    end
```

## localStorage Schema

```json
{
  "map-storage": {
    "state": {
      "drawings": [
        {
          "id": "1701234567890-abc123",
          "type": "point",
          "coordinates": [51.2277, 6.7735],
          "name": "Point 1701234567890",
          "createdAt": "2024-01-15T10:30:00.000Z"
        },
        {
          "id": "1701234567891-def456",
          "type": "line",
          "coordinates": [
            [51.2277, 6.7735],
            [51.2300, 6.7800]
          ],
          "name": "Line 1701234567891",
          "createdAt": "2024-01-15T10:31:00.000Z"
        },
        {
          "id": "1701234567892-ghi789",
          "type": "polygon",
          "coordinates": [
            [51.2277, 6.7735],
            [51.2300, 6.7800],
            [51.2250, 6.7850]
          ],
          "name": "Polygon 1701234567892",
          "createdAt": "2024-01-15T10:32:00.000Z"
        }
      ]
    },
    "version": 0
  }
}
```

## File Size Budget

```
┌─────────────────────────────────────────────────────────────┐
│                    Bundle Size Analysis                     │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Vendor (React, Leaflet, etc.)  ████████████████  ~145 KB  │
│  Application Code               ████              ~35 KB   │
│  CSS (Tailwind)                 ███               ~12 KB   │
│  Assets (Icons, Images)         █                 ~5 KB    │
│                                                             │
│  Total (gzipped)                                  ~197 KB  │
│                                                             │
│  Target: < 250 KB               ████████████████  ✓ PASS   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## Test Coverage Map

```
src/
├── components/
│   ├── MapView.tsx          [E2E: ✓✓] [Unit: -]
│   ├── SearchBar.tsx        [E2E: ✓ ] [Unit: -]
│   └── Sidebar.tsx          [E2E: ✓✓] [Unit: -]
├── hooks/
│   └── useGeocoding.ts      [E2E: ✓ ] [Unit: -]
├── store/
│   └── mapStore.ts          [E2E: ✓✓] [Unit: -]
├── utils/
│   └── mapUtils.ts          [E2E: - ] [Unit: -]
└── types/
    └── index.ts             [E2E: - ] [Unit: -]

Legend:
✓✓ = Comprehensive coverage
✓  = Basic coverage
-  = No coverage
```

---

These diagrams provide visual representations of the system architecture, data flow, component hierarchy, and various technical aspects of the AOI Map Creator application.
