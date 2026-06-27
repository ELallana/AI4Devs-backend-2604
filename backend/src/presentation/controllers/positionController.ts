import { Request, Response } from 'express';
import { getCandidatesByPosition } from '../../application/services/positionService';

export const getCandidatesByPositionController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        
        // Validate that the ID is a valid number
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid position ID format' });
        }

        const candidates = await getCandidatesByPosition(id, req.prisma);
        res.status(200).json(candidates);
    } catch (error: unknown) {
        if (error instanceof Error) {
            if (error.message === 'Position not found') {
                return res.status(404).json({ error: 'Position not found' });
            }
            res.status(500).json({ error: 'Internal Server Error' });
        } else {
            res.status(500).json({ error: 'Internal Server Error' });
        }
    }
};
