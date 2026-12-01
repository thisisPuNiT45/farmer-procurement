import { QRCodeSVG } from "qrcode.react";

export default function TokenCard({ booking, t }) {
  return (
    <div className="card token-card">
      <div>
        <h3>✅ {t.confirmed}</h3>
        <p>{t.yourToken}</p>
        <div className="token-number">{booking.token}</div>
        <p className="muted">{t.saveToken}</p>
      </div>
      <QRCodeSVG value={`KISAN-TOKEN-${booking.token}`} size={120} />
    </div>
  );
}