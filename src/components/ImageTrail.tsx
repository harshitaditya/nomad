import { useCallback, useEffect, useRef, type MouseEvent, type ReactNode } from 'react';

export interface TrailDestination {
  name: string;
  code: string;
  region: string;
  imageUrl: string;
}

interface ImageTrailProps {
  items: TrailDestination[];
  threshold?: number;
  intensity?: number;
  className?: string;
  children: ReactNode;
}

function lerp(a: number, b: number, t: number): number {
  return (1 - t) * a + t * b;
}

export function ImageTrail({
  items,
  threshold = 88,
  intensity = 0.35,
  className = '',
  children,
}: ImageTrailProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const poolRef = useRef<Array<HTMLDivElement | null>>([]);
  const currentIdx = useRef(0);
  const zCounter = useRef(10);
  const lastPos = useRef({ x: 0, y: 0 });
  const cachedPos = useRef({ x: 0, y: 0 });
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const spawnAt = useCallback(
    (clientX: number, clientY: number, force = false) => {
      if (reducedMotionRef.current || !containerRef.current || items.length === 0) return;

      const rect = containerRef.current.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;

      const clamped = Math.max(0.05, Math.min(1, intensity));
      cachedPos.current.x = lerp(cachedPos.current.x || x, x, clamped);
      cachedPos.current.y = lerp(cachedPos.current.y || y, y, clamped);

      const dist = Math.hypot(x - lastPos.current.x, y - lastPos.current.y);
      if (!force && dist < threshold) return;

      const poolSize = poolRef.current.length;
      if (poolSize === 0) return;

      const idx = currentIdx.current % poolSize;
      const node = poolRef.current[idx];
      if (!node) return;

      zCounter.current += 1;
      node.style.zIndex = String(zCounter.current);
      node.style.display = 'flex';

      const w = node.offsetWidth || 136;
      const h = node.offsetHeight || 168;
      const tiltDeg = (idx % 2 === 0 ? 1 : -1) * (3 + (idx % 5));

      const startX = cachedPos.current.x - w / 2;
      const startY = cachedPos.current.y - h / 2;
      const endX = x - w / 2;
      const endY = y - h / 2;

      node.getAnimations().forEach((anim) => anim.cancel());

      const anim = node.animate(
        [
          {
            opacity: 0,
            transform: `translate3d(${startX}px, ${startY}px, 0) scale(0.75) rotate(${tiltDeg}deg)`,
          },
          {
            opacity: 0.96,
            offset: 0.16,
            transform: `translate3d(${endX}px, ${endY}px, 0) scale(1) rotate(${tiltDeg}deg)`,
          },
          {
            opacity: 0.94,
            offset: 0.7,
            transform: `translate3d(${endX}px, ${endY - 8}px, 0) scale(1) rotate(${tiltDeg}deg)`,
          },
          {
            opacity: 0,
            transform: `translate3d(${endX}px, ${endY + 12}px, 0) scale(0.86) rotate(${tiltDeg}deg)`,
          },
        ],
        {
          duration: 1350,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'forwards',
        },
      );

      anim.onfinish = () => {
        node.style.display = 'none';
      };

      currentIdx.current = (idx + 1) % poolSize;
      lastPos.current = { x, y };
    },
    [items.length, threshold, intensity],
  );

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    spawnAt(e.clientX, e.clientY, false);
  };

  const handleStageClick = (e: MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button, a, input, [role="tablist"]')) return;
    spawnAt(e.clientX, e.clientY, true);
  };

  const repeatedItems = [...items, ...items];

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onClick={handleStageClick}
      className={`relative overflow-hidden ${className}`}
    >
      {/* Pooled Polaroid trail items (rendered behind main interactive foreground controls) */}
      <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden" aria-hidden="true">
        {repeatedItems.map((item, idx) => (
          <div
            key={`${item.name}-${idx}`}
            ref={(el) => {
              poolRef.current[idx] = el;
            }}
            style={{ display: 'none' }}
            className="absolute top-0 left-0 w-32 sm:w-36 p-1.5 pb-2 rounded-xl bg-[#f5efe6] text-[#141210] shadow-2xl border border-black/10 flex-col gap-1.5 will-change-transform"
          >
            <div className="w-full h-24 sm:h-28 rounded-lg overflow-hidden bg-slate-900">
              <img
                src={item.imageUrl}
                alt=""
                loading="eager"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex items-center justify-between px-0.5 text-[11px] font-mono font-bold tracking-tight">
              <span className="truncate">{item.name.toUpperCase()}</span>
              <span className="text-[#c2552d] shrink-0">{item.code}</span>
            </div>
          </div>
        ))}
      </div>

      {children}
    </div>
  );
}
