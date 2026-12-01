import { useState } from "react";
import { api } from "../api";
import PageHeader from "../components/PageHeader";

export default function LoginPage({ t, onLogin }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = async () => {
    try {
      const { key } = await api.login(password);
      onLogin(key);
    } catch {
      setError(t.wrongPw);
    }
  };

  return (
    <div>
      <PageHeader title={t.loginTitle} subtitle={t.loginSub} />
      <div className="card">
        <label>{t.password}</label>
        <input type="password" value={password}
               onChange={(e) => setPassword(e.target.value)}
               onKeyDown={(e) => e.key === "Enter" && submit()} />
        <button className="btn-block" onClick={submit}>{t.loginBtn}</button>
        {error && <p className="err">{error}</p>}
      </div>
    </div>
  );
}