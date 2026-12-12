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
    frames: new Map<number, Promise<Blob | null>>(),
    preloadIndex: 1,
  };
}

export function mountFrameSequence(
  canvas: HTMLCanvasElement,
  desktop: MediaQueryList,
  options: SequenceOptions,
  onUnavailable: () => void,
) {
  const canvasContext = canvas.getContext('2d', { alpha: false });
  if (!canvasContext || typeof createImageBitmap !== 'function') return;
  const context = canvasContext;

  const root = import.meta.env.BASE_URL.replace(/\/$/, '');
  let source = createSource(desktop.matches ? options.desktop : options.mobile);
  let progress = 0;
  let attempted = 0;
  let drawing = false;
  let current: ImageBitmap | null = null;

  function frameAtProgress() {
    return 1 + Math.round(progress * (source.count - 1));
  }

  function load(active: typeof source, index: number, priority: 'high' | 'low' = 'high') {
    const existing = active.frames.get(index);
    if (existing) return existing;

    const number = String(index).padStart(4, '0');
    const frame = fetch(`${root}/${active.folder}/frame-${number}.webp`, { signal: active.controller.signal, priority })
      .then(response => response.ok ? response.blob() : null)
      .catch(() => null);
    active.frames.set(index, frame);
    return frame;
  }

  async function preload(active: typeof source) {
    while (!active.controller.signal.aborted && active.preloadIndex <= active.count) {
      await load(active, active.preloadIndex++, 'low');
    }
  }

  function redraw() {
    if (!current) return;
    const dpr = Math.min(window.devicePixelRatio, 2);
    const width = Math.round(canvas.clientWidth * dpr);
    const height = Math.round(canvas.clientHeight * dpr);
    if (!width || !height) return;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;

    const scale = Math.max(width / current.width, height / current.height);
    const drawnWidth = current.width * scale;
    const drawnHeight = current.height * scale;
    context.drawImage(current, (width - drawnWidth) / 2, (height - drawnHeight) / 2, drawnWidth, drawnHeight);
  }

  const resize = new ResizeObserver(redraw);

  function releaseSource() {
    source.controller.abort();
    source.frames.clear();
  }

  function changeSource() {
    releaseSource();
    source = createSource(desktop.matches ? options.desktop : options.mobile);
    attempted = 0;
    void paint();
  }

  function dispose() {
    releaseSource();
    desktop.removeEventListener('change', changeSource);
    resize.disconnect();
    current?.close();
    current = null;
    canvas.removeAttribute(options.readyAttribute);
  }

  async function paint() {
    const active = source;
    const { signal } = active.controller;
    if (drawing || frameAtProgress() === attempted || signal.aborted) return;
    drawing = true;
    attempted = current ? frameAtProgress() : 1;

    try {
      const blob = await load(active, attempted);
      if (signal.aborted) return;
      if (!blob) throw new Error('No se pudo cargar el cuadro de la secuencia.');

      const bitmap = await createImageBitmap(blob);
      if (signal.aborted) {
        bitmap.close();
        return;
      }
      current?.close();
      current = bitmap;
      redraw();
      canvas.setAttribute(options.readyAttribute, '');

      if (active.preloadIndex === 1) {
        for (let worker = 0; worker < 3; worker++) void preload(active);
      }
    } catch {
      if (!current && !signal.aborted) {
        dispose();
        onUnavailable();
      }
    } finally {
      drawing = false;
      if (frameAtProgress() !== attempted) void paint();
    }
  }

  desktop.addEventListener('change', changeSource);
  resize.observe(canvas);
  void paint();
  return {
    show(position: number) {
      progress = position;
      void paint();
    },
    dispose,
  };
}
