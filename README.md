# Muthumuni Ayurveda Suwa Madura Patient Management System

A full-stack MERN (MongoDB, Express, React, Node.js) web application built specifically for **Muthumuni Ayurveda Suwa Madura** to streamline patient registration, medical visit history, blood/scan reports, prescriptions, and appointment management.

---

## 🌿 Core Features & Key Workflows

### 1. Authentication & Role-Based Access Control
- **Roles**: Admin, Doctor, Therapist, Receptionist, Intern
- **Security**: JWT authentication, bcrypt password hashing, role guard middleware
- **Default Seed Accounts**:
  - **Admin**: `admin@muthumuni.com` / `admin123`
  - **Doctor**: `doctor@muthumuni.com` / `doctor123`
  - **Receptionist**: `reception@muthumuni.com` / `reception123`

### 2. Receptionist Workflow
- **Patient Registration**: Auto-generates unique Patient IDs (`PT-0001`, `PT-0002`). Captures full demographics, NIC, DOB, blood group, emergency contact, known allergies, and medical conditions.
- **Patient Search & Directory**: Search by Telephone Number, Patient ID, NIC, or Full Name.
- **Appointment Scheduling**: Schedule, update, and track patient clinic visits.

### 3. Doctor Workflow (Fast Telephone Lookup)
- **Instant Telephone Search**: Enter patient's phone number to immediately access their full profile.
- **Comprehensive Patient Profile**:
  - **Overview**: Demographics, allergies, emergency contacts, chronic illnesses.
  - **Clinic Visits**: Chronological history of all visits (symptoms, diagnosis, Ayurvedic treatment plans, follow-ups).
  - **Blood Test Reports**: Upload & view PDF/JPG lab reports.
  - **Scan Reports**: Upload X-ray, MRI, CT, Ultrasound, and ECG files.
  - **Prescriptions**: View issued prescriptions + **Printable PDF Format**.
- **Add Visit & Prescribe**: Document diagnosis and prescribe Ayurvedic medicines inline.

### 4. Admin Workflow
- **User Management**: Create, edit, activate/deactivate Doctor and Receptionist accounts.
- **Audit Logs**: Track who created or updated records for complete compliance.
- **System Reports**: View clinic statistics and user metrics.

---

## 🛠️ Tech Stack

- **Frontend**: React (Vite), Tailwind CSS v3, Axios, React Router DOM v6, Lucide Icons, React Hot Toast
- **Backend**: Node.js, Express.js, Mongoose, Multer (file uploads), Express-Validator, Morgan
- **Database**: MongoDB Atlas / Local MongoDB
- **Security**: JSON Web Tokens (JWT), Bcrypt Password Hashing, Audit Logging

---

## 🚀 Quick Start Guide

### Step 1: Clone & Install Dependencies

```bash
# Server Dependencies
cd server
npm install

# Client Dependencies
cd ../client
npm install
```

### Step 2: Configure Environment Variables

Create `.env` inside the `server/` directory:

```env
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/muthumuni?retryWrites=true&w=majority
JWT_SECRET=muthumuni_super_secret_jwt_key_2026
PORT=5000
NODE_ENV=development
```

*(Note: Replace `MONGO_URI` with your actual MongoDB Atlas connection string, or use local MongoDB `mongodb://localhost:27017/muthumuni`)*

### Step 3: Seed Initial Accounts

```bash
cd server
npm run seed
```

This populates default Admin, Doctor, and Receptionist accounts.

### Step 4: Run Development Servers

**Run Server**:
```bash
cd server
npm run dev
```
*(Runs backend API on `http://localhost:5000`)*

**Run Client**:
```bash
cd client
npm run dev
```
*(Runs React app on `http://localhost:5173`)*

Windows PowerShell note: if plain `npm` is blocked on your machine, use the launchers in the project root:

```bash
run-dev.cmd
```

You can also open the two windows separately with:

```bash
server\run-server.cmd
client\run-client.cmd
```

---

## 📂 Project Structure

```
MUTHUMUNI AYU/
├── client/
│   ├── src/
│   │   ├── components/       # Common UI (Button, Input, Table, Modal, Tabs, Badge)
│   │   │   └── layout/       # Sidebar, Header, MainLayout
│   │   ├── context/          # AuthContext
│   │   ├── hooks/            # useAuth
│   │   ├── pages/
│   │   │   ├── admin/        # AdminDashboard, UserManagement, Reports, Settings
│   │   │   ├── doctor/       # DoctorDashboard, SearchPatient, PatientProfile, AddVisit
│   │   │   ├── receptionist/ # ReceptionistDashboard, RegisterPatient, PatientList, Appointments
│   │   │   └── auth/         # LoginPage, ChangePasswordPage
│   │   ├── services/         # Axios API Services (auth, patient, visit, prescription, report, appointment, user)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── tailwind.config.js
│   └── vite.config.js
│
└── server/
    ├── config/               # db.js (MongoDB Mongoose connection)
    ├── controllers/          # auth, user, patient, visit, prescription, bloodReport, scanReport, appointment
    ├── middleware/           # auth, role, upload (multer), errorHandler
    ├── models/               # User, Patient, Visit, Prescription, BloodReport, ScanReport, Appointment, AuditLog
    ├── routes/               # Express API endpoints
    ├── uploads/              # Stored uploaded files (PDFs, Images)
    ├── utils/                # generatePatientId, auditLogger
    ├── seed.js               # Initial user seeder
    └── server.js             # Server entry point
```

---

## 📄 License & Attribution

Built for **Muthumuni Ayurveda Suwa Madura**. All rights reserved.
