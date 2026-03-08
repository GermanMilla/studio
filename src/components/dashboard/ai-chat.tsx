"use client";

import React, { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageSquare, Send, Bot, User as UserIcon } from "lucide-react";
import { aiBudgetAdvisorChat } from "@/ai/flows/ai-budget-advisor-chat";
import { Category, Transaction } from "@/lib/db";

interface Message {
  role: "user" | "ai";
  content: string;
}

export function AiChat({ categories, transactions }: { categories: Category[], transactions: Transaction[] }) {
  const [messages, setMessages] = useState<Message[]>([
    { role: "ai", content: "Hello! I'm FinaChat AI. How can I help you optimize your budget today?" },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const financialContext = JSON.stringify({
    categories: categories.map(c => ({ name: c.name, type: c.type, limit: c.limit })),
    summary: {
      totalIncome: transactions.filter(t => t.type === 'income').reduce((a, b) => a + Number(b.amount), 0),
      totalExpense: transactions.filter(t => t.type === 'expense').reduce((a, b) => a + Number(b.amount), 0)
    }
  });

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    setIsLoading(true);

    try {
      const result = await aiBudgetAdvisorChat({
        userMessage: userMsg,
        financialContext: financialContext,
      });
      setMessages((prev) => [...prev, { role: "ai", content: result.advisorResponse }]);
    } catch (error) {
      setMessages((prev) => [...prev, { role: "ai", content: "Sorry, I encountered an error. Please try again later." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="flex flex-col h-[500px]">
      <CardHeader className="border-b">
        <CardTitle className="text-lg flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-primary" />
          FinaChat AI Advisor
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex items-start gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}
              >
                <div className={`mt-1 p-2 rounded-full ${m.role === "user" ? "bg-accent" : "bg-primary"}`}>
                  {m.role === "user" ? <UserIcon className="h-4 w-4 text-white" /> : <Bot className="h-4 w-4 text-white" />}
                </div>
                <div className={`chat-bubble ${m.role === "user" ? "chat-bubble-user" : "chat-bubble-ai"}`}>
                  {m.content}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-primary animate-pulse">
                  <Bot className="h-4 w-4 text-white" />
                </div>
                <div className="chat-bubble chat-bubble-ai italic">FinaChat is thinking...</div>
              </div>
            )}
            <div ref={scrollRef} />
          </div>
        </ScrollArea>
        <div className="p-4 border-t bg-muted/30">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex gap-2"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your spending habits..."
              disabled={isLoading}
              className="bg-white"
            />
            <Button type="submit" size="icon" disabled={isLoading} className="bg-primary">
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}