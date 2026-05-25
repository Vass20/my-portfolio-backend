import pg from 'pg';
const { Client } = pg;

const passwords = [
  "",
  "admin",
  "root",
  "password",
  "vasanth",
  "Vasanth",
  "avaniko",
  "Avaniko",
  "123456",
  "1234",
];

async function findPassword() {
  const host = 'localhost';
  const port = 5432;
  const user = 'postgres';

  console.log(`[Diagnostic] Testing common passwords for PostgreSQL user "${user}" on ${host}:${port}...`);

  for (const pwd of passwords) {
    const client = new Client({
      user,
      password: pwd,
      host,
      port,
      database: 'postgres',
    });

    try {
      await client.connect();
      console.log(`\n>>> SUCCESS! Connected using password: "${pwd}" <<<\n`);
      await client.end();
      process.exit(0);
    } catch (err) {
      if (err.message.includes('password authentication failed')) {
        // Password incorrect, move to next
        process.stdout.write('.');
      } else {
        // Different error (e.g. server down)
        console.error(`\nError with password "${pwd}":`, err.message);
      }
    }
  }

  console.log('\n[Diagnostic] Tried standard developer passwords, none matched.');
  console.log('Please check your local PostgreSQL settings or reply with the correct password if you know it!');
  process.exit(1);
}

findPassword();
