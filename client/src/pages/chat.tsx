import { useState, useEffect, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import ChatMessage from "@/components/chat-message";
import ChatInput from "@/components/chat-input";
import { type Message, type Restaurant } from "@shared/schema";

export default function Chat() {
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [userId] = useState("user-" + Date.now()); // Simple user ID for demo
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  // Create conversation on mount
  useEffect(() => {
    const createConversation = async () => {
      try {
        const response = await apiRequest("POST", "/api/conversations", { userId });
        const conversation = await response.json();
        setConversationId(conversation.id);
      } catch (error) {
        console.error("Failed to create conversation:", error);
      }
    };

    createConversation();
  }, [userId]);

  // Fetch messages
  const { data: messages = [] } = useQuery<Message[]>({
    queryKey: ["/api/conversations", conversationId, "messages"],
    enabled: !!conversationId,
  });

  // Create message mutation
  const createMessageMutation = useMutation({
    mutationFn: async (messageData: any) => {
      const response = await apiRequest("POST", "/api/messages", messageData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations", conversationId, "messages"] });
    },
  });

  // Get recommendations mutation
  const getRecommendationsMutation = useMutation({
    mutationFn: async (data: { userMessage: string; userId: string }) => {
      const response = await apiRequest("POST", "/api/recommendations", data);
      return response.json();
    },
    onSuccess: async (data: { restaurants: Restaurant[]; filters: any }) => {
      if (conversationId) {
        // Add bot response with recommendations
        await createMessageMutation.mutateAsync({
          conversationId,
          isBot: true,
          content: `Great! I found ${data.restaurants.length} restaurants that match your preferences:`,
          messageType: "restaurants",
          data: { restaurants: data.restaurants, filters: data.filters },
        });
      }
    },
  });

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Add welcome message if no messages
  useEffect(() => {
    if (conversationId && messages.length === 0) {
      createMessageMutation.mutate({
        conversationId,
        isBot: true,
        content: "Hi! I'm your restaurant recommendation assistant. I'll help you find the perfect dining spot based on your preferences. What kind of meal are you looking for today?",
        messageType: "text",
        data: {},
      });
    }
  }, [conversationId, messages.length]);

  const handleSendMessage = async (message: string) => {
    if (!conversationId || !message.trim()) return;

    // Add user message
    await createMessageMutation.mutateAsync({
      conversationId,
      isBot: false,
      content: message,
      messageType: "text",
      data: {},
    });

    // Get recommendations
    await getRecommendationsMutation.mutateAsync({
      userMessage: message,
      userId,
    });
  };

  const handlePreferencesSubmit = async (preferences: any) => {
    if (!conversationId) return;

    // Add user message about preferences
    await createMessageMutation.mutateAsync({
      conversationId,
      isBot: false,
      content: "Here are my preferences:",
      messageType: "preferences",
      data: preferences,
    });

    // Search with specific filters
    try {
      const response = await apiRequest("POST", "/api/restaurants/search", preferences);
      const restaurants = await response.json();
      
      await createMessageMutation.mutateAsync({
        conversationId,
        isBot: true,
        content: `Perfect! I found ${restaurants.length} restaurants that match your preferences:`,
        messageType: "restaurants",
        data: { restaurants: restaurants.slice(0, 3), filters: preferences },
      });
    } catch (error) {
      console.error("Failed to search restaurants:", error);
    }
  };

  const handleRatingSubmit = async (rating: any) => {
    if (!conversationId) return;

    try {
      await apiRequest("POST", "/api/ratings", { ...rating, userId });
      
      await createMessageMutation.mutateAsync({
        conversationId,
        isBot: true,
        content: "Thank you for your feedback! I'll use this to give you even better recommendations next time. Is there anything else I can help you with?",
        messageType: "text",
        data: {},
      });
    } catch (error) {
      console.error("Failed to submit rating:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                <i className="fas fa-utensils text-white text-lg"></i>
              </div>
              <div>
                <h1 className="text-xl font-semibold text-secondary">RestaurantBot</h1>
                <p className="text-sm text-gray-500">Your dining companion</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto bg-white min-h-screen">
        {/* Chat Interface */}
        <div className="flex flex-col h-screen">
          {/* Chat Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4" data-testid="chat-messages">
            {messages.map((message) => (
              <ChatMessage
                key={message.id}
                message={message}
                onPreferencesSubmit={handlePreferencesSubmit}
                onRatingSubmit={handleRatingSubmit}
              />
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input Area */}
          <ChatInput 
            onSendMessage={handleSendMessage}
            disabled={createMessageMutation.isPending || getRecommendationsMutation.isPending}
          />
        </div>
      </div>
    </div>
  );
}
