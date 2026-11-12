'use client';

import React, { useEffect, useRef } from 'react';
import { AudioEngine } from '@/lib/audio/AudioEngine';
import { DeckId } from '@/lib/audio/types';

interface WaveformVisualizerProps {
  deckId?: DeckId;
  height?: number;
  barColor?: string;
  isLive?: boolean;
}

export const WaveformVisualizer: React.FC<WaveformVisualizerProps> = ({
  deckId,
  height = 64,
  barColor = '#FF6B2C',
  isLive = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const render = () => {
      const width = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, width, h);

      const engine = AudioEngine.getInstance();
      const data = deckId ? engine.getDeckWaveform(deckId) : engine.getMasterWaveform();
      const isEnginePlaying = engine.getIsPlaying();

      const numBars = 48;
      const barWidth = width / numBars - 2;

      for (let i = 0; i < numBars; i++) {
        let val = 0;
        if (isEnginePlaying && data && data.length > 0) {
          const dataIndex = Math.floor((i / numBars) * data.length);
          val = (data[dataIndex] || 0) / 255;
        } else {
          // Subtle idle ambient ripple
          const time = performance.now() * 0.002;
          val = 0.08 + Math.sin(time + i * 0.3) * 0.04;
        }

        const barHeight = Math.max(4, val * h * 0.88);
        const x = i * (barWidth + 2);
        const y = (h - barHeight) / 2;

        const gradient = ctx.createLinearGradient(0, y, 0, y + barHeight);
        gradient.addColorStop(0, barColor);
        gradient.addColorStop(1, '#FF6B2C88');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, 2);
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [deckId, barColor]);

  return (
    <div className="w-full overflow-hidden rounded-lg bg-[#111111] p-2 border border-[#222222]">
      <canvas
        ref={canvasRef}
        width={480}
        height={height}
        className="w-full h-full block"
      />
    </div>
  );
};

