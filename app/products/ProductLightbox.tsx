"use client";

/* eslint-disable @next/next/no-img-element -- full resolution static photo assets. */
import { XIcon } from "@phosphor-icons/react";
import { useImperativeHandle, useRef, useState } from "react";
import type { MouseEvent, PointerEvent, Ref } from "react";
import { useStorefrontDialog } from "../components/useStorefrontDialog";
import { GalleryArrows, GalleryThumbnails } from "./GalleryControls";
import { sizeChartIndex } from "./productPhotos";
import type { ProductPhoto } from "./productPhotos";
import { SizeChartDescription } from "./SizeChartDescription";

type Point = { x: number; y: number };
type Zoom = Point & { scale: number };
type Bounds = { x: number; y: number; width: number; height: number; fitWidth: number; fitHeight: number; max: number };
type Viewer = { active: number; requested: number[]; sync: boolean };
export type LightboxHandle = { open: (index: number, source: HTMLElement, sync: boolean) => void };

const origin: Zoom = { x: 0, y: 0, scale: 1 };
const midpoint = (a: Point, b: Point) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const limit = (value: number, maximum: number) => Math.min(maximum, Math.max(-maximum, value));
const point = (event: PointerEvent | MouseEvent) => ({ x: event.clientX, y: event.clientY });

