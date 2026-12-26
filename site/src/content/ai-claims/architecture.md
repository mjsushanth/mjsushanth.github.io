# Architecture


## Principles
These are the principles that I fixed my product philosophy on. **The AI does the reading, and the investigator does the deciding.** Everything the AI says can be checked against the evidence, and everything the investigator decides is on record.

| Principle | In practice |
| :-- | :-- |
| 1. Evidence first | The investigator sees the data before, and beside, the AI's reading of it. |
| 2. Steering | What the AI is told lives in plain files the business owns and can read: the rubric, the meaning of each signal with its sources, the vocabulary, the action catalogue and the lessons from past decisions. Changing a rule changes the AI, and every assessment records which version of the rules it used. |
| 3. Bounded reasoning | The model reasons freely, but answers in a fixed shape: catalogue actions, controlled vocabulary, values filled in from the record, limitations stated. Code checks every answer before it is saved. |
| 4. Recommendation, not decision | The AI proposes a level and a next step; it never acts. |
| 5. Interaction and control | The investigator can ask, re-assess, test a what-if, decide, amend and teach, at every step. |
| 6. Complete trace | Every step leaves a record that a reviewer, an auditor or a future model can read. |

## 1. Scope

- **User:** a long-term care fraud investigator working a daily queue of referrals from an upstream rules and ML engine.
- **Core job:** AI triage. Decide which referrals need attention now, what to check first, and which can be closed with a recorded reason.
- **Evidence:** the referral CSV only (claim attributes and ten signals). No external data, documents or enrichment.
- **In scope:** queue preparation, per-case assessment, drill-down, case-level questions, what-if testing, recorded reviews, learning from reviews.
- **Out of scope:** auth, multiple users, deployment, sending requests to other systems, a general-purpose agent. The business assumptions are in [assumptions.md](assumptions.md).

## 2. Structure

> **The design at a glance**
> - **Domain model** (immutable, versioned records). `Case`, `Signal`, `Assessment`, `Conversation` and `Review` are the primary entities. `Steering`, `RegistryEntry`, audit events and pattern groups extend them. Records are never edited: a re-assessment or an amendment adds a new version.
> - **Casebook** (facade over repositories). One `Casebook` object is the only way into storage. Behind it, one repository per table group (cases, assessments, reviews, conversations, what-ifs, runs, events) owns its SQL. Every write is one transaction that saves the record, its audit event and the case's state together.
> - **Adapters at the edges** (ports and adapters). Intake turns the CSV and steering files into validated `Case` and `Steering` objects at load. The Anthropic and OpenAI clients sit behind one `LLMClient` port and turn every provider error into one of three plain failures.
> - **AI core is pure logic** (functional core, I/O at the shell). Prompt assembly, the strict output schema, the answer checks with one repair, the reference frame, the data checks and the guardrail are plain functions with no I/O, so the whole AI path is tested with fake models.
> - **One service per job** (application services). Queue preparation, case review, assistant, what-if, pattern review and feedback each combine the core, the casebook and a model client for one investigator action.
> - **One place wires it all** (composition root). `bootstrap.py` builds every adapter and service once and hands them in. A layering test stops any package from reaching past the ones it may use.
>
> The full walk-through is in [low-level-design.md](low-level-design.md), about ten minutes.

The "services" below are Python classes in that one process, not separately deployed services.

