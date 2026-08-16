# 🎓 CampusFind — Real-Time Campus Lost & Found Portal

[![Node.js](https://img.shields.io/badge/Node.js-v18+-green.svg)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-v5.2.1-blue.svg)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-brightgreen.svg)](https://mongoosejs.com/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-v4.8.3-black.svg)](https://socket.io/)
[![Cloudinary](https://img.shields.io/badge/Cloudinary-Image%20Upload-blueviolet.svg)](https://cloudinary.com/)
[![License](https://img.shields.io/badge/License-ISC-yellow.svg)](#license)

**CampusFind** is a full-stack, real-time web portal designed for university and college campuses to reconnect students with their missing belongings. Built with Node.js, Express, MongoDB, EJS, and Socket.IO, CampusFind streamlines the process of reporting lost items, posting found items, submitting proof of ownership, and managing claims seamlessly in real time.

---

## 📌 Table of Contents

- [✨ Key Features](#-key-features)
- [🛠️ Tech Stack](#️-tech-stack)
- [📁 Project Structure](#-project-structure)
- [⚙️ Environment Variables](#️-environment-variables)
- [🚀 Quick Start & Installation](#-quick-start--installation)
- [🔄 How It Works (Workflow)](#-how-it-works-workflow)
- [🗄️ Database Models](#️-database-models)
- [🔌 API & Route Reference](#-api--route-reference)
- [⚡ Real-Time Socket.IO Events](#-real-time-socketio-events)
- [🤝 Contributing](#-contributing)
- [📄 License](#-license)

---

## ✨ Key Features

### 👤 User Authentication & Authorization
- **Passport.js Integration**: Secure email and password registration & authentication using `passport-local-mongoose`.
- **Session Management**: Session persistence with flash messages for feedback (login, logout, unauthorized access).
- **Protected Routes**: Middleware (`isLoggedIn`, `isOwner`) restricting reporting, editing, deleting, and claiming actions to authenticated/authorized users.

### 🔍 Lost & Found Management
- **Report Lost/Found Items**: Dedicated form interfaces for reporting lost items or posting found belongings with image attachments.
- **Categorization**: Filterable categories including *ID Card, Electronics, Books, Bottle, Keys, Bag, Wallet, and Others*.
- **Cloud Image Uploads**: Cloudinary integration via Multer for secure image uploads and automatic deletion when items are modified or removed.
- **My Posts Hub**: Unified dashboard for users to review, edit, or delete their posted items.

### 🤝 Claim & Verification System
- **Proof of Ownership Submission**: Item finders/seekers can submit proof messages (serial number, identifying marks, location details).
- **Claim Management**: Item owners review incoming claims and can **Accept** or **Reject** them.
- **Automatic Status Management**:
  - Accepting a claim marks the item status as `accepted` and auto-rejects all other pending claims for that item.
  - Owners can mark items as `returned` after physical handover.
- **My Claims Tracker**: Real-time view for users to monitor the status (`pending`, `accepted`, `rejected`) of claims they have submitted.

### ⚡ Real-Time Updates & Dynamic Filtering
- **Socket.IO Real-Time Sync**: Instant UI updates across connected clients when new items are added, updated, or status changes occur (no page refresh required).
- **Live Debounced Search**: Instant searching across titles, descriptions, and locations via REST API endpoints (`/api/items/lost`, `/api/items/found`).
- **Multi-criteria Filtering**: Filter items by category, status (`open`, `accepted`, `returned`), and location.

---

## 🛠️ Tech Stack

### **Backend**
- **Runtime**: [Node.js](https://nodejs.org/)
- **Framework**: [Express.js](https://expressjs.com/) (v5)
- **Database**: [MongoDB](https://www.mongodb.com/) via [Mongoose](https://mongoosejs.com/) ORM
- **Real-Time Communication**: [Socket.IO](https://socket.io/)
- **Authentication**: [Passport.js](https://www.passportjs.org/) & `passport-local-mongoose`
- **File Upload & Storage**: [Multer](https://github.com/expressjs/multer) & [Cloudinary](https://cloudinary.com/) (`multer-storage-cloudinary`)

### **Frontend**
- **Templating Engine**: [EJS](https://ejs.co/) with `ejs-mate` layout engine
- **Styling**: Custom CSS (`style.css`) + [Bootstrap 5.3](https://getbootstrap.com/)
- **Client Scripts**: Vanilla JS with Fetch API & Socket.IO Client

---

## 📁 Project Structure

```
lostFound/
├── app.js                   # Main application entry point & Socket.IO server setup
├── cloudConfig.js           # Cloudinary storage & API configuration
├── package.json             # Dependencies and project metadata
├── .env                     # Environment variables configuration
├── .gitignore               # Files excluded from Git version control
│
├── middlewares/             # Express route protection middleware
│   ├── isLoggedIn.js        # Auth check middleware
│   └── isOwner.js           # Resource ownership check middleware
│
├── models/                  # Mongoose schemas & database models
│   ├── user.js              # User schema (Passport plugin enabled)
│   ├── item.js              # Lost/Found item schema
│   └── claim.js             # Claim/Proof schema
│
├── routes/                  # Express route handlers
│   ├── authRoutes.js        # Signup, login, logout routes
│   └── itemRoutes.js        # Item CRUD, claim, filter & API routes
│
├── views/                   # EJS template views
│   ├── auth/                # Login, signup, profile pages
│   ├── items/               # Home, lostIndex, foundIndex, show, edit, myPosts, myClaims, claim pages
│   ├── layouts/             # Boilerplate layout template
│   └── partials/            # Shared components (navbar, footer, flash alerts)
│
└── public/                  # Static assets
    ├── css/                 # Custom stylesheet (style.css)
    └── js/                  # Client-side JavaScript
```

---

## ⚙️ Environment Variables

Create a `.env` file in the root directory and define the following variables:

```env
# MongoDB Connection URL
MONGO_URL=mongodb+srv://<username>:<password>@cluster0.mongodb.net/campusfind?retryWrites=true&w=majority

# Cloudinary Storage Credentials
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_KEY=your_api_key
CLOUDINARY_SECRET=your_api_secret

# Session & Application Settings
SESSION_SECRET=your_secure_session_secret_key
NODE_ENV=development
PORT=3000
```

---

## 🚀 Quick Start & Installation

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [MongoDB](https://www.mongodb.com/) (Local instance or MongoDB Atlas)
- [Cloudinary](https://cloudinary.com/) account for image uploads

### 1. Clone the Repository
```bash
git clone https://github.com/padmasri-web/CampusFind.git
cd lostFound
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Set Up Environment Variables
Create `.env` based on the configuration above:
```bash
cp .env.example .env # or create .env directly
```

### 4. Run the Application
Start the Node.js development server:
```bash
node app.js
```

The application will be live at: **`http://localhost:3000`**

---

## 🔄 How It Works (Workflow)

```mermaid
flowchart TD
    A[Student Reports Item] -->|Lost or Found| B[Posted to CampusFind]
    B --> C[Real-Time Socket Broadcast to All Users]
    C --> D[Students Browse / Live Search Items]
    D --> E[Seeker Submits Claim with Proof]
    E --> F[Item Owner Reviews Claim]
    F -->|Reject| G[Claim Status: Rejected]
    F -->|Accept| H[Claim Status: Accepted & Item Status: Accepted]
    H --> I[Auto-reject Other Pending Claims]
    H --> J[Owner & Finder Meet on Campus]
    J --> K[Owner Marks Item as Returned]
```

1. **Post**: A student posts a lost item or a found item with location details, contact info, and an optional image.
2. **Discover**: Other students search/filter items in real-time.
3. **Claim**: A claimant submits proof of ownership via a text description message.
4. **Verify**: The item owner checks claim requests and accepts the matching claim.
5. **Return**: Upon physical handover, the item is marked as `returned`.

---

## 🗄️ Database Models

### 1. User (`models/user.js`)
- `name` *(String, required)*
- `email` *(String, required, unique)* — acts as `username` field for authentication
- `role` *(String, enum: `["user", "admin"]`, default: `"user"`)*

### 2. Item (`models/item.js`)
- `title` *(String, required)*
- `type` *(String, enum: `["lost", "found"]`)*
- `category` *(String, required)*
- `description` *(String, required)*
- `location` *(String, required)*
- `itemDate` *(Date, required)*
- `contactName` / `contactPhone` / `contactEmail` *(Strings)*
- `imageUrl` / `imageFilename` *(Cloudinary asset data)*
- `postedBy` *(ObjectId -> User)*
- `status` *(String, enum: `["open", "accepted", "returned"]`, default: `"open"`)*

### 3. Claim (`models/claim.js`)
- `item` *(ObjectId -> Item)*
- `claimedBy` *(ObjectId -> User)*
- `proofMessage` *(String, required)*
- `status` *(String, enum: `["pending", "accepted", "rejected"]`, default: `"pending"`)*

---

## 🔌 API & Route Reference

### 🔐 Authentication Routes (`routes/authRoutes.js`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/signup` | Render signup form |
| `POST` | `/signup` | Register new user |
| `GET` | `/login` | Render login form |
| `POST` | `/login` | Authenticate user session |
| `GET` | `/logout` | Destroy session & logout |

### 📦 Item & Claim Routes (`routes/itemRoutes.js`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `GET` | `/home` | Dashboard with live item counters | ❌ |
| `GET` | `/items/lost` | Browse lost items (HTML view) | ✅ |
| `GET` | `/items/found` | Browse found items (HTML view) | ✅ |
| `GET` | `/items/lost/new` | Render report lost item form | ✅ |
| `GET` | `/items/found/new` | Render report found item form | ✅ |
| `POST` | `/items/lost` | Submit new lost item (with image) | ✅ |
| `POST` | `/items/found` | Submit new found item (with image) | ✅ |
| `GET` | `/items/:id` | View detailed item & incoming claims | ✅ |
| `GET` | `/items/:id/edit` | Render item edit form | ✅ (Owner) |
| `PUT` | `/items/:id` | Update item details / replace image | ✅ (Owner) |
| `DELETE` | `/items/:id` | Remove item & Cloudinary image | ✅ (Owner) |
| `POST` | `/items/:id/claim` | Submit claim proof for an item | ✅ |
| `POST` | `/claims/:claimId/accept` | Accept a claim & reject others | ✅ (Owner) |
| `POST` | `/claims/:claimId/reject` | Reject a claim request | ✅ (Owner) |
| `POST` | `/items/:id/returned` | Mark item as returned | ✅ (Owner) |
| `GET` | `/my-posts` | List user's created posts | ✅ |
| `GET` | `/my-claims` | List user's submitted claims | ✅ |
| `GET` | `/api/items/lost` | REST API for filtered lost items | ✅ |
| `GET` | `/api/items/found` | REST API for filtered found items | ✅ |

---

## ⚡ Real-Time Socket.IO Events

- **`joinItemsPage(pageType)`**: Client joins websocket room (`lostItemsRoom` or `foundItemsRoom`).
- **`itemsUpdated`**: Server emits event on item creation, update, deletion, or claim acceptance, triggering instant client list refreshes.

---

## 📄 License

This project is licensed under the **ISC License**.

---

<p center="text-center">
  Crafted with ❤️ by <strong>Padma</strong> for campus communities.
</p>
