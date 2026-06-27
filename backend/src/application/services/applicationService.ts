import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface StageResponse {
    applicationId: number;
    stepName: string;
    orderIndex: number;
}

export const advanceApplicationStage = async (applicationId: number): Promise<StageResponse> => {
    // First, verify that the application exists and get all related data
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

    if (!application) {
        throw new Error('Application not found');
    }

    // Get the current step's orderIndex
    const currentOrderIndex = application.interviewStep.orderIndex;

    // Find the next step in the interview flow
    const nextStep = application.position.interviewFlow.interviewSteps.find(
        step => step.orderIndex === currentOrderIndex + 1
    );

    // If there's a next step, update the application
    if (nextStep) {
        await prisma.application.update({
            where: { id: applicationId },
            data: { currentInterviewStep: nextStep.id }
        });

        return {
            applicationId: applicationId,
            stepName: nextStep.name,
            orderIndex: nextStep.orderIndex
        };
    } else {
        // Already at the last step, return current step
        return {
            applicationId: applicationId,
            stepName: application.interviewStep.name,
            orderIndex: application.interviewStep.orderIndex
        };
    }
};
