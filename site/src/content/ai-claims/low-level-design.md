# Low-level design: domain, patterns and services

This is the deeper page behind [architecture.md](architecture.md). It walks the code from the inside out: the objects, the AI core that works on them, the adapters that store and fetch them, and the services that tie it together. Terms are in the [glossary](glossary.md).

## Code map

- `config/`: settings for models, prices and paths.
- `data/`: the referral CSV and the casebook (see [data/README.md](../data/README.md)).
- `steering/`: what the AI is told: rubric, vocabulary, action catalogue, signal interpretations and the decision registry.
- `src/ai_claims_investigator/domain/`: the objects and the rules a decision must satisfy.
- `src/ai_claims_investigator/core/`: pure logic with no I/O: prompts, schema, checks, reference frame, data checks, guardrail.
- `src/ai_claims_investigator/adapters/`: intake of the CSV and steering files, the casebook on SQLite, the model clients.
- `src/ai_claims_investigator/services/`: one class per investigator action or job.
- `src/ai_claims_investigator/ui/`: pages, presenters and views.
- `src/ai_claims_investigator/ports.py`, `bootstrap.py`: the model and assessment interfaces, and the one place where everything is wired.
- `tests/`: the suite, which runs without an API key.

## 1. Domain model

`domain/` holds the things the tool talks about, as small immutable objects with no I/O. I kept them immutable on purpose: a record that is never edited cannot be quietly rewritten, and "what did the AI say, on what data" always has one answer.

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 18, "rankSpacing": 28}}}%%
flowchart TB
    Notice -->|names| Case
    Case --> Signal
    Assessment -->|snapshot of| Case
    Assessment -->|new version of| Assessment
    Assessment --> AssessmentContent
    AssessmentContent --> Indicator
    AssessmentContent --> ActionChoice
    ActionChoice -->|picks from| Action
    Steering --> Action
    Steering --> RegistryEntry
    WhatIf -->|tests| Assessment
    Review -->|judges| Assessment
    ReviewDraft -->|becomes| Review
    Review -.->|relied on| WhatIf
    RegistryEntry -->|lesson from| Review
```

| Object | Why it is shaped this way |
| :-- | :-- |
| `Case`, `Signal` | One CSV row as typed values with display text prepared at intake. `source_row` defines the `fingerprint`, so "the data changed" is one comparison. Each `Signal` has a kind (flag, count, miles, ratio, gap) that drives display and checks. |
| `Notice` | A data message that names cases. Cases in a notice are never merged or dropped. |
| `Assessment` | One immutable version: status, source (batch, re-run, amendment), the version it builds on, the `input_snapshot` it read, and a `Provenance` (model, prompt version, steering version, fingerprint). Code writes provenance, never the model. A failed version has no content, only a reason. |
| `AssessmentContent` | What the model writes: level, summary, `Indicator`s, one main and at most two supporting `ActionChoice`s, what would change the view, limitations. An `Indicator` is an observation (shown from the data), an interpretation (the model's words) or a piece of missing evidence. |
| `Review`, `ReviewDraft` | A review is never updated: an amendment is a new review pointing at the latest one. It is bound to the assessment it judged. A draft is the unfinished form, tied to its assessment, and notes when it was moved to a newer one. |
| `WhatIf` | The assessment shape plus one to three `ContextNote`s: statements the investigator adds about signals. Stored apart, compared with the record, never the record. |
| `RegistryEntry` | A reviewed decision and its lesson, accepted by a named person. `relevant_to` picks nearby flag profiles and never the case's own entry, so a lesson cannot grade its own case. |
| `Steering` | The business-owned files as one object: levels, action catalogue, vocabulary, field definitions, signal interpretations, rubric, registry. Its `version` is a hash of every file. |

**Rules that always hold** ([`domain/rules.py`](../src/ai_claims_investigator/domain/rules.py)):
- A review judges the current, ready assessment (`check_review_target`). A decided case takes an amendment of the latest review, or a reopen with a reason, never a second plain review.
- A review needs a reason for the agreement, a reason for the disposition and a next action from the catalogue, and an amendment needs its own reason (`review_problems`).
- An assessment is out of date when its steering version or its fingerprint differs from today's (`assessment_state`). It is computed, never stored.
- A draft written for an older assessment must be kept or discarded before reviewing (`draft_needs_reconciliation`).
- A case's progress is a fold over its events (`fold_case_state`), so it can be rebuilt.

**Trade-off:** immutability means every re-run adds a row and every question about "the latest" needs a pointer. I accepted that for an audit trail that needs no trust.

### Decision registry: what's built and what's open

**Built.**
- Entries are governed: a lesson enters only when a named person accepts it.
- The case message carries at most three entries from the nearest flag profile, never the case's own.
- The registry is part of the steering version, so accepting a lesson puts every assessment out of date.
- Candidates come from disagreements and teaching cases, exported for a lead to review.

**Open.** How many lessons to show, similarity beyond the flags, a threshold before acceptance, and when to retire one. The evidence so far: in the on/off run (14 cases, three repeats per arm), 12 cases did not change, and C1050 (reference Medium) went to High on all three repeats once it saw the lessons from two all-four-flag High cases. Earlier, lessons from unflagged cases set C1049 up as an either/or question.

## 2. AI core

`core/` is pure logic: same inputs, same outputs, no network and no database. That is why the whole path from case to checked answer is tested with fake clients.

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 18, "rankSpacing": 28}}}%%
flowchart TB
    S[Steering] --> SP[system_prompt]
    S --> SC[assessment_schema]
    CM["case_message<br/>case, reference frame,<br/>notices, lessons"]
    Q[Question] --> G[screen_question] --> QC[qa_context]
    SP --> M{{LLMClient}}
    SC --> M
    CM --> M
    QC --> M
    M --> V[verify]
    V -->|problems| R[one repair] --> M
    V -->|ok| A[AssessmentContent]
    A --> PH[placeholder renderer]
    M --> T[tidy_answer]
```

