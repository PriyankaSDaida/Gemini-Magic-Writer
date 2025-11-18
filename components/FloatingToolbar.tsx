import React, { useState, useEffect } from 'react';
import { Sparkles, ArrowRight, RefreshCw, AlignLeft, Smile, Wand2 } from 'lucide-react';
import { SelectionRange } from '../types';

interface FloatingToolbarProps {
  selection: SelectionRange | null;
  onRefine: (instruction: string) => void;
  isRefining: boolean;
}

export const FloatingToolbar: React.FC<FloatingToolbarProps> = ({ selection, onRefine, isRefining }) => {
  const [instruction, setInstruction] = useState('');
  const [showInput, setShowInput] = useState(false);

  // Reset state when selection changes
  useEffect(() => {
    if (!selection) {
      setShowInput(false);
      setInstruction('');
    }
  }, [selection]);

  if (!selection || !selection.rect) return null;

  // Calculate position (above the selection)
  const style: React.CSSProperties = {
    position: 'absolute',
    top: `${selection.rect.top + window.scrollY - 60}px`,
    left: `${selection.rect.left + window.scrollX}px`,
    zIndex: 40,
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (instruction.trim()) {
      onRefine(instruction);
    }
  };

  const quickActions = [
    { icon: RefreshCw, label: "Rephrase", prompt: "Rephrase this to be more concise and impactful." },
    { icon: AlignLeft, label: "Shorten", prompt: "Shorten this text while keeping the key meaning." },
    { icon: Smile, label: "Fix Tone", prompt: "Make the tone more friendly and approachable." },
  ];

  return (
    <div style={style} className="flex flex-col items-start animate-in fade-in zoom-in duration-200">
      <div className="bg-white rounded-xl shadow-xl border border-slate-200/60 p-1 flex items-center gap-1 backdrop-blur-xl">
        
        {isRefining ? (
           <div className="px-3 py-2 flex items-center gap-2 text-spark-600 font-medium text-sm">
             <RefreshCw className="w-4 h-4 animate-spin" />
             Refining...
           </div>
        ) : showInput ? (
          <form onSubmit={handleSubmit} className="flex items-center p-1">
             <div className="relative">
                <Sparkles className="w-4 h-4 text-spark-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  autoFocus
                  type="text"
                  value={instruction}
                  onChange={(e) => setInstruction(e.target.value)}
                  placeholder="Ask AI to edit..."
                  className="pl-9 pr-3 py-1.5 w-64 text-sm rounded-lg border-none focus:ring-0 bg-transparent outline-none text-slate-700 placeholder:text-slate-400"
                />
             </div>
             <button 
               type="submit" 
               className="p-1.5 bg-spark-500 text-white rounded-lg hover:bg-spark-600 transition-colors"
             >
               <ArrowRight className="w-4 h-4" />
             </button>
          </form>
        ) : (
          <>
             <button
               onClick={() => setShowInput(true)}
               className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-spark-50 text-slate-700 hover:text-spark-700 transition-colors text-sm font-medium"
             >
               <Wand2 className="w-4 h-4" />
               Ask Gemini
             </button>
             <div className="w-px h-4 bg-slate-200 mx-1"></div>
             {quickActions.map((action, i) => (
               <button
                 key={i}
                 onClick={() => onRefine(action.prompt)}
                 className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors relative group"
                 title={action.label}
               >
                 <action.icon className="w-4 h-4" />
               </button>
             ))}
          </>
        )}
      </div>
      {/* Little arrow pointer */}
      <div className="w-3 h-3 bg-white border-b border-r border-slate-200/60 transform rotate-45 translate-x-4 -translate-y-1.5 shadow-sm"></div>
    </div>
  );
};