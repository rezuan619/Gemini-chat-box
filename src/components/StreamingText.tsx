import { useEffect, useState, useRef } from 'react';

interface StreamingTextProps {
  content: string;
  isComplete: boolean;
}

export default function StreamingText({ content, isComplete }: StreamingTextProps) {
  const [displayedWords, setDisplayedWords] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const contentRef = useRef(content);
  const wordsRef = useRef<string[]>([]);

  useEffect(() => {
    contentRef.current = content;
    const words = content.split(/(\s+)/);
    wordsRef.current = words;

    if (currentIndex < words.length) {
      const timer = setTimeout(() => {
        setDisplayedWords(words.slice(0, currentIndex + 1));
        setCurrentIndex((prev) => prev + 1);
      }, 15);

      return () => clearTimeout(timer);
    }
  }, [content, currentIndex]);

  // Reset when content changes significantly
  useEffect(() => {
    const words = content.split(/(\s+)/);
    if (words.length < currentIndex) {
      setCurrentIndex(0);
      setDisplayedWords([]);
    }
  }, [content]);

  if (isComplete) {
    return <span>{content}</span>;
  }

  return (
    <span>
      {displayedWords.map((word, i) => (
        <span
          key={i}
          style={{
            animation: i >= currentIndex - 3 ? 'fadeInWord 0.15s ease forwards' : undefined,
          }}
        >
          {word}
        </span>
      ))}
      <span
        className="inline-block w-[2px] animate-blink"
        style={{
          height: '1.1em',
          background: '#FF7B00',
          marginLeft: '1px',
          verticalAlign: 'text-bottom',
        }}
      />
      <style>{`
        @keyframes fadeInWord {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </span>
  );
}
