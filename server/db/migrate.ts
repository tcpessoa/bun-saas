// this is from https://bun.sh/guides/ecosystem/drizzle
import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import { db } from "./index";

migrate(db, { migrationsFolder: "server/db/migrations" });