**Case context.** The [reference frame](../src/ai_claims_investigator/core/reference_frame.py) places each numeric signal among referrals with exactly the same flags on, and among the same care type; with too few peers it says so instead of ranking. The peer gap is never ranked, because its peer group is unknown. Data notices that name the case and the nearest registry lessons go into the case message.

**Prompt.** The system prompt (`system_prompt` in [`prompting.py`](../src/ai_claims_investigator/core/prompting.py)) holds the rubric, levels, action catalogue, field definitions, interpretations and answer rules, and is identical for every case. I chose that so a provider can cache it and so that a case can only differ from another in the user message. `prompt_version` hashes the code-side parts (answer rules, schema, message layout) and is stored beside the steering version.

**Schema.** [`assessment_schema`](../src/ai_claims_investigator/core/assessment_schema.py) puts the closed sets (levels, roles, directions, catalogue actions, column names) in as enums, so strict output mode cannot produce an off-catalogue action or an unknown signal. It stays inside what both providers accept in strict mode.

**Verification** ([`verification.py`](../src/ai_claims_investigator/core/verification.py)) covers what a schema cannot say:

| Check | Failure it prevents |
| :-- | :-- |
| Main action is in the catalogue and allowed at the chosen level; at most two supporting, none repeated | Recommending "close" on a High case |
| Every flag that is on has an indicator | A flag silently ignored |
| Indicator fields and placeholders name real columns | A signal or value the case does not have |
| "What would change my view" and limitations are present | A confident answer with no stated doubt |
| Any number the model types appears in the case or the evidence | An invented or misquoted number |
| A sentence about one measure cites that measure's field | The right number under the wrong name |
| The summary stays short once filled in, and no phrase repeats | A wall of text, or "above peer average above peer average" |

Problems go back to the model once, as plain sentences. A second failure is saved as a failed assessment, never as a partial one.

**Placeholders and grounded numbers.** The model writes `{{field}}` and the renderer fills it from the assessment's own snapshot, so a value cannot be misquoted and a case cannot borrow another's numbers. Observations are rendered by code straight from the field.

**Data checks, guardrail, Q&A.** [`data_checks.py`](../src/ai_claims_investigator/core/data_checks.py) raises notices from four objective rules (shared claim number, impossible value, future claim date, near-duplicate referral). [`guardrail.py`](../src/ai_claims_investigator/core/guardrail.py) refuses a question that tries to change the assistant's rules, reach files or keys, or ask for something unrelated, with a fixed sentence and no model call. [`qa_context.py`](../src/ai_claims_investigator/core/qa_context.py) builds the assistant's context from one case only (record, assessment, review, notices, recent messages) and tidies the answer: action ids become labels, flag values lose doubled brackets.

**Trade-off:** I put judgement in the model and facts in code. The checks cannot tell whether the reasoning is right, only that the answer is complete, grounded and in the allowed vocabulary.

## 3. Adapters and the casebook

`adapters/` is everything that touches the outside world, behind interfaces the rest of the code owns.

