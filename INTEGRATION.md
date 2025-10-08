# Backend Integration Guide

This document explains how the RBAC Management System integrates with the backend server.

## Architecture Overview

The application now uses a client-server architecture:

- **Frontend**: React application with TypeScript
- **Backend**: Express.js server with Azure AI Foundry integration
- **Communication**: REST API over HTTP

## Setup Instructions

### 1. Backend Setup

```bash
cd server
npm install
cp .env.example .env
# Edit .env to configure Azure AI Foundry (optional)
npm run dev
```

The backend will start on `http://localhost:3002` (or the port specified in `.env`).

### 2. Frontend Setup

```bash
# In the root directory
cp .env.example .env
# Edit .env if needed (default points to localhost:3002)
npm install
npm run dev
```

The frontend will start on `http://localhost:5000` and connect to the backend API.

## API Integration

### Data Flow

1. **Frontend** → Makes HTTP requests via `apiClient` (src/lib/api-client.ts)
2. **Backend** → Processes requests, interacts with storage and Azure AI
3. **Response** → Returns data to frontend, which updates the UI

### Custom Hooks

The frontend uses custom hooks to manage data:

- `useRoles()` - Manages roles data
- `useUsers()` - Manages users data  
- `usePermissions()` - Manages permissions data

These hooks automatically:
- Fetch data on mount
- Provide CRUD methods
- Handle loading and error states
- Refetch after mutations

### Conversational Agent

The chat interface now uses the backend `/api/chat` endpoint instead of the GitHub Spark LLM API:

**Before** (client-side):
```typescript
const result = await (window as any).spark.llm(prompt, 'gpt-4o', true);
```

**After** (backend API):
```typescript
const response = await apiClient.sendChatMessage(message);
```

The backend provides:
- Azure AI Foundry Agent Service integration (when configured)
- Fallback intent classification when Azure is not available
- Context-aware responses based on current system state

## Azure AI Foundry Configuration

To enable full AI capabilities:

1. Create an Azure AI Foundry project
2. Set up an agent in the Azure portal
3. Configure environment variables in `server/.env`:
   ```
   AZURE_AI_PROJECT_CONNECTION_STRING=your_connection_string
   AZURE_AGENT_ID=your_agent_id
   ```

Without Azure configuration, the system uses a basic fallback mode with simple intent classification.

## Data Persistence

Data is stored in JSON files in the `server/data/` directory:
- `roles.json` - Role definitions
- `users.json` - User accounts  
- `permissions.json` - Permission definitions

This can be easily upgraded to a database (PostgreSQL, MongoDB, etc.) by updating the storage service.

## Development Workflow

### Running Both Services

**Option 1: Separate Terminals**
```bash
# Terminal 1 - Backend
cd server && npm run dev

# Terminal 2 - Frontend
npm run dev
```

**Option 2: Using npm-run-all (future improvement)**
```bash
# Could add a script to run both together
npm run dev:all
```

### Making Changes

1. **Backend Changes**: Edit files in `server/src/`, the server will hot-reload
2. **Frontend Changes**: Edit files in `src/`, Vite will hot-reload
3. **API Changes**: Update both `server/src/routes/` and `src/lib/api-client.ts`

## Testing the Integration

### Test Backend Endpoints
```bash
# Health check
curl http://localhost:3002/health

# Get all roles
curl http://localhost:3002/api/roles

# Create a role
curl -X POST http://localhost:3002/api/roles \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin","description":"Administrator role","permissions":[]}'

# Chat
curl -X POST http://localhost:3002/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"How does RBAC work?"}'
```

### Test Frontend Integration
1. Start both backend and frontend
2. Open browser to `http://localhost:5000`
3. Create roles, users, and permissions
4. Use the chat interface
5. Check browser console and network tab for API calls

## Troubleshooting

### Backend Issues

**Port already in use**
```bash
# Kill process on port 3002
lsof -ti:3002 | xargs kill -9
```

**Cannot connect to backend**
- Ensure backend is running
- Check `VITE_API_URL` in frontend `.env`
- Check CORS configuration in backend

### Frontend Issues

**API errors in console**
- Verify backend is running on correct port
- Check browser Network tab for actual error
- Ensure data format matches expected types

**Data not persisting**
- Check backend console for storage errors
- Verify `server/data/` directory has write permissions

## Production Deployment

For production deployment:

1. **Backend**:
   ```bash
   cd server
   npm run build
   PORT=3002 npm start
   ```

2. **Frontend**:
   ```bash
   npm run build
   # Serve dist/ with any static file server
   ```

3. **Environment Variables**:
   - Set `VITE_API_URL` to production backend URL
   - Configure Azure credentials in backend
   - Use proper CORS origins

## Future Improvements

- [ ] Add authentication and authorization
- [ ] Implement WebSocket for real-time updates
- [ ] Add database support (PostgreSQL/MongoDB)
- [ ] Implement caching layer (Redis)
- [ ] Add comprehensive error handling
- [ ] Implement rate limiting
- [ ] Add API documentation (Swagger/OpenAPI)
- [ ] Add unit and integration tests
