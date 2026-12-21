/** Exercise backup and local auth wrappers with synthetic credentials and isolated fake clients. */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
	mkdtempSync,
	readFileSync,
	rmSync,
	symlinkSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { test } from "node:test";

function fixture(t, tool, exit) {
	const cwd = mkdtempSync(join(tmpdir(), "rhizome-credentials-"));
	t.after(() => rmSync(cwd, { recursive: true, force: true }));
	symlinkSync(process.execPath, join(cwd, "node"));
	writeFileSync(
		join(cwd, tool),
		`#!${process.execPath}
    const fs=require("node:fs");
    const args=process.argv.slice(2);
    const env=process.env;
    const seed=args.includes("\\\\getenv test_password RHIZOME_SEED_PASSWORD");
    if(env.PGPASSWORD!=="synthetic-db@pw" || env.PGPORT!=="54322" ||
       env.PGSSLMODE!=="require" || env.DB_URL || env.DATABASE_URL ||
       env.UNRELATED || env.ALICE_TEST_PASSWORD || env.TEST_USER_PASSWORD ||
       env.RHIZOME_SEED_PASSWORD!==(seed ? "synthetic-user" : undefined) ||
       JSON.stringify(args).includes("synthetic")) process.exit(88);
    console.error(env.PGPASSWORD,env.RHIZOME_SEED_PASSWORD);
    fs.appendFileSync("calls",seed?"seed\\n":"db\\n");
    process.exit(${exit});
  `,
		{ mode: 0o755 },
	);
	return function run(cmd, script) {
		const url =
			"postgresql://user:synthetic-db%40pw@localhost:54322/postgres?sslmode=require";
		const result = spawnSync(cmd, [resolve(script)], {
			cwd,
			encoding: "utf8",
			env: {
				PATH: `${cwd}:/usr/bin:/bin`,
				DB_URL: url,
				DATABASE_URL: url,
				ALICE_TEST_PASSWORD: "synthetic-user",
				UNRELATED: "synthetic-other",
			},
		});
		assert.ifError(result.error);
		assert.doesNotMatch(
			result.stdout + result.stderr,
			/synthetic|postgresql:\/\//,
		);
		return { ...result, calls: readFileSync(join(cwd, "calls"), "utf8") };
	};
}

test("seed passes the fixture password to psql only by name", (t) => {
	const res = fixture(
		t,
		"psql",
		0,
	)("/bin/bash", "scripts/seed-shared-auth-users-local.sh");
	assert.equal(res.status, 0);
	assert.equal(res.calls, "seed\n");
});
test("reset supplies the password only to the reseed step", (t) => {
	const res = fixture(
		t,
		"psql",
		0,
	)("/bin/bash", "scripts/reset-shared-auth-users-local.sh");
	assert.equal(res.status, 0);
	assert.equal(res.calls, "db\nseed\n");
});
test("backup scopes both dumps", (t) => {
	const res = fixture(
		t,
		"pg_dump",
		0,
	)(process.execPath, "scripts/backup-supabase-linked.mjs");
	assert.equal(res.status, 0);
	assert.equal(res.calls, "db\ndb\n");
});
test("failed dump reports only the client and status", (t) => {
	const res = fixture(
		t,
		"pg_dump",
		7,
	)(process.execPath, "scripts/backup-supabase-linked.mjs");
	assert.equal(res.status, 1);
	assert.match(res.stderr, /pg_dump failed \(exit 7\)/);
	assert.equal(res.calls, "db\n");
});

test("missing seed password stops reset before deleting users", (t) => {
	const cwd = mkdtempSync(join(tmpdir(), "rhizome-reset-check-"));
	t.after(() => rmSync(cwd, { recursive: true, force: true }));
	writeFileSync(join(cwd, "node"), "#!/bin/sh\nexit 88\n", { mode: 0o755 });
	const result = spawnSync(
		"/bin/bash",
		[resolve("scripts/reset-shared-auth-users-local.sh")],
		{ cwd, env: { PATH: `${cwd}:/usr/bin:/bin` }, encoding: "utf8" },
	);
	assert.equal(result.status, 1);
	assert.match(result.stderr, /Missing ALICE_TEST_PASSWORD/);
	assert.doesNotMatch(result.stdout, /Deleting/);
});

for (const output of ["1", "synthetic-invalid-count"]) {
	test(`migration history forwards only numeric counts (${output === "1" ? "valid" : "invalid"})`, (t) => {
		const cwd = mkdtempSync(join(tmpdir(), "rhizome-count-"));
		t.after(() => rmSync(cwd, { recursive: true, force: true }));
		writeFileSync(
			join(cwd, "psql"),
			`#!${process.execPath}
  if(process.env.PGPASSWORD!=="synthetic-db" || process.env.ALICE_TEST_PASSWORD || process.argv.join(" ").includes("synthetic"))process.exit(88);
  console.error(process.env.PGPASSWORD);
  console.log(${JSON.stringify(output)});`,
			{ mode: 0o755 },
		);
		const result = spawnSync(
			process.execPath,
			[
				resolve("scripts/postgres-tools.mjs"),
				"count",
				"-qAt",
				"-c",
				"SELECT COUNT(*)",
			],
			{
				cwd,
				env: {
					PATH: cwd,
					DB_URL: "postgresql://user:synthetic-db@localhost/db",
					ALICE_TEST_PASSWORD: "synthetic-user",
				},
				encoding: "utf8",
			},
		);
		assert.doesNotMatch(result.stderr + result.stdout, /synthetic/);
		assert.equal(result.status, output === "1" ? 0 : 1);
		assert.equal(result.stdout, output === "1" ? "1\n" : "");
	});
}
