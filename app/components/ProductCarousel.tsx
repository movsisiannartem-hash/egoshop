import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent, MouseEvent, PointerEvent } from "react";
import { flushSync } from "react-dom";
import { initialProductIndex, carouselProducts } from "../data/products";
import type { Product } from "../data/products";
import { CarouselControls } from "./CarouselControls";
import { HeroBrandLogo } from "./HeroBrandLogo";
import { ProductSlide, type SlidePosition } from "./ProductSlide";
import { attachProductHover } from "./productHover";
import { prepareStepImages, stepImagesReady, warmCarouselImages } from "./carouselImages";
import { clearScrub, play, readProgress, readScenes, scrub, type Direction } from "./carouselMotion";
import { readStorefrontEntry } from "./storefrontHistory";

type Scenes = ReturnType<typeof readScenes>;
type Transition = {
  scenes: Scenes;
  direction: Direction;
  advance: boolean;
  animations: Animation[];
};

type PointerSample = { x: number; time: number };
type Gesture = {
  id: number;
  start: PointerSample;
  y: number;
  samples: PointerSample[];
  scenes?: Scenes;
  interrupted: boolean;
  previousX: number;
  position: number;
  direction: Direction;
  progress: number;
  drawnDirection?: Direction;
};

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function wrap(index: number) {
  return (index + carouselProducts.length) % carouselProducts.length;
}

function positionFor(offset: number): SlidePosition {
  if (offset === 0) return "active";
  if (offset === -1) return "previous";
  if (offset === 1) return "next";
  return offset < 0 ? "offstage-left" : "offstage-right";
}

