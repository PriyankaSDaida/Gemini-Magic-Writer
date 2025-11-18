
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Menu, Plus, History, Edit3, Loader2, Save } from 'lucide-react';
import { DraftingModal } from './components/DraftingModal';
import { FloatingToolbar } from './components/FloatingToolbar';
import { Sidebar } from './components/Sidebar';
import { VersionHistoryModal } from './components/VersionHistoryModal';
import { draftContent, refineSelection, analyzeForSuggestions } from './services/gemini';
import { SelectionRange, Suggestion, FileAttachment, DocumentVersion } from './types';

function App() {
  // -- State --
  const [content, setContent] = useState<string>("");
  const [isDraftingOpen, setIsDraftingOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [selection, setSelection] = useState<SelectionRange | null>(null);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [versions, setVersions] = useState<DocumentVersion[]>([]);
  
  // Loading states
  const [isDrafting, setIsDrafting] = useState(false);
  const [isRefining, setIsRefining] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Refs
  const editorRef = useRef<HTMLDivElement>(null);
  const analysisTimeoutRef = useRef<number | null>(null);

  // -- Handlers --

  // 1. Selection Handling
  const handleSelectionChange = useCallback(() => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && !sel.isCollapsed) {
      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      // Only show if selection is inside editor
      if (editorRef.current?.contains(range.commonAncestorContainer)) {
        setSelection({
          text: sel.toString(),
          range: range.cloneRange(),
          rect: rect
        });
        return;
      }
    }
    setSelection(null);
  }, []);

  useEffect(() => {
    document.addEventListener('selectionchange', handleSelectionChange);
    // Also handle scroll to update float position if needed, though simple selectionchange usually sufficient for text
    return () => document.removeEventListener('selectionchange', handleSelectionChange);
  }, [handleSelectionChange]);


  // 2. Proactive Analysis (Debounced)
  const triggerAnalysis = useCallback((text: string) => {
    if (analysisTimeoutRef.current) {
      window.clearTimeout(analysisTimeoutRef.current);
    }

    analysisTimeoutRef.current = window.setTimeout(async () => {
      setIsAnalyzing(true);
      const newSuggestions = await analyzeForSuggestions(text);
      setSuggestions(newSuggestions);
      setIsAnalyzing(false);
    }, 3000); // Wait 3 seconds after typing stops
  }, []);

  const handleContentChange = (e: React.FormEvent<HTMLDivElement>) => {
    const newText = e.currentTarget.innerText;
    // Only update state occasionally or when needed to avoid caret jumping issues in contentEditable
    // We keep a ref mostly, but here we trigger analysis
    triggerAnalysis(newText);
  };

  // 3. Draft from scratch
  const handleDraft = async (prompt: string, files: FileAttachment[]) => {
    setIsDrafting(true);
    try {
      const text = await draftContent(prompt, files);
      // Simulate streaming effect roughly by setting content
      if (editorRef.current) {
        editorRef.current.innerText = text;
        triggerAnalysis(text);
      }
      setIsDraftingOpen(false);
      
      // Auto-save initial draft version
      const newVersion: DocumentVersion = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        name: "Initial Draft",
        content: text // Use text here as innerText was just set
      };
      setVersions([newVersion]);

    } catch (err) {
      alert("Failed to draft content. Please try again.");
    } finally {
      setIsDrafting(false);
    }
  };

  // 4. Refine / Inline Edit
  const handleRefine = async (instruction: string) => {
    if (!selection || !selection.range) return;
    
    setIsRefining(true);
    try {
      // Get context (whole text)
      const fullText = editorRef.current?.innerText || "";
      const refinedText = await refineSelection(selection.text, instruction, fullText);
      
      // Apply change to DOM
      selection.range.deleteContents();
      selection.range.insertNode(document.createTextNode(refinedText));
      
      // Clear selection
      window.getSelection()?.removeAllRanges();
      setSelection(null);
      
      // Trigger new analysis
      if(editorRef.current) triggerAnalysis(editorRef.current.innerText);

    } catch (err) {
      console.error(err);
      alert("Failed to refine text.");
    } finally {
      setIsRefining(false);
    }
  };

  // 5. Apply Suggestion
  const handleApplySuggestion = (suggestion: Suggestion) => {
    if (!editorRef.current) return;
    
    const currentHTML = editorRef.current.innerHTML;
    // Simple string replace - in production this needs robust range finding
    // For this demo, we assume the text hasn't changed drastically since analysis
    // A safer way is to search for the string
    if (editorRef.current.innerText.includes(suggestion.originalText)) {
       // Create a temporary range to replace
       // This is a naive replacement for the demo. 
       // Robust implementation requires tracking node offsets.
       const newText = editorRef.current.innerText.replace(suggestion.originalText, suggestion.suggestion);
       editorRef.current.innerText = newText;
       
       // Remove suggestion
       setSuggestions(prev => prev.filter(s => s.id !== suggestion.id));
    } else {
      alert("Could not find original text. It may have been edited.");
      setSuggestions(prev => prev.filter(s => s.id !== suggestion.id));
    }
  };

  // 6. Version History Handling
  const handleSaveVersion = () => {
    const currentContent = editorRef.current?.innerHTML || "";
    // Strip tags to check if empty
    if (!currentContent.replace(/<[^>]*>?/gm, '').trim()) {
      alert("Document is empty, nothing to save.");
      return;
    }

    const name = window.prompt("Name this version (e.g., 'Draft 2', 'Before Editing'):", `Version ${versions.length + 1}`);
    if (name === null) return; // Cancelled

    const newVersion: DocumentVersion = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      name: name || `Version ${versions.length + 1}`,
      content: currentContent
    };

    setVersions(prev => [...prev, newVersion]);
  };

  const handleRestoreVersion = (version: DocumentVersion) => {
    if (window.confirm(`Restore "${version.name}"? This will replace your current text.`)) {
        if (editorRef.current) {
            editorRef.current.innerHTML = version.content;
            // Trigger analysis on restored content
            triggerAnalysis(editorRef.current.innerText);
        }
        setIsHistoryOpen(false);
    }
  };

  return (
    <div className="flex h-screen bg-[#f9fafb]">
      
      {/* -- Main Area -- */}
      <div className="flex-1 flex flex-col relative h-full overflow-hidden">
        
        {/* Header */}
        <header className="h-16 border-b border-slate-200 bg-white/80 backdrop-blur-sm flex items-center justify-between px-6 shrink-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-spark-500 rounded-lg flex items-center justify-center text-white shadow-lg shadow-spark-500/30">
              <Edit3 className="w-4 h-4" />
            </div>
            <h1 className="font-serif font-bold text-slate-800 tracking-tight">Untitled Draft</h1>
            {isDrafting && <span className="text-xs text-spark-600 font-medium animate-pulse">Generating draft...</span>}
          </div>
          
          <div className="flex items-center gap-3">
             <button 
              onClick={handleSaveVersion}
              className="flex items-center gap-2 px-3 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors text-sm font-medium"
              title="Save Version"
            >
              <Save className="w-4 h-4" />
              <span className="hidden sm:inline">Save</span>
            </button>
            
            <button 
              onClick={() => setIsHistoryOpen(true)}
              className="flex items-center gap-2 px-3 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors text-sm font-medium"
              title="Version History"
            >
              <History className="w-4 h-4" />
              <span className="hidden sm:inline">History</span>
            </button>

            <div className="w-px h-6 bg-slate-200 mx-1"></div>

            <button 
              onClick={() => setIsDraftingOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-full text-sm font-medium transition-all hover:shadow-lg"
            >
              <Plus className="w-4 h-4" />
              <span>New Draft</span>
            </button>
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className={`p-2 rounded-full transition-colors ${isSidebarOpen ? 'bg-spark-50 text-spark-600' : 'hover:bg-slate-100 text-slate-500'}`}
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Editor Container */}
        <main className="flex-1 overflow-y-auto relative cursor-text" onClick={() => editorRef.current?.focus()}>
          <div className="max-w-3xl mx-auto py-12 px-8 min-h-[calc(100vh-4rem)]">
            
            {/* Floating Toolbar */}
            <FloatingToolbar 
              selection={selection} 
              onRefine={handleRefine}
              isRefining={isRefining}
            />

            {/* The Editor */}
            <div 
              ref={editorRef}
              contentEditable
              onInput={handleContentChange}
              className="editor-content font-serif text-lg leading-loose text-slate-800 outline-none min-h-[60vh]"
              suppressContentEditableWarning
            />

            {/* Empty State Hint */}
            {(!editorRef.current || editorRef.current.innerText.trim() === "") && !isDrafting && (
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none opacity-40">
                 <p className="font-serif italic text-slate-400 mb-2">"The scariest moment is always just before you start."</p>
                 <p className="text-sm text-slate-300 uppercase tracking-widest">Stephen King</p>
              </div>
            )}

          </div>
        </main>
      </div>

      {/* -- Right Sidebar -- */}
      {isSidebarOpen && (
        <aside className="shrink-0 z-20 h-full shadow-xl shadow-slate-200/50">
          <Sidebar 
            suggestions={suggestions}
            isAnalyzing={isAnalyzing}
            onApplySuggestion={handleApplySuggestion}
            onDismissSuggestion={(id) => setSuggestions(prev => prev.filter(s => s.id !== id))}
          />
        </aside>
      )}

      {/* -- Modals -- */}
      <DraftingModal 
        isOpen={isDraftingOpen} 
        onClose={() => setIsDraftingOpen(false)} 
        onDraft={handleDraft}
        isGenerating={isDrafting}
      />
      
      <VersionHistoryModal 
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        versions={versions}
        onRestore={handleRestoreVersion}
      />

    </div>
  );
}

export default App;
