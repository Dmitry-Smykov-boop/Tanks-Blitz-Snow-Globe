import globeUrl from "./assets/globe.webp";
const { sin, cos, PI, random } = Math;
export function start(
  canvas: HTMLCanvasElement,
  onTap: (x: number, y: number) => void,
) {
  const c = canvas.getContext("2d")!,
    globe = new Image();
  globe.src = globeUrl;
  let w = 0,
    h = 0,
    d = 1,
    s = 1,
    top = 0,
    frame = 0,
    angle = 0,
    velocity = 0,
    clock = 0,
    last = performance.now(),
    hit = -5,
    broken = false,
    drag = false,
    moved = false,
    px = 0,
    py = 0;
  const impacts: { x: number; y: number }[] = [];
  const flakes = Array.from({ length: 330 }, () => ({
    x: random(),
    y: random(),
    v: random(),
    a: random() * PI * 2,
  }));
  function resize() {
    w = innerWidth;
    h = innerHeight;
    d = Math.min(devicePixelRatio, 2);
    canvas.width = w * d;
    canvas.height = h * d;
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    const low = h * 0.738,
      high = Math.min(100, h * 0.107);
    s = Math.min((low - high) / 490, w / 458);
    top = low - 494 * s - Math.max(0, low - high - 490 * s) * 0.38;
  }
  resize();
  window.addEventListener("resize", resize);
  canvas.onpointerdown = (e) => {
    if (broken) return;
    canvas.setPointerCapture(e.pointerId);
    drag = true;
    moved = false;
    px = e.clientX;
    py = e.clientY;
    velocity = 0;
  };
  canvas.onpointermove = (e) => {
    if (!drag) return;
    const delta = e.clientX - px;
    if (!moved && Math.hypot(delta, e.clientY - py) < 5) return;
    moved = true;
    angle += delta / s;
    velocity = (delta / s) * 28;
    px = e.clientX;
  };
  canvas.onpointerup = (e) => {
    const x = (e.clientX - w / 2) / s + 200,
      y = (e.clientY - top) / s;
    if (drag && !moved && Math.hypot(x - 200, y - 200) < 196 && y < 340)
      onTap(x, y);
    drag = false;
  };
  canvas.onlostpointercapture = () => (drag = false);
  function circle(
    x: number,
    y: number,
    r: number,
    color: string | CanvasGradient,
  ) {
    c.beginPath();
    c.arc(x, y, r, 0, PI * 2);
    c.fillStyle = color;
    c.fill();
  }
  function light(x: number, y: number, r: number, color: string) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "transparent");
    circle(x, y, r, g);
  }
  function clip() {
    c.beginPath();
    c.arc(200, 200, 193, 0, 2 * PI);
    c.clip();
    c.beginPath();
    c.ellipse(200, 185, 240, 157, 0, 0, PI * 2);
    c.clip();
  }
  function cracks(x: number, y: number, i: number) {
    c.save();
    c.translate(x, y);
    c.rotate(i * 1.76);
    c.strokeStyle = "#efffffed";
    c.shadowColor = "#70d6ff";
    c.shadowBlur = 5 * s;
    c.lineWidth = 1.25;
    c.beginPath();
    for (let j = 0; j < 7; j++) {
      c.rotate(0.898);
      c.moveTo(0, 0);
      const R = 45 + 40 * sin(j * 14 + i) ** 2;
      c.lineTo(13, 4);
      c.lineTo(28, -5);
      c.lineTo(R * 0.65, 2);
      c.lineTo(R, -7);
      if (j % 2 === 0) {
        c.moveTo(28, -5);
        c.lineTo(32, -17);
        c.lineTo(52, -25);
      }
      c.moveTo(13, 4);
      c.lineTo(5, 13);
    }
    c.stroke();
    c.restore();
  }
  const buffer = document.createElement("canvas");
  buffer.width = 800;
  buffer.height = 1000;
  const texture = buffer.getContext("2d")!,
    output = texture.createImageData(800, 1000),
    pixels = new Uint32Array(output.data.buffer);
  let source: Uint32Array | undefined,
    rendered = -1000;
  function drawGlobe() {
    c.drawImage(globe, 0, 0, 400, 500);
    c.save();
    clip();
    const phase = (angle * PI) / 340;
    if (Math.abs(angle % 680) > 0.05) {
      if (!source) {
        texture.drawImage(globe, 0, 0, 800, 1000);
        source = new Uint32Array(
          texture.getImageData(0, 0, 800, 1000).data.buffer,
        );
      }
      if (Math.abs(rendered - angle) > 0.02) {
        // Project the front and reverse sides onto a rotating sphere.
        const ca = cos(phase),
          sa = sin(phase);
        for (let y = 16; y < 674; y++) {
          const radius = Math.sqrt(384 ** 2 - (y - 400) ** 2),
            edge = Math.floor(radius);
          for (let x = -edge; x <= edge; x++) {
            const u = Math.round(
              x * ca - Math.sqrt(radius * radius - x * x) * sa,
            );
            const index = y * 800 + 400;
            pixels[index + x] = source[index + u];
          }
        }
        texture.putImageData(output, 0, 0);
        rendered = angle;
      }
      c.drawImage(buffer, 0, 0, 400, 500);
    }
    c.globalCompositeOperation = "screen";
    if (Math.abs(sin(phase)) < 0.02) {
      if (cos(phase) < 0) {
        c.translate(400, 0);
        c.scale(-1, 1);
      }
      light(130, 66, 20 + 5 * sin(clock * 3), "#ffb437cc");
      light(276, 231, 47 + 7 * cos(clock * 2), "#ff821561");
      for (let j = 0; j < 14; j++)
        light(
          130 + sin(j * 9) * j * 4,
          102 + j * 12,
          5 + 4 * cos(clock * 3 + j),
          "#ffe682",
        );
    }
    for (const f of flakes.slice(0, 170)) {
      const x = (f.x * 400 + sin(clock + f.a) * 8 + (angle % 400) + 420) % 400,
        y = (f.y * 360 + clock * (15 + 24 * f.v)) % 360;
      circle(x, y, 0.5 + f.v ** 4 * 2.1, "#ffffffcf");
    }
    c.restore();
    c.save();
    clip();
    impacts.forEach((p, i) => cracks(p.x, p.y, i));
    c.restore();
  }
  function draw(ms: number) {
    const dt = Math.min(0.045, (ms - last) / 1000);
    last = ms;
    clock += dt;
    const t = clock - hit;
    if (!drag) {
      angle += velocity * dt;
      velocity *= Math.exp(-4 * dt);
      if (Math.abs(velocity) < 120) {
        const target = Math.round(angle / 340) * 340;
        angle += (target - angle) * (1 - Math.exp(-5 * dt));
        if (Math.abs(angle - target) < 0.03) {
          angle = target;
          velocity = 0;
        }
      }
    }
    c.setTransform(d, 0, 0, d, 0, 0);
    c.clearRect(0, 0, w, h);
    for (const f of flakes) {
      const x = f.x * w + sin(clock * 0.6 + f.a) * 21,
        y = (f.y * h + clock * (7 + f.v * 32)) % h;
      circle(
        x,
        y,
        0.5 + f.v ** 6 * 2.2,
        `rgba(228,246,255,${0.2 + 0.6 * f.x})`,
      );
    }
    c.translate(w / 2 - 200 * s, top);
    c.scale(s, s);
    if (!broken) {
      c.save();
      c.translate(200, 466);
      c.scale(1, 0.16);
      light(0, 0, 255, "#010513");
      light(0, 0, 230, "#010515");
      c.restore();
      c.translate(
        9 * sin(t * 90) * Math.exp(-t * 11),
        4 * cos(t * 64) * Math.exp(-t * 11),
      );
      if (globe.naturalWidth) drawGlobe();
    }
    if (t < 1.7 && impacts.length) {
      const p = impacts[impacts.length - 1];
      c.save();
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = Math.max(0, 1 - t * 4);
      light(p.x, p.y, broken ? 430 : 90, "#ffffff");
      c.restore();
      for (const f of flakes.slice(0, broken ? 135 : 24)) {
        const dist = (broken ? 120 : 0) + t * (110 + 470 * f.v),
          x = (broken ? 200 : p.x) + dist * cos(f.a),
          y = (broken ? 200 : p.y) + dist * sin(f.a) + t * t * 450;
        c.save();
        c.globalAlpha = Math.max(0, 1 - t / (broken ? 1.55 : 0.45));
        c.translate(x, y);
        c.rotate(f.a + t * 8);
        const a = (broken ? 24 : 6) * f.y;
        c.beginPath();
        c.moveTo(-a, -a);
        c.lineTo(a, 0.4 * a);
        c.lineTo(0, 1.5 * a);
        c.closePath();
        c.fillStyle = "#b7e7ff80";
        c.fill();
        c.strokeStyle = "white";
        c.stroke();
        c.restore();
      }
    }
    frame = requestAnimationFrame(draw);
  }
  frame = requestAnimationFrame(draw);
  return {
    turn(dir: number) {
      velocity = dir * 1020;
    },
    strike(x?: number, y?: number) {
      const i = impacts.length;
      hit = clock;
      impacts.push({
        x: x ?? [100, 273, 155, 304, 200][i],
        y: y ?? [157, 215, 278, 115, 186][i],
      });
      broken = i === 4;
    },
    reset() {
      impacts.length = 0;
      angle = velocity = 0;
      broken = false;
      hit = -5;
    },
    stop() {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      canvas.onpointerdown =
        canvas.onpointermove =
        canvas.onpointerup =
        canvas.onlostpointercapture =
          null;
    },
  };
}
