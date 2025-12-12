import React, { useState, useEffect, useRef } from 'react';
import { Lap, TimerState } from '../types';
import { audioService } from '../services/audio';

interface StopwatchModeProps {
  onLapsUpdate: (laps: Lap[]) => void;
}

const StopwatchMode: React.FC<StopwatchModeProps> = ({ onLapsUpdate }) => {
  const [time, setTime] = useState(0);
  const [state, setState] = useState<TimerState>(TimerState.IDLE);
  const [laps, setLaps] = useState<Lap[]>([]);
  const requestRef = useRef<number>();
  const startTimeRef = useRef<number>(0);
  const pausedTimeRef = useRef<number>(0);

  // Auto-save laps to parent whenever they change
  useEffect(() => {
    onLapsUpdate(laps);
  }, [laps, onLapsUpdate]);

  const updateTime = () => {
    const now = performance.now();
    setTime(now - startTimeRef.current);
    requestRef.current = requestAnimationFrame(updateTime);
  };

  const handleStart = () => {
    if (state === TimerState.IDLE) {
      startTimeRef.current = performance.now();
      setState(TimerState.RUNNING);
      requestRef.current = requestAnimationFrame(updateTime);
    } else if (state === TimerState.PAUSED) {
      startTimeRef.current = performance.now() - time;
      setState(TimerState.RUNNING);
      requestRef.current = requestAnimationFrame(updateTime);
    }
  };

  const handlePause = () => {
    if (requestRef.current) cancelAnimationFrame(requestRef.current);
    setState(TimerState.PAUSED);
  };

  const handleReset = () => {
    if (requestRef.current) cancelAnimationFrame(requestRef.current);
    setTime(0);
    setLaps([]);
    setState(TimerState.IDLE);
  };

  const handleLap = () => {
    const now = performance.now();
    const currentTotalTime = state === TimerState.RUNNING ? now - startTimeRef.current : time;
    
    // Calculate duration since last lap
    const lastLapEndTime = laps.length > 0 ? laps[0].timestamp : 0;
    const duration = currentTotalTime - lastLapEndTime;

    const newLap: Lap = {
      id: crypto.randomUUID(),
      timestamp: currentTotalTime,
      duration: duration,
      label: `Lap ${laps.length + 1}`,
      type: 'work', // Default to work
    };

    setLaps([newLap, ...laps]);
    audioService.playTick();
  };

  const updateLapLabel = (id: string, label: string) => {
    setLaps(prev => prev.map(l => l.id === id ? { ...l, label } : l));
  };
  
  const updateLapType = (id: string, type: 'work' | 'break' | 'other') => {
    setLaps(prev => prev.map(l => l.id === id ? { ...l, type } : l));
  };

  // Format helper
  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const milliseconds = Math.floor((ms % 1000) / 10);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const hours = Math.floor(minutes / 60);
    
    return {
      h: hours.toString().padStart(2, '0'),
      m: (minutes % 60).toString().padStart(2, '0'),
      s: seconds.toString().padStart(2, '0'),
      ms: milliseconds.toString().padStart(2, '0')
    };
  };

  const t = formatTime(time);

  return (
    <div className="flex flex-col h-full space-y-6">
      {/* Main Display */}
      <div className="flex flex-col items-center justify-center p-8 bg-surface rounded-2xl shadow-xl border border-white/5 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-purple-600"></div>
        <div className="text-7xl md:text-9xl font-mono font-bold tracking-tighter text-white tabular-nums">
          <span className={t.h === '00' ? "text-gray-600" : ""}>{t.h}:</span>
          <span>{t.m}:</span>
          <span>{t.s}</span>
          <span className="text-3xl text-gray-400 ml-2">.{t.ms}</span>
        </div>
        <div className="mt-4 text-secondary uppercase tracking-widest text-sm font-semibold">
          {state === TimerState.RUNNING ? 'Focusing...' : state === TimerState.PAUSED ? 'Paused' : 'Ready'}
        </div>
      </div>

      {/* Controls */}
      <div className="flex justify-center gap-4">
        {state === TimerState.RUNNING ? (
          <>
            <button 
              onClick={handleLap}
              className="px-8 py-4 bg-surface hover:bg-gray-700 text-white rounded-xl font-bold transition-all transform active:scale-95 border border-white/10"
            >
              Lap
            </button>
            <button 
              onClick={handlePause}
              className="px-8 py-4 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/50 rounded-xl font-bold transition-all transform active:scale-95"
            >
              Pause
            </button>
          </>
        ) : (
          <>
            <button 
              onClick={handleStart}
              className="px-8 py-4 bg-primary hover:bg-blue-600 text-white rounded-xl font-bold transition-all transform active:scale-95 shadow-lg shadow-blue-500/20"
            >
              {state === TimerState.PAUSED ? 'Resume' : 'Start Focus'}
            </button>
            {(state === TimerState.PAUSED || (state === TimerState.IDLE && time > 0)) && (
              <button 
                onClick={handleReset}
                className="px-8 py-4 bg-surface hover:bg-gray-700 text-gray-400 rounded-xl font-bold transition-all"
              >
                Reset
              </button>
            )}
          </>
        )}
      </div>

      {/* Laps List */}
      <div className="flex-1 overflow-auto bg-surface/50 rounded-2xl border border-white/5 p-4 min-h-[200px]">
        <h3 className="text-sm font-semibold text-gray-400 mb-4 px-2 uppercase tracking-wider">Session Laps</h3>
        <div className="space-y-2">
          {laps.length === 0 ? (
            <div className="text-center py-8 text-gray-600 italic">No laps recorded yet. Start working!</div>
          ) : (
            laps.map((lap, idx) => (
              <div key={lap.id} className="flex flex-wrap md:flex-nowrap items-center gap-3 bg-background/50 p-3 rounded-lg border border-white/5 hover:border-white/10 transition-colors group">
                <span className="text-xs font-mono text-gray-500 w-8">#{laps.length - idx}</span>
                <span className="font-mono text-xl text-white font-medium w-24">
                  {formatTime(lap.duration).m}:{formatTime(lap.duration).s}
                </span>
                
                {/* Type Selector */}
                <div className="flex gap-1">
                   {['work', 'break'].map((type) => (
                     <button
                        key={type}
                        onClick={() => updateLapType(lap.id, type as any)}
                        className={`p-1.5 rounded text-xs font-bold uppercase ${
                          lap.type === type 
                            ? (type === 'work' ? 'bg-green-500/20 text-green-400' : 'bg-orange-500/20 text-orange-400')
                            : 'bg-white/5 text-gray-500 hover:bg-white/10'
                        }`}
                     >
                       {type}
                     </button>
                   ))}
                </div>

                {/* Label Input */}
                <input
                  type="text"
                  value={lap.label}
                  onChange={(e) => updateLapLabel(lap.id, e.target.value)}
                  className="flex-1 bg-transparent border-b border-transparent hover:border-white/20 focus:border-primary focus:outline-none text-gray-300 text-sm px-2 py-1 transition-colors"
                  placeholder="Label this lap..."
                />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default StopwatchMode;