import { useState, useEffect, memo, useRef } from "react";
import { Star, Quote } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
interface PublicReview {
  id: string;
  rating: number;
  review_text: string | null;
  customer_name: string | null;
  freelancer_id: string;
  created_at: string;
}

interface FreelancerInfo {
  id: string;
  full_name: string;
  avatar_url: string | null;
  average_rating: number;
}

interface TestimonialData {
  id: string;
  customerName: string;
  reviewText: string;
  freelancerName: string;
  freelancerAvatar: string | null;
  freelancerRating: number;
  rating: number;
}

const TestimonialCard = memo(({ testimonial, index }: { testimonial: TestimonialData; index: number }) => {
  const initials = testimonial.freelancerName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      whileHover={{ y: -8, transition: { duration: 0.3 } }}
      className="glass-card p-6 rounded-2xl break-inside-avoid mb-6"
    >
      {/* Quote icon */}
      <Quote className="w-8 h-8 text-white/10 mb-4" />
      
      {/* Review text */}
      <p className="text-foreground/90 text-sm leading-relaxed mb-6">
        "{testimonial.reviewText}"
      </p>
      
      {/* Customer rating */}
      <div className="flex gap-0.5 mb-4">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={cn(
              "w-4 h-4",
              i < testimonial.rating
                ? "fill-amber-400 text-amber-400"
                : "text-muted-foreground/30"
            )}
          />
        ))}
      </div>
      
      {/* Divider */}
      <div className="h-px bg-white/10 mb-4" />
      
      {/* Freelancer info */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Avatar */}
          {testimonial.freelancerAvatar ? (
            <img
              src={testimonial.freelancerAvatar}
              alt={testimonial.freelancerName}
              className="w-10 h-10 rounded-full object-cover border border-white/10"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center border border-white/10">
              <span className="text-sm font-semibold text-foreground">{initials}</span>
            </div>
          )}
          
          <div>
            <p className="font-medium text-foreground text-sm">
              {testimonial.freelancerName}
            </p>
            <div className="flex items-center gap-1">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              <span className="text-xs text-muted-foreground">
                {testimonial.freelancerRating.toFixed(1)} snitt
              </span>
            </div>
          </div>
        </div>
        
        {/* Customer name badge */}
        <span className="text-xs text-muted-foreground bg-white/5 px-2 py-1 rounded-full border border-white/10">
          {testimonial.customerName}
        </span>
      </div>
    </motion.div>
  );
});

TestimonialCard.displayName = "TestimonialCard";

// Example testimonials used as fallback when no real reviews exist
const exampleTestimonials: TestimonialData[] = [
  {
    id: "example-1",
    customerName: "Anna L.",
    reviewText: "Fantastiskt arbete! Levererade snabbare än förväntat och kvaliteten var över förväntan. Rekommenderar varmt!",
    freelancerName: "Erik Svensson",
    freelancerAvatar: null,
    freelancerRating: 4.9,
    rating: 5,
  },
  {
    id: "example-2",
    customerName: "Marcus B.",
    reviewText: "Professionell och lyhörd. Förstod exakt vad vi behövde och levererade ett resultat vi är stolta över.",
    freelancerName: "Sofia Andersson",
    freelancerAvatar: null,
    freelancerRating: 4.8,
    rating: 5,
  },
  {
    id: "example-3",
    customerName: "Karin M.",
    reviewText: "Otroligt smidig process från start till mål. Kommunikationen var utmärkt hela vägen.",
    freelancerName: "Johan Lindberg",
    freelancerAvatar: null,
    freelancerRating: 4.7,
    rating: 5,
  },
  {
    id: "example-4",
    customerName: "Peter H.",
    reviewText: "Kreativ och tekniskt kunnig. Löste vårt problem på ett sätt vi aldrig tänkt på. Supernöjd!",
    freelancerName: "Emma Nilsson",
    freelancerAvatar: null,
    freelancerRating: 5.0,
    rating: 5,
  },
  {
    id: "example-5",
    customerName: "Lisa K.",
    reviewText: "Bästa frilansaren vi jobbat med. Punktlig, professionell och otroligt duktig på sitt område.",
    freelancerName: "David Bergström",
    freelancerAvatar: null,
    freelancerRating: 4.9,
    rating: 5,
  },
  {
    id: "example-6",
    customerName: "Johan S.",
    reviewText: "Mycket nöjd med slutresultatet. Frilansaren var flexibel och anpassade sig efter våra önskemål.",
    freelancerName: "Maria Karlsson",
    freelancerAvatar: null,
    freelancerRating: 4.6,
    rating: 4,
  },
  {
    id: "example-7",
    customerName: "Eva F.",
    reviewText: "Exceptionell kvalitet på arbetet. Kommer definitivt att anlita igen vid nästa projekt!",
    freelancerName: "Oscar Holm",
    freelancerAvatar: null,
    freelancerRating: 4.8,
    rating: 5,
  },
  {
    id: "example-8",
    customerName: "Anders T.",
    reviewText: "Snabb och effektiv. Höll alla deadlines och resultatet överträffade våra förväntningar.",
    freelancerName: "Linnéa Johansson",
    freelancerAvatar: null,
    freelancerRating: 4.7,
    rating: 5,
  },
];

