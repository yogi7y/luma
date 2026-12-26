---
name: luma
description: Start here for app design, redesign, migration, implementation, UI audits and visual reviews on web, desktop, tablet or mobile. Route work to the relevant Luma skills.
---

# Luma

## Check the requirements

Read the request, project instructions and any linked spec, ticket or design document. Check the repository for answers before asking the user.

- If a spec or document covers the request, keep the decisions it settles. Ask only about gaps that change the work.
- If no spec or document covers the request, use the `grilling` skill. If it isn't installed, ask the unresolved questions in rounds and recommend an answer for each.
- If the platform is still open, ask "Which platforms should this cover?" A screenshot alone doesn't answer that question.

For example, if the spec says "Edit tasks on web and mobile", keep both platforms. If it leaves unsaved changes open, ask what should happen when someone closes the editor with a draft.

## Choose the scope

Use [Luma Design](../luma-design/SKILL.md) for visual decisions. Read the specialist instructions directly when assigning work. Keep the existing framework unless the user requests a migration.

- For a plan, match each step to an available component. Return the plan and open questions. Stop before editing.
- For an audit or review alone, send the current build to the [reviewer](../luma-review/SKILL.md). Return findings without edits.
- For a redesign or migration, have the reviewer audit the affected flows before implementation. Give the engineer the baseline and agreed changes. For a new app, define the primary journey and expected outcomes instead.
- For a small, isolated edit, follow [Luma Build](../luma-build/SKILL.md) and check the affected states. Skip scoring unless the user asks for independent review.
- For a new flow, redesign, migration, shared component or change to behavior or multiple screens, run the full review below. Before a migration, record what the app saves and how it handles failure.

Check installed exports and nearby examples. Consult the [design philosophy](../../DESIGN_PHILOSOPHY.md) and [design rules](../../DESIGN_RULES.md) and the closest Playground reference screen. Before adding a shared component or extending its public API, explain what the app could do locally. Ask for approval unless the user already requested the shared change.

## Assign the work

Keep one orchestrator, one engineer and one independent reviewer. Reuse them across rounds. The reviewer performs functional QA as well as visual review. Keep the brief, decisions, open findings and evidence together.

1. Give the [engineer](../luma-build/SKILL.md) the requested platforms, launch steps, design references, baseline and acceptance criteria. For example, interrupt an expense save, retry and reload. Expect one saved expense and no lost input.
2. Give the [reviewer](../luma-review/SKILL.md) the same runnable revision, including local edits. The reviewer tests the flow and scores the evidence.
3. Send each finding to the engineer with its ID, reproduction steps and expected result. The engineer returns a tested fix or evidence challenging the finding.
4. The reviewer retests open findings and nearby behavior. Only the reviewer closes findings.

## When to stop

Finish at 100/100. Keep fixing verified issues while the best score improves. Use the same rubric throughout.

After two rounds without improvement, check the assumption behind the fixes. If padding changes twice and a label still sits too low, check which font loaded and measure the line height.

At that point, accept 95 or higher only if all required checks ran and no blockers remain. Otherwise try a different fix or explain what's blocking progress. Recheck any restored build. Never count the engineer's own checks as independent review.

Send one short report with the outcome, verified score if available, rounds, fixes, platforms, themes, open findings and anything you couldn't verify.
