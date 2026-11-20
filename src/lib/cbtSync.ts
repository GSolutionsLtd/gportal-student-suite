export const scoreMaximum = (field: string) => field === "exam" ? 70 : 10;

export function attemptPercentage(attempt: { score: number | null; total_marks: number | null }) {
  if (attempt.score == null || attempt.total_marks == null || attempt.total_marks <= 0) {
    throw new Error("Invalid CBT score or total marks");
  }
  return attempt.score * 100 / attempt.total_marks;
}

export function bestDestinationAttempts<T extends { id: string; student_id: string; exam_id: string; score: number | null; total_marks: number | null }>(
  attempts: T[],
  exams: { id: string; class_arm_id: string; subject_id: string; exam_type: string }[],
) {
  const examMap = new Map(exams.map(exam => [exam.id, exam]));
  const best = new Map<string, T>();
  for (const attempt of attempts) {
    const exam = examMap.get(attempt.exam_id);
    if (!exam) continue;
    const key = [attempt.student_id, exam.class_arm_id, exam.subject_id, exam.exam_type].join(":");
    const existing = best.get(key);
    if (!existing || attemptPercentage(attempt) > attemptPercentage(existing) ||
        (attemptPercentage(attempt) === attemptPercentage(existing) && attempt.id < existing.id)) {
      best.set(key, attempt);
    }
  }
  return [...best.values()];
}