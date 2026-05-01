import { Router, type Request, type Response } from 'express';
import { ParseRequestSchema } from '@easyclip/shared';
import { getParser } from '../parsers';

const router = Router();

router.post('/parse', async (req: Request, res: Response) => {
  try {
    const { url } = ParseRequestSchema.parse(req.body);

    const parser = getParser(url);
    const conversation = await parser.parse(url);

    res.json(conversation);
  } catch (error) {
    throw error;
  }
});

export default router;
