
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Vote, PieChart as PieChartIcon, BarChart3, TrendingUp, Users } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

interface PollData {
  id: string;
  question: string;
  poll_options: Array<{
    id: string;
    option_text: string;
    votes_count: number;
  }>;
}

interface PollVisualizationProps {
  poll: PollData;
  showType?: 'pie' | 'bar';
}

const COLORS = [
  '#3B82F6', '#10B981', '#F59E0B', '#EF4444', 
  '#8B5CF6', '#06B6D4', '#F97316', '#EC4899',
  '#84CC16', '#6366F1', '#14B8A6', '#F43F5E'
];

const PollVisualization = ({ poll, showType: initialShowType = 'pie' }: PollVisualizationProps) => {
  const [showType, setShowType] = useState<'pie' | 'bar'>(initialShowType);
  
  const data = poll.poll_options.map((option, index) => ({
    name: option.option_text,
    value: option.votes_count,
    color: COLORS[index % COLORS.length],
  }));

  const totalVotes = data.reduce((sum, item) => sum + item.value, 0);

  console.log(`Poll "${poll.question}" visualization data:`, { 
    poll, 
    data, 
    totalVotes,
    hasOptions: poll.poll_options?.length > 0
  });

  return (
    <div className="bg-gradient-to-br from-white via-slate-50/50 to-white rounded-xl border-2 border-slate-200/60 p-6 space-y-6 shadow-lg hover:shadow-xl transition-all duration-500">
      {/* Enhanced Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-full bg-gradient-to-r from-blue-100 to-indigo-100">
            <Vote className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 flex items-center gap-2">
              Poll Results
            </h4>
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Users className="h-4 w-4" />
              <span className="font-medium">{totalVotes} total votes</span>
              {totalVotes > 0 && (
                <div className="flex items-center gap-1 bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full">
                  <TrendingUp className="h-3 w-3" />
                  <span className="text-xs font-medium">Active</span>
                </div>
              )}
            </div>
          </div>
        </div>
        
        {/* Enhanced Chart Type Toggle */}
        <div className="flex gap-1 p-1 bg-slate-100 rounded-lg">
          <Button
            size="sm"
            variant={showType === 'pie' ? 'default' : 'ghost'}
            onClick={() => setShowType('pie')}
            className={`h-8 w-8 p-0 transition-all duration-300 ${
              showType === 'pie' 
                ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-md' 
                : 'hover:bg-white text-slate-600'
            }`}
          >
            <PieChartIcon className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant={showType === 'bar' ? 'default' : 'ghost'}
            onClick={() => setShowType('bar')}
            className={`h-8 w-8 p-0 transition-all duration-300 ${
              showType === 'bar' 
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md' 
                : 'hover:bg-white text-slate-600'
            }`}
          >
            <BarChart3 className="h-4 w-4" />
          </Button>
        </div>
      </div>
      
      {totalVotes === 0 ? (
        <div className="bg-gradient-to-br from-slate-50 to-gray-50 rounded-xl p-8 text-center border-2 border-dashed border-slate-300">
          <div className="animate-pulse mb-4">
            <Vote className="h-12 w-12 mx-auto text-slate-400" />
          </div>
          <p className="text-slate-700 font-semibold text-lg mb-2">No votes yet</p>
          <p className="text-sm text-slate-500 mb-6">Be the first to vote and see the results!</p>
          
          {/* Enhanced Options Preview */}
          <div className="space-y-3">
            <p className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2 justify-center">
              <span>Available Options:</span>
              <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs">{poll.poll_options.length}</span>
            </p>
            <div className="grid gap-2 max-w-md mx-auto">
              {poll.poll_options.map((option, index) => (
                <div key={option.id} className="flex items-center justify-between p-3 bg-white rounded-lg border border-slate-200 hover:border-slate-300 transition-colors duration-200 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-4 h-4 rounded-full shadow-sm border-2 border-white"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <span className="text-sm font-medium text-slate-700">{option.option_text}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded-full">0 votes</span>
                    <span className="text-xs text-slate-400">0%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Enhanced Chart Display */}
          <div className="relative">
            <div className="h-72 p-4 bg-gradient-to-br from-white to-slate-50/50 rounded-xl border border-slate-200 shadow-inner">
              <ResponsiveContainer width="100%" height="100%">
                {showType === 'pie' ? (
                  <PieChart>
                    <Pie
                      data={data}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={100}
                      paddingAngle={3}
                      dataKey="value"
                      label={({name, percent}) => `${(percent * 100).toFixed(0)}%`}
                      labelLine={false}
                      className="drop-shadow-sm"
                    >
                      {data.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={entry.color}
                          stroke="white"
                          strokeWidth={2}
                        />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number, name: string) => [
                        `${value} votes (${Math.round((value / totalVotes) * 100)}%)`,
                        name
                      ]}
                      contentStyle={{
                        backgroundColor: 'rgba(255, 255, 255, 0.95)',
                        border: '1px solid #e2e8f0',
                        borderRadius: '12px',
                        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
                        backdropFilter: 'blur(10px)'
                      }}
                    />
                    <Legend 
                      verticalAlign="bottom" 
                      height={36}
                      formatter={(value) => 
                        <span className="text-sm font-medium text-slate-700">
                          {value.length > 20 ? `${value.substring(0, 20)}...` : value}
                        </span>
                      }
                    />
                  </PieChart>
                ) : (
                  <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                    <XAxis 
                      dataKey="name" 
                      tick={{ fontSize: 11, fill: '#64748b' }}
                      interval={0}
                      angle={-45}
                      textAnchor="end"
                      height={60}
                      tickFormatter={(value) => value.length > 15 ? `${value.substring(0, 15)}...` : value}
                    />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip 
                      formatter={(value: number, name: string) => [
                        `${value} votes (${Math.round((value / totalVotes) * 100)}%)`,
                        'Votes'
                      ]}
                      labelFormatter={(label) => `Option: ${label}`}
                      contentStyle={{
                        backgroundColor: 'rgba(255, 255, 255, 0.95)',
                        border: '1px solid #e2e8f0',
                        borderRadius: '12px',
                        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
                        backdropFilter: 'blur(10px)'
                      }}
                    />
                    <Bar dataKey="value" radius={[6, 6, 0, 0]} className="drop-shadow-sm">
                      {data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>
          
          {/* Enhanced Vote Statistics */}
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-200">
              <h5 className="font-bold text-slate-900 flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-blue-600" />
                Vote Breakdown
              </h5>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-blue-700 bg-blue-100 px-3 py-1 rounded-full border border-blue-200">
                  {totalVotes} total
                </span>
              </div>
            </div>
            
            <div className="space-y-4 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
              {data
                .sort((a, b) => b.value - a.value)
                .map((item, index) => (
                  <div key={index} className="group p-4 rounded-xl bg-gradient-to-r from-white to-slate-50/50 border border-slate-200 hover:border-slate-300 hover:shadow-md transition-all duration-300">
                    <div className="flex items-center justify-between text-sm mb-3">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="relative">
                          <div 
                            className="w-4 h-4 rounded-full shadow-md border-2 border-white"
                            style={{ backgroundColor: item.color }}
                          />
                          <div className="absolute inset-0 rounded-full animate-pulse bg-white/30"></div>
                        </div>
                        <span className="font-semibold text-slate-900 truncate group-hover:text-blue-700 transition-colors" title={item.name}>
                          {item.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <span className="font-bold text-slate-900 text-lg">{item.value}</span>
                        <span className="text-white text-xs bg-gradient-to-r from-blue-500 to-indigo-500 px-2 py-1 rounded-full font-bold shadow-sm">
                          {Math.round((item.value / totalVotes) * 100)}%
                        </span>
                      </div>
                    </div>
                    
                    {/* Enhanced Progress Bar */}
                    <div className="relative w-full bg-slate-200 rounded-full h-3 overflow-hidden shadow-inner">
                      <div 
                        className="h-full rounded-full transition-all duration-1000 ease-out relative overflow-hidden"
                        style={{ 
                          width: `${(item.value / totalVotes) * 100}%`,
                          backgroundColor: item.color,
                          boxShadow: `inset 0 1px 2px rgba(0,0,0,0.1)`
                        }}
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse"></div>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PollVisualization;
