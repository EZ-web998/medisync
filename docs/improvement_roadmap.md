# MediSync Improvement Roadmap

This document tracks planned improvements, technical debt, and future enhancements.

---

## Security

- [ ] **Move to environment-based secret management** — Consider Spring Cloud Config or HashiCorp Vault for production *(partially done: secrets externalized to env vars)*
- [ ] **Add rate limiting** — Protect authentication endpoints against brute-force attacks (Spring Boot Bucket4j or API gateway)
- [ ] **Implement HTTPS** — Configure SSL/TLS for production deployment
- [ ] **Add input sanitization** — Protect against XSS in user-submitted text fields (reports, descriptions)
- [ ] **Implement password reset flow** — Email-based password recovery with time-limited tokens
- [ ] **Add CSRF protection for web** — While API is stateless, consider CSRF tokens for cookie-based flows

---

## Testing

- [ ] **Backend unit tests** — Service layer tests with JUnit 5 and Mockito (target: 80% coverage)
- [ ] **Backend integration tests** — Controller tests with `@SpringBootTest` and TestContainers for MySQL
- [ ] **Frontend unit tests** — Component tests with Vitest (framework already configured)
- [ ] **Mobile tests** — Screen component tests with Jest and React Native Testing Library
- [ ] **End-to-end tests** — Critical user flows with Cypress (web) or Detox (mobile)

---

## DevOps & Infrastructure

- [ ] **Docker Compose** — Containerize backend, frontend, and MySQL for one-command local setup
- [ ] **CI/CD pipeline** — GitHub Actions for automated build, test, and deployment
- [ ] **Database migrations** — Replace `ddl-auto: update` with Flyway or Liquibase for version-controlled schema changes
- [ ] **Cloud document storage** — Replace local filesystem with AWS S3, Azure Blob Storage, or MinIO

---

## Architecture

- [ ] **API versioning** — Prefix endpoints with `/api/v1/` for backward compatibility
- [ ] **Swagger/OpenAPI** — Add `springdoc-openapi` for auto-generated API documentation
- [ ] **Health check endpoint** — Add Spring Boot Actuator for monitoring (`/actuator/health`)
- [ ] **Pagination** — Add paginated responses for list endpoints (users, appointments, records)
- [ ] **WebSocket notifications** — Real-time appointment status updates instead of polling
- [ ] **Internationalization (i18n)** — Support English and French across all applications

---

## Performance

- [ ] **Database indexing** — Add indexes on frequently queried columns (email, appointment date, patient_id)
- [ ] **Response caching** — Cache doctor lists and availability slots with Spring Cache
- [ ] **Image compression** — Compress uploaded images before storage
- [ ] **Lazy loading optimization** — Audit Angular bundle sizes and optimize chunk splitting

---

## Code Quality

- [ ] **Consistent error handling** — Extend `ApiExceptionHandler` to cover all exception types
- [ ] **DTO validation** — Add `@Valid` annotations on all request DTOs
- [ ] **Logging** — Add structured logging with SLF4J/Logback for production debugging
- [ ] **Code formatting** — Add Checkstyle (backend) and Prettier config (frontend/mobile)
- [ ] **Remove unused dependencies** — Audit `pom.xml` and `package.json` for unused packages

---

## Feature Enhancements

- [ ] **Appointment calendar view** — Visual calendar for doctors and secretaries
- [ ] **Patient medical history timeline** — Chronological view of all records and appointments
- [ ] **Multi-language support** — Full i18n for the mobile app (currently French-only)
- [ ] **Dark mode** — Theme support for web and mobile applications
- [ ] **Export data** — Allow patients to export their medical history as PDF

---

## Portfolio Recommendations

### Screenshots to Capture
1. Mobile login screen (biometric + Google buttons)
2. Mobile patient dashboard
3. Mobile appointment booking wizard (3 steps)
4. Mobile medical records view
5. Web admin dashboard (Chart.js statistics)
6. Web doctor consultation view
7. Web secretary appointment management
8. Web admin user management table
9. Web audit log viewer
10. Web login page

### Demo GIFs to Create
- 30-second mobile appointment booking flow
- 30-second web admin user creation + audit trail
- 15-second medical record + PDF download

### Features to Highlight for Recruiters
- Multi-layer authentication (JWT + 2FA + OAuth + Biometric)
- 4-role RBAC across backend and frontend
- Domain-driven backend structure
- Lazy-loaded Angular routes
- Audit logging for compliance
- File upload with validation pipeline
- PDF generation
- REST API design with 23+ endpoints
