'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useApp } from './Providers';
import SoundToggle from './SoundToggle';

export default function Navbar() {
  const { user, logout } = useApp();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [pathname]);

  // Always lands on the home page: instant scroll-to-top if already there, otherwise navigate (hard reload as a safety net).
  const goHome = (e) => {
    e.preventDefault();
    setOpen(false);
    if (window.location.pathname === '/') { window.scrollTo({ top: 0, behavior: 'auto' }); return; }
    router.push('/');
    setTimeout(() => { if (window.location.pathname !== '/') window.location.assign('/'); }, 1200);
  };

  return (
    <header className="nav">
      <Link href="/" className="logo" aria-label="Solo Squad home" onClick={goHome}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo/emblem-512.webp" alt="Solo Squad" width="512" height="343" />
      </Link>
      <div className="nav-right">
        <SoundToggle />
        {user && (
          <>
            <div className="nav-user nav-desk">
              <Link href="/lobby" className="btn sm ghost">Lobby</Link>
              <div className="stat"><b>{user.wins}</b><span>wins</span></div>
              <div className="stat"><b>{user.losses}</b><span>losses</span></div>
              <div className="chip"><i>{user.username[0].toUpperCase()}</i>{user.username}</div>
              <button className="btn sm ghost" onClick={logout}>Sign out</button>
            </div>
            <div className="nav-mob">
              <button className="chip" aria-expanded={open} aria-label="Account menu" onClick={() => setOpen((o) => !o)}>
                <i>{user.username[0].toUpperCase()}</i><span className="caret">{open ? '▴' : '▾'}</span>
              </button>
              {open && (
                <>
                  <div className="nav-veil" onClick={() => setOpen(false)} />
                  <div className="nav-drop glass">
                    <b>{user.username}</b>
                    <div className="row" style={{ gap: '1.4rem' }}>
                      <div className="stat"><b>{user.wins}</b><span>wins</span></div>
                      <div className="stat"><b>{user.losses}</b><span>losses</span></div>
                    </div>
                    <Link href="/lobby" className="btn sm ghost">Lobby</Link>
                    <button className="btn sm" onClick={logout}>Sign out</button>
                  </div>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </header>
  );
}
