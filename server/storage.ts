import { 
  type Restaurant, 
  type InsertRestaurant,
  type Conversation,
  type InsertConversation,
  type Message,
  type InsertMessage,
  type Rating,
  type InsertRating,
  type UserPreferences,
  type InsertUserPreferences
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Restaurants
  getRestaurants(): Promise<Restaurant[]>;
  getRestaurant(id: string): Promise<Restaurant | undefined>;
  searchRestaurants(filters: {
    cuisine?: string;
    location?: string;
    priceRange?: string;
    dietaryRestrictions?: string[];
    ambiance?: string;
  }): Promise<Restaurant[]>;
  
  // Conversations
  createConversation(conversation: InsertConversation): Promise<Conversation>;
  getConversation(id: string): Promise<Conversation | undefined>;
  
  // Messages
  createMessage(message: InsertMessage): Promise<Message>;
  getMessagesByConversation(conversationId: string): Promise<Message[]>;
  
  // Ratings
  createRating(rating: InsertRating): Promise<Rating>;
  getRatingsByRestaurant(restaurantId: string): Promise<Rating[]>;
  getRatingsByUser(userId: string): Promise<Rating[]>;
  
  // User Preferences
  getUserPreferences(userId: string): Promise<UserPreferences | undefined>;
  updateUserPreferences(userId: string, preferences: InsertUserPreferences): Promise<UserPreferences>;
}

export class MemStorage implements IStorage {
  private restaurants: Map<string, Restaurant>;
  private conversations: Map<string, Conversation>;
  private messages: Map<string, Message>;
  private ratings: Map<string, Rating>;
  private userPreferences: Map<string, UserPreferences>;

  constructor() {
    this.restaurants = new Map();
    this.conversations = new Map();
    this.messages = new Map();
    this.ratings = new Map();
    this.userPreferences = new Map();
    
    // Initialize with mock restaurant data
    this.initializeRestaurants();
  }

  private initializeRestaurants() {
    const mockRestaurants: Restaurant[] = [
      {
        id: "1",
        name: "Bella Vista Ristorante",
        description: "Intimate Northern Italian cuisine with handmade pasta and an extensive wine list",
        cuisine: "Northern Italian",
        location: "Financial District",
        priceRange: "$$",
        ambiance: "Romantic",
        rating: 46, // 4.6 stars
        imageUrl: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200",
        dietaryOptions: ["Vegetarian", "Gluten-free"],
        features: ["Reservations Available", "Wine Bar"],
        supportsDelivery: false,
        supportsTakeout: false,
      },
      {
        id: "2",
        name: "Nonna's Kitchen",
        description: "Family-style Southern Italian with homemade recipes and cozy atmosphere",
        cuisine: "Southern Italian",
        location: "Little Italy",
        priceRange: "$$",
        ambiance: "Cozy",
        rating: 44, // 4.4 stars
        imageUrl: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200",
        dietaryOptions: ["Vegetarian"],
        features: ["Walk-ins Welcome", "Family-owned"],
        supportsDelivery: true,
        supportsTakeout: true,
      },
      {
        id: "3",
        name: "Osteria Moderna",
        description: "Contemporary Italian with creative twists on classic dishes and craft cocktails",
        cuisine: "Modern Italian",
        location: "SoMa District",
        priceRange: "$$",
        ambiance: "Trendy",
        rating: 47, // 4.7 stars
        imageUrl: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200",
        dietaryOptions: ["Vegetarian", "Vegan", "Gluten-free"],
        features: ["Reservations Recommended", "Craft Cocktails"],
        supportsDelivery: true,
        supportsTakeout: false,
      },
      {
        id: "4",
        name: "Tokyo Sushi Bar",
        description: "Authentic Japanese sushi with fresh fish flown in daily",
        cuisine: "Japanese",
        location: "Japantown",
        priceRange: "$$$",
        ambiance: "Quiet",
        rating: 48, // 4.8 stars
        imageUrl: "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200",
        dietaryOptions: ["Gluten-free"],
        features: ["Omakase Available", "Sake Bar"],
        supportsDelivery: false,
        supportsTakeout: true,
      },
      {
        id: "5",
        name: "The Green Table",
        description: "Farm-to-table vegetarian cuisine with seasonal organic ingredients",
        cuisine: "Vegetarian",
        location: "Mission District",
        priceRange: "$$",
        ambiance: "Kid-friendly",
        rating: 43, // 4.3 stars
        imageUrl: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200",
        dietaryOptions: ["Vegetarian", "Vegan", "Gluten-free"],
        features: ["Outdoor Seating", "Brunch Available"],
        supportsDelivery: true,
        supportsTakeout: true,
      },
      {
        id: "6",
        name: "Spice Route",
        description: "Authentic Indian cuisine with traditional tandoor cooking",
        cuisine: "Indian",
        location: "Castro District",
        priceRange: "$",
        ambiance: "Lively",
        rating: 42, // 4.2 stars
        imageUrl: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200",
        dietaryOptions: ["Vegetarian", "Vegan", "Halal"],
        features: ["Buffet Available", "Spice Level Options"],
        supportsDelivery: true,
        supportsTakeout: true,
      }
    ];

    mockRestaurants.forEach(restaurant => {
      this.restaurants.set(restaurant.id, restaurant);
    });
  }

