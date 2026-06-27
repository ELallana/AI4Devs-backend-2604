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
npm run dev              # Development with ts-node-dev (hot reload)
npm run build            # Compile TypeScript to dist/
npm start                # Run compiled code (requires build first)
npm test                 # Run all unit tests (27 tests)
npm run test:watch       # Run tests in watch mode
npm run test:coverage    # Generate coverage report (96.96% coverage)
npm run test:verbose     # Run tests with verbose output
npm run test:services    # Run only service tests
npm run test:controllers # Run only controller tests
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

**Backend:**
- Jest with ts-jest preset and jest-mock-extended (`jest.config.js`)
- Comprehensive unit test suite with **27 tests** (**96.96% coverage**)
- Tests located in `backend/tests/` directory (centralized structure)
- Test organization:
  - `tests/services/` - Service layer unit tests (100% coverage)
    - `positionService.test.ts` - 8 tests for GET /positions/:id/candidates
    - `applicationService.test.ts` - 9 tests for PUT /applications/:id/stage
  - `tests/controllers/` - Controller layer unit tests (93% coverage)
    - `positionController.test.ts` - 5 tests for position endpoints
    - `applicationController.test.ts` - 5 tests for application endpoints
  - `tests/fixtures/` - Reusable test data (candidates, positions, applications)
  - `tests/mocks/` - Prisma mock factory using jest-mock-extended
- **Dependency injection pattern:** Services accept PrismaClient as parameter
- All tests use mocked Prisma (no real database needed)
- **Fast execution:** ~3 seconds for full test suite
- Coverage report available in `backend/coverage/`

**Coverage Summary:**
```
File                       | % Stmts | % Branch | % Funcs | % Lines
---------------------------|---------|----------|---------|----------
All files                  |   96.96 |    86.66 |     100 |   96.29
 application/services      |     100 |      100 |     100 |     100
 presentation/controllers  |   93.33 |       75 |     100 |   91.66
```

**Frontend:**
- Custom Jest config referenced but standard CRA test setup
- No tests currently implemented

**Run tests in each workspace independently**

## API & Data Model

**Main entities:** Candidate, Position, Company, Employee, Interview, Application, InterviewFlow
- Full OpenAPI spec: `backend/api-spec.yaml`
- API documentation: `docs/backend/rest.md`
- Development tickets: `docs/backend/tickets.md`
- Seed data creates sample companies, positions, and interview flows (`backend/prisma/seed.ts`)

**Implemented API Endpoints:**
- `GET /` - Health check
- `POST /candidates` - Create new candidate
- `GET /candidates/:id` - Get candidate by ID
- `GET /positions/:id/candidates` - Get all candidates for a position with scores
- `PUT /applications/:id/stage` - Advance application to next interview step
- `POST /upload` - Upload CV/resume files

**Base URL:** `http://localhost:3010`

## Known Quirks

1. **Prisma schema location:** Non-standard path configured in root `package.json`:
   ```json
   "prisma": { "schema": "backend/prisma/schema.prisma" }
   ```
2. **No infrastructure directory** despite being mentioned in README - database code is in Prisma migrations
3. **CORS configured** to allow only `http://localhost:3000`
4. **File uploads:** Multer configured for CV uploads to `uploads/` directory
5. **Global Prisma client:** Backend attaches `prisma` to Express `Request` object via middleware
6. **Dependency injection:** Services accept PrismaClient as parameter for testability (refactored)
