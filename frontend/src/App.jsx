import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { T } from "./i18n";
import Navbar from "./components/Navbar";
import BookPage from "./pages/BookPage";
import TrackPage from "./pages/TrackPage";
import MyBookingsPage from "./pages/MyBookingsPage";
import LoginPage from "./pages/LoginPage";
import OfficerPage from "./pages/OfficerPage";
import "./App.css";

export default function App() {
  const [lang, setLang] = useState("en");
  const [loggedIn, setLoggedIn] = useState(!!sessionStorage.getItem("officerKey"));
  const t = T[lang];

  const login = (key) => { sessionStorage.setItem("officerKey", key); setLoggedIn(true); };
  const logout = () => { sessionStorage.removeItem("officerKey"); setLoggedIn(false); };

  return (
    <BrowserRouter>
      <Navbar t={t} lang={lang} setLang={setLang} loggedIn={loggedIn} onLogout={logout} />
      <div className="container">
        <Routes>
          <Route path="/" element={<BookPage t={t} />} />
          <Route path="/track" element={<TrackPage t={t} />} />
          <Route path="/my" element={<MyBookingsPage t={t} />} />
          <Route path="/officer"
                 element={loggedIn ? <OfficerPage t={t} onLogout={logout} />
                                   : <LoginPage t={t} onLogin={login} />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}