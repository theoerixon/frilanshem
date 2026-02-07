import { useState, useEffect, useRef, memo, forwardRef } from "react";
import { Star, Quote, ChevronLeft, ChevronRight } from "lucide-react";
import { motion, PanInfo, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import TypewriterText from "./TypewriterText";
import TextFluxUnveil from "./TextFluxUnveil";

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

const TestimonialCard = memo(forwardRef<HTMLDivElement, { testimonial: TestimonialData }>(
  ({ testimonial }, ref) => {
    const initials = testimonial.freelancerName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

    return (
      <div ref={ref} className="flex-shrink-0 w-[350px] md:w-[400px] mx-3 group">
      <div className="bg-[#0a0a0a] p-6 rounded-2xl border border-white/10 hover:border-white/20 transition-all duration-300 h-full">
        {/* Quote icon */}
        <Quote className="w-8 h-8 text-primary/20 mb-4" />
        
        {/* Review text */}
        <p className="text-foreground/90 text-sm leading-relaxed mb-6 line-clamp-4">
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
        <div className="h-px bg-border/50 mb-4" />
        
        {/* Freelancer info */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Avatar */}
            {testimonial.freelancerAvatar ? (
              <img
                src={testimonial.freelancerAvatar}
                alt={testimonial.freelancerName}
                className="w-10 h-10 rounded-full object-cover border border-border"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
                <span className="text-sm font-semibold text-primary">{initials}</span>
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
          <span className="text-xs text-muted-foreground bg-muted/50 px-2 py-1 rounded-full">
            {testimonial.customerName}
          </span>
        </div>
      </div>
    </div>
    );
  }
));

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
  {
    id: "example-9",
    customerName: "Helena R.",
    reviewText: "Imponerad av professionalismen och engagemanget. Varje detalj var genomtänkt och perfekt utförd.",
    freelancerName: "Viktor Månsson",
    freelancerAvatar: null,
    freelancerRating: 4.9,
    rating: 5,
  },
  {
    id: "example-10",
    customerName: "Fredrik N.",
    reviewText: "Överträffade alla förväntningar. Snabb leverans och fantastisk kvalitet. Absolut femstjärnigt!",
    freelancerName: "Ida Persson",
    freelancerAvatar: null,
    freelancerRating: 5.0,
    rating: 5,
  },
  {
    id: "example-11",
    customerName: "Camilla E.",
    reviewText: "Suverän kommunikation och ett resultat som överträffade vad vi hoppats på. Rekommenderas starkt!",
    freelancerName: "Alexander Lund",
    freelancerAvatar: null,
    freelancerRating: 4.8,
    rating: 5,
  },
  {
    id: "example-12",
    customerName: "Oskar W.",
    reviewText: "Proffsig från början till slut. Tog sig tid att förstå våra behov och levererade exakt rätt.",
    freelancerName: "Elin Forsberg",
    freelancerAvatar: null,
    freelancerRating: 4.7,
    rating: 5,
  },
  {
    id: "example-13",
    customerName: "Sandra J.",
    reviewText: "Mycket kompetent och pålitlig. Håller vad som lovades och mer därtill. Toppklass!",
    freelancerName: "Gustav Ekström",
    freelancerAvatar: null,
    freelancerRating: 4.9,
    rating: 5,
  },
  {
    id: "example-14",
    customerName: "Mikael Ö.",
    reviewText: "Smidig process och enastående resultat. Frilansaren var engagerad och lyhörd hela vägen.",
    freelancerName: "Klara Hedlund",
    freelancerAvatar: null,
    freelancerRating: 4.8,
    rating: 5,
  },
  // 10 new testimonials
  {
    id: "example-15",
    customerName: "Sara B.",
    reviewText: "Helt otrolig service! Från första kontakt till leverans var allt perfekt. Kommer använda igen!",
    freelancerName: "Mattias Björk",
    freelancerAvatar: null,
    freelancerRating: 4.9,
    rating: 5,
  },
  {
    id: "example-16",
    customerName: "Daniel K.",
    reviewText: "Fantastisk grafisk designer som förstod vår vision direkt. Resultatet blev precis som vi önskade.",
    freelancerName: "Hanna Lindqvist",
    freelancerAvatar: null,
    freelancerRating: 5.0,
    rating: 5,
  },
  {
    id: "example-17",
    customerName: "Emelie S.",
    reviewText: "Professionell och pålitlig webbutvecklare. Byggde vår hemsida på rekordtid med hög kvalitet.",
    freelancerName: "Jonas Eriksson",
    freelancerAvatar: null,
    freelancerRating: 4.8,
    rating: 5,
  },
  {
    id: "example-18",
    customerName: "Robert A.",
    reviewText: "Bästa filmproducenten vi anlitat! Kvaliteten på videon överträffade alla förväntningar.",
    freelancerName: "Felicia Ström",
    freelancerAvatar: null,
    freelancerRating: 4.9,
    rating: 5,
  },
  {
    id: "example-19",
    customerName: "Malin P.",
    reviewText: "Extremt duktig copywriter som verkligen fångade vårt varumärkes röst. Helt suveränt arbete!",
    freelancerName: "Sebastian Nordin",
    freelancerAvatar: null,
    freelancerRating: 4.7,
    rating: 5,
  },
  {
    id: "example-20",
    customerName: "Gustav L.",
    reviewText: "Frilanshem matchade oss med precis rätt projektledare. Projektet flöt på utan problem!",
    freelancerName: "Olivia Sandberg",
    freelancerAvatar: null,
    freelancerRating: 4.8,
    rating: 5,
  },
  {
    id: "example-21",
    customerName: "Therese M.",
    reviewText: "Vår marknadsföringskampanj blev en succé tack vare denna fantastiska frilansare. Toppen!",
    freelancerName: "Axel Blom",
    freelancerAvatar: null,
    freelancerRating: 5.0,
    rating: 5,
  },
  {
    id: "example-22",
    customerName: "Niklas F.",
    reviewText: "Levererade i tid, höll budgeten och kvaliteten var utmärkt. Vad mer kan man önska?",
    freelancerName: "Rebecca Wallin",
    freelancerAvatar: null,
    freelancerRating: 4.6,
    rating: 4,
  },
  {
    id: "example-23",
    customerName: "Jenny H.",
    reviewText: "Snabb respons och otroligt kreativa lösningar. Frilansaren överträffade alla förväntningar!",
    freelancerName: "Emil Sjöberg",
    freelancerAvatar: null,
    freelancerRating: 4.9,
    rating: 5,
  },
  {
    id: "example-24",
    customerName: "Patrik Ö.",
    reviewText: "Mycket nöjd kund här! Professionell, snabb och levererade exakt det vi behövde. Rekommenderas!",
    freelancerName: "Tilda Åberg",
    freelancerAvatar: null,
    freelancerRating: 4.8,
    rating: 5,
  },
];

const TestimonialMarquee = () => {
  const [testimonials, setTestimonials] = useState<TestimonialData[]>(exampleTestimonials);
  const [isPaused, setIsPaused] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dragDirection, setDragDirection] = useState<'left' | 'right' | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();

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

  // Reset drag direction after animation - MUST be before any early return
  useEffect(() => {
    if (dragDirection) {
      const timer = setTimeout(() => setDragDirection(null), 400);
      return () => clearTimeout(timer);
    }
  }, [dragDirection, currentIndex]);

  // Mobile swipe handlers
  const handleDragStart = (event: MouseEvent | TouchEvent | PointerEvent) => {
    // Prevent page scroll when starting a drag on the testimonial carousel
    if ('touches' in event) {
      event.preventDefault();
    }
  };

  const handleSwipe = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const swipeThreshold = 40;
    const velocityThreshold = 300;
    
    const isSwipeLeft = info.offset.x < -swipeThreshold || info.velocity.x < -velocityThreshold;
    const isSwipeRight = info.offset.x > swipeThreshold || info.velocity.x > velocityThreshold;
    
    if (isSwipeLeft) {
      setDragDirection('left');
      setCurrentIndex((prev) => (prev + 1) % testimonials.length);
    } else if (isSwipeRight) {
      setDragDirection('right');
      setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
    }
  };

  // Get visible testimonials for mobile (current + neighbors)
  const getVisibleTestimonials = () => {
    const prev = (currentIndex - 1 + testimonials.length) % testimonials.length;
    const next = (currentIndex + 1) % testimonials.length;
    return [
      { ...testimonials[prev], position: 'prev' },
      { ...testimonials[currentIndex], position: 'current' },
      { ...testimonials[next], position: 'next' },
    ];
  };

  // Duplicate testimonials for seamless loop (desktop)
  const duplicatedTestimonials = [...testimonials, ...testimonials];

  // Don't render while loading - AFTER all hooks
  if (isLoading) {
    return null;
  }

  return (
    <section className="section-padding bg-[#050505]/90 backdrop-blur-xl border-t border-white/5 overflow-hidden">
      <div className="container-custom mb-16 md:mb-20">
        <div className="text-center max-w-4xl mx-auto">
          <h2 className="heading-lg mt-4">
            <TypewriterText 
              text="Vad våra kunder säger" 
              delay={0.2}
              characterDelay={0.04}
            />
          </h2>
          <div className="mt-12 md:mt-20 max-w-3xl mx-auto text-center">
            <TextFluxUnveil 
              text="Läs verkliga omdömen från kunder om våra frilansare"
              className="text-2xl md:text-3xl lg:text-4xl text-white leading-relaxed font-medium tracking-tight"
              fullRevealDistance={400}
              initialOpacity={0.03}
              fadeDuration={0.5}
              as="p"
            />
          </div>
        </div>
      </div>

      {isMobile ? (
        /* Mobile: Swipeable carousel */
        <div className="relative px-4">
          {/* Swipe hint on first load */}
          <div className="flex items-center justify-center gap-2 mb-4 text-muted-foreground text-xs">
            <ChevronLeft className="w-4 h-4" />
            <span>Svep för fler</span>
            <ChevronRight className="w-4 h-4" />
          </div>

          <div 
            className="relative h-[280px] overflow-hidden touch-none"
            style={{ touchAction: 'none' }}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={currentIndex}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.15}
                dragTransition={{ bounceStiffness: 300, bounceDamping: 30 }}
                onDragStart={handleDragStart}
                onDragEnd={handleSwipe}
                initial={{ 
                  opacity: 0, 
                  x: dragDirection === 'left' ? 200 : dragDirection === 'right' ? -200 : 100,
                  scale: 0.9
                }}
                animate={{ 
                  opacity: 1, 
                  x: 0,
                  scale: 1
                }}
                exit={{ 
                  opacity: 0, 
                  x: dragDirection === 'left' ? -200 : 200,
                  scale: 0.9
                }}
                transition={{ 
                  type: "spring",
                  stiffness: 350,
                  damping: 30,
                  mass: 0.8
                }}
                whileDrag={{ 
                  scale: 0.95,
                  cursor: "grabbing"
                }}
                className="absolute inset-0 flex justify-center will-change-transform"
                style={{ touchAction: 'none' }}
              >
                <div className="w-full max-w-[350px]">
                  <TestimonialCard testimonial={testimonials[currentIndex]} />
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Dot indicators */}
          <div className="flex justify-center gap-1.5 mt-4">
            {testimonials.slice(0, Math.min(testimonials.length, 12)).map((_, index) => (
              <button
                key={index}
                onClick={() => {
                  setDragDirection(index > currentIndex ? 'left' : 'right');
                  setCurrentIndex(index);
                }}
                className={cn(
                  "w-2 h-2 rounded-full transition-all duration-300",
                  index === currentIndex % Math.min(testimonials.length, 12)
                    ? "bg-primary w-6"
                    : "bg-muted-foreground/30 hover:bg-muted-foreground/50"
                )}
                aria-label={`Gå till omdöme ${index + 1}`}
              />
            ))}
          </div>

          {/* Counter */}
          <p className="text-center text-xs text-muted-foreground mt-3">
            {currentIndex + 1} / {testimonials.length}
          </p>
        </div>
      ) : (
        /* Desktop: Auto-scrolling marquee */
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
              animation: `scroll ${testimonials.length * 0.6}s linear infinite`,
            }}
          >
            {duplicatedTestimonials.map((testimonial, index) => (
              <TestimonialCard
                key={`${testimonial.id}-${index}`}
                testimonial={testimonial}
              />
            ))}
          </div>
        </div>
      )}

      {/* CSS for animation (desktop only) */}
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
