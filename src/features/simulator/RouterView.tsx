import React from 'react';
import { SimulationEvent, EthernetFrame } from '../../core/types';

interface Props {
  event: SimulationEvent;
}

export const RouterView: React.FC<Props> = ({ event }) => {
  const frames = event.data as EthernetFrame[];
  if (!frames || !frames.length) return null;

  const frame = frames[0]; // Show first frame info for routing demo

  return (
    <div className="bg-zinc-900 text-white p-6 rounded-2xl shadow-xl overflow-hidden relative">
      <div className="absolute top-0 right-0 p-4 opacity-10">
        <span className="text-8xl">🛣️</span>
      </div>
      
      <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
        <span>🚦</span> Router Hop Inspection
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
        <div className="text-center space-y-2">
          <div className="text-xs font-bold text-zinc-500 uppercase">Source (LAN A)</div>
          <div className="p-3 bg-zinc-800 rounded-xl border border-zinc-700">
            <div className="text-sm font-mono">IP: {frame.payload.sourceIp}</div>
            <div className="text-[10px] text-zinc-400 mt-1">MAC: AA:BB:CC:DD:EE:01</div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center">
          <div className="w-12 h-12 bg-zinc-700 rounded-full flex items-center justify-center mb-2 border-2 border-zinc-500">
            <span className="text-xl">R</span>
          </div>
          <div className="h-0.5 w-full bg-zinc-700 relative">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-zinc-900 px-2 text-[10px] text-zinc-400 font-bold uppercase">
              Routing
            </div>
          </div>
          <div className="mt-4 text-center">
            <div className="text-[10px] font-bold text-emerald-400 uppercase">Action</div>
            <div className="text-xs mt-1">TTL: {frame.payload.ttl + 1} → {frame.payload.ttl}</div>
            <div className="text-xs text-zinc-400">MACs Swapped</div>
          </div>
        </div>

        <div className="text-center space-y-2">
          <div className="text-xs font-bold text-zinc-500 uppercase">Next Hop (LAN B)</div>
          <div className="p-3 bg-zinc-800 rounded-xl border border-zinc-700">
            <div className="text-sm font-mono">IP: {frame.payload.destIp}</div>
            <div className="text-[10px] text-zinc-400 mt-1">MAC: {frame.destMac}</div>
          </div>
        </div>
      </div>

      <div className="mt-8 p-4 bg-zinc-800/50 rounded-xl border border-zinc-700/50">
        <h3 className="text-xs font-bold text-zinc-400 uppercase mb-2">Didactic Note</h3>
        <p className="text-sm text-zinc-300 leading-relaxed">
          Notice that the <strong>IP addresses remain the same</strong> (End-to-End), 
          but the <strong>MAC addresses change</strong> (Hop-to-Hop) as the frame moves 
          between different physical networks. The router also decrements the 
          <strong> TTL (Time To Live)</strong> to prevent infinite loops.
        </p>
      </div>
    </div>
  );
};
