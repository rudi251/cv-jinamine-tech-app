import React from "react";
import "./App.css";

function App() {
  return (
    <div className="app-container">
      {/* Header */}
      <h2 className="welcome-text">SELAMAT DATANG DI</h2>
      <h1 className="company-name">CV.JINAMINE.TECH</h1>

      {/* Form Login */}
      <div className="login-box">
        <input type="text" placeholder="Email / Nomor Handphone" />
        <input type="password" placeholder="Password" />
        <button className="btn-login">Login</button>
        <button className="btn-register">Daftar / Masuk</button>
        <a href="#" className="forgot-password">
          Lupa password?
        </a>
      </div>

      {/* Kontak */}
      <div className="contact-info">
        <p>📱 SMS: 085798433331</p>
        <p>📞 WA: 085603739313</p>
        <p>✉️ Email: rudisusanto1489@gmail.com</p>
        <p>🌐 Website: <a href="http://www.jinamine.tech.com">www.jinamine.tech.com</a></p>
        <p>🏢 Office: komplek pondok sukasari asri blok.A22</p>
      </div>
    </div>
  );
}

export default App;
