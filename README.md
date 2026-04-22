<<<<<<< Updated upstream
## Invootex
=======
<<<<<<< HEAD
# 🚀 Invootex Backend (API)
>>>>>>> Stashed changes

Backend-first monorepo scaffold.

### Folders
- `backend/`: Express + TypeScript API
- `frontend/`: reserved (Next.js app will be added after backend)
- `docs/`: planning + API docs

### Next step
Build the backend in `backend/`.

<<<<<<< Updated upstream
=======
* **Backend:** Node.js, Express.js
* **Database:** MongoDB (Local / Atlas)
* **Authentication:** JWT (Access & Refresh Tokens)
* **Language:** TypeScript
* **Testing:** Integration Testing
* **Dev Tools:** Nodemon, ESLint

---

## 📦 Features

* 🔐 JWT-based Authentication (Login, Register, Refresh Tokens)
* 👤 User Profile Management
* 📄 Invoice CRUD Operations
* ♻️ Soft Delete & Trash Restore System
* 📊 Dashboard Summary APIs
* 📁 Export User Data
* 🧾 Invoice Duplication
* ⚙️ Clean and Modular API Structure

---

## ⚙️ Requirements

* Node.js (Active LTS)
* MongoDB (Local) or MongoDB Atlas

---

## 🔧 Setup Instructions

### 1️⃣ Clone the repository

```bash
git clone https://github.com/yourusername/invootex-backend.git
cd invootex-backend
```

### 2️⃣ Configure environment variables

Copy the environment template:

```bash
backend/.env.example → backend/.env
```

Update the following variables:

```env
MONGODB_URI=your_database_uri
JWT_ACCESS_SECRET=your_64_char_secret
JWT_REFRESH_SECRET=your_64_char_secret
CORS_ORIGINS=http://localhost:3000
```

For local MongoDB:

```env
MONGODB_URI=mongodb://localhost:27017/invootex
```

---

## ▶️ Run the Project

```bash
npm install
npm run dev
```

---

## 📜 Available Scripts

| Script              | Description                   |
| ------------------- | ----------------------------- |
| `npm run dev`       | Run server with hot reload    |
| `npm run build`     | Compile TypeScript to `dist/` |
| `npm start`         | Run compiled server           |
| `npm run typecheck` | Type checking                 |
| `npm test`          | Run integration tests         |

---

## 🔌 API Endpoints (v1)

### 🔐 Authentication

* `POST /api/v1/auth/register`
* `POST /api/v1/auth/login`
* `POST /api/v1/auth/refresh`
* `POST /api/v1/auth/logout`
* `POST /api/v1/auth/forgot-password`
* `POST /api/v1/auth/reset-password`

### 👤 Users

* `GET /api/v1/users/me`
* `PATCH /api/v1/users/me`
* `DELETE /api/v1/users/me`
* `GET /api/v1/users/me/export`

### 📊 Dashboard

* `GET /api/v1/dashboard/summary`

### 📄 Templates

* `GET /api/v1/templates`

### 🧾 Invoices

* `GET /api/v1/invoices`
* `POST /api/v1/invoices`
* `GET /api/v1/invoices/:id`
* `PATCH /api/v1/invoices/:id`
* `PATCH /api/v1/invoices/:id/status`
* `DELETE /api/v1/invoices/:id` *(Soft Delete)*
* `POST /api/v1/invoices/:id/duplicate`
* `GET /api/v1/invoices/:id/pdf` *(Coming Soon)*

### 🗑️ Trash

* `GET /api/v1/trash`
* `POST /api/v1/trash/:id/restore`
* `DELETE /api/v1/trash/:id` *(Requires **`confirmText=DELETE`**)*

---

## ⚠️ Common Issues & Fixes

### 🔑 JWT Secret Too Small

Use at least 64 characters:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

---

### 🛢️ MongoDB Connection Failed

* Ensure MongoDB is running locally
* Or use a valid MongoDB Atlas URI
* Optional (for development):

```env
ALLOW_IN_MEMORY_DB_FALLBACK=true
```

---

## 📈 Future Improvements

* PDF generation for invoices
* Role-based access control (RBAC)
* API rate limiting & security enhancements
* Swagger/OpenAPI documentation

---

## 🤝 Contributing

Contributions are welcome! Feel free to fork the repo and submit a pull request.

---

## 📄 License

This project is licensed under the MIT License.

---

## 💡 Author

**Shivani Diwakar**
MERN Stack Developer | Backend Enthusiast

---
=======
## Invootex

Backend-first monorepo scaffold.

### Folders
- `backend/`: Express + TypeScript API
- `frontend/`: reserved (Next.js app will be added after backend)
- `docs/`: planning + API docs

### Next step
Build the backend in `backend/`.


>>>>>>> Stashed changes
