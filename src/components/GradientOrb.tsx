import { motion } from 'framer-motion';

export default function GradientOrb() {
  return (
    <motion.div
      style={{
        position: 'fixed',
        width: 600,
        height: 600,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(255,123,0,0.12) 0%, rgba(255,123,0,0.03) 40%, transparent 70%)',
        filter: 'blur(80px)',
        pointerEvents: 'none',
        zIndex: 2,
        top: '20%',
        left: '50%',
        marginLeft: -300,
      }}
      animate={{
        x: [0, 30, -20, 0],
        y: [0, -20, 15, 0],
      }}
      transition={{
        duration: 20,
        repeat: Infinity,
        ease: 'linear',
      }}
    />
  );
}
