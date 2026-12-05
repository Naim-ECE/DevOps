'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from './Providers';

export default function Navbar() {
  const { user, logout } = useApp();
  const pathname = usePathname();
  // Logo always goes to the home page; if already there, scroll back to the top.
  const onLogo = () => { if (pathname === '/') window.scrollTo({ top: 0, behavior: 'smooth' }); };
  return (
    <header className="nav">
      <Link href="/" className="logo" onClick={onLogo}>SOLO<span>SQUAD</span></Link>
      {user && (
        <div className="nav-user">
          <Link href="/lobby" className="btn sm ghost">Lobby</Link>
          <div className="stat"><b>{user.wins}</b><span>wins</span></div>
          <div className="stat"><b>{user.losses}</b><span>losses</span></div>
          <div className="chip"><i>{user.username[0].toUpperCase()}</i>{user.username}</div>
          <button className="btn sm ghost" onClick={logout}>Sign out</button>
        </div>
      )}
    </header>
  );
}
