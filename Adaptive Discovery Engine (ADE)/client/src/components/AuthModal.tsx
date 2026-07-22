import { LogIn, X } from "lucide-react";
import { FormEvent, useState } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
  onSubmit: (mode: "login" | "register", data: { name: string; username: string; email: string; password: string }) => void;
  error: string;
};

export function AuthModal({ open, onClose, onSubmit, error }: Props) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [form, setForm] = useState({ name: "ADE Demo", username: "ade_demo", email: "demo@ade.local", password: "ade-demo-2026" });

  if (!open) return null;

  function submit(event: FormEvent) {
    event.preventDefault();
    onSubmit(mode, form);
  }

  return (
    <div className="modal-backdrop">
      <form className="auth-modal" onSubmit={submit}>
        <div className="modal-head">
          <div>
            <h2>{mode === "login" ? "Welcome back" : "Create your profile"}</h2>
            <p>ADE learns from saves, ratings, skips, and collections.</p>
          </div>
          <button type="button" className="icon-button" title="Close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <div className="segmented wide">
          <button type="button" className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>login</button>
          <button type="button" className={mode === "register" ? "active" : ""} onClick={() => setMode("register")}>register</button>
        </div>
        {mode === "register" ? (
          <>
            <input placeholder="Name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
            <input placeholder="Username" value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value })} />
          </>
        ) : null}
        <input placeholder="Email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
        <input placeholder="Password" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
        {error ? <p className="form-error">{error}</p> : null}
        <button className="primary-action full" type="submit">
          <LogIn size={18} />
          <span>{mode === "login" ? "Sign in" : "Join ADE"}</span>
        </button>
      </form>
    </div>
  );
}
