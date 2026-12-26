# Source copy for the two new flagships

This is Joel's own text. Use it as written. Every other page's copy comes from the matching HTML file in the parent folder
(`../finsights.html`, `../data-engineering.html`, and so on), also as written.

## AI Claims Investigator
Full title: AI Claims Investigator: LLM Triage and Review for Insurance Fraud Investigators

Summary: An AI-first case review product for long-term care fraud teams. An LLM triages each case in the fraud engine's daily queue with a risk level, recommended next actions and an explanation grounded in the evidence, and the investigator questions it, overrules it and decides. Built in Python with the Claude and OpenAI APIs, NiceGUI and SQLite, and deployed live on Render.

- Product Discovery: Ran five rounds of tough requirements questioning (34 questions), which became 45 recorded design decisions. Reframed the product as triage of an already-suspicious queue instead of re-detection, and replaced "bulk clear" with lean group review and random spot checks.
- Schema-Enforced LLM Pipeline: Typed steering objects generate the prompt, the JSON schema and the checks from one source, so they can't drift apart. Constrained decoding on Anthropic and OpenAI limits every decision to a fixed answer set: 11 action IDs and 15 closed-set fields.
- Verification and Repair: Code checks each answer after it's generated: actions must fit the risk level, placeholders must resolve and no number may be invented, with one automatic repair before an explicit failure. All 251 assessment calls returned a valid, checked result, about 10% after one repair.
- Domain Steering: Turned 8 public regulatory and industry sources (CMS, HHS OIG, the Coalition Against Insurance Fraud) into 6 editable steering files: vocabulary, data dictionary, action catalog, interpretation, rubric and decision registry. Each interpretation is marked as sourced or assumed, so analysts can steer the AI without code changes.
- Queue Intelligence: Compares each signal against referrals with the same flags, so a value reads in context instead of in isolation. Lower-priority cases with matching profiles are grouped for review with seeded spot checks, and data problems such as a shared claim number become notices for the data team, not fraud findings.
- Investigator Workspace: A case-level AI assistant can escalate to a deeper model when a question needs more reasoning. What-if tests run through the same pipeline but are stored apart from the official record, and the investigator records a verdict, disagreement reasons and a disposition that only a human can set.
- Audit and Learning Loop: A versioned casebook keeps an append-only event trail, fingerprints the case data and steering so outdated assessments are flagged, and logs tokens and spend per call. Investigator disagreements become lessons that a lead approves and the AI sees on similar cases.
- Evaluation, Cost and Deployment: A full live re-run of the queue cost $0.10 with one repair. A feature on/off test made 84 calls with 0 failures, using repeated runs to separate real effects from model noise, and scaling is estimated at about $70 per 100,000 cases with batching and caching. Ports-and-adapters architecture, 600+ tests, Docker, and a password-protected deployment.

Links: live demo https://ai-claims-investigator.onrender.com (password protected). The repository is private: do not link it.

## Fundtrail
Full title: Fundtrail: Bitcoin Flow Analytics on an AWS Lakehouse

Summary: Fundtrail turns the public Bitcoin ledger into something a person can investigate. It reads a 2.2 TB public source, builds a year of payments into a Spark and Iceberg lakehouse, groups addresses with graph algorithms, and lets you follow money from payment to payment in a web app that shows the evidence behind each answer.

