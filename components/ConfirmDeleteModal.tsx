import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
}

export default function ConfirmDeleteModal({ isOpen, onClose, onConfirm, title, message }: ConfirmDeleteModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-[#18181b] border border-red-900/50 shadow-2xl rounded-xl w-full max-w-sm overflow-hidden flex flex-col">
        <div className="p-6 flex flex-col items-center text-center gap-4">
          <div className="w-12 h-12 rounded-full bg-red-900/30 flex items-center justify-center text-red-500 mb-2">
            <AlertTriangle size={24} />
          </div>
          <h2 className="text-lg font-bold text-zinc-100">{title}</h2>
          <p className="text-sm text-zinc-400">{message}</p>
        </div>
        
        <div className="p-4 border-t border-zinc-800 bg-[#121214] flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors text-sm font-medium"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-md transition-colors text-sm font-bold shadow-md"
          >
            Delete Project
          </button>
        </div>
      </div>
    </div>
  );
}
