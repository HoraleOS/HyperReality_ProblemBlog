import { prefersReducedMotion } from '@motion/motion-preferences';
import FuzzyText from './FuzzyText';

// FuzzyText pads each canvas with (fuzzRange + 20 + 5)px of blank space on both
// sides of the glyphs (see FuzzyText's horizontalMargin/xOffset). Keeping fuzzRange
// constant regardless of reduced motion keeps this padding predictable, so two
// adjacent canvases can be pulled together with a matching negative margin to
// read as a single continuous word.
const FUZZ_RANGE = 10;
const CANVAS_EDGE_PADDING = FUZZ_RANGE + 20 + 5;

interface PreloadWelcomeProps {
  line1: string;
  line2: string;
  fontSize: string;
}

export default function PreloadWelcome({ line1, line2, fontSize }: PreloadWelcomeProps) {
  const reduceMotion = prefersReducedMotion();
  const hyperPart = line2.slice(0, 5);
  const realityPart = line2.slice(5);

  const sharedProps = {
    fontSize,
    fontFamily: "'Clash Grotesk', system-ui, sans-serif",
    color: '#ffffff',
    enableHover: false,
    baseIntensity: reduceMotion ? 0 : 0.08,
    fuzzRange: FUZZ_RANGE,
    fps: reduceMotion ? 12 : 30,
  };

  return (
    <span className="flex flex-col items-center gap-1 text-center">
      <span className="sr-only">{`${line1} ${line2}`}</span>
      <FuzzyText {...sharedProps} fontWeight={700} className="block max-w-full">
        {line1}
      </FuzzyText>
      <span className="flex items-center justify-center">
        <span style={{ marginRight: -CANVAS_EDGE_PADDING }}>
          <FuzzyText {...sharedProps} fontWeight={400} className="block">
            {hyperPart}
          </FuzzyText>
        </span>
        <span style={{ marginLeft: -CANVAS_EDGE_PADDING }}>
          <FuzzyText {...sharedProps} fontWeight={700} className="block">
            {realityPart}
          </FuzzyText>
        </span>
      </span>
    </span>
  );
}
