# CommonOS Prototype

CommonOS is a prototype collaborative publishing platform for practical knowledge. It treats practical knowledge as a shared commons rather than static documentation. Guides can be published, forked, adapted, and improved by communities while preserving attribution and version history.

This repository contains the MVP prototype, built using plain HTML, CSS, and JavaScript. The goal of this prototype is to demonstrate the user experience of a simplified, physical-device-like interface that can be easily navigated by anyone (even kids during workshops).

## Core Features Demonstrated
1. **Guide Library**: A central hub to discover existing knowledge.
2. **Step-by-Step Viewer**: A focused, distraction-free environment that shows exactly one instruction at a time.
3. **Progressive Disclosure**: A persistent "Simplicity Slider" that dynamically adds or removes detailed hints, tips, and UI chrome based on the user's need.
4. **Lineage Tracking**: A visual "Family Tree" showing how guides have been forked and adapted.
5. **Maker Mode**: An integrated wizard for creating or forking guides step-by-step.
6. **Full Accessibility**: The entire interface can be navigated using only the `Tab` and `Enter` keys, mapping perfectly to a hardware d-pad or limited-button device interface.

## How to Run
Because this is a pure frontend prototype with no build step required, you can run it simply by opening `index.html` in your web browser.

For the best experience, you can serve it via a local development server:
```bash
# Using Python 3
python3 -m http.server 8000
```
Then visit `http://localhost:8000` in your browser.

## Further Documentation
Please see [documentation.md](documentation.md) for a detailed breakdown of the functionality, architecture decisions, and roadmap for future backend implementation.
