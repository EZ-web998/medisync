# MediSync Architecture

This document describes the system architecture, data flows, and database design of the MediSync platform.

---

## 1. System Architecture

```mermaid
flowchart TB
    subgraph clients["Client Layer"]
        direction LR
        mobile["Mobile App\n(React Native / Expo)"]
        web["Web App\n(Angular 21)"]
    end

    subgraph gateway["Security Layer"]
        jwt["JWT Authentication Filter"]
        rbac["Role-Based Access Control\n@PreAuthorize"]
    end

    subgraph api["API Layer — Spring Boot 3.3.6"]
        direction LR
        auth["AuthController"]
        appt["AppointmentController"]
        med["MedicalRecordController"]
        doc["DocumentController"]
        admin["AdminController"]
        billing["BillingController"]
        audit["AuditController"]
    end

    subgraph services["Service Layer"]
        direction LR
        authSvc["AuthService"]
        apptSvc["AppointmentService"]
        medSvc["MedicalRecordService"]
        docSvc["DocumentStorageService"]
        pdfSvc["PdfGeneratorService"]
        emailSvc["EmailService"]
        twofa["TwoFactorService"]
    end

    subgraph data["Data Layer"]
        direction LR
        db[(MySQL Database)]
        fs["Local File Storage\n(uploads/documents)"]
        smtp["SMTP Server"]
    end

    mobile -->|HTTPS + Bearer Token| jwt
    web -->|HTTPS + Bearer Token| jwt
    jwt --> rbac
    rbac --> api
    api --> services
    services --> db
    services --> fs
    services --> smtp
```

---

## 2. Authentication Flow

```mermaid
sequenceDiagram
    participant Client as Mobile / Web Client
    participant API as AuthController
    participant Auth as AuthService
    participant Security as Spring Security
    participant JWT as JwtService
    participant DB as MySQL

    Client->>API: POST /api/auth/login {email, password}
    API->>Auth: login(request)
    Auth->>DB: findByEmail(email)
    DB-->>Auth: User entity
    Auth->>Security: authenticate(email, password)
    Security->>Security: BCrypt password verification
    Security-->>Auth: Authentication result

    alt 2FA Enabled
        Auth-->>Client: {requiresTwoFactor: true}
        Client->>API: POST /api/auth/2fa/verify {code}
        API->>Auth: verify TOTP code
    end

    Auth->>JWT: generateToken(user, roles)
    JWT-->>Auth: Signed JWT token
    Auth-->>Client: {token, user: {id, name, email, roles}}

    Note over Client: Token stored in AsyncStorage (mobile)\nor localStorage (web)

    Client->>API: GET /api/appointments/me\nAuthorization: Bearer {token}
    API->>JWT: extractUsername(token)
    JWT-->>API: email
    API->>DB: findByPatientEmail(email)
    DB-->>API: Appointments list
    API-->>Client: JSON response
```

---

## 3. Document Upload Flow

```mermaid
sequenceDiagram
    participant Client as Mobile App
    participant API as DocumentController
    participant Service as DocumentStorageService
    participant DB as MySQL
    participant Disk as File System

    Client->>Client: Select file via Document Picker
    Client->>Client: Validate size <= 20 MB

    Client->>API: POST /api/documents\nContent-Type: multipart/form-data\nAuthorization: Bearer {token}
    API->>Service: upload(file, description, email)

    Service->>Service: Validate file not empty
    Service->>Service: Validate file size <= 20 MB
    Service->>Service: Validate extension (PDF, JPG, PNG, DCM)
    Service->>Service: Determine document type from extension
    Service->>Service: Generate UUID filename

    Service->>Disk: Copy file to uploads/documents/{uuid}.{ext}
    Service->>DB: Save MedicalDocument metadata

    DB-->>Service: Saved entity with ID
    Service-->>API: MedicalDocumentDto
    API-->>Client: 200 OK + document metadata
```

---

## 4. Database Schema

