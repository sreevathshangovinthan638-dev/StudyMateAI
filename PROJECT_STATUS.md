# StudyMateAI · local validation

**In progress.** [GitHub](https://github.com/sreevathshangovinthan638-dev/StudyMateAI) · Local execution only · Hosted deployment pending.

Recovered Conversation and Message from the local StudyMateAI assistant. Existing databases and credentials were not imported.

## Evidence

2 automated test methods passed locally. PostgreSQL 18 and Vite production build passed. [Browser capture](app/preview.png).

Private document isolation, note extraction, cross-user erase protection and mocked provider response. Edge submitted a coding prompt and displayed the offline answer.

## Remaining verification and limitations

Actual LLM responses, microphone and speaker checks, learning-quality evaluation and scalable vector indexing. Local mode returns extracts and fixed practice prompts. The vector store is a PostgreSQL JSON field with application-side similarity search. Treat any feature outside the listed checks as unverified. GitHub Actions is configured separately from local validation.

## Resume description

Developed a study assistant with per-user sparse-vector retrieval, optional chat provider, task tracking and explicit memory controls.
