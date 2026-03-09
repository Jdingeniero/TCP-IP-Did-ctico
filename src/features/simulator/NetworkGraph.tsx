import React from 'react';
import { SimulationEvent, NetworkConfig } from '../../core/types';
import { motion } from 'motion/react';

interface Props {
  event: SimulationEvent;
  config?: NetworkConfig;
}

export const NetworkGraph: React.FC<Props> = ({ event, config }) => {
  const pos = event.networkPosition || 'HostA';
  const isTransmitting = event.type === 'TRANSMISSION';

  const nodes = config ? [
    { id: 'HostA', label: config.hostA.name, icon: '💻', x: '10%', ip: config.hostA.ip, mac: config.hostA.mac },
    { id: 'Router', label: config.router.name, icon: '🚥', x: '50%', ip: `GW: ${config.router.ip}`, mac: config.router.mac },
    { id: 'HostB', label: config.hostB.name, icon: '🖥️', x: '90%', ip: config.hostB.ip, mac: config.hostB.mac },
  ] : [
    { id: 'HostA', label: 'Host A', icon: '💻', x: '10%', ip: '192.168.1.10', mac: 'AA:BB:CC:DD:EE:01' },
    { id: 'Router', label: 'Router', icon: '🚥', x: '50%', ip: 'GW: 192.168.1.1', mac: 'AA:BB:CC:DD:EE:RR' },
    { id: 'HostB', label: 'Host B', icon: '🖥️', x: '90%', ip: '8.8.8.8', mac: 'AA:BB:CC:DD:EE:02' },
  ];

  return (
    <div className="bg-white p-8 rounded-2xl border border-zinc-200 shadow-sm relative overflow-hidden h-56 flex items-center">
      <div className="absolute inset-0 bg-zinc-50/50 pointer-events-none" />
      
      {/* Links */}
      <div className="absolute left-[15%] right-[55%] top-1/2 h-0.5 bg-zinc-200 -translate-y-1/2" />
      <div className="absolute left-[55%] right-[15%] top-1/2 h-0.5 bg-zinc-200 -translate-y-1/2" />

      {/* Nodes */}
      {nodes.map((node) => (
        <div 
          key={node.id} 
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 flex flex-col items-center gap-1 z-10"
          style={{ left: node.x }}
        >
          <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl shadow-sm transition-all duration-500 ${
            pos === node.id ? 'bg-zinc-900 scale-110 ring-4 ring-zinc-100' : 'bg-white border border-zinc-200'
          }`}>
            {node.icon}
          </div>
          <span className={`text-[10px] font-bold uppercase tracking-widest ${pos === node.id ? 'text-zinc-900' : 'text-zinc-400'}`}>
            {node.label}
          </span>
          <div className="flex flex-col items-center">
            <span className="text-[8px] font-mono text-zinc-500">{node.ip}</span>
            <span className="text-[8px] font-mono text-zinc-400">{node.mac}</span>
          </div>
        </div>
      ))}

      {/* Packet Animation */}
      <motion.div
        initial={false}
        animate={{
          left: pos === 'HostA' ? '10%' : 
                 pos === 'LinkA' ? '30%' :
                 pos === 'Router' ? '50%' :
                 pos === 'LinkB' ? '70%' : '90%',
          opacity: 1,
          scale: isTransmitting ? 1.2 : 1
        }}
        transition={{ type: 'spring', stiffness: 100, damping: 20 }}
        className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-6 rounded bg-zinc-900 flex items-center justify-center z-20 shadow-lg ${isTransmitting ? 'animate-pulse' : ''}`}
      >
        <span className="text-[10px] text-white font-bold text-center leading-none">
          {event.tcpFlags && event.tcpFlags.length > 0 ? (
            <div className="flex flex-col">
              {event.tcpFlags.map(f => <span key={f} className="text-[7px]">{f}</span>)}
            </div>
          ) : (
            event.fragmentIndex !== undefined ? event.fragmentIndex + 1 : 'P'
          )}
        </span>
      </motion.div>

      {/* Connection Status */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-[10px] font-mono text-zinc-400 uppercase tracking-tighter">
        {isTransmitting ? 'Transmitting Data...' : 'Processing at ' + pos}
      </div>
    </div>
  );
};
