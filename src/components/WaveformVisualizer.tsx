'use client';

import React, { useEffect, useRef } from 'react';
import { AudioEngine } from '@/lib/audio/AudioEngine';
import { DeckId } from '@/lib/audio/types';

interface WaveformVisualizerProps {
  deckId?: DeckId;
  height?: number;
  barColor?: string;
  showCueMarkers?: boolean;
}

export const WaveformVisualizer: React.FC<WaveformVisualizerProps> = ({
  deckId,
  height = 56,
  barColor = '#FF6B2C',
  showCueMarkers = true,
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
      const isEnginePlaying = engine.getIsPlaying();
      const data = deckId ? engine.getDeckWaveform(deckId) : engine.getMasterWaveform();

      // Background center hairline
      ctx.strokeStyle = '#1f1f1f';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(width, h / 2);
      ctx.stroke();

      const numBars = 64;
      const barWidth = width / numBars - 1.5;

      for (let i = 0; i < numBars; i++) {
        let val = 0;
        if (isEnginePlaying && data && data.length > 0) {
          const dataIndex = Math.floor((i / numBars) * data.length);
          val = (data[dataIndex] || 0) / 255;
        } else {
          // Subtle idle analog ambient hum
          const t = performance.now() * 0.0018;
          val = 0.06 + Math.sin(t + i * 0.22) * 0.035;
        }

        const barHeight = Math.max(3, val * h * 0.88);
        const x = i * (barWidth + 1.5);
        const y = (h - barHeight) / 2;

        // Multiband spectrum gradient: Bass frequencies (left) are punchy orange, highs (right) are crisp white
        const gradient = ctx.createLinearGradient(0, y, 0, y + barHeight);
        if (i < 20) {
          gradient.addColorStop(0, '#FF6B2C');
          gradient.addColorStop(1, '#FF4500');
        } else if (i < 44) {
          gradient.addColorStop(0, '#FFA26B');
          gradient.addColorStop(1, '#FF6B2C');
        } else {
          gradient.addColorStop(0, '#FFFFFF');
          gradient.addColorStop(1, '#FF8A50');
        }

        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, barWidth, barHeight);
      }

      // Live cue point flags
      if (showCueMarkers) {
        // Hook Marker A (at ~25% position)
        const hookPos = width * 0.25;
        ctx.strokeStyle = '#FF6B2C';
        ctx.setLineDash([2, 2]);
        ctx.beginPath();
        ctx.moveTo(hookPos, 4);
        ctx.lineTo(hookPos, h - 4);
        ctx.stroke();
        ctx.setLineDash([]);

        // Drop Marker B (at ~65% position)
        const dropPos = width * 0.65;
        ctx.strokeStyle = '#10B981';
        ctx.setLineDash([2, 2]);
        ctx.beginPath();
        ctx.moveTo(dropPos, 4);
        ctx.lineTo(dropPos, h - 4);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [deckId, barColor, showCueMarkers]);

  return (
    <div className="w-full overflow-hidden rounded-lg bg-[#0e0e0e] p-1.5 border border-[#1c1c1c] relative group">
      <canvas
        ref={canvasRef}
        width={560}
        height={height}
        className="w-full h-full block"
      />
      {showCueMarkers && (
        <div className="absolute top-1 left-2 flex items-center gap-3 text-[9px] font-mono text-[#666666] pointer-events-none">
          <span className="text-[#FF6B2C]">▲ HOOK 1</span>
          <span className="text-emerald-400">▲ DROP</span>
        </div>
      )}
    </div>
  );
};
