# SiteFlow Connect — Part A

Core infrastructure and client management for the SiteFlow Connect
construction workflow platform.

**Part A owner:** Arno
**Part B owner:** Ruan

---

## What Part A covers

- User authentication (register, login, logout) with JWT
- Client Directory Hub — the primary dashboard
- Client CRUD (create, read, update, delete)
- Append-only site note history

## What Part A does NOT cover

Project workspace, task tracking, attendance logging, and equipment
booking are Part B. Part A only guarantees a stable `Client` model for
those modules to reference.

---

## Setup

### 1. Install dependencies

```
npm install
```

### 2. Create a `.env` file in the project root

```
PORT=3000
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/siteflow?retryWrites=true&w=majority
JWT_SECRET=<a long random string>
```

Generate a JWT secret with:

```
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

`.env` is gitignored and must never be committed.

### 3. Run

```
npm run dev
```

Then open `http://localhost:3000`.

---

## Folder structure

| Folder | Contents |
|---|---|
| `config/` | Database connection (cached for serverless) |
| `models/` | Mongoose schemas — `User.js`, `Client.js` |
| `routes/` | URL endpoint definitions |
| `controllers/` | Request handling logic |
| `middleware/` | JWT auth guard |
| `views/` | EJS templates |
| `public/` | Stylesheet and static assets |

---

## Notes for Part B

### Referencing a client

The `Client` model is registered as exactly `'Client'` (capital C,
singular) and stored in a collection called `clients`.

To reference it from a Part B schema:

```js
clientId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'Client',
  required: true
}
```

Use `.populate('clientId')` to load the client alongside your document.

### Protecting your routes

Apply the guard once at the top of your route file so every route in it
inherits the protection:

```js
const { requireAuth } = require('../middleware/auth');
router.use(requireAuth);
```

Once it passes, your controllers can read:

- `req.user.id` — the logged-in user's MongoDB `_id` as a string
- `req.user.email` — their email address

### Mounting your routes

Add your routers in `index.js` **after** the database connection guard,
at the marked `PART B` comment.

### Views

Include the shared partials at the top and bottom of each template —
see `views/clients/index.ejs` for a working example to copy. Order is
head, header, your content, footer.

Add your navigation links inside the signed-in branch of
`views/partials/header.ejs`, at the marked `PART B` comment.

Use the CSS variables in `public/css/style.css` rather than hardcoded
hex values so both halves stay visually consistent.

### Two things that will bite you

**Never put an EJS tag inside an EJS comment.** The parser cannot nest
tags and the whole file fails to compile.

**Route order matters.** Literal paths like `/new` must be declared
before wildcard paths like `/:id`, or Express treats `"new"` as an id.

### Known limitation

Deleting a client currently does not cascade. Once Projects exist, a
deleted client will orphan every project referencing it — this will need
either a cascade delete or a guard blocking deletion of clients with
active projects.

---

## Requirements coverage

| ID | Requirement | Status |
|---|---|---|
| FR-01 | Register with unique email and password | Done |
| FR-02 | Passwords hashed with bcrypt | Done |
| FR-03 | Login issues a valid token | Done |
| FR-04 | Client routes reject unauthenticated requests | Done |
| FR-05 | Dashboard lists all clients from MongoDB | Done |
| FR-06 | Create a client record | Done |
| FR-07 | View a single client profile | Done |
| FR-08 | Update an existing client | Done |
| FR-09 | Delete a client record | Done |
| FR-10 | Site notes append, never overwrite | Done |
| FR-11 | Validate required fields | Done |
| FR-12 | Logout invalidates the session | Done |