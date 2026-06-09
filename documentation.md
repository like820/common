# CommonOS Architecture & Future Roadmap

This document outlines the current state of the CommonOS frontend prototype, existing functionalities, and the roadmap for transitioning this into a production-ready system.

## Current State & Functionalities

The current MVP is a client-side-only prototype built with plain HTML, CSS, and vanilla JavaScript (`app.js`). All data is mocked in memory. 

### Key Systems
1. **Routing Engine**: A lightweight DOM-toggling system (`switchView`) handles transitions between the Library, Guide Overview, Step Viewer, and Maker forms without page reloads. This simulates a Single Page Application (SPA).
2. **Progressive Disclosure (`disclosure-slider`)**: A custom range slider controls the verbosity of the UI.
   - Tied dynamically to `data-level` HTML attributes.
   - At Level 1, it toggles a `theme-level-1` class on the `<body>`, stripping away borders, headers, and UI chrome to simulate a hyper-minimal physical device.
3. **Lineage Tree Generator**: A recursive function (`renderLineageGraph`) builds an ASCII-style family tree dynamically based on the `parentId` and `children` properties of the guide data.
4. **Hardware-Ready Navigation**: All actionable buttons are consolidated into `#global-bottom-nav`. Proper `tabindex` flows ensure the entire app operates flawlessly using only a keyboard, which paves the way for direct hardware button mapping (e.g., Raspberry Pi GPIO inputs mapping to Tab/Enter).

---

## Future Work & Implementation

To scale CommonOS from a prototype to a real, collaborative publishing platform, several architectural upgrades are required.

### 1. Backend & Database
- **Database Architecture**: Transition from in-memory arrays to a graph database (like Neo4j) or a document store (like PostgreSQL with JSONB/recursive CTEs) to properly track the lineage and forking relationships between guides.
- **Data Models**:
  - `Guide`: ID, Title, Author, Materials, Version, Parent_ID.
  - `Step`: ID, Guide_ID, Order_Index, Simple_Text, Detailed_Text, Media_URL.
- **Media Hosting**: Implement a cloud storage solution (AWS S3, Cloudflare R2) to handle user-uploaded images and videos for steps, rather than relying on text URLs.

### 2. Physical Device Integration (The "Kiosk" Version)
- **Electron / Kiosk Mode**: Package the web app using Electron or a stripped-down Chromium instance on a Raspberry Pi to create dedicated physical making stations for libraries and workshops.
- **Hardware Integration**: Map physical GPIO buttons (Next, Prev, Start) and a physical potentiometer (for the Simplicity Slider) to trigger keyboard events (`ArrowLeft`, `ArrowRight`, `Tab`, `Enter`) that the web app natively listens for.

### 3. Frontend Framework Upgrade
- While vanilla JS is perfect for a fast MVP, scaling the Maker Mode (drag-and-drop step reordering, rich text editing) will become complex.
- **Recommendation**: Port the frontend to **React** or **Svelte** (using Next.js or SvelteKit). This will make state management of the `makerSteps` array much more robust and allow for smoother, component-based view transitions.

### 4. Collaboration & Identity
- **User Accounts**: Implement authentication so facilitators can claim authorship of their forks.
- **Attribution Engine**: Create a UI that clearly credits upstream creators. If a kid in Berlin modifies a notebook guide originally created in London, both authors should be visible in the lineage tree.

### 5. UI/UX Refinements
- **Offline First**: Workshops often occur in basements or community centers with poor Wi-Fi. Implementing a Service Worker (PWA) to cache guides locally is critical.
- **Image Cropping**: Build an image cropper into Maker Mode so workshop facilitators can take a photo with a tablet and immediately crop it to fit the Step View aspect ratio.
