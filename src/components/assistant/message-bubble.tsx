"use client";

import { Message } from "@/lib/stores/assistant-store";
import { Avatar } from "@/components/ui/avatar";
import { Bot, User } from "lucide-react";
import { MarkdownRenderer } from "./markdown-renderer";
import { ListingRecommendationCard } from "./listing-recommendation-card";

interface MessageBubbleProps {
  message: Message;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === "user";

  return (
    <div
      className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}
    >
      {!isUser && (
        <Avatar className="h-8 w-8 bg-[var(--brand-pine)] flex items-center justify-center shrink-0">
          <Bot className="h-4 w-4 text-[var(--brand-ivory)]" />
        </Avatar>
      )}

      <div
        className={`flex flex-col gap-2 max-w-[85%] ${
          isUser ? "items-end" : "items-start"
        }`}
      >
        <div
          className={`rounded-lg px-4 py-2.5 ${
            isUser
              ? "bg-[var(--brand-pine)] text-[var(--brand-ivory)]"
              : "bg-[var(--brand-sage)] text-[var(--brand-charcoal)]"
          }`}
        >
          {isUser ? (
            <p className="text-sm whitespace-pre-wrap break-words">
              {message.content}
            </p>
          ) : (
            <MarkdownRenderer content={message.content} />
          )}
        </div>

        {/* Listing Recommendations */}
        {message.listingRecommendations &&
          message.listingRecommendations.length > 0 && (
            <div className="space-y-2 w-full">
              {message.listingRecommendations.map((listing) => (
                <ListingRecommendationCard
                  key={listing.id}
                  listing={listing}
                />
              ))}
            </div>
          )}

        <span className="text-[10px] text-[var(--brand-charcoal)]/40 px-1">
          {new Date(message.timestamp).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      </div>

      {isUser && (
        <Avatar className="h-8 w-8 bg-[var(--brand-sage)] flex items-center justify-center shrink-0">
          <User className="h-4 w-4 text-[var(--brand-charcoal)]" />
        </Avatar>
      )}
    </div>
  );
}
