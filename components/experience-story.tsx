'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  type MotionValue,
} from 'motion/react';
import { Building2 } from 'lucide-react';
import { DeviceMorph } from '@/components/device-morph';
import { Reveal } from '@/components/reveal';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export type TimelineItem = {
  key: string;
  title: string;
  focus?: string;
  period: string;
  duration: string;
  description?: string;
  highlights?: string[];
  stack: string[];
  current: boolean;
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Lights up once the drawn line reaches it */
function TimelineDot({ progress, stop, current }: { progress: MotionValue<number>; stop: number; current: boolean }) {
  const [lit, setLit] = useState(false);
  useEffect(() => setLit(progress.get() >= stop - 0.01), [progress, stop]);
  useMotionValueEvent(progress, 'change', (v) => setLit(v >= stop - 0.01));
  return (
    <span
      className={cn(
        'absolute top-1.5 left-0 size-[11px] rounded-full border-2 transition-colors duration-300',
        lit ? 'border-primary bg-primary' : 'border-muted-foreground/50 bg-card',
      )}
    >
      {current && lit && <span className='absolute inset-0 rounded-full bg-primary/60 motion-safe:animate-ping' />}
    </span>
  );
}

export function ExperienceStory({
  heading,
  company,
  items,
}: {
  heading: React.ReactNode;
  company?: string;
  items: TimelineItem[];
}) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const deviceRef = useRef<HTMLDivElement>(null);
  const mobileDeviceRef = useRef<HTMLDivElement>(null);
  // The server can't know the visitor's preference, so apply it after hydration
  const prefersReducedMotion = useReducedMotion();
  const [reduce, setReduce] = useState(false);
  useEffect(() => setReduce(!!prefersReducedMotion), [prefersReducedMotion]);

  // The line runs from the first dot to the last, and each dot's stop (0–1) is where it sits along it
  const [stops, setStops] = useState(() => items.map((_, i) => i / Math.max(1, items.length - 1)));
  const [lineHeight, setLineHeight] = useState<number>();
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      const offsets = Array.from(list.children)
        .filter((el): el is HTMLLIElement => el.tagName === 'LI')
        .map((li) => li.offsetTop);
      const span = offsets[offsets.length - 1] - offsets[0];
      setLineHeight(span);
      setStops(offsets.map((top) => (span ? clamp01((top - offsets[0]) / span) : 1)));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, []);

  // The line follows the section scrolling through the viewport
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start 75%', 'end 80%'] });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
  const full = useMotionValue(1);
  const progress = reduce ? full : smooth;

  // The device follows its own position, so it has turned into a phone by the time it
  // reaches the middle of the screen rather than once it has scrolled past
  const { scrollYProgress: desktopProgress } = useScroll({ target: deviceRef, offset: ['center 85%', 'center 50%'] });
  const { scrollYProgress: mobileProgress } = useScroll({ target: mobileDeviceRef, offset: ['center 85%', 'center 50%'] });
  const morph = useSpring(desktopProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
  const mobileMorph = useSpring(mobileProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  return (
    <div ref={sectionRef}>
      <Reveal>{heading}</Reveal>
      <div className='grid items-center gap-10 lg:grid-cols-[1fr_2fr]'>
        <div ref={deviceRef} className='hidden lg:block'>
          <DeviceMorph morph={reduce ? full : morph} />
        </div>
        <div ref={mobileDeviceRef} className='lg:hidden'>
          <DeviceMorph morph={reduce ? full : mobileMorph} size='sm' />
        </div>
        <Reveal>
          <Card data-spotlight>
            <CardContent className='sm:px-8'>
              {company && (
                <p className='mb-6 flex items-center gap-2 font-semibold'>
                  <Building2 className='size-4 text-brand' />
                  {company}
                </p>
              )}
              <div aria-hidden className='relative'>
                {/* Starts at the first dot's center (top-1.5 + half its 11px) and ends at the last one */}
                <span style={{ height: lineHeight }} className='absolute top-[11px] left-[5px] w-px bg-border' />
                <motion.span
                  style={{ height: lineHeight, scaleY: progress }}
                  className='absolute top-[11px] left-[5px] w-px origin-top bg-primary'
                />
              </div>
              <ol ref={listRef} className='relative space-y-10'>
                {items.map((item, i) => (
                  <li key={item.key} className='relative pl-8'>
                    <TimelineDot progress={progress} stop={stops[i]} current={item.current} />
                    <div className='flex flex-wrap items-center justify-between gap-x-4 gap-y-1'>
                      <h3 className='flex items-center gap-2 font-semibold'>
                        {item.title}
                        {item.focus && <Badge variant='outline'>{item.focus}</Badge>}
                      </h3>
                      <p className='font-mono text-xs text-muted-foreground'>
                        {item.period}
                        <span className='mx-1.5 opacity-50'>·</span>
                        {item.duration}
                      </p>
                    </div>
                    {item.description && <p className='mt-3 leading-relaxed text-muted-foreground'>{item.description}</p>}
                    {!!item.highlights?.length && (
                      <ul className='mt-3 space-y-1.5 text-sm leading-relaxed text-muted-foreground'>
                        {item.highlights.map((highlight) => (
                          <li key={highlight} className='flex gap-2.5'>
                            <span className='mt-2 size-1 shrink-0 rounded-full bg-brand' />
                            {highlight}
                          </li>
                        ))}
                      </ul>
                    )}
                    {!!item.stack.length && (
                      <ul className='mt-4 flex flex-wrap gap-2'>
                        {item.stack.map((tech) => (
                          <li key={tech}>
                            <Badge variant='secondary'>{tech}</Badge>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        </Reveal>
      </div>
    </div>
  );
}
