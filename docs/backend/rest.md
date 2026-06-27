# Backend REST API Documentation

## Overview

This document describes the REST API for the AI4Devs ATS (Applicant Tracking System) backend service.

**Base URL:** `http://localhost:3010`

**API Version:** 1.0.0

## Architecture

The backend follows a Domain-Driven Design (DDD) architecture with clear separation of concerns:

- **Routes Layer** (`/backend/src/routes/`): Defines HTTP endpoints
- **Presentation Layer** (`/backend/src/presentation/controllers/`): Handles HTTP request/response
- **Application Layer** (`/backend/src/application/services/`): Contains business logic and validation
- **Domain Layer** (`/backend/src/domain/models/`): Domain models and entities

## Global Configuration

### CORS
The API is configured to allow requests only from:
- Origin: `http://localhost:3000`
- Credentials: Enabled

### Request Format
All POST/PUT requests must use `Content-Type: application/json` unless specified otherwise.

### Response Format
All responses are in JSON format unless specified otherwise.

---

## Endpoints

### 1. Health Check

#### GET /

Simple health check endpoint to verify the server is running.

**Response:**
- **Status:** 200 OK
- **Content-Type:** text/html
- **Body:** `Hola LTI!`

**Example:**
```bash
curl http://localhost:3010/
```

---

### 2. Create Candidate

#### POST /candidates

Creates a new candidate with optional education history, work experience, and CV information.

**Source:** `backend/src/routes/candidateRoutes.ts:6`

**Request Body:**
```json
{
  "firstName": "string (required, 2-100 chars, letters only)",
  "lastName": "string (required, 2-100 chars, letters only)",
  "email": "string (required, valid email format)",
  "phone": "string (optional, format: (6|7|9)XXXXXXXX)",
  "address": "string (optional, max 100 chars)",
  "educations": [
    {
      "institution": "string (required, max 100 chars)",
      "title": "string (required, max 100 chars)",
      "startDate": "string (required, format: YYYY-MM-DD)",
      "endDate": "string (optional, format: YYYY-MM-DD)"
    }
  ],
  "workExperiences": [
    {
      "company": "string (required, max 100 chars)",
      "position": "string (required, max 100 chars)",
      "description": "string (optional, max 200 chars)",
      "startDate": "string (required, format: YYYY-MM-DD)",
      "endDate": "string (optional, format: YYYY-MM-DD)"
    }
  ],
  "cv": {
    "filePath": "string (required if cv object provided)",
    "fileType": "string (required if cv object provided)"
  }
}
```

**Validation Rules:**

| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| firstName | string | Yes | 2-100 chars, letters only (supports Spanish characters) |
| lastName | string | Yes | 2-100 chars, letters only (supports Spanish characters) |
| email | string | Yes | Must be unique, valid email format |
| phone | string | No | Spanish mobile format: (6\|7\|9) followed by 8 digits |
| address | string | No | Max 100 chars |
| educations | array | No | Array of education objects |
| workExperiences | array | No | Array of work experience objects |
| cv | object | No | Must contain both filePath and fileType if provided |

**Validation Patterns:**
- Name: `/^[a-zA-ZñÑáéíóúÁÉÍÓÚ ]+$/`
- Email: `/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/`
- Phone: `/^(6|7|9)\d{8}$/`
- Date: `/^\d{4}-\d{2}-\d{2}$/`

**Success Response:**
- **Status:** 201 Created
- **Body:**
```json
{
  "id": 1,
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "phone": "612345678",
  "address": "123 Main St",
  "createdAt": "2026-06-27T10:30:00.000Z",
  "updatedAt": "2026-06-27T10:30:00.000Z"
}
```

**Error Responses:**

- **Status:** 400 Bad Request
  - **Body:**
  ```json
  {
    "message": "Invalid name" | "Invalid email" | "Invalid phone" | "The email already exists in the database" | ...
  }
  ```
  - **Possible validation errors:**
    - "Invalid name" - firstName or lastName doesn't match validation rules
    - "Invalid email" - Email format is invalid
    - "Invalid phone" - Phone format is invalid
    - "Invalid address" - Address exceeds max length
    - "Invalid institution" - Education institution is invalid
    - "Invalid title" - Education title is invalid
    - "Invalid date" - Date format is incorrect
    - "Invalid company" - Work experience company is invalid
    - "Invalid position" - Work experience position is invalid
    - "Invalid description" - Description exceeds max length
    - "Invalid CV data" - CV object structure is incorrect
    - "The email already exists in the database" - Email uniqueness constraint violation

