import { useState, useEffect } from 'react';
import { Card } from '../ui/card';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Send, Bot, User } from 'lucide-react';
import { Alert, AlertDescription } from '../ui/alert';
import { chatbotAPI } from '../../services/api';

interface Message {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: Date;
}

const INITIAL_MESSAGE: Message = {
  id: '0',
  sender: 'bot',
  text: "Hello! I'm your lifestyle assistant. I can help you with:\n\n• Diet and nutrition advice\n• Exercise recommendations\n• Stress management techniques\n• Sleep improvement tips\n• General wellness guidance\n\nHow can I help you today?",
  timestamp: new Date(),
};

export function Chatbot() {
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Load chat history
    const loadHistory = async () => {
      try {
        const response = await chatbotAPI.getHistory(50);
        if (response.success && response.data && response.data.length > 0) {
          const historyMessages: Message[] = response.data.map((msg: any) => ({
            id: msg._id || msg.id,
            sender: msg.role === 'user' ? 'user' : 'bot',
            text: msg.content,
            timestamp: new Date(msg.timestamp || msg.createdAt),
          }));
          setMessages([INITIAL_MESSAGE, ...historyMessages]);
        }
      } catch (err) {
        console.error('Failed to load chat history:', err);
      }
    };
    loadHistory();
  }, []);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = input;
    setInput('');
    setLoading(true);
    setError('');

    try {
      const response = await chatbotAPI.sendMessage(currentInput);
      if (response.success && response.data) {
        const assistantMessage: Message = {
          id: response.data.assistantMessage._id || response.data.assistantMessage.id || (Date.now() + 1).toString(),
          sender: 'bot',
          text: response.data.assistantMessage.content,
          timestamp: new Date(response.data.assistantMessage.timestamp || new Date()),
        };
        setMessages(prev => [...prev, assistantMessage]);
      } else {
        throw new Error('Failed to get response');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to send message. Please try again.');
      // Add error message to chat
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: 'I apologize, but I\'m having trouble connecting right now. Please try again later.',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl mb-2">Lifestyle Assistant</h2>
        <p className="text-muted-foreground">
          Get personalized lifestyle guidance for better blood pressure management
        </p>
      </div>

      <Alert>
        <AlertDescription>
          <strong>Important:</strong> This chatbot provides lifestyle advice only. It cannot prescribe medications, recommend dosages, or provide medical diagnoses. Always consult your doctor for medical advice.
        </AlertDescription>
      </Alert>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card className="flex flex-col h-[600px]">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 ${message.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
            >
              <div className={`size-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                message.sender === 'bot' ? 'bg-blue-100' : 'bg-gray-200'
              }`}>
                {message.sender === 'bot' ? (
                  <Bot className="size-5 text-blue-600" />
                ) : (
                  <User className="size-5 text-gray-600" />
                )}
              </div>
              <div className={`max-w-[70%] ${message.sender === 'user' ? 'text-right' : 'text-left'}`}>
                <div className={`inline-block rounded-lg p-3 ${
                  message.sender === 'bot' 
                    ? 'bg-blue-50 text-left' 
                    : 'bg-primary text-primary-foreground'
                }`}>
                  <p className="whitespace-pre-line text-sm">{message.text}</p>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {message.timestamp.toLocaleTimeString()}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Input */}
        <div className="border-t p-4">
          <div className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask about diet, exercise, stress management..."
              className="flex-1"
            />
            <Button onClick={handleSend} disabled={!input.trim() || loading}>
              <Send className="size-4" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
