type QuizOptionRecord = {
  id: string;
  label: string;
  text: string;
  isCorrect: boolean;
};

type QuizQuestionRecord = {
  id: string;
  questionText: string;
  explanation: string | null;
  order: number;
  options: QuizOptionRecord[];
};

type AttemptRecord = {
  id: string;
  score: number;
  totalQ: number;
  submittedAt: Date;
  quiz: {
    id: string;
    title: string;
    description: string | null;
    level: string;
    timeMinutes: number;
    questions: QuizQuestionRecord[];
  };
  attemptAnswers: {
    questionId: string;
    isCorrect: boolean;
    option: QuizOptionRecord | null;
  }[];
};

const optionIndex = (label: string | undefined) =>
  label ? ["A", "B", "C", "D"].indexOf(label) : -1;

export function serializeQuizQuestion(question: QuizQuestionRecord) {
  const options = [...question.options].sort((a, b) => a.label.localeCompare(b.label));
  return {
    id: question.id,
    q: question.questionText,
    options: options.map((option) => option.text),
    explanation: question.explanation ?? "",
    correct: options.findIndex((option) => option.isCorrect),
  };
}

export function serializeQuizAttempt(attempt: AttemptRecord) {
  const questions = [...attempt.quiz.questions].sort((a, b) => a.order - b.order);
  const answerByQuestionId = new Map(
    attempt.attemptAnswers.map((answer) => [answer.questionId, answer]),
  );
  const answers = questions.map((question) => {
    const answer = answerByQuestionId.get(question.id);
    return answer?.option ? optionIndex(answer.option.label) : -1;
  });
  const answeredCount = answers.filter((answer) => answer >= 0).length;
  const incorrect = attempt.attemptAnswers.filter(
    (answer) => answer.option !== null && !answer.isCorrect,
  ).length;

  return {
    id: attempt.id,
    quiz: {
      id: attempt.quiz.id,
      title: attempt.quiz.title,
      description: attempt.quiz.description ?? "",
      level: attempt.quiz.level,
      timeMinutes: attempt.quiz.timeMinutes,
      questionCount: questions.length,
    },
    correct: attempt.score,
    incorrect,
    unanswered: questions.length - answeredCount,
    answers: Object.fromEntries(
      answers.flatMap((answer, index) => answer >= 0 ? [[index, answer]] : []),
    ),
    questions_data: questions.map(serializeQuizQuestion),
    date: attempt.submittedAt,
  };
}
