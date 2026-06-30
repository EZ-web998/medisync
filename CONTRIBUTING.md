# Contributing to MediSync

Thank you for your interest in contributing to MediSync!

## Development Setup

### Prerequisites
- Java JDK 17+
- Maven 3.8+
- Node.js 18+
- MySQL 8.0+
- Expo CLI

### Getting Started

1. Fork and clone the repository
2. Copy `.env.example` to `.env` and configure your environment
3. Start the backend: `cd backend && ./mvnw spring-boot:run`
4. Start the frontend: `cd frontend && npm install && npm start`
5. Start the mobile app: `cd mobile && npm install && npx expo start`

## Branch Naming

- `feature/short-description` — New features
- `fix/short-description` — Bug fixes
- `docs/short-description` — Documentation updates
- `refactor/short-description` — Code improvements

## Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add appointment reminder notifications
fix: resolve CORS issue with mobile client
docs: update API reference with billing endpoints
refactor: extract PDF generation into service
```

## Pull Request Process

1. Create a feature branch from `main`
2. Make your changes with clear, focused commits
3. Ensure the project builds without errors
4. Update documentation if needed
5. Open a pull request with a clear description

## Code Style

- **Java**: Follow standard Java conventions (camelCase, PascalCase for classes)
- **TypeScript/Angular**: Follow Angular style guide
- **JavaScript/React Native**: Use consistent formatting with the existing codebase