```mermaid
erDiagram
    APP_USERS {
        bigint id PK
        varchar first_name
        varchar last_name
        varchar email UK
        varchar social_security_number
        varchar phone
        varchar password
        boolean two_factor_enabled
        varchar two_factor_secret
        boolean enabled
        timestamp created_at
    }

    USER_ROLES {
        bigint user_id FK
        varchar role
    }

    DOCTOR_PROFILES {
        bigint id PK
        bigint user_id FK
        varchar specialty
        varchar location
        varchar spoken_languages
        decimal consultation_fee
    }

    APPOINTMENTS {
        bigint id PK
        bigint patient_id FK
        bigint doctor_id FK
        timestamp starts_at
        int duration_minutes
        varchar reason
        varchar booked_for_name
        varchar relation
        varchar status
    }

    MEDICAL_RECORDS {
        bigint id PK
        bigint patient_id FK
        bigint doctor_id FK
        text report
        text prescription
        timestamp created_at
    }

    MEDICAL_DOCUMENTS {
        bigint id PK
        bigint patient_id FK
        varchar original_name
        varchar stored_name
        varchar content_type
        bigint file_size
        varchar document_type
        varchar description
        timestamp uploaded_at
    }

    AUDIT_LOGS {
        bigint id PK
        varchar action
        varchar performed_by
        varchar details
        timestamp created_at
    }

    APP_USERS ||--o{ USER_ROLES : "has roles"
    APP_USERS ||--o| DOCTOR_PROFILES : "has profile"
    APP_USERS ||--o{ APPOINTMENTS : "books as patient"
    DOCTOR_PROFILES ||--o{ APPOINTMENTS : "receives as doctor"
    APP_USERS ||--o{ MEDICAL_RECORDS : "has records"
    DOCTOR_PROFILES ||--o{ MEDICAL_RECORDS : "creates records"
    APP_USERS ||--o{ MEDICAL_DOCUMENTS : "uploads documents"
```

---

## 5. Role-Based Access Matrix

| Endpoint | Patient | Doctor | Secretary | Admin |
|----------|:-------:|:------:|:---------:|:-----:|
| `POST /api/auth/login` | Public | Public | Public | Public |
| `POST /api/auth/register` | Public | Public | Public | Public |
| `GET /api/doctors` | Public | Public | Public | Public |
| `POST /api/appointments` | Yes | — | Yes | — |
| `GET /api/appointments/me` | Yes | — | — | — |
| `GET /api/appointments/doctor/me` | — | Yes | — | — |
| `GET /api/appointments/secretary` | — | — | Yes | — |
| `PATCH /api/appointments/{id}/cancel` | Yes | — | — | — |
| `GET /api/medical-records/me` | Yes | — | — | — |
| `POST /api/medical-records` | — | Yes | — | — |
| `GET /api/medical-records/{id}/pdf` | Yes | Yes | — | — |
| `POST /api/documents` | Yes | — | — | — |
| `GET /api/documents/me` | Yes | — | — | — |
| `DELETE /api/documents/{id}` | Yes | — | — | — |
| `POST /api/billing/send-invoice-email` | — | — | Yes | — |
| `GET /api/admin/dashboard` | — | — | — | Yes |
| `CRUD /api/admin/users` | — | — | — | Yes |
| `GET /api/admin/audit` | — | — | — | Yes |

---

## 6. Navigation Architecture

### Mobile App (React Native)

```mermaid
flowchart TD
    Root["RootNavigator"]
    Root -->|Not authenticated| AuthStack
    Root -->|Authenticated| MainTabs

    AuthStack --> Login["LoginScreen"]
    AuthStack --> Register["RegisterScreen"]

    MainTabs --> Home["DashboardScreen"]
    MainTabs --> Appointments["AppointmentsStack"]
    MainTabs --> Medical["MedicalStack"]
    MainTabs --> Documents["DocumentsScreen"]
    MainTabs --> Profile["ProfileScreen"]

    Appointments --> ApptList["AppointmentsScreen"]
    Appointments --> Book["BookAppointmentScreen"]
    Appointments --> Feedback["FeedbackScreen"]

    Medical --> Records["MedicalRecordsScreen"]
    Medical --> Treatments["TreatmentsScreen"]
```

### Web App (Angular) — Route Structure

```mermaid
flowchart TD
    Routes["App Routes"]
    Routes --> AuthRoutes["/auth"]
    Routes --> PatientRoutes["/patient"]
    Routes --> DoctorRoutes["/doctor"]
    Routes --> SecretaryRoutes["/secretary"]
    Routes --> AdminRoutes["/admin"]

    AuthRoutes --> LoginPage["/auth/login"]
    AuthRoutes --> RegisterPage["/auth/register"]

    PatientRoutes --> PatientDash["/patient/dashboard"]
    PatientRoutes --> PatientAppt["/patient/appointments"]
    PatientRoutes --> PatientDocs["/patient/documents"]

    DoctorRoutes --> DoctorDash["/doctor/dashboard"]
    DoctorRoutes --> DoctorConsult["/doctor/consultations"]

    SecretaryRoutes --> SecDash["/secretary/dashboard"]
    SecretaryRoutes --> SecAppt["/secretary/appointments"]

    AdminRoutes --> AdminDash["/admin/dashboard"]
    AdminRoutes --> AdminUsers["/admin/users"]
    AdminRoutes --> AdminAudit["/admin/audit"]
    AdminRoutes --> AdminFinance["/admin/finance"]
```
