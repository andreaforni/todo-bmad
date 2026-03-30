import { test as base, expect } from "@playwright/test";
import { Pool } from "pg";

const TEST_DB_URL =
  "postgresql://postgres:postgres@localhost:5533/todoapp_test";

export const test = base.extend<{ cleanDb: void }>({
  cleanDb: [
    async ({}, use) => {
      const pool = new Pool({ connectionString: TEST_DB_URL });
      try {
        // Wipe all todos. NEVER delete from "User" — the default user must remain.
        await pool.query('DELETE FROM "Todo"');
        await use();
      } finally {
        await pool.end();
      }
    },
    { auto: true }, // runs automatically before every test
  ],
});

export { expect };
