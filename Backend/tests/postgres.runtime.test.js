const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const backendRoot = path.join(__dirname, '..');

test('PostgreSQL is the only supported backend database runtime', async (t) => {
  const packageJson = JSON.parse(
    fs.readFileSync(path.join(backendRoot, 'package.json'), 'utf8')
  );
  const dependencies = {
    ...packageJson.dependencies,
    ...packageJson.devDependencies,
  };

  await t.test('uses PostgreSQL dependencies and has no MongoDB driver or ODM', () => {
    assert.ok(dependencies.pg, 'PostgreSQL driver must be installed');
    assert.ok(dependencies['drizzle-orm'], 'Drizzle ORM must be installed');
    for (const dependency of Object.keys(dependencies)) {
      assert.doesNotMatch(
        dependency,
        /^(mongoose|mongodb)$/,
        `Unexpected MongoDB runtime dependency: ${dependency}`
      );
    }
  });

  await t.test('domain models do not retain Mongoose or MongoDB runtime references', () => {
    const modelsDir = path.join(backendRoot, 'models');
    const modelFiles = fs.readdirSync(modelsDir).filter((file) => file.endsWith('.js'));
    assert.ok(modelFiles.length > 0, 'Expected domain model files to be present');

    for (const file of modelFiles) {
      const source = fs.readFileSync(path.join(modelsDir, file), 'utf8');
      assert.doesNotMatch(
        source,
        /\bmongoose\b|mongodb(?:\+srv)?:\/\//i,
        `Legacy MongoDB reference found in Backend/models/${file}`
      );
    }
  });

  await t.test('accounts and OTPs share normalized PostgreSQL identity tables', () => {
    const adapterSource = fs.readFileSync(path.join(backendRoot, 'db', 'pgModel.js'), 'utf8');
    const migrationSource = fs.readFileSync(
      path.join(backendRoot, 'drizzle', '0006_canonical_users_identity.sql'),
      'utf8'
    );
    const migrationRunner = fs.readFileSync(
      path.join(backendRoot, 'scripts', 'migratePostgres.js'),
      'utf8'
    );

    assert.match(adapterSource, /modelName === 'User1'[\s\S]*?SELECT \* FROM users/);
    assert.match(adapterSource, /INSERT INTO users/);
    assert.match(adapterSource, /modelName === 'Otp'[\s\S]*?SELECT \* FROM otp_verifications/);
    assert.match(adapterSource, /UPDATE otp_verifications SET attempts = attempts \+ 1/);
    assert.match(migrationSource, /CREATE UNIQUE INDEX IF NOT EXISTS users_email_normalized_unique_idx/);
    assert.match(migrationSource, /CREATE UNIQUE INDEX IF NOT EXISTS otp_verifications_email_purpose_unique_idx/);
    assert.match(migrationRunner, /0006_canonical_users_identity\.sql/);
  });

  await t.test('runtime configuration and server lifecycle are PostgreSQL-only', () => {
    const envSource = fs.readFileSync(path.join(backendRoot, 'config', 'env.js'), 'utf8');
    const poolSource = fs.readFileSync(path.join(backendRoot, 'db', 'pool.js'), 'utf8');
    const serverSource = fs.readFileSync(path.join(backendRoot, 'server.js'), 'utf8');

    assert.match(envSource, /DATABASE_URL/);
    assert.doesNotMatch(envSource, /MONGO(?:DB)?_URI|MONGODB_URL/i);
    assert.match(poolSource, /require\(['"]pg['"]\)/);
    assert.match(poolSource, /process\.env\.DATABASE_URL/);
    assert.doesNotMatch(serverSource, /MongoDB|mongoose/i);
  });
});
