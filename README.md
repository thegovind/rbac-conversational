# RBAC Management System with Conversational Interface

A comprehensive Role-Based Access Control (RBAC) management platform that combines traditional administrative interfaces with an intelligent conversational agent powered by Azure AI Foundry Agent Service.

![RBAC Management System](https://github.com/user-attachments/assets/8f2fa799-8d52-4b7a-9f6d-c5970a36c4a2)

## 🚀 Features

- **Role Management**: Create, edit, and delete roles with hierarchical structures
- **User Management**: Assign users to roles and manage user-specific permissions
- **Permission Matrix**: Define granular permissions across resources and actions
- **Conversational AI Agent**: Natural language interface powered by Azure AI Foundry
- **Real-time Statistics**: Dashboard with key metrics and system overview
- **RESTful Backend API**: Complete CRUD operations for all RBAC entities
- **Persistent Storage**: JSON-based data storage (easily upgradable to databases)

## 📋 Prerequisites

- Node.js 18 or higher
- npm or yarn
- Azure AI Foundry project (optional, fallback mode available)

## 🛠️ Setup

### Backend Setup

```bash
cd server
npm install
cp .env.example .env
# Edit .env to configure Azure AI Foundry (optional)
npm run dev
```

The backend will start on `http://localhost:3002`.

### Frontend Setup

```bash
# In the root directory
npm install
cp .env.example .env
# Edit .env if needed (default points to localhost:3002)
npm run dev
```

The frontend will start on `http://localhost:5000`.

## 🔧 Configuration

### Backend Environment Variables

Create a `.env` file in the `server/` directory:

```env
PORT=3002
AZURE_AI_PROJECT_CONNECTION_STRING=your_connection_string_here
AZURE_AGENT_ID=your_agent_id_here
```

### Frontend Environment Variables

Create a `.env` file in the root directory:

```env
VITE_API_URL=http://localhost:3002/api
```

## 🎯 Azure AI Foundry Integration

The system integrates with Azure AI Foundry Agent Service for intelligent conversational assistance:

1. Create an Azure AI Foundry project in the Azure portal
2. Set up an agent with RBAC knowledge
3. Configure the connection string in `server/.env`
4. The agent will provide context-aware responses based on your system state

**Fallback Mode**: If Azure is not configured, the system uses a basic intent classification engine for development and testing.

## 📚 API Documentation

### Endpoints

#### Roles
- `GET /api/roles` - Get all roles
- `GET /api/roles/:id` - Get role by ID
- `POST /api/roles` - Create new role
- `PUT /api/roles/:id` - Update role
- `DELETE /api/roles/:id` - Delete role

#### Users
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

#### Permissions
- `GET /api/permissions` - Get all permissions
- `GET /api/permissions/:id` - Get permission by ID
- `POST /api/permissions` - Create new permission
- `PUT /api/permissions/:id` - Update permission
- `DELETE /api/permissions/:id` - Delete permission

#### Chat
- `POST /api/chat` - Send message to AI agent

#### Statistics
- `GET /api/stats` - Get system statistics

## 🏗️ Architecture

```
rbac-conversational/
├── src/                      # Frontend source code
│   ├── components/           # React components
│   ├── hooks/               # Custom React hooks
│   ├── lib/                 # Utilities and API client
│   └── styles/              # CSS styles
├── server/                   # Backend source code
│   ├── src/
│   │   ├── models/          # TypeScript types
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic
│   │   └── index.ts         # Server entry point
│   └── data/                # JSON data storage (runtime)
└── INTEGRATION.md           # Integration documentation
```

## 📸 Screenshots

### Conversational Interface
![Chat Interface](https://github.com/user-attachments/assets/aa426638-b3ab-4105-a987-3430bd4ddaa5)

### Role Management
![Role Management](https://github.com/user-attachments/assets/a0b5be16-0660-4880-bfe0-cac0b51c381d)

## 📄 License

This project is licensed under the MIT License.

## 🔗 Resources

- [Azure AI Foundry Documentation](https://learn.microsoft.com/en-us/azure/ai-studio/)
- [Express.js Documentation](https://expressjs.com/)
- [React Documentation](https://react.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/)

## 📞 Support

For issues and questions, please open an issue on GitHub.
