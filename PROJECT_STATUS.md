# StudyMateAI · verification

[Live demo](https://sv638-study.vercel.app) · [GitHub](https://github.com/sreevathshangovinthan638-dev/StudyMateAI) · Verified on 25 December 2026 at 390 px. Use fictional data only. Allow time for a cold start.

Offline coding response, document upload, Notes, Quiz and task completion. JWT login, anonymous rejection and CORS passed. [Hosting guide](DEPLOYMENT.md)

Recovered Conversation and Message from the local StudyMateAI assistant. Existing databases and credentials were not imported.

## Evidence

3 automated test methods passed locally. PostgreSQL 18 and Vite production build passed. [Browser capture](app/preview.png).

Private document isolation, note extraction, cross-user erase protection and mocked provider response. Edge submitted a coding prompt and displayed the offline answer.

## Remaining verification and limitations

Actual LLM responses, microphone and speaker checks, learning-quality evaluation and scalable vector indexing. Local mode returns extracts and rule-based practice. The vector store is a PostgreSQL JSON field with application-side similarity search. Treat any feature outside the listed checks as unverified. GitHub Actions is configured separately from local validation.

## Resume description

Developed a study assistant with per-user sparse-vector retrieval, optional chat provider, task tracking and explicit memory controls.

## Follow-up verification

Open Practice with offline feedback for coding and aptitude answer checks or keyword and length guidance on interviews, placement, English and discussion. This is formative feedback. Tests cover all six modes, timetable completion, preferences, erasure and document quizzes.

