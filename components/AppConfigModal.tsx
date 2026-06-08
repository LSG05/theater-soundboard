import React from 'react';
import { X } from 'lucide-react';
import type { AppSettings } from '@/hooks/use-soundboard-store';

interface AppConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdate: (updates: Partial<AppSettings>) => void;
}

export default function AppConfigModal({ isOpen, onClose, settings, onUpdate }: AppConfigModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-[#18181b] rounded-xl w-full max-w-md border border-zinc-800 shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-zinc-800">
          <h2 className="text-sm font-bold tracking-wider text-zinc-100">GLOBAL SETTINGS</h2>
          <button 
             onClick={onClose}
             className="p-1 round rounded hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-6 flex-1 overflow-y-auto">
          {/* Master Volume */}
          <div>
            <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-mono text-zinc-400 uppercase">Master Volume</label>
                <span className="text-xs font-mono text-zinc-500">{Math.round(settings.masterVolume * 100)}%</span>
            </div>
            <input 
                type="range" 
                min="0" 
                max="1" 
                step="0.01" 
                value={settings.masterVolume} 
                onChange={(e) => onUpdate({ masterVolume: parseFloat(e.target.value) })} 
                className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500" 
            />
          </div>
          
          <div className="flex gap-4">
              <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                      <label className="text-xs font-mono text-zinc-400 uppercase">Default Fade In</label>
                      <span className="text-xs font-mono text-zinc-500">{settings.defaultFadeIn}s</span>
                  </div>
                  <input 
                      type="range" 
                      min="0" 
                      max="10" 
                      step="0.5" 
                      value={settings.defaultFadeIn} 
                      onChange={(e) => onUpdate({ defaultFadeIn: parseFloat(e.target.value) })} 
                      className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500" 
                  />
              </div>
              <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                      <label className="text-xs font-mono text-zinc-400 uppercase">Default Fade Out</label>
                      <span className="text-xs font-mono text-zinc-500">{settings.defaultFadeOut}s</span>
                  </div>
                  <input 
                      type="range" 
                      min="0" 
                      max="10" 
                      step="0.5" 
                      value={settings.defaultFadeOut} 
                      onChange={(e) => onUpdate({ defaultFadeOut: parseFloat(e.target.value) })} 
                      className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-red-500" 
                  />
              </div>
          </div>
          
          <div className="pt-4 border-t border-zinc-800">
             <div className="flex items-center justify-between mb-2">
                 <label className="text-xs font-mono text-zinc-400 uppercase">Stop All Fade Out</label>
                 <span className="text-xs font-mono text-zinc-500">{settings.stopAllFadeOut}s</span>
             </div>
             <input 
                  type="range" 
                  min="0" 
                  max="10" 
                  step="0.5" 
                  value={settings.stopAllFadeOut} 
                  onChange={(e) => onUpdate({ stopAllFadeOut: parseFloat(e.target.value) })} 
                  className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-amber-500" 
              />
              <p className="text-[10px] text-zinc-500 mt-2 font-mono">
                 Determines the fade out duration when pressing the global STOP ALL button.
              </p>
          </div>

          <div className="pt-4 border-t border-zinc-800 flex items-center justify-between">
              <div>
                  <label className="block text-xs font-mono text-zinc-400 uppercase">Show Footer overlay</label>
                  <p className="text-[10px] text-zinc-500 mt-1 font-mono">
                     Show the diagnostic information at the bottom.
                  </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                      type="checkbox" 
                      className="sr-only peer" 
                      checked={settings.showDiagnosticFooter}
                      onChange={(e) => onUpdate({ showDiagnosticFooter: e.target.checked })}
                  />
                  <div className="w-9 h-5 bg-zinc-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500"></div>
              </label>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-800 bg-[#09090b] flex justify-end">
          <button 
             onClick={onClose}
             className="px-6 py-2 bg-zinc-800 hover:bg-zinc-700 text-white text-sm font-medium rounded-lg transition-colors"
          >
            CLOSE
          </button>
        </div>
      </div>
    </div>
  );
}
