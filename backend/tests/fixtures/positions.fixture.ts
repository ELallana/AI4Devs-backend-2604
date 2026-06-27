/**
 * Position Test Fixtures
 * 
 * Provides reusable test data for position-related tests.
 * Using placeholder data to keep tests focused on business logic.
 */

/**
 * Valid position object for testing
 * Used as the default position in most tests
 */
export const mockPosition1 = {
  id: 1,
  title: 'Position One',
  description: 'Test position',
  status: 'Open',
  isVisible: true,
  location: 'Remote',
  jobDescription: 'Test job description',
  companyId: 1,
  interviewFlowId: 1,
};

/**
 * Second position for multi-position tests
 * Used when testing multiple positions
 */
export const mockPosition2 = {
  id: 2,
  title: 'Position Two',
  description: 'Another test position',
  status: 'Open',
  isVisible: true,
  location: 'On-site',
  jobDescription: 'Another test job',
  companyId: 1,
  interviewFlowId: 1,
};
