interface FrameSource { folder: string; count: number }
interface SequenceOptions {
  desktop: FrameSource;
  mobile: FrameSource;
  readyAttribute: string;
  predecode?: { keyStep: number; radius: number };
  canvas?: { dpr: number; maxWidth: number };
}

function createSource({ folder, count }: FrameSource) {
  return {
    folder,
    count,
    controller: new AbortController(),
    frames: new Map<number, Blob>(),
    decoded: new Map<number, DecodedFrame>(),
    decoding: new Set<number>(),
  };
}

type Source = ReturnType<typeof createSource>;
interface DrawableFrame {
  image: HTMLImageElement | ImageBitmap;
  width: number;
  height: number;
  close?: () => void;
}
interface DecodedFrame extends DrawableFrame { source: Source; index: number }

const KEY_STEP = 4;
const PRELOAD_WORKERS = 6;
const DECODED_LIMIT = 3;

async function decodeFrame(blob: Blob, preferBitmap: boolean): Promise<DrawableFrame> {
  if (preferBitmap && typeof createImageBitmap === 'function') {
    const bitmap = await createImageBitmap(blob).catch(() => undefined);
    if (bitmap) return { image: bitmap, width: bitmap.width, height: bitmap.height, close: () => bitmap.close() };
  }

  const url = URL.createObjectURL(blob);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    if (!image.complete || !image.naturalWidth || !image.naturalHeight) throw new Error('Cuadro sin imagen válida.');
    return { image, width: image.naturalWidth, height: image.naturalHeight };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function mountFrameSequence(
  canvas: HTMLCanvasElement,
  desktop: MediaQueryList,
  options: SequenceOptions,
  onUnavailable: () => void,
) {
  const canvasContext = canvas.getContext('2d', { alpha: false });
  if (!canvasContext) return;
  const context = canvasContext;

  const root = import.meta.env.BASE_URL.replace(/\/$/, '');
  const selectSource = () => createSource(desktop.matches ? options.desktop : options.mobile);
  let source = selectSource();
  let progress = 0;
  let decodingOnDemand = false;
  let filling = false;
  let current: DecodedFrame | undefined;
  let lastDrawnFrame: DecodedFrame | undefined;
  let pendingPaint = 0;
  let width = 0;
  let height = 0;
  let backingWidth = canvas.width;
  let backingHeight = canvas.height;
  let cover: { sourceWidth: number; sourceHeight: number; rect: [number, number, number, number] } | undefined;

  const keyStep = options.predecode?.keyStep ?? KEY_STEP;
  const frameAtProgress = () => 1 + Math.round(progress * (source.count - 1));
  const isKeyFrame = (active: Source, index: number) => (index - 1) % keyStep === 0 || index === active.count;

  function nearestFrame(frames: ReadonlyMap<number, unknown>, target: number) {
    if (frames.has(target)) return target;
    let nearest = current?.source === source ? current.index : undefined;
    for (const index of frames.keys()) {
      if (nearest === undefined || Math.abs(target - index) < Math.abs(target - nearest)) nearest = index;
    }
    return nearest;
  }

  function draw(frame: DecodedFrame | undefined) {
    if (!frame || !width || !height) return;
    if (frame === lastDrawnFrame && backingWidth === width && backingHeight === height) return;

    if (backingWidth !== width) canvas.width = backingWidth = width;
    if (backingHeight !== height) canvas.height = backingHeight = height;

    if (!cover || cover.sourceWidth !== frame.width || cover.sourceHeight !== frame.height) {
      const scale = Math.max(width / frame.width, height / frame.height);
      const drawnWidth = frame.width * scale;
      const drawnHeight = frame.height * scale;
      cover = {
        sourceWidth: frame.width,
        sourceHeight: frame.height,
        rect: [(width - drawnWidth) / 2, (height - drawnHeight) / 2, drawnWidth, drawnHeight],
      };
    }
    context.drawImage(frame.image, ...cover.rect);
    lastDrawnFrame = frame;
    if (!canvas.hasAttribute(options.readyAttribute)) canvas.setAttribute(options.readyAttribute, '');
  }

  const resize = new ResizeObserver(([{ contentRect }]) => {
    const ratio = Math.min(
      options.canvas?.dpr ?? Math.min(window.devicePixelRatio, 2),
      (options.canvas?.maxWidth ?? Infinity) / contentRect.width,
    );
    const nextWidth = Math.round(contentRect.width * ratio);
    const nextHeight = Math.round(contentRect.height * ratio);
    if (nextWidth === width && nextHeight === height) return;
    width = nextWidth;
    height = nextHeight;
    cover = undefined;
    draw(current);
  });

  function releaseSource(keep?: DecodedFrame) {
    source.controller.abort();
    source.frames.clear();
    for (const frame of source.decoded.values()) {
      if (frame !== keep) frame.close?.();
    }
    source.decoded.clear();
  }

  function changeSource() {
    releaseSource(current);
    source = selectSource();
    void preload(source);
  }

  function dispose() {
    if (current && current.source !== source) current.close?.();
    releaseSource();
    desktop.removeEventListener('change', changeSource);
    resize.disconnect();
    cancelAnimationFrame(pendingPaint);
    current = undefined;
    lastDrawnFrame = undefined;
    canvas.removeAttribute(options.readyAttribute);
  }

  function unavailable() {
    dispose();
    onUnavailable();
  }

  function improvesOnCurrent(active: Source, index: number) {
    const target = frameAtProgress();
    if (index === target || !current) return true;
    const delta = Math.abs(target - index);
    if (current.source === active) return delta < Math.abs(target - current.index);
    const previousProgress = (current.index - 1) / (current.source.count - 1);
    return delta / (active.count - 1) <= Math.abs(progress - previousProgress);
  }

  function present(frame: DecodedFrame) {
    if (current && current.source !== frame.source) current.close?.();
    current = frame;
    draw(frame);
  }

  function presentDecoded() {
    const index = nearestFrame(source.decoded, frameAtProgress());
    if (index === undefined || !improvesOnCurrent(source, index)) return;
    const frame = source.decoded.get(index);
    if (frame && frame !== current) present(frame);
  }

  function trimDecoded(radius: number) {
    // Los fotogramas intermedios lejanos quedan comprimidos para limitar la memoria de la secuencia.
    const target = frameAtProgress();
    for (const [index, frame] of source.decoded) {
      if (frame === current || isKeyFrame(source, index) || Math.abs(target - index) <= radius) continue;
      frame.close?.();
      source.decoded.delete(index);
    }
  }

  function schedulePaint(radius: number) {
    if (pendingPaint) return;
    pendingPaint = requestAnimationFrame(() => {
      pendingPaint = 0;
      presentDecoded();
      trimDecoded(radius);
    });
  }

  async function cacheFrame(active: Source, index: number) {
    const blob = active.frames.get(index);
    if (!blob || active.decoding.has(index)) return false;
    active.decoding.add(index);
    try {
      const decoded = await decodeFrame(blob, !!options.predecode);
      if (active.controller.signal.aborted) {
        decoded.close?.();
        return false;
      }
      active.decoded.set(index, { ...decoded, source: active, index });
      if (options.predecode) schedulePaint(options.predecode.radius);
      return true;
    } catch {
      active.frames.delete(index);
      return false;
    } finally {
      active.decoding.delete(index);
    }
  }

  async function predecodeNearby(radius: number) {
    if (filling || source.controller.signal.aborted) return;
    filling = true;
    try {
      while (!source.controller.signal.aborted) {
        const active = source;
        const target = frameAtProgress();
        const needsDecode = (index: number) =>
          active.frames.has(index) && !active.decoded.has(index) && !active.decoding.has(index);
        let next: number | undefined;
        for (let offset = 0; offset <= radius && next === undefined; offset++) {
          const ahead = target + offset;
          const behind = target - offset;
          if (needsDecode(ahead)) next = ahead;
          else if (offset > 0 && needsDecode(behind)) next = behind;
        }
        if (next === undefined) break;
        await cacheFrame(active, next);
      }
    } finally {
      filling = false;
    }
  }

  async function paintOnDemand() {
    const active = source;
    const { signal } = active.controller;
    if (decodingOnDemand || signal.aborted) return;

    const index = nearestFrame(active.frames, frameAtProgress());
    if (index === undefined || (current?.source === active && current.index === index) || !improvesOnCurrent(active, index)) return;
    const cached = active.decoded.get(index);
    if (cached) {
      present(cached);
      return;
    }

    decodingOnDemand = true;
    try {
      await cacheFrame(active, index);
      if (signal.aborted) return;
      const frame = active.decoded.get(index);
      if (!frame) {
        if (index === 1 && !current) unavailable();
        return;
      }
      if (active.decoded.size > DECODED_LIMIT) {
        const oldest = [...active.decoded.keys()].find(key => key !== 1 && key !== index);
        if (oldest !== undefined) active.decoded.delete(oldest);
      }
      if (improvesOnCurrent(active, index)) present(frame);
    } finally {
      decodingOnDemand = false;
      void paintOnDemand();
    }
  }

  async function load(active: Source, index: number, priority: 'high' | 'auto' | 'low') {
    const { signal } = active.controller;
    const number = String(index).padStart(4, '0');
    try {
      const response = await fetch(`${root}/${active.folder}/frame-${number}.webp`, { signal, priority });
      if (!response.ok) return false;
      const blob = await response.blob();
      if (signal.aborted || !blob.size) return false;
      active.frames.set(index, blob);
      if (options.predecode) {
        if (priority !== 'low') return cacheFrame(active, index);
        void predecodeNearby(options.predecode.radius);
      } else {
        void paintOnDemand();
      }
      return true;
    } catch {
      return false;
    }
  }

  async function loadBatch(active: Source, indices: number[], priority: 'auto' | 'low') {
    let next = 0;
    const worker = async () => {
      while (!active.controller.signal.aborted && next < indices.length) {
        await load(active, indices[next++], priority);
      }
    };
    await Promise.all(Array.from({ length: Math.min(PRELOAD_WORKERS, indices.length) }, worker));
  }

  async function preload(active: Source) {
    const first = await load(active, 1, 'high');
    if (active.controller.signal.aborted) return;
    if (!first && !current) {
      unavailable();
      return;
    }

    const keys = new Set<number>([frameAtProgress()]);
    const inbetweens = [];
    for (let index = 2; index <= active.count; index++) {
      if (isKeyFrame(active, index)) keys.add(index);
      else if (!keys.has(index)) inbetweens.push(index);
    }
    keys.delete(1);
    await loadBatch(active, [...keys], 'auto');
    if (options.predecode) {
      const target = frameAtProgress();
      inbetweens.sort((a, b) => Math.abs(target - a) - Math.abs(target - b));
    }
    await loadBatch(active, inbetweens, 'low');
  }

  desktop.addEventListener('change', changeSource);
  resize.observe(canvas);
  void preload(source);
  return {
    show(position: number) {
      const previous = frameAtProgress();
      progress = position;
      if (frameAtProgress() === previous) return;
      if (options.predecode) {
        schedulePaint(options.predecode.radius);
        void predecodeNearby(options.predecode.radius);
      } else {
        void paintOnDemand();
      }
    },
    dispose,
  };
}
