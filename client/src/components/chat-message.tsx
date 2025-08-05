import { type Message } from "@shared/schema";
import RestaurantCard from "./restaurant-card";
import PreferencesForm from "./preferences-form";
import RatingInterface from "./rating-interface";

interface ChatMessageProps {
  message: Message;
  onPreferencesSubmit?: (preferences: any) => void;
  onRatingSubmit?: (rating: any) => void;
}

export default function ChatMessage({ message, onPreferencesSubmit, onRatingSubmit }: ChatMessageProps) {
  const isBot = message.isBot;

  return (
    <div className={`flex items-start space-x-3 ${!isBot ? 'justify-end' : ''}`}>
      {isBot && (
        <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
          <i className="fas fa-robot text-white text-sm"></i>
        </div>
      )}
      
      <div className={`rounded-lg p-4 max-w-full ${
        isBot 
          ? 'bg-gray-100 rounded-tl-none' 
          : 'bg-primary text-white rounded-tr-none max-w-md'
      }`}>
        <p className={isBot ? 'text-secondary' : 'text-white'}>
          {message.content}
        </p>

        {/* Render different message types */}
        {message.messageType === "restaurants" && message.data?.restaurants && (
          <div className="mt-4 space-y-4">
            {message.data.restaurants.map((restaurant: any) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} />
            ))}
            
            {message.data.restaurants.length > 0 && (
              <div className="mt-4 p-4 bg-green-50 rounded-lg">
                <p className="text-green-800 text-sm">
                  <i className="fas fa-lightbulb text-green-600 mr-2"></i>
                  <strong>Pro tip:</strong> I recommend making reservations, especially for popular spots. 
                  Would you like me to help you with booking information?
                </p>
              </div>
            )}
          </div>
        )}

        {message.messageType === "preferences" && onPreferencesSubmit && (
          <div className="mt-4">
            <PreferencesForm onSubmit={onPreferencesSubmit} />
          </div>
        )}

        {message.messageType === "rating" && onRatingSubmit && (
          <div className="mt-4">
            <RatingInterface onSubmit={onRatingSubmit} />
          </div>
        )}
      </div>

      {!isBot && (
        <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center flex-shrink-0">
          <i className="fas fa-user text-white text-sm"></i>
        </div>
      )}
    </div>
  );
}
