'use client';

import React, { useState } from 'react';
import SoundButton from '@/components/SoundButton';
import { useAudioEngine } from '@/hooks/use-audio-engine';
import { useSoundboardStore, type SoundConfig } from '@/hooks/use-soundboard-store';
import SettingsModal from '@/components/SettingsModal';
import AppConfigModal from '@/components/AppConfigModal';
import ConfirmDeleteModal from '@/components/ConfirmDeleteModal';
import Clock from '@/components/Clock';
import { Edit3, Plus, Trash2, Settings } from 'lucide-react';

export default function Home() {
  const { projects, currentProject, settings, isLoading, updateSound, addScene, deleteScene, updateSceneName, addSound, removeSound, updateSettings, createProject, switchProject, renameProject, deleteProject } = useSoundboardStore();
  const [activeSceneId, setActiveSceneId] = useState<string | null>(null);
  const { toggleSound, stopAll, playingIds, preloadSound } = useAudioEngine(settings?.masterVolume || 1, settings?.stopAllFadeOut ?? 1.5);
  
  const [isEditMode, setIsEditMode] = useState(false);
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [isDeleteProjectModalOpen, setIsDeleteProjectModalOpen] = useState(false);
  const [editingSound, setEditingSound] = useState<SoundConfig | null>(null);

  const scenes = currentProject?.scenes || [];
  const activeScene = (activeSceneId ? scenes.find((s) => s.id === activeSceneId) : scenes[0]) || scenes[0];
  const currentSounds = activeScene?.sounds || [];

  // Preload all sounds in the current project
  React.useEffect(() => {
    if (!isLoading && currentProject) {
        currentProject.scenes.forEach(scene => {
            scene.sounds.forEach(sound => {
                if (sound.audioUrl) {
                    preloadSound(sound.audioUrl);
                }
            });
        });
    }
  }, [currentProject, isLoading, preloadSound]);

  // Initialize active scene ID when scenes load or switch projects
  React.useEffect(() => {
      if (!isLoading && scenes.length > 0) {
          if (!activeSceneId || !scenes.find(s => s.id === activeSceneId)) {
             setTimeout(() => setActiveSceneId(scenes[0].id), 0);
          }
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentProject?.id, isLoading]);

  const handleSoundClick = (sound: SoundConfig) => {
    if (isEditMode) {
      setEditingSound(sound);
    } else {
      if (sound.audioUrl) {
         toggleSound(sound.id, sound.audioUrl, sound.loop, sound.fadeIn, sound.fadeOut, sound.volume);
      }
    }
  };

  const handleSaveSound = (updates: Partial<SoundConfig>) => {
    if (editingSound && activeScene?.id) {
      updateSound(activeScene.id, editingSound.id, updates);
    }
  };

  const handleMasterStop = () => {
    stopAll();
  };

  if (isLoading) {
      return (
          <div className="flex items-center justify-center h-screen w-screen bg-[#09090b] text-zinc-500 font-mono">
              INITIALIZING AUDIO ENGINE...
          </div>
      );
  }

  return (
    <div className="flex flex-col h-screen w-full overflow-hidden bg-[#09090b] text-zinc-100 select-none touch-manipulation font-sans">
      {/* Header / Navigation */}
      <header className="flex-none bg-[#18181b] border-b border-zinc-800 shadow-lg z-10 flex flex-col pt-3 sm:py-3 relative">
        <div className="flex justify-between items-center px-4 sm:px-6 mb-3 sm:mb-4">
          {/* Top left: Project */}
          <div className="flex items-center gap-3">
             <div className="flex flex-col text-left">
               <span className="text-[10px] font-bold tracking-[0.2em] text-zinc-500 uppercase">Project</span>
               {isEditMode ? (
                   <div className="flex items-center gap-2">
                      <input
                        value={currentProject?.name || ''}
                        onChange={(e) => currentProject && renameProject(currentProject.id, e.target.value)}
                        className="text-lg font-bold bg-zinc-800 text-white outline-none border-b-2 border-emerald-500 w-32 sm:w-40"
                      />
                      {projects.length > 1 && (
                          <button onClick={() => setIsDeleteProjectModalOpen(true)} className="text-red-500 hover:text-red-400">
                              <Trash2 size={16} />
                          </button>
                      )}
                   </div>
               ) : (
                  <select
                     value={currentProject?.id || ''}
                     onChange={(e) => {
                        if (e.target.value === '__new__') {
                            createProject('New Project');
                        } else {
                            switchProject(e.target.value);
                        }
                     }}
                     className="text-lg font-bold text-zinc-200 tracking-tight whitespace-nowrap bg-transparent outline-none cursor-pointer hover:text-white"
                  >
                     {projects.map(p => (
                         <option key={p.id} value={p.id} className="text-zinc-900">{p.name}</option>
                     ))}
                     <option value="__new__" className="text-emerald-600 font-bold">+ New Project</option>
                  </select>
               )}
             </div>
          </div>

          {/* Top right: Edit, Settings, Time, Master Stop */}
          <div className="flex items-center gap-1 sm:gap-4 flex-none">
            <div className="hidden lg:flex flex-col items-end mr-2">
              <span className="text-[10px] font-bold text-zinc-500 uppercase">Current Time</span>
              <Clock />
            </div>

            <div className="hidden md:flex flex-col items-center mx-2">
              <span className="text-[10px] font-bold text-zinc-500 uppercase mb-1">Master Vol</span>
              <input 
                  type="range" 
                  min="0" 
                  max="1" 
                  step="0.01" 
                  value={settings?.masterVolume || 1} 
                  onChange={(e) => updateSettings({ masterVolume: parseFloat(e.target.value) })} 
                  className="w-20 lg:w-32 h-1.5 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-emerald-500" 
              />
            </div>

            <button 
               onClick={() => setIsEditMode(!isEditMode)}
               className={`hidden sm:flex px-4 py-1.5 rounded-md text-sm font-medium transition-colors items-center gap-2 ${isEditMode ? 'bg-amber-600/20 text-amber-500 border border-amber-600/50' : 'text-zinc-400 hover:bg-zinc-800'}`}
            >
              <Edit3 size={16} />
              {isEditMode ? 'DONE' : 'EDIT'}
            </button>
            <button 
               onClick={() => setIsEditMode(!isEditMode)}
               className={`sm:hidden p-2 rounded-md transition-colors flex items-center justify-center ${isEditMode ? 'bg-amber-600/20 text-amber-500 border border-amber-600/50' : 'text-zinc-400 hover:bg-zinc-800'}`}
            >
              <Edit3 size={16} />
            </button>

            <button 
               onClick={() => setIsConfigOpen(true)}
               className="p-2 sm:px-3 sm:py-1.5 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors flex items-center justify-center"
               title="Global Settings"
            >
              <Settings size={16} />
            </button>

            <button
               onClick={handleMasterStop}
               className="h-8 sm:h-10 px-3 sm:px-6 ml-1 sm:ml-2 bg-red-600 hover:bg-red-700 text-white rounded-md shadow-[0_0_15px_rgba(220,38,38,0.4)] flex items-center justify-center transition-all border border-red-500 group active:scale-95"
            >
               <span className="text-xs sm:text-sm font-black tracking-widest uppercase flex items-center gap-1 sm:gap-2">
                 <svg className="w-3 h-3 sm:w-4 sm:h-4 fill-current" viewBox="0 0 24 24"><rect width="18" height="18" x="3" y="3" rx="2"/></svg>
                 <span className="hidden sm:inline">Master </span>Stop
               </span>
            </button>
          </div>
        </div>

        {/* Bottom: Tabs */}
        <div className="flex items-center w-full overflow-x-auto no-scrollbar mask-fade-edges px-4 sm:px-6 pb-3 sm:pb-0">
          <nav className="flex gap-1 bg-black/40 p-1 rounded-lg border border-zinc-800 flex-nowrap min-w-max">
            {scenes.map((scene) => (
              <div key={scene.id} className="flex relative group flex-none">
                {isEditMode && (activeSceneId === scene.id || (!activeSceneId && scene.id === activeScene.id)) ? (
                  <input
                     value={scene.name}
                     onChange={(e) => updateSceneName(scene.id, e.target.value)}
                     className="px-4 py-1.5 rounded-md text-sm font-medium bg-zinc-700 text-white outline-none border-b-2 border-emerald-500 w-32"
                     autoFocus
                  />
                ) : (
                  <button
                    onClick={() => setActiveSceneId(scene.id)}
                    className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                      (activeSceneId === scene.id) || (!activeSceneId && scene.id === activeScene.id)
                        ? 'bg-zinc-700 text-white'
                        : 'text-zinc-400 hover:bg-zinc-800'
                    }`}
                  >
                    {scene.name.toUpperCase()}
                  </button>
                )}
                {isEditMode && scenes.length > 5 && (
                    <button 
                        onClick={() => deleteScene(scene.id)}
                        className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity z-10"
                    >
                        <XIcon size={12} />
                    </button>
                )}
              </div>
            ))}
            {isEditMode && (
                <button onClick={addScene} className="px-3 py-1.5 rounded-md text-emerald-400 text-sm font-medium hover:bg-zinc-800 transition-colors flex items-center flex-none">
                  <Plus size={16} />
                </button>
            )}
          </nav>
        </div>
      </header>

      {/* Main Content Area - Grid */}
      <main className={`flex-1 p-4 overflow-y-auto no-scrollbar ${isEditMode ? 'bg-[#09090b] border-4 border-amber-500/20 shadow-[inset_0_0_50px_rgba(245,158,11,0.05)]' : 'bg-[#09090b]'}`}>
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 sm:gap-3 auto-rows-[100px] sm:auto-rows-[120px]">
          {currentSounds.map((sound, index) => (
            <div key={sound.id} className={`relative ${isEditMode ? 'h-full' : 'h-full'}`}>
                <SoundButton
                  id={`${index + 1}`}
                  title={sound.title}
                  color={sound.color}
                  isPlaying={playingIds.has(sound.id)}
                  onClick={() => handleSoundClick(sound)}
                />
                {!sound.audioUrl && (
                     <div className="absolute top-2 right-2 flex gap-1 pointer-events-none opacity-50">
                        <span className="w-1.5 h-1.5 rounded-full bg-zinc-600"></span>
                     </div>
                )}
                {isEditMode && (
                    <>
                        <div className="absolute inset-0 bg-amber-500/10 pointer-events-none rounded-r border-2 border-dashed border-amber-500/30 flex items-center justify-center">
                            <Edit3 className="text-amber-500/50 w-8 h-8" />
                        </div>
                        <button 
                            onClick={(e) => { e.stopPropagation(); if (activeScene?.id) removeSound(activeScene.id, sound.id); }}
                            className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full p-1 shadow-lg hover:bg-red-500 transition-colors z-10"
                        >
                            <XIcon size={14} />
                        </button>
                    </>
                )}
            </div>
          ))}
          {isEditMode && (
              <button
                 onClick={() => activeScene?.id && addSound(activeScene.id)}
                 className="flex flex-col items-center justify-center h-full min-h-[120px] bg-zinc-900 border-2 border-dashed border-zinc-700 rounded-xl hover:border-emerald-500 hover:bg-zinc-800 transition-colors text-zinc-500 hover:text-emerald-400"
              >
                  <Plus size={32} />
                  <span className="text-xs font-bold mt-2 uppercase tracking-widest">Add Pad</span>
              </button>
          )}
        </div>
      </main>

      {settings?.showDiagnosticFooter && (
        <footer className="flex-none h-10 bg-[#121214] border-t border-zinc-800 flex items-center justify-between px-6">
          <div className="flex items-center gap-4 text-[10px] font-mono text-zinc-500">
            <span className="text-emerald-500 flex items-center gap-1 hidden sm:flex">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              ENGINE CONNECTED
            </span>
            <span className="hidden sm:inline">BUFFER: 512 SAMPLES</span>
            <span>LATENCY: 12ms</span>
          </div>
          <div className="text-[10px] font-mono text-zinc-600">
            SOUNDBOARD OS v1.2.4 | BUILD #4829 {isEditMode && ' | EDIT MODE ACTIVE'}
          </div>
        </footer>
      )}

      <SettingsModal 
         key={editingSound?.id || 'none'}
         isOpen={!!editingSound}
         onClose={() => setEditingSound(null)}
         sound={editingSound}
         onSave={handleSaveSound}
      />
      
      {settings && (
        <AppConfigModal 
          isOpen={isConfigOpen}
          onClose={() => setIsConfigOpen(false)}
          settings={settings}
          onUpdate={updateSettings}
        />
      )}

      <ConfirmDeleteModal
        isOpen={isDeleteProjectModalOpen}
        onClose={() => setIsDeleteProjectModalOpen(false)}
        onConfirm={() => currentProject && deleteProject(currentProject.id)}
        title="Delete Project"
        message={`Are you sure you want to delete the project "${currentProject?.name}"? This action cannot be undone.`}
      />
    </div>
  );
}

// simple inline icon
function XIcon({size}: {size: number}) {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>;
}
