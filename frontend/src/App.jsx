import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Farmer from "./Farmer";
import Track from "./Track";
import Officer from "./Officer";
import "./App.css";

export default function App() {
  return (
    <BrowserRouter>
      <nav className="nav">
        <h2>🌾 Kisan Procurement</h2>
        <div>
          <Link to="/">Book Slot</Link>
          <Link to="/track">Track Status</Link>
          <Link to="/officer">Officer</Link>
        </div>
      </nav>
      <div className="container">
        <Routes>
          <Route path="/" element={<Farmer />} />
          <Route path="/track" element={<Track />} />
          <Route path="/officer" element={<Officer />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}