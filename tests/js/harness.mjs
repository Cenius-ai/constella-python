/**
 * Node harness for Constella's dependency-free modules.
 *
 * Exercises the catalogue validator, the quiz engine and the profile input
 * rules directly — no browser, no DOM, no network. Run with:
 *     node tests/js/harness.mjs
 * Exits non-zero and prints every failure.
 */

import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";

import { validateCatalogue } from "../../js/data/validate.js";
import { accuracy, createRun, shuffle } from "../../js/quiz/engine.js";
import { validateDisplayName, validatePasscode } from "../../js/validate.js";

let passed = 0;
const failures = [];

function test(name, fn) {
  try {
    fn();
    passed += 1;
  } catch (error) {
    failures.push(`${name}\n    ${error.message}`);
  }
}

function seededRng(seed) {
  let state = seed;
  return () => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return state / 2147483648;
  };
}

const raw = JSON.parse(readFileSync(new URL("../../data.json", import.meta.url), "utf8"));

/* ------------------------------------------------------------ catalogue */

test("the shipped catalogue validates with zero rejections", () => {
  const { data, problems } = validateCatalogue(raw);
  assert.deepEqual(problems, [], `unexpected problems: ${problems.join(" | ")}`);
  assert.equal(data.constellations.length, 24);
  assert.ok(data.stars.length >= 144, `expected 144+ stars, saw ${data.stars.length}`);
  assert.ok(data.highlights.length >= 36, `expected 36+ highlights, saw ${data.highlights.length}`);
  assert.ok(data.quiz.length >= 24, `expected 24+ questions, saw ${data.quiz.length}`);
});

test("every constellation has stars ranked brightest first", () => {
  const { data } = validateCatalogue(raw);
  for (const constellation of data.constellations) {
    const stars = data.starsByConstellation[constellation.id];
    assert.ok(stars.length >= 5, `${constellation.id} has only ${stars.length} stars`);
    const magnitudes = stars.map((star) => star.magnitude);
    const sorted = [...magnitudes].sort((a, b) => a - b);
    assert.deepEqual(magnitudes, sorted, `${constellation.id} stars are not magnitude ordered`);
    assert.equal(constellation.brightestStarId, stars[0].id, `${constellation.id} brightestStarId mismatch`);
  }
});

test("every month is covered in both hemispheres", () => {
  const { data } = validateCatalogue(raw);
  for (const hemisphere of ["north", "south"]) {
    const months = new Set(data.highlights.filter((h) => h.hemisphere === hemisphere).map((h) => h.month));
    for (let month = 1; month <= 12; month += 1) {
      assert.ok(months.has(month), `${hemisphere} has no highlight for month ${month}`);
    }
  }
});

test("a constellation record missing its name is skipped, not fatal", () => {
  const broken = {
    constellations: [
      { ...raw.constellations[0], name: "" },
      raw.constellations[1],
    ],
  };
  const { data, problems } = validateCatalogue(broken);
  assert.equal(data.constellations.length, 1);
  assert.equal(problems.length, 1);
  assert.match(problems[0], /missing name/);
});

test("a quiz question pointing at an unknown constellation is skipped", () => {
  const broken = {
    ...raw,
    quiz: [{ ...raw.quiz[0], correctConstellationId: "atlantis" }],
  };
  const { data, problems } = validateCatalogue(broken);
  assert.equal(data.quiz.length, 0);
  assert.match(problems[0], /correct answer is not a constellation/);
});

test("an unusable payload throws rather than rendering nothing", () => {
  assert.throws(() => validateCatalogue(null), /did not contain a JSON object/);
  assert.throws(() => validateCatalogue([]), /did not contain a JSON object/);
  assert.throws(() => validateCatalogue({ stars: [] }), /missing its constellations list/);
  assert.throws(() => validateCatalogue({ constellations: [] }), /no usable constellation records/);
});

/* --------------------------------------------------------------- engine */

