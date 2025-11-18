import React, { useState, useRef } from 'react';
import { X, Upload, Sparkles, FileText, Loader2 } from 'lucide-react';
import { FileAttachment } from '../types';

interface DraftingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDraft: (prompt: string, files: FileAttachment[]) => void;
  isGenerating: boolean;
}

export const DraftingModal: React.FC<DraftingModalProps> = ({ isOpen, onClose, onDraft, isGenerating }) => {
  const [prompt, setPrompt] = useState('');
  const [files, setFiles] = useState<FileAttachment[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      (Array.from(e.target.files) as File[]).forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64String = reader.result as string;
          setFiles(prev => [...prev, {
            name: file.name,
            type: file.type,
            data: base64String
          }]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim()) {
      onDraft(prompt, files);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden border border-slate-100">
        <div className="p-6 bg-gradient-to-r from-spark-50 to-white border-b border-slate-100 flex justify-between items-center">
          <div className="flex items-center gap-2 text-spark-900">
            <Sparkles className="w-5 h-5 text-spark-500" />
            <h2 className="font-serif text-xl font-medium">Start with Magic</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">What would you like to write?</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="E.g. Write a blog post about the future of sustainable gardening based on these notes..."
              className="w-full h-32 p-4 rounded-xl border border-slate-200 focus:border-spark-500 focus:ring-2 focus:ring-spark-200 outline-none resize-none text-slate-700 leading-relaxed transition-all"
              autoFocus
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-slate-700">Attachments (Context)</label>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-sm text-spark-600 hover:text-spark-700 font-medium flex items-center gap-1"
              >
                <Upload className="w-4 h-4" />
                Add File
              </button>
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                multiple
                accept="image/*,application/pdf,text/plain"
                onChange={handleFileChange}
              />
            </div>
            
            {files.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {files.map((file, idx) => (
                  <div key={idx} className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-600">
                    <FileText className="w-4 h-4 text-slate-400" />
                    <span className="truncate max-w-[150px]">{file.name}</span>
                    <button 
                      type="button" 
                      onClick={() => removeFile(idx)} 
                      className="text-slate-400 hover:text-red-500"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl text-slate-600 hover:bg-slate-50 font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!prompt.trim() || isGenerating}
              className={`px-6 py-2.5 rounded-xl bg-spark-500 hover:bg-spark-600 text-white font-medium shadow-lg shadow-spark-500/20 flex items-center gap-2 transition-all ${isGenerating ? 'opacity-70 cursor-not-allowed' : 'hover:-translate-y-0.5'}`}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Dreaming...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Draft with Gemini
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};