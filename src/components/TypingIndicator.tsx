import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export default function TypingIndicator() {
  const dotsRef = useRef<HTMLDivElement[]>([]);

  useEffect(() => {
    const dots = dotsRef.current;
    if (dots.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.to(dots, {
        y: -6,
        duration: 0.4,
        stagger: {
          each: 0.15,
          repeat: -1,
          yoyo: true,
        },
        ease: 'power1.inOut',
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <div className="flex items-end gap-3">
      <div className="h-9 w-9 overflow-hidden rounded-full shadow-[0_0_0_2px_rgba(255,123,0,0.15)]">
        <img src="/bot-avatar.png" alt="AI" className="h-full w-full object-cover" />
      </div>
      <div
        className="flex h-9 w-14 items-center justify-center gap-2"
        style={{
          borderRadius: '18px 18px 18px 4px',
          background: 'rgba(255, 123, 0, 0.06)',
        }}
      >
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            ref={(el) => {
              if (el) dotsRef.current[i] = el;
            }}
            className="h-1.5 w-1.5 rounded-full"
            style={{ background: 'rgba(255, 123, 0, 0.6)' }}
          />
        ))}
      </div>
    </div>
  );
}
