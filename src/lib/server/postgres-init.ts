import { readFileSync } from "fs";
import { join } from "path";

type Queryable = {
  query: (sql: string) => Promise<unknown>;
};

export const schemaSql = readFileSync(join(process.cwd(), "db", "schema.sql"), "utf8");

export class PostgresSchemaInitializer {
  private initPromise: Promise<void> | null = null;

  constructor(
    private readonly queryable: Queryable,
    private readonly sql: string = schemaSql
  ) {}

  async ensureInitialized() {
    if (!this.initPromise) {
      this.initPromise = this.queryable.query(this.sql).then(() => undefined);
    }

    await this.initPromise;
  }
}
