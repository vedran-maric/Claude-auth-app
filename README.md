# AuthApp — registracija i prijava korisnika

Jednostavna web aplikacija napravljena u Node.js-u (Express + EJS) s SQLite bazom
podataka. Sadrži registraciju, prijavu, korisnički profil i administratorsku
stranicu za upravljanje korisnicima.

## Značajke

- **Registracija** — validacija korisničkog imena, emaila i lozinke (min. 8
  znakova, slovo + broj), provjera duplikata.
- **Prijava** — provjera lozinke preko `bcrypt` hash-a, sesijski kolačić
  (`express-session`), generička poruka o grešci (ne otkriva postoji li
  korisničko ime).
- **Profil** — pregled i izmjena emaila/imena, promjena lozinke (zahtijeva
  unos trenutne lozinke).
- **Administracija** (samo za `role = admin`) — popis svih korisnika, promjena
  uloge (`user` ↔ `admin`), brisanje korisnika. Sustav ne dopušta brisanje ili
  degradiranje zadnjeg administratora.
- Sve lozinke se hashiraju s `bcryptjs` (12 rundi soljenja), nikad se ne
  spremaju u čistom tekstu.
- Server-side validacija na svim formama preko `express-validator`, uz
  parametrizirane SQL upite (zaštita od SQL injekcije).

## Struktura projekta

```
auth-app/
├── server.js                 # Glavna ulazna točka aplikacije
├── config/database.js        # Konekcija na SQLite + shema baze
├── models/User.js             # Upiti nad tablicom users
├── middleware/
│   ├── auth.js                # requireAuth, requireAdmin, redirectIfAuth
│   └── flash.js                # Flash poruke preko sesije
├── routes/
│   ├── auth.js                 # /register, /login, /logout
│   ├── profile.js              # /profile (GET/POST), /profile/password
│   └── admin.js                 # /admin, promjena uloge, brisanje
├── views/                      # EJS predlošci (login, register, profil, admin, error)
├── public/css/style.css        # Stilovi
└── scripts/seed-admin.js       # CLI skripta za kreiranje prvog admina
```

## Pokretanje

Preduvjet: instaliran [Node.js](https://nodejs.org) verzije 18 ili novije.

```bash
# 1. Instalirajte ovisnosti
npm install

# 2. Kopirajte .env.example u .env i po potrebi prilagodite
cp .env.example .env

# 3. Pokrenite server
npm start
```

Aplikacija će biti dostupna na `http://localhost:3000`. SQLite baza
(`database/app.db`) se automatski kreira pri prvom pokretanju — nije
potrebna nikakva ručna inicijalizacija.

### Kreiranje administratorskog računa

Prvi korisnik koji se registrira preko `/register` dobiva ulogu `user`. Da
biste dobili administratorski račun, pokrenite:

```bash
npm run seed:admin
```

Skripta će interaktivno tražiti korisničko ime, email i lozinku, te kreirati
račun s ulogom `admin`. Nakon toga se možete prijaviti preko `/login` i s tog
računa promicati druge korisnike u administratore preko `/admin`.

## Sigurnosne napomene

Ovo je edukativni/demo projekt s osnovnom, ali ispravnom autentifikacijom.
Za produkcijsku upotrebu razmislite o dodatnim mjerama:

- Postavite jaku, nasumičnu vrijednost za `SESSION_SECRET` u `.env`.
- Poslužujte aplikaciju preko HTTPS-a (`cookie.secure` je već uključen kada je
  `NODE_ENV=production`).
- Dodajte CSRF zaštitu na sve forme (npr. paket `csrf-csrf`).
- Dodajte ograničenje broja pokušaja prijave (rate limiting), npr. paket
  `express-rate-limit`, kako biste otežali brute-force napade.
- Dodajte sigurnosna HTTP zaglavlja, npr. paket `helmet`.
- Za produkciju koristite trajno spremište sesija (npr. `connect-sqlite3`)
  umjesto zadanog memorijskog spremišta.

## Tehnologije

Express 4, EJS, better-sqlite3, bcryptjs, express-session, express-validator.
