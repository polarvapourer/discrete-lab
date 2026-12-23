# Discrete Lab

[Open the interactive workbook](https://polarvapourer.github.io/discrete-lab/)

A student-built practice app for ECS407U. It covers sets, set laws, Venn diagrams, relations, functions, infinite sets, graphs and truth tables, with logic questions in the term test and January exam tabs.

The Workspace has eight topics and three modes.

- **Practice** has 66 original exercises with diagrams, hints and worked answers. Correct answers count towards progress stored in the current browser.
- **Explore** lets you edit two sets, toggle relation pairs, reroute a function, change the edges of a graph, name the law at each step of a proof, shade a three-circle diagram, move the guests of Hilbert’s Hotel or fill in a truth table and find the first wrong cell.
- **Learn** teaches by asking questions. See below.

The study guide and the field notes list the ideas in each topic. An entry stays locked until you have checked an answer to a question on it, and the entries are left out of printed pages. Worked solutions in the Workspace and the generator also open after a first attempt.

## What this site does not give you

This site gives no exam notes and contains no course files. The exam allows one A4 sheet, and writing it is part of your revision. [Plan your own sheet](https://polarvapourer.github.io/discrete-lab/notes.html) only asks questions such as “Can you state both De Morgan laws without looking?”. It has no answers. Write your sheet from your own notes and check the exam instructions for what is allowed.

The questions are written for this site and are not official. Do not use this site during an assessment.

## Learn mode

Learn mode covers relations, set laws, Venn diagrams, infinite sets, truth tables and graphs. Each topic starts with four or five diagnostic questions. After that you see one question at a time, with no hint beside it. A wrong answer leads to a smaller question about that mistake. An explanation comes after two or three misses, and the next question then tests the same idea in another way. Some correct answers are challenged with “Are you sure?”. **Just tell me** explains the current question.

The skill map shows a level from 0 to 5 for each skill. A level rises after two different correct answers, at least one of them without help. Earlier skills come back for review, and a miss there lowers the level. When every skill is at level 4 you can take a mixed assessment. The questions are written in advance and there is no AI in the app. Progress stays in the current browser.

## Question generator

Open the [question generator](https://polarvapourer.github.io/discrete-lab/?generator=1) to make 1–100 new questions on one of ten topics or in mixed revision. The accessible, moderate and stretch levels change the mathematical task. A mixed set of ten has three accessible, five moderate and two stretch questions. The generator varies the sets, relations, function rules, graphs and requested calculations. It derives the answers from those inputs and rejects repeated question instances within a set.

You can type numerical answers, select elements, check partial attempts and reveal solutions one step at a time. Moving between questions or refreshing keeps your saved answers on this browser. Use **Copy question link** or **Copy set link** to share the same questions without sharing answers or progress. Printing questions and printing worked solutions produce separate sheets, and worked solutions print only for questions you have attempted.

## Attempt history

[Open Attempt history](https://polarvapourer.github.io/discrete-lab/history.html) to revisit earlier papers or individual answer checks in this browser. Each check in the workspace, generator and set calculator records the question, the answer you tried and the feedback you received. A term test has one entry that updates when you pause, submit or run out of time. After the test ends, expand the entry to see the marks and reasoning for each question. Written practice papers keep the questions you marked as attempted and your self-awarded marks. Starting another paper keeps the earlier entry. Clearing site data removes the history.

## January exam

Open the [January exam tab](https://polarvapourer.github.io/discrete-lab/exam.html) for a timed practice exam in a tick-all-that-apply format. A paper has 20 questions and 2 hours 30 minutes. It takes 14 logic and six discrete structures questions from 75 written questions and the term test bank. **The number of questions and the 14/6 split are assumptions**, because the module has not confirmed them. Both are settings in `exam-config.js`. Each question is worth 5 marks, wrong ticks lose marks, and a question cannot score below zero. The review gives a reason for every option.

Pausing, reloading or closing the tab keeps your answers. An attempt from an older version of the question bank cannot be resumed, but it stays in Attempt history.

## End-of-term practice

Open the [Term test tab](https://polarvapourer.github.io/discrete-lab/term-test.html) and choose **Generate practice paper**. Each paper contains 14 logic and six discrete structures questions. The generator uses original tick-all-that-apply questions with 5 marks each, partial credit and deductions for incorrect ticks. A question cannot score below zero. Review explains each option after submission. Select answers online, flag questions and return to them before submitting. The default time limit is 50 minutes and can be adjusted for approved extra time. Select **Pause test** before leaving to freeze the timer. Reopen the Term test tab in the same browser and choose **Resume test** to continue on the same question with your answers and flags saved. Submitting or running out of time opens the score, explanations and reading for each question. Generate a new paper from the review screen. The bank contains 11,694 question templates, including procedurally composed formulas, deductions, set expressions and graph problems. The count excludes changes to answer order, names and random seeds. Consecutive papers on the same browser draw from different question families for the same syllabus topics. Pausing or reloading keeps the current paper.

## Paper practice

[Open Paper practice](https://polarvapourer.github.io/discrete-lab/paper.html) for written questions on the eight Workspace topics. Build a mixed or single-topic paper from 28 original questions. Questions ask for diagrams, working, proofs or counterexamples. This is a student revision resource.

Use the **Guided mode** checkbox in untimed practice, the Workspace exercises or a generated practice set for an automatic starting prompt. Paper practice and generated sets offer further hints. In **Timed** practice, the timer runs while you work on paper. Use **Finish and review** when you are ready to reveal solutions. The worked mark scheme can be opened one step at a time and checked against your written answer. Each full solution includes a common mistake to watch for and a follow-up problem. **Review progress** lists your self-awarded marks by topic and shows which questions need another attempt. Progress is saved in the current browser.

Print the question paper and worked mark scheme separately for offline practice. In an untimed paper the mark scheme covers only the questions you have marked as attempted. **Copy paper link** shares the same questions in the same order so students can compare methods after working independently. **Save paper file** downloads the question selection as JSON. **Open saved paper** restores that selection for a fresh attempt.

## Set calculator and Python checks

[Open the set calculator](https://polarvapourer.github.io/discrete-lab/sets.html) to enter your own sets and expressions. For example, with A = {1, 2, 3} and B = {2, 4}, type `A n B` to find {2}. You can check a handwritten answer or reveal the intermediate sets. The calculator accepts union, intersection, difference, complement, symmetric difference and parentheses. Specify U to define the universe for complements.

**Are two expressions equal for all sets?** compares two expressions in A, B and C. If they are not always equal, it shows a counterexample.

Open **Check in Python** to copy a standalone Python 3 script for the current inputs. Checks are available in the calculator, Workspace, Explore, generated practice and paper review. In an untimed paper, mark the question as attempted to open its check. In a timed paper, finish the attempt first. For general proof questions, use the example computations alongside your written argument.

## Run locally

From the repository root, run `python -m http.server 8000` and open `http://localhost:8000/`. GitHub Pages serves the same files directly. No dependencies or build step are needed.

Run the tests with `node --test tests/*.mjs`. They work out answers separately from the app wherever that is possible. Answers that ask for a reason or a definition were checked by hand from the definitions.

## Course references

The exercises follow the topics and conventions in Søren Riis’s ECS407U handouts, lab sheets and lecture notes, Schaum’s *Outline of Discrete Mathematics* (Lipschutz and Lipson), and David Liben-Nowell’s *Discrete Mathematics for Computer Science*, §2.3. The guided practice format was inspired by the lecturer’s [Box proofs](https://sr123.github.io/box-proofs/) app. This is an independent student project.

## License

This project is licensed under the [License](./LICENSE).
