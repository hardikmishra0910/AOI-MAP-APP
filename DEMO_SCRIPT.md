# Demo Video Script (3-5 minutes)

## Introduction (30 seconds)

**[Screen: Application homepage with map visible]**

"Hello! Today I'm excited to present the AOI Map Creator - a modern web application for creating and managing Areas of Interest on satellite and drone imagery. This project was built as part of an internship assignment using React, TypeScript, Vite, and Leaflet."

**[Highlight the tech stack badges]**

"The application leverages cutting-edge technologies including React 18, TypeScript 5, Vite for lightning-fast builds, Tailwind CSS for styling, and Leaflet for map rendering."

---

## UI Design & Figma Matching (45 seconds)

**[Pan across the interface]**

"Let's start with the user interface. The design closely matches the provided Figma specifications with a dark sidebar theme using color #1a1d29, creating a professional and modern look."

**[Highlight sidebar sections]**

"The sidebar is organized into three main sections:
1. Drawing Tools at the top - for creating points, lines, and polygons
2. Map Layers in the middle - for toggling visibility of different map layers
3. My Drawings at the bottom - showing all created features with the ability to select and delete them"

**[Show hover effects]**

"Notice the smooth hover effects and transitions - the buttons respond with visual feedback, and the selected drawing mode is highlighted in blue."

**[Show search bar]**

"At the top center, we have a location search bar that allows users to quickly navigate to any location in North Rhine-Westphalia."

---

## Map Functionality (60 seconds)

**[Interact with the map]**

"Now let's explore the map functionality. The application loads high-resolution orthophotos from the NRW WMS service, providing detailed satellite imagery of North Rhine-Westphalia."

**[Zoom in and out]**

"Users can zoom in and out using the controls or mouse wheel, and pan around by clicking and dragging. The map smoothly loads tiles as you navigate."

**[Toggle WMS layer]**

"In the layers section, I can toggle the NRW Orthophotos layer on and off. Notice how the satellite imagery disappears, leaving just the OpenStreetMap base layer."

**[Toggle back on]**

"And toggle it back on for the full satellite view."

**[Use search bar]**

"Let me demonstrate the location search. I'll type 'Düsseldorf' into the search bar..."

**[Type and press enter]**

"And the map automatically flies to Düsseldorf, zooming in to show the city center. This uses the Nominatim geocoding API from OpenStreetMap."

---

## Drawing Tools Demonstration (75 seconds)

**[Click Point tool]**

"Now for the interactive drawing features. Let's start by creating a point. I'll click the Point tool button..."

**[Notice the active state]**

"Notice it's now highlighted, and we see a message 'Click on map to draw point'."

**[Click on map]**

"I'll click anywhere on the map, and a marker appears instantly. The point is automatically added to the 'My Drawings' list below with a timestamp."

**[Click Line tool]**

"Next, let's draw a line. I'll activate the Line tool and click two points on the map..."

**[Click two points]**

"First point... second point... and a line is created connecting them. You can see it appear in the drawings list."

**[Click Polygon tool]**

"Finally, the polygon tool. I'll click at least three points to create a closed shape..."

**[Click 3-4 points on map]**

"First corner... second corner... third corner... and fourth corner. The polygon is created with a semi-transparent blue fill."

**[Show drawings list]**

"All three drawings now appear in the sidebar. Each shows its type, coordinates, and creation time."

**[Click on a drawing in the list]**

"I can click on any drawing in the list to select it - notice how it highlights in a brighter blue on the map."

**[Click delete button]**

"And I can delete any drawing by clicking the trash icon. The drawing is removed from both the map and the list."

---

## Architecture & Technical Decisions (60 seconds)

**[Switch to code editor or architecture diagram]**

"Let me walk you through the technical architecture. The application follows a clean, modular structure with clear separation of concerns."

**[Show folder structure]**

"The source code is organized into:
- Components for UI elements
- Pages for route-level components
- Hooks for reusable logic like geocoding
- Store for state management
- Types for TypeScript definitions
- Utils for helper functions"

**[Highlight Zustand store]**

"For state management, I chose Zustand over Context API or Redux. Why? Zustand provides:
- Minimal boilerplate - just 1KB gzipped
- Excellent TypeScript support
- Built-in persistence middleware for localStorage
- No provider wrapping needed
- Better performance with selective subscriptions"

**[Show mapStore.ts]**

"The map store manages all application state including map center, zoom level, layers, drawings, and the current drawing mode. The persist middleware automatically saves drawings to localStorage, so they survive page refreshes."

