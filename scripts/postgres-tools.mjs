/** Run local psql and backup tools with one database and no inherited secrets. */
import { spawnSync } from "node:child_process";

// Scope libpq settings to one child. Never silently drop TLS or routing options.
export function databaseEnv(connection) {
	try {
		const url = new URL(connection);
		if (!/^postgres(?:ql)?:\/\//i.test(connection) || url.hash) {
			throw new Error("Invalid connection");
		}
		const env = {
			PATH: process.env.PATH,
			PGHOST: decodeURIComponent(url.hostname.replace(/^\[|\]$/g, "")),
			PGPORT: url.port || "5432",
			PGUSER: decodeURIComponent(url.username),
			PGDATABASE: decodeURIComponent(url.pathname.slice(1)),
			PGPASSWORD: decodeURIComponent(url.password),
		};
		const options = new Map([
			["sslmode", "PGSSLMODE"],
			["sslrootcert", "PGSSLROOTCERT"],
			["sslcert", "PGSSLCERT"],
			["sslkey", "PGSSLKEY"],
			["channel_binding", "PGCHANNELBINDING"],
			["connect_timeout", "PGCONNECT_TIMEOUT"],
			["application_name", "PGAPPNAME"],
			["options", "PGOPTIONS"],
			["password", "PGPASSWORD"],
		]);
		// Never let a query parameter redirect an explicit host or user.
		if (!env.PGHOST) options.set("host", "PGHOST");
		if (!env.PGUSER) options.set("user", "PGUSER");
		// libpq treats + as a literal character, unlike HTML form encoding.
		const params = new URLSearchParams(url.search.replaceAll("+", "%2B"));
		for (const [key, value] of params) {
			const name = options.get(key);
			if (!name) throw new Error("Unsupported option");
			env[name] = value;
		}
		if (!env.PGHOST || Object.values(env).some((v) => v?.includes("\0"))) {
			throw new Error("Invalid connection");
		}
		return env;
	} catch {
		throw new Error("Invalid PostgreSQL URL or unsupported connection option");
	}
}

export function runDatabaseTool(command, args, env, readCount = false) {
	const result = spawnSync(command, args, {
		env,
		stdio: ["inherit", readCount ? "pipe" : "ignore", "ignore"],
		encoding: "utf8",
	});
	if (result.status !== 0) {
		throw new Error(
			`${command} failed (exit ${result.status ?? result.error?.code ?? result.signal})`,
		);
	}
	if (readCount) {
		const count = result.stdout.trim();
		if (!/^\d+$/.test(count)) throw new Error("Expected a migration count");
		console.log(count);
	}
}

if (import.meta.main) {
	try {
		const [mode, ...args] = process.argv.slice(2);
		const env = databaseEnv(process.env.DB_URL);
		if (mode === "seed") {
			const password =
				process.env.ALICE_TEST_PASSWORD || process.env.TEST_USER_PASSWORD;
			if (!password) throw new Error("Missing shared test password");
			env.RHIZOME_SEED_PASSWORD = password;
			args.unshift("-c", "\\getenv test_password RHIZOME_SEED_PASSWORD");
		}
		runDatabaseTool(
			"psql",
			["--no-psqlrc", "--no-password", ...args],
			env,
			mode === "count",
		);
	} catch (error) {
		console.error(error.message);
		process.exitCode = 1;
	}
}
