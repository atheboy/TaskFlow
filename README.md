# TaskFlow — Full-Stack Task & Project Manager

TaskFlow er en fullstack nettapp hvor du kan opprette prosjekter, legge til oppgaver, sette prioritet og følge fremdriften — alt lagret i en lokal database.

---

## Hva du trenger å installere først

Før du kan kjøre appen må du ha to programmer installert på PC-en:

### 1. Node.js
- Gå til: https://nodejs.org
- Klikk på den store grønne knappen som sier LTS
- Last ned og installer — klikk Next hele veien
- Restart PC-en etter installasjon

### 2. Git
- Gå til: https://git-scm.com/download/win
- Last ned og installer — klikk Next hele veien

---

## Last ned prosjektet

Åpne PowerShell (søk etter det i Start-menyen) og kjør:

    git clone https://github.com/atheboy/TaskFlow.git
    cd TaskFlow

---

## Installer avhengigheter

Kjør disse kommandoene én etter én:

    cd server
    npm install
    cd ../client
    npm install
    cd ..

---

## Sett opp JWT-hemmeligheten

Serveren krever en hemmelig nøkkel til å signere innloggingstokens. Den leveres ikke i koden.

1. Kopier `server/.env.example` til `server/.env`
2. Generer en tilfeldig nøkkel:

       node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"

3. Lim verdien inn som `JWT_SECRET` i `server/.env`

Uten dette steget starter ikke serveren.

---

## Start appen

Du trenger to PowerShell-vinduer åpne samtidig.

VINDU 1 — Start backend (serveren):

    cd TaskFlow\server
    node index.js

Du skal se:
    TaskFlow server running on port 5000
    Database initialized

VINDU 2 — Start frontend (nettsiden):

    cd TaskFlow\client
    $env:DANGEROUSLY_DISABLE_HOST_CHECK="true"
    npm start

Nettleseren åpner seg automatisk på http://localhost:3000

---

## Bruk appen

1. Registrer en ny konto med navn, e-post og passord
2. Gå til Projects og opprett et prosjekt
3. Gå til Tasks og legg til oppgaver i prosjektet
4. Klikk på sirkelen ved siden av en oppgave for å endre status
5. Når alle oppgaver er fullført, oppdateres prosjektet automatisk til Completed

---

## Stoppe appen

Trykk Ctrl + C i begge PowerShell-vinduer for å stoppe.

---

## Teknisk stack

Frontend:        React 18, CSS Modules
Backend:         Node.js, Express
Database:        SQLite (sql.js)
Autentisering:   JWT + bcrypt

---

## Prosjektstruktur

TaskFlow/
    server/              Backend API
        index.js         Startpunkt for serveren
        db.js            Databaseoppsett
        middleware/      JWT-autentisering
        routes/          API-endepunkter
    client/              Frontend React-app
        src/
            pages/       Sider (Dashboard, Prosjekter, Oppgaver)
            components/  Gjenbrukbare komponenter
            context/     Innloggingstilstand
