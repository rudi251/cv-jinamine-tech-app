import React, { useState } from "react";
import "../App.css"; // pakai css global

export default function LoginPage({ onLoggedIn, API }) {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name:"", identifier:"", phone:"", email:"", password:"" });
  const [error, setError] = useState("");

  function onChange(e){ setForm({ ...form, [e.target.name]: e.target.value }); }

  async function submit(e){
    e.preventDefault();
    setError("");
    try {
      if (isRegister){
        const res = await fetch(`${API}/api/auth/register`, {
          method:"POST", headers:{ "Content-Type":"application/json" },
          body: JSON.stringify({ name: form.name, email: form.email || undefined, phone: form.phone || undefined, password: form.password })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Gagal daftar");
        localStorage.setItem("token", data.token); 
        onLoggedIn(data.user);
      } else {
        const res = await fetch(`${API}/api/auth/login`, {
          method:"POST", headers:{ "Content-Type":"application/json" },
          body: JSON.stringify({ identifier: form.identifier, password: form.password })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Gagal login");
        localStorage.setItem("token", data.token); 
        onLoggedIn(data.user);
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
        <button type="submit" className="btn">{isRegister ? "Daftar" : "Login"}</button>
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
