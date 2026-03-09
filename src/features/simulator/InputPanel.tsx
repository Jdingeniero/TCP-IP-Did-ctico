import React, { useState } from 'react';
import { Protocol, TransportProtocol, NetworkConfig } from '../../core/types';

interface Props {
  onSimulate: (text: string, protocol: Protocol, mtu: number, config: NetworkConfig) => void;
  onReset: () => void;
  isSimulating: boolean;
}

export const InputPanel: React.FC<Props> = ({ onSimulate, onReset, isSimulating }) => {
  const [text, setText] = useState('Hello, this is a didactic message for the TCP/IP simulator.');
  const [protocol, setProtocol] = useState<Protocol>(Protocol.HTTP);
  const [mtu, setMtu] = useState(1500);
  const [showSettings, setShowSettings] = useState(false);
  
  const [netConfig, setNetConfig] = useState<NetworkConfig>({
    hostA: { name: 'Host A', ip: '192.168.1.10', mac: 'AA:BB:CC:DD:EE:01' },
    router: { name: 'Router', ip: '192.168.1.1', mac: 'AA:BB:CC:DD:EE:RR' },
    hostB: { name: 'Host B', ip: '8.8.8.8', mac: 'AA:BB:CC:DD:EE:02' },
    windowSize: 2
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSimulate(text, protocol, mtu, netConfig);
  };

  const updateHost = (host: keyof NetworkConfig, field: 'name' | 'ip', value: string) => {
    setNetConfig(prev => ({
      ...prev,
      [host]: { ...prev[host], [field]: value }
    }));
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <span>⚙️</span> Configuration
        </h2>
        <button 
          type="button"
          onClick={() => setShowSettings(!showSettings)}
          className="text-[10px] font-bold text-zinc-400 hover:text-zinc-600 uppercase tracking-widest"
        >
          {showSettings ? 'Close Settings' : 'Network Settings'}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {showSettings ? (
          <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
            {(['hostA', 'router', 'hostB'] as const).map(h => (
              <div key={h} className="p-3 bg-zinc-50 rounded-xl border border-zinc-100">
                <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-2">{h === 'router' ? 'Router' : h === 'hostA' ? 'Source' : 'Destination'}</label>
                <div className="grid grid-cols-2 gap-2">
                  <input 
                    placeholder="Name"
                    value={netConfig[h].name}
                    onChange={(e) => updateHost(h, 'name', e.target.value)}
                    className="p-1.5 text-xs border border-zinc-200 rounded outline-none"
                  />
                  <input 
                    placeholder="IP Address"
                    value={netConfig[h].ip}
                    onChange={(e) => updateHost(h, 'ip', e.target.value)}
                    className="p-1.5 text-xs border border-zinc-200 rounded outline-none"
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-sm font-medium text-zinc-700">Payload Text</label>
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                  {text.length} Characters
                </span>
              </div>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="w-full p-3 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 focus:border-transparent outline-none transition-all h-24 resize-none"
                placeholder="Enter message to transmit..."
              />
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">App Protocol</label>
                  <select
                    value={protocol}
                    onChange={(e) => setProtocol(e.target.value as Protocol)}
                    className="w-full p-2 border border-zinc-200 rounded-lg outline-none text-sm"
                  >
                    {Object.values(Protocol).map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Transport</label>
                  <div className="w-full p-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm font-bold text-zinc-600">
                    {protocol === Protocol.VOIP ? 'UDP' : 'TCP'}
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">MTU</label>
                  <input
                    type="number"
                    value={mtu}
                    onChange={(e) => setMtu(Number(e.target.value))}
                    className="w-full p-2 border border-zinc-200 rounded-lg outline-none text-sm"
                    min="100"
                    max="9000"
                  />
                </div>
                {protocol !== Protocol.VOIP && (
                  <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-100">
                    <div className="flex justify-between items-center mb-2">
                      <div>
                        <span className="block text-xs font-bold text-zinc-700">Window Size</span>
                      </div>
                      <span className="text-xs font-mono font-bold bg-white px-2 py-1 rounded border border-zinc-200">
                        {netConfig.windowSize}
                      </span>
                    </div>
                    <input 
                      type="range"
                      min="1"
                      max="2"
                      step="1"
                      value={netConfig.windowSize}
                      onChange={(e) => setNetConfig(prev => ({ ...prev, windowSize: Number(e.target.value) }))}
                      className="w-full h-1 bg-zinc-200 rounded-lg appearance-none cursor-pointer accent-zinc-900"
                    />
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        <div className="flex gap-2 pt-2">
          <button
            type="submit"
            className="flex-1 bg-zinc-900 text-white py-2 rounded-lg font-medium hover:bg-zinc-800 transition-colors"
          >
            {isSimulating ? 'Restart Simulation' : 'Simulate'}
          </button>
          {isSimulating && (
            <button
              type="button"
              onClick={onReset}
              className="px-4 py-2 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors"
            >
              Reset
            </button>
          )}
        </div>
      </form>
      
      <div className="mt-6 pt-6 border-t border-zinc-100">
        <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-3">Quick Demos</h3>
        <div className="flex flex-wrap gap-2">
          <button 
            onClick={() => { setText('Short message'); setMtu(1500); }}
            className="text-xs px-2 py-1 bg-zinc-100 hover:bg-zinc-200 rounded transition-colors"
          >
            Short (No Frag)
          </button>
          <button 
            onClick={() => { setText('A very long message that will definitely exceed the MTU limit and trigger IP fragmentation to show how the network layer handles large payloads by splitting them into smaller datagrams.'.repeat(3)); setMtu(200); }}
            className="text-xs px-2 py-1 bg-zinc-100 hover:bg-zinc-200 rounded transition-colors"
          >
            Long (Frag)
          </button>
          <button 
            onClick={() => { 
              setText('Is this the real life? Is this just fantasy?\nCaught in a landslide, no escape from reality\nOpen your eyes, look up to the skies and see\nI\'m just a poor boy, I need no sympathy\nBecause I\'m easy come, easy go, little high, little low\nAny way the wind blows doesn\'t really matter to me, to me\n\nMama, just killed a man\nPut a gun against his head, pulled my trigger, now he\'s dead\nMama, life had just begun\nBut now I\'ve gone and thrown it all away\nMama, ooh, didn\'t mean to make you cry\nIf I\'m not back again this time tomorrow\nCarry on, carry on as if nothing really matters\n\nToo late, my time has come\nSends shivers down my spine, body\'s aching all the time\nGoodbye, everybody, I\'ve got to go\nGotta leave you all behind and face the truth\nMama, ooh (any way the wind blows)\nI don\'t wanna die\nI sometimes wish I\'d never been born at all'); 
              setProtocol(Protocol.VOIP); 
              setMtu(500); 
            }}
            className="text-xs px-2 py-1 bg-zinc-100 hover:bg-zinc-200 rounded transition-colors"
          >
            VoIP (UDP)
          </button>
        </div>
      </div>
    </div>
  );
};
