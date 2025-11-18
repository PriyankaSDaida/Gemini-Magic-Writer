
import React from 'react';
import { X, RotateCcw, Calendar, Clock, FileClock } from 'lucide-react';
import { DocumentVersion } from '../types';

interface VersionHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  versions: DocumentVersion[];
  onRestore: (version: DocumentVersion) => void;
}

export const VersionHistoryModal: React.FC<VersionHistoryModalProps> = ({ isOpen, onClose, versions, onRestore }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-100 flex flex-col max-h-[80vh]">
        <div className="p-6 bg-white border-b border-slate-100 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-2 text-slate-800">
            <FileClock className="w-5 h-5 text-spark-500" />
            <h2 className="font-serif text-xl font-medium">Version History</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-4 space-y-3 bg-slate-50/50 flex-1">
          {versions.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <Clock className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No saved versions yet</p>
              <p className="text-xs mt-1">Save a version to capture your progress.</p>
            </div>
          ) : (
            [...versions].reverse().map((version) => (
              <div key={version.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all group">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-medium text-slate-800 text-sm">{version.name || "Untitled Version"}</h3>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(version.timestamp).toLocaleDateString()}
                      <span className="w-0.5 h-0.5 rounded-full bg-slate-300" />
                      <Clock className="w-3 h-3" />
                      {new Date(version.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </div>
                  </div>
                  <button
                    onClick={() => onRestore(version)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity px-3 py-1.5 bg-spark-50 text-spark-600 hover:bg-spark-100 rounded-lg text-xs font-medium flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Restore
                  </button>
                </div>
                <div className="text-xs text-slate-400 line-clamp-2 font-serif italic bg-slate-50 p-2 rounded border border-slate-100">
                  {version.content.replace(/<[^>]*>?/gm, '').trim() || "(Empty content)"} 
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
