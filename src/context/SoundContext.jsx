import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

const SoundContext = createContext({ enabled: false, toggle: () => {}, play: () => {} });
const STORAGE_KEY = 'uzofin-sound';

const SOUNDS = {
  click: [[520, 0, 0.09, 0.07], [780, 0.04, 0.12, 0.05]],
  hover: [[900, 0, 0.05, 0.012]],
  welcome: [[392, 0, 0.5, 0.05], [523, 0.12, 0.5, 0.05], [784, 0.24, 0.8, 0.04]],
};

const readPreference = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off';
  } catch {
    return true;
  }
};

export function SoundProvider({ children }) {
  const [enabled, setEnabled] = useState(readPreference);
  const audio = useRef(null);
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;

  const play = useCallback((name, force = false) => {
    if (!force && !enabledRef.current) return;
    const ctx = audio.current;
    if (!ctx || ctx.state !== 'running') return;
    SOUNDS[name].forEach(([freq, start, length, volume]) => {
      const t = ctx.currentTime + start;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(volume, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + length + 0.02);
    });
  }, []);

  useEffect(() => {
    const unlock = async () => {
      window.removeEventListener('pointerup', unlock);
      window.removeEventListener('keydown', unlock);
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx || audio.current) return;
      try {
        audio.current = new Ctx();
        await audio.current.resume();
        play('welcome');
      } catch {
        audio.current = null;
      }
    };
    window.addEventListener('pointerup', unlock);
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('pointerup', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [play]);

  useEffect(() => {
    const isControl = (e) => e.target instanceof Element && e.target.closest('a, button');
    const onClick = (e) => isControl(e) && play('click');
    const onOver = (e) => {
      const el = isControl(e);
      if (e.pointerType === 'mouse' && el && !el.contains(e.relatedTarget)) play('hover');
    };
    document.addEventListener('click', onClick);
    document.addEventListener('pointerover', onOver);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('pointerover', onOver);
    };
  }, [play]);

  const toggle = useCallback(() => {
    const next = !enabledRef.current;
    setEnabled(next);
    if (next) play('click', true);
    try {
      localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off');
    } catch {
    }
  }, [play]);

  const value = useMemo(() => ({ enabled, toggle, play }), [enabled, toggle, play]);
  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

export const useSound = () => useContext(SoundContext);
