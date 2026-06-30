# Rapport du projet MediSync

## 1. Introduction

MediSync est une application de gestion medicale composee de trois parties principales :

- Une application mobile patient developpee avec Expo React Native.
- Une application web developpee avec Angular.
- Une API backend developpee avec Spring Boot.

Le projet permet de gerer les utilisateurs, les rendez-vous, les dossiers medicaux, les documents medicaux, les prescriptions, la facturation, les notifications et l'administration du cabinet.

L'objectif principal est de centraliser les interactions entre patient, medecin, secretaire et administrateur dans un systeme securise base sur une API REST et une base de donnees MySQL.

## 2. Architecture generale

L'architecture suit une separation claire entre interface utilisateur, API metier et persistence des donnees.

```mermaid
flowchart LR
    Mobile["Application mobile Expo React Native"] --> API["API REST Spring Boot"]
    Web["Application web Angular"] --> API
    API --> DB["Base de donnees MySQL"]
    API --> Files["Stockage local des documents"]
    API --> Mail["Service email"]
```

Les clients mobile et web ne communiquent pas directement avec la base de donnees. Toutes les operations passent par le backend. Cela permet de centraliser la securite, les validations et les regles metier.

## 3. Organisation des dossiers

Le workspace contient principalement :

```text
App mobile/
+-- MediSyncMobile/
|   +-- App.js
|   +-- src/
|   |   +-- components/
|   |   +-- constants/
|   |   +-- context/
|   |   +-- navigation/
|   |   +-- screens/
|   |   +-- services/
|   |   +-- utils/
|   +-- package.json
|
+-- medisync-web/medisync-main-main/
    +-- medisync-backend/backend/
    |   +-- src/main/java/com/medisync/
    |   |   +-- admin/
    |   |   +-- appointment/
    |   |   +-- audit/
    |   |   +-- auth/
    |   |   +-- billing/
    |   |   +-- common/
    |   |   +-- config/
    |   |   +-- document/
    |   |   +-- doctor/
    |   |   +-- mail/
    |   |   +-- medical/
    |   |   +-- security/
    |   |   +-- user/
    |   +-- src/main/resources/application.yml
    |   +-- pom.xml
    |
    +-- medisync-frontend/
        +-- src/app/
        |   +-- core/
        |   +-- features/
        |   +-- layouts/
        |   +-- shared/
        +-- package.json
```

## 4. Technologies utilisees

### Backend

Le backend utilise :

- Java avec Spring Boot 3.3.6.
- Spring Web pour les API REST.
- Spring Security pour la securite.
- Spring Data JPA pour l'acces aux donnees.
- MySQL comme base de donnees.
- JWT avec la librairie `jjwt`.
- BCrypt pour le hachage des mots de passe.
- OpenPDF pour generer des documents PDF.
- TOTP pour l'authentification a deux facteurs.

### Frontend web

Le frontend web utilise :

- Angular.
- Angular Router pour la navigation.
- Angular Material pour certains composants.
- RxJS pour les flux asynchrones.
- Chart.js et ng2-charts pour les statistiques.
- LocalStorage pour stocker le token et l'utilisateur connecte.

### Application mobile

L'application mobile utilise :

- Expo.
- React Native.
- React Navigation.
- Axios pour les appels HTTP.
- Expo Secure Store / Async Storage selon les utilitaires du projet.
- Expo Document Picker pour choisir les documents.
- Expo File System pour telecharger les fichiers.
- Expo Sharing pour partager ou ouvrir les documents telecharges.
- Expo Notifications pour les rappels.

## 5. Backend Spring Boot

### 5.1 Point d'entree

Le backend demarre depuis la classe :

```text
medisync-backend/backend/src/main/java/com/medisync/MediSyncApplication.java
```

Cette classe lance l'application Spring Boot. Spring scanne ensuite les packages `com.medisync.*` pour enregistrer les controleurs, services, repositories, configurations et composants de securite.

### 5.2 Configuration principale

