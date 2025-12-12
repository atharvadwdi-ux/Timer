import React, { useMemo, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis } from 'recharts';
import { Lap, AnalysisResult } from '../types';
import { analyzeSession } from '../services/geminiService';

interface AnalyticsProps {
  laps: Lap[];
}

const COLORS = ['#3b82f6', '#f59e0b', '#ef4444', '#10b981'];

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-surface border border-white/10 p-2 rounded shadow-xl">
        <p className="text-white font-mono text-sm">{`${payload[0].name} : ${(payload[0].value / 60000).toFixed(1)}m`}</p>
      </div>
    );
  }
  return null;
};

const Analytics: React.FC<AnalyticsProps> = ({ laps }) => {
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);

  const data = useMemo(() => {
    const summary: Record<string, number> = {};
    laps.forEach(lap => {
      const key = lap.label || 'Unlabeled';
      summary[key] = (summary[key] || 0) + lap.duration;
    });
    return Object.keys(summary).map(key => ({
      name: key,
      value: summary[key]
    }));
  }, [laps]);

  const typeData = useMemo(() => {
      const summary: Record<string, number> = { work: 0, break: 0, other: 0 };
      laps.forEach(lap => {
          summary[lap.type] += lap.duration;
      });
      return [
          { name: 'Work', value: summary.work },
          { name: 'Break', value: summary.break },
          { name: 'Other', value: summary.other },
      ].filter(d => d.value > 0);
  }, [laps]);

  const handleAnalyze = async () => {
    if (laps.length === 0) return;
    setLoading(true);
    const result = await analyzeSession(laps);
    setAnalysis(result);
    setLoading(false);
  };

  if (laps.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-gray-500 italic">
        Track some laps to see analytics.
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-64">
        {/* Task Distribution */}
        <div className="bg-surface rounded-xl p-4 border border-white/5 relative">
          <h3 className="text-gray-400 text-xs uppercase tracking-wider font-bold absolute top-4 left-4">By Label</h3>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                fill="#8884d8"
                paddingAngle={5}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Work vs Break */}
        <div className="bg-surface rounded-xl p-4 border border-white/5 relative">
          <h3 className="text-gray-400 text-xs uppercase tracking-wider font-bold absolute top-4 left-4">Work vs Break</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={typeData} layout="vertical" margin={{ top: 25, right: 30, left: 40, bottom: 5 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={50} stroke="#94a3b8" fontSize={12} />
                <Tooltip content={<CustomTooltip />} cursor={{fill: 'transparent'}} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                    {typeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.name === 'Work' ? '#3b82f6' : entry.name === 'Break' ? '#10b981' : '#64748b'} />
                    ))}
                </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* AI Analysis Section */}
      <div className="bg-gradient-to-br from-indigo-900/30 to-surface border border-indigo-500/20 rounded-2xl p-6">
        <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-indigo-300">AI Discipline Coach</h2>
            <button 
                onClick={handleAnalyze}
                disabled={loading}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold rounded-lg transition-colors disabled:opacity-50"
            >
                {loading ? 'Analyzing...' : 'Analyze Session'}
            </button>
        </div>
        
        {analysis ? (
            <div className="space-y-4">
                <div className="flex items-center gap-4">
                    <div className="text-4xl font-black text-white">{analysis.score}<span className="text-lg text-gray-500 font-normal">/100</span></div>
                    <div className="text-sm text-gray-300 border-l border-white/10 pl-4 italic">
                        "{analysis.summary}"
                    </div>
                </div>
                <div className="bg-background/50 rounded-lg p-4">
                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Suggestions</h4>
                    <ul className="space-y-2">
                        {analysis.suggestions.map((s, i) => (
                            <li key={i} className="flex gap-2 text-sm text-gray-300">
                                <span className="text-indigo-400">•</span> {s}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        ) : (
            <div className="text-center py-6 text-gray-500 text-sm">
                Generate a report to see your productivity score and tips.
            </div>
        )}
      </div>
    </div>
  );
};

export default Analytics;