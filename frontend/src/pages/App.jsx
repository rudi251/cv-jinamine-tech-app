import React, { useEffect, useState } from 'react';
import './App.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000';

function saveToken(t){ localStorage.setItem('token', t); }
function loadToken(){ return localStorage.getItem('token'); }
function clearToken(){ localStorage.removeItem('token'); }

/* ---------- Header ---------- */
function Header({ user, onLogout }){
  return (
    <div className="header">
      <div className="header-logo">CV.JINAMINE.TECH</div>
      <div>
        {user ? (
          <>
            <span className="header-user">Halo, {user.name}</span>
            <button className="btn btn-danger" onClick={onLogout}>Logout</button>
          </>
        ) : null}
      </div>
    </div>
  );
}

/* ---------- Card ---------- */
function Card({ title, children }){
  return (
    <div className="card">
      <div className="card-title">{title}</div>
      <div>{children}</div>
    </div>
  );
}

/* ---------- App Root ---------- */
export default function App(){
  const [page, setPage] = useState('login');
  const [user, setUser] = useState(null);
  const [repairs, setRepairs] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const t = loadToken();
    if (t) {
      fetch(`${API}/api/repairs`, { headers: { Authorization: `Bearer ${t}` }})
        .then(r => r.json())
        .then(d => {
          if (Array.isArray(d)) {
            setUser(JSON.parse(atob(t.split('.')[1])));
            setRepairs(d);
            setPage('dashboard');
          } else {
            clearToken();
          }
        }).catch(() => {});
    }
  }, []);

  function handleLogout(){
    clearToken();
    setUser(null);
    setPage('login');
  }

  return (
    <div className="app">
      <Header user={user} onLogout={handleLogout} />
      <div className="container">
        {page === 'login' && <Login onLoggedIn={(u)=>{ setUser(u); setPage('dashboard'); }} />}
        {page === 'dashboard' && <Dashboard API={API} onNavigate={setPage} repairs={repairs} setRepairs={setRepairs} setSelected={setSelected} />}
        {page === 'create' && <CreateRepair API={API} onBack={()=>setPage('dashboard')} onCreated={()=>setPage('dashboard')} />}
        {page === 'history' && <History API={API} onBack={()=>setPage('dashboard')} setSelected={setSelected} setPage={setPage} />}
        {page === 'notifications' && <Notifications API={API} onBack={()=>setPage('dashboard')} />}
        {page === 'detail' && <Detail API={API} onBack={()=>setPage('dashboard')} selected={selected} />}
      </div>
    </div>
  );
}

