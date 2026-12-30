---
title: "From AI Agents to Deterministic Pipelines: An Engineering Approach"
slug: from-ai-agents-to-deterministic-pipelines
category: engineering
summary: "Moving recurring media production work out of an agent's decision loop and into a recoverable pipeline."
excerpt: "How I moved recurring media production work out of an AI agent's decision loop and into a recoverable, observable pipeline, without removing AI from the workflow."
publishedDate: 2026-12-30T20:33:00.000Z
tags:
  - AI Agents
  - Software Architecture
  - Automation
  - Reliability
thumbnail: /images/covers/from-ai-agents-to-deterministic-pipelines.webp
cover: /images/covers/from-ai-agents-to-deterministic-pipelines-cover.webp
coverAlt: "Tangled paths from an AI cloud and loose media files merge into a straight row of production stages that ends in a checked video."
draft: false
---

An AI agent is a useful way to discover a workflow. Give it a folder of media assets, a set of production requirements and access to local tools, and it can investigate the files, identify problems, experiment with repairs and assemble a finished video.

The first time, that flexibility is valuable. By the tenth run, the same agent may still be inspecting familiar file structures, reconstructing the sequence of operations and deciding whether to repeat checks it has already performed. If the requirements have not changed, much of that work is no longer a reasoning problem. It is an execution problem.

I ran into this while building Atlas Studio, a local production tool for a personal video project. Rather than trying to make the agent better at remembering the workflow, I started moving the recurring operations into code.

The distinction matters: I am not replacing AI-generated creative assets with algorithms. I am replacing repeated orchestration decisions with an explicit execution contract. AI remains useful when the contract is incomplete, a new failure needs investigation, or creative judgment is required.

## Separate discovery from execution

In an exploratory workflow, the agent can decide which command to run next based on the output of the previous command. That is a reasonable interface for an unfamiliar task. It becomes a less attractive execution model when the inputs, transformations and acceptance criteria are already known.

For example, consider preparing a video for publication. Discovering why a particular transition looks wrong may require visual judgment. Checking whether the video contains the expected number of frames does not. Measuring integrated loudness is a tool operation. Deciding whether a character's appearance is consistent with the intended design is a different kind of problem.

The useful boundary is not between operations that use AI and operations that never use AI. It is between decisions that still require interpretation and operations that can be specified, executed and verified without asking a model to reconstruct the procedure.

[figure:deterministic-pipeline-boundary]

The diagram shows the architectural boundary, not the exact implementation of every Atlas Studio module. The pipeline owns its normal path; uncertain findings can be handed to a reviewer or an agent without giving either unrestricted control over execution.

## Make the execution contract explicit

A workflow becomes easier to automate when each stage has a defined input, configuration, output and acceptance rule. A media pipeline might discover and fingerprint assets, prepare audio, encode segments, assemble the master and verify the exported file. These stages form dependencies, not necessarily a single linear script: a change to an audio stem should not automatically invalidate every video encode.

For each stage, I want to know:

- Which inputs and upstream artifacts determine its output?
- Which tool version and parameters were used?
- What evidence makes the output acceptable for the next stage?
- What can be reused after interruption, and what must be regenerated?
- Which failures can be retried automatically, and which require a decision?

A successful process exit is only one part of the contract. An encoder can exit successfully and still produce a file with the wrong frame count or duration for the requested job. The output needs to be inspected before downstream stages treat it as ready.

Deterministic execution does not necessarily mean bit-for-bit identical output across operating systems, codec versions or hardware accelerators. It means the pipeline selects the same defined operations for the same declared inputs and conditions, and uses explicit checks to decide whether their results are acceptable. Reproducible bytes are a stronger property that some stages need and others do not.

## Persist progress, not the conversation

A chat transcript can describe what was attempted, but it is a poor execution ledger. If a render is interrupted, the next run should be able to identify completed work from durable state and existing artifacts, without relying on a model's summary of the previous session.

In Atlas Studio, a local SQLite store holds the measurement caches, while recovery records live in a separate JSON ledger that is replaced atomically on each write. A conceptual stage lifecycle looks like this:

