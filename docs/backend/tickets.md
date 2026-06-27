# Backend API Development Tickets

This document contains development tickets for the AI4Devs ATS backend REST API.

---

# TICKET-001: Implement GET /positions/:id/candidates endpoint

## Description
Implement a new REST API endpoint to retrieve a list of candidates for a specific position, including their current interview step and average score for that position.

## Acceptance Criteria

### Endpoint Specification
- **Method:** GET
- **Path:** `/positions/:id/candidates`
- **URL Parameter:** `id` (integer) - Position ID

### Response Format
**Success Response (200 OK):**
```json
[
  {
    "candidateId": 1,
    "firstName": "John",
    "lastName": "Doe",
    "currentInterviewStep": "Technical Interview",
    "averageScore": 4.5
  },
  {
    "candidateId": 2,
    "firstName": "Jane",
    "lastName": "Smith",
    "currentInterviewStep": "Initial Screening",
    "averageScore": null
  }
]
```

**Error Responses:**
- `400 Bad Request` - Invalid position ID format (non-numeric)
  ```json
  { "error": "Invalid position ID format" }
  ```
- `404 Not Found` - Position does not exist
  ```json
  { "error": "Position not found" }
  ```
- `500 Internal Server Error` - Database or server error
  ```json
  { "error": "Internal Server Error" }
  ```

**Empty Result:**
- If position exists but has no candidates, return empty array: `[]`

### Business Logic Requirements

1. **Query Candidates:**
   - Find all applications for the given position
   - Extract candidate information (firstName, lastName)
   - Include candidateId in response

2. **Current Interview Step:**
   - Get the name from `InterviewStep` table via `Application.currentInterviewStep`
   - Field mapping: `Application.currentInterviewStep` (FK) → `InterviewStep.id` → `InterviewStep.name`

3. **Average Score Calculation:**
   - Calculate average of `Interview.score` for each candidate
   - **IMPORTANT:** Only include interviews related to the specific position (via Application)
   - Formula: `AVG(Interview.score) WHERE Interview.applicationId IN (SELECT id FROM Application WHERE positionId = :id AND candidateId = :candidateId)`
   - If candidate has no interviews yet, return `null` (not 0)
   - Scores can be null in individual interviews - handle appropriately

### Database Query Structure

The query needs to join the following tables:
```
Position (by id)
  → Application (by positionId)
    → Candidate (by candidateId) - get firstName, lastName
    → InterviewStep (by currentInterviewStep) - get name
    → Interview (by applicationId) - calculate AVG(score)
```

**Prisma Query Example Structure:**
```typescript
const candidates = await prisma.application.findMany({
  where: { positionId: id },
  include: {
    candidate: {
      select: {
        id: true,
        firstName: true,
        lastName: true,
      }
    },
    interviewStep: {
      select: {
        name: true,
      }
    },
    interviews: {
      select: {
        score: true,
      }
    }
  }
});

// Then transform and calculate averages
```

## Implementation Tasks

### 1. Create Service Layer
**File:** `backend/src/application/services/positionService.ts` (new)

- [ ] Create `getCandidatesByPosition(positionId: number)` function
- [ ] Implement database query with Prisma
- [ ] Calculate average score for each candidate
- [ ] Handle null scores appropriately
- [ ] Transform data to match response format
- [ ] Handle case where position doesn't exist
- [ ] Handle empty results (no candidates)

### 2. Create Controller
**File:** `backend/src/presentation/controllers/positionController.ts` (new)

- [ ] Create `getCandidatesByPosition` controller function
- [ ] Validate position ID parameter (must be numeric)
- [ ] Call service layer
- [ ] Handle errors appropriately
- [ ] Return 400 for invalid ID format
- [ ] Return 404 if position not found
- [ ] Return 200 with data or empty array

### 3. Create Routes
**File:** `backend/src/routes/positionRoutes.ts` (new)

- [ ] Create new router for position endpoints
- [ ] Add GET `/:id/candidates` route
- [ ] Wire up to controller
- [ ] Export router

### 4. Register Routes
**File:** `backend/src/index.ts` (modify)

- [ ] Import positionRoutes
- [ ] Register with `app.use('/positions', positionRoutes)`

### 5. Add Domain Model Methods (if needed)
**File:** `backend/src/domain/models/Position.ts` (optional)

- [ ] Add static method `findCandidates(id: number)` if using domain-driven approach
- [ ] Or keep logic in service layer (recommended for this complex query)

## Testing Checklist

### Manual Testing
- [ ] Test with valid position ID that has candidates
- [ ] Test with valid position ID that has no candidates (should return `[]`)
- [ ] Test with invalid position ID (non-existent, should return 404)
- [ ] Test with invalid ID format (e.g., "abc", should return 400)
- [ ] Test candidate with multiple interviews (verify average calculation)
- [ ] Test candidate with no interviews (verify null score)
- [ ] Test candidate with some null scores in interviews

