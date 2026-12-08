# Fab Signal Triage — AI OpenBuild 2026 prototype

**Status:** Working local browser prototype, built December 8, 2026. Not registered or submitted to Devpost. No factory data, sponsor API, paid model, or personal data is used.

## Problem and user flow

A manufacturing engineer receives short, ambiguous incident notes. This demo suggests which review lane should look first: measurement, process, or equipment. Enter an English note, choose **Analyze note**, and review the suggested lane, influential words, and relative model scores. A human must confirm any diagnosis and action. The tool gives no safety instruction.

## Run and test

Open `index.html` in a modern browser. No installation or network request is needed. For the six held-out synthetic notes and two abstention checks, run `node test.js`. The six holdout notes are separate from the 18 training notes but share domain vocabulary. Their result is a smoke test, **not** an estimate of production accuracy.

[Visual walkthrough](walkthrough.svg) shows a representative input, the actual model's `process` output for that input, and the required human verification step. It is an illustrative diagram rather than a captured screenshot.

## AI method

`model.js` trains a Laplace-smoothed multinomial Naive Bayes text classifier in the browser. It tokenizes the note, discards a small stop-word list, and computes class log likelihoods. It returns relative softmax scores and the four known words that most favor the chosen lane against another lane. The model abstains if a note contains no training-vocabulary token. The 18 examples are hand-written, synthetic illustrations; no private log, wafer image, customer information, or research source is included.

## Representative cases

| Note | Expected lane | Why |
| --- | --- | --- |
| “Sensor calibration offset caused inconsistent gauge readings” | measurement | Calibration/gauge terms |
| “Recipe gas flow shift changed etch rate” | process | Recipe/etch terms |
| “Robot gripper motor jam blocked transfer” | equipment | Robot/motor terms |
| “unseenqwerty obscureunknown” | abstain | No learned vocabulary |

## Limits and honest next steps

The dataset is tiny, synthetic, and not representative of any fab. Relative scores are **not calibrated probabilities**. Token matching misses synonyms, negation, mixed-cause incidents, Korean notes, and structured equipment telemetry. A real deployment would require authorized, de-identified historical notes, engineer-reviewed labels, a held-out time split, class-specific error analysis, and a human escalation path. This demo must not be used for operational control or safety decisions.

## Credits, event contribution, and rights

The browser interface, training examples, classifier, test script, and documentation in this folder were created during the AI OpenBuild build window on December 8, 2026. The larger `mes-anomaly-operations` repository existed before this event and is **not** claimed as new hackathon work. No third-party model, data, assets, API, or external code is bundled. AI assistance was used to draft code and text; the implementation and test results are separately verified. The repository's root MIT License applies. No employer or research material is included.

## Submission checklist

- [x] Working local prototype and synthetic model
- [x] Representative inputs/outputs, limits, credits, and six holdout checks
- [x] Visual walkthrough diagram of a verified example
- [ ] Public hosted demo link (source currently opens as a local HTML file)
- [ ] Devpost registration under the verified `hjloquens20` login and personal terms review
- [ ] Devpost final submission and receipt before **December 11, 2026 13:45 KST**

Official rules: <https://ai-openbuild.devpost.com/rules>
