# Backend Data Model Documentation

## Overview

This document describes the database schema for the LTI (Learning and Talent Intelligence) recruitment system. The system manages candidates, companies, positions, job applications, and interview processes.

## Entity Relationship Diagram

```mermaid
erDiagram
    Candidate ||--o{ Education : has
    Candidate ||--o{ WorkExperience : has
    Candidate ||--o{ Resume : has
    Candidate ||--o{ Application : submits
    
    Company ||--o{ Employee : employs
    Company ||--o{ Position : posts
    
    Position }o--|| Company : "belongs to"
    Position }o--|| InterviewFlow : uses
    Position ||--o{ Application : receives
    
    InterviewFlow ||--o{ InterviewStep : contains
    InterviewFlow ||--o{ Position : "applied to"
    
    InterviewType ||--o{ InterviewStep : defines
    
    InterviewStep }o--|| InterviewFlow : "part of"
    InterviewStep }o--|| InterviewType : "based on"
    InterviewStep ||--o{ Application : "tracks progress"
    InterviewStep ||--o{ Interview : scheduled
    
    Application }o--|| Position : "applies to"
    Application }o--|| Candidate : "submitted by"
    Application }o--|| InterviewStep : "current step"
    Application ||--o{ Interview : generates
    
    Interview }o--|| Application : "part of"
    Interview }o--|| InterviewStep : "follows"
    Interview }o--|| Employee : "conducted by"
    
    Employee }o--|| Company : "works for"
    Employee ||--o{ Interview : conducts
```

## Entities

### Candidate

Represents a job applicant in the system.

**Fields:**
- `id` (Int, PK, auto-increment): Unique identifier
- `firstName` (String, max 100 chars): Candidate's first name
- `lastName` (String, max 100 chars): Candidate's last name
- `email` (String, unique, max 255 chars): Contact email
- `phone` (String?, max 15 chars): Phone number (optional)
- `address` (String?, max 100 chars): Physical address (optional)

**Relations:**
- One-to-many with `Education`
- One-to-many with `WorkExperience`
- One-to-many with `Resume`
- One-to-many with `Application`

---

### Education

Academic credentials for candidates.

**Fields:**
- `id` (Int, PK, auto-increment): Unique identifier
- `institution` (String, max 100 chars): Name of educational institution
- `title` (String, max 250 chars): Degree or qualification title
- `startDate` (DateTime): When education started
- `endDate` (DateTime?): When education ended (optional, null for ongoing)
- `candidateId` (Int, FK): Reference to Candidate

**Relations:**
- Many-to-one with `Candidate`

---

### WorkExperience

Professional work history for candidates.

**Fields:**
- `id` (Int, PK, auto-increment): Unique identifier
- `company` (String, max 100 chars): Employer name
- `position` (String, max 100 chars): Job title
- `description` (String?, max 200 chars): Role description (optional)
- `startDate` (DateTime): Employment start date
- `endDate` (DateTime?): Employment end date (optional, null for current)
- `candidateId` (Int, FK): Reference to Candidate

**Relations:**
- Many-to-one with `Candidate`

---

### Resume

Uploaded resume files for candidates.

**Fields:**
- `id` (Int, PK, auto-increment): Unique identifier
- `filePath` (String, max 500 chars): Storage path for the file
- `fileType` (String, max 50 chars): MIME type or file extension
- `uploadDate` (DateTime): When the resume was uploaded
- `candidateId` (Int, FK): Reference to Candidate

**Relations:**
- Many-to-one with `Candidate`

---

### Company

Organizations that post job positions.

**Fields:**
- `id` (Int, PK, auto-increment): Unique identifier
- `name` (String, unique): Company name

**Relations:**
- One-to-many with `Employee`
- One-to-many with `Position`

---

### Employee

Company staff members who conduct interviews.

**Fields:**
- `id` (Int, PK, auto-increment): Unique identifier
- `companyId` (Int, FK): Reference to Company
- `name` (String): Employee full name
- `email` (String, unique): Employee email address
- `role` (String): Job role/title
- `isActive` (Boolean, default true): Whether employee is active

**Relations:**
- Many-to-one with `Company`
- One-to-many with `Interview`

---

### InterviewType

Defines types of interviews (e.g., technical, HR, cultural fit).

**Fields:**
- `id` (Int, PK, auto-increment): Unique identifier
- `name` (String): Interview type name
- `description` (String?): Description of the interview type (optional)

**Relations:**
- One-to-many with `InterviewStep`

---

### InterviewFlow