La configuration se trouve dans :

```text
medisync-backend/backend/src/main/resources/application.yml
```

Elle definit :

- Le nom de l'application : `medisync-api`.
- La connexion MySQL : `jdbc:mysql://localhost:3306/medisync`.
- Le compte MySQL local.
- Le mode JPA `ddl-auto: update`, qui met a jour automatiquement le schema.
- La taille maximale des fichiers multipart.
- Le port serveur `8080`.
- Le dossier local de stockage des documents : `uploads/documents`.
- La configuration JWT.
- Les origines CORS autorisees.

### 5.3 Structure par modules

Le backend est decoupe par domaine fonctionnel :

- `auth` : inscription, connexion, connexion Google, reponse d'authentification.
- `security` : JWT, filtre d'authentification, configuration Spring Security, 2FA.
- `user` : entite utilisateur, roles, repository, resume utilisateur.
- `doctor` : profil medecin, recherche des medecins.
- `appointment` : prise, consultation, modification et annulation de rendez-vous.
- `medical` : dossier medical, ordonnances, generation PDF.
- `document` : upload, liste, telechargement et suppression des documents medicaux.
- `billing` : envoi de factures et feuilles de soins par email.
- `admin` : gestion des utilisateurs et statistiques.
- `audit` : journalisation des actions importantes.
- `mail` : service d'envoi d'emails.
- `common` : gestion globale des erreurs.
- `config` : donnees de demarrage.

Cette organisation rend le projet plus lisible : chaque fonctionnalite importante a son propre package.

## 6. Securite et authentification

### 6.1 Configuration Spring Security

La securite est configuree dans :

```text
com.medisync.security.SecurityConfig
```

Le backend fonctionne en mode stateless :

```java
session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
```

Cela signifie que le serveur ne garde pas de session utilisateur en memoire. Chaque requete doit envoyer un token JWT.

Les routes publiques sont :

- `POST /api/auth/login`
- `POST /api/auth/register`
- `POST /api/auth/google`
- `GET /api/doctors/**`

Les routes admin sont protegees par :

```java
.requestMatchers("/api/admin/**").hasRole("ADMIN")
```

Toutes les autres routes exigent un utilisateur authentifie :

```java
.anyRequest().authenticated()
```

### 6.2 Filtre JWT

Le filtre `JwtAuthenticationFilter` intercepte les requetes HTTP. Il lit le header :

```text
Authorization: Bearer <token>
```

Ensuite il :

1. Extrait le token.
2. Recupere l'email avec `JwtService.extractUsername`.
3. Charge l'utilisateur avec `SecurityUserService`.
4. Verifie que le token est valide.
5. Place l'utilisateur dans le contexte Spring Security.

Grace a cela, les controleurs peuvent utiliser `Principal principal` pour connaitre l'utilisateur connecte.

### 6.3 Generation du token

`JwtService` genere un token contenant :

- Le sujet (`sub`) : email de l'utilisateur.
- La date de creation.
- La date d'expiration.
- Les roles sous forme de claims.

Le token est signe avec une cle secrete definie dans `application.yml`.

### 6.4 Roles

Les roles sont definis dans l'enum :

```java
public enum Role {
    PATIENT,
    DOCTOR,
    SECRETARY,
    ADMIN
}
```

Ces roles sont transformes en autorites Spring Security sous la forme :

```text
ROLE_PATIENT
ROLE_DOCTOR
ROLE_SECRETARY
ROLE_ADMIN
```

Les annotations `@PreAuthorize` limitent certaines actions selon le role.

## 7. Module authentification

Le controleur principal est :

```text
com.medisync.auth.AuthController
```

Il expose :

- `POST /api/auth/register` : inscription.
- `POST /api/auth/login` : connexion email ou numero de securite sociale.
- `POST /api/auth/google` : connexion Google.

La logique est dans `AuthService`.

Lors d'une inscription :

