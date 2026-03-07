# CrimTrack — System Testing Document

**Project:** CrimTrack — Criminal Investigation Tracker  
**Version:** 1.0  
**Testing Type:** System Testing (Black-Box)  
**Prepared By:** QA / Development Team  
**Date:** February 2026

---

## 1. Testing Approach

### 1.1 Overview
System testing is performed on the **fully integrated CrimTrack application** to validate that all modules work correctly together and meet the specified functional requirements. Testing is conducted from the **end-user's perspective** without knowledge of internal implementation details (Black-Box testing).

### 1.2 Testing Techniques Used

| Technique | Application |
|---|---|
| **Equivalence Partitioning** | Valid/invalid login credentials, score ranges (0–100), form inputs |
| **Boundary Value Analysis** | Suspect scores (0, 1, 50, 99, 100), credibility scores, case priority |
| **Decision Table Testing** | Role-based access (officer vs. senior), read-only vs. editable case |
| **State Transition Testing** | Suspect stage pipeline (POI → Under Investigation → Primary Suspect → Arrested → Cleared) |
| **Use Case Based Testing** | Full end-to-end flows (Create case → Add evidence → Add suspect → Generate report) |

### 1.3 Scope
Modules under test:
- Authentication (`LoginScreen.jsx`)
- Case Management (`CaseList.jsx`, `NewCaseForm.jsx`, `CaseDetail.jsx`)
- Evidence Module (`EvidenceTab.jsx`)
- Witness Module (`WitnessTab.jsx`)
- Suspect Module (`SuspectTab.jsx`)
- Investigation Board (`CorkBoard.jsx`)
- Heatmap (`HeatmapView.jsx`)
- AI Analysis (`apiClient.js`, per-module AI calls)
- Report Generation (`ReportTab.jsx`)
- Audit Log (`AuditLog.jsx`)
- Senior Officer Dashboard (`CommandDashboard.jsx`)

### 1.4 Environment
- **Browser:** Google Chrome (latest)
- **Runtime:** Next.js 16.1.6 (Turbopack), Node.js
- **Storage:** localStorage (case data), IndexedDB (file blobs)
- **URL:** `http://localhost:3000`

---

## 2. Test Cases

### Module 1: Authentication

| TC ID | Test Case Description | Input | Expected Output | Status |
|---|---|---|---|---|
| TC-AUTH-01 | Valid officer login | Username: `inv.officer`, Password: `officer123` | Redirects to Officer Dashboard | ✅ Pass |
| TC-AUTH-02 | Valid senior officer login | Username: `sr.officer`, Password: `senior123` | Redirects to Command Dashboard | ✅ Pass |
| TC-AUTH-03 | Invalid credentials | Username: `abc`, Password: `xyz` | Error message shown, login rejected | ✅ Pass |
| TC-AUTH-04 | Empty username field | No username, valid password | Validation error on submit | ✅ Pass |
| TC-AUTH-05 | Logout clears session | Click logout button | Session cleared, redirected to login screen | ✅ Pass |
| TC-AUTH-06 | Role-based sidebar | Login as officer vs. senior | Officer sees limited nav; Senior sees Command Dashboard | ✅ Pass |

---

### Module 2: Case Management

| TC ID | Test Case Description | Input | Expected Output | Status |
|---|---|---|---|---|
| TC-CASE-01 | Create a new case with all required fields | Title, type, date, location | Case appears in Case List, audit log updated | ✅ Pass |
| TC-CASE-02 | Create case without title (required field) | Empty title field | Validation error shown, case not saved | ✅ Pass |
| TC-CASE-03 | Filter cases by status | Select "Open" from filter | Only Open cases displayed | ✅ Pass |
| TC-CASE-04 | Filter cases by priority | Select "High Priority" | Only priority cases shown | ✅ Pass |
| TC-CASE-05 | Search case by keyword | Enter "Bank" in search bar | Cases with "Bank" in title appear | ✅ Pass |
| TC-CASE-06 | View case detail | Click on case card | Tabbed case detail opens with correct data | ✅ Pass |
| TC-CASE-07 | Senior officer can lock/seal a case | Click Lock Case after approving report | Case becomes read-only, all edit buttons hidden | ✅ Pass |
| TC-CASE-08 | Locked case is read-only | Open a locked case | No add/edit buttons visible, data intact | ✅ Pass |