- **Status:** 500 Internal Server Error
  - **Body:**
  ```json
  {
    "message": "An unexpected error occurred"
  }
  ```

**Example Request:**
```bash
curl -X POST http://localhost:3010/candidates \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "phone": "612345678",
    "address": "123 Main St, Madrid",
    "educations": [
      {
        "institution": "University of Madrid",
        "title": "Computer Science",
        "startDate": "2015-09-01",
        "endDate": "2019-06-30"
      }
    ],
    "workExperiences": [
      {
        "company": "Tech Corp",
        "position": "Software Developer",
        "description": "Developed web applications",
        "startDate": "2019-07-01",
        "endDate": "2023-12-31"
      }
    ],
    "cv": {
      "filePath": "uploads/1719484200000-resume.pdf",
      "fileType": "application/pdf"
    }
  }'
```

**Processing Logic:**
1. Request body is validated using `validateCandidateData()` (source: `backend/src/application/validator.ts`)
2. Candidate entity is created and saved to database
3. Education records are saved with the candidate ID
4. Work experience records are saved with the candidate ID
5. CV/Resume record is saved with the candidate ID
6. Complete candidate object is returned

---

### 3. Get Candidate by ID

#### GET /candidates/:id

Retrieves a specific candidate by their ID.

**Source:** `backend/src/routes/candidateRoutes.ts:20`

**URL Parameters:**
- `id` (integer, required): The candidate's unique identifier

**Success Response:**
- **Status:** 200 OK
- **Body:**
```json
{
  "id": 1,
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "phone": "612345678",
  "address": "123 Main St",
  "createdAt": "2026-06-27T10:30:00.000Z",
  "updatedAt": "2026-06-27T10:30:00.000Z"
}
```

**Error Responses:**

- **Status:** 400 Bad Request
  - **Condition:** Invalid ID format (non-numeric)
  - **Body:**
  ```json
  {
    "error": "Invalid ID format"
  }
  ```

- **Status:** 404 Not Found
  - **Condition:** Candidate with specified ID does not exist
  - **Body:**
  ```json
  {
    "error": "Candidate not found"
  }
  ```

- **Status:** 500 Internal Server Error
  - **Condition:** Database or server error
  - **Body:**
  ```json
  {
    "error": "Internal Server Error"
  }
  ```

**Example Request:**
```bash
curl http://localhost:3010/candidates/1
```

---

### 4. Get Candidates by Position

#### GET /positions/:id/candidates

Retrieves a list of all candidates who have applied to a specific position, including their current interview step and average score for that position.

**Source:** `backend/src/routes/positionRoutes.ts:6`

**URL Parameters:**
- `id` (integer, required): The position's unique identifier

**Success Response:**
- **Status:** 200 OK
- **Body:**
```json
[
  {
    "candidateId": 2,
    "firstName": "John",
    "lastName": "Doe",
    "currentInterviewStep": "Technical Interview",
    "averageScore": 5
  },
  {
    "candidateId": 3,
    "firstName": "Jane",
    "lastName": "Smith",
    "currentInterviewStep": "Initial Screening",
    "averageScore": null
  }
]
```

**Response Fields:**
- `candidateId` (integer): Candidate's unique ID
- `firstName` (string): Candidate's first name
- `lastName` (string): Candidate's last name
- `currentInterviewStep` (string): Name of the current interview step for this application
- `averageScore` (number | null): Average of all interview scores for this candidate for this specific position. Returns `null` if the candidate has no interviews yet.

**Business Logic:**
- Returns all candidates who have applications for the specified position
- Average score is calculated **only** from interviews related to this specific position
- If a candidate has multiple interviews for the position, the average is calculated
- If a candidate has no interviews, `averageScore` is `null`
- Empty array is returned if the position exists but has no candidates

**Error Responses:**

- **Status:** 400 Bad Request
  - **Condition:** Invalid ID format (non-numeric)
  - **Body:**
  ```json
  {
    "error": "Invalid position ID format"
  }
  ```

- **Status:** 404 Not Found
  - **Condition:** Position with specified ID does not exist
  - **Body:**
  ```json
  {
    "error": "Position not found"
  }
  ```

- **Status:** 500 Internal Server Error
  - **Condition:** Database or server error
  - **Body:**
  ```json
  {
    "error": "Internal Server Error"
  }
  ```

**Example Requests:**
```bash
# Get all candidates for position 1
curl http://localhost:3010/positions/1/candidates

# Example with formatting
curl -s http://localhost:3010/positions/1/candidates | python3 -m json.tool
```

