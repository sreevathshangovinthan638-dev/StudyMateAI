# StudyMateAI

[GitHub Pages](https://sreevathshangovinthan638-dev.github.io/StudyMateAI/) · React frontend with a Render API. Pages publishes on pushes to main.

[Live demo](https://sv638-study.vercel.app) · [GitHub](https://github.com/sreevathshangovinthan638-dev/StudyMateAI) · Verified on 25 December 2026 at 390 px. Use fictional data only. Allow time for a cold start. [Verification](PROJECT_STATUS.md)

Study from indexed documents, plan sessions and practice interview skills.

![Verified local screen](app/preview.png)

## Local setup

Use Python 3.14 and an isolated environment. From the repository root run the following in PowerShell.

```powershell
cd app
python -m venv .venv
.venv/Scripts/Activate.ps1
python -m pip install -r requirements.txt
python -c "import secrets,pathlib; p=pathlib.Path('.privatekey'); p.exists() or p.write_text(secrets.token_hex(48))"
npm ci
python manage.py migrate
python manage.py test
npm run build
python manage.py createsuperuser
python manage.py runserver 127.0.0.1:8004 --insecure
```

Use Node 24. In another terminal in app run `npm run dev -- --host 127.0.0.1` and visit http://127.0.0.1:5177. The admin site is http://127.0.0.1:8004/admin/. The insecure flag only serves local admin assets during development.

For PostgreSQL create database **study** and set PGUSER, PGPASSWORD, PGHOST and PGPORT before migrating. Tests need database creation rights. Without PGPASSWORD or the local ignored .privatepg file a fresh checkout uses SQLite for evaluation. Never commit keys, database files or uploaded user material. The API uses POST /api/register, POST /api/login and GET or POST /api/work with a bearer token. Access expires after 45 minutes. Sign in again to continue.


## Walkthrough

Upload the example text. Ask about photosynthesis in Notes and Quiz. Schedule a task and mark it done. Enable recent context only if desired. Clear history to erase library, messages and memory. Tasks remain.

## Architecture

```mermaid
flowchart LR
  React --> Axios --> DRF --> PostgreSQL
  DRF --> JWT
  Admin --> PostgreSQL
```

## Workflow

```mermaid
flowchart TD
  N0["Document"] --> N1["Vector search"] --> N2["Tutor"] --> N3["History"] --> N4["Tasks"]
```

## Design and data

Offline mode requires no key. To use an OpenAI-compatible service, set LLM_URL to the complete chat completions endpoint, LLM_MODEL to an installed model and optionally LLM_KEY on the server. A local compatible server can run on loopback. Enabling a remote service sends the question and up to three document excerpts, plus preferences and up to six recent messages if memory is enabled. Use only authorized study material.

Documents are limited to 4 MB and 80 pages. Text is truncated at 80,000 characters and split into overlapping passages. Each passage has a normalized 16,384-dimensional sparse hashing vector. Similarity uses a dot product. This small-library design scans user-owned vectors in memory. The screen displays the most recent 60 messages.

See [project status](PROJECT_STATUS.md) for verification boundaries and remaining work.

## Follow-up verification

Open Practice with offline feedback for coding and aptitude answer checks or keyword and length guidance on interviews, placement, English and discussion. This is formative feedback. Tests cover all six modes, timetable completion, preferences, erasure and document quizzes.