1. L'email est normalise en minuscule.
2. Le numero de securite sociale est normalise si fourni.
3. Le service verifie que l'email n'existe pas deja.
4. Le mot de passe est encode avec BCrypt.
5. Le role est enregistre.
6. Une entree d'audit est creee.
7. Un JWT est retourne au client.

Lors d'une connexion :

1. L'utilisateur est recherche par email ou numero de securite sociale.
2. Spring Security verifie le mot de passe.
3. Si la 2FA est activee, le code TOTP est exige.
4. Un token JWT est genere.
5. L'utilisateur resume est retourne au client.

## 8. Module utilisateurs

L'entite principale est :

```text
com.medisync.user.User
```

Elle contient :

- `id`
- `firstName`
- `lastName`
- `email`
- `socialSecurityNumber`
- `phone`
- `twoFactorEnabled`
- `twoFactorSecret`
- `password`
- `roles`
- `enabled`
- `createdAt`

Les roles sont stockes dans une table separee `user_roles` grace a `@ElementCollection`.

La classe `UserSummary` sert a retourner seulement les informations utiles au client, sans exposer le mot de passe.

## 9. Module medecins

Le profil medecin est represente par :

```text
com.medisync.doctor.DoctorProfile
```

Il contient :

- Un lien vers l'utilisateur medecin.
- La specialite.
- La localisation.
- Les langues parlees.
- Le prix de consultation.

Le controleur :

```text
com.medisync.doctor.DoctorController
```

expose `GET /api/doctors`, qui permet au mobile et au web d'afficher ou filtrer les medecins.

## 10. Module rendez-vous

L'entite `Appointment` represente un rendez-vous.

Champs principaux :

- `patient`
- `doctor`
- `startsAt`
- `durationMinutes`
- `reason`
- `bookedForName`
- `relation`
- `status`

Le status est gere par `AppointmentStatus`.

Le controleur `AppointmentController` expose :

- `POST /api/appointments` : creation par patient ou secretaire.
- `POST /api/appointments/secretary` : creation par secretaire.
- `GET /api/appointments/me` : rendez-vous du patient.
- `GET /api/appointments/doctor/me` : rendez-vous du medecin.
- `GET /api/appointments/secretary` : vue secretaire.
- `GET /api/appointments/availability` : disponibilites.
- `PATCH /api/appointments/{id}/status` : changement de statut.
- `PATCH /api/appointments/{id}/cancel` : annulation par patient.
- `PATCH /api/appointments/{id}` : modification.

La logique metier se trouve dans `AppointmentService`. C'est lui qui verifie les droits, cree les rendez-vous, calcule les disponibilites et applique les changements de statut.

## 11. Module dossier medical

L'entite principale est :

```text
com.medisync.medical.MedicalRecord
```

Elle contient :

- Le patient.
- Le medecin.
- Le rapport medical.
- La prescription.
- La date de creation.

Le controleur `MedicalRecordController` expose :

- `GET /api/medical-records/me` : dossiers du patient connecte.
- `GET /api/medical-records/doctor/patients` : patients visibles par le medecin.
- `GET /api/medical-records/doctor/patients/{patientId}` : dossiers d'un patient pour le medecin.
- `POST /api/medical-records` : creation d'un dossier par medecin.
- `GET /api/medical-records/{id}/pdf` : generation et telechargement PDF.

Le PDF est genere par `PdfGeneratorService`, avec la librairie OpenPDF.

## 12. Module documents medicaux

Ce module permet au patient de televerser, consulter, telecharger et supprimer ses documents.

### 12.1 Entite

L'entite `MedicalDocument` contient :

- `id`
- `patient`
- `originalName`
- `storedName`
- `contentType`
- `fileSize`
- `documentType`
- `description`
- `uploadedAt`

`originalName` est le nom visible pour l'utilisateur.

`storedName` est le nom physique sur le disque. Il est genere avec un UUID pour eviter les collisions.

### 12.2 Controleur

Le controleur est :

```text
com.medisync.document.DocumentController
```

Il expose :

