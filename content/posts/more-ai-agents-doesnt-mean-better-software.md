---
title: "More AI Agents Doesn't Mean Better Software"
slug: more-ai-agents-doesnt-mean-better-software
category: engineering
summary: "When a second reviewer helps, and how to keep its judgment independent."
excerpt: "When a second AI agent can improve a software change, how to make its review independent, and what to measure before scaling the workflow."
publishedDate: 2026-12-12
tags:
  - AI Agents
  - Software Architecture
  - Code Review
  - Testing
thumbnail: "/images/covers/more-ai-agents-doesnt-mean-better-software-thumbnail.webp"
cover: "/images/covers/more-ai-agents-doesnt-mean-better-software-cover.webp"
coverAlt: "Review slips queue at a narrow slot, with one checked slip emerging."
draft: false
---

A database migration can pass every test in the service that writes to the table and still break that service during a rolling deploy. Imagine an implementation that adds a required column without a default. The writer tests use the new schema and the new application code together. Everything passes. An older version of the writer, still running during a rolling deploy, inserts a row without that column.

A second agent can help here. Give it the deployment contract and ask it to check whether the old writer can run against the new schema. If it starts with the implementation summary and reruns the same suite, it may simply confirm that the new writer works with the new schema.

Before adding an agent, ask what it will bring back that the current workflow would otherwise miss.

## Start with one owner

For a bounded change with a clear contract and a useful verification command, one agent can usually handle implementation and the first pass of verification. Think of a parser fix with an existing regression fixture, or a refactor inside one module with stable inputs and outputs. A test written before the change, a compiler check, and inspection of the resulting diff can already give the engineer reviewing the work several ways to assess it.

Adding a planner, implementer, and reviewer to that same task creates handoffs. Each role needs context. Each summary can drop a constraint. Someone has to decide whether two suggestions conflict and whether a late finding warrants reopening the patch. If the task is small and the checks are already strong, the engineer may spend more time reconciling the work than it would take to review the change directly.

Multiple agents earn their place when the work has separate ownership or when the change needs evidence the implementer is unlikely to collect. A producer and a consumer can be updated in parallel once the message contract is stable and they own separate files. An agent can check an upgrade path while another implements the change. Parallel work can shorten elapsed time when the branches have room to proceed independently and the integration step is small.

Trying competing implementations can also make sense. A reproducible workload and a trustworthy evaluator might distinguish two query plans better than another round of discussion. The workload still has to represent what matters. If both candidates are scored on a small, uniform fixture, the winner may be whichever plan looks best on that fixture.

## Give the reviewer a different starting point

As [When Did “The Tests Pass” Become Enough?](/blog/when-did-the-tests-pass-become-enough) argues, implementation, tests, and review can all follow one mistaken interpretation. The practical question for a multi-agent workflow is how to break that dependence.

For the migration, give the verifier the previously released writer, representative rows from the older schema, and the supported rollout and rollback sequences. Ask it to derive compatibility checks from those inputs before it reads the patch. Then have it run the checks against the proposed change. The verifier can return an exact command, the version and fixture it exercised, and the failing operation it observed. That finding gives the implementer something concrete to address and the engineer something to reproduce.

A different model provider may catch a different mistake. Both providers can still inherit the same stale contract, inspect the same narrow fixture, or trust the same confident summary. Starting from a separate artifact can help even when both workers use the same model. When the contract itself is ambiguous, ask the person who owns it. A vote cannot settle what older clients were promised.

The passing suite remains useful. It covers the behavior exercised under its conditions. Compatibility during rollout, observability when a dependency fails, and whether someone can safely maintain the change each need their own evidence. The checks should follow the risks of the change. A copy edit and a schema migration need different acceptance criteria.

## What orchestration can establish

In a multi-provider workflow, the distinction between execution and software outcomes matters when work changes hands. Record a provider response, a proposed patch, and a human acceptance decision separately. The acceptance decision still depends on what the patch does.

An automated test of orchestration with a simulated provider can exercise a specific timeout, retry, or routing decision under controlled conditions. A live acceptance run against real providers can exercise the actual tool and permission boundaries and show that a handoff worked in that environment. Even a successful live run leaves open whether the same task would have produced a better patch with one worker, consumed fewer tokens, or reached acceptance sooner. Those are comparative questions. The migration in this article is a hypothetical example, and nothing here measures whether a multi-agent workflow outperforms a single agent.

The design implication is to make the handoff inspectable. Pin the revision being reviewed. Give each role a clear deliverable and access only to the tools it needs. Keep execution results with the revision and environment that produced them, so an earlier pass cannot accidentally count for a changed patch. Let one owner reconcile findings and make the acceptance decision. The harness and the evidence it can collect are discussed in [AI Harnesses and Deterministic Verification](/blog/ai-harnesses-and-deterministic-verification).

Controlled benchmarks offer a counterpoint. [Kim and colleagues](https://arxiv.org/abs/2512.08296v3) found that the effect of adding agents varied with task structure, with tool-heavy tasks showing signs of coordination overhead. [Li and colleagues](https://arxiv.org/abs/2402.05120v2) found gains from sampling and voting on their benchmarks. These results make a case for testing a specific coordination design against a baseline. They do not measure production software quality.

Context is part of the cost. Every worker needs enough repository and task context to make sound decisions. Repeating large inputs can increase total token use, but stripping a handoff down to a summary can hide an invariant. Parallel work can reduce time on the critical path while increasing total work. Serial planning and review add steps to that path, and retries, contention, or integration can eat into any time saved. The relevant clock runs until acceptance, including human review and rework.

## Decide what the extra agent will own

Before starting another worker, write down four things.

1. **The gap.** Name the risk the current owner and checks leave exposed, or the work that can proceed independently.
2. **The deliverable.** Ask for an artifact you can inspect, such as a compatibility check derived from a released client or a patch behind a stable interface. Assign one owner for each writable area.
3. **The acceptance rule.** Decide what evidence would change the merge decision and who will resolve conflicting results. If a deterministic check can answer the question directly, run it.
4. **The cost.** Account for context, retries, wall-clock time, integration, and human review. For a recurring workflow, compare similar tasks against a one-agent baseline with the same acceptance criteria. Record concrete misses, rework, and time to acceptance alongside available token usage. A small or uneven sample leaves the comparison uncertain.

For the migration, that process leads to one implementer and a separate compatibility check. Once the check can run reliably in CI against the versions the service supports, future migrations can inherit the evidence without repeating the review conversation. The value comes from making a failure visible while it is still cheap to fix.
