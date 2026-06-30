# MediSync — Project Case Study

## Business Problem

Medical clinics often rely on fragmented tools — phone calls for appointments, paper-based records, and manual billing. This creates inefficiencies for staff and poor experience for patients who lack visibility into their medical history, appointments, and prescriptions.

**The challenge:** Build a unified digital platform that connects patients, doctors, secretaries, and administrators through a single system — accessible from both web and mobile devices.

---

## Solution

**MediSync** is a full-stack medical clinic management platform built as a monorepo with three integrated applications:

| Component | Technology | Target Users |
|-----------|-----------|-------------|
| REST API | Spring Boot 3.3.6 (Java 17) | All clients |
| Web Dashboard | Angular 21 | Doctors, Secretaries, Admins |
| Mobile App | React Native (Expo SDK 56) | Patients |

The backend serves as the single source of truth — handling authentication, authorization, business logic, and data persistence. Both client applications consume the same REST API.

---

## My Role

**Full-stack developer (sole developer)** — responsible for:
- Designing the database schema and REST API
- Implementing the Spring Boot backend with JWT security
- Building the Angular web application with role-based dashboards
- Developing the React Native mobile app for patients
- Writing project documentation and deployment guides

---

## Technical Decisions

### Why Spring Boot?
Spring Boot provides a mature, production-ready framework for building REST APIs with built-in support for security (Spring Security), data access (Spring Data JPA), and configuration management. Its convention-over-configuration approach accelerated development while maintaining enterprise-grade patterns.

### Why Angular for the Web App?
The web dashboard serves 3 roles (Doctor, Secretary, Admin) with complex data tables, forms, and charts. Angular's strong typing (TypeScript), built-in dependency injection, and mature component library (Angular Material) made it ideal for this data-heavy admin interface. Lazy loading per role module keeps initial load times fast.

### Why React Native (Expo) for Mobile?
The mobile app targets patients who need a simple, intuitive interface. React Native with Expo provided rapid development, over-the-air updates, and access to native APIs (biometric auth, push notifications, file system) without maintaining separate iOS and Android codebases.

### Why JWT over Sessions?
With three client applications (web, mobile, potentially more), stateless JWT authentication eliminates server-side session management. Each client stores and transmits the token independently, and the backend validates tokens without database lookups for every request.

### Why MySQL?
MySQL provides reliable relational data storage with strong ACID compliance — critical for medical records. The structured relationships between users, appointments, records, and documents map naturally to a relational schema.

---

## Engineering Challenges

### 1. CORS Across Three Clients
The backend serves requests from Angular (localhost:4200), React Native (emulator at 10.0.2.2:8081), and potentially production domains. Implementing flexible CORS configuration that works across all environments without opening security holes required externalized origin lists and careful Spring Security configuration.

### 2. Secure File Upload Pipeline
Medical documents require strict validation (type checking, size limits, ownership verification) and secure storage (UUID-based filenames to prevent path traversal). The upload flow spans multipart form handling in React Native, Axios interceptors for JWT attachment, and transactional backend operations for atomic file + metadata persistence.

### 3. Appointment Availability Calculation
Computing available time slots requires cross-referencing a doctor's existing appointments with their working hours, filtering out past slots, and returning only genuinely available options. This server-side calculation prevents race conditions that could occur with client-side availability checking.

### 4. Role-Based Routing on Both Client and Server
Authorization is enforced at two levels: the backend uses `@PreAuthorize` annotations and Spring Security filters, while the frontend uses Angular route guards and React Navigation conditional rendering. Keeping these in sync across three applications required careful API contract design.

### 5. Mobile Authentication UX
Supporting three login methods (email/password, Google OAuth, biometric) on mobile while maintaining security required coordinating Expo Auth Session for OAuth redirects, Expo Local Authentication for biometrics, and AsyncStorage for token persistence — with graceful fallbacks when hardware features are unavailable.

---

## Project Metrics

| Metric | Value |
|--------|-------|
| Backend Java files | 52 |
| Angular components | 45+ |
| Mobile screens | 10 |
| API endpoints | 23+ |
| User roles | 4 (Patient, Doctor, Secretary, Admin) |
| Database tables | 7 |
| Authentication methods | 4 (Password, Google OAuth, 2FA, Biometric) |

---

## Skills Demonstrated

| Category | Skills |
|----------|--------|
| **Backend** | Java 17, Spring Boot, Spring Security, Spring Data JPA, REST API design, JWT, TOTP 2FA, OAuth 2.0, PDF generation |
| **Frontend** | TypeScript, Angular 21, Angular Material, RxJS, Chart.js, Route guards, HTTP interceptors |
| **Mobile** | JavaScript, React Native, Expo, React Navigation, Axios, AsyncStorage, Push notifications, Biometric auth |
| **Database** | MySQL, Hibernate ORM, Entity relationships, Schema design |
| **Security** | Authentication, Authorization (RBAC), Password hashing (BCrypt), CORS, File upload validation |
| **DevOps** | Maven, npm, Git, Environment variable management, CI/CD configuration |
| **Soft Skills** | System design, Technical documentation, Problem solving, Full-stack ownership |

---

## Lessons Learned

1. **Security should be designed first, not bolted on** — Starting with Spring Security and JWT from day one saved significant refactoring later.
2. **Centralized API design simplifies multi-client development** — Having a well-documented REST API made it straightforward to build both web and mobile clients independently.
3. **Environment-specific configuration is essential** — Hardcoding secrets during development creates technical debt; externalizing configuration from the start is worth the upfront effort.
4. **Domain-driven package structure scales well** — Organizing backend code by business domain (auth, appointment, medical, document) rather than by layer (controllers, services, repositories) made the codebase navigable as it grew.
5. **Mobile and web UX require different approaches** — The same data can be presented very differently; patients benefit from a simplified mobile interface while admin users need data-dense web tables.
