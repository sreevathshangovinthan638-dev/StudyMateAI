# StudyMateAI · master implementation guide

[Overview](README.md) · [Architecture](#architecture) · [Setup](#local-setup) · [Checks](#checks) · [Release](#release) · [Source map](#source-map)

Study from indexed documents, plan sessions and practice interview skills.

**Reference revision** [92d384a4](https://github.com/sreevathshangovinthan638-dev/StudyMateAI/tree/92d384a4d2cb8ca6afbe0824a417a999b3634655) · React · Vite · Django REST · PostgreSQL

## Reproduce the reference

Use Git and PowerShell in a new directory. The optional detached checkout reproduces the source before this manual was added. Keep the guide open on main. For active development skip the checkout and create a branch.

```powershell
git clone https://github.com/sreevathshangovinthan638-dev/StudyMateAI.git
cd StudyMateAI
git checkout --detach 92d384a4d2cb8ca6afbe0824a417a999b3634655
```

Use an isolated environment. Python requirements are not a full dependency lock. Record working versions with `python -m pip freeze`. 

## Implementation order

1. Extract text, split it into passages and store sparse vectors by owner.
2. Rank excerpts against the question. Start with offline responses before enabling optional context or providers.
3. Test practice, scheduling and erasure. Confirm a second user cannot retrieve the first library.

Follow requests from [React](app/main.jsx) through [routing](app/server/urls.py), [authentication](app/core/base.py), [handlers](app/core/views.py) and [models](app/core/models.py).

- Domain models include Conversation, Message, Chunk, Task, Preference. Apply migrations in order.
- Use the React request payloads as examples. The workspace dispatches on `action`. Handlers include upload, ask, practice, task, done, memory, erase. Role and project settings restrict availability.
- Request the workspace without credentials and expect HTTP 401. Register a fictional user, log in and repeat with the returned bearer token. Keep tokens out of the repository.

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

## Checks

- [test_provider](app/core/test_provider.py)
- [test_private](app/core/tests.py)
- [test_practice_and_schedule](app/core/tests.py)

**Recorded checks** — Private document isolation, note extraction, cross-user erase protection and mocked provider response. Edge submitted a coding prompt and displayed the offline answer.

**Public smoke test** — Offline coding response, document upload, Notes, Quiz and task completion. Repeat at 390 px and compare [desktop](app/preview.png) and [mobile](app/mobile.png) previews. Record the commit, inputs, expected output and actual result.

**Limitations and open checks** — Actual LLM responses, microphone and speaker checks, learning-quality evaluation and scalable vector indexing. Local mode returns extracts and fixed practice prompts. The vector store is a PostgreSQL JSON field with application-side similarity search.

## Release

1. Run the local tests above. [Application CI](.github/workflows/verify-app.yml) and [Pages](.github/workflows/pages.yml) run independently. A successful static deployment alone cannot verify the backend.
2. Build with npm ci and the repository base path in [pages.yml](.github/workflows/pages.yml). For a fork change the base path, VITE_API_URL and menu URL where present. Update allowed origins in Django. Verify /healthz and sign-in.
3. Follow [deployment settings](DEPLOYMENT.md). Replace original account names and service addresses in a fork. Keep secrets outside Git and use fictional inputs only.
4. Open [the demo](https://sreevathshangovinthan638-dev.github.io/StudyMateAI/) and repeat the walkthrough. If a release fails, redeploy the last passing revision and compatible configuration. Back up data before migrations. Code rollback alone cannot undo database changes.

## Passkey pilot

The [private Worker implementation](cloudflare/passkey-pilot/README.md) was tested separately on 27 December 2026 using virtual authenticators and a fictional account. The D1 snapshot was refreshed to 100 application and Django rows. It does not continuously synchronize. The public UI still uses Django authentication. Keep Render active until feature and recovery parity are established.

## Storage and migration

Cloudflare D1 `sv638-study` contains a 25 December 2026 snapshot of 91 rows from Render PostgreSQL excluding active sessions. It does not receive live writes. Recreate locally without production data or cloud credentials.

Keep PostgreSQL active until a replacement supports access controls, atomic writes and concurrency. Compare a separate copy and reconcile new writes at cutover.

## Troubleshooting

For a blank page check the repository base path and JS response. For failed login check the API origin, CORS, migrations and token age. For missing demo data check the selected database.

## Source map

Keep the following tracked files in their relative locations.

- [.github/workflows/pages.yml](.github/workflows/pages.yml)
- [.github/workflows/verify-app.yml](.github/workflows/verify-app.yml)
- [app/.dockerignore](app/.dockerignore)
- [app/.gitignore](app/.gitignore)
- [app/.vercelignore](app/.vercelignore)
- [app/Dockerfile](app/Dockerfile)
- [app/core/__init__.py](app/core/__init__.py)
- [app/core/admin.py](app/core/admin.py)
- [app/core/apps.py](app/core/apps.py)
- [app/core/base.py](app/core/base.py)
- [app/core/documents.py](app/core/documents.py)
- [app/core/migrations/0001_initial.py](app/core/migrations/0001_initial.py)
- [app/core/migrations/__init__.py](app/core/migrations/__init__.py)
- [app/core/models.py](app/core/models.py)
- [app/core/practice.py](app/core/practice.py)
- [app/core/test_provider.py](app/core/test_provider.py)
- [app/core/tests.py](app/core/tests.py)
- [app/core/views.py](app/core/views.py)
- [app/example.txt](app/example.txt)
- [app/index.html](app/index.html)
- [app/main.jsx](app/main.jsx)
- [app/manage.py](app/manage.py)
- [app/package-lock.json](app/package-lock.json)
- [app/package.json](app/package.json)
- [app/requirements.txt](app/requirements.txt)
- [app/server/__init__.py](app/server/__init__.py)
- [app/server/asgi.py](app/server/asgi.py)
- [app/server/settings.py](app/server/settings.py)
- [app/server/urls.py](app/server/urls.py)
- [app/server/wsgi.py](app/server/wsgi.py)
- [app/start.sh](app/start.sh)
- [app/theme.css](app/theme.css)
- [app/vercel.json](app/vercel.json)
- [app/vite.config.js](app/vite.config.js)