Defines the sequence of interview stages for a hiring process.

**Fields:**
- `id` (Int, PK, auto-increment): Unique identifier
- `description` (String?): Description of the interview flow (optional)

**Relations:**
- One-to-many with `InterviewStep`
- One-to-many with `Position`

---

### InterviewStep

Individual steps within an interview flow.

**Fields:**
- `id` (Int, PK, auto-increment): Unique identifier
- `interviewFlowId` (Int, FK): Reference to InterviewFlow
- `interviewTypeId` (Int, FK): Reference to InterviewType
- `name` (String): Step name
- `orderIndex` (Int): Order within the flow (for sequencing)

**Relations:**
- Many-to-one with `InterviewFlow`
- Many-to-one with `InterviewType`
- One-to-many with `Application` (tracks current step)
- One-to-many with `Interview`

---

### Position

Job openings posted by companies.

**Fields:**
- `id` (Int, PK, auto-increment): Unique identifier
- `companyId` (Int, FK): Reference to Company
- `interviewFlowId` (Int, FK): Reference to InterviewFlow
- `title` (String): Job title
- `description` (String): Short description
- `status` (String, default "Draft"): Position status
- `isVisible` (Boolean, default false): Whether publicly visible
- `location` (String): Work location
- `jobDescription` (String): Detailed job description
- `requirements` (String?): Job requirements (optional)
- `responsibilities` (String?): Job responsibilities (optional)
- `salaryMin` (Float?): Minimum salary (optional)
- `salaryMax` (Float?): Maximum salary (optional)
- `employmentType` (String?): Type of employment (optional)
- `benefits` (String?): Benefits description (optional)
- `companyDescription` (String?): About the company (optional)
- `applicationDeadline` (DateTime?): Application deadline (optional)
- `contactInfo` (String?): Contact information (optional)

**Relations:**
- Many-to-one with `Company`
- Many-to-one with `InterviewFlow`
- One-to-many with `Application`

---

### Application

Candidate applications to positions, tracking progress through interview flow.

**Fields:**
- `id` (Int, PK, auto-increment): Unique identifier
- `positionId` (Int, FK): Reference to Position
- `candidateId` (Int, FK): Reference to Candidate
- `applicationDate` (DateTime): When application was submitted
- `currentInterviewStep` (Int, FK): Reference to InterviewStep
- `notes` (String?): Application notes (optional)

**Relations:**
- Many-to-one with `Position`
- Many-to-one with `Candidate`
- Many-to-one with `InterviewStep` (current step)
- One-to-many with `Interview`

---

### Interview

Individual interview sessions within an application.

**Fields:**
- `id` (Int, PK, auto-increment): Unique identifier
- `applicationId` (Int, FK): Reference to Application
- `interviewStepId` (Int, FK): Reference to InterviewStep
- `employeeId` (Int, FK): Reference to Employee (interviewer)
- `interviewDate` (DateTime): Scheduled interview date/time
- `result` (String?): Interview outcome (optional)
- `score` (Int?): Interview score (optional)
- `notes` (String?): Interview notes (optional)

**Relations:**
- Many-to-one with `Application`
- Many-to-one with `InterviewStep`
- Many-to-one with `Employee`

---

## Key Relationships

### Candidate Journey
1. A **Candidate** submits an **Application** for a **Position**
2. The **Position** has an **InterviewFlow** with multiple **InterviewSteps**
3. The **Application** tracks the `currentInterviewStep`
4. Each step generates an **Interview** conducted by an **Employee**

### Interview Flow Configuration
1. An **InterviewFlow** contains ordered **InterviewSteps**
2. Each **InterviewStep** is based on an **InterviewType**
3. **Positions** use an **InterviewFlow** to structure their hiring process

### Company Structure
1. A **Company** has multiple **Employees**
2. A **Company** posts multiple **Positions**
3. **Employees** conduct **Interviews** for their company's positions

---

## Database Configuration

**Database Type:** PostgreSQL  
**Connection:** `postgresql://LTIdbUser:D1ymf8wyQEGthFR1E9xhCq@localhost:5432/LTIdb`  
**ORM:** Prisma  
**Schema Location:** `backend/prisma/schema.prisma`

---

## Notes

- All primary keys use auto-incrementing integers
- Email fields are unique where specified (Candidate, Employee)
- Company names are unique
- Optional fields are marked with `?` and can be null
- DateTime fields store timestamps for tracking temporal data
- The `orderIndex` field in InterviewStep ensures proper sequencing of interview stages
