'use client';
import { useEffect, useState } from 'react';
import { isMuted, setMuted, subscribe } from './sound';

export default function SoundToggle() {
  const [m, setM] = useState(false);
  useEffect(() => { setM(isMuted()); return subscribe(setM); }, []);
  return <button className="snd" aria-label={m ? 'Unmute sound' : 'Mute sound'} aria-pressed={m} onClick={() => setMuted(!m)}>{m ? '🔇' : '🔊'}</button>;
}
