/**
 * Star-hopping quiz (#/quiz) and its results view (#/quiz/results).
 *
 * Question and answer order are shuffled per run; grading happens in the
 * engine; the finished run is written to device storage before the results
 * screen renders. Keys 1-4 answer and Enter continues.
 */

import { el, mount, formatDuration, formatRelative } from "../ui/dom.js";
import { icon } from "../ui/icons.js";
import { accuracy, createRun } from "../quiz/engine.js";
import { beginRun, completeRun, getActiveRun, getLastResult } from "../quiz/session.js";
import { isPersistent } from "../store/local.js";
import { listRuns, runStats } from "../store/runs.js";

const QUESTION_COUNT = 10;

let keyHandler = null;

function detachKeys() {
  if (keyHandler) document.removeEventListener("keydown", keyHandler);
  keyHandler = null;
}

/** Called by the router before it swaps views. */
export function disposeQuiz() {
  detachKeys();
}

function storageNotice() {
  if (isPersistent()) return null;
  return el("p", {
    class: "notice",
    text: "Device storage is unavailable in this browser, so you can play a full run but the score will not be saved.",
  });
}

function startNewRun(data) {
  const run = createRun(data.quiz, { size: QUESTION_COUNT });
  beginRun(run);
  return run;
}

/* ------------------------------------------------------------- start panel */

function renderStart(target, data) {
  const stats = runStats();
  const runs = listRuns().slice(0, 3);
  const canPlay = data.quiz.length >= 4;

  const startButton = el("button", {
    type: "button",
    class: "btn btn--accent",
    disabled: !canPlay,
    on: {
      click: () => {
        startNewRun(data);
        renderQuestion(target, data);
      },
    },
  }, [runs.length ? "Start a new run" : "Take the first quiz"]);

  const statsList = el("ul", { class: "stat-grid" }, [
    el("li", { class: "stat" }, [
      el("span", { class: "stat__value", text: String(stats.played) }),
      el("span", { class: "stat__label", text: "Runs played" }),
    ]),
    el("li", { class: "stat" }, [
      el("span", { class: "stat__value", text: stats.played ? `${stats.best}/${QUESTION_COUNT}` : "—" }),
      el("span", { class: "stat__label", text: "Personal best" }),
    ]),
    el("li", { class: "stat" }, [
      el("span", { class: "stat__value", text: stats.played ? `${stats.accuracy}%` : "—" }),
      el("span", { class: "stat__label", text: "Accuracy" }),
    ]),
    el("li", { class: "stat" }, [
      el("span", { class: "stat__value", text: stats.last ? `${stats.last.score}/${stats.last.total}` : "—" }),
      el("span", { class: "stat__label", text: "Last run" }),
    ]),
  ]);

  const recent = el("section", { class: "quiz-recent", "aria-label": "Recent runs" });
  recent.append(el("div", { class: "section-head" }, [
    el("h2", { text: "Recent runs" }),
    el("p", { class: "section-head__note", text: "The last three saved on this device." }),
  ]));
  if (!runs.length) {
    recent.append(el("div", { class: "panel empty" }, [
      el("p", { class: "empty__title", text: "No saved runs yet" }),
      el("p", { text: "Ten questions on which constellation contains which star. Answer, get an explanation, and your score is saved on this device." }),
    ]));
  } else {
    const list = el("ul", { class: "run-list" });
    for (const run of runs) {
      list.append(el("li", { class: "run-list__item" }, [
        el("span", { class: "run-list__score", text: `${run.score}/${run.total}` }),
        el("span", { class: "run-list__when", text: formatRelative(run.finishedAt) }),
        el("span", { class: "run-list__time", text: formatDuration(run.durationMs) }),
      ]));
    }
    recent.append(list);
  }

  const page = el("div", { class: "page" }, [
    el("header", { class: "page__header" }, [
      el("p", { class: "kicker", text: "Star-hopping quiz" }),
      el("h1", { text: "Ten hops across the sky" }),
      el("p", { class: "dek", text: `Which constellation contains the star you are looking at? ${QUESTION_COUNT} questions drawn from a bank of ${data.quiz.length}, shuffled every run.` }),
    ]),
    storageNotice(),
    el("div", { class: "quiz-intro" }, [
      statsList,
      el("div", { class: "quiz-intro__actions" }, [
        startButton,
        el("a", { class: "btn", href: "#/quiz/history" }, ["Saved runs and history"]),
      ]),
      canPlay ? el("p", { class: "field__hint", text: "Keyboard: press 1 to 4 to answer, Enter to continue." }) : null,
      !canPlay ? el("p", { class: "field__hint", text: "Not enough seeded questions to build a run." }) : null,
    ]),
    recent,
  ]);

  mount(target, page);
}

