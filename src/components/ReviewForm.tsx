import React, { useState } from "react";
import { Star, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { motion } from "framer-motion";

interface ReviewFormProps {
  onSubmit: (rating: number, reviewText: string) => Promise<void>;
  freelancerName: string;
}

const ReviewForm: React.FC<ReviewFormProps> = ({ onSubmit, freelancerName }) => {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) return;
    
    setIsSubmitting(true);
    try {
      await onSubmit(rating, reviewText);
    } finally {
      setIsSubmitting(false);
    }
  };

  const ratingLabels = [
    "",
    "Mycket dåligt",
    "Dåligt", 
    "Okej",
    "Bra",
    "Utmärkt"
  ];

  return (
    <div className="bg-gradient-to-br from-gold/10 to-gold/5 border border-gold/30 rounded-lg p-5">
      <h4 className="font-semibold text-sm mb-2">Betygsätt din upplevelse</h4>
      <p className="text-xs text-muted-foreground mb-4">
        Hur upplevde du samarbetet med {freelancerName}?
      </p>
      
      {/* Star Rating */}
      <div className="flex flex-col items-center gap-2 mb-4">
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <motion.button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoveredRating(star)}
              onMouseLeave={() => setHoveredRating(0)}
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.95 }}
              className="p-1 transition-colors focus:outline-none"
            >
              <Star
                className={`w-8 h-8 transition-colors ${
                  star <= (hoveredRating || rating)
                    ? "fill-gold text-gold"
                    : "text-muted-foreground/30"
                }`}
              />
            </motion.button>
          ))}
        </div>
        {(hoveredRating > 0 || rating > 0) && (
          <motion.span 
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm text-gold font-medium"
          >
            {ratingLabels[hoveredRating || rating]}
          </motion.span>
        )}
      </div>
      
      {/* Review Text */}
      <Textarea
        value={reviewText}
        onChange={(e) => setReviewText(e.target.value)}
        placeholder="Berätta mer om din upplevelse (valfritt)..."
        className="mb-4 min-h-[80px] border-gold/30 focus:border-gold resize-none"
        maxLength={500}
      />
      
      <Button
        onClick={handleSubmit}
        disabled={rating === 0 || isSubmitting}
        className="w-full bg-gradient-to-r from-gold to-gold-light text-primary-foreground hover:opacity-90"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Skickar...
          </>
        ) : (
          <>
            <Send className="w-4 h-4 mr-2" />
            Skicka recension
          </>
        )}
      </Button>
    </div>
  );
};

export default ReviewForm;