| Pattern | Where | What it buys |
| :-- | :-- | :-- |
| Port and adapter | [`ports.py`](../src/ai_claims_investigator/ports.py): `LLMClient`, `AssessmentProducer`; `AnthropicClient`, `OpenAIClient` | A third provider is one new class. Tests use fakes. |
| Error translation | Each client raises only `LLMUnavailable`, `LLMQuotaExhausted` or `LLMRequestRejected`, with fixed wording | No SDK exception or provider text reaches the screen |
| Strict intake | `QueueLoader` reads the CSV (header must match the schema; bad rows are reported together; nothing is dropped). `SteeringLoader` validates each file, cross-checks them against each other and the CSV schema, and hashes them into the version | Bad data or a bad rule file fails at load, not mid-review |
| Facade over repositories | `Casebook` composes one repository per table group in `records/` | Services see one small interface; each repository owns its tables |
| Append-only log and projection | `events` plus the `case_state` table | An audit trail, and a read model that can be rebuilt |

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 18, "rankSpacing": 28}}}%%
flowchart TB
    Svc[Services] --> CB[Casebook facade]
    CB --> Rec["records/<br/>one repository per table group"]
    CB --> QR[QueueReader]
    Rec --> T[(record tables)]
    Rec --> EV[(events<br/>idempotency key)]
    Rec --> CS[(case_state)]
    EV -.->|fold_case_state| RB[StateProjection.rebuild]
    RB -.-> CS
    QR --> CS
```

Every investigator-facing write is one transaction that checks the rules, writes the record, adds its audit event and updates `case_state`. The event carries an idempotency key, so a repeated click records nothing new. `case_state` is a projection: `rebuild` recomputes it from the events. Schema changes go through the `MIGRATIONS` map, one version per transaction, so a casebook that holds real work is never rebuilt. [data/README.md](../data/README.md) lists the tables.

Two details. Each operation opens its own connection and closes it (WAL mode lets readers carry on beside a writer), and a screen that needs many records opens one shared connection for the whole read. And there is exactly one place the record is not append-only: a demonstration helper that removes the prepared assessments of cases nothing else depends on, and records that it did.

**Trade-off:** SQLite gives me real transactions with no server, at the price of one writer at a time. Services see only `Casebook`, so Postgres would replace it behind the same interface.

## 4. Services

Each investigator action, and each background job, is one service class. They compose core logic with the casebook and know nothing about widgets.

| Service | Job |
| :-- | :-- |
| `QueuePreparation` | Assess the cases that need it, record the run and its spend, rebuild pattern groups |
| `ModelAssessmentProducer` | Prompt, call, verify, one repair; the `AssessmentProducer` the others use |
| `CaseReviewService` | Queue, open a case, drafts, record, amend, reopen, re-assess, case lookup |
| `AssistantService` | Guardrail, save the question first, answer from one case, tidy and save |
| `WhatIfService` | The same producer path, with the investigator's context added; stored apart |
| `PatternReviewService`, `FeedbackService` | Lower-priority groups reviewed together; reviews worth a registry lesson |
| `OverviewService`, `CaseFileExporter`, `ModelCatalog` | Counts and spend; the case file; which models can be used now |

**Preparation lock and stop rules.** Runs never overlap: `QueuePreparation` takes a non-blocking lock, and a second caller gets `PreparationInProgressError`. The same lock guards the demo helper. A provider that rejects the request or has no credit stops the run at once. A provider that is unavailable stops it after three in a row. None of these is saved as a failed assessment: the cases stay waiting, and the run result says why it stopped.

**Failure handling.** A verification failure after the repair is saved as a failed version with a reason, and never replaces a ready one. Provider errors, cut-off answers and unknown fields become fixed sentences, never provider text. An assistant question is saved before the model is called, so a failure leaves the question and a failed answer, and the investigator can ask again.

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 18, "rankSpacing": 28}}}%%
flowchart TB
    BS["bootstrap.build_services"] --> SET[Settings]
    BS --> QL["QueueLoader<br/>+ data checks"]
    BS --> SL[SteeringLoader]
    BS --> CBK[Casebook]
    BS --> MC[ModelCatalog]
    SET & QL & SL & CBK & MC --> SV[Services bundle]
    SV --> UI[ui pages]
    SV --> CLI[command line]
```

[`bootstrap.py`](../src/ai_claims_investigator/bootstrap.py) is the composition root: the only place that builds adapters and services, once, and hands them in. No other module keeps global state, which is why a test can swap a fake client or a temporary database in one line.

**One assessment, end to end.**
1. `QueuePreparation` picks the cases with no assessment or a failed one (and, when asked, the out-of-date ones) and starts a run.
2. For each, the producer builds the prompt from the steering and the case, calls the `LLMClient`, verifies the answer and repairs it once if needed.
3. The service saves a new `Assessment` version through the `Casebook`: the row, its event and the case state together.
4. The investigator opens the case: `CaseReviewService` reads the queue entry, the versions and any draft, and the screen shows the assessment beside the evidence.
5. A review, a question or a what-if each repeats the same pattern: rules in `domain` or `core`, one service method, one casebook write.

**Trade-off:** many small services cost some wiring and a layering test to keep them honest. I took that over one large class, because each investigator action then has one place to read.
