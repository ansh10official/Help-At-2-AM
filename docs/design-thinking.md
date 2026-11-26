# Help at 2 A.M. — Design Thinking Project Documentation

> **Ethical Data Rule:** No field surveys, interviews, or usability test results are fabricated in this document. Sections marked `[Template / Pending Field Data]` are ready for your team to record genuine student observations ethically.

---

## 1. Empathy

### Target Context
Students, hostel residents, and campus visitors at Lovely Professional University (LPU) who experience an urgent or stressful situation late at night (e.g., 2:00 A.M.) while tired, anxious, alone, or unfamiliar with campus blocks.

### Empathy Map Template (Pre-Field Research Framing)
- **Says:** "Who do I call right now?", "Which block or gate am I near?", "Is the medical centre open at this hour?"
- **Thinks:** "I don't want to wake up the wrong person, or waste time scrolling PDFs."
- **Does:** Searches WhatsApp groups, old circulars, or calls friends instead of official channels.
- **Feels:** Stressed, disoriented, hesitant, worried about privacy or being blamed.

### Student Interviews & Observations `[Template / Pending Field Data]`
Use the structured log below during approved peer interviews (obtain verbal/written consent and anonymize all entries):

| Entry ID | Participant Profile (Anonymized) | Date | Scenario / Observation | Pain Point Observed | Ethical Consent Confirmed? |
| :--- | :--- | :--- | :--- | :--- | :--- |
| EMP-01 | *[Record real session]* | — | — | — | Yes / No |

---

## 2. Define

### Problem Statement
LPU students and campus visitors facing late-night medical, safety, hostel, or personal emergencies need a **fast, mobile-first, trustworthy way** to find verified campus support contacts, communicate their exact campus location, and document incidents—without navigating cluttered portals or assuming unverified dispatch guarantees.

### Key Personas (Illustrative Design Archetypes)
1. **Hostel Resident at 2 A.M.:** Needs immediate medical or warden phone numbers, clear steps, and a way to explain their hostel block/floor/room cleanly.
2. **Campus Visitor / First-Year Student:** Unfamiliar with building codes and landmarks; needs a simple location selector and plain-language guidance.
3. **Authorized Campus Administrator:** Needs to verify contacts/locations, review incident reports, update real statuses, and maintain audit accountability.

### How Might We (HMW) Question
> *How might we help a stressed student or visitor at 2:00 A.M. identify the right campus support option, communicate their location clearly, and report concerns within seconds—while remaining completely honest about verification status and system limitations?*

---

## 3. Ideate

### Solution Concepts Evaluated
1. **Concept A — Static Emergency PDF / Poster:** Easy to distribute, but hard to search on a phone in the dark, outdated quickly, and offers no incident tracking.
2. **Concept B — Automated AI Chatbot Only:** Conversational, but risky in emergencies if it hallucinates phone numbers or delays direct access to call buttons.
3. **Concept C — "Help at 2 A.M." Triage + Verified Directory + Incident Portal (Selected):** Combines instant above-the-fold support cards, a non-hallucinating keyword router, a structured campus location communicator, an admin-verified database, and a clearly labeled simulation mode.

### Screening Matrix (1 = Low, 5 = High)

| Criterion | Static PDF | AI Chatbot Only | Help at 2 A.M. Platform (Selected) |
| :--- | :---: | :---: | :---: |
| Speed to Contact (<10s) | 2 | 3 | **5** |
| Accuracy / Verification Control | 2 | 2 | **5** |
| Location Communication Clarity | 1 | 3 | **5** |
| Mobile-First Night Usability | 2 | 4 | **5** |
| Accountability & Audit Trail | 1 | 2 | **5** |

---

## 4. Prototype

Implemented full-stack web application routes:
- **Home Triage Flow (`/`):** Immediate action cards, "What's happening?" categories, instant search routing, "Where are you on campus?" location communicator.
- **Emergency Contacts Flow (`/contacts`, `/medical`, `/security`):** Verified vs. awaiting-verification badges, one-tap `tel:` call, copy contact, directory links.
- **Incident Reporting Flow (`/report`):** Streamlined mobile form, optional file attachment, anonymous mode (when enabled), Simulation Mode banner, reference code generation, and real status timeline (`/dashboard/reports`).
- **Admin Verification & Governance (`/admin/*`):** Contact verification history, location verification, student verification workflow, report status management, and audit logs.

---

## 5. Test

### Role-Play Testing Scenarios
1. **Scenario 1 (Medical at 2 A.M.):** Tester opens `/` on a smartphone, finds Medical Help, prepares a hostel location summary, and checks what information to share on a call.
2. **Scenario 2 (Simulation Incident Report):** Tester switches `/report?simulation=1` on, verifies the `"SIMULATION — NO REAL EMERGENCY RESPONSE IS BEING REQUESTED."` banner, submits a role-play report, and inspects the reference ID.
3. **Scenario 3 (Admin Verification):** Evaluator signs in as Demo Admin (`/admin/contacts`), verifies a contact, and confirms the badge updates publicly on `/contacts`.

### Usability Feedback Matrix
Live feedback entries collected during real testing sessions are stored in the database and viewable/submittable on `/about#prototype-feedback`.