**[Highlight map library choice]**

"For the map library, I selected Leaflet over MapLibre, OpenLayers, and react-map-gl. The decision came down to:
- Smallest bundle size at just 40KB
- Native WMS support out of the box
- Mature ecosystem with 10+ years of development
- Excellent React integration via react-leaflet
- Superior performance for raster tiles
- Comprehensive TypeScript definitions"

---

## Performance Strategies (45 seconds)

**[Show performance metrics or code]**

"Performance was a key consideration, especially for rendering thousands of features. Here's what I implemented:"

"1. Canvas Rendering - Leaflet automatically uses canvas for large datasets, which is much faster than SVG"

"2. Conditional Rendering - Layers only render when visible, reducing unnecessary DOM operations"

"3. Optimized Re-renders - Zustand ensures components only re-render when their subscribed state changes"

"4. Code Splitting - Vite automatically splits the bundle, loading only what's needed"

**[Mention future optimizations]**

"For production with thousands of markers, I'd add:
- Marker clustering to group nearby points
- Viewport-based virtualization
- Web Workers for geometry calculations
- GeoJSON simplification using Turf.js"

---

## Testing Overview (30 seconds)

**[Show Playwright test file or test results]**

"The application includes a comprehensive E2E test suite using Playwright. The tests cover:"

**[List tests]**

"- Application loading and initialization
- Map rendering with Leaflet
- Layer toggle functionality
- Drawing mode activation
- Zoom control interactions
- Search bar functionality
- UI component visibility"

**[Show test execution]**

"Tests can be run in headless mode for CI/CD or with the interactive UI for debugging. All tests pass successfully, ensuring the application works as expected."

---

## Bonus Features (30 seconds)

**[Highlight bonus features]**

"Beyond the core requirements, I implemented several bonus features:"

**[Show each feature]**

"1. Drawing Tools - Full point, line, and polygon creation
2. Layer Management Sidebar - Toggle visibility of map layers
3. Location Search - Using Nominatim API for geocoding
4. Persistent Storage - Drawings saved to localStorage
5. Custom Map Controls - Integrated Leaflet zoom controls
6. Feature Selection - Click drawings to highlight them
7. Delete Functionality - Remove unwanted drawings"

**[Show localStorage in DevTools]**

"Here in the browser DevTools, you can see the drawings persisted in localStorage. Even if I refresh the page..."

**[Refresh page]**

"...all my drawings are still here!"

---

## Closing Statement (30 seconds)

**[Return to application view]**

"To summarize, the AOI Map Creator is a production-ready application that demonstrates:"

"- Modern React development with TypeScript and Vite
- Effective state management with Zustand
- Professional UI design matching Figma specifications
- Interactive map features with Leaflet
- Comprehensive testing with Playwright
- Clean architecture and code organization"

**[Show README]**

"The project includes detailed documentation covering architecture decisions, performance considerations, and future enhancements. All code is fully typed, tested, and ready for deployment."

**[Final screen]**

"Thank you for watching! The complete source code, tests, and documentation are available in the repository. I'm excited to discuss any questions you might have about the implementation, technical decisions, or potential improvements."

**[Fade out]**

---

## Technical Notes for Recording

### Screen Recording Setup
- Resolution: 1920x1080 minimum
- Frame rate: 30fps or 60fps
- Audio: Clear microphone, no background noise
- Browser: Chrome with DevTools ready

### Recording Tips
1. Clear browser cache before recording
2. Close unnecessary tabs and applications
3. Use full-screen mode for the application
4. Prepare test data (locations to search, areas to draw)
5. Practice the demo flow 2-3 times before recording
6. Keep mouse movements smooth and deliberate
7. Pause briefly between sections for editing

### Editing Checklist
- [ ] Add intro title card with project name
- [ ] Add section transitions
- [ ] Highlight cursor for important clicks
- [ ] Add zoom effects for code sections
- [ ] Include background music (optional, low volume)
- [ ] Add captions for accessibility
- [ ] Export in 1080p MP4 format
- [ ] Keep final video between 3-5 minutes

### Backup Talking Points
If time allows, mention:
- Accessibility considerations (semantic HTML, ARIA labels)
- Security best practices (input sanitization, CSP headers)
- Deployment strategy (Vercel, Netlify, or AWS)
- Scalability considerations (backend integration, database)
- Mobile responsiveness (future enhancement)

---

**Total Estimated Time: 4-5 minutes**
**Recommended Recording Time: 6-7 minutes (allows for editing)**