### Test Data Setup
Use existing seed data or create test applications:
- Position ID: 1 (Software Engineer) has candidates from seed
- Verify interviewStep names are returned correctly
- Verify average scores are calculated correctly

### Example Test Request
```bash
curl http://localhost:3010/positions/1/candidates
```

Expected result based on seed data:
```json
[
  {
    "candidateId": 1,
    "firstName": "John",
    "lastName": "Doe",
    "currentInterviewStep": "Technical Interview",
    "averageScore": 5
  },
  {
    "candidateId": 2,
    "firstName": "[from seed]",
    "lastName": "[from seed]",
    "currentInterviewStep": "Technical Interview",
    "averageScore": 4
  },
  {
    "candidateId": 3,
    "firstName": "[from seed]",
    "lastName": "[from seed]",
    "currentInterviewStep": "Initial Screening",
    "averageScore": null
  }
]
```

## Technical Notes

### Average Calculation Logic
```typescript
// Pseudocode for average calculation
const interviews = candidate.interviews;
if (interviews.length === 0) {
  averageScore = null;
} else {
  const scores = interviews.filter(i => i.score !== null).map(i => i.score);
  if (scores.length === 0) {
    averageScore = null;
  } else {
    averageScore = scores.reduce((a, b) => a + b, 0) / scores.length;
  }
}
```

### Data Model References
- **Schema:** `backend/prisma/schema.prisma`
  - Application: lines 128-139
  - Interview: lines 141-153
  - InterviewStep: lines 92-102
  - Candidate: lines 17-28
  - Position: lines 104-126

## Definition of Done
- [ ] Endpoint implemented and returns correct data format
- [ ] All validation and error handling in place
- [ ] Average score calculated correctly (position-specific)
- [ ] Current interview step name retrieved correctly
- [ ] Null scores handled appropriately
- [ ] Empty results return empty array
- [ ] Invalid position returns 404
- [ ] Invalid ID format returns 400
- [ ] Code follows existing patterns (DDD structure)
- [ ] Manually tested with all test cases above
- [ ] API documentation updated in `docs/backend/rest.md`

## Estimated Effort
**2-3 hours**

## Dependencies
- Prisma Client
- Existing database schema
- Seed data for testing

## Related Files
- `backend/src/routes/positionRoutes.ts` (new)
- `backend/src/presentation/controllers/positionController.ts` (new)
- `backend/src/application/services/positionService.ts` (new)
- `backend/src/index.ts` (modify)
- `backend/src/domain/models/Position.ts` (reference)
- `backend/prisma/schema.prisma` (reference)
- `docs/backend/rest.md` (update)

---

# TICKET-002: Implement PUT /applications/:id/stage endpoint

## Description
Implement a new REST API endpoint to advance a candidate's application to the next interview step in the interview flow.

## Acceptance Criteria

### Endpoint Specification
- **Method:** PUT
- **Path:** `/applications/:id/stage`
- **URL Parameter:** `id` (integer) - Application ID
- **Request Body:** None (automatic advancement)

### Response Format
**Success Response (200 OK):**
```json
{
  "applicationId": 253,
  "stepName": "Technical Interview",
  "orderIndex": 2
}
```

**Error Responses:**
- `400 Bad Request` - Invalid application ID format
  ```json
  { "error": "Invalid application ID format" }
  ```
- `404 Not Found` - Application does not exist
  ```json
  { "error": "Application not found" }
  ```
- `500 Internal Server Error` - Database error
  ```json
  { "error": "Internal Server Error" }
  ```

### Business Logic Requirements

1. **Find Application:**
   - Retrieve application by ID
   - Include current interview step information
   - Include position and interview flow information

2. **Determine Next Step:**
   - Get the interview flow for the position
   - Find all steps in the flow (ordered by `orderIndex`)
   - Find current step's `orderIndex`
   - Find next step (current `orderIndex` + 1)

3. **Update or Keep:**
   - If next step exists: Update `Application.currentInterviewStep` to next step ID
   - If at last step: Keep at current step (no change)
   - **No validation** of interview pass/fail status

4. **Return Response:**
   - Return new/current step information (applicationId, stepName, orderIndex)

### Database Operations

**Query Structure:**
```
Application (by id)
  → Position (to get interviewFlowId)
    → InterviewFlow
      → InterviewSteps (where interviewFlowId matches, ordered by orderIndex)
  → Current InterviewStep (to get current orderIndex)
```