- Ledger-Scale Lakehouse: Built an Apache Iceberg lakehouse over the 2.2 TB AWS Open Data Bitcoin source, read in place. A full year is 1.11 billion rows of transactions, inputs and outputs in 27.7 GB, backed by all-history indexes of 1.50 billion transactions and 1.57 billion addresses.
- Spark Processing Design: Cut 100 GB of nested Parquet to 14.3 GB over a 180-day build by pruning columns and replacing text hashes with 64-bit keys, so following money becomes an integer join. Jobs use range partitioning, sorted files, broadcast semi-joins, adaptive shuffle sizing and S3 checkpoints, so losing a spare-capacity executor costs one round and not the whole job.
- Graph Clustering at Scale: Grouped 68.8 million addresses into 7.5 million groups from 103.5 million co-spend links. Plain label propagation had not converged after 20 rounds, so I replaced it with graph contraction plus union-find. On the 180-day graph that shrank 43.9 million edges to under 1 million, finished in 2 rounds and used about a quarter of the compute.
- Incremental Graph Updates: Designed merge-only clustering in which every join is a permanent event with the transaction that caused it. New days update the groups without a rebuild, CoinJoin-shaped payments are left out, and joins between two large groups wait for review. A from-scratch recount compared 35.9 million addresses and found no differences.
- Money Tracing and Exposure: Implemented forward tracing up to four payments deep with proportional (haircut) taint, which conserves value and accounts for all of it as unspent, paid in fees, past the hop limit or stopped by a rule. The same method measures value reaching other addresses from sanctions-listed ones.
- Pattern Mining: Wrote a peel-chain detector that links each payment to the one spending its remainder, narrowing 5.2 million chains to 24,474 with round or equal amounts. A second search finds addresses that one payer paid the same amount on identical days, then repeats itself on 200 shuffled calendars to show how often chance alone would produce a match.
- Investigation Product: Built a Next.js app for looking up any address or transaction, exploring money flows between groups, tracing funds, and comparing daily activity across 365 days. Charts explain how to read them, and outside names always carry their source.
- AWS and Data Stack: Python, PySpark, SQL, Apache Iceberg, Parquet, dbt, Amazon EMR Serverless, Athena, AWS Glue Data Catalog, S3, Lambda, Step Functions, ECS, EventBridge Scheduler, IAM, CloudWatch, Terraform, Next.js, React, TypeScript, GitHub Actions with OIDC.
- Reliable Releases: Orchestrated runs with a 40-state Step Functions workflow and a write-audit-publish gate of 26 data checks, tested against 16 deliberately damaged copies of a real day. The site reads one versioned release, and in a drill the rollback took 6 seconds and passed all 20 known-answer checks. Compute stops between runs, leaving about $4.24 a month in storage.
- Performance Engineering: Served lookups straight from sorted Parquet on S3 with no database. In a test of 2,000 random lookups none failed, with medians of 420 to 503 ms for transactions and 506 to 694 ms for addresses. Main pages load at a median of 89 to 204 ms and a large group page in 494 ms. More than 3,200 Python tests and about 990 TypeScript tests cover the system.

Links: none are public. The site and the repository are both private. Never print a 127.0.0.1 address or a repository URL for it.

## Real data used in the visuals

FinSights answer, from the production query log on 1 August 2026 (Claude Haiku 4.5, 11,535 input tokens, 265 output tokens, 8.2 s, $0.0129):

Question: What was Microsoft revenue in 2022?
Answer: Based on the provided SEC filing data, Microsoft's total revenue for fiscal year 2022 was USD 198.3 billion. This represented an 18% increase compared to fiscal year 2021, driven by growth across each of the company's three segments: Intelligent Cloud, Productivity and Business Processes, and More Personal Computing.
Sources: [1] Fiscal Year 2022 Total Revenue and Growth, KPI Snapshot. [2] Microsoft Cloud Revenue and Segment Performance, MSFT, FY 2022, Item 7: MD&A

Debate, one recorded run on the motion "Should teachers get tenure?". Panel mean 8.38 for, 7.56 against.
For (gpt-oss-20b), round 2: "tenure does not eliminate performance reviews; it merely requires that any removal be justified with documented evidence"
Against (gemma-4-e4b), round 1: "when applied to the K-12 setting, where the entry point is mass and the service is immediate, tenure ceases to be a shield and becomes a barrier"
Scores (for judge 1, for judge 2, against judge 1, against judge 2): logical 9.0 9.0 8.0 8.0; factual 7.0 7.0 5.0 6.0; rhetorical 9.0 9.0 9.0 8.0; audience 9.0 8.0 8.5 8.0