**Example Response:**
```json
[
  {
    "candidateId": 2,
    "firstName": "John",
    "lastName": "Doe",
    "currentInterviewStep": "Technical Interview",
    "averageScore": 5
  },
  {
    "candidateId": 3,
    "firstName": "Jane",
    "lastName": "Smith",
    "currentInterviewStep": "Technical Interview",
    "averageScore": 4
  },
  {
    "candidateId": 4,
    "firstName": "Carlos",
    "lastName": "García",
    "currentInterviewStep": "Initial Screening",
    "averageScore": null
  }
]
```

---

### 5. Advance Application Stage

#### PUT /applications/:id/stage

Advances a candidate's application to the next interview step in the interview flow. The endpoint automatically determines the next step based on the `orderIndex` of interview steps in the position's interview flow.

**Source:** `backend/src/routes/applicationRoutes.ts:6`

**URL Parameters:**
- `id` (integer, required): The application's unique identifier

**Request Body:**
- None (automatic advancement to next step)

**Success Response:**
- **Status:** 200 OK
- **Body:**
```json
{
  "applicationId": 4,
  "stepName": "Manager Interview",
  "orderIndex": 3
}
```

**Response Fields:**
- `applicationId` (integer): The application's unique ID
- `stepName` (string): The name of the current/new interview step after advancement
- `orderIndex` (integer): The order index of the current/new step

**Business Logic:**
- Automatically advances the application to the next step based on `orderIndex + 1`
- If the application is already at the last step (no step with `orderIndex + 1` exists), it remains at the current step
- **No validation** is performed to check if the candidate passed the current interview
- The next step is determined by finding a step in the same interview flow with `orderIndex = current + 1`

**Edge Cases:**
- **Last Step:** If already at the highest `orderIndex` in the flow, the application stays at the current step and returns the current step information
- **No Validation:** Applications can be advanced regardless of interview results or scores

**Error Responses:**

- **Status:** 400 Bad Request
  - **Condition:** Invalid ID format (non-numeric)
  - **Body:**
  ```json
  {
    "error": "Invalid application ID format"
  }
  ```

- **Status:** 404 Not Found
  - **Condition:** Application with specified ID does not exist
  - **Body:**
  ```json
  {
    "error": "Application not found"
  }
  ```

- **Status:** 500 Internal Server Error
  - **Condition:** Database or server error
  - **Body:**
  ```json
  {
    "error": "Internal Server Error"
  }
  ```

**Example Requests:**
```bash
# Advance application 4 to next step
curl -X PUT http://localhost:3010/applications/4/stage

# Example with formatting
curl -s -X PUT http://localhost:3010/applications/4/stage | python3 -m json.tool
```

**Example Scenarios:**

1. **Advancing from step 1 to step 2:**
```bash
# Application at "Initial Screening" (orderIndex: 1)
curl -X PUT http://localhost:3010/applications/4/stage

# Response:
{
  "applicationId": 4,
  "stepName": "Technical Interview",
  "orderIndex": 2
}
```

2. **Advancing from step 2 to step 3:**
```bash
# Application at "Technical Interview" (orderIndex: 2)
curl -X PUT http://localhost:3010/applications/4/stage

# Response:
{
  "applicationId": 4,
  "stepName": "Manager Interview",
  "orderIndex": 3
}
```

3. **Already at last step (stays at current step):**
```bash
# Application at "Manager Interview" (orderIndex: 3, last step)
curl -X PUT http://localhost:3010/applications/4/stage

# Response (unchanged):
{
  "applicationId": 4,
  "stepName": "Manager Interview",
  "orderIndex": 3
}
```

---

### 6. Upload File

#### POST /upload

Uploads a file (CV/Resume) to the server. Only PDF and DOCX files are accepted.

**Source:** `backend/src/index.ts:43`

**Request:**
- **Content-Type:** multipart/form-data
- **Form Field:** `file` (binary)

**File Constraints:**
- **Allowed MIME types:**
  - `application/pdf`
  - `application/vnd.openxmlformats-officedocument.wordprocessingml.document` (DOCX)
- **Max file size:** 10 MB
- **Storage location:** `../uploads/` (relative to backend directory)
- **File naming:** `{timestamp}-{originalFilename}`

**Success Response:**
- **Status:** 200 OK
- **Body:**
```json
{
  "filePath": "../uploads/1719484200000-resume.pdf",
  "fileType": "application/pdf"
}
```

**Error Responses:**

- **Status:** 400 Bad Request
  - **Condition:** Invalid file type
  - **Body:**
  ```json
  {
    "error": "Invalid file type, only PDF and DOCX are allowed!"
  }
  ```

