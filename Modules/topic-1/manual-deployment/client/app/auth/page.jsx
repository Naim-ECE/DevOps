'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '@/lib/api';
import { useApp } from '@/components/Providers';

export default function Auth() {
  const { user, ready, login } = useApp();
  const router = useRouter();
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ username: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (ready && user) router.replace('/lobby'); }, [ready, user, router]);

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      const d = await api(`/api/auth/${mode === 'login' ? 'login' : 'register'}`, { method: 'POST', body: f });
      login(d.token, d.user);
      router.push('/lobby');
    } catch (e2) { setErr(e2.message); }
    setBusy(false);
  };

  return (
    <main className="auth">
      <motion.div className="glass" initial={{ opacity: 0, y: 40, rotateX: -12 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ type: 'spring', damping: 18 }}>
        <AnimatePresence mode="wait">
          <motion.h2 key={mode} className="disp chrome" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
            {mode === 'login' ? 'Welcome back' : 'Join the city'}
          </motion.h2>
        </AnimatePresence>
        <form onSubmit={submit}>
          <input className="input" placeholder="Username" autoComplete="username" value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} required />
          <input className="input" type="password" placeholder="Password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required />
          {err && <div className="err">{err}</div>}
          <button className="btn" disabled={busy}>{busy ? 'Please wait' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
        </form>
        <div className="switch">
          {mode === 'login' ? 'New here? ' : 'Already have an account? '}
          <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setErr(''); }}>{mode === 'login' ? 'Create an account' : 'Sign in'}</button>
        </div>
      </motion.div>
    </main>
  );
}
