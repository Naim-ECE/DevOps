'use client';
import Link from 'next/link';
import { useApp } from './Providers';

export default function Navbar() {
  const { user, logout } = useApp();
  return (
    <header className="nav">
      <Link href={user ? '/lobby' : '/'} className="logo">NEON<span>COAST</span></Link>
      {user && (
        <div className="nav-user">
          <div className="stat"><b>{user.wins}</b><span>wins</span></div>
          <div className="stat"><b>{user.losses}</b><span>losses</span></div>
          <div className="chip"><i>{user.username[0].toUpperCase()}</i>{user.username}</div>
          <button className="btn sm ghost" onClick={logout}>Sign out</button>
        </div>
      )}
    </header>
  );
}
