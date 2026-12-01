# Four Question Fluency

A classroom web app that shows four GCSE Maths fluency questions on screen, one per quadrant.
When it opens, it asks what topic should go in each quadrant. It then makes random questions for those topics, with answers you can reveal.

## Using it

Open `index.html` in a browser. There is no build step and no server. You can also host the folder on GitHub Pages.

1. Choose a topic for each quadrant (top left, top right, bottom left, bottom right), or pick **🎲 Random topic**.
2. Choose 1–3 questions per quadrant, and whether topic names appear on screen.
3. Press **Show questions**.

| Action | Button | Key |
| --- | --- | --- |
| Show / hide all answers | Show answers | `A` or `Space` |
| Show one quadrant's answer | Answer (in that quadrant) | `1`–`4` |
| New numbers in one quadrant | ↻ (in that quadrant) | |
| Enlarge one question to full screen, and back | ⤢ (in that quadrant) | `Esc` to reduce |
| New questions everywhere | New questions | `N` |
| Change topics | Topics | `T` |
| Print a worksheet | Print | `P` |
| Fullscreen | ⛶ | `F` |
| Question text size (70%–200%) | A− / A+ (click the % to reset) | `-` / `+` |
| Alarm when the timer reaches zero | 🔔 / 🔕 | |
| Show or hide the big centre timer | ⏱ | |

**Printing worksheets:** press **Print** to make an A4 worksheet from the four topics on screen, with new questions.
You can set the title and the number of questions per topic (4–10), and turn on or off name and date lines, space for working and a separate answer page.
To print exactly what's on screen instead, use your browser's own Print (Ctrl+P / ⌘P).

**Question styles:** the switch at the top of the screen changes the type of question in all four quadrants:

- **Fluency:** short, quick-fire practice questions.
- **Grade 3-4:** contextual, multi-step 3-mark questions in a GCSE exam style (similar to Eduqas papers), aimed at grades 3–4.
- **Grade 4+:** the same style of question, aimed at grade 4 and above.

Every topic has Grade 3-4 and Grade 4+ versions. Answers show the final answer with brief working. The chosen style is included in shared links and printed worksheets, so you can give different classes different versions of the same starter.

**Vocational contexts:** the **Context** menu next to the style switch sets the theme of the Grade 3-4 and Grade 4+ questions. This is aimed at FE GCSE resit classes:

- **General:** the standard exam-style contexts.
- **Mixed vocational:** each question uses a different vocational area.
- **Construction, Health & social care, IT, Engineering, Animal care, Creative media, Equine, Hair & beauty, Sport, Business studies:** every question is set in that area. Examples include mortar and screed mixes, wheelchair ramp regulations, download-time formulas, coolant dilution, medicine doses by body weight, the horse-weight formula, and colour-to-developer ratios.

Each area has several scenarios for every kind of question (2–6 options each), plus extra question templates for some topics (for example, journeys as well as work rates). When you ask for a new question, the app avoids the scenarios it used most recently in that area, so the context changes but stays in the same vocational area.

Vocational versions exist for 28 topics: fractions, percentages, ratio, rates, rounding and estimation, bounds, standard form, LCM, negative numbers, formulae, straight-line graphs, linear and simultaneous equations, inequalities, area, circles, volume, Pythagoras, trigonometry, averages and probability.
Other topics, such as surds and factorising, keep their standard exam-style questions.
Choosing a context while on Fluency switches to Grade 3-4. The context is saved in shared links and used on printed worksheets.

There is also a countdown timer (1–10 minutes), shown as a large circle in the centre of the screen (click it to start or pause; its ring shows the time left, turning orange in the last 30 seconds), that plays an alarm three times at zero (click the timer to stop it, or mute it with 🔔). There's also a text-size control and a light/dark switch. The text size and sound settings are remembered.

**Sharing a set:** the chosen topics are saved in the page address (for example `index.html#q=addFrac,expandDouble,percentOf,pythagoras&n=1`).
Bookmark it or use **Copy link to this set** to reuse a starter. Your last choice is also remembered in the browser.

## Topics

49 topics across Number, Algebra, Ratio & proportion, Geometry & measures, and Statistics & probability.
Higher-tier topics are marked *(Higher)* in the list. Geometry topics include diagrams: the angle questions (triangles, straight lines, around a point, quadrilaterals, vertically opposite angles, parallel lines and regular polygons) are drawn from the actual angles in each question. Volume questions show 3D drawings of cuboids, cylinders and prisms, and Bearings questions show north lines with the angles marked. All topics live in `js/questions.js`.

## Adding a topic

Add a `topic(...)` call in `js/questions.js`:

```js
topic('myTopic', 'Number', 'My topic name', () => {
  const a = R(2, 9), b = R(2, 9);
  return { q: Q('Work out', `${a} ${TIMES} ${b}`), a: num(a * b) };
});
```

`gen()` returns HTML for the question (`q`) and answer (`a`).
Exam-style versions live in `js/exam-questions.js`: add `exam('myTopic', foundationGen, higherGen)` there.
Vocational areas and their data (roles, supplies, ratios, ramps and so on) live in `js/vocational-questions.js`.
Then run the checks:

```sh
node tests/generators.test.js
```

The script runs every fluency generator 2,000 times (every Grade 3-4 and Grade 4+ generator 1,000 times, and every vocational version in every area) and checks for errors, `NaN` or `undefined` in the output.

## Timer sound

The end-of-timer alarm is `sounds/timer-end.mp3`. To use a different sound, replace that file with another short MP3 of the same name. If the sound can't play, the app falls back to a built-in buzzer.
