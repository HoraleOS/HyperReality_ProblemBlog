import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '@motion/motion-preferences';
import FuzzyText from './FuzzyText';

const RENDER_FONT_SIZE = 96;
const FUZZ_RANGE = 32;

const CANVAS_EDGE_PADDING = FUZZ_RANGE + 20 + 5;

interface PreloadWelcomeProps {
  line1: string;
  line2: string;
}

export default function PreloadWelcome({ line1, line2 }: PreloadWelcomeProps) {
  const reduceMotion = prefersReducedMotion();
  const hostRef = useRef<HTMLSpanElement>(null);
  const contentRef = useRef<HTMLSpanElement>(null);
  const [layout, setLayout] = useState({ scale: 0, width: 0, height: 0 });

  useEffect(() => {
    const host = hostRef.current;
    const content = contentRef.current;
    if (!host || !content) return;

    const measure = () => {
      const availableWidth = host.clientWidth;
      const availableHeight = host.clientHeight;
      const naturalWidth = content.offsetWidth;
      const naturalHeight = content.offsetHeight;
      if (!availableWidth || !availableHeight || !naturalWidth || !naturalHeight) return;

      const scale = Math.min(availableWidth / naturalWidth, availableHeight / naturalHeight);
      setLayout((current) =>
        Math.abs(current.scale - scale) < 0.001
          ? current
          : { scale, width: naturalWidth * scale, height: naturalHeight * scale },
      );
    };

    measure();
    const observer = new ResizeObserver(() => window.requestAnimationFrame(measure));
    observer.observe(host);
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  const hyperPart = line2.slice(0, 5);
  const realityPart = line2.slice(5);

  const sharedProps = {
    fontSize: RENDER_FONT_SIZE,
    fontFamily: "'Clash Grotesk', system-ui, sans-serif",
    color: '#ffffff',
    enableHover: false,
    baseIntensity: reduceMotion ? 0 : 0.08,
    fuzzRange: FUZZ_RANGE,
    fps: reduceMotion ? 12 : 30,
  };

  return (
    <span
      ref={hostRef}
      style={{
        display: 'grid',
        placeItems: 'center',
        width: '100%',
        height: '100%',
        minWidth: 0,
        minHeight: 0,
      }}
    >
      <span className="sr-only">{`${line1} ${line2}`}</span>
      <span
        aria-hidden="true"
        style={{
          display: 'block',
          width: layout.width || undefined,
          height: layout.height || undefined,
          visibility: layout.scale > 0 ? 'visible' : 'hidden',
        }}
      >
        <span
          ref={contentRef}
          className="flex w-max flex-col items-center"
          style={{
            transform: `scale(${layout.scale || 1})`,
            transformOrigin: 'top left',
          }}
        >
          <span style={{ marginLeft: -CANVAS_EDGE_PADDING, marginRight: -CANVAS_EDGE_PADDING }}>
            <FuzzyText {...sharedProps} fontWeight={700} className="block">
              {line1}
            </FuzzyText>
          </span>
          <span className="flex items-center justify-center">
            <span style={{ marginLeft: -CANVAS_EDGE_PADDING, marginRight: -CANVAS_EDGE_PADDING }}>
              <FuzzyText {...sharedProps} fontWeight={400} className="block">
                {hyperPart}
              </FuzzyText>
            </span>
            <span style={{ marginLeft: -CANVAS_EDGE_PADDING, marginRight: -CANVAS_EDGE_PADDING }}>
              <FuzzyText {...sharedProps} fontWeight={700} className="block">
                {realityPart}
              </FuzzyText>
            </span>
          </span>
        </span>
      </span>
    </span>
  );
}
