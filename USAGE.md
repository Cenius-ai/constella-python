# Using Constella

Start the site (`sh start.sh`) and open <http://localhost:8000>. Every screen is
reachable from the top bar; the address bar uses hash routes, so any screen can
be bookmarked or shared.

## Find a constellation

`/#/constellations` lists the whole catalogue.

- Type in **Search constellations** — it matches the name, the IAU
  abbreviation (`Ori`) or the meaning (`Hunter`), and the count updates live.
- Use the **Best season** and **Visible from** chips to narrow the list. An
  active chip is filled in; **Reset filters** clears everything.
- No matches? The empty state explains why and offers the reset in place.
- Every card is one link: name, abbreviation, brightest star with its
  magnitude, a star pattern drawn from the stored chart positions, and when it
  is best seen.

Press the browser Back button after opening a guide: the library returns with
your search text and chips exactly as you left them.

## Read a constellation guide

`/#/constellation/orion` is the guide for the Hunter.

- **Brightest stars** is ordered brightest first, with the Bayer designation,
  the magnitude and a proportional bar, the distance in light-years and the
  spectral type. The colour dot next to each name is the star's own colour.
- The star pattern beside the header is stylised: its positions are chart
  sketches, not real coordinates.
- **Star-hopping route** walks a curated chain of constellations, one short
  sweep of sky at a time. Use **Previous hop** / **Next hop** to travel; the
  address bar follows, so a hop is a real page you can bookmark.
- The footer line counts the guides you have viewed on this device.

An unknown address such as `/#/constellation/notreal` shows a not-found panel
with a link back to the library — never a blank screen.

## Plan a night out

`/#/calendar` is the twelve-month planner, written for the northern sky by
default.

- Each month tile shows how many highlights it holds; the selected month is
  filled in.
- Switch to **Southern sky** and the tiles, counts and details all swap. The
  choice is remembered on the device.
- Every highlight card carries a type badge (meteor shower, planet, eclipse,
  deep sky, conjunction), how much equipment it needs, how hard it is, the date
  window and peak, a summary, a **How to see it** paragraph and a best viewing
  window.
- When a highlight names a constellation, the card links straight to that
  guide.
- A month with nothing scheduled says so and offers a jump to the next month
  that has something.

Windows are curated annual approximations. Constella never computes moon
phases, planet positions or rise and set times.

## Play the quiz

`/#/quiz` draws ten questions from a bank of thirty. Question order and answer
order are reshuffled on every run.

- Answer by clicking a choice, or press `1`–`4`. The choice is marked correct
  or wrong with an icon, a word and a one-line explanation.
- Press `Enter` (or click **Continue**) to move on. Continue is disabled until
  you answer.
- After ten questions you land on `/#/quiz/results`: score, accuracy, elapsed
  time, a "new personal best" callout when you earn one, and a review list of
  every question you missed, each linking to the relevant guide.
- **Replay with new questions** reshuffles the bank. **Saved runs** keeps up to
  20 results, newest first, with a confirmed Clear history.

If storage is blocked, the run still plays end to end and the screen tells you
the score will not be saved.

## Your local profile

`/#/profile` is the device-local identity: Constella has no accounts and no
server, so this is where your name and progress live.

- First run asks for a **display name** (2–24 characters: letters, numbers,
  spaces, dots or dashes). Continue stays disabled until the name is valid, and
  the message appears at the field.
- Add an optional **four-digit lock**. Locked profiles ask for the code before
  the name can be edited; a wrong code says so without revealing the right one.
  It is a convenience lock for one device, not a security control.
- **Progress** shows quizzes played, best score, constellations viewed and the
  active sky.
- **Sign out** ends the session only — your name, best score and runs stay on
  the device, and **Sign in** resumes.
- **Reset all local data** (confirmed) deletes everything and returns Constella
  to its first-run state.

## Theming and keyboard

- The theme button in the top bar switches light and dark. The stored choice is
  applied before the first paint, so there is no flash on reload.
- Everything is reachable with `Tab` and operable with `Enter`/`Space`, with a
  visible focus ring throughout. The quiz adds `1`–`4` and `Enter`. A skip link
  is the first thing in the tab order.
