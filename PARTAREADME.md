# SiteFlow Connect 🏗️
### Part A — Core Infrastructure & Client Management

> A Tailored Construction Workflow & Client Management System built with Node.js, Express, and MongoDB.

[![Status](https://img.shields.io/badge/status-in%20development-orange)]()
[![Node](https://img.shields.io/badge/node-%3E%3D18.x-brightgreen)]()
[![Database](https://img.shields.io/badge/database-MongoDB-4EA94B)]()
[![Deployment](https://img.shields.io/badge/deployed%20on-Vercel-black)]()

---

## 📖 Table of Contents

1. [Project Overview](#-project-overview)
2. [Problem Statement & Research](#-problem-statement--research)
3. [Module Scope — Part A](#-module-scope--part-a)
4. [Features](#-features)
5. [System Architecture](#-system-architecture)
6. [Data Model](#-data-model)
7. [API Reference](#-api-reference)
8. [Folder Structure](#-folder-structure)
9. [Tech Stack](#-tech-stack)
10. [Security](#-security)
11. [Getting Started](#-getting-started)
12. [Environment Variables](#-environment-variables)
13. [Deployment (Vercel)](#-deployment-vercel)
14. [Testing](#-testing)
15. [Project Context & Division of Labor](#-project-context--division-of-labor)
16. [Roadmap](#-roadmap)
17. [Author](#-author)

---

## 📌 Project Overview

**SiteFlow Connect** is a comprehensive full-stack web application designed to solve real-world operational challenges faced by modern construction companies. The platform transitions traditional, manual construction management — paper logs, memory, and fragmented chat apps — into a single, digitized workflow hub.

The application organizes operations by placing the **Client** at the topmost level, allowing companies to manage client portfolios, track distinct project sites, monitor equipment allocation, and log daily site attendance.

This repository/module covers **Part A**: the authentication system and client management foundation the rest of the platform is built on.

---

## 📊 Problem Statement & Research

Feature decisions in this project are grounded in survey data collected from **4 active construction companies** spanning refurbishment, residential, and industrial sectors.

| Finding | Detail |
|---|---|
| Digitization Score | Site reporting scored an average of just **2.25 / 10** across surveyed firms |
| Primary Delay Cause | **75%** of respondents cited poor management, planning, and lack of real-time project status |
| Equipment Tracking | Relies entirely on memory or paper "book-out" systems |
| Attendance Tracking | Non-existent or managed via handwritten registers |

---

## 🎯 Module Scope — Part A

Part A establishes the entry point and topmost data layer of the application. Every client record created here becomes the foundation that Part B (projects, tasks, attendance, and equipment tracking) is built on top of, via a `clientId` reference.

**In scope:**
- User Authentication (registration, login, logout, session/token security)
- Client Directory Hub (dashboard of all clients)
- Client CRUD Operations (create, read, update, delete)

**Out of scope (owned by Part B):**
- Project Workspace Engine
- Attendance Logger
- Equipment Tracker

---

## ⚙️ Features

### 🔐 User Authentication
- Secure password hashing with **bcrypt**
- Session or JWT-based login system
- Registration and login forms with server-side validation
- Protected/guarded routes — client data is only accessible to authenticated users
- Logout functionality that invalidates the active session/token

### 🗂️ Client Directory Hub
- Dashboard displaying all company clients, fetched live from MongoDB
- Dark, modern UI optimized for fast scanning of active client accounts
- Structured for future search/filter extension

### 📇 Client CRUD Operations
- **Create** — add new client records (company name, contact person, email, phone, physical address)
- **Read** — view individual client profiles, including historical site notes
- **Update** — edit client details as relationships and contacts change
- **Delete** — remove client records no longer in use
- **Site Notes** — appended over time rather than overwritten, preserving full history

---

## 🏗️ System Architecture

SiteFlow Connect follows a standard **MVC-inspired architecture** on top of Express.js, with MongoDB as the persistence layer via Mongoose.

```
Request → Route → Auth Middleware → Controller → Model (Mongoose) → MongoDB
                                          ↓
                                     Response → View (EJS) / JSON
```

### Entity Relationship Overview

The system uses a normalized **one-to-many (1 → N)** relationship hierarchy:

```
┌────────────────────────┐
│      1. CLIENT         │   ← Part A
└───────────┬────────────┘
            │ (1 to Many)
            ▼
┌────────────────────────┐
│      2. PROJECT        │   ← Part B
└────┬──────────────┬────┘
     │ (1 to Many)   │ (1 to Many)
     ▼               ▼
┌──────────────┐ ┌──────────────┐
│  3. TASKS    │ │ 4. ATTENDANCE│  ... (and Equipment Bookings)
└──────────────┘ └──────────────┘
```

- **1 Client → Many Projects**
- **1 Project → Many Tasks**
- **1 Project → Many Equipment Bookings**
- **1 Project → Many Attendance Logs**

---

## 🗄️ Data Model

### Client Schema

```js
{
  companyName: String,       // required
  contactPerson: String,     // required
  email: String,              // required, unique
  phone: String,               // required
  physicalAddress: String,     // optional
  siteNotes: [String],         // appended over time, not overwritten
  createdAt: Date,             // auto-generated
  updatedAt: Date              // auto-generated
}
```

### User Schema (Authentication)

```js
{
  email: String,          // unique login identifier
  passwordHash: String,   // bcrypt-hashed, never stored in plaintext
  createdAt: Date
}
```

This is the schema Part B (Project, Task, Attendance, Equipment) references via `clientId`.

---

## 🛣️ API Reference

### Authentication Routes

| Method | Route            | Description                    | Auth Required |
|--------|-------------------|----------------------------------|----------------|
| POST   | `/auth/register`  | Register a new user account      | No             |
| POST   | `/auth/login`     | Log in and receive session/token | No             |
| POST   | `/auth/logout`    | Invalidate current session/token | Yes            |

**Example — `POST /auth/register`**

Request body:
```json
{
  "email": "admin@siteflow.co.za",
  "password": "SecurePass123!"
}
```

Success response — `201 Created`:
```json
{
  "message": "User registered successfully",
  "user": { "id": "...", "email": "admin@siteflow.co.za" }
}
```

### Client Routes

| Method | Route          | Description                | Auth Required |
|--------|-----------------|------------------------------|----------------|
| GET    | `/clients`       | Get all clients              | Yes            |
| GET    | `/clients/:id`    | Get a single client          | Yes            |
| POST   | `/clients`        | Create a new client          | Yes            |
| PUT    | `/clients/:id`    | Update an existing client    | Yes            |
| DELETE | `/clients/:id`    | Delete a client               | Yes            |

**Example — `POST /clients`**

Request body:
```json
{
  "companyName": "Meridian Builders",
  "contactPerson": "J. van der Merwe",
  "email": "contact@meridianbuilders.co.za",
  "phone": "+27 82 555 0134",
  "physicalAddress": "14 Quarry Road, Midrand"
}
```

Success response — `201 Created`:
```json
{
  "message": "Client created successfully",
  "client": { "_id": "...", "companyName": "Meridian Builders", "...": "..." }
}
```

Error response — `400 Bad Request`:
```json
{
  "error": "Missing required field: email"
}
```

### Error Response Reference

| Status Code | Scenario | Response |
|---|---|---|
| 400 | Missing/invalid required fields | Descriptive error naming the field |
| 401 | Request without valid session/token | "Unauthorized — please log in" |
| 404 | Client ID not found | "Client not found" |
| 409 | Duplicate registration email | "An account with this email already exists" |
| 500 | Unexpected server/database error | Generic message; full error logged server-side only |

---

## 📁 Folder Structure

```
siteflow-connect/
├── models/
│   ├── Client.js
│   └── User.js
├── routes/
│   ├── authRoutes.js
│   └── clientRoutes.js
├── controllers/
│   ├── authController.js
│   └── clientController.js
├── middleware/
│   └── authMiddleware.js
├── views/
│   ├── auth/
│   └── clients/
├── public/
│   ├── css/
│   └── js/
├── .env
├── .gitignore
├── package.json
└── server.js
```

---

## 🏗️ Tech Stack

| Layer | Technology |
|---|---|
| Backend Framework | Node.js, Express.js |
| Database | MongoDB (Atlas), Mongoose ODM |
| Authentication | bcrypt (password hashing), JWT / express-session |
| Frontend / Templating | HTML5, CSS3, JavaScript, EJS |
| Deployment | Vercel (serverless functions) |
| Version Control | Git & GitHub |

---

## 🔒 Security

- All user passwords hashed with **bcrypt** before persistence — plaintext passwords are never stored or logged
- All client management routes protected by authentication middleware; unauthenticated requests receive `401 Unauthorized`
- Environment variables (database URI, session secret) stored in `.env` and excluded from version control via `.gitignore`
- Input validation applied on both client and server side to prevent malformed or malicious data entry
- MongoDB Atlas network access restricted appropriately; connection string never exposed client-side
- Session/JWT secrets rotated and never hardcoded into source files

---

## 🚀 Getting Started

1. **Clone the repository**
   ```bash
   git clone https://github.com/ruanvanniekerk80/NodeJS-Construction-Project.git
   cd NodeJS-Construction-Project
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables** — see [Environment Variables](#-environment-variables) below

4. **Run the development server**
   ```bash
   npm start
   ```

5. **Visit** `http://localhost:3000`

---

## 🔑 Environment Variables

Create a `.env` file in the root directory:

```env
PORT=3000
MONGO_URI=your_mongodb_connection_string
SESSION_SECRET=your_secret_key
JWT_SECRET=your_jwt_secret_key
```

> ⚠️ Never commit `.env` to version control. Confirm it is listed in `.gitignore`.

---

## ☁️ Deployment (Vercel)

This project is deployed on **Vercel**, which runs Express applications as serverless functions rather than a persistent Node process. This has direct architectural implications:

- **Database connections are cached** across function invocations to avoid exhausting MongoDB Atlas connection limits
- **JWT-based authentication** is used in place of in-memory session storage, since serverless functions don't persist memory between requests
- **MongoDB Atlas network access** is configured to allow connections from anywhere (`0.0.0.0/0`), since Vercel's outbound IPs are dynamic
- **Environment variables** are configured directly in the Vercel dashboard for production

---

## 🧪 Testing

| Test Area | Approach |
|---|---|
| Authentication | Manual testing of register/login/logout flows; verify protected routes reject unauthenticated requests |
| Client CRUD | Manual verification of create, read, update, delete against MongoDB Atlas |
| Validation | Submit incomplete/invalid forms to confirm required-field errors trigger correctly |
| Cross-browser | Verify dashboard and forms render correctly in Chrome, Firefox, and Edge |
| Integration (with Part B) | Confirm Part B can successfully reference a real `clientId` once Part A is live |

---

## 🤝 Project Context & Division of Labor

SiteFlow Connect is developed collaboratively across two independently owned modules to minimize merge conflicts and enable parallel development once the Client schema is finalized.

| Module | Owner | Responsibilities |
|---|---|---|
| **Part A** | [Your Name] | Authentication, Client Directory Hub, Client CRUD Operations |
| **Part B** | [Partner's Name] | Project Workspace Engine, Attendance Logger, Equipment Tracker |

---

## 🗺️ Roadmap

Planned enhancements beyond current scope:

- [ ] Role-based access control (Admin vs. Site Manager permission levels)
- [ ] Search and filter functionality on the Client Directory Hub
- [ ] Client-facing portal for viewing project status directly
- [ ] Audit log tracking who created/edited/deleted each client record
- [ ] Email notifications on client record changes
- [ ] Pagination for large client lists

---

## 👤 Author

**[Your Name]**
Part A Developer — Authentication & Client Management
[GitHub Profile] · [Email]

---

## 📄 License

This project is developed as part of an academic/portfolio construction management system. License terms to be determined by project owners.
