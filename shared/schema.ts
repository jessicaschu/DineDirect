import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, json, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const restaurants = pgTable("restaurants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description").notNull(),
  cuisine: text("cuisine").notNull(),
  location: text("location").notNull(),
  priceRange: varchar("price_range", { length: 3 }).notNull(), // $, $$, $$$
  ambiance: text("ambiance").notNull(),
  rating: integer("rating").notNull(), // 1-5 stars * 10 (so 46 = 4.6 stars)
  imageUrl: text("image_url").notNull(),
  dietaryOptions: json("dietary_options").$type<string[]>().default([]),
  features: json("features").$type<string[]>().default([]),
  supportsDelivery: boolean("supports_delivery").default(false),
  supportsTakeout: boolean("supports_takeout").default(false),
});

export const conversations = pgTable("conversations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: text("user_id").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  conversationId: varchar("conversation_id").notNull(),
  isBot: boolean("is_bot").notNull(),
  content: text("content").notNull(),
  messageType: varchar("message_type", { length: 50 }).default("text"), // text, preferences, restaurants, rating
  data: json("data").$type<any>().default({}),
  createdAt: timestamp("created_at").defaultNow(),
});

export const ratings = pgTable("ratings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  restaurantId: varchar("restaurant_id").notNull(),
  userId: text("user_id").notNull(),
  rating: integer("rating").notNull(), // 1-5 stars
  feedback: text("feedback"),
  wouldReturn: varchar("would_return", { length: 10 }), // yes, no, maybe
  preferenceUpdates: text("preference_updates"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userPreferences = pgTable("user_preferences", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: text("user_id").notNull(),
  location: text("location"),
  cuisinePreferences: json("cuisine_preferences").$type<string[]>().default([]),
  priceRange: varchar("price_range", { length: 3 }),
  dietaryRestrictions: json("dietary_restrictions").$type<string[]>().default([]),
  ambiancePreferences: json("ambiance_preferences").$type<string[]>().default([]),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertRestaurantSchema = createInsertSchema(restaurants).omit({
  id: true,
});

export const insertConversationSchema = createInsertSchema(conversations).omit({
  id: true,
  createdAt: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
});

export const insertRatingSchema = createInsertSchema(ratings).omit({
  id: true,
  createdAt: true,
});

export const insertUserPreferencesSchema = createInsertSchema(userPreferences).omit({
  id: true,
  updatedAt: true,
});

export type Restaurant = typeof restaurants.$inferSelect;
export type InsertRestaurant = z.infer<typeof insertRestaurantSchema>;
export type Conversation = typeof conversations.$inferSelect;
export type InsertConversation = z.infer<typeof insertConversationSchema>;
export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Rating = typeof ratings.$inferSelect;
export type InsertRating = z.infer<typeof insertRatingSchema>;
export type UserPreferences = typeof userPreferences.$inferSelect;
export type InsertUserPreferences = z.infer<typeof insertUserPreferencesSchema>;