```mermaid
---
config:
  flowchart:
    nodeSpacing: 14
    rankSpacing: 24
    padding: 6
---
flowchart TB
    Inv((Investigator)) <--> UI
    subgraph UI["Web UI"]
        direction LR
        Ov[Overview<br/>spend · runs] ~~~ Qu[Queue<br/>bands · search] ~~~ Cs[Case<br/>evidence · assessment] ~~~ As[Assistant<br/>Look deeper] ~~~ Rv[Review<br/>draft · record]
    end
    subgraph SV["Services · one per job"]
        direction LR
        Prep[Queue<br/>preparation] ~~~ CR[Case<br/>review] ~~~ AS[Assistant] ~~~ WI[What-if] ~~~ FB[Feedback<br/>lessons]
    end
    subgraph AD["Adapters · I/O"]
        direction LR
        LLM[LLM clients<br/>Anthropic · OpenAI] ~~~ CB[Casebook facade<br/>repositories · events] ~~~ IN[Intake<br/>CSV · steering]
    end
    subgraph CORE["AI core · no I/O"]
        direction LR
        G[Guardrail] ~~~ Ctx[Context<br/>comparisons<br/>notices · lessons] ~~~ P[Prompt<br/>strict schema] ~~~ V[Checks<br/>one repair]
    end
    subgraph DOM["Domain"]
        direction LR
        D1[Case · Signal<br/>Notice] ~~~ D2[Assessment<br/>versions] ~~~ D3[Review<br/>rules] ~~~ D4[What-if] ~~~ D5[Registry<br/>entry]
    end
    UI --> SV
    SV ==>|"ports"| AD
    SV --> CORE --> DOM
    LLM -.-> API{{Model API}}
    CB -.-> DB[(SQLite)]
    IN -.-> F[(Files)]
```

| Package | Responsibility |
| :-- | :-- |
| `domain/` | The objects the tool talks about (case, assessment, review, what-if, registry entry) and the rules a decision must satisfy |
| `core/` | Pure logic with no I/O: prompts, the output schema, answer checks, reference frame, data checks, the question guardrail |
| `adapters/` | Reading the CSV and steering files, the casebook on SQLite, the Anthropic and OpenAI clients |
| `services/` | One class per job: queue preparation, case review, assistant, what-if, pattern review, overview, feedback |
| `ui/` | Pages, presenters that shape display data, and views that draw it |
| `ports.py`, `bootstrap.py` | The model and assessment interfaces, and the one place where everything is wired together |

Each layer imports only the layers it may use, and [tests/test_layering.py](../tests/test_layering.py) enforces it.

## 3. Runtime

### How the system reasons about a case

```mermaid
flowchart LR
    A([Case to assess]) --> B[Context in code<br/>record · comparisons<br/>steering · lessons]
    B --> C[One model call<br/>strict schema]
    C --> D{Code<br/>checks}
    D -->|pass| E[(New version<br/>for the investigator)]
    D -->|fail| R[One repair] --> D
    D -->|fail again| F[Failed version<br/>last good kept]
```


One model call per case, not an agent loop. The context is built in code from the typed record, the comparisons and the steering; the model reasons over it and answers in a strict shape; code checks the answer before it is saved. Only new, failed or out-of-date cases are sent, so a prepared case is never paid for twice, and every version records the model, prompt, rules and data it used.

**When something fails.** Failures are rare once the steering settles. Each one is shown with its reason:

- *An assessment breaks a check twice.* During development, one run had 4 of 50 assessments fail because the model typed a number the case did not show. The case stays in "Assessment unavailable" with the reason, and any earlier good version stays current.
- *The provider fails:* no credit left, a rejected key or a provider outage. The call is saved as failed with a fixed sentence, never the provider's raw text, and preparation stops after repeated outages instead of failing every case.
- *An assistant answer is cut off or refers to a field the case does not have.* The answer shows as failed with a plain sentence, and the investigator asks again.


### The investigator's case workflow

```mermaid
---
config:
  sequence:
    mirrorActors: false
    messageMargin: 16
    boxMargin: 4
    noteMargin: 4
    actorMargin: 40
    height: 40
---
sequenceDiagram
    autonumber
    actor I as Investigator
    participant U as Case page
    box Application
        participant S as Services, AI core
        participant B as Casebook
    end
    I->>U: open queue, select a case
    U->>S: load case
    S->>B: evidence, versions, draft, thread
    B-->>S: marked in progress
    S-->>U: evidence beside assessment
    loop ask and drill
        I->>U: question or Look deeper
        S->>S: guardrail, blocked is logged only
        S->>B: question saved first
        S-->>U: answer from this case only
    end
    I->>U: agreement, reasons, action, note
    U->>S: draft saved as it changes
    I->>U: Record review
    S->>S: rules check
    alt version changed since draft
        S-->>U: keep or discard draft first
    else rules pass
        S->>B: review, event, state, one write
    end
    opt later
        I->>U: amend or reopen
        S->>B: added, never overwritten
    end
```