- `POST /api/documents` : upload multipart.
- `GET /api/documents/me` : liste des documents du patient.
- `GET /api/documents/{id}/download` : telechargement.
- `DELETE /api/documents/{id}` : suppression.

Toutes ces routes sont reservees au role `PATIENT`.

### 12.3 Service de stockage

La logique est dans :

```text
com.medisync.document.DocumentStorageService
```

Le service :

1. Verifie que le fichier n'est pas vide.
2. Verifie que la taille ne depasse pas 20 Mo.
3. Verifie l'extension autorisee : PDF, JPG, JPEG, PNG, DCM.
4. Determine le type de document.
5. Genere un nom de fichier unique.
6. Copie le fichier dans `uploads/documents`.
7. Enregistre les metadonnees en base.

Pour le telechargement et la suppression, le service verifie que le document appartient bien au patient connecte. Les methodes de lecture et suppression sont transactionnelles afin que la relation lazy `patient` soit correctement disponible pendant la verification.

### 12.4 Correction recente

Deux problemes avaient ete corriges :

- L'upload mobile envoyait le fichier sans passer correctement par l'intercepteur Axios et le token JWT.
- Le telechargement et la suppression renvoyaient `403` car la verification du proprietaire du document etait fragile hors transaction.

Les corrections appliquees :

- Cote mobile, `uploadDocument` utilise maintenant `FormData` avec Axios.
- Cote backend, `downloadFile` et `deleteDocument` sont executes dans une transaction.
- Le controleur ne fait plus une double verification inutile avant de deleguer au service.

## 13. Module facturation

Le module `billing` contient `BillingController`.

Il expose :

- `POST /api/billing/send-invoice-email`
- `POST /api/billing/send-care-sheet-email`

Ces endpoints sont reserves au role `SECRETARY`.

Le controleur recoit les donnees de facturation, puis utilise `EmailService` pour envoyer les documents ou informations par email.

Cote Angular, une partie de la facturation est aussi geree localement avec `BillingService`, qui stocke certaines factures dans le `localStorage`.

## 14. Module administration

Le controleur `AdminController` expose :

- `GET /api/admin/dashboard`
- `GET /api/admin/users`
- `POST /api/admin/users`
- `PATCH /api/admin/users/{id}`
- `DELETE /api/admin/users/{id}`

Ce module permet a l'administrateur de :

- Consulter les statistiques globales.
- Lister les utilisateurs.
- Ajouter un utilisateur.
- Modifier un utilisateur.
- Supprimer un utilisateur.

Toutes les routes `/api/admin/**` sont protegees par le role `ADMIN`.

## 15. Module audit

Le module `audit` journalise certaines actions importantes comme :

- Inscription utilisateur.
- Connexion utilisateur.
- Actions administratives.

Le controleur `AuditController` expose :

- `GET /api/admin/audit`

Cette route est reservee a l'administrateur.

## 16. Gestion des erreurs

La classe :

```text
com.medisync.common.ApiExceptionHandler
```

centralise certaines erreurs.

Elle gere notamment :

- `IllegalArgumentException` avec une reponse HTTP 400.
- `MethodArgumentNotValidException` avec une reponse HTTP 422.
- `DataIntegrityViolationException` avec une reponse HTTP 400.

Cette approche evite de repeter le meme code de gestion d'erreur dans chaque controleur.

## 17. Application mobile Expo React Native

### 17.1 Point d'entree

Le point d'entree mobile est :

```text
MediSyncMobile/App.js
```

Il initialise :

- Les permissions de notification.
- Le contexte d'authentification.
- La navigation principale.
- La barre de statut.

### 17.2 Contexte d'authentification

Le fichier :

```text
MediSyncMobile/src/context/AuthContext.js
```

gere :

- L'utilisateur connecte.
- Le token JWT.
- Le chargement initial depuis le stockage local.
- La connexion.
- La deconnexion.
- L'etat `isAuthenticated`.

Quand l'application demarre, elle lit le token et l'utilisateur sauvegardes. Si les deux existent, l'utilisateur reste connecte.

