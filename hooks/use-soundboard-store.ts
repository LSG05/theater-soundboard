import { useState, useEffect, useRef } from 'react';
import localforage from 'localforage';
import { v4 as uuidv4 } from 'uuid';

export type SoundColor = 'blue' | 'green' | 'yellow' | 'purple' | 'gray' | 'red';

export interface AppSettings {
  defaultFadeIn: number;
  defaultFadeOut: number;
  masterVolume: number;
  stopAllFadeOut: number;
  showDiagnosticFooter: boolean;
}

export interface SoundConfig {
  id: string; // unique id
  title: string;
  color: SoundColor;
  audioBlob?: Blob; // For local storage
  audioUrl?: string; // Blob URL for playback generated at runtime, or fallback external url
  loop: boolean;
  fadeIn: number;
  fadeOut: number;
  volume: number;
}

export interface SceneConfig {
  id: string;
  name: string;
  sounds: SoundConfig[];
}

export interface ProjectConfig {
  id: string;
  name: string;
  scenes: SceneConfig[];
}

const STORAGE_KEY = 'theater_soundboard_data'; // legacy
const PROJECTS_KEY = 'theater_soundboard_projects';
const CURRENT_PROJECT_ID_KEY = 'theater_soundboard_current_project_id';
const SETTINGS_KEY = 'theater_soundboard_settings';

const DEFAULT_SETTINGS: AppSettings = {
  defaultFadeIn: 0,
  defaultFadeOut: 1.5,
  masterVolume: 1,
  stopAllFadeOut: 1.5,
  showDiagnosticFooter: true,
};

const generateDefaultConfig = (settings = DEFAULT_SETTINGS): SceneConfig[] => {
  return Array.from({ length: 5 }).map((_, i) => ({
    id: uuidv4(),
    name: `Scene ${i + 1}`,
    sounds: Array.from({ length: 12 }).map((_, j) => ({
      id: uuidv4(),
      title: `Empty ${j + 1}`,
      color: 'gray',
      loop: false,
      fadeIn: settings.defaultFadeIn,
      fadeOut: settings.defaultFadeOut,
      volume: 1,
    })),
  }));
};

const generateDefaultProject = (id: string, name: string, settings = DEFAULT_SETTINGS): ProjectConfig => {
  return {
    id,
    name,
    scenes: generateDefaultConfig(settings),
  };
};

