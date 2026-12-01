import { useState } from "react";
import { api } from "../api";

export default function BookingForm({ centres, recs, t, onBooked }) {
  const [form, setForm] = useState({
    farmer_name: "", phone: "", centre_id: 1, slot_time: "10:00-11:00",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (key, value) => setForm({ ...form, [key]: value });
  const slots = recs[form.centre_id]?.slots || [];

  const submit = async () => {
    setError("");
    if (!form.farmer_name || !form.phone) return setError(t.fillAll);
    if (!/^\d{10}$/.test(form.phone)) return setError(t.badPhone);
    setBusy(true);
    try {
      const booking = await api.book({ ...form, centre_id: Number(form.centre_id) });
      onBooked(booking);
    } catch (e) {
      setError(e.message);
    }
    setBusy(false);
  };

  return (
    <div className="card">
      <label>{t.name}</label>
      <input value={form.farmer_name} onChange={(e) => set("farmer_name", e.target.value)} />

      <label>{t.phone}</label>
      <input value={form.phone} maxLength={10} inputMode="numeric"
             onChange={(e) => set("phone", e.target.value)} />

      <label>{t.centreLbl}</label>
      <select value={form.centre_id} onChange={(e) => set("centre_id", e.target.value)}>
        {centres.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>

      <label>{t.slotLabel}</label>
      <select value={form.slot_time} onChange={(e) => set("slot_time", e.target.value)}>
        {(slots.length ? slots : [{ slot: "10:00-11:00", slots_left: 1 }]).map((s) => (
          <option key={s.slot} value={s.slot} disabled={s.slots_left <= 0}>
            {s.slot} ({s.slots_left > 0 ? `${s.slots_left} ${t.slotsLeft}` : t.full})
          </option>
        ))}
      </select>

      <button className="btn-block" onClick={submit} disabled={busy}>{t.bookBtn}</button>
      {error && <p className="err">{error}</p>}
    </div>
  );
}