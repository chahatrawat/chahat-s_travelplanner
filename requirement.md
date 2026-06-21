# Voyara — Software Requirements Specification

**Project:** Voyara – AI-Powered Travel Itinerary Planner
**Type:** Web Application (Single Page, Client-Side)
**Prepared for:** GTU Diploma — Information Technology

---

## 1. Introduction

### 1.1 Purpose
This document specifies the functional and non-functional requirements for **Voyara**, a web application that generates personalised, day-by-day travel itineraries using the Claude AI API based on user-provided trip preferences.

### 1.2 Scope
Voyara allows a visitor to enter trip details (destination, duration, budget, interests, accommodation and transport preference) and receive an AI-generated itinerary containing a day-wise activity plan, a budget breakdown, packing tips, and local travel advice. The current build is a self-contained front-end application; a relational database backend (see `database.md`) is proposed for the production/scaled version that adds accounts and persistent trip history across devices.

### 1.3 Intended Audience
Project guide/evaluator, development team, and future maintainers of the Voyara codebase.

### 1.4 Definitions & Abbreviations
| Term | Meaning |
|---|---|
| AI | Artificial Intelligence (Claude language model) |
| SPA | Single Page Application |
| SRS | Software Requirements Specification |
| FR / NFR | Functional Requirement / Non-Functional Requirement |
| Itinerary | A generated day-by-day travel plan |

---

## 2. Overall Description

### 2.1 Product Perspective
Voyara is a standalone, single-file web app (`index.html`). It is not dependent on a custom backend server; it calls the Claude API directly from the browser to generate itinerary content, and uses the browser's `localStorage` for lightweight persistence (theme preference and saved-trip history).

### 2.2 User Classes
| User Class | Description |
|---|---|
| Guest Traveller | Any visitor who fills the planner form and generates an itinerary. No login required. |
| Returning Visitor | A user who has previously saved trips on the same browser/device and revisits their saved history. |
| (Future) Registered User | Planned role once authentication + database backend is introduced — enables itinerary sync across devices. |

### 2.3 Operating Environment
- Modern evergreen browsers (Chrome, Edge, Firefox, Safari) on desktop and mobile.
- No installation required; runs entirely client-side.
- Internet connection required to reach the Claude API for live generation (a local demo/fallback itinerary is shown if the API call fails).

### 2.4 Assumptions & Dependencies
- The Claude API endpoint and a valid model identifier are reachable from the client.
- The user's browser supports `localStorage`, CSS custom properties, and ES6 JavaScript.
- Self-hosted fonts and icons are embedded in the page, so no third-party CDN is required at runtime.

---

## 3. Functional Requirements

### 3.1 Navigation & Layout
- **FR1:** The system shall display a fixed top navigation bar with links to Home, Plan a Trip, Features, and About sections.
- **FR2:** The system shall provide a mobile hamburger menu that toggles an overlay navigation on small screens.
- **FR3:** The system shall provide a light/dark theme toggle, persisting the chosen theme in `localStorage` across visits.
- **FR4:** The system shall display a "scroll to top" button once the user scrolls past a defined threshold.

### 3.2 Trip Planner Form
- **FR5:** The system shall provide a form to collect: name (optional), email (optional), destination (required), travel date, number of days (required, dropdown), total budget, accommodation preference (Budget / Standard / Luxury), transport preference (Public Transport / Private Cab / Self-Drive), and one or more travel interests (multi-select chips).
- **FR6:** The system shall validate that a destination is provided before submission, and display an inline error banner if missing.
- **FR7:** The system shall disable/hide the planner form and show an animated loading state with sequential progress steps while the itinerary is being generated.

### 3.3 Itinerary Generation
- **FR8:** The system shall construct a structured prompt from the form inputs and send it to the Claude API requesting a JSON-formatted itinerary.
- **FR9:** The system shall parse the AI response and render: a trip title and summary, a meta-info strip (destination, duration, budget, accommodation, transport), a day-by-day breakdown with time-stamped activities, a budget breakdown, a packing checklist, and "good to know" travel tips.
- **FR10:** If the API call fails or the response cannot be parsed, the system shall fall back to a locally generated demo itinerary so the user is never shown a dead end.
- **FR11:** Each activity in a day's plan shall be tagged by type (visit, food, hotel, transport, tip) and visually distinguished by a coloured label.

### 3.4 Results Actions
- **FR12:** The user shall be able to save the currently generated itinerary to a local trip-history list (capped at the most recent 20 trips).
- **FR13:** The user shall be able to print the current itinerary view using the browser's print function.
- **FR14:** The user shall be able to start a new trip, returning to the planner form.

### 3.5 Informational Sections
- **FR15:** The system shall display a "Why Choose Voyara" feature grid summarising key product capabilities.
- **FR16:** The system shall display animated impact statistics (trips planned, destinations covered, happy travellers) that count up when scrolled into view.
- **FR17:** The system shall display a footer with product/info navigation links and social media icons.

---

## 4. Non-Functional Requirements

- **NFR1 (Usability):** The interface shall be usable on screen widths from 320px (mobile) to large desktop displays, using a single responsive layout.
- **NFR2 (Performance):** Initial page render shall not depend on any external network request — all fonts and icons are embedded — so the page is interactive even on slow or restricted networks; only itinerary generation requires connectivity.
- **NFR3 (Reliability):** The application shall gracefully degrade to a demo itinerary if the AI service is unreachable, rather than showing a blank or broken state.
- **NFR4 (Accessibility):** Interactive controls (buttons, form fields, icons) shall include appropriate labels/`aria-label` attributes where text is not visible.
- **NFR5 (Maintainability):** Visual styling shall be driven by CSS custom properties (design tokens) to allow theme/colour/font changes without rewriting component styles.
- **NFR6 (Security):** API requests shall be made over HTTPS. (Note: for a production deployment, the API key/auth should be proxied through a server-side endpoint rather than called directly from the browser, to avoid exposing credentials — see Section 6, Future Scope.)
- **NFR7 (Data Persistence):** Theme preference and saved-trip history shall persist locally across browser sessions via `localStorage` until explicitly cleared by the user or browser.

---

## 5. External Interface Requirements

| Interface | Description |
|---|---|
| AI Service | Claude API (`POST /v1/messages`) — receives a text prompt, returns itinerary content as JSON text. |
| Storage | Browser `localStorage` — keys `voyara_theme`, `voyara_saved`. |
| Fonts/Icons | Self-hosted (embedded as base64 data) — Quicksand & Fredoka (Google Fonts via Fontsource) and Font Awesome Free 6.5.0. |

---

## 6. Future Scope (Out of Current Implementation)
- Backend API layer to securely proxy AI requests (hides API keys from the client).
- User authentication and account-based itinerary sync (see proposed schema in `database.md`).
- Server-side persistence of trips, replacing/augmenting `localStorage`.
- Sharing itineraries via a public link.
- Multi-currency and multi-language support.

---

## 7. Acceptance Criteria Summary
A build is considered complete when: the planner form validates and submits correctly; an itinerary (live or demo) renders with all sections (days, budget, packing, tips); saved trips persist after a page reload; the light/dark theme toggle and mobile navigation function correctly across major browsers; and the page is fully usable with no network access beyond the AI call itself.