**Prisma Query Example:**
```typescript
const application = await prisma.application.findUnique({
  where: { id: applicationId },
  include: {
    interviewStep: true,
    position: {
      include: {
        interviewFlow: {
          include: {
            interviewSteps: {
              orderBy: { orderIndex: 'asc' }
            }
          }
        }
      }
    }
  }
});

// Find next step
const currentOrder = application.interviewStep.orderIndex;
const nextStep = application.position.interviewFlow.interviewSteps.find(
  step => step.orderIndex === currentOrder + 1
);

// Update if exists
if (nextStep) {
  await prisma.application.update({
    where: { id: applicationId },
    data: { currentInterviewStep: nextStep.id }
  });
}
```

## Implementation Tasks

### 1. Create Service Layer
**File:** `backend/src/application/services/applicationService.ts` (new)

- [ ] Create `advanceApplicationStage(applicationId: number)` function
- [ ] Query application with all necessary relations
- [ ] Find next interview step in the flow
- [ ] Update application if next step exists
- [ ] Return new step information
- [ ] Handle case where application doesn't exist

### 2. Create Controller
**File:** `backend/src/presentation/controllers/applicationController.ts` (new)

- [ ] Create `advanceApplicationStage` controller
- [ ] Validate application ID (numeric)
- [ ] Call service layer
- [ ] Handle errors (400, 404, 500)
- [ ] Return formatted response

### 3. Create Routes
**File:** `backend/src/routes/applicationRoutes.ts` (new)

- [ ] Create router
- [ ] Add PUT `/:id/stage` route
- [ ] Wire to controller
- [ ] Export router

### 4. Register Routes
**File:** `backend/src/index.ts` (modify)

- [ ] Import applicationRoutes
- [ ] Register: `app.use('/applications', applicationRoutes)`

### 5. Update Domain Model (optional)
**File:** `backend/src/domain/models/Application.ts` (optional)

- [ ] Consider adding `advanceStage()` method if following DDD pattern
- [ ] Or keep logic in service layer (simpler for this case)

## Testing Checklist

### Manual Testing
- [ ] Advance application at first step (should move to step 2)
- [ ] Advance application at middle step (should move to next step)
- [ ] Advance application at last step (should stay at last step)
- [ ] Test with invalid application ID (non-existent, should return 404)
- [ ] Test with invalid ID format (e.g., "abc", should return 400)
- [ ] Verify response format matches specification
- [ ] Verify database is actually updated

### Test Data Setup
Use seed data:
- Application ID from seed (check `application1`, `application2`, etc.)
- Verify interview flow has multiple steps with different orderIndex values
- Test progression through the flow

### Example Test Requests
```bash
# Advance application from current step to next step
curl -X PUT http://localhost:3010/applications/1/stage

# Expected response (example):
# {
#   "applicationId": 1,
#   "stepName": "Manager Interview",
#   "orderIndex": 3
# }

# Try to advance at last step (should stay at last step)
curl -X PUT http://localhost:3010/applications/1/stage
# Should return same step if already at the end
```

## Technical Notes

### Edge Cases
1. **Last Step Behavior:**
   - Do not create error, simply return current step
   - Application remains at last step
   
2. **No Validation:**
   - Do NOT check if candidate passed current interview
   - Advancement is always allowed (unless at last step)

3. **OrderIndex Gaps:**
   - Assume orderIndex is sequential (1, 2, 3, ...)
   - Find next step by `orderIndex = current + 1`

### Data Model References
- **Schema:** `backend/prisma/schema.prisma`
  - Application: lines 128-139
  - InterviewStep: lines 92-102
  - InterviewFlow: lines 85-90
  - Position: lines 104-126

### Interview Flow Example from Seed
```
InterviewFlow 1 (Standard development):
  - Step 1: Initial Screening (orderIndex: 1)
  - Step 2: Technical Interview (orderIndex: 2)
  - Step 3: Manager Interview (orderIndex: 3)
```

## Definition of Done
- [ ] Endpoint implemented and returns correct format
- [ ] Application advances to next step correctly
- [ ] Last step edge case handled (stays at last step)
- [ ] All validation and error handling in place
- [ ] Invalid application returns 404
- [ ] Invalid ID format returns 400
- [ ] Database actually updated when advancing
- [ ] Code follows existing DDD patterns
- [ ] Manually tested with all test cases
- [ ] API documentation updated in `docs/backend/rest.md`

## Estimated Effort
**2-3 hours**

## Dependencies
- Prisma Client
- Existing database schema
- Seed data with interview flows and steps

## Related Files
- `backend/src/routes/applicationRoutes.ts` (new)
- `backend/src/presentation/controllers/applicationController.ts` (new)
- `backend/src/application/services/applicationService.ts` (new)
- `backend/src/index.ts` (modify)
- `backend/src/domain/models/Application.ts` (reference/optional modify)
- `backend/prisma/schema.prisma` (reference)
- `docs/backend/rest.md` (update)

---

*Last updated: June 27, 2026*
