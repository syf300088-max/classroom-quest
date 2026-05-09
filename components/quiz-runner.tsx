"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, XCircle } from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type { Json, QuestionType } from "@/lib/database.types";
import { FIXED_OPTIONS } from "@/lib/question-options";

type Question = {
  id: string;
  type: QuestionType;
  prompt: string;
  image_url: string | null;
  options: Json;
  correct_answer: string;
  explanation: string;
};

type Level = {
  id: string;
  title: string;
  course_id: string;
  courses: { id: string; title: string } | { id: string; title: string }[] | null;
  questions: Question[];
} | null;

type SavedAnswer = {
  questionId: string;
  attempts: string[];
  correctAnswer: string;
  isCorrect: boolean;
};

type ExistingAttempt = {
  id: string;
  score: number;
  total_questions: number;
  correct_count: number;
  answers: Json;
  created_at: string;
} | null;

type RankInfo = {
  level_id: string;
  student_id: string;
  score: number;
  rank_position: number;
  total_students: number;
} | null;

function normalizeOptions(options: Json): string[] {
  const stored = Array.isArray(options) ? options.filter((item): item is string => typeof item === "string") : [];
  return stored.length ? stored : [...FIXED_OPTIONS];
}

function normalizeAnswer(value: string) {
  return value.trim().toLowerCase();
}

function parseAnswerList(value: string) {
  return value
    .split(/[,，\n|]/)
    .map(normalizeAnswer)
    .filter(Boolean)
    .sort();
}

function answersMatch(question: Question, selected: string[]) {
  if (question.type === "multiple_choice") {
    const actual = selected.map(normalizeAnswer).sort();
    const expected = parseAnswerList(question.correct_answer);
    return actual.length === expected.length && actual.every((item, index) => item === expected[index]);
  }

  return normalizeAnswer(selected[0] ?? "") === normalizeAnswer(question.correct_answer);
}

function normalizeSavedAnswers(answers: Json): SavedAnswer[] {
  return Array.isArray(answers)
    ? answers.filter((item): item is SavedAnswer => {
        if (!item || typeof item !== "object" || Array.isArray(item)) return false;
        return "questionId" in item && "attempts" in item && "correctAnswer" in item;
      })
    : [];
}