/* ---------- Login Page ---------- */
function Login({ onLoggedIn }) {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name:'', identifier:'', phone:'', email:'', password:'' });
  const [error, setError] = useState('');

  function onChange(e){ setForm({ ...form, [e.target.name]: e.target.value }); }

  async function submit(e){
    e.preventDefault();
    setError('');
    try {
      if (isRegister){
        const res = await fetch(`${API}/api/auth/register`, {
          method:'POST', headers:{'Content-Type':'application/json'},
          body: JSON.stringify({ name: form.name, email: form.email || undefined, phone: form.phone || undefined, password: form.password })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Gagal daftar');
        saveToken(data.token); onLoggedIn(data.user);
      } else {
        const res = await fetch(`${API}/api/auth/login`, {
          method:'POST', headers:{'Content-Type':'application/json'},
          body: JSON.stringify({ identifier: form.identifier, password: form.password })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Gagal login');
        saveToken(data.token); onLoggedIn(data.user);
      }
    } catch (err){
      setError(err.message);
    }
  }

  return (
    <div className="login-page">
      <h2 className="welcome-text">SELAMAT DATANG DI</h2>
      <div className="company-name">CV.JINAMINE.TECH</div>
      
      <form onSubmit={submit} className="login-form">
        {isRegister ? (
          <>
            <label>Nama Lengkap</label>
            <input name="name" required value={form.name} onChange={onChange} className="input" />
            <label>Email</label>
            <input name="email" type="email" value={form.email} onChange={onChange} className="input" />
            <label>No. Handphone</label>
            <input name="phone" value={form.phone} onChange={onChange} className="input" />
            <label>Password</label>
            <input name="password" type="password" required value={form.password} onChange={onChange} className="input" />
          </>
        ) : (
          <>
            <label>Email / Nomor Handphone</label>
            <input name="identifier" required value={form.identifier} onChange={onChange} className="input" />
            <label>Password</label>
            <input name="password" type="password" required value={form.password} onChange={onChange} className="input" />
            <div className="forgot"><a href="#">Lupa password?</a></div>
          </>
        )}
        
        {error && <div className="error">{error}</div>}
        <button type="submit" className="btn">{isRegister ? 'Daftar' : 'Login'}</button>
      </form>

      <div className="switch">
        {isRegister ? (
          <a href="#" onClick={(e)=>{e.preventDefault(); setIsRegister(false)}}>Sudah punya akun? Masuk</a>
        ) : (
          <a href="#" onClick={(e)=>{e.preventDefault(); setIsRegister(true)}}>Belum punya akun? Daftar</a>
        )}
      </div>

      <div className="contact-info">
        sms :085798433331 · wa :085603739313 <br/>
        email: rudisusanto1489@gmail.com <br/>
        website: http://www.jinamine.tech.com <br/>
        office: komplek pondok sukasari asri blok.A22
      </div>
    </div>
  );
}

/* ---------- Dashboard Page ---------- */
function Dashboard({ API, onNavigate, repairs, setRepairs, setSelected }){
  const token = loadToken();
  useEffect(()=>{
    fetch(`${API}/api/repairs`, { headers:{ Authorization: `Bearer ${token}` }})
      .then(r=>r.json()).then(setRepairs).catch(()=>{});
  }, []);
  return (
    <div>
      <div className="grid-menu">
        <Card title="Buat Permintaan Perbaikan">
          <button className="btn" onClick={()=>onNavigate('create')}>Mulai</button>
        </Card>
        <Card title="Lihat Riwayat Perbaikan">
          <button className="btn" onClick={()=>onNavigate('history')}>Buka</button>
        </Card>
        <Card title="Notifikasi">
          <button className="btn" onClick={()=>onNavigate('notifications')}>Cek</button>
        </Card>
        <Card title="Hubungi Teknisi (WhatsApp)">
          <button className="btn" onClick={async ()=>{
            const r = await fetch(`${API}/api/whatsapp`);
            const d = await r.json();
            window.open(d.link, '_blank');
          }}>Chat</button>
        </Card>
      </div>
      <h3 className="section-title">Status Terakhir:</h3>
      {repairs.length === 0 ? <div>Belum ada data.</div> : (
        repairs.slice(0,1).map(r => (
          <Card key={r.id} title={r.machine_name}>
            <div>Status: <b>{r.status}</b></div>
            <div>Durasi: {r.duration_days} Hari</div>
            <div className="mt-8">
              <button className="btn" onClick={()=>{ setSelected(r); onNavigate('detail'); }}>Detail & Upload Bukti</button>
            </div>
          </Card>
        ))
      )}
    </div>
  );
}

/* ---------- Create Repair Page ---------- */
function CreateRepair({ API, onBack, onCreated }){
  const [form, setForm] = useState({ machine_name:'', description:'' });
  const [error, setError] = useState('');
  const token = loadToken();

  function onChange(e){ setForm({ ...form, [e.target.name]: e.target.value }); }

  async function submit(e){
    e.preventDefault();
    setError('');
    try{
      const res = await fetch(`${API}/api/repairs`, {
        method:'POST', headers:{ 'Content-Type':'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal membuat permintaan');
      onCreated(data);
    }catch(err){ setError(err.message); }
  }

  return (
    <div className="page-form">
      <h3>Buat Permintaan Perbaikan</h3>
      <form onSubmit={submit}>
        <label>Nama Mesin</label>
        <input name="machine_name" required value={form.machine_name} onChange={onChange} className="input" />
        <label>Deskripsi</label>
        <textarea name="description" rows="4" value={form.description} onChange={onChange} className="input"></textarea>
        {error && <div className="error">{error}</div>}
        <div className="btn-group">
          <button type="button" className="btn" onClick={onBack}>Kembali</button>
          <button type="submit" className="btn">Simpan</button>
        </div>
      </form>
    </div>
  );
}

/* ---------- History Page ---------- */
function History({ API, onBack, setSelected, setPage }){
  const [items, setItems] = useState([]);
  const token = loadToken();
  useEffect(()=>{
    fetch(`${API}/api/repairs`, { headers:{ Authorization: `Bearer ${token}` }})
      .then(r=>r.json()).then(setItems).catch(()=>{});
  }, []);
  return (
    <div>
      <h3 className="section-title">Riwayat Perbaikan</h3>
      {items.map(r => (
        <Card key={r.id} title={r.machine_name}>
          <div>Status: <b>{r.status}</b></div>
          <div>Durasi: {r.duration_days} Hari</div>
          <button className="btn" onClick={()=>{ setSelected(r); setPage('detail'); }}>Detail</button>
        </Card>
      ))}
      <button className="btn" onClick={onBack}>Kembali</button>
    </div>
  );
}

/* ---------- Notifications Page ---------- */
function Notifications({ API, onBack }){
  const [items, setItems] = useState([]);
  const token = loadToken();
  useEffect(()=>{
    fetch(`${API}/api/notifications`, { headers:{ Authorization: `Bearer ${token}` }})
      .then(r=>r.json()).then(setItems).catch(()=>{});
  }, []);
  return (
    <div>
      <h3 className="section-title">Notifikasi</h3>
      {items.map(n => (
        <Card key={n.id} title={new Date(n.created_at).toLocaleString()}>
          {n.message}
        </Card>
      ))}
      <button className="btn" onClick={onBack}>Kembali</button>
    </div>
  );
}

/* ---------- Detail Page ---------- */
function Detail({ API, onBack, selected }){
  const [data, setData] = useState(null);
  const [status, setStatus] = useState('');
  const token = loadToken();

  useEffect(()=>{
    if (!selected) return;
    fetch(`${API}/api/repairs/${selected.id}`, { headers:{ Authorization: `Bearer ${token}` }})
      .then(r=>r.json()).then(d => { setData(d); setStatus(d.status); });
  }, [selected?.id]);

  async function updateStatus(){
    const res = await fetch(`${API}/api/repairs/${selected.id}/status`, {
      method:'PATCH',
      headers:{ 'Content-Type':'application/json', Authorization: `Bearer ${token}`},
      body: JSON.stringify({ status })
    });
    const d = await res.json();
    if (!res.ok) alert(d.error || 'Gagal update'); else alert('Status diperbarui');
  }

  async function uploadFile(e){
    const f = e.target.files[0];
    if (!f) return;
    const fd = new FormData();
    fd.append('file', f);
    const res = await fetch(`${API}/api/repairs/${selected.id}/report`, {
      method:'POST', headers:{ Authorization: `Bearer ${token}` }, body: fd
    });
    const d = await res.json();
    if (!res.ok) alert(d.error || 'Gagal upload'); else setData(prev => ({ ...prev, reports: [d, ...(prev?.reports || [])] }));
  }

  if (!data) return <div>Memuat...</div>;
  return (
    <div>
      <h3 className="section-title">{data.machine_name}</h3>
      <Card title="Status">
        <div>Current: <b>{data.status}</b></div>
        <input value={status} onChange={e=>setStatus(e.target.value)} className="input" />
        <button className="btn" onClick={updateStatus}>Simpan Status</button>
      </Card>
      <Card title="Laporan / Bukti pengerjaan">
        <input type="file" onChange={uploadFile} />
        <div className="mt-12">
          {(data.reports || []).map(r => (
            <div key={r.id} className="report-item">
              <a href={`${API}${r.url}`} target="_blank" rel="noreferrer">{r.filename}</a>
            </div>
          ))}
        </div>
      </Card>
      <button className="btn" onClick={onBack}>Kembali</button>
    </div>
  );
}
