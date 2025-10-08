import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { storageService } from './services/storage.service.js';
import { agentService } from './services/agent.service.js';
import rolesRouter from './routes/roles.routes.js';
import usersRouter from './routes/users.routes.js';
import permissionsRouter from './routes/permissions.routes.js';
import chatRouter from './routes/chat.routes.js';
import statsRouter from './routes/stats.routes.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
app.use('/api/roles', rolesRouter);
app.use('/api/users', usersRouter);
app.use('/api/permissions', permissionsRouter);
app.use('/api/chat', chatRouter);
app.use('/api/stats', statsRouter);

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ 
    error: 'Internal server error',
    message: err.message 
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Initialize services and start server
async function startServer() {
  try {
    console.log('Initializing services...');
    
    // Initialize storage
    await storageService.initialize();
    console.log('Storage service initialized');
    
    // Initialize AI agent
    await agentService.initialize();
    console.log('Agent service initialized');
    
    // Start server
    app.listen(PORT, () => {
      console.log(`\n🚀 Server running on http://localhost:${PORT}`);
      console.log(`   Health check: http://localhost:${PORT}/health`);
      console.log(`   API endpoints: http://localhost:${PORT}/api/*`);
      console.log('\nAvailable endpoints:');
      console.log('  - GET/POST/PUT/DELETE /api/roles');
      console.log('  - GET/POST/PUT/DELETE /api/users');
      console.log('  - GET/POST/PUT/DELETE /api/permissions');
      console.log('  - POST /api/chat');
      console.log('  - GET /api/stats');
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
