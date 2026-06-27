/**
 * Prisma Mock Factory
 * 
 * Creates a fully-typed mock of PrismaClient using jest-mock-extended.
 * This mock can be used across all tests to simulate database operations
 * without requiring an actual database connection.
 * 
 * Usage in tests:
 *   import { prismaMock } from '../mocks/prisma';
 *   prismaMock.position.findUnique.mockResolvedValue({ ... });
 * 
 * Benefits:
 * - Full TypeScript type safety
 * - No real database needed
 * - Fast test execution
 * - Complete isolation between tests
 */

import { PrismaClient } from '@prisma/client';
import { mockDeep, mockReset, DeepMockProxy } from 'jest-mock-extended';

/**
 * Create a deep mock of PrismaClient
 * This provides full TypeScript typing for all Prisma methods
 */
export const prismaMock = mockDeep<PrismaClient>() as unknown as DeepMockProxy<PrismaClient>;

/**
 * Reset all mocks before each test
 * This is called automatically by Jest's beforeEach in setup.ts
 * Ensures each test starts with a clean slate
 */
beforeEach(() => {
  mockReset(prismaMock);
});

export default prismaMock;