[figure:deterministic-pipeline-recovery]

A cache entry is not itself proof of a usable artifact. Before reuse, the artifact must still exist and satisfy the recorded integrity and compatibility requirements. If a process fails before it records completion, a later run can rebuild the stage or reconcile the already-written artifact against its expected identity and checks.

This is also where the familiar distributed-systems distinction between execution and effects becomes useful. A database transaction cannot atomically commit both a SQLite row and a file rename as one operation. There is a failure window between publishing the file and recording that it succeeded. Treating the file system and the ledger as separate resources makes that window explicit.

For a single local worker, one practical approach is to write to a temporary file, validate it, atomically rename it on the same filesystem and then record success in the ledger. An interruption between the rename and the database commit leaves an unrecorded file. The next run can safely replace it or reconcile it. This does not provide exactly-once execution. It provides a recoverable protocol with a defined result for repeated attempts.

If multiple workers can run the same stage, they also need ownership coordination and protection against stale workers publishing after a lease expires. I would not introduce distributed execution until the workload actually needs it.

## Cache the work at the correct boundary

Caching an entire production run is convenient until one input changes. In that case, the pipeline either rebuilds too much or risks reusing output that no longer corresponds to the requested configuration.

A better boundary is the individual transformation. Audio analysis, an encoded video segment, a prepared stem and a final measurement can each have an independent cache identity. A useful key covers the content of inputs, relevant configuration, upstream artifact identities and the version of the transformation and toolchain. The path alone is insufficient: a file may change without changing its name.

Here is a deliberately small Python example for a local, single-worker transformation. It illustrates the identity and publication protocol rather than reproducing Atlas Studio's implementation. Its validator is intentionally minimal; a real media stage would inspect stream metadata, frame counts and the other properties required by its contract.

```python
import hashlib
import json
from pathlib import Path


def digest(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def stage_key(source: bytes, config: dict, version: str) -> str:
    spec = {
        "input": digest(source),
        "config": config,
        "version": version,
    }
    encoded = json.dumps(
        spec, sort_keys=True, separators=(",", ":"), allow_nan=False
    ).encode("utf-8")
    return digest(encoded)


def run_stage(source, config, version, store, ledger, transform, validate):
    key = stage_key(source, config, version)
    store = Path(store)
    store.mkdir(parents=True, exist_ok=True)
    output = store / f"{key}.bin"
    temporary = store / f"{key}.tmp"
    row = ledger.execute(
        "SELECT checksum FROM artifacts WHERE stage_key = ?", (key,)
    ).fetchone()

    if row and output.is_file():
        existing = output.read_bytes()
        if digest(existing) == row[0] and validate(existing):
            return output, True

    result = transform(source, config)
    if not validate(result):
        raise ValueError("Stage output failed validation")

    temporary.write_bytes(result)
    temporary.replace(output)
    with ledger:
        ledger.execute(
            "INSERT OR REPLACE INTO artifacts VALUES (?, ?)",
            (key, digest(result)),
        )
    return output, False
```

The example assumes an SQLite table `artifacts(stage_key TEXT PRIMARY KEY, checksum TEXT NOT NULL)`, trusted transformation code, a dedicated cache directory and one worker. The caller must pass a version that changes when relevant implementation or tool versions change. It loads bytes into memory for clarity, so it can validate the result before writing the temporary file; media files should be hashed and processed incrementally. Atomic replacement protects against exposing a partially written file to ordinary readers, not every power-loss scenario. Stronger crash durability requires appropriate filesystem synchronization and database durability settings. The example deliberately does not implement concurrent claims, a retention policy or external side effects.

If the output disappears or its digest changes, the cache is treated as invalid. If the transformation changes, its version changes the key. If a run stops after publishing the file but before recording it, the next run rebuilds it. The example does not need an agent to decide whether the same stage should run again.

## Make recovery bounded and observable

Retries are useful for transient failures. They are wasteful when an operation repeatedly encounters the same invalid input. A recovery policy should distinguish the two and persist the outcome of an attempted repair.

A missing dependency might justify stopping the run immediately. A temporary I/O failure might justify a bounded retry. A known media defect might have a specific deterministic repair, provided the preconditions hold. A defect with no supported repair should become an exception report rather than another open-ended loop.