The investigator can question, test and overrule at every step, and nothing is overwritten. The draft survives a restart. A review is checked against the current assessment and saved with its audit event and the case's state in one write; a disagreement or teaching case becomes a candidate lesson. Amending or reopening adds to the record. At any point a what-if adds the investigator's context on up to three signals and runs the same reasoning path; it is stored apart and never replaces the assessment. If the rules or the data change, re-assessing adds a version and the review stays on the one it judged.

### Asking a question

1. The question passes a small guardrail (rule-change attempts, file or key requests, unrelated tasks). A blocked question is logged, not saved and not sent.
2. The question is saved to the case's thread before any model call, so it survives a failure.
3. The answer is built from that one case only: its record, current assessment, review, notices and the recent messages.
4. Values in the answer are filled in from the record, and action names are shown as labels.
5. The answer is saved against its question, with the model used and the fields it cited.

A **what-if** follows the assessment path with one addition: the investigator's context on up to three signals, labelled as their statements. It is stored apart and shown beside the assessment of record.

## 4. Decisions and trade-offs

| Decision | Why | Trade-off |
| :-- | :-- | :-- |
| One model call per case, with code checks around it | Each case is judged on its full record; checks catch malformed or ungrounded answers | No ensemble or second opinion; one repair attempt only |
| Fixed action catalogue and vocabulary | Recommendations can be counted, compared and audited | The model cannot propose a step outside the catalogue |
| Values filled in from the record | A number cannot be misquoted | The prompt and checks are more involved |
| Comparisons within the queue by flag combination | Like is compared with like, so a position adds information beyond the flags | Small groups give weak positions; this queue is not a population norm |
| Steering in plain files | A lead can read and change the rules without code | Any steering change, a new lesson included, puts every assessment out of date until re-run, so steering changes go out as planned releases, like code. Marking a teaching case only nominates a lesson; nothing changes until a lead accepts it into the registry |
| SQLite, behind one casebook interface | One local file, real transactions, no server | One writer at a time |
| No agent framework | The workflow is fixed and short; plain code is easier to test and explain | Multi-step tool use would need building |
| Assistant scoped to one case | Every answer is grounded in one record | Queue-wide questions are not supported yet |
| Lessons accepted by a person | Nothing changes the AI's behaviour without review | Learning is slower than automatic feedback |

**Path to scale.** Today preparation sends cases one after another, which is fine for 50 and wrong for 100,000: at a median 9.2 s per call that would take about ten days. The waiting is on the provider, not in the code (about 0.35 ms per case of work), so scaling is about how the calls are submitted, not about owning compute.

- **Nightly batch preparation.** The same selection picks new, failed and out-of-date cases. Each one becomes a request with the same prompt and schema, the batch goes to a batch inference service, and the results go through the same code checks. That service can be the model provider's batch API (half the price; 100,000 requests are about 3.6 GB of prompts, so they go as roughly 15 batches submitted together and usually finish within a few hours, 24 at most), Azure's batch deployments, or Databricks `ai_query` running over a Delta table of cases with a JSON schema for the answer. Only the failures are resubmitted as a small repair batch. Writes use one key per case, so a retried write is saved once.
- **Prompt caching.** The system prompt (rubric, catalogue, field meanings) is identical for every case, about 6,500 of its 9,100 input tokens, so after the first request it is read at a tenth of the price. For 100,000 cases this comes to roughly $70 and a few hours overnight in batch with caching, against about $200+ sent one by one. Output tokens are most of that cost, so a shorter answer schema is the next saving.
- **Where it plugs in.** A batch adapter behind the same model port; the AI core, the checks and the casebook rules do not change. The casebook moves to Postgres, comparison statistics are precomputed once per flag combination instead of per case, and a small worker pool handles urgent single cases in real time.
- **Data that must stay in our environment.** The same batch job can run where the data already lives: a Databricks workspace under Unity Catalog, or an Azure batch deployment pinned to a data zone (US or EU). Before real claims data goes to any model provider, its retention terms need a compliance check.
- **Self-hosting an open-weight model** (for example on Databricks Model Serving or an Azure ML batch endpoint, with the output constrained to the same JSON schema) parallelises the same way: the requests are batched on each GPU and spread across several GPUs, so 100,000 cases fit in one night. The total GPU time is roughly the same however it is spread, so the bill lands near the cached batch API's, before setup, monitoring and re-evaluating the model against the steering. It becomes the better choice when the data must stay in-house, when volume is steady in the tens of millions a month, or when a model fine-tuned on investigator decisions is worth the upkeep.
- **Beyond preparation:** per-investigator queues, a search index, and read-only query tools for queue-wide questions.

