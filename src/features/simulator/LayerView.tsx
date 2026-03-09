import React from 'react';
import { SimulationEvent } from '../../core/types';
import { motion } from 'motion/react';
import { PhysicalLayer } from './PhysicalLayer';
import { PduInspector } from './PduInspector';

interface Props {
  event: SimulationEvent;
  hostId: 'HostA' | 'Router' | 'HostB';
  title: string;
}

export const StackView: React.FC<Props> = ({ event, hostId, title }) => {
  const layers = ['Application', 'Transport', 'Network', 'Link', 'Physical'] as const;
  
  // A host is active if the event's networkPosition matches its ID
  // OR if it's a link event that involves it (LinkA involves HostA and Router, LinkB involves Router and HostB)
  const isHostActive = 
    event.networkPosition === hostId || 
    (event.networkPosition === 'LinkA' && (hostId === 'HostA' || hostId === 'Router')) ||
    (event.networkPosition === 'LinkB' && (hostId === 'Router' || hostId === 'HostB'));

  const activeLayerIndex = isHostActive ? layers.indexOf(event.layer as any) : -1;

  return (
    <div className={`bg-white p-4 rounded-xl border transition-all duration-500 ${isHostActive ? 'border-zinc-900 shadow-md scale-[1.02] z-10' : 'border-zinc-200 opacity-60 shadow-sm'}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold uppercase tracking-tight">{title}</h3>
        {isHostActive && (
          <span className="animate-pulse w-2 h-2 bg-emerald-500 rounded-full" />
        )}
      </div>

      <div className="space-y-2">
        {layers.map((layer, idx) => {
          const isActiveLayer = isHostActive && layer === event.layer;
          const isProcessed = isHostActive && idx <= activeLayerIndex;

          return (
            <div
              key={layer}
              className={`p-2 rounded-lg border transition-all text-[10px] ${
                isActiveLayer 
                  ? 'border-zinc-900 bg-zinc-50' 
                  : isProcessed 
                    ? 'border-zinc-200 bg-white' 
                    : 'border-zinc-100 bg-zinc-50 border-dashed opacity-50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`font-bold uppercase tracking-widest ${isActiveLayer ? 'text-zinc-900' : 'text-zinc-400'}`}>
                  {layer}
                </span>
                {isActiveLayer && (
                  <span className="bg-zinc-900 text-white px-1 rounded font-bold">ACT</span>
                )}
              </div>
              
              {isActiveLayer && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-2 overflow-hidden"
                >
                  <p className="text-[9px] font-medium text-zinc-600 leading-tight mb-2">{event.description}</p>
                  {layer === 'Physical' ? (
                    <PhysicalLayer data={JSON.stringify(event.data || 'BITS')} active={true} />
                  ) : (
                    <PduInspector data={event.data} />
                  )}
                </motion.div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
