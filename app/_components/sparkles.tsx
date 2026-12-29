"use client";

import { useEffect, useRef } from "react";

const PARTICLES_PER_PIXEL = 1200 / (400 * 400);
const MIN_RADIUS = 0.4;
const MAX_RADIUS = 1;
/** Pixels per second. */
const MAX_SPEED = 14;
const MIN_OPACITY = 0.1;

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  phase: number;
  twinkle: number;
};

const between = (min: number, max: number) => min + Math.random() * (max - min);

function createParticles(width: number, height: number): Particle[] {
  const count = Math.round(width * height * PARTICLES_PER_PIXEL);
  return Array.from({ length: count }, () => ({
    x: between(0, width),
    y: between(0, height),
    vx: between(-MAX_SPEED, MAX_SPEED),
    vy: between(-MAX_SPEED, MAX_SPEED),
    radius: between(MIN_RADIUS, MAX_RADIUS),
    phase: between(0, Math.PI * 2),
    twinkle: between(0.6, 3),
  }));
}

/** Drifting, twinkling dots drawn on a canvas that fills its parent. */
export function Sparkles({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let particles: Particle[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let lastTime = 0;
    let onScreen = true;

    const draw = (time: number) => {
      context.clearRect(0, 0, width, height);
      context.fillStyle = "#fff";
      for (const { x, y, radius, phase, twinkle } of particles) {
        const wave = (Math.sin(phase + (time / 1000) * twinkle) + 1) / 2;
        context.globalAlpha = MIN_OPACITY + wave * (1 - MIN_OPACITY);
        context.beginPath();
        context.arc(x, y, radius, 0, Math.PI * 2);
        context.fill();
      }
    };

    const tick = (time: number) => {
      // Cap the step so particles do not jump after the tab was in the background.
      const seconds = Math.min((time - lastTime) / 1000, 0.05);
      lastTime = time;
      for (const particle of particles) {
        particle.x = (particle.x + particle.vx * seconds + width) % width;
        particle.y = (particle.y + particle.vy * seconds + height) % height;
      }
      draw(time);
      frame = requestAnimationFrame(tick);
    };

    const restart = () => {
      cancelAnimationFrame(frame);
      if (!onScreen || width === 0 || height === 0) return;
      if (reducedMotion.matches) {
        draw(0);
        return;
      }
      lastTime = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const resizeObserver = new ResizeObserver(() => {
      const ratio = window.devicePixelRatio || 1;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      particles = createParticles(width, height);
      restart();
    });

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      restart();
    });

    resizeObserver.observe(canvas);
    intersectionObserver.observe(canvas);
    reducedMotion.addEventListener("change", restart);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      reducedMotion.removeEventListener("change", restart);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none h-full w-full ${className}`}
    />
  );
}
