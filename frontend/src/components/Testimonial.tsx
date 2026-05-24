import { useRef } from 'react';
import { motion, useScroll, useTransform, MotionValue } from 'framer-motion';

const TESTIMONIAL_TEXT = 
  "Neuralyn revolutionized how we handle financial insights using smart analytics. " +
  "We are now driving better outcomes quicker than we ever imagined! " +
  "Neuralyn revolutionized how we handle financial insights using smart analytics.";

interface WordProps {
  word: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
}

// Sub-component to safely use useTransform inside standard loop mappings
function Word({ word, index, total, progress }: WordProps) {
  const start = index / total;
  // Make the transition slightly smoother by overlapping the end slightly if desired, 
  // or keep it strict: [start, end]
  const end = Math.min(1, (index + 1) / total);

  // Map parent scroll position to this word's specific threshold window
  const opacity = useTransform(progress, [start, end], [0.2, 1]);
  const color = useTransform(progress, [start, end], ["rgb(89, 89, 89)", "rgb(255, 255, 255)"]);

  return (
    <motion.span 
      style={{ opacity, color }}
      className="mr-[0.3em] inline-block select-none"
    >
      {word}
    </motion.span>
  );
}

export default function Testimonial() {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Track scroll depth from the top of the block entering the screen to the bottom hitting center
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end center"]
  });

  const words = TESTIMONIAL_TEXT.split(" ");
  const totalWords = words.length;

  return (
    <section 
      ref={containerRef} 
      className="min-h-screen bg-black text-white flex flex-col justify-center items-start py-24 md:py-32 px-8 md:px-28 z-20 relative border-t border-white/5"
    >
      <div className="max-w-3xl mx-auto flex flex-col items-start gap-10">
        
        {/* Quote Symbol Decorative Icon */}
        <motion.img 
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          src="/quote-symbol.png" 
          alt="Quote Symbol" 
          className="w-14 h-10 object-contain opacity-60"
        />

        {/* Scroll-driven Word Reveal Block */}
        <div className="text-4xl md:text-5xl font-medium leading-[1.2] tracking-tight flex flex-wrap text-left">
          {words.map((word, index) => (
            <Word 
              key={index} 
              word={word} 
              index={index} 
              total={totalWords} 
              progress={scrollYProgress} 
            />
          ))}
          {/* Closing quotation mark */}
          <span className="text-muted-foreground ml-2">”</span>
        </div>

        {/* Author Bio Row */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex items-center gap-4 mt-4"
        >
          <img 
            src="/testimonial-avatar.png" 
            alt="Brooklyn Simmons" 
            className="w-14 h-14 rounded-full border-[3px] border-white object-cover shadow-lg"
          />
          <div className="flex flex-col">
            <span className="text-base font-semibold leading-7 text-white">
              Brooklyn Simmons
            </span>
            <span className="text-sm font-normal leading-5 text-muted-foreground">
              Product Manager
            </span>
          </div>
        </motion.div>

      </div>
    </section>
  );
}
