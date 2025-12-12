import React, { useState } from 'react';
import TimerMode from './components/TimerMode';
import StopwatchMode from './components/StopwatchMode';
import Analytics from './components/Analytics';
import { Lap } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'stopwatch' | 'timer' | 'stats'>('stopwatch');
  const [sessionLaps, setSessionLaps] = useState<Lap[]>([]);

  return (
    <div className="min-h-screen bg-background text-gray-100 font-sans selection:bg-primary selection:text-white">
      <div className="max-w-4xl mx-auto px-4 py-6 flex flex-col h-screen">
        
        {/* Header */}
        <header className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center font-bold text-xl shadow-lg shadow-blue-500/20">F</div>
            <h1 className="text-2xl font-bold tracking-tight">FocusFlow</h1>
          </div>
          <nav className="flex bg-surface p-1 rounded-xl border border-white/5">
            {[
              { id: 'stopwatch', label: 'Stopwatch' },
              { id: 'timer', label: 'Timer' },
              { id: 'stats', label: 'Visuals' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === tab.id 
                    ? 'bg-background text-white shadow-sm' 
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </header>

        {/* Content Area */}
        <main className="flex-1 relative overflow-hidden">
          <div className="absolute inset-0 transition-opacity duration-300">
            {activeTab === 'stopwatch' && <StopwatchMode onLapsUpdate={setSessionLaps} />}
            {activeTab === 'timer' && <TimerMode />}
            {activeTab === 'stats' && <Analytics laps={sessionLaps} />}
          </div>
        </main>

        <footer className="mt-6 text-center text-gray-600 text-xs pb-4">
           FocusFlow &bull; Discipline Tracking Environment
        </footer>
      </div>
    </div>
  );
};

export default App;