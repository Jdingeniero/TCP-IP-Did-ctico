import React from 'react';

const FIELD_EXPLANATIONS: Record<string, string> = {
  sourcePort: 'The port on the sender machine that initiated the connection.',
  destPort: 'The port on the destination machine (e.g., 25 for SMTP, 80 for HTTP).',
  sequenceNumber: 'Used to ensure data arrives in the correct order.',
  flags: 'Control bits (e.g., SYN, ACK, PSH) that manage the connection state.',
  sourceIp: 'The logical address of the sender.',
  destIp: 'The logical address of the final destination.',
  ttl: 'Time To Live: Decremented by each router to prevent infinite loops.',
  id: 'Identification: Used to group fragments of the same original IP packet.',
  mf: 'More Fragments: If true, more fragments of this packet are coming.',
  fragmentOffset: 'Where this fragment belongs in the original packet (in 8-byte units).',
  sourceMac: 'The physical address of the current sender (changes hop-to-hop).',
  destMac: 'The physical address of the next receiver (changes hop-to-hop).',
  etherType: 'Indicates which network layer protocol is inside (e.g., 0x0800 for IPv4).',
};

export const PduInspector: React.FC<{ data: any }> = ({ data }) => {
  if (!data || typeof data !== 'object') return null;

  const entries = Object.entries(data).filter(([key]) => FIELD_EXPLANATIONS[key]);

  if (entries.length === 0) return null;

  return (
    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-2">
      {entries.map(([key, value]) => (
        <div key={key} className="p-2 bg-zinc-50 border border-zinc-100 rounded-lg group relative cursor-help">
          <div className="text-[10px] font-bold text-zinc-400 uppercase">{key}</div>
          <div className="text-sm font-mono text-zinc-900">{String(value)}</div>
          
          <div className="absolute bottom-full left-0 mb-2 w-48 p-2 bg-zinc-900 text-white text-[10px] rounded shadow-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
            {FIELD_EXPLANATIONS[key]}
          </div>
        </div>
      ))}
    </div>
  );
};
