# AGENTS.md

## Architecture

**Monorepo with separate frontend and backend:**
- `backend/`: Express + TypeScript + Prisma ORM (PostgreSQL)
  - DDD structure: `application/`, `domain/`, `presentation/`, `routes/`
  - Entry point: `backend/src/index.ts`
  - Prisma schema: `backend/prisma/schema.prisma`
- `frontend/`: Create React App + TypeScript + React Bootstrap
  - Standard CRA structure

**Each workspace has its own `package.json` and must be installed separately.**

## Setup & Database

**Required order for database setup:**
```bash
# 1. Start PostgreSQL via Docker
docker-compose up -d

# 2. Backend dependencies and DB setup
cd backend
npm install
npx prisma generate
npx prisma migrate dev
ts-node seed.ts
```

**Database quirk:** The Prisma schema has a **hardcoded connection string** at line 14:
```prisma
url = "postgresql://LTIdbUser:D1ymf8wyQEGthFR1E9xhCq@localhost:5432/LTIdb"
```
This overrides the `.env` file. If you need to change DB credentials, edit `backend/prisma/schema.prisma` directly or ensure env var expansion works.

**Database access:** MCP server `dbhub-local-postgre` is configured in `opencode.json` for direct DB queries.

## Development Commands

**Backend:**
```bash
cd backend
npm run dev          # Development with ts-node-dev (hot reload)
npm run build        # Compile TypeScript to dist/
npm start            # Run compiled code (requires build first)
npm test             # Jest (no test files currently exist)
```

**Frontend:**
```bash
cd frontend
npm start            # Dev server on http://localhost:3000
npm run build        # Production build to build/
npm test             # Jest (custom config, no tests currently)
```

**Ports:**
- Backend: `http://localhost:3010`
- Frontend: `http://localhost:3000`
- PostgreSQL: `localhost:5432`

## Code Style & Linting

**Backend:**
- ESLint with Prettier integration (`.eslintrc.js`)
- Prettier config: single quotes, trailing commas (`.prettierrc`)
- TypeScript strict mode enabled

**No pre-commit hooks or CI workflows configured.**

## Testing

**Test infrastructure exists but no test files are present:**
- Backend: Jest with ts-jest preset (`jest.config.js`)
- Frontend: Custom Jest config referenced but standard CRA test setup
- Run tests in each workspace independently

## API & Data Model

**Main entities:** Candidate, Position, Company, Employee, Interview, Application, InterviewFlow
- Full OpenAPI spec: `backend/api-spec.yaml`
- Example POST endpoint: `POST /candidates` (see README for payload format)
- Seed data creates sample companies, positions, and interview flows (`backend/prisma/seed.ts`)

**API starts at:** `http://localhost:3010/candidates`

## Known Quirks

1. **Prisma schema location:** Non-standard path configured in root `package.json`:
   ```json
   "prisma": { "schema": "backend/prisma/schema.prisma" }
   ```
2. **No infrastructure directory** despite being mentioned in README - database code is in Prisma migrations
3. **CORS configured** to allow only `http://localhost:3000`
4. **File uploads:** Multer configured for CV uploads to `uploads/` directory
5. **Global Prisma client:** Backend attaches `prisma` to Express `Request` object via middleware