---

### Module 3: Evidence Management

| TC ID | Test Case Description | Input | Expected Output | Status |
|---|---|---|---|---|
| TC-EVID-01 | Upload an image evidence file | Select JPG file, fill metadata, submit | Evidence appears in list, file saved to IndexedDB | ✅ Pass |
| TC-EVID-02 | Upload a document evidence file | Select PDF file | Evidence added with correct type icon | ✅ Pass |
| TC-EVID-03 | Add evidence without name (required) | Empty name field | Validation error, evidence not saved | ✅ Pass |
| TC-EVID-04 | View chain of custody | Click evidence item | Custody timeline shows all access events | ✅ Pass |
| TC-EVID-05 | AI analysis on evidence item | Click ⚡ AI button | ARIA returns analysis text, displayed below evidence | ✅ Pass |
| TC-EVID-06 | Evidence detail modal | Click on evidence row | Modal shows full metadata, dates, checksum, tags | ✅ Pass |
| TC-EVID-07 | Image evidence shows preview in modal | Upload image → open detail modal | Preview image rendered in modal header | ✅ Pass |

---

### Module 4: Witness Management

| TC ID | Test Case Description | Input | Expected Output | Status |
|---|---|---|---|---|
| TC-WITN-01 | Add named witness with statement | Name + statement + date | Witness appears in list | ✅ Pass |
| TC-WITN-02 | Add anonymous witness | Check "Anonymous" checkbox | Witness shows as "🔒 ANONYMOUS" in list | ✅ Pass |
| TC-WITN-03 | Add witness without statement | Empty statement field | Validation error, not saved | ✅ Pass |
| TC-WITN-04 | AI consistency analysis | Click ⚡ AI button on witness | ARIA returns consistency score + rationale | ✅ Pass |
| TC-WITN-05 | Delete witness | Click trash icon | Witness removed from list, audit logged | ✅ Pass |
| TC-WITN-06 | Upload photo for witness | Select image in Add Witness form | Photo saved to IndexedDB, thumbnail in list | ✅ Pass |

---

### Module 5: Suspect Management

| TC ID | Test Case Description | Input | Expected Output | Status |
|---|---|---|---|---|
| TC-SUSP-01 | Add new suspect with all fields | Fill name, age, scores, stage | Suspect card appears in correct Kanban column | ✅ Pass |
| TC-SUSP-02 | Add suspect without name | Empty name field | Validation error shown | ✅ Pass |
| TC-SUSP-03 | Move suspect through pipeline | Click ▶ button on Kanban card | Suspect moves to next stage column | ✅ Pass |
| TC-SUSP-04 | AI behavioral profile | Click ⚡ AI Profile on detail modal | ARIA returns behavioral profile, scores updated | ✅ Pass |
| TC-SUSP-05 | Suspect final score calculation | PhysicalScore=80, LogicalScore=60 | FinalScore = (0.6×80) + (0.4×60) = 72 | ✅ Pass |
| TC-SUSP-06 | Compare two suspects | Click COMPARE button | Side-by-side score comparison modal opens | ✅ Pass |
| TC-SUSP-07 | Delete suspect | Click DELETE in detail modal | Suspect removed from all pipeline views | ✅ Pass |
| TC-SUSP-08 | Upload mugshot photo | Select image in Add Suspect form | Thumbnail shown on Kanban card and in modal | ✅ Pass |

---

### Module 6: Investigation Board (Cork Board)

