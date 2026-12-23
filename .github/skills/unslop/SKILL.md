---
name: unslop
description: "Audit or carefully revise user-facing copy that sounds generic, formulaic, or AI-written. Use for requests to unslop, humanize, de-slop, or make website copy sound more natural; especially review UI text, product claims, and wellness or clinical copy."
argument-hint: "[cleanup|rewrite] [files or text]"
user-invocable: true
---

# Unslop

Use this workspace skill to review product copy, not to infer who wrote it. It adapts the audit-first workflow from [OPSHARP/unslop](https://github.com/OPSHARP/unslop) to this application.

## Workflow

1. Treat `cleanup` as audit-only. Do not edit files unless the user asks for a rewrite.
2. Trace the relevant visible text to its source, including shared strings and page components. Review it in context rather than flagging phrases by keyword alone.
3. Report the exact phrase, file, why it feels generic or unclear, and whether the concern is definite or subjective.
4. For `rewrite`, change only copy with a clear defect. Keep useful details, audience, tone, claims, names, numbers, and meaning. Prefer plain, specific language over slogans, invented personality, or deliberately choppy prose.
5. Before changing factual claims—especially privacy, encryption, clinical efficacy, safety, credentials, legal compliance, and crisis guidance—check the relevant implementation or authoritative project source. Never make an unsupported claim sound more convincing. Flag claims that cannot be verified instead of silently rewriting or certifying them.
6. Preserve legal and clinical qualifiers, conditions, uncertainty, and safety instructions. Do not edit legal or clinical policy text as marketing copy.
7. Summarize edits and unresolved claims. Do not claim that a detector proves AI authorship or that a clean review guarantees human-written text.

## Scope

- Review the files and routes the user names; when asked to review the whole site, inventory user-facing routes and shared copy before drawing conclusions.
- Avoid unrelated code, behavior, and styling changes.
- This workspace integration contains the review workflow only; it does not bundle upstream scanner scripts or run a detector automatically.
