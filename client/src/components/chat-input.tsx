import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  disabled?: boolean;
}

export default function ChatInput({ onSendMessage, disabled }: ChatInputProps) {
  const [message, setMessage] = useState("");

  const handleSubmit = () => {
    if (message.trim() && !disabled) {
      onSendMessage(message);
      setMessage("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleQuickAction = (action: string) => {
    switch (action) {
      case "new-search":
        onSendMessage("I'd like to search for new restaurants with different preferences.");
        break;
      case "change-cuisine":
        onSendMessage("Can you recommend restaurants with a different cuisine?");
        break;
      case "rate-experience":
        onSendMessage("I'd like to rate my recent dining experience.");
        break;
    }
  };

  return (
    <div className="border-t bg-white p-4">
      <div className="flex items-end space-x-3">
        <div className="flex-1">
          <Textarea
            placeholder="Ask for more recommendations, modify preferences, or let me know how your meal went..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            rows={2}
            className="resize-none"
            disabled={disabled}
            data-testid="textarea-message-input"
          />
        </div>
        <Button 
          onClick={handleSubmit}
          disabled={disabled || !message.trim()}
          className="flex-shrink-0"
          data-testid="button-send-message"
        >
          <i className="fas fa-paper-plane"></i>
        </Button>
      </div>
      
      {/* Quick Action Buttons */}
      <div className="flex flex-wrap gap-2 mt-3">
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleQuickAction("new-search")}
          disabled={disabled}
          data-testid="button-quick-new-search"
        >
          <i className="fas fa-search mr-1"></i>New Search
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleQuickAction("change-cuisine")}
          disabled={disabled}
          data-testid="button-quick-change-cuisine"
        >
          <i className="fas fa-utensils mr-1"></i>Different Cuisine
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleQuickAction("rate-experience")}
          disabled={disabled}
          data-testid="button-quick-rate-experience"
        >
          <i className="fas fa-star mr-1"></i>Rate Experience
        </Button>
      </div>
    </div>
  );
}
