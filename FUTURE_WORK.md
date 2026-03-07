# CrimTrack — Future Work

## 🔒 Authentication & Security
- Replace hardcoded credentials with a real auth backend (e.g. NextAuth.js + database)
- Add role-based access control (RBAC) with session expiry and JWT tokens
- Implement case-level access permissions (e.g. officer can only see own cases)
- Add audit log for login attempts and failed access

## 🗄️ Data Persistence
- Migrate from localStorage/IndexedDB to a proper database (PostgreSQL / Supabase / Firebase)
- Implement real-time sync across devices and officers working a shared case
- Backup and restore mechanism for case data
- Encrypt sensitive case data at rest

## 🧠 AI / ARIA Improvements
- Stream AI responses instead of waiting for full completion (better UX)
- Fine-tune ARIA prompts specifically for Indian criminal law terminology
- Add AI-powered timeline reconstruction from witness and evidence data
- Support image-based AI analysis (e.g. CCTV frame description via Vision API)
- Implement AI-based anomaly detection across cross-case patterns

## 📋 Investigation Board
- Persist board zoom/pan state between sessions
- Allow custom node labels and colors
- Export board as high-res PNG or PDF
- Timeline mode: arrange nodes chronologically on a horizontal axis

## 📁 Evidence
- Support more file types: audio playback, PDF viewer in-app
- Add evidence version control (track re-uploads / edits)
- Bulk evidence upload
- Geotag evidence items with collection coordinates

## 👥 Suspects & Witnesses
- Link suspects across different cases (cross-reference known criminals)
- Add interview scheduling and log
- Export witness statement as official PDF document
- Support photo uploads from camera directly (mobile)

## 🗺️ Heatmap & Geospatial
- Add radius-based crime clustering
- Integrate real address geocoding (replace manual lat/lng)
- Timeline scrubber to see crime hotspots over time
- Export heatmap to image/PDF for reports

## 📊 Reporting & Dashboard
- Schedule and auto-email reports to senior officers
- Add weekly case activity summaries
- Senior dashboard: cross-officer workload stats and SLA tracking
- Export correlation graph as image

## 📱 Mobile & Accessibility
- Build a responsive mobile layout for field use
- Keyboard accessibility improvements throughout the app
- Dark/light theme toggle
- Offline support with background sync

## 🔧 Technical Debt
- Move all inline styles to CSS modules or a design system
- Write unit tests for utility functions (`computeFinalScore`, `uid`, etc.)
- Add E2E tests with Playwright for critical flows (login, add case, board)
- Replace `getFileFromIDB` fallback patterns with a centralized error boundary
