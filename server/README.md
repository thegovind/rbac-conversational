# RBAC Backend Server

Backend server for the RBAC Management System with Azure AI Foundry Agent Service integration.

## Features

- RESTful API for RBAC operations (roles, users, permissions)
- Azure AI Foundry Agent Service integration for conversational interface
- Persistent data storage using JSON files
- CORS enabled for frontend integration
- Health check endpoint

## Prerequisites

- Node.js 18+ 
- npm or yarn
- Azure AI Foundry project (optional, will use fallback mode if not configured)

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file based on `.env.example`:
```bash
cp .env.example .env
```

3. Configure Azure AI Foundry (optional):
   - Create an Azure AI Foundry project
   - Get your connection string and agent ID
   - Update the `.env` file with your credentials

## Running the Server

### Development mode (with hot reload):
```bash
npm run dev
```

### Production mode:
```bash
npm run build
npm start
```

The server will start on `http://localhost:3001` (or the port specified in `.env`).

## API Endpoints

### Roles
- `GET /api/roles` - Get all roles
- `GET /api/roles/:id` - Get role by ID
- `POST /api/roles` - Create new role
- `PUT /api/roles/:id` - Update role
- `DELETE /api/roles/:id` - Delete role

### Users
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Permissions
- `GET /api/permissions` - Get all permissions
- `GET /api/permissions/:id` - Get permission by ID
- `POST /api/permissions` - Create new permission
- `PUT /api/permissions/:id` - Update permission
- `DELETE /api/permissions/:id` - Delete permission

### Chat
- `POST /api/chat` - Process chat message with AI agent
  - Request body: `{ "message": "your message", "history": [] }`
  - Response: `{ "intent": "...", "parameters": {...}, "response": "...", "suggestedActions": [...] }`

### Statistics
- `GET /api/stats` - Get system statistics

### Health Check
- `GET /health` - Server health check

## Azure AI Foundry Integration

The server integrates with Azure AI Foundry Agent Service to provide intelligent conversational assistance for RBAC management. 

### Configuration

1. Create an Azure AI Foundry project in the Azure portal
2. Create an agent or note the agent ID
3. Get the project connection string
4. Update your `.env` file:
   ```
   AZURE_AI_PROJECT_CONNECTION_STRING=your_connection_string
   AZURE_AGENT_ID=your_agent_id
   ```

### Fallback Mode

If Azure AI Foundry is not configured, the server will automatically use a fallback mode with basic intent classification. This allows you to develop and test without Azure credentials.

## Data Storage

Data is stored in JSON files in the `data/` directory:
- `roles.json` - Role definitions
- `users.json` - User accounts
- `permissions.json` - Permission definitions

The data directory is created automatically on first run.

## Development

### Project Structure
```
server/
├── src/
│   ├── models/          # TypeScript type definitions
│   ├── routes/          # API route handlers
│   ├── services/        # Business logic (storage, agent)
│   └── index.ts         # Server entry point
├── data/                # JSON data storage (created at runtime)
├── dist/                # Compiled JavaScript (created by build)
├── package.json
├── tsconfig.json
└── README.md
```

### Adding New Endpoints

1. Create a new route file in `src/routes/`
2. Import and register it in `src/index.ts`
3. Update this README with the new endpoints

## Troubleshooting

### Azure AI Agent not working
- Check that `AZURE_AI_PROJECT_CONNECTION_STRING` is set correctly
- Verify your Azure credentials are configured
- Check the server logs for specific error messages
- The server will fall back to basic intent classification if Azure is not available

### Data not persisting
- Ensure the server has write permissions in the directory
- Check that the `data/` directory is being created
- Review server logs for storage errors

### CORS errors
- Ensure your frontend URL is allowed (currently all origins are allowed)
- Check browser console for specific CORS error messages
