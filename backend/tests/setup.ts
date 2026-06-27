/**
 * Global Jest Setup
 * 
 * This file runs before all test suites.
 * It configures global test behavior and lifecycle hooks.
 */

/**
 * Clear all mocks before each test
 * Ensures test isolation and prevents state leakage between tests
 */
beforeEach(() => {
  jest.clearAllMocks();
});

/**
 * Clean up after all tests complete
 * Restores all mocks to their original state
 */
afterAll(() => {
  jest.restoreAllMocks();
});