/* ---------------------------------------------------------- question card */

function chooseChoice(target, data, choiceIndex) {
  const session = getActiveRun();
  if (!session) return;
  const run = session.run;
  if (run.isAnswered(run.index)) return;
  if (!run.answer(choiceIndex)) return;
  renderQuestion(target, data);
  const next = document.getElementById("quiz-continue");
  if (next) next.focus();
}

function advance(target, data) {
  const session = getActiveRun();
  if (!session) return;
  const run = session.run;
  if (!run.isAnswered(run.index)) return;
  run.advance();
  if (run.finished) {
    completeRun();
    location.hash = "#/quiz/results";
    return;
  }
  renderQuestion(target, data);
}

function renderQuestion(target, data) {
  const session = getActiveRun();
  if (!session) {
    renderStart(target, data);
    return;
  }
  const run = session.run;
  const question = run.current();
  if (!question) {
    location.hash = "#/quiz/results";
    return;
  }

  const position = run.index;
  const marked = run.answers[position];
  const progress = el("div", { class: "quiz-progress", role: "presentation" }, [
    el("div", {
      class: "quiz-progress__fill",
      style: { width: `${Math.round(((position + (marked ? 1 : 0)) / run.size) * 100)}%` },
    }),
  ]);

  const choices = el("div", { class: "quiz-choices", role: "group", "aria-label": "Answer choices" });
  question.choices.forEach((choice, index) => {
    const state = marked
      ? (choice.correct ? "correct" : (marked.choiceIndex === index ? "wrong" : "neutral"))
      : "idle";
    const button = el("button", {
      type: "button",
      class: "quiz-choice",
      dataset: { state },
      disabled: Boolean(marked),
      on: { click: () => chooseChoice(target, data, index) },
    }, [
      el("span", { class: "quiz-choice__key", text: String(index + 1) }),
      el("span", { class: "quiz-choice__label", text: choice.label }),
      state === "correct" ? icon("check", { size: 18, className: "quiz-choice__mark" }) : null,
      state === "wrong" ? icon("cross", { size: 18, className: "quiz-choice__mark" }) : null,
    ]);
    choices.append(button);
  });

  const correctChoice = question.choices.find((choice) => choice.correct === true);
  const feedback = el("div", {
    class: "quiz-feedback",
    id: "quiz-feedback",
    role: "status",
    "aria-live": "polite",
    tabindex: "-1",
  }, marked ? [
    el("p", { class: "quiz-feedback__verdict" }, [
      icon(marked.correct ? "check" : "cross", { size: 18, className: "quiz-feedback__icon" }),
      marked.correct ? "Correct" : `Not quite — the answer is ${correctChoice ? correctChoice.label : ""}`,
    ]),
    el("p", { class: "quiz-feedback__why", text: question.explanation }),
  ] : []);

  const continueButton = el("button", {
    type: "button",
    class: "btn btn--accent",
    id: "quiz-continue",
    disabled: !marked,
    on: { click: () => advance(target, data) },
  }, [position + 1 === run.size ? "See results" : "Continue"]);

  const page = el("div", { class: "page" }, [
    el("div", { class: "panel quiz-card pop-in", id: "quiz-card" }, [
      el("div", { class: "quiz-card__head" }, [
        el("p", { class: "quiz-card__progress-text", text: `Question ${position + 1} of ${run.size}` }),
        el("p", { class: "quiz-card__score", text: `Score ${run.score()} · answered ${run.answeredCount()} of ${run.size}` }),
      ]),
      progress,
      el("h1", { class: "quiz-card__prompt", text: question.prompt }),
      el("p", { class: "quiz-card__start" }, [
        icon("spark", { size: 16, className: "quiz-card__start-icon" }),
        `Starting object: ${question.startStarName}`,
      ]),
      choices,
      feedback,
      el("div", { class: "quiz-card__actions" }, [
        continueButton,
        el("a", { class: "btn btn--ghost", href: "#/quiz", on: { click: () => disposeQuiz() } }, ["Leave the run"]),
      ]),
    ]),
  ]);

  mount(target, page);
  attachKeys(target, data);
}

