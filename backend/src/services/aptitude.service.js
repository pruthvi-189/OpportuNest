export function evaluateAnswers(questions, submittedAnswers) {
  const answerMap = new Map(submittedAnswers.map(({ questionId, selectedAnswer }) => [String(questionId), Number(selectedAnswer)]));
  let correctAnswers = 0;
  let score = 0;
  const answers = questions.map((question) => {
    const selectedAnswer = answerMap.get(String(question._id));
    const isCorrect = selectedAnswer === question.correctAnswer;
    if (isCorrect) {
      correctAnswers += 1;
      score += question.marks || 1;
    }
    return { questionId: question._id, selectedAnswer: Number.isInteger(selectedAnswer) ? selectedAnswer : -1, isCorrect };
  });
  const totalMarks = questions.reduce((sum, question) => sum + (question.marks || 1), 0);
  return {
    answers,
    totalQuestions: questions.length,
    correctAnswers,
    incorrectAnswers: questions.length - correctAnswers,
    score,
    percentage: totalMarks ? Math.round((score / totalMarks) * 100) : 0
  };
}
