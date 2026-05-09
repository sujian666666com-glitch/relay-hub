"use client";

import { useEffect, useRef } from "react";

interface CartoonCanvasProps {
  className?: string;
}

type Point = {
  x: number;
  y: number;
};

export function CartoonCanvas({ className = "" }: CartoonCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    let frame = 0;
    let animationFrame = 0;

    const text = (value: string, x: number, y: number, size: number, color = "#1e2b3a") => {
      context.fillStyle = color;
      context.font = `900 ${size}px Avenir Next, Segoe UI, sans-serif`;
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(value, x, y);
    };

    const circle = (x: number, y: number, radius: number, fill: string, stroke: string) => {
      context.save();
      context.shadowColor = "rgba(39, 58, 84, 0.14)";
      context.shadowBlur = 14;
      context.shadowOffsetY = 8;
      context.fillStyle = fill;
      context.strokeStyle = stroke;
      context.lineWidth = 2.5;
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
      context.stroke();
      context.restore();
    };

    const connector = (from: Point, to: Point, color: string, offset: number) => {
      context.save();
      context.strokeStyle = color;
      context.lineWidth = 2.4;
      context.lineCap = "round";
      context.setLineDash([6, 10]);
      context.lineDashOffset = -offset;
      context.beginPath();
      context.moveTo(from.x, from.y);
      context.quadraticCurveTo((from.x + to.x) / 2, (from.y + to.y) / 2 - 16, to.x, to.y);
      context.stroke();
      context.restore();
    };

    const drawHub = (x: number, y: number, pulse: number) => {
      circle(x, y, 42 + Math.sin(pulse / 22) * 1.5, "rgba(79, 124, 255, 0.13)", "rgba(79, 124, 255, 0.18)");
      circle(x, y, 31, "#ffffff", "rgba(79, 124, 255, 0.72)");
      context.fillStyle = "#4f7cff";
      context.beginPath();
      context.roundRect(x - 20, y - 14, 40, 27, 9);
      context.fill();
      text("RH", x, y - 1, 15, "#ffffff");
      text("Relay", x, y + 27, 10, "#526174");
    };

    const drawClaude = (x: number, y: number, bob: number) => {
      context.save();
      context.translate(x, y + bob);
      circle(0, 0, 38, "#fff7eb", "rgba(215, 131, 24, 0.45)");

      context.strokeStyle = "#c56c12";
      context.lineWidth = 3.2;
      context.lineCap = "round";
      context.beginPath();
      context.moveTo(-18, -2);
      context.quadraticCurveTo(-42, -20, -52, -4);
      context.moveTo(18, -2);
      context.quadraticCurveTo(42, -20, 52, -4);
      context.stroke();

      context.fillStyle = "#ff9f32";
      context.strokeStyle = "#c56c12";
      context.lineWidth = 2;
      context.beginPath();
      context.ellipse(-54, -4, 11, 8, -0.35, 0, Math.PI * 2);
      context.ellipse(54, -4, 11, 8, 0.35, 0, Math.PI * 2);
      context.fill();
      context.stroke();

      context.fillStyle = "#ffb14a";
      context.strokeStyle = "#c56c12";
      context.lineWidth = 2.5;
      context.beginPath();
      context.ellipse(0, 2, 27, 22, 0, 0, Math.PI * 2);
      context.fill();
      context.stroke();

      context.fillStyle = "#1e2b3a";
      context.beginPath();
      context.arc(-9, -2, 3.2, 0, Math.PI * 2);
      context.arc(9, -2, 3.2, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = "rgba(30, 43, 58, 0.7)";
      context.lineWidth = 2.5;
      context.beginPath();
      context.moveTo(-10, 9);
      context.quadraticCurveTo(0, 16, 11, 9);
      context.stroke();
      text("Claude", 0, 48, 10, "#8f5516");
      context.restore();
    };

    const drawCodex = (x: number, y: number, bob: number) => {
      context.save();
      context.translate(x, y + bob);
      circle(0, 0, 37, "#f2f6ff", "rgba(79, 124, 255, 0.42)");

      context.fillStyle = "#ffffff";
      context.strokeStyle = "#4f7cff";
      context.lineWidth = 2.7;
      context.beginPath();
      context.roundRect(-24, -20, 48, 38, 12);
      context.fill();
      context.stroke();

      context.fillStyle = "#4f7cff";
      context.beginPath();
      context.arc(-9, -5, 4, 0, Math.PI * 2);
      context.arc(9, -5, 4, 0, Math.PI * 2);
      context.fill();
      text("</>", 0, 13, 11, "#315ee7");
      text("Codex", 0, 48, 10, "#315ee7");
      context.restore();
    };

    const drawOpenClaw = (x: number, y: number, bob: number) => {
      context.save();
      context.translate(x, y + bob);
      circle(0, 0, 38, "#fff1ea", "rgba(224, 82, 82, 0.4)");

      context.strokeStyle = "#b93a25";
      context.lineWidth = 2.8;
      context.lineCap = "round";
      context.beginPath();
      context.moveTo(-9, -19);
      context.quadraticCurveTo(-24, -35, -43, -24);
      context.moveTo(9, -19);
      context.quadraticCurveTo(24, -35, 43, -24);
      context.stroke();

      context.fillStyle = "#f3653f";
      context.strokeStyle = "#b93a25";
      context.lineWidth = 2;
      context.beginPath();
      context.ellipse(-45, -25, 12, 8, -0.35, 0, Math.PI * 2);
      context.ellipse(45, -25, 12, 8, 0.35, 0, Math.PI * 2);
      context.fill();
      context.stroke();

      context.fillStyle = "#ff744f";
      context.beginPath();
      context.ellipse(0, 0, 21, 25, 0, 0, Math.PI * 2);
      context.fill();
      context.stroke();

      context.strokeStyle = "rgba(185, 58, 37, 0.58)";
      context.lineWidth = 1.8;
      for (let line = -1; line <= 2; line += 1) {
        context.beginPath();
        context.moveTo(-14, line * 8);
        context.quadraticCurveTo(0, line * 8 + 5, 14, line * 8);
        context.stroke();
      }

      context.fillStyle = "#1e2b3a";
      context.beginPath();
      context.arc(-7, -13, 3, 0, Math.PI * 2);
      context.arc(7, -13, 3, 0, Math.PI * 2);
      context.fill();
      text("OpenClaw", 0, 48, 9.5, "#9f3320");
      context.restore();
    };

    const drawHermes = (x: number, y: number, bob: number) => {
      context.save();
      context.translate(x, y + bob);
      circle(0, 0, 38, "#fff7e4", "rgba(215, 131, 24, 0.35)");

      const dot = (dotX: number, dotY: number, color: string, radius = 1.6) => {
        context.fillStyle = color;
        context.beginPath();
        context.arc(dotX, dotY, radius, 0, Math.PI * 2);
        context.fill();
      };

      for (let row = 0; row < 5; row += 1) {
        const dots = 8 + row * 3;
        const yOffset = -23 + row * 4;
        for (let col = 0; col < dots; col += 1) {
          const spread = col - (dots - 1) / 2;
          const wingY = yOffset + Math.abs(spread) * 0.55;
          dot(-15 - col * 2.4, wingY, row < 2 ? "#d78318" : "#f5b000", 1.35);
          dot(15 + col * 2.4, wingY, row < 2 ? "#d78318" : "#f5b000", 1.35);
        }
      }

      for (let row = 0; row < 8; row += 1) {
        const dots = row < 4 ? 7 - row : 3 + Math.floor((row - 4) / 2);
        for (let col = 0; col < dots; col += 1) {
          dot((col - (dots - 1) / 2) * 4, -3 + row * 4, row < 4 ? "#f5b000" : "#d78318", 1.45);
        }
      }

      text("Hermes", 0, 48, 10, "#8f5516");
      context.restore();
    };

    const draw = () => {
      const { width, height } = canvas.getBoundingClientRect();
      const pixelRatio = window.devicePixelRatio || 1;
      const nextWidth = Math.max(1, Math.floor(width * pixelRatio));
      const nextHeight = Math.max(1, Math.floor(height * pixelRatio));

      if (canvas.width !== nextWidth || canvas.height !== nextHeight) {
        canvas.width = nextWidth;
        canvas.height = nextHeight;
      }

      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      context.clearRect(0, 0, width, height);

      const centerX = width * 0.53;
      const centerY = height * 0.5;
      const scale = Math.min(width / 520, height / 290, 1.06);
      const pulse = frame / 2.8;
      const nodes = {
        claude: { x: -142, y: -74 },
        codex: { x: 142, y: -74 },
        openclaw: { x: -142, y: 78 },
        hermes: { x: 142, y: 78 },
      };

      context.save();
      context.translate(centerX, centerY);
      context.scale(scale, scale);

      connector({ x: -32, y: -20 }, { x: nodes.claude.x + 40, y: nodes.claude.y + 22 }, "rgba(215, 131, 24, 0.28)", pulse);
      connector({ x: 32, y: -20 }, { x: nodes.codex.x - 40, y: nodes.codex.y + 22 }, "rgba(79, 124, 255, 0.28)", pulse);
      connector({ x: -32, y: 22 }, { x: nodes.openclaw.x + 40, y: nodes.openclaw.y - 24 }, "rgba(224, 82, 82, 0.24)", pulse);
      connector({ x: 32, y: 22 }, { x: nodes.hermes.x - 40, y: nodes.hermes.y - 24 }, "rgba(215, 131, 24, 0.24)", pulse);

      drawHub(0, 0, frame);
      drawClaude(nodes.claude.x, nodes.claude.y, Math.sin(frame / 32) * 2.2);
      drawCodex(nodes.codex.x, nodes.codex.y, Math.sin(frame / 34 + 1) * 2.2);
      drawOpenClaw(nodes.openclaw.x, nodes.openclaw.y, Math.sin(frame / 30 + 2) * 2.2);
      drawHermes(nodes.hermes.x, nodes.hermes.y, Math.sin(frame / 36 + 3) * 2.2);

      context.restore();
      frame += 1;
      animationFrame = window.requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.cancelAnimationFrame(animationFrame);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`cartoon-canvas ${className}`.trim()}
    />
  );
}
