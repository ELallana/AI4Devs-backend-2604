/**
 * Application Test Fixtures
 * 
 * Provides reusable test data for application and interview flow tests.
 * Includes interview steps with different orderIndex values for testing stage advancement.
 */

import { mockCandidate1, mockCandidate2, mockCandidate3 } from './candidates.fixture';

/**
 * Interview step at order 1 (first step in flow)
 * Used for testing initial screening phase
 */
export const mockInterviewStep1 = {
  id: 1,
  name: 'Initial Screening',
  orderIndex: 1,
  interviewFlowId: 1,
  interviewTypeId: 1,
};

/**
 * Interview step at order 2 (middle step in flow)
 * Used for testing intermediate advancement
 */
export const mockInterviewStep2 = {
  id: 2,
  name: 'Technical Interview',
  orderIndex: 2,
  interviewFlowId: 1,
  interviewTypeId: 2,
};

/**
 * Interview step at order 3 (last step in flow)
 * Used for testing end-of-flow behavior
 */
export const mockInterviewStep3 = {
  id: 3,
  name: 'Manager Interview',
  orderIndex: 3,
  interviewFlowId: 1,
  interviewTypeId: 3,
};

/**
 * Complete interview flow with all steps ordered by orderIndex
 * Used for testing full flow navigation
 */
export const mockInterviewFlow = {
  id: 1,
  description: 'Standard interview flow',
  interviewSteps: [
    mockInterviewStep1,
    mockInterviewStep2,
    mockInterviewStep3,
  ],
};

/**
 * Position with associated interview flow
 * Used for testing position-application relationships
 */
export const mockPositionWithFlow = {
  id: 1,
  title: 'Position One',
  interviewFlowId: 1,
  interviewFlow: mockInterviewFlow,
  companyId: 1,
};

/**
 * Application at first step (orderIndex: 1)
 * Can be advanced to next step
 */
export const mockApplicationAtStep1 = {
  id: 1,
  positionId: 1,
  candidateId: 1,
  applicationDate: new Date('2024-01-01'),
  currentInterviewStep: 1,
  interviewStep: mockInterviewStep1,
  position: mockPositionWithFlow,
};

/**
 * Application at middle step (orderIndex: 2)
 * Can be advanced to last step
 */
export const mockApplicationAtStep2 = {
  id: 2,
  positionId: 1,
  candidateId: 2,
  applicationDate: new Date('2024-01-02'),
  currentInterviewStep: 2,
  interviewStep: mockInterviewStep2,
  position: mockPositionWithFlow,
};

/**
 * Application at last step (orderIndex: 3)
 * Cannot be advanced further - should stay at current step
 */
export const mockApplicationAtStep3 = {
  id: 3,
  positionId: 1,
  candidateId: 3,
  applicationDate: new Date('2024-01-03'),
  currentInterviewStep: 3,
  interviewStep: mockInterviewStep3,
  position: mockPositionWithFlow,
};

/**
 * Application with interviews containing valid scores
 * Used for testing average score calculation
 * Expected average: (5 + 4) / 2 = 4.5
 */
export const mockApplicationWithInterviews = {
  candidate: mockCandidate1,
  interviewStep: mockInterviewStep2,
  interviews: [
    { score: 5 },
    { score: 4 },
  ],
};

/**
 * Application with no interviews
 * Used for testing null average score
 * Expected average: null
 */
export const mockApplicationWithNoInterviews = {
  candidate: mockCandidate2,
  interviewStep: mockInterviewStep1,
  interviews: [],
};

/**
 * Application with mixed null and valid scores
 * Used for testing score filtering logic
 * Expected average: (5 + 3) / 2 = 4 (null is filtered out)
 */
export const mockApplicationWithMixedScores = {
  candidate: mockCandidate3,
  interviewStep: mockInterviewStep2,
  interviews: [
    { score: 5 },
    { score: null },
    { score: 3 },
  ],
};
