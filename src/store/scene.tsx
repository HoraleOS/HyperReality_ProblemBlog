import React, { createContext, useContext, useState } from 'react';
import type { SceneQuality } from '../features/three/config';

interface SceneState {
  activeSection: string;
  is3DEnabled: boolean;
  sceneQuality: SceneQuality;
  sceneStatus: 'loading' | 'ready' | 'error';
}

interface SceneContextType {
  state: SceneState;
  setActiveSection: (section: string) => void;
  set3DEnabled: (enabled: boolean) => void;
  setSceneQuality: (quality: SceneQuality) => void;
  setSceneStatus: (status: 'loading' | 'ready' | 'error') => void;
}

const SceneContext = createContext<SceneContextType | undefined>(undefined);

export const SceneProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<SceneState>({
    activeSection: 'hero',
    is3DEnabled: true,
    sceneQuality: 'high',
    sceneStatus: 'loading',
  });

  const setActiveSection = (activeSection: string) =>
    setState((prev) => ({ ...prev, activeSection }));
  const set3DEnabled = (is3DEnabled: boolean) => setState((prev) => ({ ...prev, is3DEnabled }));
  const setSceneQuality = (sceneQuality: SceneQuality) =>
    setState((prev) => ({ ...prev, sceneQuality }));
  const setSceneStatus = (sceneStatus: 'loading' | 'ready' | 'error') =>
    setState((prev) => ({ ...prev, sceneStatus }));

  return (
    <SceneContext.Provider
      value={{ state, setActiveSection, set3DEnabled, setSceneQuality, setSceneStatus }}
    >
      {children}
    </SceneContext.Provider>
  );
};

export function useScene() {
  const context = useContext(SceneContext);
  if (!context) {
    throw new Error('useScene must be used within a SceneProvider');
  }
  return context;
}
