<p align="center">
  <h1 align="center">MediSync</h1>
  <p align="center">
    Plateforme de gestion de cabinet medical
    <br />
    <a href="docs/project_case_study_fr.md"><strong>Etude de cas</strong></a>
    &middot;
    <a href="docs/api_reference.md"><strong>Reference API</strong></a>
    &middot;
    <a href="architecture/"><strong>Architecture</strong></a>
    &middot;
    <a href="README.md"><strong>English</strong></a>
  </p>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Spring_Boot-3.3.6-6DB33F?style=for-the-badge&logo=springboot&logoColor=white" />
  <img src="https://img.shields.io/badge/Angular-21-DD0031?style=for-the-badge&logo=angular&logoColor=white" />
  <img src="https://img.shields.io/badge/React_Native-Expo_56-61DAFB?style=for-the-badge&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/MySQL-8.0-4479A1?style=for-the-badge&logo=mysql&logoColor=white" />
  <img src="https://img.shields.io/badge/Java-17-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white" />
  <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" />
</p>

---

## Presentation

**MediSync** est une plateforme complete de gestion de cabinet medical concue pour simplifier les interactions entre patients, medecins, secretaires et administrateurs. Le systeme centralise la prise de rendez-vous, les dossiers medicaux, la gestion documentaire, la facturation et la journalisation des actions dans une plateforme unifiee et securisee.

### Points forts

- **Authentification multicouche** — Tokens JWT, authentification a deux facteurs (TOTP), Google OAuth 2.0 et connexion biometrique mobile
- **Controle d'acces par roles** — 4 roles distincts (Patient, Medecin, Secretaire, Admin) avec permissions granulaires
- **Gestion de documents medicaux** — Upload, telechargement et stockage securise avec validation des fichiers (PDF, JPG, PNG, DICOM)
- **Generation de PDF** — Generation automatique de PDF pour les ordonnances avec OpenPDF
- **Notifications push** — Rappels de rendez-vous (24h et 1h avant) et rappels quotidiens de medicaments
- **Journalisation d'audit** — Enregistrement complet des actions pour la conformite et la tracabilite
- **Facturation par email** — Envoi de factures et feuilles de soins par email
- **Disponibilites en temps reel** — Prise de rendez-vous avec calcul des creneaux disponibles

---

## Architecture

MediSync suit une **architecture client-serveur en trois couches** avec une API REST centralisee. Toute la logique metier, la securite et la validation des donnees sont gerees cote serveur.

```mermaid
flowchart LR
    subgraph Clients
        Mobile["App Mobile\n(React Native)"]
        Web["App Web\n(Angular)"]
    end

    subgraph Backend
        API["API REST\n(Spring Boot)"]
        Security["JWT + 2FA\nCouche Securite"]
    end

    subgraph Donnees
        DB[(MySQL)]
        Files["Stockage\nDocuments"]
        Mail["Service\nEmail"]
    end

    Mobile -->|HTTPS + JWT| Security
    Web -->|HTTPS + JWT| Security
    Security --> API
    API --> DB
    API --> Files
    API --> Mail
```

