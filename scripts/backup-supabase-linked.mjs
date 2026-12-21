/** Back up selected schemas through a single DB connection or the linked CLI. */

import { mkdirSync } from "node:fs";
import path from "node:path";
import { databaseEnv, runDatabaseTool } from "./postgres-tools.mjs";

function formatUtcTimestampForFilename(date) {
	const pad = (value) => String(value).padStart(2, "0");
	return [
		date.getUTCFullYear(),
		pad(date.getUTCMonth() + 1),
		pad(date.getUTCDate()),
		"_",
		pad(date.getUTCHours()),
		pad(date.getUTCMinutes()),
		pad(date.getUTCSeconds()),
		"Z",
	].join("");
}

function parseSchemas(argv) {
	const explicitSchemas = [];
	for (let index = 0; index < argv.length; index += 1) {
		const arg = argv[index];
		if (arg === "--schema") {
			const next = argv[index + 1];
			if (!next) {
				throw new Error("Missing value after --schema");
			}
			explicitSchemas.push(next);
			index += 1;
			continue;
		}

		if (arg.startsWith("--schema=")) {
			explicitSchemas.push(arg.slice("--schema=".length));
		}
	}

	if (explicitSchemas.length > 0) {
		return explicitSchemas;
	}

	const envSchemas = process.env.RHIZOME_DB_BACKUP_SCHEMAS;
	if (envSchemas) {
		return envSchemas
			.split(",")
			.map((schema) => schema.trim())
			.filter(Boolean);
	}

	return ["public", "cubefsrs", "auth"];
}

function main() {
	const repoRoot = process.cwd();
	const backupsDir = path.join(repoRoot, "backups");
	mkdirSync(backupsDir, { recursive: true });

	const schemas = parseSchemas(process.argv.slice(2));
	if (schemas.length === 0) {
		throw new Error("No schemas selected for backup");
	}

	const stamp = formatUtcTimestampForFilename(new Date());
	const schemaLabel = schemas.join("-");
	const base = path.join(backupsDir, `backup_${schemaLabel}_${stamp}`);
	const schemaFile = `${base}_schema.sql`;
	const dataFile = `${base}_data.sql`;
	const schemaArg = schemas.join(",");

	const dbUrl = process.env.DATABASE_URL;
	const env = dbUrl
		? databaseEnv(dbUrl)
		: Object.fromEntries(
				[
					"PATH",
					"HOME",
					"SUPABASE_ACCESS_TOKEN",
					"SUPABASE_DB_PASSWORD",
					"DOCKER_HOST",
				]
					.filter((key) => process.env[key])
					.map((key) => [key, process.env[key]]),
			);
	const run = (command, args) => runDatabaseTool(command, args, env);

	console.log(`\n[backup] Schemas: ${schemaArg}`);
	console.log(`[backup] Writing schema to: ${schemaFile}`);
	console.log(`[backup] Writing data to: ${dataFile}`);

	if (dbUrl) {
		// Run pg_dump directly on the runner (bypasses Supabase CLI's Docker container,
		// which cannot route IPv6 traffic through its bridge network on GitHub Actions).
		const schemaPgArgs = schemas.flatMap((s) => ["-n", s]);
		run("pg_dump", [
			"--schema-only",
			...schemaPgArgs,
			"-f",
			schemaFile,
			"--no-password",
		]);
		run("pg_dump", [
			"--data-only",
			...schemaPgArgs,
			"-f",
			dataFile,
			"--no-password",
		]);
	} else {
		run("supabase", [
			"db",
			"dump",
			"--linked",
			"--schema",
			schemaArg,
			"-f",
			schemaFile,
		]);
		run("supabase", [
			"db",
			"dump",
			"--linked",
			"--data-only",
			"--use-copy",
			"--schema",
			schemaArg,
			"-f",
			dataFile,
		]);
	}

	console.log("\n[backup] Done.");
}

try {
	main();
} catch (error) {
	console.error(error.message);
	process.exitCode = 1;
}
