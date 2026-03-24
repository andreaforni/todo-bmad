import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    env: {
      DATABASE_URL:
        "postgresql://postgres:postgres@localhost:5533/todoapp_test",
    },
  },
});