const TestimonialMarquee = () => {
  const [testimonials, setTestimonials] = useState<TestimonialData[]>(exampleTestimonials);
  const [isPaused, setIsPaused] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchTestimonials();
    
    // Set up real-time subscription for new reviews
    const channel = supabase
      .channel('public-reviews')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'freelancer_reviews',
        },
        () => {
          fetchTestimonials();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchTestimonials = async () => {
    try {
      // Fetch public reviews
      const { data: reviews, error: reviewsError } = await supabase
        .from("freelancer_reviews_public")
        .select("*")
        .not("review_text", "is", null)
        .order("created_at", { ascending: false })
        .limit(20);

      if (reviewsError) {
        console.error("Error fetching reviews:", reviewsError);
        return;
      }

      if (!reviews || reviews.length === 0) {
        setIsLoading(false);
        return;
      }

      // Get unique freelancer IDs
      const freelancerIds = [...new Set(reviews.map((r) => r.freelancer_id).filter(Boolean))];

      // Fetch freelancer info and ratings
      const freelancerData: Record<string, FreelancerInfo> = {};
      
      for (const freelancerId of freelancerIds) {
        if (!freelancerId) continue;
        
        // Get profile
        const { data: profile } = await supabase
          .from("freelancer_profiles")
          .select("id, full_name, avatar_url")
          .eq("id", freelancerId)
          .single();

        // Get rating
        const { data: ratingData } = await supabase
          .rpc("get_freelancer_rating", { p_freelancer_id: freelancerId });

        if (profile) {
          freelancerData[freelancerId] = {
            ...profile,
            average_rating: ratingData?.[0]?.average_rating || 0,
          };
        }
      }

      // Build testimonials
      const mappedTestimonials: TestimonialData[] = reviews
        .filter((review) => review.review_text && review.freelancer_id && freelancerData[review.freelancer_id])
        .map((review) => {
          const freelancer = freelancerData[review.freelancer_id!];
          return {
            id: review.id!,
            customerName: review.customer_name || "Anonym",
            reviewText: review.review_text!,
            freelancerName: freelancer.full_name,
            freelancerAvatar: freelancer.avatar_url,
            freelancerRating: freelancer.average_rating,
            rating: review.rating || 5,
          };
        });

      // Use real testimonials if available, otherwise keep examples
      if (mappedTestimonials.length > 0) {
        setTestimonials(mappedTestimonials);
      }
    } catch (err) {
      console.error("Error in fetchTestimonials:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Don't render while loading
  if (isLoading) {
    return null;
  }

  // Duplicate testimonials for seamless loop
  const duplicatedTestimonials = [...testimonials, ...testimonials];

  return (
    <section className="py-16 bg-black/40 backdrop-blur-sm overflow-hidden">
      <div className="container-custom mb-10">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
            Omdömen
          </span>
          <h2 className="heading-lg mt-4">
            Vad våra kunder säger
          </h2>
          <p className="body-md mt-4 text-muted-foreground">
            Läs verkliga omdömen från kunder om våra frilansare
          </p>
        </div>
      </div>

      {/* Marquee container */}
      <div
        ref={containerRef}
        className="relative"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocus={() => setIsPaused(true)}
        onBlur={() => setIsPaused(false)}
      >
        {/* Gradient fade edges */}
        <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />

        {/* Scrolling content */}
        <div
          className={cn(
            "flex",
            isPaused ? "[animation-play-state:paused]" : ""
          )}
          style={{
            animation: `scroll ${testimonials.length * 4}s linear infinite`,
          }}
        >
          {duplicatedTestimonials.map((testimonial, index) => (
            <TestimonialCard
              key={`${testimonial.id}-${index}`}
              testimonial={testimonial}
              index={index}
            />
          ))}
        </div>
      </div>

      {/* CSS for animation */}
      <style>{`
        @keyframes scroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
      `}</style>
    </section>
  );
};

export default TestimonialMarquee;
