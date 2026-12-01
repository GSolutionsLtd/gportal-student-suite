import { test, expect } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";

const sessionFile = process.env.E2E_SESSION_FILE;
const schoolId = process.env.E2E_ACADEMIC_SCHOOL_ID;
test.skip(!sessionFile || !schoolId, "Requires an isolated academic regression school and a minted admin session");
test.describe.configure({ mode: "serial" });

function client() {
  const env = readFileSync(".env", "utf8");
  const value = (name: string) => env.match(new RegExp(`^${name}=["']?([^"'\\n]+)`, "m"))?.[1] ?? "";
  const minted = JSON.parse(readFileSync(sessionFile ?? "", "utf8"));
  return createClient(value("VITE_SUPABASE_URL"), value("VITE_SUPABASE_PUBLISHABLE_KEY"), {
    global: { headers: { Authorization: `Bearer ${minted.session.access_token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

const id = (n: number) => `a1000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

test("concurrent session selections leave exactly one current session per school", async () => {
  const db = client();
  const { data: sessions, error } = await db.from("academic_sessions").select("*").eq("school_id", schoolId ?? "");
  expect(error).toBeNull();
  expect(sessions).toHaveLength(2);
  const saved = await Promise.all((sessions ?? []).map(s => db.rpc("save_academic_period", { _kind: "session", _id: s.id, _data: { ...s, is_current: true } })));
  for (const result of saved) expect(result.error).toBeNull();
  const current = await db.from("academic_sessions").select("id").eq("school_id", schoolId ?? "").eq("is_current", true);
  expect(current.error).toBeNull();
  expect(current.data).toHaveLength(1);
});

test("concurrent term selections leave one current term in the current session", async () => {
  const db = client();
  const { data: terms } = await db.from("terms").select("*").eq("school_id", schoolId ?? "");
  expect(terms).toHaveLength(2);
  const saved = await Promise.all((terms ?? []).map(t => db.rpc("save_academic_period", { _kind: "term", _id: t.id, _data: { ...t, is_current: true } })));
  for (const result of saved) expect(result.error).toBeNull();
  const current = await db.from("terms").select("session_id").eq("school_id", schoolId ?? "").eq("is_current", true);
  const sessions = await db.from("academic_sessions").select("id").eq("school_id", schoolId ?? "").eq("is_current", true);
  expect(current.data).toHaveLength(1);
  expect(sessions.data).toEqual([{ id: current.data?.[0]?.session_id }]);
});

test("archiving preserves all previous periods and student records", async () => {
  const db = client();
  const sessions = await db.from("academic_sessions").select("id").eq("school_id", schoolId ?? "");
  const terms = await db.from("terms").select("id").eq("school_id", schoolId ?? "");
  const students = await db.from("students").select("id").eq("school_id", schoolId ?? "");
  expect(sessions.data).toHaveLength(2);
  expect(terms.data).toHaveLength(2);
  expect(students.data).toEqual([{ id: id(9) }]);
});

test("failed period save leaves current selections intact", async () => {
  const db = client();
  const before = await db.from("academic_sessions").select("id,is_current").eq("school_id", schoolId ?? "").order("id");
  const failed = await db.rpc("save_academic_period", { _kind: "session", _id: id(2), _data: { name: "Invalid", start_date: "2026-09-01", end_date: "2026-08-01", is_current: true } });
  expect(failed.error).not.toBeNull();
  const after = await db.from("academic_sessions").select("id,is_current").eq("school_id", schoolId ?? "").order("id");
  expect(after.data).toEqual(before.data);
});

test("all four CBT types update the same teacher score table with exact values", async () => {
  const db = client();
  for (let n = 20; n <= 23; n++) {
    const saved = await db.rpc("sync_cbt_attempt", { _attempt_id: id(n) });
    expect(saved.error).toBeNull();
    expect(saved.data).toBe(n === 23 ? 56 : 8);
  }
  const result = await db.from("results").select("id,school_id,class_arm_id").eq("student_id", id(9)).eq("term_id", id(4)).single();
  expect(result.error).toBeNull();
  expect(result.data?.school_id).toBe(schoolId);
  expect(result.data?.class_arm_id).toBe(id(7));
  const scores = await db.from("result_components").select("test1_score,test2_score,other_assessment_score,exam_score,total_score,school_id").eq("result_id", result.data?.id ?? "").single();
  expect(scores.error).toBeNull();
  expect(scores.data).toEqual({ test1_score: 8, test2_score: 8, other_assessment_score: 8, exam_score: 56, total_score: 80, school_id: schoolId });
  const again = await db.rpc("sync_cbt_attempt", { _attempt_id: id(20) });
  expect(again.error).toBeNull();
  const components = await db.from("result_components").select("id").eq("result_id", result.data?.id ?? "");
  expect(components.data).toHaveLength(1);
});

test("cross-school score destinations are rejected", async () => {
  const db = client();
  const wrong = await db.rpc("sync_cbt_score", { _student_id: id(9), _term_id: "4e4f06d6-83da-4139-9808-d6c805267b69", _class_arm_id: id(7), _subject_id: id(8), _field: "test1", _percentage: 80 });
  expect(wrong.error?.message).toContain("student school");
  const otherStudents = await db.from("students").select("id").neq("school_id", schoolId ?? "");
  expect(otherStudents.error).toBeNull();
  expect(otherStudents.data).toEqual([]);
});