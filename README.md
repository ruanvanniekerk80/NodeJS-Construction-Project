# SiteFlow Connect 🏗️
> A Tailored Construction Workflow & Client Management System built with Node.js, Express, and MongoDB.

---

## 📌 Project Overview
SiteFlow Connect is a comprehensive full-stack web application designed to solve the real-world operational challenges faced by modern construction companies. The platform transitions traditional, manual construction management (paper logs, memory, and fragmented chat apps) into a single, digitized workflow hub.

The application organizes operations by placing the **Client** at the topmost level, allowing companies to manage client portfolios, track distinct project sites, monitor equipment allocation, and log daily site attendance.

---

## 📊 Market Research & Survey Insights
This project's features are directly derived from survey data collected from **4 active construction companies** spanning different sectors (Refurbishment, Residential, and Industrial). 

### Key Pain Points Addressed:
* **Poor Digitization:** Site reporting scored an average of only **2.25 / 10** for digitization across the surveyed firms.
* **Visibility & Delays:** 75% of respondents cited poor management, planning, and lack of real-time project status as their primary cause of delays. 
* **Resource Leaks:** Tracking shared equipment relies entirely on memory or paper "book-out" systems. Attendance tracking is either non-existent or managed via handwritten registers.

---

## 🗄️ Database Architecture & Relationships
The system utilizes a structured, normalized **One-to-Many ($1 \rightarrow N$)** relationship hierarchy within MongoDB.

* **1 Client ➔ Many Projects:** A client can have multiple active or past job sites.
* **1 Project ➔ Many Tasks:** Every project site contains an ongoing checklist of trackable items.
* **1 Project ➔ Many Equipment Bookings:** Keeps track of exactly where inventory is deployed.
* **1 Project ➔ Many Attendance Logs:** Replaces manual roll calls with daily digital registers.

### Entity Relationship Mapping

┌────────────────────────┐
│      1. CLIENT         │
└───────────┬────────────┘
│ (1 to Many)
▼
┌────────────────────────┐
│      2. PROJECT        │
└────┬──────────────┬────┘
│ (1 to Many)  │ (1 to Many)
▼              ▼
┌──────────────┐┌──────────────┐
│  3. TASKS    ││4. ATTENDANCE │ ... (and Equipment Bookings)
└──────────────┘└──────────────┘


---

## 🤝 Division of Labor & Milestones
To avoid Git merge conflicts and work efficiently, the project development workflow is divided into two distinct parts: Core Infrastructure and Site Operations.

### 👤 Partner A (Your Name) — *Core & Client Management*
**Focus:** Setting up the application entry point, security boundaries, and topmost data layers.
* [ ] **User Authentication:** * Configure session tracking/JWT, password hashing (bcrypt), and create Secure Login/Registration forms.
* [ ] **The Client Directory Hub:**
  * Build the primary dashboard UI displaying all company clients fetched dynamically from MongoDB.
* [ ] **Client CRUD Operations:**
  * Build routes and forms to Create, Read, Update, and Delete client files (including contact info, physical locations, and persistent historical `siteNotes`).

### 🛠️ Partner B (Partner's Name) — *Operational Engines*
**Focus:** Building the core construction tools that attach to the client foundation.
* [ ] **The Project Workspace Engine:**
  * Build the project creation workflows linking back to the `clientId`, displaying active site tracking matrices.
* [ ] **The Attendance Logger:**
  * Build the digital roll-call interface allowing site managers to check-in workers to a specific site.
* [ ] **The Equipment Tracker:**
  * Create an inventory management layout enabling users to virtually deploy heavy tools/machinery across active project sites.

---

## 🏗️ Technical Stack
* **Frontend:** HTML5, CSS3, JavaScript (or templating engines like EJS)
* **Backend:** Node.js, Express.js
* **Database:** MongoDB (using Mongoose ODM)
* **Authentication:** Passport.js / JWT

---

## 🚀 Getting Started (Local Development)

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>
   cd siteflow-connect
Install dependencies:

Bash
npm install
Environment Setup:
Create a .env file in the root directory and add your variables:

Code snippet
PORT=3000
MONGO_URI=your_mongodb_connection_string
SESSION_SECRET=your_secret_key
Run the server:

Bash
npm start