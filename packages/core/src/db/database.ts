import Database from "better-sqlite3";
import { SCHEMA_SQL } from "./schema.js";
import path from "node:path";
import os from "node:os";

const DEFAULT_DB_DIR = path.join(os.homedir(), ".relay-hub");
const DEFAULT_DB_NAME = "relay-hub.db";

export class RelayDatabase {
  private db: Database.Database;

  constructor(db: Database.Database) {
    this.db = db;
  }

  static create(dbPath?: string): RelayDatabase {
    const resolved =
      dbPath ?? path.join(DEFAULT_DB_DIR, DEFAULT_DB_NAME);

    const dir = path.dirname(resolved);
    import("node:fs").then((fs) => {
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    });

    const db = new Database(resolved);
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");
    db.exec(SCHEMA_SQL);
    return new RelayDatabase(db);
  }

  close(): void {
    this.db.close();
  }

  get raw(): Database.Database {
    return this.db;
  }
}
