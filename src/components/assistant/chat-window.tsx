"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAssistantStore } from "@/lib/stores/assistant-store";
import { MessageBubble } from "./message-bubble";
import { EmptyState } from "./empty-state";
import { sendChatMessage } from "@/lib/api/assistant";
import { toast } from "sonner";

export function ChatWindow() {
  const { messages, isLoading, interactionId, addMessage, setLoading, setInteractionId, clearMessages } =
    useAssistantStore();
  const [input, setInput] = useState("");
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    // Try to scroll using the viewport selector
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector(
        '[data-slot="scroll-area-viewport"]'
      );
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }
    
    // Also try scrolling with a ref at the end of messages
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");

    // Add user message
    addMessage({
      role: "user",
      content: userMessage,
    });

    // Call real AI API
    setLoading(true);
    try {
      const response = await sendChatMessage({
        message: userMessage,
        previousInteractionId: interactionId || undefined,
      });

      // Store interaction ID for continuity
      setInteractionId(response.interactionId);

      // Add assistant response
      addMessage({
        role: "assistant",
        content: response.message,
        listingRecommendations: response.listingRecommendations,
      });
    } catch (error) {
      console.error("Assistant API error:", error);
      
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      
      // Add error message to chat
      addMessage({
        role: "assistant",
        content: `I'm sorry, I encountered an error: ${errorMessage}\n\nPlease try again or rephrase your question.`,
      });

      toast.error("Failed to get response from assistant");
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleClearChat = () => {
    if (
      window.confirm(
        "Are you sure you want to clear all conversation history?"
      )
    ) {
      clearMessages();
    }
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Messages Area */}
      <ScrollArea
        ref={scrollAreaRef}
        className="flex-1 min-h-0 p-4"
      >
        {messages.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="space-y-4">
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
            {isLoading && (
              <div className="flex items-center gap-2 text-[var(--brand-charcoal)]/60">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">Thinking...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </ScrollArea>

      {/* Input Area */}
      <div className="border-t border-[var(--brand-sage)] p-4 bg-[var(--brand-ivory)]">
        {messages.length > 0 && (
          <div className="mb-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearChat}
              className="h-7 text-xs text-[var(--brand-charcoal)]/60 hover:text-[var(--brand-charcoal)]"
            >
              <Trash2 className="h-3 w-3 mr-1" />
              Clear chat
            </Button>
          </div>
        )}
        <div className="flex items-center gap-2">
          <Input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about listings, prices, or how to sell..."
            disabled={isLoading}
            className="flex-1 bg-white border-[var(--brand-sage)] focus:border-[var(--brand-pine)] focus:ring-[var(--brand-pine)]"
          />
          <Button
            onClick={handleSendMessage}
            disabled={!input.trim() || isLoading}
            className="bg-[var(--brand-pine)] hover:bg-[var(--brand-pine)]/90 text-[var(--brand-ivory)]"
            size="sm"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
