import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface CandidateResponse {
    candidateId: number;
    firstName: string;
    lastName: string;
    currentInterviewStep: string;
    averageScore: number | null;
}

export const getCandidatesByPosition = async (positionId: number): Promise<CandidateResponse[]> => {
    // First, verify that the position exists
    const position = await prisma.position.findUnique({
        where: { id: positionId },
    });

    if (!position) {
        throw new Error('Position not found');
    }

    // Get all applications for this position with related data
    const applications = await prisma.application.findMany({
        where: { positionId: positionId },
        include: {
            candidate: {
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                }
            },
            interviewStep: {
                select: {
                    name: true,
                }
            },
            interviews: {
                select: {
                    score: true,
                }
            }
        }
    });

    // Transform the data to match the required response format
    const candidatesResponse: CandidateResponse[] = applications.map(application => {
        // Calculate average score
        let averageScore: number | null = null;
        
        const interviews = application.interviews;
        if (interviews.length > 0) {
            // Filter out null scores
            const validScores = interviews
                .filter(interview => interview.score !== null)
                .map(interview => interview.score as number);
            
            if (validScores.length > 0) {
                const sum = validScores.reduce((acc, score) => acc + score, 0);
                averageScore = sum / validScores.length;
            }
        }

        return {
            candidateId: application.candidate.id,
            firstName: application.candidate.firstName,
            lastName: application.candidate.lastName,
            currentInterviewStep: application.interviewStep.name,
            averageScore: averageScore,
        };
    });

    return candidatesResponse;
};
