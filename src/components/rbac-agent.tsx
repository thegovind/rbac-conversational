import { useState, useEffect, useRef } from 'react';
import { useKV } from '@github/spark/hooks';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChatMessage, RBACOperation, Role, User, Permission } from '@/lib/types';
import { RBACEngine } from '@/lib/rbac-engine';
import { ChatCircle, PaperPlaneTilt, Shield, User as UserIcon, Gear } from '@phosphor-icons/react';
import { toast } from 'sonner';

interface RBACAgentProps {
  rbacEngine: RBACEngine;
  onOperationExecuted: (operation: RBACOperation) => void;
}

export function RBACAgent({ rbacEngine, onOperationExecuted }: RBACAgentProps) {
  const [messages, setMessages] = useKV<ChatMessage[]>("rbac-chat-history", []);
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const addMessage = (content: string, sender: 'user' | 'agent', context?: any) => {
    const newMessage: ChatMessage = {
      id: crypto.randomUUID(),
      content,
      sender,
      timestamp: new Date(),
      context
    };
    setMessages((prev) => [...(prev || []), newMessage]);
  };

  const processUserMessage = async (message: string) => {
    setIsProcessing(true);
    addMessage(message, 'user');

    try {
      const prompt = (window as any).spark.llmPrompt`
        You are an RBAC (Role-Based Access Control) expert agent. Analyze this user message and determine:
        1. The intent (explain, create_role, assign_permission, assign_user, query, or general_help)
        2. Extract any relevant parameters
        3. Provide a helpful response

        User message: "${message}"

        Available RBAC operations:
        - Create roles with permissions
        - Assign users to roles
        - Explain RBAC concepts
        - Query current permissions and roles
        - Manage role hierarchies

        Current system state:
        - Roles: Available
        - Users: ${rbacEngine ? 'System active' : 'System inactive'}

        Respond with a JSON object containing:
        {
          "intent": "explain|create_role|assign_permission|assign_user|query|general_help",
          "parameters": {},
          "response": "Your helpful response to the user",
          "suggestedActions": ["action1", "action2"]
        }
      `;

      const result = await (window as any).spark.llm(prompt, 'gpt-4o', true);
      const parsed = JSON.parse(result);

      // Execute the operation based on intent
      let operationResult: any = null;
      
      switch (parsed.intent) {
        case 'create_role':
          operationResult = await handleCreateRole(parsed.parameters);
          break;
        case 'assign_user':
          operationResult = await handleAssignUser(parsed.parameters);
          break;
        case 'query':
          operationResult = await handleQuery(parsed.parameters);
          break;
        default:
          // For explanations and general help, just show the response
          break;
      }

      addMessage(parsed.response, 'agent', {
        intent: parsed.intent,
        suggestedActions: parsed.suggestedActions,
        operationResult
      });

      if (operationResult?.success) {
        onOperationExecuted({
          type: parsed.intent,
          params: parsed.parameters,
          success: true,
          result: operationResult
        });
      }

    } catch (error) {
      addMessage(
        "I apologize, but I encountered an error processing your request. Could you please rephrase or try a more specific question?", 
        'agent'
      );
      toast.error("Failed to process message");
    }

    setIsProcessing(false);
  };

  const handleCreateRole = async (params: any) => {
    try {
      // This would integrate with your RBAC system
      return {
        success: true,
        message: "Role creation initiated. Please use the role management interface to complete the setup."
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const handleAssignUser = async (params: any) => {
    try {
      // This would integrate with your RBAC system
      return {
        success: true,
        message: "User assignment initiated. Please verify the assignment in the user management section."
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const handleQuery = async (params: any) => {
    try {
      // Query current system state
      return {
        success: true,
        data: "Current system information retrieved successfully."
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isProcessing) return;
    
    const message = input.trim();
    setInput('');
    processUserMessage(message);
  };

  const clearChat = () => {
    setMessages([]);
    toast.success("Chat history cleared");
  };

  const suggestedQuestions = [
    "How does RBAC work?",
    "Create a new admin role",
    "Show me current user permissions",
    "Explain role hierarchies"
  ];

  return (
    <Card className="flex flex-col h-[600px]">
      <div className="p-4 border-b bg-gradient-to-r from-primary to-accent text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ChatCircle className="w-5 h-5" />
            <h3 className="font-semibold">RBAC Assistant</h3>
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={clearChat}
            className="text-white hover:bg-white/20"
          >
            Clear
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        {(messages || []).length === 0 && (
          <div className="text-center text-muted-foreground py-8">
            <Shield className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
            <p className="mb-4">Welcome! I'm your RBAC assistant.</p>
            <p className="text-sm mb-4">Try asking:</p>
            <div className="space-y-2">
              {suggestedQuestions.map((question, i) => (
                <Button
                  key={i}
                  variant="outline"
                  size="sm"
                  onClick={() => setInput(question)}
                  className="block mx-auto"
                >
                  {question}
                </Button>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-4">
          {(messages || []).map((message) => (
            <div
              key={message.id}
              className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-lg p-3 ${
                  message.sender === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-foreground'
                }`}
              >
                <p>{message.content}</p>
                {message.context?.suggestedActions && (
                  <div className="mt-3 flex flex-wrap gap-1">
                    {message.context.suggestedActions.map((action: string, i: number) => (
                      <Badge key={i} variant="secondary" className="text-xs">
                        {action}
                      </Badge>
                    ))}
                  </div>
                )}
                <p className="text-xs opacity-70 mt-1">
                  {new Date(message.timestamp).toLocaleTimeString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>

      <form onSubmit={handleSubmit} className="p-4 border-t">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about RBAC, roles, permissions..."
            disabled={isProcessing}
            className="flex-1"
          />
          <Button 
            type="submit" 
            disabled={!input.trim() || isProcessing}
            className="px-3"
          >
            <PaperPlaneTilt className="w-4 h-4" />
          </Button>
        </div>
      </form>
    </Card>
  );
}