## 5. AI controls, verification and limits

### Verification and grounding

Every assessment passes three layers before it is saved, and each one catches what the layer before it cannot.

1. **The provider's schema, for shape.** The request carries a JSON schema built from the steering ([assessment_schema.py](../src/ai_claims_investigator/core/assessment_schema.py)). Both providers constrain the model's output to it, so every required field is present, nothing extra is added, and the level and action ids can only take values from the rubric and the action catalogue.
2. **Parsing, for structure.** [`_parse`](../src/ai_claims_investigator/services/model_assessment.py) loads the answer into frozen dataclasses (`AssessmentContent`, `Indicator` and their enums). An answer that does not load fails with its reason.
3. **Verification.** [`verify()`](../src/ai_claims_investigator/core/verification.py) goes back to the typed `Case` record and to the exact text the model was shown, and checks the answer item by item:
   - the recommended actions are allowed at the chosen risk level;
   - every flag that is on gets an explanation;
   - the answer says what evidence would change the view and what the data cannot tell;
   - every number comes from the case data, and the wording matches the value it cites;
   - the finished text reads cleanly and the summary stays short.

Each broken rule comes back as one sentence. Those sentences become the repair request and the model gets one retry; a second failure is saved as a failed version with them as its reason.

**Grounding, end to end.** The model writes case values as `{{field}}` placeholders, and code fills them in with `Case.display()`. A number the model types must appear in what it was shown, queue positions included, and `verify()` checks it. The verified answer is saved with an input snapshot, the exact `Case` it was checked against, and the screen fills values from that snapshot, so what the investigator reads is what was verified. [logs/raw_call_examples](../logs/raw_call_examples/) shows one call laid open for three cases: the request, the schema, the stored answer and the answer as rendered.

### Guarantees and tests

| Guarantee | Where it is enforced |
| :-- | :-- |
| An assessment that fails its checks after one repair is saved as failed, never as ready | [test_model_assessment.py](../tests/test_model_assessment.py) |
| A failed re-run never replaces a ready assessment | [test_casebook_assessments.py](../tests/test_casebook_assessments.py) |
| A review must judge the current ready assessment, and keeps pointing at it after a re-run | [test_rules.py](../tests/test_rules.py), [test_stale_reassessment.py](../tests/test_stale_reassessment.py) |
| A what-if never changes the assessment of record, the queue or the out-of-date state | [test_what_if_service.py](../tests/test_what_if_service.py) |
| A blocked question is not saved and not sent | [test_guardrail.py](../tests/test_guardrail.py) |
| "Out of date" is computed from the steering version and the case data, never stored | [test_stale_reassessment.py](../tests/test_stale_reassessment.py) |

The checks on every assessment:
- Every active flag is addressed, Values come from the record, and any number the model types must appear in the case, The level fits the chosen action, and Limitations and "what would change my view" are present.
- *Learning from investigators.* Every review is stored with the assessment it judged, so reviews can later measure agreement or become training data. A disagreement can become a candidate lesson in the decision registry. (Lessons as typed, governed objects.)
- Right now, The chosen lessons go into the case message beside the evidence and steering. (In-context tuning.)
- The policy on when and how much to learn from past lessons is not researched in this scope. It’s a working, human-gated memory of past decisions, used as worked examples in the prompt. Learning policy (how many, when, what’s similar, when to retire, and whether it helps) is the next research step.
- **What the checks cannot prove:** That the reasoning is 100% right. That is why every level is provisional, **every decision is the investigator's**, and disagreements feed back into the steering.
