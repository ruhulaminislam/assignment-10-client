"use client";

import { createContext, useContext, useState, useCallback, ReactNode, useEffect, createElement } from "react";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  listingRecommendations?: ListingRecommendation[];
}

export interface ListingRecommendation {
  id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  condition: string;
  location: string;
  images: string[];
}

interface AssistantContextType {
  isOpen: boolean;
  isMinimized: boolean;
  messages: Message[];
  isLoading: boolean;
  interactionId: string | null;
  toggleOpen: () => void;
  toggleMinimize: () => void;
  addMessage: (message: Omit<Message, "id" | "timestamp">) => void;
  setLoading: (loading: boolean) => void;
  setInteractionId: (id: string | null) => void;
  clearMessages: () => void;
}

const AssistantContext = createContext<AssistantContextType | undefined>(undefined);

export function AssistantProvider(props: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [interactionId, setInteractionIdState] = useState<string | null>(null);

  // Load messages from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem("bechedaw-assistant-messages");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        // Convert timestamp strings back to Date objects
        const messagesWithDates = parsed.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp),
        }));
        setMessages(messagesWithDates);
      } catch (error) {
        console.error("Failed to load assistant messages:", error);
      }
    }

    const storedInteractionId = localStorage.getItem("bechedaw-assistant-interaction-id");
    if (storedInteractionId) {
      setInteractionIdState(storedInteractionId);
    }
  }, []);

  // Save messages to localStorage whenever they change
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem("bechedaw-assistant-messages", JSON.stringify(messages));
    }
  }, [messages]);

  // Save interaction ID to localStorage
  useEffect(() => {
    if (interactionId) {
      localStorage.setItem("bechedaw-assistant-interaction-id", interactionId);
    }
  }, [interactionId]);

  const toggleOpen = useCallback(() => {
    setIsOpen((prev) => !prev);
    setIsMinimized(false);
  }, []);

  const toggleMinimize = useCallback(() => {
    setIsMinimized((prev) => !prev);
  }, []);

  const addMessage = useCallback((message: Omit<Message, "id" | "timestamp">) => {
    const newMessage: Message = {
      ...message,
      id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, newMessage]);
  }, []);

  const setInteractionId = useCallback((id: string | null) => {
    setInteractionIdState(id);
    if (!id) {
      localStorage.removeItem("bechedaw-assistant-interaction-id");
    }
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([]);
    setInteractionIdState(null);
    localStorage.removeItem("bechedaw-assistant-messages");
    localStorage.removeItem("bechedaw-assistant-interaction-id");
  }, []);

  const contextValue: AssistantContextType = {
    isOpen,
    isMinimized,
    messages,
    isLoading,
    interactionId,
    toggleOpen,
    toggleMinimize,
    addMessage,
    setLoading: setIsLoading,
    setInteractionId,
    clearMessages,
  };

  return createElement(
    AssistantContext.Provider,
    { value: contextValue },
    props.children
  );
}

export function useAssistantStore() {
  const context = useContext(AssistantContext);
  if (!context) {
    throw new Error("useAssistantStore must be used within AssistantProvider");
  }
  return context;
}
