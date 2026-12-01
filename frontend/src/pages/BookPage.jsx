import { useEffect, useState } from "react";
import { api } from "../api";
import PageHeader from "../components/PageHeader";
import CentreCard from "../components/CentreCard";
import BookingForm from "../components/BookingForm";
import TokenCard from "../components/TokenCard";

export default function BookPage({ t }) {
  const [centres, setCentres] = useState([]);
  const [recs, setRecs] = useState({});
  const [waits, setWaits] = useState({});
  const [booking, setBooking] = useState(null);

  const load = async () => {
    const list = await api.centres();
    setCentres(list);
    list.forEach((c) => {
      api.recommend(c.id).then((d) => setRecs((p) => ({ ...p, [c.id]: d })));
      api.predict(c.id).then((d) => setWaits((p) => ({ ...p, [c.id]: d })));
    });
  };
  useEffect(() => { load(); }, []);

  const handleBooked = (b) => { setBooking(b); load(); };

  return (
    <div>
      <PageHeader title={t.heroTitle} subtitle={t.heroSub} />

      <h2 className="section-title">{t.centres}</h2>
      <div className="grid-cards">
        {centres.map((c) => (
          <CentreCard key={c.id} centre={c} wait={waits[c.id]} rec={recs[c.id]} t={t} />
        ))}
      </div>

      <h2 className="section-title">{t.bookTitle}</h2>
      <BookingForm centres={centres} recs={recs} t={t} onBooked={handleBooked} />
      {booking && <TokenCard booking={booking} t={t} />}
    </div>
  );
}