import { Request, Response } from 'express';
import { advanceApplicationStage } from '../../application/services/applicationService';

export const advanceApplicationStageController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        
        // Validate that the ID is a valid number
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid application ID format' });
        }

        const result = await advanceApplicationStage(id, req.prisma);
        res.status(200).json(result);
    } catch (error: unknown) {
        if (error instanceof Error) {
            if (error.message === 'Application not found') {
                return res.status(404).json({ error: 'Application not found' });
            }
            res.status(500).json({ error: 'Internal Server Error' });
        } else {
            res.status(500).json({ error: 'Internal Server Error' });
        }
    }
};