  async getRestaurants(): Promise<Restaurant[]> {
    return Array.from(this.restaurants.values());
  }

  async getRestaurant(id: string): Promise<Restaurant | undefined> {
    return this.restaurants.get(id);
  }

  async searchRestaurants(filters: {
    cuisine?: string;
    location?: string;
    priceRange?: string;
    dietaryRestrictions?: string[];
    ambiance?: string;
  }): Promise<Restaurant[]> {
    const restaurants = Array.from(this.restaurants.values());
    
    return restaurants.filter(restaurant => {
      if (filters.cuisine && !restaurant.cuisine.toLowerCase().includes(filters.cuisine.toLowerCase())) {
        return false;
      }
      
      if (filters.location && !restaurant.location.toLowerCase().includes(filters.location.toLowerCase())) {
        return false;
      }
      
      if (filters.priceRange && restaurant.priceRange !== filters.priceRange) {
        return false;
      }
      
      if (filters.dietaryRestrictions && filters.dietaryRestrictions.length > 0) {
        const hasAllDietaryOptions = filters.dietaryRestrictions.every(restriction =>
          restaurant.dietaryOptions?.some(option => 
            option.toLowerCase().includes(restriction.toLowerCase())
          ) || false
        );
        if (!hasAllDietaryOptions) {
          return false;
        }
      }
      
      if (filters.ambiance && !restaurant.ambiance.toLowerCase().includes(filters.ambiance.toLowerCase())) {
        return false;
      }
      
      return true;
    });
  }

  async createConversation(insertConversation: InsertConversation): Promise<Conversation> {
    const id = randomUUID();
    const conversation: Conversation = {
      ...insertConversation,
      id,
      createdAt: new Date(),
    };
    this.conversations.set(id, conversation);
    return conversation;
  }

  async getConversation(id: string): Promise<Conversation | undefined> {
    return this.conversations.get(id);
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const id = randomUUID();
    const message: Message = {
      ...insertMessage,
      data: insertMessage.data || null,
      messageType: insertMessage.messageType || null,
      id,
      createdAt: new Date(),
    };
    this.messages.set(id, message);
    return message;
  }

  async getMessagesByConversation(conversationId: string): Promise<Message[]> {
    return Array.from(this.messages.values())
      .filter(message => message.conversationId === conversationId)
      .sort((a, b) => a.createdAt!.getTime() - b.createdAt!.getTime());
  }

  async createRating(insertRating: InsertRating): Promise<Rating> {
    const id = randomUUID();
    const rating: Rating = {
      ...insertRating,
      feedback: insertRating.feedback || null,
      wouldReturn: insertRating.wouldReturn || null,
      preferenceUpdates: insertRating.preferenceUpdates || null,
      id,
      createdAt: new Date(),
    };
    this.ratings.set(id, rating);
    return rating;
  }

  async getRatingsByRestaurant(restaurantId: string): Promise<Rating[]> {
    return Array.from(this.ratings.values())
      .filter(rating => rating.restaurantId === restaurantId);
  }

  async getRatingsByUser(userId: string): Promise<Rating[]> {
    return Array.from(this.ratings.values())
      .filter(rating => rating.userId === userId);
  }

  async getUserPreferences(userId: string): Promise<UserPreferences | undefined> {
    return Array.from(this.userPreferences.values())
      .find(prefs => prefs.userId === userId);
  }

  async updateUserPreferences(userId: string, insertPreferences: InsertUserPreferences): Promise<UserPreferences> {
    const existing = await this.getUserPreferences(userId);
    const id = existing?.id || randomUUID();
    
    const preferences: UserPreferences = {
      ...insertPreferences,
      location: insertPreferences.location || null,
      priceRange: insertPreferences.priceRange || null,
      dietaryRestrictions: insertPreferences.dietaryRestrictions || null,
      cuisinePreferences: insertPreferences.cuisinePreferences || null,
      ambiancePreferences: insertPreferences.ambiancePreferences || null,
      id,
      updatedAt: new Date(),
    };
    
    this.userPreferences.set(id, preferences);
    return preferences;
  }
}

export const storage = new MemStorage();
