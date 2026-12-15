import { JLPT_EXAM_N5 } from "./jlptExamN5";
import { JLPT_EXAM_N4 } from "./jlptExamN4";
import { JLPT_EXAM_N3 } from "./jlptExamN3";
import type { JlptExamPaper, JlptLevel } from "./jlptExamTypes";

export * from "./jlptExamTypes";

export const JLPT_EXAMS: JlptExamPaper[] = [JLPT_EXAM_N5, JLPT_EXAM_N4, JLPT_EXAM_N3];

export function getJlptExam(level: JlptLevel): JlptExamPaper {
  return JLPT_EXAMS.find((e) => e.id === level) ?? JLPT_EXAM_N5;
}
