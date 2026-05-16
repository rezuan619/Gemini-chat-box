import GradientOrb from './GradientOrb';
import ParticleCanvas from './ParticleCanvas';
import CursorTrailCanvas from './CursorTrailCanvas';

export default function BackgroundEffects() {
  return (
    <>
      <CursorTrailCanvas />
      <ParticleCanvas />
      <GradientOrb />
    </>
  );
}
