import { useState } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Farmer from "./Farmer";
import Track from "./Track";
import Officer from "./Officer";
import { T } from "./i18n";
import "./App.css";

export default function App() {
  const [lang, setLang] = useState("en");
  const t = T[lang];
  return (
    <BrowserRouter>
      <nav className="nav">
        <h2>🌾 {t.title}</h2>
        <div>
          <Link to="/">{t.book}</Link>
          <Link to="/track">{t.track}</Link>
          <Link to="/officer">{t.officer}</Link>
          <button className="lang" onClick={() => setLang(lang === "en" ? "hi" : "en")}>
            {lang === "en" ? "हिंदी" : "English"}
          </button>
        </div>
      </nav>
      <div className="container">
        <Routes>
          <Route path="/" element={<Farmer t={t} />} />
          <Route path="/track" element={<Track t={t} />} />
          <Route path="/officer" element={<Officer t={t} />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}