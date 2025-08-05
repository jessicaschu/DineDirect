import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface RatingInterfaceProps {
  onSubmit: (rating: any) => void;
  restaurantId?: string;
  restaurantName?: string;
}

export default function RatingInterface({ onSubmit, restaurantId, restaurantName }: RatingInterfaceProps) {
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [wouldReturn, setWouldReturn] = useState("");
  const [preferenceUpdates, setPreferenceUpdates] = useState("");

  const ratingTexts = ["Poor", "Fair", "Good", "Very Good", "Excellent"];

  const handleStarClick = (starRating: number) => {
    setRating(starRating);
  };

  const handleSubmit = () => {
    onSubmit({
      restaurantId: restaurantId || "unknown",
      rating,
      feedback: feedback || undefined,
      wouldReturn: wouldReturn || undefined,
      preferenceUpdates: preferenceUpdates || undefined,
    });
  };

  return (
    <div className="space-y-4">
      <h4 className="font-semibold text-secondary mb-3">
        <i className="fas fa-star text-yellow-400 mr-2"></i>
        How was your experience{restaurantName ? ` at ${restaurantName}` : ""}?
      </h4>
      
      {/* Star Rating */}
      <div>
        <p className="text-sm text-gray-600 mb-2">Rate from 1 to 5 stars:</p>
        <div className="flex space-x-1" data-testid="rating-stars">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              className={`text-2xl transition-colors ${
                star <= rating ? "text-yellow-400" : "text-gray-300"
              } hover:text-yellow-500`}
              onClick={() => handleStarClick(star)}
              data-testid={`button-star-${star}`}
            >
              <i className="fas fa-star"></i>
            </button>
          ))}
        </div>
        {rating > 0 && (
          <p className="text-xs text-gray-500 mt-1" data-testid="text-rating-display">
            Currently: {"⭐".repeat(rating)} {ratingTexts[rating - 1]}
          </p>
        )}
      </div>

      {/* Feedback Questions */}
      <div>
        <Label className="block text-sm font-medium text-secondary mb-2">
          What did you like or dislike?
        </Label>
        <Textarea 
          placeholder="Share your thoughts about the food, service, atmosphere..."
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          className="h-20 resize-none"
          data-testid="textarea-feedback"
        />
      </div>

      <div>
        <Label className="block text-sm font-medium text-secondary mb-2">
          Would you go back again?
        </Label>
        <div className="flex space-x-3">
          {[
            { value: "yes", label: "Yes", icon: "check", variant: "default" },
            { value: "no", label: "No", icon: "times", variant: "outline" },
            { value: "maybe", label: "Maybe", icon: "question", variant: "outline" }
          ].map((option) => (
            <Button
              key={option.value}
              type="button"
              variant={wouldReturn === option.value ? "default" : "outline"}
              onClick={() => setWouldReturn(option.value)}
              data-testid={`button-return-${option.value}`}
            >
              <i className={`fas fa-${option.icon} mr-2`}></i>
              {option.label}
            </Button>
          ))}
        </div>
      </div>

      <div>
        <Label className="block text-sm font-medium text-secondary mb-2">
          Any changes to your preferences for next time?
        </Label>
        <Input 
          type="text" 
          placeholder="e.g., prefer quieter atmosphere, more vegetarian options..."
          value={preferenceUpdates}
          onChange={(e) => setPreferenceUpdates(e.target.value)}
          data-testid="input-preferences-update"
        />
      </div>

      <Button 
        onClick={handleSubmit} 
        className="w-full"
        disabled={rating === 0}
        data-testid="button-submit-rating"
      >
        <i className="fas fa-paper-plane mr-2"></i>Submit Rating
      </Button>
    </div>
  );
}
