# StudyMateAI hosting

Use a separate free Neon PostgreSQL database and role per app. Do not reuse local credentials. For a Render Free Docker web service set root to app, Dockerfile to ./Dockerfile and health path to /healthz. The container runs migrations and collects static assets before Gunicorn. Use a free workspace with no payment method or automatic billing. Do not upgrade when quota is exhausted.

Set DATABASE_URL to the private TLS PostgreSQL URL, DJANGO_SECRET_KEY to a unique random secret and FRONTEND_ORIGIN to the exact HTTPS frontend origin without a trailing slash. CLOUD_DEMO=1 is set in Docker. RENDER_EXTERNAL_HOSTNAME is supplied by Render. Keep all credentials server-side. The health probe checks a database query.

For Vercel Hobby use app as root, Vite, Node 24, npm ci and npm run build. Set only VITE_API_URL to the API origin followed by /api. Never publish the legacy CampusBite tree or development databases. Test with fictional registrations only. Create staff privately with createsuperuser. Confirm a protected request is rejected before login and repeat after login. Check CORS and a full workflow in the README before reporting a live URL.

Leave LLM_URL unset for offline exercises. Only use a verified no-billing endpoint with LLM_MODEL and LLM_KEY. The app limits provider calls to ten per user per hour per process and 500 output tokens. This cache resets on restart.

## Data relationships

User → Conversation → Message, Task, Preference and Chunk

## Verification

Local validation passed 3 test methods. See [mobile capture](app/mobile.png). Hosting and database access must be confirmed separately.