export function ProductCarousel({ onSelect, onActiveChange }: {
  onSelect: (product: Product) => void;
  onActiveChange: (product: Product) => void;
}) {
  const [activeIndex, setActiveIndex] = useState(initialProductIndex);
  const current = useRef(initialProductIndex);
  const stage = useRef<HTMLDivElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const pendingFrame = useRef(0);
  const suppressClick = useRef(false);
  const pending = useRef<Direction | null>(null);
  const transition = useRef<Transition | null>(null);
  const resetProductHover = useRef<() => void>(null);
  const loadingStep = useRef<{ direction: Direction } | null>(null);

  useLayoutEffect(() => {
    const active = readStorefrontEntry()?.active;
    const index = carouselProducts.findIndex(({ slug }) => slug === active);
    if (index >= 0) {
      current.current = index;
      setHeroTone(index);
      setActiveIndex(index);
      onActiveChange(carouselProducts[index]);
    }
  }, []);

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const hero = element.closest(".signature");
    const hover = attachProductHover(element, () =>
      !gesture.current && !transition.current && !loadingStep.current
      && !hero?.hasAttribute("data-hero-intro")
      && !document.body.hasAttribute("data-nav-locked"));
    resetProductHover.current = hover.reset;
    return hover.dispose;
  }, []);

  useEffect(() => {
    if (stage.current) return warmCarouselImages(stage.current);
  }, [activeIndex]);

  useEffect(() => () => {
    cancelAnimationFrame(pendingFrame.current);
    pendingFrame.current = 0;
    for (const animation of transition.current?.animations ?? []) animation.cancel();
    transition.current = null;
    pending.current = null;
    loadingStep.current = null;
  }, []);

  function setHeroTone(index: number) {
    const hero = stage.current?.closest<HTMLElement>(".signature");
    const tone = carouselProducts[index].heroTone;
    if (hero && hero.dataset.heroTone !== tone) hero.dataset.heroTone = tone;
  }

  function commit(direction: Direction) {
    const index = wrap(current.current + direction);
    current.current = index;
    setHeroTone(index);
    flushSync(() => {
      setActiveIndex(index);
      onActiveChange(carouselProducts[index]);
    });
  }

  function settle(scenes: Scenes, direction: Direction, progress: number, advance: boolean) {
    const scene = scenes[direction];
    const end = advance ? 1 : 0;
    const run: Transition = { scenes, direction, advance, animations: [] };
    transition.current = run;
    setHeroTone(advance ? wrap(current.current + direction) : current.current);

    function finish() {
      if (transition.current !== run) return;
      // Commit the new slots before removing the filled animations, even at the wrap.
      if (advance) commit(direction);
      for (const animation of run.animations) animation.cancel();
      clearScrub(scene);
      transition.current = null;
      const next = pending.current;
      pending.current = null;
      if (next !== null) step(next);
    }

    if (reducedMotion() || progress === end) {
      finish();
      return;
    }

    const base = scene.mobile ? 420 : 480;
    const duration = Math.max(100, base * Math.abs(end - progress));
    run.animations = play(scene, progress, end, duration);
    void Promise.all(run.animations.map((animation) => animation.finished)).then(finish, finish);
  }

  function takeOver(run: Transition) {
    const scene = run.scenes[run.direction];
    // Sample the painted transform before replacing the compositor effects.
    const progress = readProgress(scene);
    pending.current = null;
    transition.current = null;
    scrub(scene, progress);
    for (const animation of run.animations) animation.cancel();
    return progress;
  }

  function step(direction: Direction) {
    resetProductHover.current?.();
    if (gesture.current?.scenes) {
      pending.current = direction;
      return;
    }
    const run = transition.current;
    if (run) {
      const moving = run.advance ? run.direction : -run.direction;
      if (moving === direction) {
        pending.current = direction;
      } else {
        settle(run.scenes, run.direction, takeOver(run), !run.advance);
      }
      return;
    }
    const element = stage.current;
    if (!element) return;
    gesture.current = null;
    if (!stepImagesReady(element, direction)) {
      if (loadingStep.current?.direction === direction) return;
      const request = { direction };
      loadingStep.current = request;
      void prepareStepImages(element, direction).then((decoded) => {
        if (loadingStep.current !== request) return;
        loadingStep.current = null;
        if (decoded && stepImagesReady(element, direction)) step(direction);
      });
      return;
    }
    loadingStep.current = null;
    if (reducedMotion()) {
      commit(direction);
      return;
    }
    settle(readScenes(element), direction, 0, true);
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      if ((event.target as HTMLElement).closest(".product-slide")) {
        event.currentTarget.focus({ preventScroll: true });
      }
      step(event.key === "ArrowLeft" ? -1 : 1);
    }
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || gesture.current) return;
    resetProductHover.current?.();
    suppressClick.current = transition.current !== null;
    const start = { x: event.clientX, time: event.timeStamp };
    gesture.current = {
      id: event.pointerId,
      start,
      y: event.clientY,
      samples: [start],
      previousX: start.x,
      interrupted: false,
      position: 0,
      direction: 1,
      progress: 0,
    };
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const drag = gesture.current;
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.start.x;
    const dy = event.clientY - drag.y;
    if (!drag.scenes) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
      if (Math.abs(dx) <= Math.abs(dy) * 1.25) {
        suppressClick.current = true;
        gesture.current = null;
        return;
      }
      const running = transition.current;
      if (running) {
        // Use the current eased position, then give the same four nodes to the finger.
        const progress = takeOver(running);
        drag.scenes = running.scenes;
        drag.position = running.direction * progress;
        drag.drawnDirection = running.direction;
        drag.interrupted = true;
        drag.previousX = event.clientX;
      } else {
        const direction = dx < 0 ? 1 : -1;
        if (!stepImagesReady(event.currentTarget, direction)) {
          suppressClick.current = true;
          void prepareStepImages(event.currentTarget, direction);
          return;
        }
        drag.scenes = readScenes(event.currentTarget);
      }
      loadingStep.current = null;
      event.currentTarget.setPointerCapture(event.pointerId);
      suppressClick.current = true;
    }

    const delta = drag.previousX - event.clientX;
    drag.previousX = event.clientX;
    const movement = delta < 0 ? -1 : 1;
    drag.position += delta / drag.scenes[movement].travel;
    drag.samples = drag.samples.filter((sample) => event.timeStamp - sample.time <= 100);
    drag.samples.push({ x: event.clientX, time: event.timeStamp });
    if (pendingFrame.current || reducedMotion()) return;

    pendingFrame.current = requestAnimationFrame(() => {
      pendingFrame.current = 0;
      if (stage.current) paintDrag(drag, stage.current);
    });
  }

  function paintDrag(drag: Gesture, stageElement: HTMLDivElement) {
    let scenes = drag.scenes!;
    let direction: Direction = drag.position < 0 ? -1 : 1;
    if (drag.drawnDirection && drag.drawnDirection !== direction) {
      clearScrub(scenes[drag.drawnDirection]);
    }
    // A follow-up swipe can finish an interrupted step and keep pulling the
    // next garment, including across 9 ↔ 1, with no reset of the pointer.
    if (drag.interrupted && Math.abs(drag.position) >= 1) {
      scrub(scenes[direction], 1);
      commit(direction);
      clearScrub(scenes[direction]);
      drag.position -= direction;
      scenes = readScenes(stageElement);
      drag.scenes = scenes;
      drag.interrupted = false;
      direction = drag.position < 0 ? -1 : 1;
    }
    drag.direction = direction;
    if (!stepImagesReady(stageElement, direction)) {
      // Keep the last complete composition on screen while the next file decodes.
      if (drag.drawnDirection === direction) clearScrub(scenes[direction]);
      drag.progress = 0;
      drag.drawnDirection = undefined;
      void prepareStepImages(stageElement, direction);
      return;
    }
    drag.progress = Math.min(Math.abs(drag.position), 1);
    scrub(scenes[direction], drag.progress);
    drag.drawnDirection = direction;
  }

  function endDrag(event: PointerEvent<HTMLDivElement>, cancelled = false) {
    const drag = gesture.current;
    if (!drag || drag.id !== event.pointerId) return;
    gesture.current = null;
    if (cancelled) suppressClick.current = true;
    if (!drag.scenes) {
      const dx = event.clientX - drag.start.x;
      const dy = event.clientY - drag.y;
      if (!cancelled && suppressClick.current && Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        step(dx < 0 ? 1 : -1);
        suppressClick.current = true;
      }
      return;
    }

    cancelAnimationFrame(pendingFrame.current);
    pendingFrame.current = 0;
    if (!reducedMotion()) {
      paintDrag(drag, event.currentTarget);
    } else {
      drag.direction = drag.position < 0 ? -1 : 1;
      drag.progress = Math.min(Math.abs(drag.position), 1);
    }

    const scene = drag.scenes[drag.direction];
    const distance = drag.progress * scene.travel;
    const threshold = Math.min(88, Math.max(44, scene.travel * .24));
    const recent = drag.samples.find((sample) => event.timeStamp - sample.time <= 100);
    const latest = drag.samples[drag.samples.length - 1];
    const velocity = recent
      ? (recent.x - latest.x) * drag.direction / Math.max(1, event.timeStamp - recent.time)
      : 0;
    const advance = !cancelled && (drag.interrupted
      ? drag.progress >= .5 || (distance >= 24 && velocity >= .48)
      : distance >= threshold || (distance >= 24 && velocity >= .48));
    settle(drag.scenes, drag.direction, drag.progress, advance);
  }

  function guardClick(event: MouseEvent<HTMLDivElement>) {
    if (event.detail === 0 || !suppressClick.current) return;
    event.preventDefault();
    event.stopPropagation();
    suppressClick.current = false;
  }

  return (
    <section className="carousel" aria-label="Футболки коллекции" aria-roledescription="карусель" tabIndex={-1} onKeyDown={onKeyDown}>
      <div
        ref={stage}
        className="carousel-stage"
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={(event) => endDrag(event, true)}
        onLostPointerCapture={(event) => {
          if (event.target === event.currentTarget) endDrag(event, true);
        }}
        onPointerLeave={(event) => {
          if (!gesture.current?.scenes) endDrag(event, true);
        }}
        onClickCapture={guardClick}
      >
        <HeroBrandLogo />
        <div className="carousel-products">
          {carouselProducts.map((product, index) => {
            const offset = wrap(index - activeIndex + 4) - 4;
            const position = positionFor(offset);
            return (
              <ProductSlide
                key={product.id}
                product={product}
                position={position}
                offset={offset}
                initial={index === initialProductIndex}
                onActivate={() => {
                  if (transition.current || gesture.current?.scenes) return;
                  if (position === "active") onSelect(product);
                  if (position === "previous") step(-1);
                  if (position === "next") step(1);
                }}
              />
            );
          })}
        </div>
      </div>
      <CarouselControls onStep={step} />
      <p className="visually-hidden" aria-live="polite" aria-atomic="true">
        {carouselProducts[activeIndex].title} · {activeIndex + 1} из {carouselProducts.length}
      </p>
    </section>
  );
}
