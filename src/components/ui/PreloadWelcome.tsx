import { prefersReducedMotion } from '@motion/motion-preferences';
import FuzzyText from './FuzzyText';

interface PreloadWelcomeProps {
  line1: string;
  line2: string;
  fontSize: string;
}

export default function PreloadWelcome({ line1, line2, fontSize }: PreloadWelcomeProps) {
  const reduceMotion = prefersReducedMotion();

  return (
    <span className="flex flex-col items-center gap-1 text-center">
      <span className="sr-only">{`${line1} ${line2}`}</span>
      {[line1, line2].map((line) => (
        <FuzzyText
          key={line}
          fontSize={fontSize}
          fontWeight={700}
          fontFamily="'Clash Grotesk', system-ui, sans-serif"
          color="#0F3FFF"
          enableHover={false}
          baseIntensity={reduceMotion ? 0 : 0.08}
          fuzzRange={reduceMotion ? 0 : 10}
          fps={reduceMotion ? 12 : 30}
          className="block max-w-full drop-shadow-[0_0_16px_rgba(255,255,255,0.65)]"
        >
          {line}
        </FuzzyText>
      ))}
    </span>
  );
}
