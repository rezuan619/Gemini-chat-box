import { useEffect, useRef, useState } from 'react';

interface ChatCounterProps {
  count: number;
}

export default function ChatCounter({ count }: ChatCounterProps) {
  const [displayCount, setDisplayCount] = useState(count);
  const [isAnimating, setIsAnimating] = useState(false);
  const prevCountRef = useRef(count);

  useEffect(() => {
    if (prevCountRef.current !== count) {
      setIsAnimating(true);
      const timer = setTimeout(() => {
        setDisplayCount(count);
        prevCountRef.current = count;
        setIsAnimating(false);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [count]);

  return (
    <div className="flex items-center justify-between px-3 pt-4 pb-2">
      <span className="text-[11px] font-medium uppercase tracking-[0.04em] text-text-tertiary">
        Recent Chats
      </span>
      <div className="inline-block h-[1.2em] min-w-[1.5em] overflow-hidden text-center leading-[1.2em]">
        <span
          className={`block text-[11px] font-semibold text-accent-orange transition-transform duration-500 ${
            isAnimating ? '-translate-y-full' : 'translate-y-0'
          }`}
          style={{ transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)' }}
        >
          {displayCount}
        </span>
      </div>
    </div>
  );
}
