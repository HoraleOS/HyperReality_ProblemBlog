import { useEffect, useRef, useState } from 'react';

type Status = 'idle' | 'loading' | 'ready' | 'error';

interface DemoVideoProps {
  /** Ruta absoluta del video, ej. "/videos/demo.mp4" (public/videos/) o URL del server de WordPress. */
  src: string;
  /** Ruta absoluta del poster/thumbnail. */
  poster: string;
  /** Usado como aria-label y como alt del poster antes de montar el video. */
  title: string;
  className?: string;
}

export default function DemoVideo({ src, poster, title, className }: DemoVideoProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [status, setStatus] = useState<Status>('idle');

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (!('IntersectionObserver' in window)) {
      setInView(true);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: '300px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (inView) setStatus('loading');
  }, [inView]);

  return (
    <div ref={containerRef} className={className} data-demo-video>
      {inView ? (
        <video
          controls
          preload="metadata"
          poster={poster}
          aria-label={title}
          playsInline
          className="h-full w-full"
          onLoadedMetadata={() => setStatus('ready')}
          onError={() => setStatus('error')}
        >
          <source src={src} type="video/mp4" />
          Tu navegador no soporta la reproducción de este video.{' '}
          <a href={src}>Descárgalo aquí</a>.
        </video>
      ) : (
        <img src={poster} alt={title} loading="lazy" className="h-full w-full object-cover" />
      )}

      {status === 'loading' && (
        <p className="mt-2 text-sm text-foreground/60" aria-live="polite">
          Cargando video…
        </p>
      )}
      {status === 'error' && (
        <p className="mt-2 text-sm text-red-500" role="alert">
          No se pudo cargar el video.{' '}
          <a href={src} className="underline">
            Descárgalo aquí
          </a>
          .
        </p>
      )}
    </div>
  );
}
