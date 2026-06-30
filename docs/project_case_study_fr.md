# MediSync — Etude de Cas

## Problematique

Les cabinets medicaux s'appuient souvent sur des outils fragmentes — appels telephoniques pour les rendez-vous, dossiers papier et facturation manuelle. Cela cree des inefficacites pour le personnel et une mauvaise experience pour les patients qui manquent de visibilite sur leur historique medical, leurs rendez-vous et leurs prescriptions.

**Le defi :** Construire une plateforme numerique unifiee qui connecte patients, medecins, secretaires et administrateurs a travers un systeme unique — accessible depuis le web et le mobile.

---

## Solution

**MediSync** est une plateforme complete de gestion de cabinet medical construite en monorepo avec trois applications integrees :

| Composant | Technologie | Utilisateurs cibles |
|-----------|------------|-------------------|
| API REST | Spring Boot 3.3.6 (Java 17) | Tous les clients |
| Tableau de bord Web | Angular 21 | Medecins, Secretaires, Admins |
| Application Mobile | React Native (Expo SDK 56) | Patients |

Le backend sert de source de verite unique — gerant l'authentification, l'autorisation, la logique metier et la persistence des donnees. Les deux applications clientes consomment la meme API REST.

---

## Mon role

**Developpeur full-stack (developpeur unique)** — responsable de :
- La conception du schema de base de donnees et de l'API REST
- L'implementation du backend Spring Boot avec securite JWT
- La construction de l'application web Angular avec tableaux de bord par role
- Le developpement de l'application mobile React Native pour les patients
- La redaction de la documentation projet et des guides de deploiement

---

## Decisions techniques

### Pourquoi Spring Boot ?
Spring Boot fournit un framework mature et pret pour la production pour construire des API REST avec un support integre pour la securite (Spring Security), l'acces aux donnees (Spring Data JPA) et la gestion de configuration.

### Pourquoi Angular pour l'application web ?
Le tableau de bord web sert 3 roles avec des tableaux de donnees complexes, des formulaires et des graphiques. Le typage fort d'Angular (TypeScript), l'injection de dependances integree et la bibliotheque de composants mature (Angular Material) en font un choix ideal pour cette interface d'administration.

### Pourquoi React Native (Expo) pour le mobile ?
L'application mobile cible les patients qui ont besoin d'une interface simple et intuitive. React Native avec Expo a permis un developpement rapide avec acces aux API natives (authentification biometrique, notifications push, systeme de fichiers).

### Pourquoi JWT plutot que les sessions ?
Avec trois applications clientes, l'authentification JWT stateless elimine la gestion des sessions cote serveur. Chaque client stocke et transmet le token independamment.

### Pourquoi MySQL ?
MySQL fournit un stockage relationnel fiable avec une forte conformite ACID — critique pour les dossiers medicaux. Les relations structurees entre utilisateurs, rendez-vous, dossiers et documents se mappent naturellement a un schema relationnel.

---

## Defis d'ingenierie

### 1. CORS a travers trois clients
Le backend sert des requetes depuis Angular (localhost:4200), React Native (emulateur a 10.0.2.2:8081) et potentiellement des domaines de production. La mise en oeuvre d'une configuration CORS flexible a necessite des listes d'origines externalisees et une configuration Spring Security soigneuse.

### 2. Pipeline securise d'upload de fichiers
Les documents medicaux necessitent une validation stricte (verification de type, limites de taille, verification de propriete) et un stockage securise (noms de fichiers bases sur UUID pour prevenir le path traversal).

### 3. Calcul de disponibilite des rendez-vous
Le calcul des creneaux disponibles necessite le croisement des rendez-vous existants d'un medecin avec ses horaires de travail, le filtrage des creneaux passes et le retour des options reellement disponibles.

### 4. Routage par role sur client et serveur
L'autorisation est appliquee a deux niveaux : le backend utilise les annotations `@PreAuthorize`, tandis que le frontend utilise les guards Angular et le rendu conditionnel React Navigation.

### 5. UX d'authentification mobile
Supporter trois methodes de connexion (email/mot de passe, Google OAuth, biometrique) sur mobile tout en maintenant la securite a necessite la coordination de plusieurs bibliotheques Expo avec des fallbacks gracieux.

---

## Metriques du projet

| Metrique | Valeur |
|----------|--------|
| Fichiers Java backend | 52 |
| Composants Angular | 45+ |
| Ecrans mobiles | 10 |
| Endpoints API | 23+ |
| Roles utilisateur | 4 (Patient, Medecin, Secretaire, Admin) |
| Tables de base de donnees | 7 |
| Methodes d'authentification | 4 (Mot de passe, Google OAuth, 2FA, Biometrique) |

---

## Competences demonstrees

| Categorie | Competences |
|-----------|------------|
| **Backend** | Java 17, Spring Boot, Spring Security, Spring Data JPA, Conception API REST, JWT, TOTP 2FA, OAuth 2.0, Generation PDF |
| **Frontend** | TypeScript, Angular 21, Angular Material, RxJS, Chart.js, Guards de routes, Intercepteurs HTTP |
| **Mobile** | JavaScript, React Native, Expo, React Navigation, Axios, AsyncStorage, Notifications push, Auth biometrique |
| **Base de donnees** | MySQL, Hibernate ORM, Relations entre entites, Conception de schema |
| **Securite** | Authentification, Autorisation (RBAC), Hachage de mots de passe (BCrypt), CORS, Validation d'upload |
| **DevOps** | Maven, npm, Git, Gestion de variables d'environnement, Configuration CI/CD |

---

## Lecons apprises

1. **La securite doit etre concue des le depart** — Commencer avec Spring Security et JWT des le premier jour a evite un refactoring significatif plus tard.
2. **Une API centralisee simplifie le developpement multi-client** — Une API REST bien documentee a permis de construire les clients web et mobile independamment.
3. **La configuration specifique a l'environnement est essentielle** — Coder en dur les secrets pendant le developpement cree de la dette technique.
4. **La structure par domaine metier est scalable** — Organiser le code backend par domaine (auth, appointment, medical, document) plutot que par couche rend le code navigable a mesure qu'il grandit.
5. **Le mobile et le web necessitent des approches UX differentes** — Les memes donnees peuvent etre presentees tres differemment selon la plateforme.
