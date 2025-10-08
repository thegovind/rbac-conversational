import { Router } from 'express';
import { agentService } from '../services/agent.service.js';
import { ChatRequest } from '../models/types.js';

const router = Router();

// Process chat message
router.post('/', async (req, res) => {
  try {
    const { message, history } = req.body as ChatRequest;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Message is required' });
    }

    const response = await agentService.processMessage({
      message,
      history: history || [],
    });

    res.json(response);
  } catch (error) {
    console.error('Error processing chat message:', error);
    res.status(500).json({ 
      error: 'Failed to process message',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;
