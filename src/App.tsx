import React, { useState, useMemo } from 'react';
import { Protocol, SimulationState, NetworkConfig } from './core/types';
import { runSimulation } from './core/simulator/engine';
import { InputPanel } from './features/simulator/InputPanel';
import { Timeline } from './features/simulator/Timeline';
import { StackView } from './features/simulator/LayerView';
import { RouterView } from './features/simulator/RouterView';
import { NetworkGraph } from './features/simulator/NetworkGraph';
import { motion, AnimatePresence } from 'motion/react';
import { QuizComponent } from './components/QuizComponent';
import { AssignmentSubmission } from './components/AssignmentSubmission';

export default function App() {
  const [state, setState] = useState<SimulationState | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [sshAuth, setSshAuth] = useState<{ user: string; pass: string }>({ user: '', pass: '' });
  const [showSshModal, setShowSshModal] = useState(false);
  const [pendingSim, setPendingSim] = useState<{ text: string; protocol: Protocol; mtu: number; config: NetworkConfig } | null>(null);
  const [activeTab, setActiveTab] = useState<'simulator' | 'quiz' | 'submit'>('simulator');
  const [quizScore, setQuizScore] = useState<number | null>(null);

  const handleSimulate = (text: string, protocol: Protocol, mtu: number, config: NetworkConfig) => {
    if (protocol === Protocol.SSH && (!sshAuth.user || !sshAuth.pass)) {
      setPendingSim({ text, protocol, mtu, config });
      setShowSshModal(true);
      return;
    }
    
    const result = runSimulation(text, protocol, mtu, sshAuth.user ? sshAuth : undefined, config);
    setState({ ...result, currentStepIndex: 0 });
    setCurrentStep(0);
    setIsAutoPlaying(false);
  };

  const handleSshLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pendingSim) {
      const result = runSimulation(pendingSim.text, pendingSim.protocol, pendingSim.mtu, sshAuth, pendingSim.config);
      setState({ ...result, currentStepIndex: 0 });
      setCurrentStep(0);
      setIsAutoPlaying(false);
      setShowSshModal(false);
      setPendingSim(null);
    }
  };

  const nextStep = () => {
    if (state && currentStep < state.events.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      setIsAutoPlaying(false);
    }
  };

  React.useEffect(() => {
    let interval: any;
    if (isAutoPlaying && state && currentStep < state.events.length - 1) {
      interval = setInterval(nextStep, 1000);
    } else if (currentStep === (state?.events.length || 0) - 1) {
      setIsAutoPlaying(false);
    }
    return () => clearInterval(interval);
  }, [isAutoPlaying, currentStep, state]);

  const reset = () => {
    setState(null);
    setCurrentStep(0);
    setIsAutoPlaying(false);
    setSshAuth({ user: '', pass: '' });
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 font-sans p-4 md:p-8">
      <header className="max-w-7xl mx-auto mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">TCP/IP Didactic Simulator</h1>
          <p className="text-zinc-500 mt-2 italic">Visualizing encapsulation, fragmentation, and routing step-by-step.</p>
        </div>
        <button 
          onClick={() => {
            import('./utils/pdfGenerator').then(m => m.generateAssignmentPDF());
          }}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-sm font-medium shadow-sm"
        >
          <span>📄</span> Enunciado
        </button>
      </header>

      <nav className="max-w-7xl mx-auto mb-8 flex gap-1 bg-zinc-200/50 p-1 rounded-xl w-fit">
        <button 
          onClick={() => setActiveTab('simulator')}
          className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'simulator' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-500 hover:text-zinc-700'}`}
        >
          Simulador
        </button>
        <button 
          onClick={() => setActiveTab('quiz')}
          className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'quiz' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-500 hover:text-zinc-700'}`}
        >
          Cuestionario
        </button>
        <button 
          onClick={() => setActiveTab('submit')}
          className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'submit' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-500 hover:text-zinc-700'}`}
        >
          Entregar Práctica
        </button>
      </nav>

      <main className="max-w-7xl mx-auto">
        {activeTab === 'simulator' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-3 space-y-6">
              <InputPanel onSimulate={handleSimulate} onReset={reset} isSimulating={!!state} />
              {state && (
                <Timeline 
                  events={state.events} 
                  currentIndex={currentStep} 
                  onSelectStep={(idx) => { setCurrentStep(idx); setIsAutoPlaying(false); }} 
                />
              )}
            </div>

            <div className="lg:col-span-9 space-y-6">
              <AnimatePresence mode="wait">
                {state ? (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="space-y-6"
                  >
                    <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-zinc-200 shadow-sm">
                      <div className="flex gap-4">
                        <button 
                          onClick={nextStep}
                          disabled={currentStep === state.events.length - 1 || isAutoPlaying}
                          className="px-4 py-2 bg-zinc-900 text-white rounded-lg hover:bg-zinc-800 disabled:opacity-50 transition-colors text-sm"
                        >
                          Next Step
                        </button>
                        <button 
                          onClick={() => setIsAutoPlaying(!isAutoPlaying)}
                          className={`px-4 py-2 rounded-lg transition-colors text-sm ${isAutoPlaying ? 'bg-amber-100 text-amber-700 border border-amber-200' : 'bg-zinc-100 text-zinc-700 border border-zinc-200'}`}
                        >
                          {isAutoPlaying ? 'Pause Auto' : 'Auto Play'}
                        </button>
                        <button 
                          onClick={() => { setCurrentStep(state.events.length - 1); setIsAutoPlaying(false); }}
                          className="px-4 py-2 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors text-sm"
                        >
                          Skip to End
                        </button>
                      </div>
                      <div className="text-sm font-mono text-zinc-500">
                        Step {currentStep + 1} of {state.events.length}
                      </div>
                    </div>

                    <NetworkGraph event={state.events[currentStep]} config={state.config} />

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <StackView event={state.events[currentStep]} hostId="HostA" title={state.config.hostA.name} />
                      <StackView event={state.events[currentStep]} hostId="Router" title={state.config.router.name} />
                      <StackView event={state.events[currentStep]} hostId="HostB" title={state.config.hostB.name} />
                    </div>
                    
                    {state.events[currentStep].type === 'ROUTING' && (
                      <RouterView event={state.events[currentStep]} />
                    )}
                  </motion.div>
                ) : (
                  <div className="h-full flex items-center justify-center border-2 border-dashed border-zinc-200 rounded-2xl p-12 text-center">
                    <div>
                      <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-2xl">📡</span>
                      </div>
                      <h3 className="text-lg font-medium text-zinc-900">No simulation active</h3>
                      <p className="text-zinc-500 mt-1">Enter a message and click "Simulate" to start.</p>
                    </div>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}

        {activeTab === 'quiz' && (
          <QuizComponent 
            studentName={state?.config.hostA.name || "Estudiante"} 
            onComplete={(score) => setQuizScore(score)} 
          />
        )}

        {activeTab === 'submit' && (
          <AssignmentSubmission 
            studentName={state?.config.hostA.name || "Estudiante"} 
            quizScore={quizScore} 
          />
        )}
      </main>

      {/* SSH Login Modal */}
      <AnimatePresence>
        {showSshModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white p-8 rounded-2xl shadow-2xl max-w-md w-full"
            >
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <span>🔐</span> SSH Authentication Required
              </h2>
              <p className="text-sm text-zinc-500 mb-6">
                {pendingSim?.config.hostB.name} ({pendingSim?.config.hostB.ip}) requires a valid user and password for SSH access.
              </p>
              <form onSubmit={handleSshLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">Username</label>
                  <input 
                    type="text" 
                    required
                    onChange={(e) => setSshAuth(prev => ({ ...prev, user: e.target.value }))}
                    className="w-full p-2 border border-zinc-200 rounded-lg outline-none focus:ring-2 focus:ring-zinc-900"
                    placeholder="e.g. admin"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">Password</label>
                  <input 
                    type="password" 
                    required
                    onChange={(e) => setSshAuth(prev => ({ ...prev, pass: e.target.value }))}
                    className="w-full p-2 border border-zinc-200 rounded-lg outline-none focus:ring-2 focus:ring-zinc-900"
                    placeholder="••••••••"
                  />
                </div>
                <div className="flex gap-2 pt-4">
                  <button 
                    type="button" 
                    onClick={() => setShowSshModal(false)}
                    className="flex-1 px-4 py-2 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 px-4 py-2 bg-zinc-900 text-white rounded-lg hover:bg-zinc-800 transition-colors"
                  >
                    Connect
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
