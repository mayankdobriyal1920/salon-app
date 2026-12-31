import React, { useState, useRef, useEffect } from "react";
import {
  ArrowRight,
  MailCheck,
  CheckCircle2,
  LoaderCircle,
  Pencil,
  RotateCw,
} from "lucide-react";
import "@fontsource/manrope/latin-500.css";
import "@fontsource/manrope/latin-700.css";
import "@fontsource/manrope/latin-800.css";
import logo from "./assets/logo.png";
import portrait from "./assets/hair.jpg";
import { api } from "./lib/api";
import { setToken, setUser } from "./lib/auth";
import "./VerifyEmail.css";

export default function VerifyEmail({
  email,
  onChangeEmail,
  preview = false,
}) {
  const input = useRef(null);
  const verificationToken =
    sessionStorage.getItem("sd_verification_token") || "";
  const pendingEmail = sessionStorage.getItem("sd_pending_email") || email;
  const [code, setCode] = useState("");
  const [state, setState] = useState("idle"); // idle | checking | resending | done | resent
  const [error, setError] = useState("");
  const [seconds, setSeconds] = useState(30);
  const [until, setUntil] = useState(() => Date.now() + 30000);
  const [cursor, setCursor] = useState(0);
  const busy = state === "checking" || state === "resending";

  useEffect(() => {
    function update() {
      const remaining = Math.max(0, Math.ceil((until - Date.now()) / 1000));
      setSeconds(remaining);
      if (!remaining) clearInterval(timer);
    }
    const timer = setInterval(update, 250);
    update();
    return () => clearInterval(timer);
  }, [until]);

  function enter(value) {
    const digits = value.replace(/\D/g, "").slice(0, 6);
    setCode(digits);
    setCursor(Math.min(digits.length, 5));
    setError("");
    setState("idle");
  }

  async function submit(e) {
    e.preventDefault();
    if (busy || code.length !== 6) return;
    setState("checking");
    setError("");
    try {
      const res = await api.post("/auth/verify-otp", {
        verificationToken,
        otp: code,
        role: "customer",
      });
      sessionStorage.removeItem("sd_verification_token");
      sessionStorage.removeItem("sd_pending_email");
      sessionStorage.removeItem("sd_verify_origin");
      setToken(res.token);
      setUser(res.user);
      setState("done");
    } catch (err) {
      setState("idle");
      setError(err?.message || "Incorrect or expired code. Please try again.");
      input.current?.focus();
    }
  }

  async function resend() {
    if (busy || seconds) return;
    setState("resending");
    setError("");
    try {
      await api.post("/auth/resend-otp", { verificationToken, role: "customer" });
      enter("");
      setState("resent");
      setSeconds(30);
      setUntil(Date.now() + 30000);
      input.current?.focus();
    } catch (err) {
      setError(err?.message || "Couldn’t resend the code. Please try again.");
      setError("Couldn’t resend the code. Please try again.");
      setState("idle");
    }
  }

  return (
    <main className="otp-page">
      <article className="otp-panel" aria-labelledby="otp-title">
        <img className="otp-portrait" src={portrait} alt="" />
        <div className="otp-content">
          <div className="otp-brand">
            <img src={logo} alt="" />
            <span>
              Salon<b>Studio</b>
            </span>
          </div>
          {state === "done" ? (
            <section role="status">
              <div className="otp-icon">
                <CheckCircle2 size={30} />
              </div>
              <h1 id="otp-title">
                {preview ? "Demo complete" : "Email verified"}
              </h1>
              <p>
                {preview
                  ? "Your demo code matched. No account was created."
                  : "Your email address has been verified."}
              </p>
              {preview && (
                <button className="otp-primary" onClick={onChangeEmail}>
                  Back to{" "}
                  {window.location.hash === "#verify" ? "account details" : "login"}
                </button>
              )}
              {!preview && (
                <button className="otp-primary" onClick={() => (window.location.hash = "#explore")}>
                  Continue to salons
                </button>
              )}
            </section>
          ) : (
            <>
              <div className="otp-icon">
                <MailCheck size={29} aria-hidden="true" />
              </div>
              <h1 id="otp-title">Check your email</h1>
              <p>
                {preview
                  ? "Enter the six-digit demo code for"
                  : "Enter the six-digit code we sent to"}
              </p>
              <div className="otp-address">
                <strong>{pendingEmail}</strong>
                <button
                  type="button"
                  disabled={busy}
                  onClick={onChangeEmail}
                  aria-label="Change email"
                >
                  <Pencil size={16} aria-hidden="true" />
                  Edit email
                </button>
              </div>
              <form onSubmit={submit}>
                <label htmlFor="email-code">Verification code</label>
                <div className="otp-boxes">
                  {Array.from({ length: 6 }, (_, i) => (
                    <span
                      key={i}
                      aria-hidden="true"
                      className={i === cursor ? "active" : ""}
                    >
                      {code[i] || ""}
                    </span>
                  ))}
                  <input
                    id="email-code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    value={code}
                    readOnly={busy}
                    aria-describedby="otp-feedback otp-hint"
                    aria-invalid={!!error}
                    onChange={(e) => enter(e.target.value)}
                    onSelect={(e) =>
                      setCursor(Math.min(e.target.selectionStart, 5))
                    }
                    onPaste={(e) => {
                      e.preventDefault();
                      if (!busy) enter(e.clipboardData.getData("text"));
                    }}
                    onClick={(e) => {
                      const el = e.currentTarget;
                      const i = Math.min(
                        code.length,
                        Math.floor(
                          (6 * (e.clientX - el.getBoundingClientRect().left)) /
                            el.offsetWidth,
                        ),
                      );
                      el.setSelectionRange(i, i < code.length ? i + 1 : i);
                    }}
                  />
                </div>
                <div id="otp-feedback" role="alert">
                  {error}
                </div>
                <button
                  className="otp-primary"
                  disabled={busy || code.length !== 6}
                >
                  {state === "checking" ? (
                    <>
                      Verifying… <LoaderCircle size={19} />
                    </>
                  ) : (
                    <>
                      Verify & continue <ArrowRight size={19} />
                    </>
                  )}
                </button>
              </form>
              <div className="otp-resend">
                {seconds ? (
                  <p>
                    Resend code in{" "}
                    <strong>00:{String(seconds).padStart(2, "0")}</strong>
                  </p>
                ) : (
                  <button onClick={resend} disabled={busy}>
                    <RotateCw size={16} />
                    {state === "resending" ? "Resending…" : "Resend code"}
                  </button>
                )}
              </div>
              <div id="otp-hint" role="status">
                {preview
                  ? state === "resent"
                    ? "Demo code resent · 123456"
                    : "Demo code · 123456"
                  : state === "resent"
                    ? "New code sent."
                    : "Check your spam folder if the email hasn’t arrived."}
              </div>
            </>
          )}
        </div>
      </article>
    </main>
  );
}