- **Status:** 500 Internal Server Error
  - **Condition:** Multer error (e.g., file size exceeded) or other upload errors
  - **Body:**
  ```json
  {
    "error": "Error message from Multer"
  }
  ```

**Example Request:**
```bash
curl -X POST http://localhost:3010/upload \
  -F "file=@/path/to/resume.pdf"
```

**Usage Flow:**
1. Client uploads file using this endpoint
2. Server validates file type and size
3. File is stored in `uploads/` directory with timestamp prefix
4. Client receives `filePath` and `fileType`
5. Client includes these values in the `cv` object when creating a candidate

---

## Error Handling

The API uses standard HTTP status codes and returns error messages in JSON format.

### Common Status Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Success (GET requests) |
| 201 | Created (POST requests) |
| 400 | Bad Request (validation errors) |
| 404 | Not Found |
| 500 | Internal Server Error |

### Error Response Format

All error responses follow this structure:
```json
{
  "error": "Error description" 
}
```
or
```json
{
  "message": "Error description"
}
```

**Note:** The API uses both `error` and `message` fields for error responses depending on the endpoint.

---

## Database Models

The following domain models are defined but may not all be fully implemented in the REST API yet:

- **Candidate** - Candidate/applicant information
- **Education** - Educational background
- **WorkExperience** - Work history
- **Resume** - CV/Resume files
- **Position** - Job positions (partially exposed via API)
- **Company** - Company information (not yet exposed via API)
- **Employee** - Employee data (not yet exposed via API)
- **Interview** - Interview records (read-only via position candidates endpoint)
- **InterviewStep** - Interview process steps (read-only via position candidates endpoint)
- **InterviewFlow** - Interview workflows (not yet exposed via API)
- **InterviewType** - Types of interviews (not yet exposed via API)
- **Application** - Job applications (read-only via position candidates endpoint)

---

## Implementation Status

### Implemented Endpoints
- ✅ GET / (health check)
- ✅ POST /candidates (create candidate)
- ✅ GET /candidates/:id (get candidate by ID)
- ✅ GET /positions/:id/candidates (get candidates for a position)
- ✅ PUT /applications/:id/stage (advance application to next interview step)
- ✅ POST /upload (file upload)

### Not Yet Implemented
The following entities have domain models but no REST API endpoints yet:
- ❌ Position CRUD operations (create, update, delete)
- ❌ Company CRUD operations
- ❌ Employee CRUD operations
- ❌ Interview CRUD operations
- ❌ Application CRUD operations (create, read, update, delete)
- ❌ InterviewFlow CRUD operations
- ❌ Update candidate (PUT/PATCH)
- ❌ Delete candidate (DELETE)
- ❌ List candidates (GET /candidates)

---

## Development Notes

### Request Logging
All requests are logged to console with timestamp, method, and path:
```
2026-06-27T10:30:00.000Z - POST /candidates
```

### Database Integration
- ORM: Prisma
- Database: PostgreSQL
- Connection: Prisma client is attached to Express `Request` object via middleware
- Schema: `backend/prisma/schema.prisma`

### File Structure
```
backend/
├── src/
│   ├── index.ts                    # Express app setup and route registration
│   ├── routes/
│   │   ├── candidateRoutes.ts     # Candidate endpoint definitions
│   │   ├── positionRoutes.ts      # Position endpoint definitions
│   │   └── applicationRoutes.ts   # Application endpoint definitions
│   ├── presentation/
│   │   └── controllers/
│   │       ├── candidateController.ts   # Candidate request/response handling
│   │       ├── positionController.ts    # Position request/response handling
│   │       └── applicationController.ts # Application request/response handling
│   ├── application/
│   │   ├── services/
│   │   │   ├── candidateService.ts     # Candidate business logic
│   │   │   ├── positionService.ts      # Position business logic
│   │   │   ├── applicationService.ts   # Application business logic
│   │   │   └── fileUploadService.ts    # File upload configuration
│   │   └── validator.ts                # Input validation
│   └── domain/
│       └── models/                     # Domain entities
└── prisma/
    └── schema.prisma                   # Database schema
```

---

## Testing

To test the API endpoints, you can use the provided HTTP request file:
- **File:** `backendService.http` (root directory)
- **Tool:** Compatible with REST Client extensions for VS Code or IntelliJ IDEA

---

## Additional Resources

- **Full OpenAPI Specification:** `backend/api-spec.yaml`
- **Database Schema:** `backend/prisma/schema.prisma`
- **README:** `README.md` (project root)

---

## Contact & Support

For questions or issues related to this API, please refer to the project README or contact the development team.

---

*Last updated: June 27, 2026*
