import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface PreferencesFormProps {
  onSubmit: (preferences: any) => void;
}

export default function PreferencesForm({ onSubmit }: PreferencesFormProps) {
  const [location, setLocation] = useState("");
  const [priceRange, setPriceRange] = useState("$$");
  const [timeOfDay, setTimeOfDay] = useState("Dinner (6-9 PM)");
  const [dietaryRestrictions, setDietaryRestrictions] = useState<string[]>([]);

  const handleDietaryToggle = (restriction: string) => {
    if (restriction === "none") {
      setDietaryRestrictions([]);
    } else {
      setDietaryRestrictions(prev => 
        prev.includes(restriction)
          ? prev.filter(r => r !== restriction)
          : [...prev.filter(r => r !== "none"), restriction]
      );
    }
  };

  const handleSubmit = () => {
    onSubmit({
      location: location || undefined,
      priceRange,
      timeOfDay,
      dietaryRestrictions: dietaryRestrictions.length > 0 ? dietaryRestrictions : undefined,
    });
  };

  return (
    <div className="space-y-4">
      <p className="text-secondary mb-4">Perfect! Let me gather a few more details to find the ideal spot for you:</p>
      
      <div>
        <Label className="block text-sm font-medium text-secondary mb-2">
          <i className="fas fa-map-marker-alt text-primary mr-2"></i>Specific area?
        </Label>
        <Input 
          type="text" 
          placeholder="e.g., Financial District, Union Square" 
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          data-testid="input-location"
        />
      </div>
      
      <div>
        <Label className="block text-sm font-medium text-secondary mb-2">
          <i className="fas fa-dollar-sign text-primary mr-2"></i>Price Range
        </Label>
        <div className="flex space-x-2">
          {["$", "$$", "$$$"].map((price) => (
            <Button
              key={price}
              type="button"
              variant={priceRange === price ? "default" : "outline"}
              onClick={() => setPriceRange(price)}
              data-testid={`button-price-${price}`}
            >
              {price}
            </Button>
          ))}
        </div>
      </div>

      <div>
        <Label className="block text-sm font-medium text-secondary mb-2">
          <i className="fas fa-clock text-primary mr-2"></i>What time?
        </Label>
        <Select value={timeOfDay} onValueChange={setTimeOfDay}>
          <SelectTrigger data-testid="select-time">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Dinner (6-9 PM)">Dinner (6-9 PM)</SelectItem>
            <SelectItem value="Late dinner (9+ PM)">Late dinner (9+ PM)</SelectItem>
            <SelectItem value="Lunch">Lunch</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="block text-sm font-medium text-secondary mb-2">
          <i className="fas fa-utensils text-primary mr-2"></i>Any dietary restrictions?
        </Label>
        <div className="flex flex-wrap gap-2">
          {["vegetarian", "vegan", "gluten-free", "halal", "none"].map((restriction) => (
            <button
              key={restriction}
              type="button"
              className={`px-3 py-1 rounded-full text-sm cursor-pointer transition-colors ${
                (restriction === "none" && dietaryRestrictions.length === 0) ||
                dietaryRestrictions.includes(restriction)
                  ? "bg-primary text-white"
                  : "bg-gray-200 hover:bg-primary hover:text-white"
              }`}
              onClick={() => handleDietaryToggle(restriction)}
              data-testid={`button-dietary-${restriction}`}
            >
              {restriction === "none" ? "None" : restriction.charAt(0).toUpperCase() + restriction.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <Button onClick={handleSubmit} className="w-full" data-testid="button-find-restaurants">
        <i className="fas fa-search mr-2"></i>Find Restaurants
      </Button>
    </div>
  );
}
