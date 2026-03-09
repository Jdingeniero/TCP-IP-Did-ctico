import React from 'react';
import { toBitStream } from '../../utils/formatters';

interface Props {
  data: string;
  active: boolean;
}

export const PhysicalLayer: React.FC<Props> = ({ data, active }) => {
  if (!active) return null;

  const bits = toBitStream(data).substring(0, 256) + '...';

  return (
    <div className="mt-4 p-4 bg-black rounded-xl font-mono text-[10px] leading-tight overflow-hidden relative">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/50 pointer-events-none" />
      <div className="text-emerald-500 break-all animate-pulse">
        {bits}
      </div>
      <div className="mt-2 text-zinc-500 flex justify-between items-center">
        <span>SIGNAL: BASEBAND</span>
        <span className="flex gap-1">
          <span className="w-1 h-3 bg-emerald-500/20" />
          <span className="w-1 h-3 bg-emerald-500/50" />
          <span className="w-1 h-3 bg-emerald-500" />
        </span>
      </div>
    </div>
  );
};
