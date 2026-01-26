import React from "react";
import { Star, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

interface ReviewDisplayProps {
  rating: number;
  reviewText?: string | null;
  createdAt?: string;
  freelancerName: string;
}

const ReviewDisplay: React.FC<ReviewDisplayProps> = ({ 
  rating, 
  reviewText, 
  createdAt,
  freelancerName 
}) => {
  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("sv-SE", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-green-500/10 to-green-500/5 border border-green-500/30 rounded-lg p-5"
    >
      <div className="flex items-center gap-2 mb-3">
        <CheckCircle2 className="w-5 h-5 text-green-400" />
        <h4 className="font-semibold text-sm text-green-400">Din recension</h4>
      </div>
      
      <p className="text-xs text-muted-foreground mb-3">
        Tack för att du betygsatte {freelancerName}!
      </p>
      
      {/* Stars Display */}
      <div className="flex gap-0.5 mb-3">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-5 h-5 ${
              star <= rating
                ? "fill-amber-400 text-amber-400"
                : "text-muted-foreground/20"
            }`}
          />
        ))}
        <span className="ml-2 text-sm font-medium text-amber-400">{rating}/5</span>
      </div>
      
      {/* Review Text */}
      {reviewText && (
        <p className="text-sm text-foreground/80 italic">"{reviewText}"</p>
      )}
      
      {/* Date */}
      {createdAt && (
        <p className="text-xs text-muted-foreground mt-3">
          Recenserad {formatDate(createdAt)}
        </p>
      )}
    </motion.div>
  );
};

export default ReviewDisplay;
