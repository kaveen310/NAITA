# NAITA Official Digital Portal (Sri Lanka)

Full-stack web application for the **National Apprentice and Industrial Training Authority (NAITA)**, Sri Lanka — built with React, Vite, Tailwind CSS, Node.js, Express, and SQLite.

## Key Capabilities
- **Public Multilingual Portal (English / Sinhala / Tamil):** Courses catalog, interactive Sri Lanka district & training centre map, AI Career Advisor (`/api/ai/recommend`), governance profiles with verification ticks, news, and downloads.
- **Online Course Registration & Official PDF Form:** 10-step registration wizard generating a tracking reference number, district office routing, and a mandatory downloadable **Official Application PDF** (`/api/applications/:ref/pdf`) featuring the Sri Lanka Government Coat of Arms, NAITA Seal, uppercase English particulars (email preserved), signature/date blocks, and local post instructions.
- **Staff & District Student Manager Portal (`/admin/login`):** RBAC-protected dashboard with Super-Admin dynamic Role & Portal Area permissions editor, District Student Manager scoping, student management, governance/profile image uploads, live portal statistics, and audit logging.

## Local Setup & Commands

```bash
# 1. Copy environment template and configure secrets
cp .env.example .env

# 2. Install dependencies
npm install && npm --prefix client install && npm --prefix server install

# 3. Development mode (client + server)
npm run dev

# 4. Production build & automated test suite
npm run build
npm test

# 5. Start production server
npm start
```

## Pushing to GitHub & Hosting Notes

1. Initialize and push this folder to your GitHub repository:
   ```bash
   git init
   git branch -M main
   git add .
   git commit -m "Initial commit: NAITA Official Digital Portal"
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. **Hosting from GitHub:** Because this portal includes an Express API, SQLite database, file uploads, AI advisor, and server-side Official PDF generation, **static-only GitHub Pages (`github.io`) cannot execute the backend**. Connect your GitHub repository to any Node.js or Docker host using the included `Dockerfile`:
   - **Render / Railway / Fly.io / Google Cloud Run:** Deploy directly from your GitHub repo (`Dockerfile` exposes port `8080`, builds both `client/dist` and `server/dist`, and serves everything from one URL).
   - Configure `JWT_SECRET`, `CORS_ORIGINS`, `NODE_ENV=production`, and persistent disk storage mounted at `/app/server/data` and `/app/server/uploads`.
