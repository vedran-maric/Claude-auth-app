require('dotenv').config();
const readline = require('readline');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

function ask(question) {
  return new Promise((resolve) => rl.question(question, resolve));
}

(async () => {
  console.log('--- Kreiranje administratorskog računa ---');

  const username = (await ask('Korisničko ime: ')).trim();
  const email = (await ask('Email: ')).trim();
  const password = (await ask('Lozinka (min. 8 znakova): ')).trim();

  if (!username || !email || password.length < 8) {
    console.error('\nNeispravan unos. Korisničko ime, email i lozinka (min. 8 znakova) su obavezni.');
    rl.close();
    process.exit(1);
  }

  if (User.findByUsername(username) || User.findByEmail(email)) {
    console.error('\nKorisničko ime ili email već postoje u bazi.');
    rl.close();
    process.exit(1);
  }

  const passwordHash = bcrypt.hashSync(password, 12);
  const id = User.create({ username, email, passwordHash, fullName: 'Administrator' });
  User.updateRole(id, 'admin');

  console.log(`\nAdministratorski račun "${username}" je uspješno kreiran. Sada se možete prijaviti.`);
  rl.close();
})();