### 17.3 Navigation

La navigation est separee en plusieurs fichiers :

- `RootNavigator.js`
- `AuthStack.js`
- `MainTabs.js`
- `AppointmentsStack.js`
- `MedicalStack.js`

`RootNavigator` decide quoi afficher :

- Si l'utilisateur est connecte : `MainTabs`.
- Sinon : `AuthStack`.

`MainTabs` affiche les onglets :

- Accueil.
- RDV.
- Dossier.
- Documents.
- Profil.

### 17.4 Services API

Le fichier :

```text
MediSyncMobile/src/services/api.js
```

cree une instance Axios avec :

```js
baseURL: Config.API_URL
```

Un intercepteur ajoute automatiquement le token JWT :

```js
config.headers.Authorization = `Bearer ${token}`;
```

Ainsi, les services n'ont pas besoin de repeter l'ajout du header `Authorization`.

### 17.5 Ecrans principaux

L'application mobile contient plusieurs ecrans :

- `LoginScreen` : connexion, mot de passe, biometrie.
- `RegisterScreen` : inscription patient.
- `DashboardScreen` : accueil et resume.
- `AppointmentsScreen` : liste et annulation des rendez-vous.
- `BookAppointmentScreen` : prise de rendez-vous.
- `MedicalRecordsScreen` : dossiers medicaux et ordonnances.
- `TreatmentsScreen` : rappels de traitement.
- `DocumentsScreen` : gestion des documents.
- `FeedbackScreen` : avis et signalements.
- `ProfileScreen` : profil, securite, notifications, aide et deconnexion.

### 17.6 Flux des documents sur mobile

Dans `DocumentsScreen` :

1. L'ecran charge les documents avec `getMyDocuments`.
2. Le patient choisit un fichier avec `expo-document-picker`.
3. Le fichier est refuse s'il depasse 20 Mo.
4. `uploadDocument` envoie le fichier en multipart.
5. La liste est rechargee apres succes.
6. Le bouton telecharger appelle `downloadDocument`.
7. Le bouton supprimer demande confirmation puis appelle `deleteDocument`.

Dans `DocumentCard`, les boutons de telechargement et suppression sont separes pour garder l'interface claire.

## 18. Frontend web Angular

### 18.1 Structure

Le frontend web est dans :

```text
medisync-web/medisync-main-main/medisync-frontend
```

Les parties importantes :

- `core/services` : services HTTP et logique partagee.
- `core/guards` : protection des routes.
- `core/interceptors` : ajout automatique du token JWT.
- `features` : pages fonctionnelles par role.
- `layouts` : layout principal.
- `shared` : composants reutilisables.

### 18.2 Routes

Les routes sont dans :

```text
src/app/app.routes.ts
```

Le routage est organise par role :

- `/auth/login`
- `/auth/register`
- `/patient/...`
- `/doctor/...`
- `/secretary/...`
- `/admin/...`

Chaque espace charge ses composants avec `loadComponent`, ce qui favorise le lazy loading.

### 18.3 Guards

Les guards sont dans :

```text
src/app/core/guards/auth.guard.ts
```

Ils contiennent :

- `authGuard` : bloque l'acces si l'utilisateur n'est pas connecte.
- `guestGuard` : empeche un utilisateur connecte de revenir sur login/register.
- `roleGuard` : verifie que l'utilisateur a le bon role.

### 18.4 Intercepteur JWT

L'intercepteur :

```text
src/app/core/interceptors/jwt.interceptor.ts
```

ajoute automatiquement :

```text
Authorization: Bearer <token>
```

a chaque requete HTTP si un token est disponible.

### 18.5 Services web

Les services Angular font le lien entre les composants et l'API.

Principaux services :

