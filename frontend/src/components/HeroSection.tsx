import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

export default function HeroSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  
  // 1. Capture scroll progress over the entire hero container viewport
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"]
  });

  // 2. Parallax and Fading Transforms
  // Text group fades out and scrolls up over the first 50% of page scroll
  const textY = useTransform(scrollYProgress, [0, 0.5], [0, -200]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  // Dashboard image translates up smoothly relative to scroll depth
  const imageY = useTransform(scrollYProgress, [0, 1], [0, -250]);

  return (
    <section 
      ref={sectionRef} 
      className="relative min-h-[160vh] bg-black text-white pt-32 pb-20 px-4 overflow-hidden"
    >
      {/* Centered Hero Text Content Group */}
      <motion.div 
        style={{ y: textY, opacity: textOpacity }}
        className="max-w-4xl mx-auto text-center flex flex-col items-center z-20 relative"
      >
        {/* Tag Pill: Liquid Glass Border */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0 }}
          className="liquid-glass flex items-center gap-2 px-3 py-2 rounded-lg mb-6 border border-white/5 shadow-inner"
        >
          <span className="bg-white text-black rounded-md text-xs font-semibold px-2 py-0.5 tracking-wide">
            New
          </span>
          <span className="text-sm font-medium text-muted-foreground">
            Say Hello to Corewave v3.2
          </span>
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-5xl md:text-7xl tracking-[-2px] font-medium leading-tight md:leading-[1.15] mb-4 max-w-3xl"
        >
          Your Insights.<br />
          One Clear <span className="font-serif italic font-normal text-white">Overview.</span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-lg font-normal leading-6 opacity-90 mb-8 max-w-xl text-hero-subtitle"
          style={{ color: "var(--hero-subtitle)" }}
        >
          Neuralyn helps teams track metrics, goals,<br />and progress with precision.
        </motion.p>

        {/* CTA Button */}
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.98 }}
          className="bg-white text-black rounded-full px-8 py-3.5 text-base font-semibold shadow-lg hover:shadow-white/5 hover:bg-white/95 transition-all"
        >
          Get Started for Free
        </motion.button>
      </motion.div>

      {/* Dashboard + Video Area Container */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.4 }}
        className="relative mt-24 w-screen left-1/2 -translate-x-1/2 z-10"
        style={{
          marginLeft: "calc(-50vw + 50%)",
          aspectRatio: "16 / 9"
        }}
      >
        {/* Background Ambient Video */}
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover opacity-35 z-0"
        >
          <source 
            src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260307_083826_e938b29f-a43a-41ec-a153-3d4730578ab8.mp4" 
            type="video/mp4" 
          />
          Your browser does not support the video tag.
        </video>

        {/* Overlay Black Mask for Ambient Video blend */}
        <div className="absolute inset-0 bg-black/40 z-5" />

        {/* Dashboard Image Overlay */}
        <motion.div 
          style={{ y: imageY }}
          className="absolute inset-x-0 top-0 flex justify-center z-10"
        >
          <div className="relative max-w-5xl w-[90%] rounded-2xl overflow-hidden border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.8)]">
            {/* Glossy sheen border overlay */}
            <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/0 pointer-events-none z-20" />
            
            <img 
              src="/hero-dashboard.png" 
              alt="Neuralyn Dashboard UI Preview" 
              className="w-full h-auto object-cover select-none"
              style={{ mixBlendMode: "luminosity" }}
            />
          </div>
        </motion.div>

        {/* Bottom Ambient Dark Gradient Fade to blend Section 1 with Section 2 */}
        <div className="absolute bottom-0 left-0 w-full h-60 bg-gradient-to-t from-black via-black/80 to-transparent z-30 pointer-events-none" />
      </motion.div>
    </section>
  );
}
