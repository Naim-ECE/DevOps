'use client';
import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useApp } from './Providers';

export default function FriendsPanel({ roomCode }) {
  const { user, socket, notify } = useApp();
  const [tab, setTab] = useState('friends');
  const [data, setData] = useState({ friends: [], incoming: [], outgoing: [] });
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => api('/api/friends').then(setData).catch(() => {}), []);
  useEffect(() => {
    load();
    if (!socket) return;
    socket.on('friends:update', load);
    socket.on('presence', load);
    return () => { socket.off('friends:update', load); socket.off('presence', load); };
  }, [socket, load]);

  const add = async (e) => {
    e.preventDefault();
    if (!q.trim()) return;
    setBusy(true);
    try { const r = await api('/api/friends/request', { method: 'POST', body: { query: q } }); notify(r.message, 'ok'); setQ(''); load(); }
    catch (err) { notify(err.message, 'err'); }
    setBusy(false);
  };
  const act = async (fn) => { try { await fn(); load(); } catch (err) { notify(err.message, 'err'); } };
  const invite = (f) => socket.emit('friend:invite', { friendId: f.id, code: roomCode }, (r) => notify(r?.error || `Invite sent to ${f.username}`, r?.error ? 'err' : 'ok'));
  const copy = () => { navigator.clipboard?.writeText(user.friend_code); notify('Friend code copied', 'ok'); };

  return (
    <aside className="glass panel">
      <div className="tabs">
        {[['friends', `Friends ${data.friends.length}`], ['requests', `Requests ${data.incoming.length}`], ['add', 'Add']].map(([id, label]) => (
          <button key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>

      {tab === 'friends' && (
        <ul className="list">
          {data.friends.length === 0 && <li className="empty">No friends yet. Share your code or add someone in the Add tab.</li>}
          {data.friends.map((f) => (
            <li key={f.id}>
              <span className={`dot ${f.online ? 'on' : ''}`} />
              <span className="grow">{f.username}<small>{f.online ? 'Online' : 'Offline'}</small></span>
              {roomCode && <button className="btn sm" disabled={!f.online} onClick={() => invite(f)}>Invite</button>}
              <button className="x" title="Remove friend" onClick={() => act(() => api(`/api/friends/${f.requestId}`, { method: 'DELETE' }))}>×</button>
            </li>
          ))}
        </ul>
      )}

      {tab === 'requests' && (
        <ul className="list">
          {data.incoming.length + data.outgoing.length === 0 && <li className="empty">No pending requests.</li>}
          {data.incoming.map((f) => (
            <li key={f.requestId}>
              <span className="grow">{f.username}<small>wants to be friends</small></span>
              <button className="btn sm" onClick={() => act(() => api(`/api/friends/${f.requestId}/accept`, { method: 'POST' }))}>Accept</button>
              <button className="x" onClick={() => act(() => api(`/api/friends/${f.requestId}`, { method: 'DELETE' }))}>×</button>
            </li>
          ))}
          {data.outgoing.map((f) => (
            <li key={f.requestId}>
              <span className="grow">{f.username}<small>waiting for reply</small></span>
              <button className="x" onClick={() => act(() => api(`/api/friends/${f.requestId}`, { method: 'DELETE' }))}>×</button>
            </li>
          ))}
        </ul>
      )}

      {tab === 'add' && (
        <div className="add">
          <p className="muted">Your friend code</p>
          <button className="code" onClick={copy} title="Copy">{user.friend_code}</button>
          <form onSubmit={add}>
            <input className="input" placeholder="Friend code or username" value={q} onChange={(e) => setQ(e.target.value)} />
            <button className="btn" disabled={busy}>Send request</button>
          </form>
        </div>
      )}
    </aside>
  );
}
