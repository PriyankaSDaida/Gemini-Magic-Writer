import React from 'react';
import { Sparkles, Lightbulb, Check, X } from 'lucide-react';
import { Suggestion } from '../types';

interface SidebarProps {
  suggestions: Suggestion[];
  onApplySuggestion: (suggestion: Suggestion) => void;
  onDismissSuggestion: (id: string) => void;
  isAnalyzing: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ suggestions, onApplySuggestion, onDismissSuggestion, isAnalyzing }) => {
  return (
    <div className="w-80 h-full bg-white border-l border-slate-100 flex flex-col">
      <div className="p-6 border-b border-slate-50">
        <h3 className="font-serif font-medium text-slate-800 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-spark-500" />
          Thought Partner
        </h3>
        <p className="text-xs text-slate-400 mt-1">Gemini is watching for improvements</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {isAnalyzing && suggestions.length === 0 && (
          <div className="flex flex-col items-center justify-center h-32 text-slate-400 gap-2">
            <Sparkles className="w-6 h-6 animate-pulse text-spark-200" />
            <span className="text-xs font-medium">Analyzing tone & clarity...</span>
          </div>
        )}

        {!isAnalyzing && suggestions.length === 0 && (
            <div className="flex flex-col items-center justify-center h-48 text-slate-300 text-center p-4">
                <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mb-3">
                    <Check className="w-6 h-6" />
                </div>
                <p className="text-sm">Looking good!</p>
                <p className="text-xs mt-1">Keep writing, I'll chime in if I see anything.</p>
            </div>
        )}

        {suggestions.map((suggestion) => (
          <div key={suggestion.id} className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 hover:shadow-md transition-shadow group animate-in slide-in-from-right-4 duration-500">
            <div className="flex items-start gap-3 mb-3">
              <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${
                suggestion.type === 'grammar' ? 'bg-red-400' : 
                suggestion.type === 'tone' ? 'bg-purple-400' : 'bg-blue-400'
              }`} />
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{suggestion.type}</span>
                <p className="text-xs text-slate-500 mt-0.5">{suggestion.reason}</p>
              </div>
            </div>

            <div className="bg-red-50 text-red-800 text-sm p-2 rounded-lg mb-1 line-through decoration-red-300 opacity-70">
              {suggestion.originalText}
            </div>
            <div className="bg-emerald-50 text-emerald-800 text-sm p-2 rounded-lg mb-3 font-medium">
              {suggestion.suggestion}
            </div>

            <div className="flex gap-2 justify-end">
              <button
                onClick={() => onDismissSuggestion(suggestion.id)}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                title="Dismiss"
              >
                <X className="w-4 h-4" />
              </button>
              <button
                onClick={() => onApplySuggestion(suggestion)}
                className="px-3 py-1.5 bg-spark-50 hover:bg-spark-100 text-spark-700 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5"
              >
                <Check className="w-3 h-3" />
                Apply
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};