---
name: luma-build
description: Use when assigned by the Luma orchestrator. Implement a Luma screen, migrate an existing flow or fix a review finding in React or React Native.
---

# Build with Luma

Read the request and spec. If the platform is unclear, ask which platforms to cover. When the orchestrator assigned the work, send questions through it. Handle both platforms yourself when requested.

## Before editing

Use [Luma Design](../luma-design/SKILL.md) for visual decisions. For other frameworks, map the reference to the project’s own controls and tokens.

- For a new screen, identify the primary action. Use real product labels and representative data.
- For a redesign or migration, read the reviewer’s baseline and run the current flow. Preserve requests, validation, navigation, saved state, recovery and business rules. Flag any conflict with the brief.
- For a bug, reproduce it. If you can't, check the revision and test data before changing code.

Read the [design philosophy](../../DESIGN_PHILOSOPHY.md) and [design rules](../../DESIGN_RULES.md). Record the closest Playground reference sections. If one is missing, ask for a substitute and say what you couldn't check.

Check the installed version, exports, props and Playground examples. A mockup can't tell you which components the app can import.

Reuse a component first. Then try composing existing ones. Keep product-specific views and logic in the app. If several apps need a missing capability, explain the local option, proposed shared change and affected uses. Ask before changing Luma unless the user already approved it. Continue unrelated steps while you wait.

## Build one behavior at a time

Test what the user can observe. Where practical, write one test and watch it fail for the expected reason. Implement that behavior, rerun the test, then move to the next case.

For an expense form, simulate a failed save on a test account. Check that the amount and receipt remain. Retry and reload. Count the saved expenses. Expect one.

Use Luma's semantic tokens, Figtree and Lucide. Preserve input on failure and prevent duplicate submissions. For visual changes, capture the same state before and after at the same scale.

## Verify the change

Run project checks. Inspect each requested platform in Sage Light and Rose Dark. Check the tokens in code and compare the rendered result with the reference at matching logical widths.

For a small edit, check the affected state and adjacent states. For larger changes, try long labels, larger text, narrow windows and interrupted or reduced motion. Test keyboard navigation and focus return on web. On native, test touch, back navigation and the on-screen keyboard.

Report the tested revision, local edits, launch steps, test data, reference sections, captures, results and gaps. Leave scoring to the reviewer.

For each finding, return its ID with a tested fix or steps that show why you disagree. Send the new revision and evidence back through the orchestrator for the same reviewer to check.