export function ProductLightbox({ ref, photos, onSelect }: {
  ref: Ref<LightboxHandle>;
  photos: readonly ProductPhoto[];
  onSelect: (index: number) => void;
}) {
  const dialog = useStorefrontDialog();
  const closeButton = useRef<HTMLButtonElement>(null);
  const surface = useRef<HTMLButtonElement>(null);
  const scene = useRef<HTMLSpanElement>(null);
  const zoom = useRef<Zoom>(origin);
  const pointers = useRef(new Map<number, Point>());
  const start = useRef<Point | null>(null);
  const pinching = useRef(false);
  const ignoreClick = useRef(false);
  const layout = useRef<Bounds | null>(null);
  const lastTap = useRef<{ time: number; point: Point } | null>(null);
  const pointerType = useRef("");
  const [viewer, setViewer] = useState<Viewer | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const [loaded, setLoaded] = useState<number[]>([]);
  const active = viewer?.active ?? 0;

  function paint(value: Zoom, box: Bounds | null = null) {
    const next = box ? {
      scale: value.scale,
      x: limit(value.x, Math.max(0, (box.fitWidth * value.scale - box.width) / 2)),
      y: limit(value.y, Math.max(0, (box.fitHeight * value.scale - box.height) / 2)),
    } : value;
    if ((zoom.current.scale > 1) !== (next.scale > 1)) setZoomed(next.scale > 1);
    zoom.current = next;
    if (scene.current) scene.current.style.transform = next.scale === 1 ? "" : `translate3d(${next.x}px, ${next.y}px, 0) scale(${next.scale})`;
  }

  function getBounds(): Bounds {
    const element = surface.current!;
    const rect = element.getBoundingClientRect();
    const slide = element.querySelector("[data-photo-visible='true']");
    const detail = slide?.querySelector<HTMLImageElement>(".lightbox-detail");
    const fallback = slide?.querySelector<HTMLImageElement>(".lightbox-placeholder");
    const image = detail?.naturalWidth ? detail : fallback;
    const naturalWidth = image?.naturalWidth || 2048;
    const naturalHeight = image?.naturalHeight || 2048;
    const fit = Math.min(rect.width / naturalWidth, rect.height / naturalHeight);
    return {
      x: rect.x + rect.width / 2,
      y: rect.y + rect.height / 2,
      width: rect.width,
      height: rect.height,
      fitWidth: naturalWidth * fit,
      fitHeight: naturalHeight * fit,
      // Allow reading the chart even when the preview image is still decoding.
      max: detail?.naturalWidth ? Math.max(1.35, Math.min(3.2, 1 / fit)) : 3.2,
    };
  }

  function anchoredZoom(to: number, previous: Point, next: Point, box: Bounds) {
    const current = zoom.current;
    const scale = Math.max(1, Math.min(box.max, to));
    const ratio = scale / current.scale;
    paint({
      scale,
      x: next.x - box.x - (previous.x - box.x - current.x) * ratio,
      y: next.y - box.y - (previous.y - box.y - current.y) * ratio,
    }, box);
  }

  function reset() {
    pointers.current.clear();
    start.current = null;
    layout.current = null;
    pinching.current = false;
    ignoreClick.current = false;
    lastTap.current = null;
    paint(origin);
  }

  useImperativeHandle(ref, () => ({
    open(index, source, sync) {
      if (!dialog.open(source, closeButton.current)) return;
      reset();
      setViewer({ active: index, requested: [index], sync });
    },
  }));

  function select(index: number) {
    const next = (index + photos.length) % photos.length;
    if (next === active) return;
    reset();
    setViewer((current) => current && {
      ...current,
      active: next,
      requested: current.requested.includes(next) ? current.requested : [...current.requested, next],
    });
  }

  const step = (direction: -1 | 1) => select(active + direction);

  function pointerDown(event: PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0 || !viewer) return;
    if (!pointers.current.size) {
      ignoreClick.current = false;
      pointerType.current = event.pointerType;
      pinching.current = false;
      start.current = point(event);
      layout.current = getBounds();
    }
    pointers.current.set(event.pointerId, point(event));
    if (pointers.current.size > 1) {
      pinching.current = true;
      ignoreClick.current = true;
      lastTap.current = null;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function pointerMove(event: PointerEvent<HTMLButtonElement>) {
    const previous = pointers.current.get(event.pointerId);
    const box = layout.current;
    if (!previous || !box) return;
    const next = point(event);
    const other = [...pointers.current].find(([id]) => id !== event.pointerId)?.[1];
    pointers.current.set(event.pointerId, next);
    if (other) {
      const ratio = distance(next, other) / Math.max(1, distance(previous, other));
      anchoredZoom(zoom.current.scale * ratio, midpoint(previous, other), midpoint(next, other), box);
    } else if (zoom.current.scale > 1) {
      if (start.current && distance(next, start.current) > 5) ignoreClick.current = true;
      paint({ ...zoom.current, x: zoom.current.x + next.x - previous.x, y: zoom.current.y + next.y - previous.y }, box);
    }
  }

  function pointerUp(event: PointerEvent<HTMLButtonElement>) {
    if (!pointers.current.delete(event.pointerId)) return;
    if (pinching.current || !start.current) return;
    const dx = event.clientX - start.current.x;
    const dy = event.clientY - start.current.y;
    if (distance(point(event), start.current) > 8) ignoreClick.current = true;
    if (zoom.current.scale === 1 && event.pointerType !== "mouse" && Math.abs(dx) >= 38 && Math.abs(dx) > Math.abs(dy) * 1.35) {
      step(dx < 0 ? 1 : -1);
      ignoreClick.current = true;
    }
  }

  function toggleZoom(event: MouseEvent<HTMLButtonElement>) {
    if (ignoreClick.current && event.detail > 0) return;
    const box = getBounds();
    const center = { x: box.x, y: box.y };
    const position = event.detail === 0 ? center : point(event);
    // A single touch does not conflict with swiping. A second tap toggles zoom.
    if (event.detail > 0 && pointerType.current === "touch") {
      const previous = lastTap.current;
      lastTap.current = { time: event.timeStamp, point: position };
      if (!previous || event.timeStamp - previous.time > 330 || distance(previous.point, position) > 36) return;
      lastTap.current = null;
    }
    if (zoom.current.scale > 1) paint(origin);
    else anchoredZoom(box.max, position, position, box);
  }

  return (
    <dialog ref={dialog.ref} id="product-lightbox" className="ego-dialog lightbox-dialog" aria-label="Полноэкранная галерея"
      onCancel={dialog.onCancel} onClose={(event) => {
        if (event.currentTarget.open) return;
        if (viewer?.sync) onSelect(active);
        reset();
        setLoaded([]);
        setViewer(null);
      }}
      onKeyDown={(event) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const offsets: Record<string, Point> = {
          ArrowLeft: { x: 52, y: 0 }, ArrowRight: { x: -52, y: 0 },
          ArrowUp: { x: 0, y: 52 }, ArrowDown: { x: 0, y: -52 },
        };
        const delta = offsets[event.key];
        if (!delta) return;
        if (event.shiftKey && zoom.current.scale > 1) {
          event.preventDefault();
          paint({ ...zoom.current, x: zoom.current.x + delta.x, y: zoom.current.y + delta.y }, getBounds());
        } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          step(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}>
      <div className="ego-panel lightbox-panel">
        <div className="lightbox-heading">
          <button ref={closeButton} className="icon-button" type="button" aria-label="Закрыть галерею" onClick={() => dialog.close()}>
            <XIcon size={22} weight="light" aria-hidden="true" />
          </button>
        </div>
        <div className="lightbox-stage">
          <button ref={surface} className="lightbox-surface" type="button"
            aria-label={`${photos[active].label}. ${zoomed ? "Уменьшить" : "Увеличить"}`} aria-pressed={zoomed}
            aria-describedby="lightbox-zoom-help" onClick={toggleZoom}
            onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={(event) => {
              pointers.current.delete(event.pointerId);
              ignoreClick.current = true;
            }}>
            <span className="lightbox-scene" ref={scene}>
              {viewer?.requested.map((index) => (
                <span className="lightbox-photo" key={index} data-photo-visible={index === active} aria-hidden="true">
                  {!loaded.includes(index) && <img className="lightbox-placeholder" src={photos[index].thumbnail} alt="" draggable={false} />}
                  <img className="lightbox-detail" data-loaded={loaded.includes(index)} src={photos[index].detail} alt=""
                    draggable={false} decoding="async" onLoad={(event) => {
                      const image = event.currentTarget;
                      void image.decode().then(() => {
                        if (image.isConnected) setLoaded((previous) =>
                          previous.includes(index) ? previous : [...previous, index]);
                      }, () => {});
                    }} />
                </span>
              ))}
            </span>
          </button>
          <GalleryArrows step={step} />
        </div>
        <GalleryThumbnails photos={photos} active={active} select={select} />
        {viewer && active === sizeChartIndex && <SizeChartDescription />}
        <p id="lightbox-zoom-help" className="visually-hidden">Для перемещения увеличенного изображения с клавиатуры используйте Shift и стрелки.</p>
        <p className="visually-hidden" aria-live="polite">{viewer && `${photos[active].label} · ${active + 1} из ${photos.length}`}</p>
      </div>
    </dialog>
  );
}