function SummaryPanel({ level, attempt, answers, rankInfo }: { level: NonNullable<Level>; attempt: ExistingAttempt; answers: SavedAnswer[]; rankInfo?: RankInfo }) {
  const questions = level.questions ?? [];
  const correctFirstTry = answers.filter((answer) => answer.attempts.length === 1).length;
  const wrongFirstTry = answers.filter((answer) => answer.attempts.length > 1);

  return (
    <div className="mt-8 rounded-lg border border-moss/20 bg-white p-6 shadow-soft">
      <CheckCircle2 className="h-8 w-8 text-moss" />
      <h2 className="mt-3 text-2xl font-bold">已完成通关</h2>
      <p className="mt-2 text-sm leading-6 text-ink/70">每个关卡只能通关一次，下面是你的本次结果和反馈。</p>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-md bg-moss/10 p-4">
          <p className="text-sm text-ink/60">本关正确率</p>
          <p className="mt-1 text-2xl font-bold">{Number(attempt?.score ?? 0).toFixed(0)}%</p>
        </div>
        <div className="rounded-md bg-ink/5 p-4">
          <p className="text-sm text-ink/60">第一次答对</p>
          <p className="mt-1 text-2xl font-bold">{attempt?.correct_count ?? correctFirstTry}</p>
        </div>
        <div className="rounded-md bg-ink/5 p-4">
          <p className="text-sm text-ink/60">题目总数</p>
          <p className="mt-1 text-2xl font-bold">{attempt?.total_questions ?? questions.length}</p>
        </div>
      </div>

      <div className="mt-3 rounded-md bg-gold/15 p-4">
        <p className="text-sm text-ink/60">本关排名</p>
        {rankInfo ? (
          <p className="mt-1 text-lg font-bold">
            第 {rankInfo.rank_position} 名 / 共 {rankInfo.total_students} 人
          </p>
        ) : (
          <p className="mt-1 text-sm text-ink/65">暂无排名数据。</p>
        )}
      </div>

      <div className="mt-6 grid gap-4">
        {answers.map((answer, index) => {
          const question = questions.find((item) => item.id === answer.questionId);
          const firstCorrect = answer.attempts.length === 1;
          return (
            <article key={answer.questionId} className={`rounded-md border p-4 ${firstCorrect ? "border-moss/20 bg-moss/5" : "border-coral/20 bg-coral/5"}`}>
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-semibold">题目 {index + 1}</h3>
                <span className={`rounded px-2 py-1 text-xs font-semibold ${firstCorrect ? "bg-moss/15 text-moss" : "bg-coral/15 text-coral"}`}>
                  {firstCorrect ? "第一次答对" : "第一次答错"}
                </span>
              </div>
              <p className="mt-2 text-sm leading-6 text-ink/75">{question?.prompt}</p>
              <p className="mt-2 text-sm text-ink/65">第一次选择：{answer.attempts[0] ?? "-"}</p>
              <p className="mt-1 text-sm font-semibold text-moss">正确答案：{answer.correctAnswer}</p>
              {!firstCorrect ? <p className="mt-1 text-sm text-ink/65">尝试次数：{answer.attempts.length}</p> : null}
              <p className="mt-2 text-sm leading-6 text-ink/65">解析：{question?.explanation || "暂无解析"}</p>
            </article>
          );
        })}
      </div>

      {wrongFirstTry.length ? (
        <p className="mt-5 rounded-md bg-gold/15 px-4 py-3 text-sm leading-6 text-ink/75">
          本次有 {wrongFirstTry.length} 道题第一次没有选对。建议重点回看这些题的解析，再整理到错题本里。
        </p>
      ) : (
        <p className="mt-5 rounded-md bg-moss/10 px-4 py-3 text-sm leading-6 text-ink/75">非常稳，本关所有题都一次答对。</p>
      )}
    </div>
  );
}

