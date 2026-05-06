import { describe, expect, test } from "vitest";

import { PostgresSchemaInitializer, schemaSql } from "@/lib/server/postgres-init";

describe("PostgresSchemaInitializer", () => {
  test("runs schema SQL only once even if initialization is requested multiple times", async () => {
    const calls: string[] = [];
    const pool = {
      query: async (sql: string) => {
        calls.push(sql);
      }
    };

    const initializer = new PostgresSchemaInitializer(
      pool as { query: (sql: string) => Promise<unknown> },
      schemaSql
    );

    await initializer.ensureInitialized();
    await initializer.ensureInitialized();

    expect(calls).toHaveLength(1);
    expect(calls[0]).toContain("CREATE TABLE IF NOT EXISTS app_users");
    expect(calls[0]).toContain("CREATE TABLE IF NOT EXISTS user_feedback_actions");
  });
});
