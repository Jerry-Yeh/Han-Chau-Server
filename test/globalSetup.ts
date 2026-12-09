import { execSync } from 'node:child_process';

// Runs once before the whole suite: bring the test database up to the real migrations.
export default function setup() {
  execSync('npx prisma migrate deploy', { stdio: 'inherit' });
}
