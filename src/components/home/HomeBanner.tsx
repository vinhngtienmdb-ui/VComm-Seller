import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface HomeBannerProps {
  slides: { title: string; subtitle: string; image: string }[];
}

export const HomeBanner: React.FC<HomeBannerProps> = ({ slides }) => {
  const [currentSlide, setCurrentSlide] = React.useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = React.useState(true);

  React.useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length, isAutoPlaying]);

  const handlePrev = () => {
    setIsAutoPlaying(false);
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  const handleNext = () => {
    setIsAutoPlaying(false);
    setCurrentSlide((prev) => (prev + 1) % slides.length);
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  const handleDotClick = (index: number) => {
    setIsAutoPlaying(false);
    setCurrentSlide(index);
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  return (
    <div className="bg-white md:bg-transparent mb-2 md:mb-0 relative overflow-hidden group rounded-none md:rounded-sm shadow-sm md:shadow-none">
      <div className="relative h-44 md:h-80 overflow-hidden">
        <AnimatePresence initial={false} mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
            className="absolute inset-0 w-full h-full flex items-center justify-center text-white"
          >
             <img 
               src={slides[currentSlide].image} 
               alt={slides[currentSlide].title} 
               className="absolute inset-0 w-full h-full object-cover"
               loading="eager" // Banners should load fast
             />
             <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
             <div className="text-center px-4 w-full relative z-10">
               <motion.h1 
                 initial={{ y: 20, opacity: 0 }}
                 animate={{ y: 0, opacity: 1 }}
                 transition={{ delay: 0.2 }}
                 className="text-3xl md:text-6xl font-display font-black mb-2 drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)] uppercase tracking-tighter"
               >
                 {slides[currentSlide].title}
               </motion.h1>
               <motion.p 
                 initial={{ y: 20, opacity: 0 }}
                 animate={{ y: 0, opacity: 1 }}
                 transition={{ delay: 0.3 }}
                 className="text-sm md:text-2xl font-sans font-bold drop-shadow-md opacity-100 tracking-wide text-white uppercase bg-black/20 backdrop-blur-sm px-4 py-1 inline-block rounded-lg"
               >
                 {slides[currentSlide].subtitle}
               </motion.p>
             </div>
          </motion.div>
        </AnimatePresence>
      </div>
      
      {/* Navigation Arrows */}
      <button 
        onClick={handlePrev}
        className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 w-10 h-10 md:w-12 md:h-12 bg-white/20 hover:bg-white/40 text-white rounded-full flex items-center justify-center backdrop-blur-md border border-white/30 transition-all opacity-0 group-hover:opacity-100 z-20"
      >
        <ChevronLeft size={24} />
      </button>
      <button 
        onClick={handleNext}
        className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 w-10 h-10 md:w-12 md:h-12 bg-white/20 hover:bg-white/40 text-white rounded-full flex items-center justify-center backdrop-blur-md border border-white/30 transition-all opacity-0 group-hover:opacity-100 z-20"
      >
        <ChevronRight size={24} />
      </button>

      {/* Improved Navigation Dots */}
      <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-3 z-20">
          {slides.map((_, index) => (
             <button 
                key={index} 
                onClick={() => handleDotClick(index)}
                className={`relative group h-1.5 transition-all duration-300 ${currentSlide === index ? 'w-8 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'} rounded-full`}
             >
                <span className="sr-only">Slide {index + 1}</span>
                {currentSlide === index && (
                  <motion.div 
                    layoutId="activeDot"
                    className="absolute inset-0 bg-white rounded-full"
                  />
                )}
             </button>
          ))}
      </div>
    </div>
  );
};