function attachKeys(target, data) {
  detachKeys();
  keyHandler = (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (!document.getElementById("quiz-card")) return;
    const run = getActiveRun();
    if (!run) return;
    if (event.key >= "1" && event.key <= "4") {
      event.preventDefault();
      chooseChoice(target, data, Number(event.key) - 1);
      return;
    }
    if (event.key === "Enter") {
      const target_ = event.target;
      if (target_ && target_.closest && target_.closest("button")) return;
      if (run.run.isAnswered(run.run.index)) {
        event.preventDefault();
        advance(target, data);
      }
    }
  };
  document.addEventListener("keydown", keyHandler);
}

export function renderQuiz(target, params, data) {
  disposeQuiz();
  renderQuestion(target, data);
  return { title: "Star-hopping quiz" };
}

/* --------------------------------------------------------------- results */

function resultsEmpty(target) {
  mount(target, el("div", { class: "page" }, [
    el("div", { class: "panel empty" }, [
      el("p", { class: "kicker", text: "Quiz results" }),
      el("h1", { text: "No finished run in this session" }),
      el("p", { text: "Results appear here as soon as you complete a run. Saved scores live in your history." }),
      el("div", { class: "dialog__actions" }, [
        el("a", { class: "btn btn--accent", href: "#/quiz" }, ["Start a quiz"]),
        el("a", { class: "btn", href: "#/quiz/history" }, ["See saved runs"]),
      ]),
    ]),
  ]));
}

export function renderQuizResults(target, params, data) {
  const result = getLastResult() || completeRun();
  if (!result) {
    resultsEmpty(target);
    return { title: "Quiz results" };
  }
  const { record, missed } = result;

  const reviewList = el("ul", { class: "review-list" });
  for (const question of missed) {
    const constellation = data.byId[question.correctConstellationId];
    reviewList.append(el("li", { class: "review-list__item" }, [
      el("p", { class: "review-list__prompt", text: question.prompt }),
      el("p", { class: "review-list__answer" }, [
        icon("cross", { size: 16, className: "review-list__icon" }),
        constellation ? `Answer: ${constellation.name}` : "Answer unavailable",
      ]),
      constellation
        ? el("a", { class: "btn btn--small", href: `#/constellation/${constellation.id}` }, [
          `Open the ${constellation.name} guide`,
        ])
        : null,
    ]));
  }

  const page = el("div", { class: "page" }, [
    el("header", { class: "page__header" }, [
      el("p", { class: "kicker", text: "Quiz results" }),
      el("h1", { text: `${record.score} out of ${record.total}` }),
    ]),
    record.isPersonalBest
      ? el("p", { class: "notice notice--best", id: "personal-best" }, [
        icon("trophy", { size: 18, className: "notice__icon" }),
        "New personal best — the best score saved on this device.",
      ])
      : null,
    el("ul", { class: "stat-grid" }, [
      el("li", { class: "stat" }, [
        el("span", { class: "stat__value", text: `${record.score}/${record.total}` }),
        el("span", { class: "stat__label", text: "Score" }),
      ]),
      el("li", { class: "stat" }, [
        el("span", { class: "stat__value", text: `${accuracy(record.score, record.total)}%` }),
        el("span", { class: "stat__label", text: "Accuracy" }),
      ]),
      el("li", { class: "stat" }, [
        el("span", { class: "stat__value", text: formatDuration(record.durationMs) }),
        el("span", { class: "stat__label", text: "Elapsed" }),
      ]),
      el("li", { class: "stat" }, [
        el("span", { class: "stat__value", text: String(record.total - record.score) }),
        el("span", { class: "stat__label", text: "Missed" }),
      ]),
    ]),
    !result.saved ? storageNotice() : null,
    el("section", { "aria-label": "Review of missed questions" }, [
      el("div", { class: "section-head" }, [
        el("h2", { text: missed.length ? "What to look at again" : "A clean sweep" }),
        el("p", { class: "section-head__note", text: missed.length ? `${missed.length} to review` : "Nothing missed this run." }),
      ]),
      missed.length ? reviewList : el("div", { class: "panel empty" }, [
        el("p", { class: "empty__title", text: "Every answer correct" }),
        el("p", { text: "Try a fresh run: the questions and answer order are reshuffled each time." }),
      ]),
    ]),
    el("div", { class: "dialog__actions" }, [
      el("button", {
        type: "button",
        class: "btn btn--accent",
        on: {
          click: () => {
            startNewRun(data);
            location.hash = "#/quiz";
          },
        },
      }, ["Replay with new questions"]),
      el("a", { class: "btn", href: "#/quiz/history" }, ["Saved runs"]),
    ]),
  ]);

  mount(target, page);
  return { title: "Quiz results" };
}
