import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertMessageSchema, insertRatingSchema, insertUserPreferencesSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Get all restaurants
  app.get("/api/restaurants", async (req, res) => {
    try {
      const restaurants = await storage.getRestaurants();
      res.json(restaurants);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch restaurants" });
    }
  });

  // Search restaurants
  app.post("/api/restaurants/search", async (req, res) => {
    try {
      const filters = req.body;
      const restaurants = await storage.searchRestaurants(filters);
      res.json(restaurants);
    } catch (error) {
      res.status(500).json({ message: "Failed to search restaurants" });
    }
  });

  // Create conversation
  app.post("/api/conversations", async (req, res) => {
    try {
      const { userId } = req.body;
      if (!userId) {
        return res.status(400).json({ message: "userId is required" });
      }
      
      const conversation = await storage.createConversation({ userId });
      res.json(conversation);
    } catch (error) {
      res.status(500).json({ message: "Failed to create conversation" });
    }
  });

  // Get conversation messages
  app.get("/api/conversations/:id/messages", async (req, res) => {
    try {
      const { id } = req.params;
      const messages = await storage.getMessagesByConversation(id);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  // Create message
  app.post("/api/messages", async (req, res) => {
    try {
      const messageData = insertMessageSchema.parse(req.body);
      const message = await storage.createMessage(messageData);
      res.json(message);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid message data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create message" });
    }
  });

  // Get restaurant recommendations based on user input
  app.post("/api/recommendations", async (req, res) => {
    try {
      const { query, userMessage, userId } = req.body;
      const message = query || userMessage;
      
      // Simple keyword extraction for demonstration
      const preferences = {
        cuisine: extractCuisine(message),
        location: extractLocation(message),
        priceRange: extractPriceRange(message),
        ambiance: extractAmbiance(message),
        dietaryRestrictions: extractDietaryRestrictions(message),
      };

      // Filter out undefined values
      const filters = Object.fromEntries(
        Object.entries(preferences).filter(([_, value]) => value !== undefined)
      );

      const restaurants = await storage.searchRestaurants(filters);
      
      // Sort by rating and limit to top 3
      const topRestaurants = restaurants
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 3);

      res.json({ restaurants: topRestaurants, filters });
    } catch (error) {
      console.error('Recommendations error:', error);
      console.error('Error stack:', error instanceof Error ? error.stack : String(error));
      res.status(500).json({ message: "Failed to get recommendations", error: String(error) });
    }
  });

  // Create rating
  app.post("/api/ratings", async (req, res) => {
    try {
      const ratingData = insertRatingSchema.parse(req.body);
      const rating = await storage.createRating(ratingData);
      res.json(rating);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid rating data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create rating" });
    }
  });

  // Get user preferences
  app.get("/api/users/:userId/preferences", async (req, res) => {
    try {
      const { userId } = req.params;
      const preferences = await storage.getUserPreferences(userId);
      res.json(preferences || null);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user preferences" });
    }
  });

  // Update user preferences
  app.post("/api/users/:userId/preferences", async (req, res) => {
    try {
      const { userId } = req.params;
      const preferencesData = insertUserPreferencesSchema.parse({ ...req.body, userId });
      const preferences = await storage.updateUserPreferences(userId, preferencesData);
      res.json(preferences);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid preferences data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update preferences" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Simple keyword extraction functions (in a real app, you'd use NLP)
function extractCuisine(text: string): string | undefined {
  const cuisines = ['italian', 'japanese', 'indian', 'chinese', 'mexican', 'thai', 'french', 'american', 'vegetarian'];
  const lowerText = text.toLowerCase();
  return cuisines.find(cuisine => lowerText.includes(cuisine));
}

function extractLocation(text: string): string | undefined {
  const locations = ['downtown', 'financial district', 'little italy', 'soma', 'mission', 'castro', 'japantown'];
  const lowerText = text.toLowerCase();
  return locations.find(location => lowerText.includes(location));
}

function extractPriceRange(text: string): string | undefined {
  if (text.includes('expensive') || text.includes('$$$')) return '$$$';
  if (text.includes('cheap') || text.includes('budget') || text.includes('$')) return '$';
  if (text.includes('moderate') || text.includes('$$')) return '$$';
  if (text.includes('not too expensive')) return '$$';
  return undefined;
}

function extractAmbiance(text: string): string | undefined {
  const ambiances = ['romantic', 'cozy', 'trendy', 'quiet', 'lively', 'kid-friendly'];
  const lowerText = text.toLowerCase();
  return ambiances.find(ambiance => lowerText.includes(ambiance));
}

function extractDietaryRestrictions(text: string): string[] {
  const restrictions = ['vegetarian', 'vegan', 'gluten-free', 'halal', 'kosher'];
  const lowerText = text.toLowerCase();
  return restrictions.filter(restriction => lowerText.includes(restriction));
}
