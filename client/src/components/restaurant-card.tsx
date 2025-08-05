import { type Restaurant } from "@shared/schema";

interface RestaurantCardProps {
  restaurant: Restaurant;
}

export default function RestaurantCard({ restaurant }: RestaurantCardProps) {
  const formatRating = (rating: number) => (rating / 10).toFixed(1);

  return (
    <div className="bg-white rounded-xl shadow-sm border p-4 hover:shadow-md transition-shadow" data-testid={`card-restaurant-${restaurant.id}`}>
      <div className="flex flex-col md:flex-row gap-4">
        <img 
          src={restaurant.imageUrl} 
          alt={`${restaurant.name} interior`} 
          className="w-full md:w-24 h-24 object-cover rounded-lg" 
          data-testid={`img-restaurant-${restaurant.id}`}
        />
        
        <div className="flex-1">
          <div className="flex items-start justify-between mb-2">
            <h3 className="text-lg font-semibold text-secondary" data-testid={`text-name-${restaurant.id}`}>
              {restaurant.name}
            </h3>
            <div className="flex items-center space-x-1">
              <i className="fas fa-star text-yellow-400"></i>
              <span className="text-sm text-gray-600" data-testid={`text-rating-${restaurant.id}`}>
                {formatRating(restaurant.rating)}
              </span>
            </div>
          </div>
          
          <p className="text-gray-600 text-sm mb-3" data-testid={`text-description-${restaurant.id}`}>
            {restaurant.description}
          </p>
          
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center text-gray-500">
              <i className="fas fa-utensils text-primary mr-1"></i>
              <span data-testid={`text-cuisine-${restaurant.id}`}>{restaurant.cuisine}</span>
            </div>
            <div className="flex items-center text-gray-500">
              <i className="fas fa-map-marker-alt text-primary mr-1"></i>
              <span data-testid={`text-location-${restaurant.id}`}>{restaurant.location}</span>
            </div>
            <div className="flex items-center text-gray-500">
              <i className="fas fa-dollar-sign text-primary mr-1"></i>
              <span data-testid={`text-price-${restaurant.id}`}>{restaurant.priceRange}</span>
            </div>
            <div className="flex items-center text-gray-500">
              <i className="fas fa-heart text-primary mr-1"></i>
              <span data-testid={`text-ambiance-${restaurant.id}`}>{restaurant.ambiance}</span>
            </div>
          </div>

          <div className="mt-3 p-3 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>Why it's perfect:</strong> Perfect match for your preferences with excellent reviews and great atmosphere!
            </p>
          </div>

          <div className="flex items-center justify-between mt-3">
            <div className="flex space-x-2">
              {restaurant.features.map((feature, index) => (
                <span 
                  key={index}
                  className="px-2 py-1 bg-accent text-white text-xs rounded-full"
                  data-testid={`tag-feature-${restaurant.id}-${index}`}
                >
                  {feature}
                </span>
              ))}
              {restaurant.dietaryOptions.map((option, index) => (
                <span 
                  key={index}
                  className="px-2 py-1 bg-gray-200 text-gray-700 text-xs rounded-full"
                  data-testid={`tag-dietary-${restaurant.id}-${index}`}
                >
                  {option}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
