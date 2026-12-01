import { NavLink } from "react-router-dom";

export default function Navbar({ t, lang, setLang, loggedIn, onLogout }) {
  return (
    <nav className="nav">
      <h2>🌾 {t.title}</h2>
      <div className="nav-links">
        <NavLink to="/" end>{t.book}</NavLink>
        <NavLink to="/track">{t.track}</NavLink>
        <NavLink to="/my">{t.my}</NavLink>
        <NavLink to="/officer">{t.officer}</NavLink>
        {loggedIn && <a href="#logout" onClick={(e) => { e.preventDefault(); onLogout(); }}>{t.logout}</a>}
        <button className="btn-lang" onClick={() => setLang(lang === "en" ? "hi" : "en")}>
          {lang === "en" ? "हिंदी" : "English"}
        </button>
      </div>
    </nav>
  );
}