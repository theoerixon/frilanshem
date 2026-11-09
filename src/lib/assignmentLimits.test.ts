import { test } from "node:test";
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

async function fixture(plan: string, count: number, status = "active") {
  const db = new PGlite();
  await db.exec(`
    CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
    CREATE TABLE freelancer_profiles(id uuid primary key);
    CREATE TABLE freelancer_subscriptions(freelancer_id uuid, plan text, status text, current_period_end timestamptz);
    CREATE TABLE monthly_assignment_usage(freelancer_id uuid, month_year text, accepted_count integer, updated_at timestamptz, UNIQUE(freelancer_id,month_year));
    CREATE TABLE assignments(id integer primary key, status text, assigned_freelancer_id uuid);
    CREATE FUNCTION has_incomplete_assignment(uuid) RETURNS boolean LANGUAGE sql AS $$ SELECT EXISTS(SELECT 1 FROM assignments WHERE assigned_freelancer_id=$1 AND status='accepted') $$;
    CREATE FUNCTION increment_assignment_usage(uuid) RETURNS void LANGUAGE sql AS $$ SELECT $$;
    CREATE FUNCTION can_accept_assignment(uuid) RETURNS boolean LANGUAGE sql AS $$ SELECT false $$;
  `);
  await db.exec(readFileSync("drizzle/migrations/0005_atomic_assignment_acceptance_limits.sql", "utf8"));
  const id = "00000000-0000-0000-0000-000000000001";
  await db.query("INSERT INTO freelancer_profiles VALUES ($1)", [id]);
  await db.query("INSERT INTO freelancer_subscriptions VALUES ($1,$2,$3,now()+interval '30 days')", [id,plan,status]);
  await db.query("INSERT INTO monthly_assignment_usage VALUES ($1,to_char(now(),'YYYY-MM'),$2,now())", [id,count]);
  await db.exec("INSERT INTO assignments VALUES (1,'pending',null),(2,'pending',null)");
  return { db, id, accept: (n: number) => db.query("UPDATE assignments SET status='accepted',assigned_freelancer_id=$1 WHERE id=$2", [id,n]) };
}

test("Standard permits exactly 3 monthly assignments", async () => {
  const { db, accept } = await fixture("bas",2);
  try {
    await accept(1);
    assert.equal((await db.query<{accepted_count:number}>("SELECT accepted_count FROM monthly_assignment_usage")).rows[0]?.accepted_count,3);
    await db.exec("UPDATE assignments SET status='completed' WHERE id=1");
    await assert.rejects(accept(2), /Monthly assignment limit/);
  } finally { await db.close(); }
});
test("Pro permits exactly 5 monthly assignments", async () => {
  const { db, accept } = await fixture("pro",4);
  try {
    await accept(1);
    assert.equal((await db.query<{accepted_count:number}>("SELECT accepted_count FROM monthly_assignment_usage")).rows[0]?.accepted_count,5);
    await db.exec("UPDATE assignments SET status='completed' WHERE id=1");
    await assert.rejects(accept(2), /Monthly assignment limit/);
  } finally { await db.close(); }
});
test("Premium has no monthly cap", async () => {
  const { db, accept } = await fixture("premium",10000);
  try { await accept(1); assert.equal((await db.query<{accepted_count:number}>("SELECT accepted_count FROM monthly_assignment_usage")).rows[0]?.accepted_count,10001); } finally { await db.close(); }
});
test("Only one incomplete assignment may be held", async () => {
  const { db, accept } = await fixture("premium",0);
  try { await accept(1); await assert.rejects(accept(2), /Complete your current/); } finally { await db.close(); }
});
test("Unpaid and expired subscriptions cannot accept assignments", async () => {
  const { db, accept } = await fixture("premium",0,"incomplete");
  try {
    await assert.rejects(accept(1), /active subscription/);
    await db.exec("UPDATE freelancer_subscriptions SET status='active',current_period_end=now()-interval '1 day'");
    await assert.rejects(accept(1), /active subscription/);
  } finally { await db.close(); }
});