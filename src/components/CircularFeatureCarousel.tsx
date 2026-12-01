import { useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from 'motion/react';
import type { LucideIcon } from 'lucide-react';

type Feature = {
  number: string;
  icon: LucideIcon;
  title: string;
  subtitle: string;
  description: string;
  detail: string;
  route: string;
};

type Props = {
  items: Feature[];
  onNavigate: (path: string) => void;
};

const STEP = 360 / 3;

export default function CircularFeatureCarousel({ items, onNavigate }: Props) {
  const rotation = useMotionValue(0);
  const ringRotation = useTransform(rotation, (value) => -value);
  const reduceMotion = useReducedMotion();

  const [paused, setPaused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const dragRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startAngle: 0,
  });

  useAnimationFrame((_time, delta) => {
    if (paused || reduceMotion || dragRef.current.active) return;

    // Slow autonomous rotation: approximately one revolution per minute.
    rotation.set(rotation.get() + delta * 0.006);
  });

  useMotionValueEvent(rotation, 'change', (value) => {
    const normalized = ((value % 360) + 360) % 360;
    const nextIndex = Math.round(normalized / STEP) % items.length;

    setActiveIndex((current) =>
      current === nextIndex ? current : nextIndex
    );
  });

  const pauseRotation = () => {
    setPaused(true);
  };

  const moveTo = (index: number) => {
    pauseRotation();

    const current = rotation.get();
    const normalized = ((current % 360) + 360) % 360;
    const target = index * STEP;
    const delta = ((target - normalized + 540) % 360) - 180;

    rotation.set(current + delta);
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    pauseRotation();

    dragRef.current = {
      active: true,
      moved: false,
      startX: event.clientX,
      startAngle: rotation.get(),
    };
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;

    const movement = event.clientX - dragRef.current.startX;

    if (Math.abs(movement) > 4) {
      dragRef.current.moved = true;
    }

    rotation.set(dragRef.current.startAngle - movement * 0.55);
  };

  const handlePointerUp = () => {
    if (!dragRef.current.active) return;

    dragRef.current.active = false;

    const current = rotation.get();
    const snapped = Math.round(current / STEP) * STEP;

    rotation.set(snapped);
  };

  const previous = () => {
    moveTo((activeIndex - 1 + items.length) % items.length);
  };

  const next = () => {
    moveTo((activeIndex + 1) % items.length);
  };

  const renderCardFace = (
    item: Feature,
    Icon: LucideIcon,
    side: 'front' | 'back'
  ) => (
    <div className={`carousel-card-face carousel-card-face-${side}`}>
      <div className="carousel-card-top">
        <span>{item.number} / 03</span>
        <span>PLASMID / LAB</span>
      </div>

      <div className="carousel-card-graphic">
        <div className="carousel-graphic-orbit orbit-one" />
        <div className="carousel-graphic-orbit orbit-two" />
        <div className="carousel-graphic-core">
          <Icon size={38} strokeWidth={1.15} />
        </div>
        <span className="graphic-cross cross-one">+</span>
        <span className="graphic-cross cross-two">+</span>
      </div>

      <div className="carousel-card-bottom">
        <span>{item.subtitle}</span>
        <strong>{item.title}</strong>
        <span className="carousel-card-detail">{item.detail}</span>
        <span className="carousel-card-open">
          OPEN ENVIRONMENT ↗
        </span>
      </div>
    </div>
  );

  return (
    <section className="editorial-capabilities">
      <div className="carousel-sticky">
        <div className="carousel-heading">
          <div>
            <span className="editorial-section-kicker">
              PLASMID / LAB — EXPLORE
            </span>
            <h2>
              A clearer view
              <br />
              <span>of molecular biology.</span>
            </h2>
          </div>

          <p>
            Three connected environments. One precise workflow for
            understanding the architecture of DNA.
          </p>
        </div>

        <div className="carousel-main">
          <div
            className="carousel-ring-stage"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            <div className="carousel-orbit-guide" />

            <motion.div
              className="carousel-ring"
              style={{
                rotateX: -3,
                rotateY: ringRotation,
              }}
            >
              {items.map((item, index) => {
                const Icon = item.icon;
                const isActive = index === activeIndex;

                return (
                  <button
                    type="button"
                    className={`carousel-card ${isActive ? 'is-active' : ''}`}
                    key={item.number}
                    style={{
                      transform: `translate(-50%, -50%) rotateY(${index * STEP}deg) translateZ(var(--carousel-radius))`,
                    }}
                    onClick={() => {
                      if (dragRef.current.moved) {
                        dragRef.current.moved = false;
                        return;
                      }

                      pauseRotation();
                      onNavigate(item.route);
                    }}
                    aria-label={`Open ${item.title}`}
                  >
                    {renderCardFace(item, Icon, 'front')}
                    {renderCardFace(item, Icon, 'back')}
                  </button>
                );
              })}
            </motion.div>
          </div>

          <div className="carousel-information">
            <div className="carousel-information-copy" key={activeIndex}>
              <span className="carousel-active-kicker">
                ENVIRONMENT / {items[activeIndex].number}
              </span>
              <h3>{items[activeIndex].subtitle}</h3>
              <p>{items[activeIndex].description}</p>
            </div>

            <div className="carousel-controls">
              <div className="carousel-progress">
                {items.map((item, index) => (
                  <button
                    type="button"
                    key={item.number}
                    className={index === activeIndex ? 'active' : ''}
                    onClick={() => moveTo(index)}
                    aria-label={`Show card ${index + 1}`}
                  />
                ))}
              </div>

              <div className="carousel-arrows">
                <button type="button" onClick={previous} aria-label="Previous card">
                  ←
                </button>
                <button type="button" onClick={next} aria-label="Next card">
                  →
                </button>
              </div>
            </div>
          </div>

          <div className="carousel-instruction">
            <span>AUTONOMOUS ROTATION</span>
            <span className="carousel-instruction-line" />
            <span>DRAG TO TAKE CONTROL</span>
          </div>
        </div>
      </div>
    </section>
  );
}