test("shuffle returns a permutation and is seed-stable", () => {
  const input = [1, 2, 3, 4, 5, 6, 7, 8];
  const shuffled = shuffle(input, seededRng(7));
  assert.deepEqual([...shuffled].sort((a, b) => a - b), input, "shuffle lost or duplicated items");
  assert.deepEqual(shuffle(input, seededRng(7)), shuffled, "same seed must give the same order");
  assert.deepEqual(input, [1, 2, 3, 4, 5, 6, 7, 8], "shuffle must not mutate its input");
});

test("a run draws the requested number of questions with one correct choice each", () => {
  const { data } = validateCatalogue(raw);
  const run = createRun(data.quiz, { size: 10, rng: seededRng(3) });
  assert.equal(run.size, 10);
  assert.equal(run.index, 0);
  for (const question of run.questions) {
    assert.equal(question.choices.length, 4);
    assert.equal(question.choices.filter((choice) => choice.correct).length, 1);
  }
});

test("two runs from the same bank are shuffled differently", () => {
  const { data } = validateCatalogue(raw);
  const first = createRun(data.quiz, { size: 10, rng: seededRng(1) }).questions.map((q) => q.id);
  const second = createRun(data.quiz, { size: 10, rng: seededRng(99) }).questions.map((q) => q.id);
  assert.notDeepEqual(first, second);
});

test("grading, scoring and the saved summary are correct", () => {
  const { data } = validateCatalogue(raw);
  const run = createRun(data.quiz, { size: 10, rng: seededRng(5) });
  let expectedScore = 0;
  for (let index = 0; index < run.size; index += 1) {
    const question = run.current();
    const correctIndex = question.choices.findIndex((choice) => choice.correct);
    const picked = index % 3 === 0 ? (correctIndex + 1) % 4 : correctIndex;
    const result = run.answer(picked);
    assert.equal(result.correct, picked === correctIndex);
    if (result.correct) expectedScore += 1;
    assert.equal(run.answer(0), null, "a question must not be answerable twice");
    run.advance();
  }
  assert.ok(run.finished);
  assert.equal(run.score(), expectedScore);
  assert.equal(run.missed().length, 10 - expectedScore);

  const summary = run.summarise({ startedAt: 1000, finishedAt: 61000 });
  assert.equal(summary.total, 10);
  assert.equal(summary.durationMs, 60000);
  assert.equal(summary.missedQuestionIds.length, 10 - expectedScore);
  assert.ok(!Number.isNaN(Date.parse(summary.finishedAt)));
});

test("accuracy rounds sensibly and never divides by zero", () => {
  assert.equal(accuracy(10, 10), 100);
  assert.equal(accuracy(7, 10), 70);
  assert.equal(accuracy(2, 3), 67);
  assert.equal(accuracy(0, 0), 0);
});

/* ------------------------------------------------------------- identity */

test("display names follow the documented rule", () => {
  assert.equal(validateDisplayName("Ada").ok, true);
  assert.equal(validateDisplayName("  Ada  ").value, "Ada");
  assert.equal(validateDisplayName("cenius").ok, true);
  assert.equal(validateDisplayName("Sky-watcher 42").ok, true);
  assert.equal(validateDisplayName("A").ok, false);
  assert.equal(validateDisplayName("Sam!").ok, false);
  assert.equal(validateDisplayName("x".repeat(25)).ok, false);
  assert.equal(validateDisplayName("   ").ok, false);
  assert.equal(validateDisplayName("--").ok, false);
  assert.equal(validateDisplayName(null).ok, false);
});

test("the optional lock accepts four digits or nothing", () => {
  assert.deepEqual(validatePasscode("1234"), { ok: true, value: "1234", message: "" });
  assert.equal(validatePasscode("").ok, true);
  assert.equal(validatePasscode("").value, null);
  assert.equal(validatePasscode(null).value, null);
  assert.equal(validatePasscode("12ab").ok, false);
  assert.equal(validatePasscode("123").ok, false);
  assert.equal(validatePasscode("12345").ok, false);
});

/* ----------------------------------------------------------------- exit */

if (failures.length) {
  console.error(`\n${failures.length} javascript check(s) failed:\n`);
  for (const failure of failures) console.error(`  ✗ ${failure}\n`);
  process.exit(1);
}
console.log(`${passed} javascript checks passed`);
