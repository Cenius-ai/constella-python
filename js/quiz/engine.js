/**
 * Quiz engine — pure logic, no DOM. Question order and answer order are
 * shuffled per run from the fixed seeded bank, and grading is done here rather
 * than in the view so the rules can be unit tested.
 */

/** Fisher-Yates on a copy. `rng` is injectable so runs are reproducible in tests. */
export function shuffle(list, rng = Math.random) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function accuracy(score, total) {
  return total > 0 ? Math.round((score / total) * 100) : 0;
}

function isUsable(question) {
  if (!question || typeof question !== "object") return false;
  if (typeof question.prompt !== "string" || !question.prompt) return false;
  if (!Array.isArray(question.choices) || question.choices.length !== 4) return false;
  return question.choices.filter((choice) => choice && choice.correct === true).length === 1;
}

/**
 * @param {Array} bank      validated quiz records from data.json
 * @param {{size?: number, rng?: () => number}} options
 */
export function createRun(bank, { size = 10, rng = Math.random } = {}) {
  const usable = bank.filter(isUsable);
  const picked = shuffle(usable, rng).slice(0, Math.min(size, usable.length));
  const questions = picked.map((question) => ({
    ...question,
    choices: shuffle(question.choices, rng),
  }));
  const answers = questions.map(() => null);
  let index = 0;

  const run = {
    questions,
    answers,
    get size() {
      return questions.length;
    },
    get index() {
      return index;
    },
    get finished() {
      return index >= questions.length;
    },
    current() {
      return questions[index] || null;
    },
    isAnswered(position = index) {
      return Boolean(answers[position]);
    },
    /** Grade one choice. Returns null when that question is already answered. */
    answer(choiceIndex) {
      const question = questions[index];
      if (!question || answers[index]) return null;
      const choice = question.choices[choiceIndex];
      if (!choice) return null;
      const correctChoice = question.choices.find((item) => item.correct === true);
      const result = {
        correct: choice.correct === true,
        chosenLabel: choice.label,
        correctLabel: correctChoice ? correctChoice.label : "",
        correctConstellationId: question.correctConstellationId,
        explanation: question.explanation,
      };
      answers[index] = { choiceIndex, correct: result.correct };
      return result;
    },
    advance() {
      if (index >= questions.length) return false;
      index += 1;
      return true;
    },
    score() {
      return answers.filter((answer) => answer && answer.correct).length;
    },
    answeredCount() {
      return answers.filter(Boolean).length;
    },
    missed() {
      return questions.filter((_, position) => answers[position] && !answers[position].correct);
    },
    /** The record saved to device storage when the run finishes. */
    summarise({ startedAt, finishedAt }) {
      return {
        startedAt: new Date(startedAt).toISOString(),
        finishedAt: new Date(finishedAt).toISOString(),
        score: run.score(),
        total: run.size,
        durationMs: Math.max(0, finishedAt - startedAt),
        missedQuestionIds: run.missed().map((question) => question.id),
      };
    },
  };

  return run;
}