export function QuizRunner({
  level,
  studentId,
  existingAttempt,
  initialRankInfo
}: {
  level: Level;
  studentId: string;
  existingAttempt?: ExistingAttempt;
  initialRankInfo?: RankInfo;
}) {
  const supabase = createBrowserSupabaseClient();
  const questions = useMemo(() => level?.questions ?? [], [level]);
  const course = Array.isArray(level?.courses) ? level?.courses[0] : level?.courses;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [history, setHistory] = useState<SavedAnswer[]>([]);
  const [wrongOpen, setWrongOpen] = useState(false);
  const [correctOpen, setCorrectOpen] = useState(false);
  const [pendingHistory, setPendingHistory] = useState<SavedAnswer[] | null>(null);
  const [finished, setFinished] = useState(false);
  const [completedAnswers, setCompletedAnswers] = useState<SavedAnswer[]>([]);
  const [rankInfo, setRankInfo] = useState<RankInfo>(initialRankInfo ?? null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const currentQuestion = questions[currentIndex];
  const options = currentQuestion ? normalizeOptions(currentQuestion.options) : [];
  const progress = questions.length ? Math.round((currentIndex / questions.length) * 100) : 0;
  const existingAnswers = normalizeSavedAnswers(existingAttempt?.answers ?? null);
  const encouragements = ["答对了，继续保持。", "很好，这一题拿下了。", "判断很稳，进入下一题。", "漂亮，继续通关。"];

  async function saveCompletion(nextHistory: SavedAnswer[]) {
    if (!level) return;
    const correctCount = nextHistory.filter((answer) => answer.attempts.length === 1).length;
    const score = questions.length ? Math.round((correctCount / questions.length) * 100) : 0;
    setSaving(true);
    const { error } = await supabase.from("attempts").insert({
      student_id: studentId,
      level_id: level.id,
      score,
      total_questions: questions.length,
      correct_count: correctCount,
      answers: nextHistory
    });
    setSaving(false);

    if (error) {
      setMessage(error.code === "23505" ? "你已经完成过这个关卡，不能重复通关。" : error.message);
      return;
    }

    const { data: rankRows } = await supabase.rpc("get_level_rank", { p_level_id: level.id });
    setRankInfo(Array.isArray(rankRows) ? (rankRows[0] as RankInfo) ?? null : null);
    setCompletedAnswers(nextHistory);
    setFinished(true);
  }

  async function submitCurrent() {
    setMessage("");
    if (!currentQuestion) return;
    if (selected.length === 0) {
      setMessage("请先选择答案。");
      return;
    }

    const isCorrect = answersMatch(currentQuestion, selected);

    if (!isCorrect) {
      setHistory((items) => {
        const previous = items.find((item) => item.questionId === currentQuestion.id);
        const attempts = [...(previous?.attempts ?? []), selected.join("，")];
        const nextItem = {
          questionId: currentQuestion.id,
          attempts,
          correctAnswer: currentQuestion.correct_answer,
          isCorrect: false
        };
        return previous ? items.map((item) => (item.questionId === currentQuestion.id ? nextItem : item)) : [...items, nextItem];
      });
      setWrongOpen(true);
      return;
    }

    const nextHistory = (() => {
      const previous = history.find((item) => item.questionId === currentQuestion.id);
      const attempts = [...(previous?.attempts ?? []), selected.join("，")];
      const nextItem = {
        questionId: currentQuestion.id,
        attempts,
        correctAnswer: currentQuestion.correct_answer,
        isCorrect: true
      };
      return previous ? history.map((item) => (item.questionId === currentQuestion.id ? nextItem : item)) : [...history, nextItem];
    })();

    setHistory(nextHistory);
    setSelected([]);
    setPendingHistory(nextHistory);
    setCorrectOpen(true);
  }

  async function continueAfterCorrect() {
    if (!pendingHistory) return;
    setCorrectOpen(false);
    if (currentIndex + 1 >= questions.length) {
      await saveCompletion(pendingHistory);
      setPendingHistory(null);
      return;
    }
    setPendingHistory(null);
    setCurrentIndex((index) => index + 1);
  }

  function toggleMulti(option: string) {
    setSelected((items) => (items.includes(option) ? items.filter((item) => item !== option) : [...items, option]));
  }

  if (!level) {
    return <div className="rounded-lg border border-ink/10 bg-white p-8 text-center">没有找到这个关卡。</div>;
  }

  if (existingAttempt) {
    return (
      <div>
        <Link className="text-sm font-semibold text-coral" href={`/student/courses/${level.course_id}`}>
          返回关卡
        </Link>
        <p className="mt-4 text-sm font-semibold text-moss">{course?.title}</p>
        <h1 className="mt-1 text-3xl font-bold">{level.title}</h1>
        <SummaryPanel level={level} attempt={existingAttempt} answers={existingAnswers} rankInfo={rankInfo} />
      </div>
    );
  }

  return (
    <div>
      <Link className="text-sm font-semibold text-coral" href={`/student/courses/${level.course_id}`}>
        返回关卡
      </Link>
      <p className="mt-4 text-sm font-semibold text-moss">{course?.title}</p>
      <h1 className="mt-1 text-3xl font-bold">{level.title}</h1>

      {!questions.length ? (
        <div className="mt-8 rounded-lg border border-dashed border-ink/20 bg-white p-8 text-center text-ink/60">这个关卡还没有题目。</div>
      ) : null}

      {currentQuestion && !finished ? (
        <section className="mt-8 rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
          <div className="mb-5">
            <div className="flex items-center justify-between text-sm text-ink/65">
              <span>
                第 {currentIndex + 1} 题 / 共 {questions.length} 题
              </span>
              <span>{progress}%</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-ink/10">
              <div className="h-full rounded-full bg-coral transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <div className="flex items-start justify-between gap-3">
            <h2 className="text-xl font-semibold">{currentQuestion.prompt}</h2>
            {currentQuestion.type === "multiple_choice" ? (
              <span className="rounded-md bg-gold/15 px-2 py-1 text-xs font-semibold text-ink/70">多选</span>
            ) : null}
          </div>

          {currentQuestion.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="mt-5 max-h-80 w-full rounded-md object-contain" src={currentQuestion.image_url} alt="题目图片" />
          ) : null}

          <div className="mt-5 grid gap-2">
            {options.map((option) => {
              const checked = selected.includes(option);

              return (
                <button
                  key={option}
                  type="button"
                  className={`focus-ring min-h-14 rounded-md border px-4 py-3 text-left text-lg font-bold ${
                    checked ? "border-coral bg-coral/10" : "border-ink/10"
                  }`}
                  onClick={() => {
                    if (currentQuestion.type === "multiple_choice") {
                      toggleMulti(option);
                    } else {
                      setSelected([option]);
                    }
                  }}
                >
                  {option}
                </button>
              );
            })}
          </div>

          {message ? <p className="mt-4 rounded-md bg-gold/15 px-3 py-2 text-sm text-ink/75">{message}</p> : null}

          <button className="focus-ring mt-6 w-full rounded-md bg-coral px-5 py-3 font-semibold text-white disabled:opacity-60 sm:w-auto" disabled={saving} onClick={submitCurrent}>
            {saving ? "保存中..." : "确认答案"}
          </button>
        </section>
      ) : null}

      {finished ? (
        <div className="mt-8 rounded-lg border border-moss/20 bg-moss/10 p-6">
          <CheckCircle2 className="h-8 w-8 text-moss" />
          <h2 className="mt-3 text-2xl font-bold">通关成功</h2>
          <p className="mt-2 text-sm leading-6 text-ink/70">完成记录已保存。正确率按每道题第一次选择统计。</p>
          <SummaryPanel
            level={level}
            attempt={{
              id: "current",
              score: questions.length ? Math.round((completedAnswers.filter((answer) => answer.attempts.length === 1).length / questions.length) * 100) : 0,
              total_questions: questions.length,
              correct_count: completedAnswers.filter((answer) => answer.attempts.length === 1).length,
              answers: completedAnswers,
              created_at: new Date().toISOString()
            }}
            answers={completedAnswers}
            rankInfo={rankInfo}
          />
          <Link className="mt-5 inline-flex rounded-md bg-coral px-4 py-2 font-semibold text-white" href={`/student/courses/${level.course_id}`}>
            返回关卡列表
          </Link>
        </div>
      ) : null}

      {wrongOpen && currentQuestion ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/35 px-4">
          <div className="w-full max-w-lg rounded-lg bg-white p-6 shadow-soft">
            <div className="flex items-center gap-2 text-coral">
              <XCircle className="h-6 w-6" />
              <h2 className="text-xl font-bold">还差一点</h2>
            </div>
            <p className="mt-4 text-sm font-semibold">解析</p>
            <p className="mt-2 leading-7 text-ink/75">{currentQuestion.explanation || "暂无解析，再观察题干和选项试一次。"}</p>
            <button
              className="focus-ring mt-6 w-full rounded-md bg-coral px-4 py-3 font-semibold text-white"
              onClick={() => {
                setWrongOpen(false);
                setSelected([]);
              }}
            >
              我再试一次
            </button>
          </div>
        </div>
      ) : null}

      {correctOpen && currentQuestion ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/35 px-4">
          <div className="w-full max-w-lg rounded-lg bg-white p-6 shadow-soft">
            <div className="flex items-center gap-2 text-moss">
              <CheckCircle2 className="h-6 w-6" />
              <h2 className="text-xl font-bold">回答正确</h2>
            </div>
            <p className="mt-4 leading-7 text-ink/75">{encouragements[currentIndex % encouragements.length]}</p>
            <button className="focus-ring mt-6 w-full rounded-md bg-coral px-4 py-3 font-semibold text-white" onClick={continueAfterCorrect}>
              {currentIndex + 1 >= questions.length ? "查看通关结果" : "进入下一题"}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
