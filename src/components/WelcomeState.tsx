import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Code, BarChart3, Compass } from 'lucide-react';
import gsap from 'gsap';

interface WelcomeStateProps {
  onSelectPrompt: (prompt: string) => void;
}

const prompts = [
  {
    icon: Sparkles,
    title: 'Creative Writing',
    description: 'Help me write a short story about...',
    prompt: 'Help me write a short story about a futuristic city where AI and humans coexist peacefully.',
  },
  {
    icon: Code,
    title: 'Code Help',
    description: 'Explain this Python function...',
    prompt: 'Explain how Python decorators work and give me some practical examples.',
  },
  {
    icon: BarChart3,
    title: 'Data Analysis',
    description: 'Analyze this dataset and...',
    prompt: 'What are the key principles of effective data visualization?',
  },
  {
    icon: Compass,
    title: 'General Knowledge',
    description: 'What are the latest developments in...',
    prompt: 'What are the latest developments in artificial intelligence and machine learning?',
  },
];

export default function WelcomeState({ onSelectPrompt }: WelcomeStateProps) {
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const headline = headlineRef.current;
    const subtitle = subtitleRef.current;
    if (!headline || !subtitle) return;

    const text = headline.textContent || '';
    const words = text.split(' ');
    headline.innerHTML = '';

    const wordSpans = words.map((word) => {
      const wrapper = document.createElement('span');
      wrapper.style.display = 'inline-block';
      wrapper.style.overflow = 'hidden';
      wrapper.style.marginRight = '0.25em';

      const inner = document.createElement('span');
      inner.style.display = 'inline-block';
      inner.textContent = word;

      wrapper.appendChild(inner);
      headline.appendChild(wrapper);
      return inner;
    });

    gsap.from(wordSpans, {
      y: 50,
      opacity: 0,
      duration: 0.8,
      stagger: 0.05,
      ease: 'power3.out',
      delay: 0.3,
    });

    gsap.fromTo(
      subtitle,
      { filter: 'blur(10px)', opacity: 0 },
      { filter: 'blur(0px)', opacity: 1, duration: 1.0, ease: 'power2.out', delay: 0.8 }
    );

    return () => {
      gsap.killTweensOf(wordSpans);
      gsap.killTweensOf(subtitle);
    };
  }, []);

  return (
    <div className="flex h-full flex-col items-center justify-center gap-5 px-4 sm:gap-8 sm:px-6">
      {/* Logo */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="relative"
      >
        <div
          className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl sm:h-20 sm:w-20"
          style={{
            boxShadow: '0 0 30px rgba(255, 123, 0, 0.15), 0 0 80px rgba(255, 123, 0, 0.05)',
          }}
        >
          <img src="/logo.png" alt="Gemini" className="h-12 w-12 object-contain sm:h-16 sm:w-16" />
        </div>
      </motion.div>

      {/* Headline */}
      <div className="text-center">
        <h1
          ref={headlineRef}
          className="text-2xl font-semibold tracking-[-0.02em] sm:text-3xl md:text-4xl"
          style={{ color: '#F0F0F5', lineHeight: 1.2 }}
        >
          What can I help you with?
        </h1>
        <p ref={subtitleRef} className="mt-2 text-xs sm:mt-3 sm:text-sm" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>
          Powered by Gemini 2.5 Flash
        </p>
      </div>

      {/* Suggested Prompts */}
      <motion.div
        className="grid w-full max-w-[480px] grid-cols-1 gap-2.5 px-2 sm:grid-cols-2 sm:gap-3 sm:px-0"
        initial="hidden"
        animate="visible"
        variants={{
          hidden: {},
          visible: {
            transition: {
              staggerChildren: 0.08,
              delayChildren: 1.0,
            },
          },
        }}
      >
        {prompts.map((prompt, index) => (
          <motion.button
            key={index}
            variants={{
              hidden: { opacity: 0, y: 20 },
              visible: { opacity: 1, y: 0 },
            }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            onClick={() => onSelectPrompt(prompt.prompt)}
            className="group flex flex-col gap-1.5 rounded-2xl border border-border-subtle bg-surface p-3.5 text-left transition-all active:scale-[0.98] sm:gap-2 sm:p-4 hover:-translate-y-0.5 hover:border-[rgba(255,123,0,0.25)] hover:shadow-[0_4px_20px_rgba(255,123,0,0.08)]"
          >
            <prompt.icon size={18} className="text-accent-orange sm:size-5" />
            <div>
              <div className="text-sm font-medium" style={{ color: '#F0F0F5' }}>
                {prompt.title}
              </div>
              <div className="mt-0.5 text-[11px] sm:text-xs" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                {prompt.description}
              </div>
            </div>
          </motion.button>
        ))}
      </motion.div>

      {/* Mobile hint */}
      <p className="text-center text-[10px] sm:hidden" style={{ color: 'rgba(255, 255, 255, 0.2)' }}>
        Tap a card or type below to start chatting
      </p>
    </div>
  );
}
