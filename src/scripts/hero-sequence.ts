export const HERO_FRAME_COUNT = 120;

export function mountHeroSequence(canvas: HTMLCanvasElement, onUnavailable: () => void) {
  const canvasContext = canvas.getContext('2d', { alpha: false });
  if (!canvasContext || typeof createImageBitmap !== 'function') return;
  const context = canvasContext;

  const controller = new AbortController();
  const { signal } = controller;
  const root = import.meta.env.BASE_URL.replace(/\/$/, '');
  const frames = new Map<number, Promise<Blob | null>>();
  let requested = 1;
  let attempted = 0;
  let drawing = false;
  let ready = false;
  let preloadIndex = 2;

  function load(index: number, priority: 'high' | 'low' = 'high') {
    const existing = frames.get(index);
    if (existing) return existing;

    const number = String(index).padStart(4, '0');
    const frame = fetch(`${root}/hero-frames/frame-${number}.webp`, { signal, priority })
      .then(response => response.ok ? response.blob() : null)
      .catch(() => null);
    frames.set(index, frame);
    return frame;
  }

  async function preload() {
    while (!signal.aborted && preloadIndex <= HERO_FRAME_COUNT) {
      await load(preloadIndex++, 'low');
    }
  }

  function dispose() {
    controller.abort();
    frames.clear();
    canvas.removeAttribute('data-hero-ready');
  }

  async function paint() {
    if (drawing || requested === attempted || signal.aborted) return;
    drawing = true;
    attempted = ready ? requested : 1;

    try {
      const blob = await load(attempted);
      if (signal.aborted) return;
      if (!blob) throw new Error('No se pudo cargar el cuadro del Hero.');

      const bitmap = await createImageBitmap(blob);
      try {
        if (signal.aborted) return;
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      } finally {
        bitmap.close();
      }

      if (!ready) {
        ready = true;
        canvas.setAttribute('data-hero-ready', '');
        for (let worker = 0; worker < 3; worker++) void preload();
      }
    } catch {
      if (!ready && !signal.aborted) {
        dispose();
        onUnavailable();
      }
    } finally {
      drawing = false;
      if (requested !== attempted) void paint();
    }
  }

  void paint();
  return {
    show(index: number) {
      requested = index;
      void paint();
    },
    dispose,
  };
}
