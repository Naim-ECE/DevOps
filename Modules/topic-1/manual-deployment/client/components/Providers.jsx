'use client';
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { io } from 'socket.io-client';
import { api, API } from '@/lib/api';
import { gameById } from '@/lib/games';
import { play } from './sound';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export default function Providers({ children }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [socket, setSocket] = useState(null);
  const [invites, setInvites] = useState([]);
  const [toast, setToast] = useState(null);

  const refresh = useCallback(async () => {
    if (!localStorage.getItem('nc_token')) { setUser(null); setReady(true); return null; }
    try {
      const d = await api('/api/me');
      setUser(d.user);
      setReady(true);
      return d;
    } catch (e) {
      if (/sign in|not found/i.test(e.message)) { localStorage.removeItem('nc_token'); setUser(null); }
      setReady(true);
      return null;
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  useEffect(() => {
    if (!user) { setSocket(null); return; }
    const s = io(API, { auth: { token: localStorage.getItem('nc_token') } });
    s.on('invite', (inv) => { play('notify'); setInvites((l) => [...l.filter((x) => x.code !== inv.code), inv]); });
    s.on('stats:update', () => refresh());
    setSocket(s);
    return () => { s.disconnect(); };
  }, [user?.id, refresh]); // eslint-disable-line react-hooks/exhaustive-deps

  const notify = useCallback((msg, kind = 'info') => {
    setToast({ msg, kind, k: Math.random() });
    setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    // one lightweight listener gives every button and link a click sound (game boards play their own sounds)
    const f = (e) => {
      const el = e.target.closest && e.target.closest('button,a,[role=tab]');
      if (!el || el.matches('.cell,.gcell,.hole,.c4col,.card3d,.pad,.rpsb,.moon,.snd')) return;
      play('click');
    };
    window.addEventListener('pointerdown', f, { capture: true, passive: true });
    return () => window.removeEventListener('pointerdown', f, { capture: true });
  }, []);

  const login = (token, u) => { localStorage.setItem('nc_token', token); setUser(u); };
  const logout = () => { localStorage.removeItem('nc_token'); setUser(null); router.push('/'); };

  return (
    <Ctx.Provider value={{ user, ready, socket, login, logout, refresh, notify }}>
      {children}
      <div className="invites">
        <AnimatePresence>
          {invites.map((inv) => (
            <motion.div key={inv.code} className="invite glass" initial={{ x: 380, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 380, opacity: 0 }}>
              <b>{inv.from.username}</b> invited you to <b>{gameById(inv.gameId)?.name}</b>
              <div className="row">
                <button className="btn sm" onClick={() => { setInvites((l) => l.filter((x) => x.code !== inv.code)); router.push(`/room/${inv.code}`); }}>Join game</button>
                <button className="btn sm ghost" onClick={() => setInvites((l) => l.filter((x) => x.code !== inv.code))}>Decline</button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <AnimatePresence>
        {toast && (
          <motion.div key={toast.k} className={`toast ${toast.kind}`} initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }}>
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>
    </Ctx.Provider>
  );
}