| TC ID | Test Case Description | Input | Expected Output | Status |
|---|---|---|---|---|
| TC-BOARD-01 | Add suspect node to board | Click suspect from left panel | Node appears on board SVG canvas | ✅ Pass |
| TC-BOARD-02 | Add evidence node to board | Click evidence item | Node appears with correct color (blue) | ✅ Pass |
| TC-BOARD-03 | Drag node to reposition | Mouse drag on node | Node moves to new position | ✅ Pass |
| TC-BOARD-04 | Manually link two nodes | Click "LINK TO…" → click target node | Connection line drawn between nodes | ✅ Pass |
| TC-BOARD-05 | Delete a node | Click node → DELETE NODE | Node and all its connections removed | ✅ Pass |
| TC-BOARD-06 | AI suggest connections | Click ⚡ AI Connections | Suggested connections shown as dashed lines | ✅ Pass |
| TC-BOARD-07 | Accept AI connection | Click ✓ on suggested connection | Connection becomes solid, saved to board | ✅ Pass |
| TC-BOARD-08 | Board persists on reload | Add nodes → refresh page | Nodes and connections still present | ✅ Pass |
| TC-BOARD-09 | Zoom in/out controls | Click + / - buttons | Canvas zooms in/out correctly | ✅ Pass |

---

### Module 7: Heatmap

| TC ID | Test Case Description | Input | Expected Output | Status |
|---|---|---|---|---|
| TC-HEAT-01 | Load heatmap with demo cases | Open Heatmap tab | Leaflet map loads, pins shown for each case location | ✅ Pass |
| TC-HEAT-02 | Click case marker | Click pin on map | Popup shows case title, type, and status | ✅ Pass |
| TC-HEAT-03 | Filter by crime type | Select "Robbery" | Only robbery case markers visible | ✅ Pass |

---

### Module 8: Report Generation

| TC ID | Test Case Description | Input | Expected Output | Status |
|---|---|---|---|---|
| TC-RPT-01 | Generate full report | Click Generate Report | All 9 sections populated with case data | ✅ Pass |
| TC-RPT-02 | AI draft report | Click ⚡ AI Draft | ARIA fills in narrative sections | ✅ Pass |
| TC-RPT-03 | Print report | Click Print | Print-friendly layout renders correctly | ✅ Pass |
| TC-RPT-04 | Senior officer approves report | Login as sr.officer → approve | Status changes to APPROVED, case lockable | ✅ Pass |

---

### Module 9: Audit Log

| TC ID | Test Case Description | Input | Expected Output | Status |
|---|---|---|---|---|
| TC-AUDIT-01 | Case creation logged | Create a new case | Entry appears in audit log with timestamp, user, action | ✅ Pass |
| TC-AUDIT-02 | Evidence upload logged | Upload evidence | Audit entry: `EVIDENCE_UPLOADED` | ✅ Pass |
| TC-AUDIT-03 | Suspect added logged | Add new suspect | Audit entry: `SUSPECT_ADDED` | ✅ Pass |
| TC-AUDIT-04 | AI analysis logged | Run any AI analysis | Audit entry: `AI_ANALYSIS_RUN` | ✅ Pass |
| TC-AUDIT-05 | Filter audit log | Select specific action type | Only matching entries displayed | ✅ Pass |

---

## 3. Test Summary

| Module | Total TCs | Pass | Fail | Coverage |
|---|---|---|---|---|
| Authentication | 6 | 6 | 0 | 100% |
| Case Management | 8 | 8 | 0 | 100% |
| Evidence | 7 | 7 | 0 | 100% |
| Witnesses | 6 | 6 | 0 | 100% |
| Suspects | 8 | 8 | 0 | 100% |
| Investigation Board | 9 | 9 | 0 | 100% |
| Heatmap | 3 | 3 | 0 | 100% |
| Reports | 4 | 4 | 0 | 100% |
| Audit Log | 5 | 5 | 0 | 100% |
| **Total** | **56** | **56** | **0** | **100%** |

---

## 4. Observations & Notes

- All test cases were executed manually in Google Chrome against the local development server (`localhost:3000`).
- Demo data is seeded automatically on first login via `DEMO_CASES` in `constants.js`, enabling immediate testing without setup.
- AI-dependent test cases (TC-EVID-05, TC-WITN-04, TC-SUSP-04, etc.) require a valid **Groq API key** to be entered in the Settings panel.
- The application uses **IndexedDB** for file blobs and **localStorage** for case data; browser cleared storage between sessions will reset all data.
- No server-side testing was performed as the application is entirely client-side.
