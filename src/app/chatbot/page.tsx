
'use client';

import { useState, useRef, useEffect } from 'react';
import { askChatbot } from '@/ai/flows/chatbot-flow';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Send, User, Bot, Loader2, MessageSquare } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUser } from '@/firebase';
import { Skeleton } from '@/components/ui/skeleton';

type Message = {
  role: 'user' | 'model';
  content: string;
};

export default function ChatbotPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { user } = useUser();

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const result = await askChatbot({
        prompt: input,
        history: messages.map(m => ({ role: m.role, content: m.content })),
      });
      const modelMessage: Message = { role: 'model', content: result.response };
      setMessages(prev => [...prev, modelMessage]);
    } catch (error) {
      console.error('Chatbot error:', error);
      const errorMessage: Message = {
        role: 'model',
        content: 'Sorry, I encountered an error. Please try again.',
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-3xl">
            <MessageSquare className="w-8 h-8 text-accent" />
            AI Chatbot
          </CardTitle>
          <CardDescription>
            Your general-purpose AI assistant for any aviation-related questions.
          </CardDescription>
        </CardHeader>
      </Card>
      <Card className="flex flex-1 flex-col">
        <CardContent className="flex-1 flex flex-col p-4">
          <ScrollArea className="flex-1 space-y-4 pr-4" ref={scrollAreaRef}>
            <div className="space-y-6">
                {messages.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8">
                        <Bot className="w-16 h-16 mb-4" />
                        <h3 className="text-xl font-semibold text-foreground">Welcome to Wingman AI Chat</h3>
                        <p>Ask me anything about regulations, procedures, or aviation knowledge.</p>
                    </div>
                )}
                {messages.map((message, index) => (
                <div
                    key={index}
                    className={cn(
                    'flex items-start gap-4',
                    message.role === 'user' ? 'justify-end' : ''
                    )}
                >
                    {message.role === 'model' && (
                    <Avatar className="h-9 w-9 border-2 border-accent">
                        <AvatarFallback>
                        <Bot className="h-5 w-5 text-accent" />
                        </AvatarFallback>
                    </Avatar>
                    )}
                    <div
                    className={cn(
                        'max-w-xl rounded-lg px-4 py-3',
                        message.role === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
                    )}
                    >
                        <p className="text-sm">{message.content}</p>
                    </div>
                    {message.role === 'user' && (
                    <Avatar className="h-9 w-9">
                         <AvatarFallback>{user?.displayName?.[0] || 'U'}</AvatarFallback>
                    </Avatar>
                    )}
                </div>
                ))}
                 {isLoading && (
                    <div className="flex items-start gap-4">
                         <Avatar className="h-9 w-9 border-2 border-accent">
                            <AvatarFallback>
                                <Bot className="h-5 w-5 text-accent" />
                            </AvatarFallback>
                        </Avatar>
                         <div className="max-w-xl rounded-lg px-4 py-3 bg-muted space-y-2">
                           <Skeleton className="h-4 w-48" />
                           <Skeleton className="h-4 w-32" />
                        </div>
                    </div>
                )}
            </div>
          </ScrollArea>
          <form onSubmit={handleSubmit} className="mt-4 flex items-center gap-2 border-t pt-4">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about FAR 91.113..."
              disabled={isLoading}
              className="flex-1"
            />
            <Button type="submit" disabled={isLoading || !input.trim()}>
              {isLoading ? <Loader2 className="animate-spin" /> : <Send />}
              <span className="sr-only">Send</span>
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
