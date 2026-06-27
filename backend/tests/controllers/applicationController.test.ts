/**
 * Application Controller Unit Tests
 * 
 * Tests for TICKET-002 controller: PUT /applications/:id/stage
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
import { advanceApplicationStageController } from '../../src/presentation/controllers/applicationController';
import * as applicationService from '../../src/application/services/applicationService';
import { prismaMock } from '../mocks/prisma';

// Mock the service module
jest.mock('../../src/application/services/applicationService');

describe('ApplicationController', () => {
  describe('advanceApplicationStageController', () => {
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
       * Test: Should return 200 when advancing to next step
       * 
       * Scenario: Application successfully advances
       * Expected: HTTP 200 with step information
       */
      it('should return 200 when advancing to next step', async () => {
        // Arrange
        const mockResult = {
          applicationId: 1,
          stepName: 'Technical Interview',
          orderIndex: 2,
        };

        (applicationService.advanceApplicationStage as jest.Mock).mockResolvedValue(
          mockResult
        );

        // Act
        await advanceApplicationStageController(
          mockRequest as Request,
          mockResponse as Response
        );

        // Assert
        expect(mockStatus).toHaveBeenCalledWith(200);
        expect(mockJson).toHaveBeenCalledWith(mockResult);
        expect(applicationService.advanceApplicationStage).toHaveBeenCalledWith(
          1,
          prismaMock
        );
      });

      /**
       * Test: Should return 200 when staying at last step
       * 
       * Scenario: Application already at last step
       * Expected: HTTP 200 with current step information
       */
      it('should return 200 when at last step', async () => {
        // Arrange
        const mockResult = {
          applicationId: 1,
          stepName: 'Manager Interview',
          orderIndex: 3,
        };

        (applicationService.advanceApplicationStage as jest.Mock).mockResolvedValue(
          mockResult
        );

        // Act
        await advanceApplicationStageController(
          mockRequest as Request,
          mockResponse as Response
        );

        // Assert
        expect(mockStatus).toHaveBeenCalledWith(200);
        expect(mockJson).toHaveBeenCalledWith(mockResult);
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
        await advanceApplicationStageController(
          mockRequest as Request,
          mockResponse as Response
        );

        // Assert
        expect(mockStatus).toHaveBeenCalledWith(400);
        expect(mockJson).toHaveBeenCalledWith({
          error: 'Invalid application ID format',
        });
        // Service should NOT be called
        expect(applicationService.advanceApplicationStage).not.toHaveBeenCalled();
      });
    });

    describe('Error Cases', () => {
      /**
       * Test: Should return 404 when application not found
       * 
       * Scenario: Service throws 'Application not found' error
       * Expected: HTTP 404 with error message
       */
      it('should return 404 when application not found', async () => {
        // Arrange
        (applicationService.advanceApplicationStage as jest.Mock).mockRejectedValue(
          new Error('Application not found')
        );

        // Act
        await advanceApplicationStageController(
          mockRequest as Request,
          mockResponse as Response
        );

        // Assert
        expect(mockStatus).toHaveBeenCalledWith(404);
        expect(mockJson).toHaveBeenCalledWith({
          error: 'Application not found',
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
        (applicationService.advanceApplicationStage as jest.Mock).mockRejectedValue(
          new Error('Unexpected database error')
        );

        // Act
        await advanceApplicationStageController(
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
