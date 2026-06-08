import React, { useState } from 'react';
import { type SoundConfig, type SoundColor } from '@/hooks/use-soundboard-store';
import { X, Upload, Trash2 } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  sound: SoundConfig | null;
  onSave: (updates: Partial<SoundConfig>) => void;
}

const COLORS: { label: string; value: SoundColor; tailwindClass: string }[] = [
  { label: 'Gray', value: 'gray', tailwindClass: 'bg-zinc-700' },
  { label: 'Blue', value: 'blue', tailwindClass: 'bg-blue-600' },
  { label: 'Green', value: 'green', tailwindClass: 'bg-emerald-600' },
  { label: 'Yellow', value: 'yellow', tailwindClass: 'bg-amber-500' },
  { label: 'Purple', value: 'purple', tailwindClass: 'bg-purple-600' },
  { label: 'Red', value: 'red', tailwindClass: 'bg-red-600' },
];

export default function SettingsModal({ isOpen, onClose, sound, onSave }: SettingsModalProps) {
  const [title, setTitle] = useState(sound?.title || '');
  const [color, setColor] = useState<SoundColor>(sound?.color || 'gray');
  const [loop, setLoop] = useState(sound?.loop || false);
  const [fadeIn, setFadeIn] = useState<number>(sound?.fadeIn || 0);
  const [fadeOut, setFadeOut] = useState<number>(sound?.fadeOut || 1.5);
  const [volume, setVolume] = useState<number>(sound?.volume ?? 1);
  const [file, setFile] = useState<File | null>(null);

  if (!isOpen || !sound) return null;

  const handleSave = () => {
    onSave({
      title,
      color,
      loop,
      fadeIn,
      fadeOut,
      volume,
      ...(file ? { audioBlob: file } : {}), // only update if a new file was chosen
    });
    onClose();
  };

  const handleClearAudio = () => {
      onSave({
          audioBlob: undefined as any // will clear it via the store logic we set up by passing explicitly undefined or explicitly modifying it. Actually our store says 'if (updates.hasOwnProperty("audioBlob") && !updates.audioBlob)'
          // Let's rely on standard saving with null to clear.
      });
      // Wait, let's just make it null to clear
      onSave({ audioBlob: null as any });
      onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-[#18181b] border border-zinc-800 rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-zinc-800 bg-[#121214]">
          <h2 className="text-lg font-bold text-zinc-100 uppercase tracking-wider">Configure Pad</h2>
          <button onClick={onClose} className="p-1 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 flex flex-col gap-6">
          {/* Title */}
          <div>
            <label className="block text-xs font-mono text-zinc-400 uppercase mb-2">Pad Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-700 rounded-md px-4 py-2 text-zinc-100 focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500"
              placeholder="e.g. Thunder Crack"
              maxLength={20}
            />
          </div>

          {/* Color Picker */}
          <div>
            <label className="block text-xs font-mono text-zinc-400 uppercase mb-2">Display Color</label>
            <div className="flex gap-3">
              {COLORS.map((c) => (
                <button
                  key={c.value}
                  onClick={() => setColor(c.value)}
                  className={`w-10 h-10 rounded-md border-2 transition-all ${c.tailwindClass} ${
                    color === c.value ? 'border-white scale-110 shadow-[0_0_15px_rgba(255,255,255,0.3)]' : 'border-transparent opacity-80 hover:opacity-100'
                  }`}
                  aria-label={c.label}
                />
              ))}
            </div>
          </div>

          {/* Loop Toggle */}
          <div className="flex items-center justify-between">
            <label className="text-xs font-mono text-zinc-400 uppercase">Auto-Repeat (Loop)</label>
            <button
              onClick={() => setLoop(!loop)}
              className={`w-12 h-6 rounded-full p-1 transition-colors ${loop ? 'bg-emerald-600' : 'bg-zinc-700'}`}
            >
              <div className={`w-4 h-4 rounded-full bg-white transition-transform ${loop ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>

          <div className="flex gap-4">
              <div className="flex-1">
                  <label className="block text-xs font-mono text-zinc-400 uppercase mb-2">Fade In: {fadeIn}s</label>
                  <input 
                      type="range" 
                      min="0" 
                      max="10" 
                      step="0.5" 
                      value={fadeIn} 
                      onChange={(e) => setFadeIn(parseFloat(e.target.value))} 
                      className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500" 
                  />
              </div>
              <div className="flex-1">
                  <label className="block text-xs font-mono text-zinc-400 uppercase mb-2">Fade Out: {fadeOut}s</label>
                  <input 
                      type="range" 
                      min="0" 
                      max="10" 
                      step="0.5" 
                      value={fadeOut} 
                      onChange={(e) => setFadeOut(parseFloat(e.target.value))} 
                      className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-red-500" 
                  />
              </div>
          </div>

          {/* Volume Slider */}
          <div>
            <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-mono text-zinc-400 uppercase">Sound Volume</label>
                <span className="text-xs font-mono text-zinc-500">{Math.round(volume * 100)}%</span>
            </div>
            <input 
                type="range" 
                min="0" 
                max="1.5" 
                step="0.01" 
                value={volume} 
                onChange={(e) => setVolume(parseFloat(e.target.value))} 
                className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-blue-500" 
            />
          </div>

          {/* Audio File */}
          <div className="pt-4 border-t border-zinc-800">
             <label className="block text-xs font-mono text-zinc-400 uppercase mb-2">Audio Source</label>
             <div className="flex items-center gap-4">
                 <label className="flex-1 flex items-center justify-center p-4 border-2 border-dashed border-zinc-700 rounded-lg hover:border-zinc-500 hover:bg-zinc-800/50 cursor-pointer transition-colors group">
                    <input 
                        type="file" 
                        accept="audio/*" 
                        className="hidden" 
                        onChange={(e) => e.target.files && setFile(e.target.files[0])}
                    />
                    <div className="flex flex-col items-center gap-2 text-zinc-500 group-hover:text-zinc-300">
                        <Upload size={24} />
                        <span className="text-sm font-medium">
                            {file ? file.name : (sound.audioUrl ? 'Replace Audio File...' : 'Upload Audio File')}
                        </span>
                    </div>
                 </label>
                 {(sound.audioUrl || file) && (
                     <button 
                         onClick={handleClearAudio}
                         className="p-4 bg-red-900/20 text-red-500 border border-red-900/50 rounded-lg hover:bg-red-900/40 hover:text-red-400 transition-colors"
                         title="Clear Audio"
                     >
                         <Trash2 size={24} />
                     </button>
                 )}
             </div>
          </div>
        </div>

        <div className="p-4 border-t border-zinc-800 bg-[#121214] flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-6 py-2 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors text-sm font-medium"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-md transition-colors text-sm font-bold shadow-md"
          >
            SAVE CHANGES
          </button>
        </div>
      </div>
    </div>
  );
}
