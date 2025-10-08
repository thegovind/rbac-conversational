# Quick Start Guide

Get the RBAC Management System up and running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- npm or yarn
- Terminal access

## Installation

### 1. Clone and Install

```bash
# Navigate to the project
cd rbac-conversational

# Install frontend dependencies
npm install

# Install backend dependencies
cd server
npm install
cd ..
```

### 2. Configure Environment

```bash
# Backend configuration
cd server
cp .env.example .env
# Edit .env if needed (default port 3002)
cd ..

# Frontend configuration
cp .env.example .env
# Edit .env if needed (default points to localhost:3002)
```

### 3. Start the Application

**Option A: Two Terminals (Recommended)**

Terminal 1 - Backend:
```bash
cd server
npm run dev
```

Terminal 2 - Frontend:
```bash
npm run dev
```

**Option B: Background Process**

```bash
# Start backend in background
cd server && npm run dev &

# Start frontend
cd .. && npm run dev
```

### 4. Open the Application

Open your browser to: **http://localhost:5000**

## First Steps

### Try the Chat Agent

1. Click on the "RBAC Agent" tab (default)
2. Try asking: "How does RBAC work?"
3. The AI agent will respond with helpful information

### Create Your First Role

1. Click on the "Roles" tab
2. Click "Create Role" button
3. Fill in:
   - Name: "Admin"
   - Description: "Administrator role"
4. Click "Create"
5. Your role is now saved on the server!

### Create Your First User

1. Click on the "Users" tab
2. Click "Create User" button
3. Fill in user details
4. Assign roles
5. Click "Create"

### View Statistics

Check the dashboard cards at the top to see:
- Total Roles
- Total Users
- Total Permissions
- Active Users

## API Testing

Test the backend directly:

```bash
# Health check
curl http://localhost:3002/health

# Get all roles
curl http://localhost:3002/api/roles

# Create a role
curl -X POST http://localhost:3002/api/roles \
  -H "Content-Type: application/json" \
  -d '{"name":"Viewer","description":"Read-only access","permissions":[]}'

# Chat with AI
curl -X POST http://localhost:3002/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"Explain role hierarchies"}'
```

## Troubleshooting

### Port Already in Use

```bash
# Kill process on backend port
lsof -ti:3002 | xargs kill -9

# Kill process on frontend port
lsof -ti:5000 | xargs kill -9
```

### Cannot Connect to Backend

1. Check backend is running: `curl http://localhost:3002/health`
2. Verify VITE_API_URL in frontend `.env`
3. Check backend logs for errors

### Data Not Saving

1. Check `server/data/` directory exists and has write permissions
2. Review backend console for storage errors
3. Try deleting `server/data/` and restarting (it will recreate)

## What's Next?

### Enable Azure AI Foundry (Optional)

1. Create an Azure AI Foundry project
2. Get connection string and agent ID
3. Update `server/.env`:
   ```env
   AZURE_AI_PROJECT_CONNECTION_STRING=your_string
   AZURE_AGENT_ID=your_agent_id
   ```
4. Restart backend

### Production Deployment

See `INTEGRATION.md` for detailed deployment instructions.

### Add Authentication

Follow the security guidelines in `SUMMARY.md` to add JWT authentication.

### Upgrade to Database

Replace `storage.service.ts` with database implementation (PostgreSQL, MongoDB, etc.)

## Quick Commands

```bash
# Backend Development
cd server && npm run dev

# Frontend Development
npm run dev

# Build Backend
cd server && npm run build

# Build Frontend
npm run build

# Run Backend Tests
cd server && npm test

# Run Frontend Tests
npm test

# View Logs
cd server && tail -f logs/app.log

# Clean Data
rm -rf server/data/

# Clean Build
rm -rf dist/ server/dist/
```

## Need Help?

- Check `README.md` for detailed documentation
- Review `INTEGRATION.md` for integration guides
- See `SUMMARY.md` for architecture details
- Open an issue on GitHub

## Default Credentials

- **Backend URL**: http://localhost:3002
- **Frontend URL**: http://localhost:5000
- **API Base**: http://localhost:3002/api
- **Health Check**: http://localhost:3002/health

## Features Overview

✅ Role Management - Create and manage roles
✅ User Management - Manage users and role assignments
✅ Permission Matrix - Define granular permissions
✅ AI Chat Agent - Conversational RBAC assistance
✅ Statistics Dashboard - Real-time system metrics
✅ Persistent Storage - Server-side data persistence

Enjoy using the RBAC Management System! 🚀