- `auth.service.ts` : login, register, Google login, stockage token.
- `appointment.service.ts` : rendez-vous patient, medecin, secretaire.
- `doctor.service.ts` : recherche medecins.
- `medical-record.service.ts` : dossiers medicaux et PDF.
- `document.service.ts` : upload, liste, telechargement, suppression.
- `admin.service.ts` : utilisateurs, dashboard, audit, 2FA.
- `billing-email.service.ts` : envoi de factures et feuilles de soins.
- `billing.service.ts` : facturation locale cote client.

## 19. Base de donnees

La base de donnees utilisee est MySQL.

Les entites principales sont :

- `app_users`
- `user_roles`
- `doctor_profiles`
- `appointments`
- `medical_records`
- `medical_documents`
- `audit_logs`

Relations importantes :

- Un utilisateur peut avoir plusieurs roles.
- Un `DoctorProfile` est lie a un utilisateur medecin.
- Un rendez-vous relie un patient et un medecin.
- Un dossier medical relie un patient et un medecin.
- Un document medical appartient a un patient.
- Les logs d'audit gardent une trace des actions importantes.

## 20. Flux de connexion

```mermaid
sequenceDiagram
    participant Client as Mobile ou Web
    participant API as API Spring Boot
    participant DB as MySQL

    Client->>API: POST /api/auth/login
    API->>DB: Recherche utilisateur
    API->>API: Verification mot de passe BCrypt
    API->>API: Verification 2FA si activee
    API->>API: Generation JWT
    API-->>Client: Token + utilisateur
    Client->>Client: Stockage token
```

Apres connexion, le token est envoye dans chaque requete protegee.

## 21. Flux de televersement d'un document

```mermaid
sequenceDiagram
    participant Mobile as Application mobile
    participant API as DocumentController
    participant Service as DocumentStorageService
    participant DB as MySQL
    participant Disk as uploads/documents

    Mobile->>Mobile: Selection fichier
    Mobile->>API: POST /api/documents multipart + JWT
    API->>Service: upload(file, description, email)
    Service->>Service: Validation taille et extension
    Service->>Disk: Copie physique du fichier
    Service->>DB: Enregistrement metadonnees
    API-->>Mobile: MedicalDocumentDto
```

## 22. Flux de telechargement d'un document

```mermaid
sequenceDiagram
    participant Client as Mobile ou Web
    participant API as DocumentController
    participant Service as DocumentStorageService
    participant Disk as uploads/documents

    Client->>API: GET /api/documents/{id}/download + JWT
    API->>Service: downloadFile(id, email)
    Service->>Service: Verification proprietaire
    Service->>Disk: Lecture fichier
    API-->>Client: Fichier binaire
```

## 23. Points forts du projet

- Architecture separee entre mobile, web et backend.
- API REST centralisee.
- Authentification JWT.
- Gestion des roles.
- Protection des routes backend et frontend.
- Upload et telechargement de documents medicaux.
- Generation de PDF pour les dossiers medicaux.
- Notifications mobiles.
- Audit des actions importantes.
- Donnees de demarrage pour faciliter les tests.

## 24. Points a surveiller

Quelques points peuvent etre ameliores plus tard :

- Deplacer les secrets (`jwt.secret`, mot de passe MySQL) dans des variables d'environnement.
- Ajouter plus de tests automatises backend.
- Ajouter une gestion d'erreur plus complete pour `IllegalStateException` et les erreurs de fichiers.
- Prevoir un stockage cloud ou objet pour les documents en production.
- Uniformiser certains textes encodes avec accents dans les fichiers existants.
- Ajouter une strategie de migration de base de donnees avec Flyway ou Liquibase.

## 25. Conclusion

MediSync est un projet complet de gestion medicale. Il repose sur une architecture moderne : un backend Spring Boot securise, une application web Angular orientee roles, et une application mobile Expo React Native centree sur l'experience patient.

Le backend joue le role central : il applique la securite, valide les donnees, gere les regles metier et communique avec MySQL. Les clients mobile et web restent plus simples : ils affichent les donnees, collectent les actions utilisateur et appellent l'API.

Cette separation rend le projet plus maintenable, plus securise et plus facile a faire evoluer.