export function useSoundboardStore() {
  const [projects, setProjects] = useState<ProjectConfig[]>([]);
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);
  const projectsRef = useRef<ProjectConfig[]>([]);

  // Update ref whenever projects change
  useEffect(() => {
    projectsRef.current = projects;
  }, [projects]);

  useEffect(() => {
    async function loadData() {
      try {
        const storedSettings = await localforage.getItem<AppSettings>(SETTINGS_KEY);
        const currentSettings = { ...DEFAULT_SETTINGS, ...storedSettings };
        setSettings(currentSettings);

        let loadedProjects: ProjectConfig[] = [];
        const storedProjects = await localforage.getItem<ProjectConfig[]>(PROJECTS_KEY);
        
        if (storedProjects && storedProjects.length > 0) {
          loadedProjects = storedProjects;
        } else {
          // Attempt to load legacy scenes
          const legacyScenes = await localforage.getItem<SceneConfig[]>(STORAGE_KEY);
          if (legacyScenes && legacyScenes.length > 0) {
            loadedProjects = [{ id: uuidv4(), name: 'Imported Project', scenes: legacyScenes }];
          } else {
            loadedProjects = [generateDefaultProject(uuidv4(), 'New Project', currentSettings)];
          }
        }

        // Recreate Object URLs for blobls
        const restoredProjects = loadedProjects.map(proj => ({
          ...proj,
          scenes: proj.scenes.map(scene => ({
            ...scene,
            sounds: scene.sounds.map(sound => ({
              ...sound,
              volume: sound.volume ?? 1,
              audioUrl: sound.audioBlob ? URL.createObjectURL(sound.audioBlob) : sound.audioUrl
            }))
          }))
        }));

        setProjects(restoredProjects);

        const storedCurrentProjectId = await localforage.getItem<string>(CURRENT_PROJECT_ID_KEY);
        if (storedCurrentProjectId && restoredProjects.find(p => p.id === storedCurrentProjectId)) {
          setCurrentProjectId(storedCurrentProjectId);
        } else {
          setCurrentProjectId(restoredProjects[0].id);
        }
      } catch (e) {
        console.error('Failed to load soundboard data', e);
        const defaultProj = generateDefaultProject(uuidv4(), 'New Project', DEFAULT_SETTINGS);
        setProjects([defaultProj]);
        setCurrentProjectId(defaultProj.id);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();

    return () => {
        // Use the ref to get the latest projects for cleanup
        projectsRef.current.forEach(proj => {
            proj.scenes.forEach(scene => {
                scene.sounds.forEach(sound => {
                    if (sound.audioUrl && sound.audioUrl.startsWith('blob:')) {
                        URL.revokeObjectURL(sound.audioUrl);
                    }
                });
            });
        });
    }
  }, []);

  const updateSettings = async (updates: Partial<AppSettings>) => {
    const newSettings = { ...settings, ...updates };
    setSettings(newSettings);
    await localforage.setItem(SETTINGS_KEY, newSettings);
  };

  const saveProjects = async (newProjects: ProjectConfig[]) => {
    setProjects(newProjects);
    try {
      const storageProjects = newProjects.map(proj => ({
          ...proj,
          scenes: proj.scenes.map(scene => ({
              ...scene,
              sounds: scene.sounds.map(({audioUrl, ...rest}) => rest)
          }))
      }));
      await localforage.setItem(PROJECTS_KEY, storageProjects);
    } catch (e) {
      console.error('Failed to save soundboard data', e);
    }
  };

  const updateSound = async (sceneId: string, soundId: string, updates: Partial<SoundConfig>) => {
    const newProjects = projects.map(proj => {
      if (proj.id !== currentProjectId) return proj;
      return {
        ...proj,
        scenes: proj.scenes.map(scene => {
          if (scene.id !== sceneId) return scene;
          return {
            ...scene,
            sounds: scene.sounds.map(sound => {
              if (sound.id !== soundId) return sound;
              const updatedSound = { ...sound, ...updates };
              if (updates.audioBlob) {
                if (sound.audioUrl && sound.audioUrl.startsWith('blob:')) {
                    URL.revokeObjectURL(sound.audioUrl);
                }
                updatedSound.audioUrl = URL.createObjectURL(updates.audioBlob);
              } else if (updates.hasOwnProperty('audioBlob') && !updates.audioBlob) {
                if (sound.audioUrl && sound.audioUrl.startsWith('blob:')) {
                    URL.revokeObjectURL(sound.audioUrl);
                }
                updatedSound.audioBlob = undefined;
                updatedSound.audioUrl = undefined;
              }
              return updatedSound as SoundConfig;
            })
          };
        })
      };
    });
    await saveProjects(newProjects);
  };

  const addSound = async (sceneId: string) => {
      const newProjects = projects.map(proj => {
          if (proj.id !== currentProjectId) return proj;
          return {
              ...proj,
              scenes: proj.scenes.map(scene => {
                  if (scene.id !== sceneId) return scene;
                  return {
                      ...scene,
                      sounds: [
                          ...scene.sounds,
                          {
                              id: uuidv4(),
                              title: `Empty ${scene.sounds.length + 1}`,
                              color: 'gray',
                              loop: false,
                              fadeIn: settings.defaultFadeIn,
                              fadeOut: settings.defaultFadeOut,
                              volume: 1,
                          } as SoundConfig
                      ]
                  }
              })
          };
      });
      await saveProjects(newProjects);
  };
  
  const removeSound = async (sceneId: string, soundId: string) => {
      const newProjects = projects.map(proj => {
          if (proj.id !== currentProjectId) return proj;
          return {
              ...proj,
              scenes: proj.scenes.map(scene => {
                  if (scene.id !== sceneId) return scene;
                  const removedSound = scene.sounds.find(s => s.id === soundId);
                  if (removedSound && removedSound.audioUrl && removedSound.audioUrl.startsWith('blob:')) {
                      URL.revokeObjectURL(removedSound.audioUrl);
                  }
                  return {
                      ...scene,
                      sounds: scene.sounds.filter(s => s.id !== soundId)
                  }
              })
          };
      });
      await saveProjects(newProjects);
  };

  const addScene = async () => {
    const newProjects = projects.map(proj => {
        if (proj.id !== currentProjectId) return proj;
        const newScene: SceneConfig = {
          id: uuidv4(),
          name: `Scene ${proj.scenes.length + 1}`,
          sounds: Array.from({ length: 12 }).map((_, j) => ({
            id: uuidv4(),
            title: `Empty ${j + 1}`,
            color: 'gray',
            loop: false,
            fadeIn: settings.defaultFadeIn,
            fadeOut: settings.defaultFadeOut,
            volume: 1,
          })),
        };
        return {
            ...proj,
            scenes: [...proj.scenes, newScene]
        };
    });
    await saveProjects(newProjects);
  };

  const deleteScene = async (sceneId: string) => {
    const currentProj = projects.find(p => p.id === currentProjectId);
    if (!currentProj || currentProj.scenes.length <= 5) return;
    const newProjects = projects.map(proj => {
        if (proj.id !== currentProjectId) return proj;
        return {
            ...proj,
            scenes: proj.scenes.filter(s => s.id !== sceneId)
        };
    });
    await saveProjects(newProjects);
  };
  
  const updateSceneName = async (sceneId: string, newName: string) => {
      const newProjects = projects.map(proj => {
          if (proj.id !== currentProjectId) return proj;
          return {
              ...proj,
              scenes: proj.scenes.map(s => s.id === sceneId ? { ...s, name: newName} : s)
          };
      });
      await saveProjects(newProjects);
  }

  // --- Workspace / Project Management ---
  const createProject = async (name: string) => {
      const newProject = generateDefaultProject(uuidv4(), name, settings);
      const newProjects = [...projects, newProject];
      await saveProjects(newProjects);
      await switchProject(newProject.id);
  }

  const switchProject = async (id: string) => {
      setCurrentProjectId(id);
      await localforage.setItem(CURRENT_PROJECT_ID_KEY, id);
  }

  const renameProject = async (id: string, newName: string) => {
      const newProjects = projects.map(p => p.id === id ? { ...p, name: newName } : p);
      await saveProjects(newProjects);
  }

  const deleteProject = async (id: string) => {
      if (projects.length <= 1) return; // Must have at least one project
      const newProjects = projects.filter(p => p.id !== id);
      await saveProjects(newProjects);
      if (currentProjectId === id) {
          await switchProject(newProjects[0].id);
      }
  }

  return {
    projects,
    currentProject: projects.find(p => p.id === currentProjectId),
    settings,
    isLoading,
    updateSettings,
    updateSound,
    addSound,
    removeSound,
    addScene,
    deleteScene,
    updateSceneName,
    createProject,
    switchProject,
    renameProject,
    deleteProject
  };
}
