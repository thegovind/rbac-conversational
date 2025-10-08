import { ChatMessage, ChatRequest, ChatResponse } from '../models/types.js';
import { storageService } from './storage.service.js';

class AgentService {
  private azureConfigured: boolean = false;

  async initialize(): Promise<void> {
    const connectionString = process.env.AZURE_AI_PROJECT_CONNECTION_STRING;
    const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
    const apiKey = process.env.AZURE_OPENAI_API_KEY;
    
    if (connectionString || (endpoint && apiKey)) {
      this.azureConfigured = true;
      console.log('Azure AI configuration detected');
      // Note: Azure AI Foundry Agent Service integration requires Azure SDK setup
      // For now, using fallback mode. To fully implement:
      // 1. Set up Azure AI Foundry project
      // 2. Configure agents in Azure portal
      // 3. Implement Azure Agents SDK calls here
      console.warn('Azure AI Agent Service integration ready - configure your Azure agent in the portal');
    } else {
      console.warn('Azure AI not configured. Using fallback mode.');
    }
  }

  async processMessage(request: ChatRequest): Promise<ChatResponse> {
    // Use fallback processor for now
    // TODO: Implement full Azure AI Foundry Agent Service integration when configured
    return this.fallbackProcessor(request);
  }

  private async fallbackProcessor(request: ChatRequest): Promise<ChatResponse> {
    const message = request.message.toLowerCase();
    const policy = await storageService.getPolicy();

    // Simple intent classification
    let intent = 'general_help';
    let parameters: Record<string, any> = {};
    let response = '';
    let suggestedActions: string[] = [];

    if (message.includes('create') && message.includes('role')) {
      intent = 'create_role';
      response = 'I can help you create a new role. Please provide the role name, description, and permissions.';
      suggestedActions = ['Go to Role Management', 'View existing roles'];
    } else if (message.includes('assign') && (message.includes('user') || message.includes('role'))) {
      intent = 'assign_user';
      response = 'I can help you assign users to roles. Please specify the user and role.';
      suggestedActions = ['Go to User Management', 'View available roles'];
    } else if (message.includes('permission')) {
      intent = 'assign_permission';
      response = 'I can help you manage permissions. What permissions would you like to configure?';
      suggestedActions = ['View permissions matrix', 'Create new permission'];
    } else if (message.includes('show') || message.includes('list') || message.includes('query')) {
      intent = 'query';
      response = `Current system state:\n- Roles: ${policy.roles.length}\n- Users: ${policy.users.length}\n- Permissions: ${policy.permissions.length}`;
      suggestedActions = ['View detailed statistics', 'Export data'];
    } else if (message.includes('how') || message.includes('what') || message.includes('explain')) {
      intent = 'explain';
      response = 'RBAC (Role-Based Access Control) is a method of regulating access to resources based on roles. Users are assigned roles, and roles are granted permissions.';
      suggestedActions = ['Learn more about roles', 'Learn about permissions'];
    } else {
      response = 'I\'m here to help you with RBAC management. You can ask me to create roles, assign users, manage permissions, or explain RBAC concepts.';
      suggestedActions = ['Create a new role', 'Assign a user', 'View permissions'];
    }

    return {
      intent,
      parameters,
      response,
      suggestedActions,
    };
  }
}

export const agentService = new AgentService();
