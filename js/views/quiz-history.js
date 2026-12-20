/**
 * Saved runs (#/quiz/history): the device-local score history, newest first,
 * capped at 20, with a confirmed Clear history action.
 */

import { el, mount, formatDate, formatDuration, formatRelative } from "../ui/dom.js";
import { icon } from "../ui/icons.js";
import { accuracy } from "../quiz/engine.js";
import { MAX_RUNS, clearRuns, listRuns } from "../store/runs.js";

function confirmDialog(onConfirm) {
  const dialog = el("dialog", { class: "confirm", "aria-label": "Clear quiz history" }, [
    el("h2", { text: "Clear saved runs?" }),
    el("p", { text: "Every saved score on this device is deleted. Your display name and viewed constellations stay." }),
    el("div", { class: "dialog__actions" }, [
      el("button", { type: "button", class: "btn btn--danger", on: { click: () => { dialog.close(); onConfirm(); } } }, [
        "Delete saved runs",
      ]),
      el("button", { type: "button", class: "btn", on: { click: () => dialog.close() } }, ["Keep them"]),
    ]),
  ]);
  return dialog;
}

export function renderQuizHistory(target, params, data) {
  const runs = listRuns();

  const page = el("div", { class: "page" }, [
    el("header", { class: "page__header" }, [
      el("p", { class: "kicker", text: "Star-hopping quiz" }),
      el("h1", { text: "Saved runs" }),
      el("p", { class: "dek", text: `Newest first, up to ${MAX_RUNS} runs, stored on this device only.` }),
    ]),
  ]);

  if (!runs.length) {
    page.append(el("div", { class: "panel empty" }, [
      el("p", { class: "empty__title", text: "No saved runs yet" }),
      el("p", { text: "Finish a quiz and your score, accuracy and time are saved here." }),
      el("a", { class: "btn btn--accent", href: "#/quiz" }, ["Take the first quiz"]),
    ]));
    mount(target, page);
    return { title: "Quiz history" };
  }

  const body = el("tbody");
  for (const run of runs) {
    body.append(el("tr", {}, [
      el("th", { scope: "row", "data-label": "Finished", text: formatDate(run.finishedAt) }),
      el("td", { "data-label": "Score", text: `${run.score}/${run.total}` }),
      el("td", { "data-label": "Accuracy", text: `${accuracy(run.score, run.total)}%` }),
      el("td", { "data-label": "Time", text: formatDuration(run.durationMs) }),
      el("td", { "data-label": "Saved as", text: run.profileName }),
      el("td", { "data-label": "Note" }, [
        run.isPersonalBest
          ? el("span", { class: "badge badge--accent" }, [icon("trophy", { size: 13, className: "badge__icon" }), "Personal best"])
          : el("span", { text: formatRelative(run.finishedAt) }),
      ]),
    ]));
  }

  const dialog = confirmDialog(() => {
    clearRuns();
    renderQuizHistory(target, params, data);
  });

  page.append(
    el("div", { class: "table-wrap" }, [
      el("table", { class: "data run-table" }, [
        el("caption", { text: "Quiz runs saved in this browser" }),
        el("thead", {}, [
          el("tr", {}, [
            el("th", { scope: "col", text: "Finished" }),
            el("th", { scope: "col", text: "Score" }),
            el("th", { scope: "col", text: "Accuracy" }),
            el("th", { scope: "col", text: "Time" }),
            el("th", { scope: "col", text: "Saved as" }),
            el("th", { scope: "col", text: "Note" }),
          ]),
        ]),
        body,
      ]),
    ]),
    el("div", { class: "dialog__actions" }, [
      el("a", { class: "btn btn--accent", href: "#/quiz" }, ["Back to the quiz"]),
      el("button", {
        type: "button",
        class: "btn btn--danger",
        on: {
          click: () => {
            if (typeof dialog.showModal === "function") dialog.showModal();
            else if (window.confirm("Delete every saved run on this device?")) {
              clearRuns();
              renderQuizHistory(target, params, data);
            }
          },
        },
      }, ["Clear history"]),
    ]),
    dialog,
  );

  mount(target, page);
  return { title: "Quiz history" };
}
