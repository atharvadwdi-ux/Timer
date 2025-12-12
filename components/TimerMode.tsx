import React, { useState, useEffect, useRef } from 'react';
import { TimerState } from '../types';
import { audioService } from '../services/audio';

const PRESETS = [5, 15, 25, 45, 60];

const TimerMode: React.FC = () => {
  const [duration, setDuration] = useState(25 * 60); // Default 25m
  const [timeLeft, setTimeLeft] = useState(duration);
  const [state, setState] = useState<TimerState>(TimerState.IDLE);
  const [customMinutes, setCustomMinutes] = useState("");

  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (state === TimerState.IDLE) {
        setTimeLeft(duration);
    }
  }, [duration, state]);

  useEffect(() => {
    if (state === TimerState.RUNNING) {
      intervalRef.current = window.setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            // Timer Finished
            if (intervalRef.current) clearInterval(intervalRef.current);
            setState(TimerState.IDLE);
            audioService.playAlarm();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [state]);

  const toggleTimer = () => {
    if (state === TimerState.RUNNING) {
      setState(TimerState.PAUSED);
    } else {
      setState(TimerState.RUNNING);
    }
  };

  const resetTimer = () => {
    setState(TimerState.IDLE);
    setTimeLeft(duration);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const mins = parseInt(customMinutes);
    if (!isNaN(mins) && mins > 0) {
        setDuration(mins * 60);
        setCustomMinutes("");
    }
  };

  const format = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const progress = (timeLeft / duration) * 100;

  return (
    <div className="flex flex-col items-center space-y-8 h-full">
      {/* Visual Circle */}
      <div className="relative w-72 h-72 md:w-96 md:h-96 flex items-center justify-center">
         {/* Background Circle */}
        <svg className="absolute w-full h-full transform -rotate-90">
          <circle
            cx="50%"
            cy="50%"
            r="45%"
            className="stroke-surface fill-transparent"
            strokeWidth="12"
          />
          <circle
            cx="50%"
            cy="50%"
            r="45%"
            className={`fill-transparent transition-all duration-1000 ease-linear ${state === TimerState.RUNNING ? 'stroke-accent' : 'stroke-gray-500'}`}
            strokeWidth="12"
            strokeDasharray="283%" /* approx circumference */
            strokeDashoffset={`${283 - (progress / 100) * 283}%`}
            strokeLinecap="round"
          />
        </svg>
        
        <div className="text-center z-10">
          <div className="text-6xl md:text-8xl font-bold font-mono text-white mb-2">{format(timeLeft)}</div>
          <div className="text-secondary text-sm font-medium uppercase tracking-widest">
            {state === TimerState.RUNNING ? 'Time Remaining' : 'Set Timer'}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-4">
        <button
          onClick={toggleTimer}
          className={`px-8 py-3 rounded-xl font-bold text-lg shadow-lg transition-transform active:scale-95 ${
            state === TimerState.RUNNING 
              ? 'bg-red-500/20 text-red-400 border border-red-500/50 hover:bg-red-500/30' 
              : 'bg-accent text-black hover:bg-yellow-400'
          }`}
        >
          {state === TimerState.RUNNING ? 'Pause' : state === TimerState.PAUSED ? 'Resume' : 'Start'}
        </button>
        <button
          onClick={resetTimer}
          className="px-8 py-3 bg-surface border border-white/10 text-white rounded-xl font-bold hover:bg-white/5 active:scale-95 transition-all"
        >
          Reset
        </button>
      </div>

      {/* Presets */}
      <div className="w-full max-w-lg">
          <div className="grid grid-cols-5 gap-2 mb-4">
              {PRESETS.map(min => (
                  <button
                    key={min}
                    onClick={() => { setDuration(min * 60); setState(TimerState.IDLE); }}
                    className={`py-2 rounded-lg text-sm font-bold border transition-colors ${
                        duration === min * 60 
                        ? 'bg-accent text-black border-accent' 
                        : 'bg-surface text-gray-400 border-transparent hover:border-white/20'
                    }`}
                  >
                      {min}m
                  </button>
              ))}
          </div>
          <form onSubmit={handleCustomSubmit} className="flex gap-2">
              <input 
                type="number" 
                placeholder="Custom min" 
                value={customMinutes}
                onChange={(e) => setCustomMinutes(e.target.value)}
                className="flex-1 bg-surface border border-white/10 rounded-lg px-4 py-2 text-white focus:border-accent focus:outline-none placeholder-gray-600"
              />
              <button type="submit" className="bg-surface border border-white/10 text-white px-4 rounded-lg hover:bg-white/5 font-medium text-sm">Set</button>
          </form>
      </div>
    </div>
  );
};

export default TimerMode;