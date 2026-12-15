const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
const settle = (current, target, milliseconds, timeConstant) =>
  current + (target - current) * (1 - Math.exp(-milliseconds / timeConstant));

async function decodeFrame(url, signal, displayWidth) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error("Could not load the scroll frame.");
  const blob = await response.blob();
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(blob, { resizeWidth: displayWidth, resizeQuality: "medium" });
    } catch {
      // Some browsers can decode through an image element but cannot resize a bitmap.
    }
  }
  const source = URL.createObjectURL(blob);
  try {
    const image = new Image();
    image.decoding = "async";
    image.src = source;
    await image.decode();
    return image;
  } finally {
    URL.revokeObjectURL(source);
  }
}

function attachSequence({ stage, canvas, urls, holdScreens, onProgress, onReady }) {
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) return undefined;

  const abort = new AbortController();
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const totalFrames = urls.length;
  const decoded = new Map();
  const pending = new Set();
  const failed = new Set();
  const lastIndex = totalFrames - 1;

  let active = true;
  let seen = true;
  let frameRequest = 0;
  let measuring = true;
  let readingScroll = true;
  let stageTop = 0;
  let scrollDistance = 1;
  let target = 0;
  let progress = 0;
  let direction = 1;
  let previousTime = 0;
  let displayed = -1;
  let ready = false;
  let priority = [];

  function schedule() {
    if (active && !frameRequest) frameRequest = requestAnimationFrame(update);
  }

  function draw(frameIndex) {
    if (displayed === frameIndex) return;
    const frame = decoded.get(frameIndex);
    const naturalWidth = frame.naturalWidth ?? frame.width;
    const naturalHeight = frame.naturalHeight ?? frame.height;
    const scale = Math.max(canvas.width / naturalWidth, canvas.height / naturalHeight);
    const width = naturalWidth * scale;
    const height = naturalHeight * scale;
    context.drawImage(frame, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
    displayed = frameIndex;
    if (!ready) {
      ready = true;
      onReady(true);
    }
  }

  function prioritize(anchor, destination) {
    const next = new Set([anchor, anchor + direction, anchor - direction, destination]);
    for (let offset = 2; offset <= 24; offset++) {
      next.add(anchor + offset * direction);
      if (offset <= 8) next.add(anchor - offset * direction);
    }
    priority = [...next].filter(index => index >= 0 && index <= lastIndex);

    if (decoded.size <= 44) return;
    const disposable = [...decoded.keys()].filter(index => index !== displayed && !next.has(index));
    disposable.sort((a, b) => Math.abs(b - anchor) - Math.abs(a - anchor));
    for (const index of disposable) {
      if (decoded.size <= 44) break;
      decoded.get(index).close?.();
      decoded.delete(index);
    }
  }

  function requestFrames() {
    if (!active || !seen || reducedMotion.matches) return;
    for (const index of priority) {
      if (pending.size >= 4) return;
      if (decoded.has(index) || pending.has(index) || failed.has(index)) continue;
      pending.add(index);
      const displayWidth = canvas.clientWidth < 768 ? 1120 : 1440;
      decodeFrame(urls[index], abort.signal, displayWidth).then(frame => {
        if (active) decoded.set(index, frame);
        else frame.close?.();
      }).catch(() => {
        if (active) failed.add(index);
      }).finally(() => {
        pending.delete(index);
        if (active) {
          schedule();
          requestFrames();
        }
      });
    }
  }

  function update(timestamp) {
    frameRequest = 0;
    if (measuring) {
      measuring = false;
      const stageBounds = stage.getBoundingClientRect();
      const height = canvas.clientHeight;
      const width = canvas.clientWidth;
      const resolution = Math.min(window.devicePixelRatio || 1, 1.25, 1440 / width, 1000 / height);
      stageTop = stageBounds.top + window.scrollY;
      scrollDistance = Math.max(stageBounds.height - (1 + holdScreens) * height, 1);
      const nextWidth = Math.max(1, Math.round(width * resolution));
      const nextHeight = Math.max(1, Math.round(height * resolution));
      if (canvas.width !== nextWidth || canvas.height !== nextHeight) {
        canvas.width = nextWidth;
        canvas.height = nextHeight;
        context.imageSmoothingQuality = "medium";
        displayed = -1;
      }
    }
    if (reducedMotion.matches) {
      target = progress = 0;
      if (ready) {
        ready = false;
        displayed = -1;
        onReady(false);
      }
      onProgress({ frame: 0 });
      return;
    }

    if (readingScroll) {
      readingScroll = false;
      const nextTarget = clamp((window.scrollY - stageTop) / scrollDistance, 0, 1) * lastIndex;
      if (nextTarget !== target) direction = Math.sign(nextTarget - target);
      target = nextTarget;
    }
    if (!seen) {
      previousTime = 0;
      return;
    }

    const elapsed = previousTime ? Math.min(48, timestamp - previousTime) : 16.7;
    const before = progress;
    progress = Math.abs(target - progress) < 0.09 ? target : settle(progress, target, elapsed, 72);
    const index = Math.round(progress);

    prioritize(index, Math.round(target));
    requestFrames();
    if (decoded.has(index)) {
      draw(index);
    } else {
      for (let offset = 1; offset <= 4; offset++) {
        const closest = [index - direction * offset, index + direction * offset]
          .find(candidate => decoded.has(candidate));
        if (closest !== undefined) {
          if (displayed < 0 || Math.sign(closest - displayed) === direction) draw(closest);
          break;
        }
      }
    }
    if (before !== progress) onProgress({ frame: progress });
    const moving = progress !== target;
    previousTime = moving ? timestamp : 0;
    if (moving) schedule();
  }

  function scroll() {
    readingScroll = true;
    if (seen && !reducedMotion.matches) schedule();
  }

  function resize() {
    measuring = readingScroll = true;
    schedule();
  }

  const observer = new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    if (seen) resize();
  }, { rootMargin: "180px 0px" });
  observer.observe(stage);
  window.addEventListener("scroll", scroll, { passive: true });
  window.addEventListener("resize", resize, { passive: true });
  reducedMotion.addEventListener("change", resize);
  schedule();

  return () => {
    active = false;
    abort.abort();
    cancelAnimationFrame(frameRequest);
    observer.disconnect();
    window.removeEventListener("scroll", scroll);
    window.removeEventListener("resize", resize);
    reducedMotion.removeEventListener("change", resize);
    for (const frame of decoded.values()) frame.close?.();
  };
}

