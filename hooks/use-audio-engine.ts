import { useRef, useEffect, useCallback, useState } from 'react';

// Cache decoded audio buffers to prevent re-fetching/re-decoding
const audioBufferCache = new Map<string, AudioBuffer>();

interface PlayoutContext {
  source: AudioBufferSourceNode;
  gainNode: GainNode;
  url: string;
  fadeOut: number;
}

export function useAudioEngine(masterVolume: number = 1, stopAllFadeOut: number = 1.5) {
  const audioContextRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const activePlayoutsRef = useRef<Map<string, PlayoutContext>>(new Map());
  const [playingIds, setPlayingIds] = useState<Set<string>>(new Set());

  // Initialize AudioContext lazily (Wait for user interaction if needed)
  useEffect(() => {
    if (!audioContextRef.current) {
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        audioContextRef.current = ctx;
        const masterGain = ctx.createGain();
        masterGain.connect(ctx.destination);
        masterGain.gain.value = masterVolume;
        masterGainRef.current = masterGain;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Intentional empty deps to run once

  // Update master volume when it changes
  useEffect(() => {
     if (masterGainRef.current && audioContextRef.current) {
          masterGainRef.current.gain.setTargetAtTime(masterVolume, audioContextRef.current.currentTime, 0.1);
     }
  }, [masterVolume]);

  const getAudioBuffer = async (url: string) => {
    if (audioBufferCache.has(url)) {
      return audioBufferCache.get(url)!;
    }
    try {
      const response = await fetch(url);
      if (!response.ok) {
          throw new Error(`Failed to fetch audio from ${url}`);
      }
      const arrayBuffer = await response.arrayBuffer();
      if (!audioContextRef.current) return null;
      const audioBuffer = await audioContextRef.current.decodeAudioData(arrayBuffer);
      audioBufferCache.set(url, audioBuffer);
      return audioBuffer;
    } catch (error) {
      console.warn("Could not load audio source, maybe missing URL?", error);
      return null;
    }
  };

  const preloadSound = useCallback(async (url: string) => {
    return await getAudioBuffer(url);
  }, []);

  const stopSound = useCallback((id: string, overrideFadeOut?: number) => {
    const playout = activePlayoutsRef.current.get(id);
    const ctx = audioContextRef.current;
    if (playout && ctx) {
      const { source, gainNode, fadeOut } = playout;
      const currentTime = ctx.currentTime;
      const fadeDuration = overrideFadeOut !== undefined ? overrideFadeOut : fadeOut;
      
      try {
          gainNode.gain.cancelScheduledValues(currentTime);
          gainNode.gain.setValueAtTime(gainNode.gain.value, currentTime);
          
          const stopTime = currentTime + (fadeDuration > 0 ? fadeDuration : 0.05);
          gainNode.gain.linearRampToValueAtTime(0, stopTime);
          
          try {
              source.stop(stopTime);
          } catch (e) {
              // Source might already be stopped
          }
      } catch (e) {
          console.error("Error setting fade out", e);
      }

      activePlayoutsRef.current.delete(id);
      setPlayingIds(prev => {
          const next = new Set(prev);
          next.delete(id);
          return next;
      });
    }
  }, []);

  const playSound = useCallback(async (id: string, url: string, loop: boolean = false, fadeIn: number = 0, fadeOut: number = 1.5, volume: number = 1) => {
    const ctx = audioContextRef.current;
    if (!ctx) return;
    
    // Resume context if suspended (browser autoplay policy requires user interaction)
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    try {
      const buffer = await getAudioBuffer(url);
      if (!buffer) return;

      // Stop existing for this ID if any
      const existing = activePlayoutsRef.current.get(id);
      if (existing) {
        stopSound(id, 0); // Stop immediately if we are restarting it
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = loop;

      const gainNode = ctx.createGain();
      if (fadeIn > 0) {
          gainNode.gain.setValueAtTime(0, ctx.currentTime);
          gainNode.gain.linearRampToValueAtTime(volume, ctx.currentTime + fadeIn);
      } else {
          gainNode.gain.setValueAtTime(volume, ctx.currentTime);
      }

      source.connect(gainNode);
      if (masterGainRef.current) {
          gainNode.connect(masterGainRef.current);
      } else {
          gainNode.connect(ctx.destination);
      }

      source.start();

      activePlayoutsRef.current.set(id, { source, gainNode, url, fadeOut });
      
      setPlayingIds(prev => {
        const next = new Set(prev);
        next.add(id);
        return next;
      });

      source.onended = () => {
        // Only clean up if the exact same source ended (prevents race conditions)
        const current = activePlayoutsRef.current.get(id);
        if (current && current.source === source) {
            activePlayoutsRef.current.delete(id);
            setPlayingIds(prev => {
              const next = new Set(prev);
              next.delete(id);
              return next;
            });
        }
      };

    } catch (e) {
      console.error("Failed to play sound", e);
    }
  }, [stopSound]);

  const stopAll = useCallback(() => {
    const ctx = audioContextRef.current;
    if (!ctx) return;
    const currentTime = ctx.currentTime;

    activePlayoutsRef.current.forEach((playout, id) => {
      const { source, gainNode } = playout;
      try {
          gainNode.gain.cancelScheduledValues(currentTime);
          gainNode.gain.setValueAtTime(gainNode.gain.value, currentTime);
          
          const stopTime = currentTime + (stopAllFadeOut > 0 ? stopAllFadeOut : 0.05);
          gainNode.gain.linearRampToValueAtTime(0, stopTime);
          
          try {
              source.stop(stopTime);
          } catch (e) {}
      } catch (e) {
          console.error(`Error stopping sound ${id}`, e);
      }
    });
    activePlayoutsRef.current.clear();
    setPlayingIds(new Set());
  }, [stopAllFadeOut]);

  const toggleSound = useCallback((id: string, url: string, loop: boolean = false, fadeIn: number = 0, fadeOut: number = 1.5, volume: number = 1) => {
      if (activePlayoutsRef.current.has(id)) {
          stopSound(id);
      } else {
          playSound(id, url, loop, fadeIn, fadeOut, volume);
      }
  }, [playSound, stopSound]);

  return { toggleSound, stopAll, playingIds, preloadSound };
}
