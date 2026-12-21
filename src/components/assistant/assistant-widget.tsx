"use client";

import { useState, useEffect } from "react";
import { MessageCircle, X, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChatWindow } from "./chat-window";
import { useAssistantStore } from "@/lib/stores/assistant-store";

export function AssistantWidget() {
  const { isOpen, isMinimized, toggleOpen, toggleMinimize } =
    useAssistantStore();
  const [mounted, setMounted] = useState(false);

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return (
    <>
      {/* Floating Chat Button */}
      {!isOpen && (
        <Button
          onClick={toggleOpen}
          className="fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full bg-[var(--brand-pine)] text-[var(--brand-ivory)] shadow-lg hover:bg-[var(--brand-pine)]/90 hover:scale-110 transition-all duration-200"
          aria-label="Open Bechedaw Assistant"
        >
          <MessageCircle className="h-6 w-6" />
        </Button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div
          className={`fixed z-50 transition-all duration-300 ${
            isMinimized
              ? "bottom-6 right-6 w-80 h-16"
              : "bottom-6 right-6 w-[400px] h-[600px] max-w-[calc(100vw-3rem)] max-h-[calc(100vh-3rem)]"
          } md:w-[400px] md:h-[600px] md:max-w-none md:max-h-none`}
        >
          <div className="relative h-full w-full bg-white rounded-lg shadow-2xl border border-[var(--brand-sage)] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 bg-[var(--brand-pine)] text-[var(--brand-ivory)]">
              <div className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5" />
                <div>
                  <h3 className="font-heading font-semibold text-sm">
                    Bechedaw Assistant
                  </h3>
                  {!isMinimized && (
                    <p className="text-xs opacity-90">
                      Ask me anything about listings
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleMinimize}
                  className="h-8 w-8 p-0 hover:bg-white/10 text-[var(--brand-ivory)]"
                  aria-label={isMinimized ? "Maximize" : "Minimize"}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleOpen}
                  className="h-8 w-8 p-0 hover:bg-white/10 text-[var(--brand-ivory)]"
                  aria-label="Close assistant"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Chat Content */}
            {!isMinimized && (
              <div className="flex-1 min-h-0">
                <ChatWindow />
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
