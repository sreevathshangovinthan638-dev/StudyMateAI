# StudyMateAI hosting

[GitHub Pages](https://sreevathshangovinthan638-dev.github.io/StudyMateAI/) · React frontend with a Render API. Pages publishes on pushes to main.

[Live demo](https://sv638-study.vercel.app) · [GitHub](https://github.com/sreevathshangovinthan638-dev/StudyMateAI) · Verified on 25 December 2026 at 390 px. Use fictional data only. Allow time for a cold start.

Vercel Hobby serves the compiled frontend. Render Free runs Django at https://sv638-study.onrender.com/api. Render Free PostgreSQL with isolated roles and databases on a shared instance. Scheduled expiry 24 January 2027 at 20:45 IST. Migrate before expiry or recreate and reseed on a free service. For Render use app as the Docker root and /healthz for readiness.

Set DATABASE_URL to the private TLS PostgreSQL URL, DJANGO_SECRET_KEY to a unique random secret and FRONTEND_ORIGIN to the exact HTTPS frontend origin without a trailing slash. CLOUD_DEMO=1 is set in Docker. RENDER_EXTERNAL_HOSTNAME is supplied by Render. Keep all credentials server-side. The health probe checks a database query.

For Vercel Hobby use app as root, Vite, Node 24, npm ci and npm run build. Set only VITE_API_URL to the API origin followed by /api. Never publish the legacy CampusBite tree or development databases. Test with fictional registrations only. Create staff privately with createsuperuser. Confirm a protected request is rejected before login and repeat after login. Check CORS and a full workflow in the README before reporting a live URL.

Leave LLM_URL unset for offline exercises. Only use a verified no-billing endpoint with LLM_MODEL and LLM_KEY. The app limits provider calls to ten per user per hour per process and 500 output tokens. This cache resets on restart.

## Data relationships

User → Conversation → Message, Task, Preference and Chunk


## Verification

3 local tests passed. Offline coding response, document upload, Notes, Quiz and task completion. JWT login, anonymous rejection and CORS passed. [Mobile preview](app/mobile.png).