export function createScrollSequence({ useEffect, useRef, useState }, { jsx, jsxs }, urls) {
  return function ScrollSequence({ children, poster, scrollHeight, holdScreens = 0, onProgress }) {
    const stage = useRef(null);
    const canvas = useRef(null);
    const progressHandler = useRef(onProgress);
    const [ready, setReady] = useState(false);

    useEffect(() => { progressHandler.current = onProgress; }, [onProgress]);
    useEffect(() => attachSequence({
      stage: stage.current, canvas: canvas.current, urls, holdScreens,
      onProgress: state => progressHandler.current?.(state),
      onReady: setReady,
    }), [holdScreens]);

    return jsx("div", {
      ref: stage,
      className: "event-scroll-sequence relative w-full",
      style: { height: `calc(${scrollHeight} + ${(1 + holdScreens) * 100}vh)` },
      children: jsxs("div", {
        className: "event-scroll-stage sticky top-0 h-screen w-full overflow-hidden",
        children: [
          jsxs("div", {
            className: "absolute inset-0 z-0 overflow-hidden",
            children: [
              jsx("img", { src: poster, alt: "", className: "absolute inset-0 h-full w-full object-cover" }),
              jsx("canvas", {
                ref: canvas, "aria-hidden": true,
                className: `absolute inset-0 h-full w-full transition-opacity duration-300 ${ready ? "opacity-100" : "opacity-0"}`,
              }),
            ],
          }),
          jsx("div", { className: "relative z-10 h-full w-full", children }),
        ],
      }),
    });
  };
}

export function attachWorldParallax(root) {
  const mobile = window.matchMedia("(max-width: 600px)").matches;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const page = document.documentElement;
  const body = document.body;
  const originalOverflow = [page.style.overflowX, body.style.overflowX];
  if (mobile) page.style.overflowX = body.style.overflowX = "clip";

  const sections = [...root.querySelectorAll(".world-section")].map(element => ({
    element, layers: [], top: 0, bottom: 0,
  }));
  for (const element of root.querySelectorAll(".world-layer")) {
    const index = Number(element.dataset.section.slice(1)) - 1;
    const speed = Number(element.dataset.speed);
    if (speed && sections[index]) sections[index].layers.push({ element, speed, offset: NaN });
  }

  let request = 0;
  let measuring = true;
  let viewport = window.innerHeight;
  let offset = window.scrollY;
  let previousTime = 0;

  function schedule() {
    if (!request) request = requestAnimationFrame(draw);
  }

  function resize() {
    measuring = true;
    schedule();
  }

  function draw(timestamp) {
    request = 0;
    const target = window.scrollY;
    if (measuring) {
      measuring = false;
      viewport = window.innerHeight;
      for (const section of sections) {
        const bounds = section.element.getBoundingClientRect();
        section.top = target + bounds.top;
        section.bottom = section.top + bounds.height;
      }
    }
    if (reducedMotion.matches) {
      for (const section of sections) {
        for (const layer of section.layers) {
          layer.element.style.transform = "";
          layer.offset = NaN;
        }
      }
      return;
    }
    const elapsed = previousTime ? Math.min(48, timestamp - previousTime) : 16.7;
    offset = Math.abs(target - offset) < 0.32 ? target : settle(offset, target, elapsed, 88);
    for (const section of sections) {
      if (section.bottom < target - viewport || section.top > target + 2 * viewport) continue;
      const distance = (section.top + section.bottom - viewport) / 2 - offset;
      for (const layer of section.layers) {
        const movement = Math.round(distance * layer.speed * 1.35 * 2) / 2;
        if (movement === layer.offset) continue;
        layer.offset = movement;
        layer.element.style.transform = `translate3d(0,${movement}px,0)`;
      }
    }
    previousTime = offset !== target ? timestamp : 0;
    if (previousTime) schedule();
  }

  function scroll() {
    if (!reducedMotion.matches) schedule();
  }

  window.addEventListener("scroll", scroll, { passive: true });
  window.addEventListener("resize", resize, { passive: true });
  reducedMotion.addEventListener("change", schedule);
  const observer = new ResizeObserver(resize);
  observer.observe(root);
  schedule();

  return () => {
    [page.style.overflowX, body.style.overflowX] = originalOverflow;
    cancelAnimationFrame(request);
    observer.disconnect();
    window.removeEventListener("scroll", scroll);
    window.removeEventListener("resize", resize);
    reducedMotion.removeEventListener("change", schedule);
  };
}
