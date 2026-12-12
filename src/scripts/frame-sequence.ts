interface FrameSource { folder: string; count: number }
interface SequenceOptions {
  desktop: FrameSource;
  mobile: FrameSource;
  readyAttribute: string;
}

function createSource({ folder, count }: FrameSource) {
  return {
    folder,
    count,
    controller: new AbortController(),
    frames: new Map<number, Blob>(),
    decoded: new Map<number, DecodedFrame>(),
  };
}

type Source = ReturnType<typeof createSource>;
interface DecodedFrame { source: Source; index: number; image: HTMLImageElement }

const KEY_STEP = 4;
const PRELOAD_WORKERS = 6;
const DECODED_LIMIT = 3;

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
  let decoding = false;
  let current: DecodedFrame | undefined;
  let lastDrawnFrame: DecodedFrame | undefined;

  const frameAtProgress = () => 1 + Math.round(progress * (source.count - 1));

  function nearestFrame(target: number) {
    if (source.frames.has(target)) return target;
    let nearest = current?.source === source ? current.index : undefined;
    for (const index of source.frames.keys()) {
      if (nearest === undefined || Math.abs(target - index) < Math.abs(target - nearest)) nearest = index;
    }
    return nearest;
  }

  function draw(frame: DecodedFrame | undefined) {
    if (!frame || !frame.image.complete || frame.image.naturalWidth === 0 || frame.image.naturalHeight === 0) return;
    const ratio = Math.min(window.devicePixelRatio, 2);
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    if (!width || !height) return;
    if (frame === lastDrawnFrame && canvas.width === width && canvas.height === height) return;

    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;

    const scale = Math.max(width / frame.image.naturalWidth, height / frame.image.naturalHeight);
    const drawnWidth = frame.image.naturalWidth * scale;
    const drawnHeight = frame.image.naturalHeight * scale;
    context.drawImage(frame.image, (width - drawnWidth) / 2, (height - drawnHeight) / 2, drawnWidth, drawnHeight);
    lastDrawnFrame = frame;
    if (!canvas.hasAttribute(options.readyAttribute)) canvas.setAttribute(options.readyAttribute, '');
  }

  const resize = new ResizeObserver(() => draw(current));

  function releaseSource() {
    source.controller.abort();
    source.frames.clear();
    source.decoded.clear();
  }

  function changeSource() {
    releaseSource();
    source = selectSource();
    void preload(source);
  }

  function dispose() {
    releaseSource();
    desktop.removeEventListener('change', changeSource);
    resize.disconnect();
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

  async function paint() {
    const active = source;
    const { signal } = active.controller;
    if (decoding || signal.aborted) return;

    const index = nearestFrame(frameAtProgress());
    if (index === undefined || (current?.source === active && current.index === index) || !improvesOnCurrent(active, index)) return;
    const cached = active.decoded.get(index);
    if (cached) {
      current = cached;
      draw(cached);
      return;
    }

    const blob = active.frames.get(index);
    if (!blob) return;
    decoding = true;
    const url = URL.createObjectURL(blob);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      if (signal.aborted) return;
      if (!image.complete || !image.naturalWidth || !image.naturalHeight) throw new Error('Cuadro sin imagen válida.');

      const frame = { source: active, index, image };
      active.decoded.set(index, frame);
      if (active.decoded.size > DECODED_LIMIT) {
        const oldest = [...active.decoded.keys()].find(key => key !== 1 && key !== index);
        if (oldest !== undefined) active.decoded.delete(oldest);
      }
      if (improvesOnCurrent(active, index)) {
        current = frame;
        draw(frame);
      }
    } catch {
      active.frames.delete(index);
      if (index === 1 && !current && !signal.aborted) unavailable();
    } finally {
      URL.revokeObjectURL(url);
      decoding = false;
      void paint();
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
      void paint();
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
      if ((index - 1) % KEY_STEP === 0 || index === active.count) keys.add(index);
      else if (!keys.has(index)) inbetweens.push(index);
    }
    keys.delete(1);
    await loadBatch(active, [...keys], 'auto');
    await loadBatch(active, inbetweens, 'low');
  }

  desktop.addEventListener('change', changeSource);
  resize.observe(canvas);
  void preload(source);
  return {
    show(position: number) {
      const previous = frameAtProgress();
      progress = position;
      if (frameAtProgress() !== previous) void paint();
    },
    dispose,
  };
}
