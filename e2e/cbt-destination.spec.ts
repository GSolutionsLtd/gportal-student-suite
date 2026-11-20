import { test, expect } from "@playwright/test";
import { attemptPercentage, bestDestinationAttempts, scoreMaximum } from "../src/lib/cbtSync";

test("BOTT, CA1 and CA2 each scale 80 percent to 8 out of 10", () => {
  for (const field of ["test1", "test2", "other"]) {
    expect(80 * scoreMaximum(field) / 100).toBe(8);
  }
});

test("Exams scales 80 percent to 56 out of 70", () => {
  expect(80 * scoreMaximum("exam") / 100).toBe(56);
});

test("attempt percentage uses the attempt's own total marks", () => {
  expect(attemptPercentage({ score: 16, total_marks: 20 })).toBe(80);
  expect(() => attemptPercentage({ score: 16, total_marks: 0 })).toThrow();
});

test("multiple exams for one destination cannot overwrite the best percentage", () => {
  const exams = [
    { id: "e1", class_arm_id: "arm1", subject_id: "subject1", exam_type: "test1" },
    { id: "e2", class_arm_id: "arm1", subject_id: "subject1", exam_type: "test1" },
    { id: "e3", class_arm_id: "arm1", subject_id: "subject1", exam_type: "test2" },
  ];
  const attempts = [
    { id: "a1", student_id: "s1", exam_id: "e1", score: 16, total_marks: 20 },
    { id: "a2", student_id: "s1", exam_id: "e2", score: 70, total_marks: 100 },
    { id: "a3", student_id: "s1", exam_id: "e3", score: 9, total_marks: 10 },
  ];
  expect(bestDestinationAttempts(attempts, exams).map(a => a.id)).toEqual(["a1", "a3"]);
  expect(bestDestinationAttempts([...attempts].reverse(), exams).map(a => a.id).sort()).toEqual(["a1", "a3"]);
});