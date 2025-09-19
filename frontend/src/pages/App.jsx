import React, { useEffect, useState } from 'react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000';

function saveToken(t){ localStorage.setItem('token', t); }
function loadToken(){ return localStorage.getItem('token'); }
function clearToken(){ localStorage.removeItem('token'); }

function Header({ user, onLogout }){
  return (
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'12px 16px',borderBottom:'1px solid #eee'}}>
      <div style={{fontWeight:'700'}}>CV.JINAMINE.TECH</div>
      <div>
        {user ? <>
          <span style={{marginRight:12}}>Halo, {user.name}</span>
          <button onClick={onLogout}>Logout</button>
        </> : null}
      </div>
    </div>
  );
}

function Card({ title, children }){
  return (
    <div style={{border:'1px solid #e5e5e5', borderRadius:12, padding:16, marginBottom:16, boxShadow:'0 1px 2px rgba(0,0,0,0.04)'}}>
      <div style={{fontWeight:600, marginBottom:8}}>{title}</div>
      <div>{children}</div>
    </div>
  );
}

export default function App(){
  const [page, setPage] = useState('login'); // login | dashboard | create | history | notifications | detail
  const [user, setUser] = useState(null);
  const [repairs, setRepairs] = useState([]);
  const [selected, setSelected] = useState(null);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const t = loadToken();
    if (t) {
      // Attempt initial load
      fetch(`${API}/api/repairs`, { headers: { Authorization: `Bearer ${t}` }})
        .then(r => r.json())
        .then(d => {
          if (Array.isArray(d)) {
            setUser(JSON.parse(atob(t.split('.')[1]))); // quick decode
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
    <div style={{fontFamily:'Inter,system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif'}}>
      <Header user={user} onLogout={handleLogout} />
      <div style={{maxWidth:960, margin:'0 auto', padding:16}}>
        {page === 'login' && <Login onLoggedIn={(u)=>{ setUser(u); setPage('dashboard'); }} />}
        {page === 'dashboard' && <Dashboard API={API} onNavigate={setPage} repairs={repairs} setRepairs={setRepairs} setSelected={setSelected} />}
        {page === 'create' && <CreateRepair API={API} onBack={()=>setPage('dashboard')} onCreated={(r)=>{ setPage('dashboard'); }} />}
        {page === 'history' && <History API={API} onBack={()=>setPage('dashboard')} setSelected={setSelected} setPage={setPage} />}
        {page === 'notifications' && <Notifications API={API} onBack={()=>setPage('dashboard')} />}
        {page === 'detail' && <Detail API={API} onBack={()=>setPage('dashboard')} selected={selected} />}
      </div>
    </div>
  );
}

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
    <div style={{maxWidth:420, margin:'60px auto', textAlign:'center', fontFamily:'sans-serif'}}>
      <h2 style={{fontWeight:700, marginBottom:4}}>SELAMAT DATANG DI</h2>
      <div style={{fontSize:20, marginBottom:20}}>CV.JINAMINE.TECH</div>
      
      <form onSubmit={submit} style={{textAlign:'left', border:'1px solid #ddd', borderRadius:12, padding:24, boxShadow:'0 2px 5px rgba(0,0,0,0.05)'}}>
        {isRegister ? (
          <>
            <label>Nama Lengkap</label>
            <input name="name" required value={form.name} onChange={onChange} style={inputStyle} />
            <label>Email</label>
            <input name="email" type="email" value={form.email} onChange={onChange} style={inputStyle} />
            <label>No. Handphone</label>
            <input name="phone" value={form.phone} onChange={onChange} style={inputStyle} />
            <label>Password</label>
            <input name="password" type="password" required value={form.password} onChange={onChange} style={inputStyle} />
          </>
        ) : (
          <>
            <label>Email / Nomor Handphone</label>
            <input name="identifier" required value={form.identifier} onChange={onChange} style={inputStyle} placeholder="Email/Nomor Handphone" />
            <label>Password</label>
            <input name="password" type="password" required value={form.password} onChange={onChange} style={inputStyle} placeholder="Password" />
            <div style={{textAlign:'right', marginBottom:12}}>
              <a href="#" style={{fontSize:12}}>Lupa password?</a>
            </div>
          </>
        )}
        
        {error && <div style={{color:'red', marginBottom:12}}>{error}</div>}
        <button type="submit" style={buttonStyle}>{isRegister ? 'Daftar' : 'Login'}</button>
      </form>

      <div style={{marginTop:12}}>
        {isRegister ? (
          <a href="#" onClick={(e)=>{e.preventDefault(); setIsRegister(false)}}>Sudah punya akun? Masuk</a>
        ) : (
          <a href="#" onClick={(e)=>{e.preventDefault(); setIsRegister(true)}}>Belum punya akun? Daftar</a>
        )}
      </div>

      <div style={{marginTop:20, fontSize:12, opacity:.8, lineHeight:1.6}}>
        sms :085798433331 · wa :085603739313 <br/>
        email: rudisusanto1489@gmail.com <br/>
        website: http://www.jinamine.tech.com <br/>
        office: komplek pondok sukasari asri blok.A22
      </div>
    </div>
  );
}


const inputStyle = { display:'block', width:'100%', padding:'10px 12px', margin:'6px 0 12px 0', border:'1px solid #ddd', borderRadius:8 };
const buttonStyle = { padding:'10px 14px', border:'1px solid #333', borderRadius:8, cursor:'pointer' };

function Dashboard({ API, onNavigate, repairs, setRepairs, setSelected }){
  const token = loadToken();
  useEffect(()=>{
    fetch(`${API}/api/repairs`, { headers:{ Authorization: `Bearer ${token}` }})
      .then(r=>r.json()).then(setRepairs).catch(()=>{});
  }, []);
  return (
    <div>
      <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(220px, 1fr))', gap:16, marginTop:16}}>
        <Card title="Buat Permintaan Perbaikan">
          <button style={buttonStyle} onClick={()=>onNavigate('create')}>Mulai</button>
        </Card>
        <Card title="Lihat Riwayat Perbaikan">
          <button style={buttonStyle} onClick={()=>onNavigate('history')}>Buka</button>
        </Card>
        <Card title="Notifikasi">
          <button style={buttonStyle} onClick={()=>onNavigate('notifications')}>Cek</button>
        </Card>
        <Card title="Hubungi Teknisi (WhatsApp)">
          <a style={buttonStyle} href="#" onClick={async (e)=>{
            e.preventDefault();
            const r = await fetch(`${API}/api/whatsapp`);
            const d = await r.json();
            window.open(d.link, '_blank');
          }}>Chat</a>
        </Card>
      </div>
      <h3 style={{marginTop:24, fontWeight:700}}>Status Terakhir:</h3>
      {repairs.length === 0 ? <div>Belum ada data.</div> : (
        <div>
          {repairs.slice(0,1).map(r => (
            <Card key={r.id} title={r.machine_name}>
              <div>Status: <b>{r.status}</b></div>
              <div>Durasi: {r.duration_days} Hari</div>
              <div style={{marginTop:8}}>
                <button style={buttonStyle} onClick={()=>{ setSelected(r); onNavigate('detail'); }}>Detail & Upload Bukti</button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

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
    <div style={{maxWidth:520, margin:'0 auto'}}>
      <h3 style={{fontWeight:700}}>Buat Permintaan Perbaikan</h3>
      <form onSubmit={submit}>
        <label>Nama Mesin</label>
        <input name="machine_name" required value={form.machine_name} onChange={onChange} style={inputStyle} />
        <label>Deskripsi</label>
        <textarea name="description" rows="4" value={form.description} onChange={onChange} style={inputStyle}></textarea>
        {error && <div style={{color:'red'}}>{error}</div>}
        <div style={{display:'flex', gap:8}}>
          <button type="button" style={buttonStyle} onClick={onBack}>Kembali</button>
          <button type="submit" style={buttonStyle}>Simpan</button>
        </div>
      </form>
    </div>
  );
}

function History({ API, onBack, setSelected, setPage }){
  const [items, setItems] = useState([]);
  const token = loadToken();
  useEffect(()=>{
    fetch(`${API}/api/repairs`, { headers:{ Authorization: `Bearer ${token}` }})
      .then(r=>r.json()).then(setItems).catch(()=>{});
  }, []);
  return (
    <div>
      <h3 style={{fontWeight:700}}>Riwayat Perbaikan</h3>
      {items.map(r => (
        <Card key={r.id} title={r.machine_name}>
          <div>Status: <b>{r.status}</b></div>
          <div>Durasi: {r.duration_days} Hari</div>
          <button style={buttonStyle} onClick={()=>{ setSelected(r); setPage('detail'); }}>Detail</button>
        </Card>
      ))}
      <button style={buttonStyle} onClick={onBack}>Kembali</button>
    </div>
  );
}

function Notifications({ API, onBack }){
  const [items, setItems] = useState([]);
  const token = loadToken();
  useEffect(()=>{
    fetch(`${API}/api/notifications`, { headers:{ Authorization: `Bearer ${token}` }})
      .then(r=>r.json()).then(setItems).catch(()=>{});
  }, []);
  return (
    <div>
      <h3 style={{fontWeight:700}}>Notifikasi</h3>
      {items.map(n => (
        <Card key={n.id} title={new Date(n.created_at).toLocaleString()}>
          {n.message}
        </Card>
      ))}
      <button style={buttonStyle} onClick={onBack}>Kembali</button>
    </div>
  );
}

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
      <h3 style={{fontWeight:700}}>{data.machine_name}</h3>
      <Card title="Status">
        <div>Current: <b>{data.status}</b></div>
        <input value={status} onChange={e=>setStatus(e.target.value)} style={inputStyle} />
        <button style={buttonStyle} onClick={updateStatus}>Simpan Status</button>
      </Card>
      <Card title="Laporan / Bukti pengerjaan">
        <input type="file" onChange={uploadFile} />
        <div style={{marginTop:12}}>
          {(data.reports || []).map(r => (
            <div key={r.id} style={{marginBottom:8}}>
              <a href={`${API}${r.url}`} target="_blank" rel="noreferrer">{r.filename}</a>
            </div>
          ))}
        </div>
      </Card>
      <button style={buttonStyle} onClick={onBack}>Kembali</button>
    </div>
  );
}
