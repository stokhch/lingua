import { manageStorage } from './postgres-storage.js';

const url = process.env.DATABASE_URL_UNPOOLED?.trim() || process.env.DATABASE_URL?.trim();
try {
  if (!url) throw new Error('Задайте DATABASE_URL_UNPOOLED для целевой базы PostgreSQL.');
  console.log(JSON.stringify(await manageStorage(url, process.argv[2])));
} catch (error) {
  // Avoid printing database error details that can contain values from rows.
  console.error(error.code ? `Ошибка PostgreSQL (${error.code}).` : error.message);
  process.exitCode = 1;
}