> Pour les diagrammes detailles (flux d'authentification, modele de donnees, sequences upload/download), voir la [Documentation Architecture](architecture/).

---

## Stack Technique

| Couche | Technologie | Version |
|--------|------------|---------|
| **Backend** | Spring Boot | 3.3.6 |
| **Langage** | Java | 17 |
| **Base de donnees** | MySQL | 8.0+ |
| **ORM** | Hibernate / Spring Data JPA | 6.x |
| **Securite** | Spring Security + JWT (jjwt) | 0.12.6 |
| **2FA** | TOTP (dev.samstevens.totp) | — |
| **PDF** | OpenPDF | 1.3.30 |
| **Frontend Web** | Angular | 21 |
| **Composants UI** | Angular Material | 21.x |
| **Graphiques** | Chart.js + ng2-charts | 4.5 |
| **App Mobile** | React Native (Expo) | SDK 56 |
| **UI Mobile** | React Native Paper | 5.15 |
| **Navigation** | React Navigation | 7.x |
| **Client HTTP** | Axios | 1.16 |

---

## Fonctionnalites

### Patient (Application Mobile)
- Connexion par email/mot de passe, Google OAuth ou authentification biometrique
- Prise de rendez-vous avec un assistant en 3 etapes (medecin > date/heure > details)
- Consultation et annulation de rendez-vous
- Acces aux dossiers medicaux et telechargement des ordonnances PDF
- Upload et gestion de documents medicaux personnels
- Rappels quotidiens de medicaments avec notifications push
- Soumission d'avis et d'evaluations apres consultation

### Medecin (Application Web)
- Consultation du planning quotidien
- Acces a l'historique medical des patients
- Creation de dossiers medicaux avec diagnostic et prescriptions
- Generation de PDF d'ordonnances

### Secretaire (Application Web)
- Gestion des rendez-vous pour tous les patients
- Confirmation, report ou annulation de rendez-vous
- Generation et envoi de factures et feuilles de soins par email

### Administrateur (Application Web)
- Tableau de bord avec statistiques et analyses (Chart.js)
- Gestion des utilisateurs (operations CRUD pour tous les roles)
- Visualisation des logs d'audit pour la conformite
- Gestion de l'authentification a deux facteurs
- Gestion de l'etablissement et des finances

---

## Captures d'ecran

### Application Web

| Connexion | Gestion Etablissement | Gestion du Personnel |
|:---:|:---:|:---:|
| ![Connexion](screenshots/web-login.png) | ![Etablissement](screenshots/web-admin-establishment.png) | ![Personnel](screenshots/web-admin-users.png) |

| Planning Medecin | Consultations |
|:---:|:---:|
| ![Planning](screenshots/web-doctor-planning.png) | ![Consultations](screenshots/web-doctor-consultations.png) |

### Application Mobile

| Tableau de bord Patient |
|:---:|
| ![Tableau de bord](screenshots/mobile-dashboard.png) |

---

## Demarrage rapide

### Prerequis

| Outil | Version |
|-------|---------|
| Java JDK | 17+ |
| Maven | 3.8+ |
| Node.js | 18+ |
| npm | 9+ |
| MySQL | 8.0+ |
| Expo CLI | Derniere |

### 1. Cloner le depot

```bash
git clone https://github.com/EZ-web998/medisync.git
cd medisync
```

### 2. Configurer l'environnement

```bash
cp .env.example .env
# Editer .env avec vos identifiants MySQL, secret JWT et Google Client ID
```

### 3. Lancer le Backend

```bash
cd backend
set SPRING_PROFILES_ACTIVE=dev
./mvnw spring-boot:run
# API disponible sur http://localhost:8080/api
```

### 4. Lancer le Frontend Web

```bash
cd frontend
npm install
npm start
# Application disponible sur http://localhost:4200
```

### 5. Lancer l'Application Mobile

```bash
cd mobile
npm install
npx expo start
# Scanner le QR code avec Expo Go ou appuyer sur 'a' pour l'emulateur Android
```

### Comptes de test par defaut (profil dev)

| Role | Email | Mot de passe |
|------|-------|-------------|
| Admin | admin@medisync.local | Admin@1234 |
| Medecin | doctor@medisync.local | Doctor@1234 |
| Patient | patient@medisync.local | Patient@1234 |

---

## Securite

- **Authentification JWT stateless** — Pas de sessions serveur ; chaque requete porte un token signe
- **Hachage BCrypt** — Chiffrement standard des mots de passe
- **Authentification a deux facteurs** — 2FA basee sur TOTP avec inscription par QR code
- **Google OAuth 2.0** — Identite federee via les comptes Google
- **Authentification biometrique** — Empreinte digitale/Face ID sur mobile
- **Controle d'acces par roles** — Autorisation au niveau des endpoints avec `@PreAuthorize`
- **Configuration CORS** — Restriction aux origines configurees uniquement
- **Validation des uploads** — Verification du type, limites de taille (20 Mo), noms UUID
- **Journalisation d'audit** — Enregistrement des evenements d'authentification et actions admin
- **Secrets externalises** — Tous les identifiants charges depuis les variables d'environnement

---

## Licence

Ce projet est sous licence MIT. Voir [LICENSE](LICENSE) pour les details.

---

## Auteur

**EZZAOUI NASR EDDINE**

Etudiant en Ingenierie Logicielle

[![GitHub](https://img.shields.io/badge/GitHub-EZ--web998-181717?style=flat-square&logo=github)](https://github.com/EZ-web998)
[![Email](https://img.shields.io/badge/Email-nasreddineezzaoui@gmail.com-D14836?style=flat-square&logo=gmail)](mailto:nasreddineezzaoui@gmail.com)