Atlas Studio records successful and failed repair attempts and can resume interrupted work. The aim is to avoid repeating an identical repair under unchanged conditions. That does not mean a failed repair can never be attempted again: changed input, a new tool version or a revised repair strategy may make it a different attempt.

The report needs to be useful to the person or agent that receives it. A compact finding can include the affected artifact, the stage, the time range where relevant, the observed violation, previous attempts and the remaining uncertainty. These details give an investigator a bounded task rather than the entire history of the production run.

## What the token measurements actually tell me

While developing and repairing the production workflow, I recorded usage in a report covering AI-assisted development and repair operations. The aggregate was 27,414,958 input tokens and 57,332 output tokens. Of the input tokens, 463,141 were uncached, so approximately 98.31% were cached under the recorded accounting.

| Measured quantity | Tokens |
| --- | ---: |
| Input, including cached input | 27,414,958 |
| Uncached input | 463,141 |
| Cached input (difference) | 26,951,817 |
| Output | 57,332 |

These are usage observations, not a before-and-after benchmark. The report describes six completed operations, but its table aggregates them into five named groups: development and recovery, audio preparation, mixing, visual repairs, and final extension. They are not six equivalent production runs, and cached input is not the same as uncached input in pricing or provider-side processing. The total does not tell me how much money a deterministic pipeline saves, or how much faster it is. I have not established those numbers with a controlled comparison.

What the measurements do reveal is the scale of repeated context handling in an AI-assisted workflow. Where a stage already has a stable contract, that context should not be required for every execution. A local command that knows its inputs, state and acceptance rules can perform the recurring work without an automatic model call. That is a property of the execution path, not a claim that the entire creative process no longer uses AI.

A meaningful comparison would run equivalent jobs against both workflows with the same acceptance requirements and record wall-clock time, local compute, provider usage, manual review time, failed repairs and accepted outputs. Cold runs and warm-cache runs should be measured separately. Without that baseline, I prefer to report the architecture and the measured usage separately.

## Keep technical validation and approval separate

A media artifact can have the correct duration, frame count and audio measurements and still be unsuitable for publication. Visual continuity, listening quality and licensing are separate concerns. In the production tool, technical validation, visual approval, listening approval and licensing are tracked separately, rather than allowing a successful export to imply that all of them have passed.

This is the same distinction I discussed in [AI Harnesses and Deterministic Verification](/blog/ai-harnesses-and-deterministic-verification/): a machine check supplies evidence about a defined property; it does not prove that the entire result is correct.

The pipeline should be able to produce a technically valid artifact while preserving its pending approval status. An exception handler can propose a repair or investigate a new defect, but proposed changes need to re-enter the same validation path. An agent's confidence does not replace the acceptance criteria.

## The architecture I ended up with

The production command now coordinates asset discovery, recovery, deterministic repairs, audio preparation, mixing, rendering, verification, extension and reporting. Independent caches and recovery records live locally. Execution times, cache statistics, affected ranges, retry history and AI usage are recorded. The normal path does not automatically call an external AI provider. So far I have exercised the full command on synthetic test projects. The next episode will be its first real workload.

This is not a general-purpose workflow engine. It is a domain-specific pipeline whose boundaries reflect a recurring media workload. If the project changes, the contracts will need to change too. That is a maintenance cost, and it is one reason I would not start by converting every experimental task into a state machine.

My rule is to automate the stable parts first. Leave exploratory work flexible. Once a failure mode is understood, its detection can become a check; once its repair is understood and bounded, that repair can become a stage or recovery rule. The next run should inherit those improvements as code, not as instructions that another agent has to rediscover.

In [More AI Agents Doesn't Mean Better Software](/blog/more-ai-agents-doesnt-mean-better-software/), I argued that extra agents should have a distinct contribution to make. The same principle applies to recurring execution: a model call should have a decision to make that the existing software cannot make reliably on its own.

AI helped me discover the production workflow. The pipeline makes the parts I understand repeatable. I want to keep both, but I want each to own the right problem.
