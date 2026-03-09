import React, { useMemo, useState, useEffect } from 'react';
import { SimulationEvent } from '../../core/types';
import { motion, AnimatePresence } from 'motion/react';

interface Props {
  events: SimulationEvent[];
  currentIndex: number;
  onSelectStep: (index: number) => void;
}

type Phase = string;

interface GroupedEvents {
  phase: Phase;
  events: { event: SimulationEvent; originalIndex: number }[];
}

export const Timeline: React.FC<Props> = ({ events, currentIndex, onSelectStep }) => {
  const [expandedPhases, setExpandedPhases] = useState<Record<string, boolean>>({});

  // Initialize expanded states
  useEffect(() => {
    if (events.length > 0 && Object.keys(expandedPhases).length === 0) {
      const initial: Record<string, boolean> = {};
      events.forEach(e => {
        if (e.phase) initial[e.phase] = true;
      });
      setExpandedPhases(initial);
    }
  }, [events]);

  // Auto-expand phase when currentIndex changes
  useEffect(() => {
    const currentEvent = events[currentIndex];
    if (currentEvent?.phase) {
      setExpandedPhases(prev => ({ ...prev, [currentEvent.phase!]: true }));
    }
  }, [currentIndex, events]);

  const grouped = useMemo(() => {
    const groups: GroupedEvents[] = [];
    events.forEach((event, idx) => {
      const phase = event.phase || 'Other';
      let lastGroup = groups[groups.length - 1];
      if (!lastGroup || lastGroup.phase !== phase) {
        lastGroup = { phase, events: [] };
        groups.push(lastGroup);
      }
      lastGroup.events.push({ event, originalIndex: idx });
    });
    return groups;
  }, [events]);

  const getPhaseColor = (phase: string) => {
    if (phase === 'Handshake') return 'bg-amber-500';
    if (phase === 'Reassembly') return 'bg-emerald-500';
    if (phase.startsWith('Data: Segment')) {
      const segNum = parseInt(phase.split(' ')[2]) || 0;
      const colors = ['bg-blue-500', 'bg-indigo-500', 'bg-violet-500', 'bg-purple-500', 'bg-fuchsia-500'];
      return colors[(segNum - 1) % colors.length];
    }
    if (phase === 'Data Preparation') return 'bg-sky-500';
    return 'bg-zinc-500';
  };

  const getPhaseBg = (phase: string) => {
    if (phase === 'Handshake') return 'bg-amber-50/50 border-amber-100';
    if (phase === 'Reassembly') return 'bg-emerald-50/50 border-emerald-100';
    if (phase.startsWith('Data: Segment')) {
      const segNum = parseInt(phase.split(' ')[2]) || 0;
      const bgs = [
        'bg-blue-50/50 border-blue-100',
        'bg-indigo-50/50 border-indigo-100',
        'bg-violet-50/50 border-violet-100',
        'bg-purple-50/50 border-purple-100',
        'bg-fuchsia-50/50 border-fuchsia-100'
      ];
      return bgs[(segNum - 1) % bgs.length];
    }
    if (phase === 'Data Preparation') return 'bg-sky-50/50 border-sky-100';
    return 'bg-zinc-50 border-zinc-100';
  };

  const togglePhase = (phase: string) => {
    setExpandedPhases(prev => ({ ...prev, [phase]: !prev[phase] }));
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <span>🕒</span> Timeline
      </h2>
      <div className="space-y-4 relative">
        {grouped.map((group, gIdx) => (
          <div key={`${group.phase}-${gIdx}`} className={`rounded-xl border overflow-hidden transition-all ${getPhaseBg(group.phase)}`}>
            <button 
              onClick={() => togglePhase(group.phase)}
              className="w-full flex items-center justify-between p-3 hover:bg-white/50 transition-colors"
            >
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${getPhaseColor(group.phase)}`} />
                <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                  {group.phase}
                </span>
                <span className="text-[10px] text-zinc-400 font-medium">
                  ({group.events.length} steps)
                </span>
              </div>
              <span className={`text-xs transition-transform ${expandedPhases[group.phase] ? 'rotate-180' : ''}`}>
                ▼
              </span>
            </button>
            
            <AnimatePresence initial={false}>
              {expandedPhases[group.phase] && (
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: 'auto' }}
                  exit={{ height: 0 }}
                  className="overflow-hidden bg-white/30"
                >
                  <div className="p-1 space-y-0.5">
                    {group.events.map(({ event, originalIndex }) => (
                      <button
                        key={event.id}
                        onClick={() => onSelectStep(originalIndex)}
                        className={`w-full text-left p-2 pl-4 rounded-lg transition-all relative group ${
                          originalIndex === currentIndex 
                            ? 'bg-zinc-900 text-white shadow-md' 
                            : originalIndex < currentIndex 
                              ? 'text-zinc-500 hover:bg-white/60' 
                              : 'text-zinc-300 hover:bg-white/60'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <div className={`w-1.5 h-1.5 rounded-full border transition-colors ${
                            originalIndex === currentIndex 
                              ? 'bg-white border-white' 
                              : originalIndex < currentIndex 
                                ? 'bg-zinc-400 border-zinc-400' 
                                : 'bg-zinc-200 border-zinc-200'
                          }`} />
                          <div>
                            <div className="text-[9px] font-bold uppercase tracking-tighter opacity-70 leading-none mb-0.5">
                              {event.layer}
                            </div>
                            <div className="text-xs font-medium line-clamp-1">
                              {event.description}
                            </div>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
};
