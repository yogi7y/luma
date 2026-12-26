---
name: luma-review
description: Use when assigned by the Luma orchestrator. Audit an existing app before redesign or verify the running implementation against its brief, baseline and Luma references.
---

# Review a Luma interface

Review the running app yourself. Leave the implementation untouched. Use reversible test data.

The reviewer owns the audit and functional QA. Use the `qa` skill when available. Otherwise run the checks below yourself. If you implemented the change, return it to the orchestrator for independent review. Consult [Luma Design](../luma-design/SKILL.md) for visual decisions.

## Audit before a redesign

Run the affected journey on each requested platform before edits. Record the revision, routes, entry points, primary actions, constraints and representative screenshots at known widths, scales and themes. Include keyboard or touch behavior, loading, empty and failure states where applicable.

Trace validation, requests, saved data and retry behavior. For example, interrupt an expense save and check whether the draft survives and retry creates a duplicate. Record existing defects separately from behavior to preserve. Mark unavailable checks as unverified.

Give the orchestrator a baseline with one row per flow covering current behavior, agreed change, matching component, evidence and a repeatable acceptance check. For an audit alone, stop here without editing or scoring a future build. For a redesign, repeat those checks on the revised build and compare matching captures. Skip the baseline for new apps.

## Enforce the design rules

Read [DESIGN_RULES.md](../../DESIGN_RULES.md) before each pass. Treat every applicable violation as a blocker regardless of score. Inspect the smallest shapes, including spacing bars, for sharp corners and square ends in both themes. Record the screen, state and evidence for each failure. Only close a finding after reproducing the original steps on the fixed build. Reopen it if it still fails. A missing check stays unverified.

## Reproduce the task

1. Read the brief, spec and [design philosophy](../../DESIGN_PHILOSOPHY.md) and [design rules](../../DESIGN_RULES.md). Ask which platform to review if unspecified. Record the revision, local edits, Playground reference sections, approved mockups and agreed exceptions.
2. Run each requested platform. Use a device or simulator for native. Start with realistic data. Find the primary action and complete the task. Switch between Sage Light and Rose Dark midway. Check the other themes and sizes in scope.
3. Interrupt the task. For a form, retry and check what the app saved. For a read-only view, try an empty result and a failed load.
4. Check the applicable control states. Include default, hover, focus, pressed, selected and disabled. Check loading, empty, populated, error, retry and success states. Explain any exclusions.

Record the route, test data, device or viewport, scale, theme and state for each capture. Use screenshots for layout, recordings for motion and repeatable steps for interactions. If a reference is missing, seek an approved alternative. If a package is missing, check the source for the installed version. Mark any checks you can't complete.

## Score the evidence

Cite evidence for each row, even for full marks. Judge the brief and the agreed design. Keep personal preferences out of the score.

| Dimension | Points | What to verify |
| --- | ---: | --- |
| Visual hierarchy | 20 | Mark the reading order, primary action and competing actions on a screenshot. |
| Spacing | 15 | Measure insets, gaps, edges and baselines. |
| Luma compliance | 15 | Trace Figtree roles, Lucide icons, semantic colors and radii to their definitions. Check rendered contrast. |
| Functional correctness | 15 | Compare your functional checks with the expected outcome, including recovery. |
| Motion | 10 | Check timing, interruption, reversal and reduced motion against the reference. |
| Adaptive layouts | 10 | Test a 14-inch laptop and narrower windows on web. On phones, check safe areas and keyboard overlap. Try long labels and larger text. |
| Keyboard and accessibility | 5 | Check focus order and return, arrow keys, activation, Escape, accessible names, back navigation, touch targets and gesture alternatives. |
| Visible reference fidelity | 10 | Compare component parts, imagery, decoration and state indicators side by side. |

Match content, state, logical width and text size. Divide each screenshot's original pixels by its own scale. At 3x, a 78-pixel inset measures 26 logical units. If the reference calls for 24, report a 2-unit spacing error. Recapture resized images at a known scale.

A matching color can hide a hardcoded value. Check the source before reporting a token violation. A missing selection checkmark belongs under visible reference fidelity.

Count each cause once across screens, themes and platforms. Deduct from one row only. Use the largest applicable deduction and stop at zero for that row.

- Deduct 1 point for an isolated cosmetic mismatch.
- Deduct 3 points for a repeated mismatch or an extra interaction.
- Deduct 5 points for a blocker. Blockers include failed required tests, missing requirements, broken flows, data loss, clipped or overlapping content, inaccessible actions and unapproved Luma violations.

## Give a verdict

Apply the first matching rule.

1. **Incomplete.** Required evidence is missing or covers another revision. Withhold the total. Report confirmed blockers separately.
2. **Revise.** A blocker remains or the score falls below 95. A broken keyboard action still blocks approval at 95.
3. **Eligible.** The score is 95 to 99 and no blockers remain. List the remaining improvements. The orchestrator decides when to stop refining.
4. **Pass.** All required checks passed and the score is 100.

Report the revision, coverage, evidence and points per row. Give each finding a stable ID, steps to reproduce it, expected and actual results, impact, deduction and smallest useful fix.

For a standalone review, return the findings and stop. During a build, return them to the orchestrator. On each revision, retest open findings and nearby states. Refresh the evidence and rescore. Close a finding only after you verify the fix or reproduce the evidence that disproves it.
