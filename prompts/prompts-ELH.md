Usando Opencode. 

## Preparar la documentación

**Yo** (al agente Build): 
Can you document the datamodel for the backend database, sumarize it with a mermaid diagram and save it to the file "docs/backend/datamodel.md"?


**Yo** (al agente Build):
Can you document the rest service API for the backend and save it to the file "docs/backend/rest.md"?

## Preparar las tareas a realizar

**Yo** (al agente Plan):
I have these tasks to do in the backend rest service: 

a. Implement the endpoint GET /positions/:id/candidates: Given a position id, return a list of candidates for that position. The information for each candidate must be:
 - the `firstName` and `lastName` from the `candidate` table. 
 - the `current_interview_step`: the `name` of the `interviewStep` table related through the `application` table.
 - the average score of the candidate. Each interview has its score in the field `score` of the `interview` table.

b. Implement the endpoint PUT /candidates/:id/stage: Used to change the stage of a candidate. I suppose it advances to the next interview step (reading the datamodel seems that any `position` has a `interviewFlow` with an ordered lists of  `InterviewStep` with a field `orderIndex`).

Can you create the tickets for these tasks? If you have doubts, please ask me.

**Yo** (respondiendo a dudas, con agente Plan):
For Task A - GET /positions/:id/candidates:
1. 
    - Only average the interviews for each candidate for the given position (remember that the position is in the parameter of the endpoint).
    - If a candidate has no interviews yet, the average score must be null.
2. Yes, it is a good response format.
3. If the position has no candidates, an empty array []

For Task B - PUT /candidates/:id/stage:
1. No request body, it should automatically advance to the next step based on the orderIndex.
2. You are right, the endpoint is misleading. Change it to "PUT /applications/:id/stage".
3. Edge Cases:
   - If the candidate is already at the last step, keep them at the same step.
   - We are not going to validate if the candidate has passed the current interview step.
4. The json response will have the fields the `applicationId` (field Application.id), the `stepName` (InterviewStep.name), and the `orderIndex` (InterviewStep.orderIndex). Example:
```json
{
  "applicationId": 253,
  "stepName": "Technical Interview",
  "orderIndex": 2
}
```
**Yo** (al agente Build):
Please, write both tickets to the file "docs/backend/tickets.md".

## Implementar el endpoint GET /positions/:id/candidates
**Yo** (al agente Build):
Please, proceed with the implementation of TICKET-001

## Implementar el endpoint PUT /applications/:id/stage
**Yo** (al agente Build):
Please, proceed with the implementation of TICKET-002

## Actualizar api-spec.yaml
**Yo** (al agente Build):
Update the file ../backend/api-spec.yaml with the new endpoints.

### Test unitarios
**Yo** (al agente Plan):
I was wondering if it is possible to add some unit tests for completing the tickets 001 and 002. I'm not a javascript expert, but maybe using ts-jest or other technology, you can make those tests.

**Yo** (respondiendo a dudas, con agente Plan):
1. I've just installed jest-mock-extended, so it will be the A option.
2. Just unit tests, no integration tests.
3. B, centralized test directory.
4. 80% coverage is more than enough.
5. C, skip integration tests for now.

**Yo** (respondiendo a más dudas, con agente Plan):
1. A, refactor services to accept Prisma as a parameter.
2. Placeholder data will be enough.
3. Add comments.

**Yo** (respondiendo a más dudas, con agente Plan):
1. Yes.
2. Make first the refactored services first.
3. No, no barrel export file.
4. No, no any specific edge cases or scenarios.

Please proceed with the implementation of the refactored services. Then let me review and then continue with the tests.

**Yo** (con agente Build):
Proceed please.

**Yo** (con agente Build):
I'm satisfied with the refactoring. Please proceed with the tests.

**Yo** (con agente Build):
Thank you. Last thing, can you update the AGENTS.md file?   