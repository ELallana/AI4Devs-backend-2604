/**
 * Position Controller Unit Tests
 * 
 * Tests for TICKET-001 controller: GET /positions/:id/candidates
 * 
 * Coverage:
 * - HTTP response handling (200, 400, 404, 500)
 * - Request parameter validation
 * - Service integration
 * - Error mapping
 * 
 * Target Coverage: 90%+
 */

import { Request, Response } from 'express';
import { getCandidatesByPositionController } from '../../src/presentation/controllers/positionController';
import * as positionService from '../../src/application/services/positionService';
import { prismaMock } from '../mocks/prisma';

// Mock the service module
jest.mock('../../src/application/services/positionService');

describe('PositionController', () => {
  describe('getCandidatesByPositionController', () => {
    // Mock Express objects
    let mockRequest: Partial<Request>;
    let mockResponse: Partial<Response>;
    let mockJson: jest.Mock;
    let mockStatus: jest.Mock;

    /**
     * Set up fresh mocks before each test
     * Creates clean request and response objects for isolation
     */
    beforeEach(() => {
      mockJson = jest.fn();
      mockStatus = jest.fn().mockReturnValue({ json: mockJson });

      mockRequest = {
        params: { id: '1' },
        prisma: prismaMock,
      };

      mockResponse = {
        status: mockStatus,
        json: mockJson,
      };
    });

    describe('Success Cases', () => {
      /**
       * Test: Should return 200 with candidates data
       * 
       * Scenario: Valid position ID with candidates
       * Expected: HTTP 200 with array of candidates
       */
      it('should return 200 with candidates array', async () => {
        // Arrange
        const mockCandidates = [
          {
            candidateId: 1,
            firstName: 'Candidate',
            lastName: 'One',
            currentInterviewStep: 'Technical Interview',
            averageScore: 4.5,
          },
        ];

        (positionService.getCandidatesByPosition as jest.Mock).mockResolvedValue(
          mockCandidates
        );

        // Act
        await getCandidatesByPositionController(
          mockRequest as Request,
          mockResponse as Response
        );

        // Assert
        expect(mockStatus).toHaveBeenCalledWith(200);
        expect(mockJson).toHaveBeenCalledWith(mockCandidates);
        expect(positionService.getCandidatesByPosition).toHaveBeenCalledWith(
          1,
          prismaMock
        );
      });

      /**
       * Test: Should return 200 with empty array
       * 
       * Scenario: Valid position with no candidates
       * Expected: HTTP 200 with empty array
       */
      it('should return 200 with empty array when no candidates', async () => {
        // Arrange
        (positionService.getCandidatesByPosition as jest.Mock).mockResolvedValue([]);

        // Act
        await getCandidatesByPositionController(
          mockRequest as Request,
          mockResponse as Response
        );

        // Assert
        expect(mockStatus).toHaveBeenCalledWith(200);
        expect(mockJson).toHaveBeenCalledWith([]);
      });
    });

    describe('Validation', () => {
      /**
       * Test: Should return 400 for invalid ID format
       * 
       * Scenario: ID parameter is not a number
       * Expected: HTTP 400 with error message
       */
      it('should return 400 for non-numeric ID', async () => {
        // Arrange
        mockRequest.params = { id: 'abc' };

        // Act
        await getCandidatesByPositionController(
          mockRequest as Request,
          mockResponse as Response
        );

        // Assert
        expect(mockStatus).toHaveBeenCalledWith(400);
        expect(mockJson).toHaveBeenCalledWith({
          error: 'Invalid position ID format',
        });
        // Service should NOT be called
        expect(positionService.getCandidatesByPosition).not.toHaveBeenCalled();
      });
    });

    describe('Error Cases', () => {
      /**
       * Test: Should return 404 when position not found
       * 
       * Scenario: Service throws 'Position not found' error
       * Expected: HTTP 404 with error message
       */
      it('should return 404 when position not found', async () => {
        // Arrange
        (positionService.getCandidatesByPosition as jest.Mock).mockRejectedValue(
          new Error('Position not found')
        );

        // Act
        await getCandidatesByPositionController(
          mockRequest as Request,
          mockResponse as Response
        );

        // Assert
        expect(mockStatus).toHaveBeenCalledWith(404);
        expect(mockJson).toHaveBeenCalledWith({
          error: 'Position not found',
        });
      });

      /**
       * Test: Should return 500 on unexpected errors
       * 
       * Scenario: Service throws unexpected error
       * Expected: HTTP 500 with generic error message
       */
      it('should return 500 on unexpected error', async () => {
        // Arrange
        (positionService.getCandidatesByPosition as jest.Mock).mockRejectedValue(
          new Error('Unexpected database error')
        );

        // Act
        await getCandidatesByPositionController(
          mockRequest as Request,
          mockResponse as Response
        );

        // Assert
        expect(mockStatus).toHaveBeenCalledWith(500);
        expect(mockJson).toHaveBeenCalledWith({
          error: 'Internal Server Error',
        });
      });
    });
  });
});
