The Shared "Smart Practice" Engine (Included in Any Option)

Whichever game you pick, it can use localStorage in the browser to remember progress automatically across sessions:

3 Mastery Levels per fact (1×1 to 10×10):
Needs Work (Orange/Red): Missed recently, or low correct count.
Almost There (Yellow): Answered correctly 1–2 times.
Remembered / Mastered (Green): Answered correctly N times in a row (configurable, e.g., 3 or 5 times).
Smart Question Picker: Instead of pure randomness, ~75–80% of questions are drawn from Needs Work and Almost There facts (especially ones missed earlier in the session), while ~20–25% mix in Mastered facts as confidence boosters and memory checks.
Visual 10×10 Progress Map: A button to peek at their 10×10 table colored by mastery level, so the kid can watch their board gradually turn green—plus a "Practice Weakest Facts" mode.

Analyzed options.md:L1-44

Got it—those are great rules for real memorization:
* **Typed answers only** (keyboard input + Enter, with an optional 0–9 touch pad for tablets—**no multiple choice**).
* **No 10×10 board visible while playing** (only a simple score/streak or `42 / 100 mastered` counter during a round; the full mastery breakdown stays on a separate **Progress / Stats** screen between rounds).
* **Smart weak-fact targeting** running underneath: each fact (`1×1` to `10×10`) tracks consecutive correct answers without hints/misses, classifies into **Needs Work / Learning / Mastered**, and heavily prioritizes unremembered and missed facts.

Here are 4 game options built around those rules:

---

### 1. **Wizard / Robot Duel** *(Turn-Based Battle — No Rush)*
* **Gameplay:** One equation appears at a time (`7 × 8 = [ ___ ]`). Typing the right answer blasts a silly robot or dragon; a streak charges up a "Super Spell."
* **Handling mistakes:** No game-over stress—if the kid types a wrong answer, it briefly shows the correct answer (and an optional quick hint like `7 × 8 = 56`), then re-queues that same problem 2–3 turns later so they get to redeem it.
* **Best for:** Focused recall without timer panic.

### 2. **Space Meteor Zap** *(Typed Arcade Defense)*
* **Gameplay:** One meteor (or 2–3 at higher levels) drifts down carrying a problem like `6 × 9`. Typing the digits and pressing Enter (or optional auto-fire as soon as the right digits are typed) zaps it.
* **Smart pacing:** Facts classified as **Needs Work** fall slowly so the kid has breathing room to think; **Mastered** facts fall faster as quick reflexes/confidence checks.
* **Best for:** Kids who enjoy video-game energy and quick typing.

### 3. **Monster Snack Shop** *(Cozy, Zero-Timer)*
* **Gameplay:** A goofy monster walks up and asks for `8 × 4` cookies. The kid types the exact number to serve the order and earn stars to unlock new monsters or silly accessories.
* **Smart pacing:** Completely untimed. Facts the kid doesn't remember yet show up repeatedly as "extra-hungry" orders until they hit the mastery threshold.
* **Best for:** Younger kids or anyone who dislikes timers and battle themes.

### 4. **Rocket Launch / Clean Sprint** *(Minimalist Focus)*
* **Gameplay:** Zero distractions—just one large problem in the middle of the screen (`9 × 6 = [ ___ ]`) and a fuel gauge filling toward launch (e.g., 15 or 20 questions per round).
* **Smart pacing:** Ends each round with a quick **"Retry Misses"** mini-round on anything answered wrong, before updating mastery stats.
* **Best for:** Short, distraction-free daily practice.

---

Which of these styles fits your kid best? Once you pick one (and let me know your preferred mastery rule—for example, **3 or 5 correct answers in a row**, and whether **response time** should also count toward "remembered"), I can build it as a ready-to-open HTML file.