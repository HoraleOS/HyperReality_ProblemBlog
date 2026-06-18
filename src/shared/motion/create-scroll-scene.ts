import { gsap, ScrollTrigger } from './gsap';
import { prefersReducedMotion } from './motion-preferences';
import type { ScrollSceneConfig, SceneCleanup } from './types';

export function createScrollScene(
  timeline: gsap.core.Timeline,
  config: ScrollSceneConfig
): SceneCleanup {
  if (prefersReducedMotion()) {
    timeline.progress(1);
    return () => {};
  }

  const trigger = ScrollTrigger.create({
    animation: timeline,
    trigger: config.trigger,
    start: config.start ?? 'top 80%',
    end: config.end ?? 'bottom 20%',
    scrub: config.scrub ?? false,
    pin: config.pin ?? false,
    markers: config.markers ?? false,
    onEnter: config.onEnter,
    onLeave: config.onLeave,
    onEnterBack: config.onEnterBack,
    onLeaveBack: config.onLeaveBack,
  });

  return () => {
    trigger.kill();
    timeline.kill();
  };
}
