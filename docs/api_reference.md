# MediSync API Reference

**Base URL:** `http://localhost:8080/api`

All protected endpoints require the `Authorization: Bearer <token>` header.

---

## Authentication

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/auth/register` | Public | Register a new patient account |
| `POST` | `/auth/login` | Public | Login with email/password or social security number |
| `POST` | `/auth/google` | Public | Login with Google OAuth access token |

### POST /auth/register

```json
// Request
{
  "firstName": "string",
  "lastName": "string",
  "email": "string",
  "phone": "string (optional)",
  "socialSecurityNumber": "string (optional)",
  "password": "string"
}

// Response 200
{
  "token": "jwt-token",
  "user": { "id": 1, "firstName": "...", "lastName": "...", "email": "...", "roles": ["PATIENT"] }
}
```

### POST /auth/login

```json
// Request
{ "email": "string", "password": "string" }

// Response 200
{
  "token": "jwt-token",
  "user": { ... },
  "requiresTwoFactor": false
}
```

---

## Two-Factor Authentication

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| `POST` | `/auth/2fa/setup` | Bearer | Any | Generate TOTP secret and QR code URI |
| `POST` | `/auth/2fa/verify` | Bearer | Any | Verify TOTP code and enable 2FA |
| `POST` | `/auth/2fa/disable` | Bearer | Admin | Disable 2FA for a user |

---

## Doctors

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/doctors` | Public | List all doctors (filterable by specialty, location) |
| `GET` | `/doctors/{id}` | Public | Get doctor profile details |

### GET /doctors

```json
// Response 200
[
  {
    "id": 1,
    "fullName": "Dr. Sara Amrani",
    "specialty": "Cardiologie",
    "location": "Casablanca",
    "spokenLanguages": "Francais, Arabe, Anglais",
    "consultationFee": 350.00
  }
]
```

---

## Appointments

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| `POST` | `/appointments` | Bearer | Patient | Create an appointment |
| `POST` | `/appointments/secretary` | Bearer | Secretary | Create appointment for a patient |
| `GET` | `/appointments/me` | Bearer | Patient | List patient's appointments |
| `GET` | `/appointments/doctor/me` | Bearer | Doctor | List doctor's appointments |
| `GET` | `/appointments/secretary` | Bearer | Secretary | List all appointments |
| `GET` | `/appointments/availability` | Bearer | Any | Get available time slots |
| `PATCH` | `/appointments/{id}/status` | Bearer | Doctor/Secretary | Change appointment status |
| `PATCH` | `/appointments/{id}/cancel` | Bearer | Patient | Cancel an appointment |

### POST /appointments

```json
// Request
{
  "doctorId": 1,
  "startsAt": "2026-07-15T10:00:00",
  "durationMinutes": 30,
  "reason": "Consultation cardiologique",
  "bookedForName": "string (optional)",
  "relation": "string (optional)"
}

// Response 201
{
  "id": 1,
  "doctorId": 1,
  "doctorName": "Dr. Sara Amrani",
  "specialty": "Cardiologie",
  "location": "Casablanca",
  "startsAt": "2026-07-15T10:00:00",
  "durationMinutes": 30,
  "reason": "Consultation cardiologique",
  "status": "REQUESTED"
}
```

### GET /appointments/availability

```
GET /appointments/availability?doctorId=1&date=2026-07-15
```

```json
// Response 200
["09:00", "09:30", "10:00", "10:30", "14:00", "14:30", "15:00"]
```

---

## Medical Records

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| `GET` | `/medical-records/me` | Bearer | Patient | List patient's medical records |
| `GET` | `/medical-records/doctor/patients` | Bearer | Doctor | List doctor's patients |
| `GET` | `/medical-records/doctor/patients/{patientId}` | Bearer | Doctor | Get records for a patient |
| `POST` | `/medical-records` | Bearer | Doctor | Create a medical record |
| `GET` | `/medical-records/{id}/pdf` | Bearer | Patient/Doctor | Download record as PDF |

### GET /medical-records/me

```json
// Response 200
[
  {
    "id": 1,
    "doctorName": "Dr. Sara Amrani",
    "report": "Patient presents with...",
    "prescription": "Medication A 10mg...",
    "createdAt": "2026-06-20T14:30:00"
  }
]
```

---

## Documents

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| `POST` | `/documents` | Bearer | Patient | Upload a medical document (multipart) |
| `GET` | `/documents/me` | Bearer | Patient | List patient's documents |
| `GET` | `/documents/{id}/download` | Bearer | Patient | Download a document |
| `DELETE` | `/documents/{id}` | Bearer | Patient | Delete a document |

### POST /documents

```
Content-Type: multipart/form-data
- file: (binary, max 20MB, allowed: PDF, JPG, JPEG, PNG, DCM)
- description: "string (optional)"
```

```json
// Response 200
{
  "id": 1,
  "originalName": "blood-test.pdf",
  "documentType": "PDF",
  "fileSize": 245760,
  "description": "Blood test results",
  "uploadedAt": "2026-06-25T09:15:00"
}
```

---

## Administration

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| `GET` | `/admin/dashboard` | Bearer | Admin | Get dashboard statistics |
| `GET` | `/admin/users` | Bearer | Admin | List all users |
| `POST` | `/admin/users` | Bearer | Admin | Create a new user (any role) |
| `PATCH` | `/admin/users/{id}` | Bearer | Admin | Update a user |
| `DELETE` | `/admin/users/{id}` | Bearer | Admin | Delete a user |

---

## Billing

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| `POST` | `/billing/send-invoice-email` | Bearer | Secretary | Send invoice via email |
| `POST` | `/billing/send-care-sheet-email` | Bearer | Secretary | Send care sheet via email |

---

## Audit

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| `GET` | `/admin/audit` | Bearer | Admin | List audit log entries |

---

## Error Responses

| Status | Description |
|--------|-------------|
| `400` | Bad request — validation error or illegal argument |
| `401` | Unauthorized — missing or invalid JWT token |
| `403` | Forbidden — insufficient role permissions |
| `404` | Resource not found |
| `422` | Unprocessable entity — field validation errors |
| `500` | Internal server error |

```json
// Error response format
{
  "error": "Description of the error",
  "status": 400
}
```
