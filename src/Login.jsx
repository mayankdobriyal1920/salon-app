import React, { useState, useRef } from "react";
import {
  ArrowRight,
  Mail,
  CheckCircle2,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";
import "@fontsource/manrope/latin-500.css";
import "@fontsource/manrope/latin-700.css";
import "@fontsource/manrope/latin-800.css";
import logo from "./assets/logo.png";
import portrait from "./assets/hair.jpg";
import { api } from "./lib/api";
import { setUser } from "./lib/auth";
import "./Login.css";

export default function Login({
  initialEmail = "",
  signupHref = "#signup",
  preview = false,
}) {
  const field = useRef(null);
  const [email, setEmail] = useState(
    sessionStorage.getItem("sd_pending_email") || initialEmail
  );
  const [status, setStatus] = useState("idle"); // idle | sending | sent | failed
  const [apiError, setApiError] = useState("");
  const busy = status === "sending";

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const address = email.trim();
    if (
      !field.current?.validity.valid ||
      !/^\S+@[^@\s]+\.[^@\s]+$/.test(address)
    ) {
      setStatus("invalid");
      field.current?.focus();
      return;
    }
    setStatus("sending");
    setApiError("");
    try {
      // Request OTP from backend (customer login - no password required)
      const res = await api.post("/auth/customer-login", {
        email: address,
        role: "customer",
      });
      sessionStorage.setItem("sd_verification_token", res.verificationToken);
      sessionStorage.setItem("sd_pending_email", res.email);
      sessionStorage.setItem("sd_verify_origin", "#login");
      setStatus("sent");
    } catch (err) {
      // Extract error message from API response
      const message = err.message || "Failed to send login code. Please try again.";
      setApiError(message);
      setStatus("failed");
      return;
    }
  }

  return (
    <main className="sd-login">
      <article className="sd-panel" aria-labelledby="sd-title">
        <img src={portrait} className="sd-portrait" alt="" />
        <div className="sd-content">
          <div className="sd-brand">
            <img src={logo} alt="" />
            <span>
              Salon<b>Studio</b>
            </span>
          </div>
          <h1 id="sd-title">Welcome back</h1>
          <p>Enter your email to get a one-time login code.</p>
          {status === "sent" ? (
            <div className="sd-result" role="status">
              <CheckCircle2 aria-hidden="true" size={30} />
              <h2>
                {preview ? "Demo complete" : "Check your email"}
              </h2>
              <p>
                {preview
                  ? "No email was sent. The next step is code verification for "
                  : "We sent a one-time code to "}
                <strong>{email.trim()}</strong>.
              </p>
              <button
                type="button"
                className="sd-link"
                onClick={() => {
                  setStatus("idle");
                  window.location.hash = "#verify";
                }}
              >
                Continue to code verification
              </button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              <label htmlFor="sd-email">Email address</label>
              <div className="sd-field">
                <Mail size={20} aria-hidden="true" />
                <input
                  id="sd-email"
                  ref={field}
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="you@example.com"
                  value={email}
                  readOnly={busy}
                  aria-invalid={status === "invalid"}
                  aria-describedby="sd-error"
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setStatus("idle");
                  }}
                />
              </div>
              <div role="alert" id="sd-error">
                {status === "invalid"
                  ? "Enter a valid email address."
                  : status === "failed" && apiError
                    ? apiError
                    : ""}
              </div>
              <button className="sd-primary" disabled={busy}>
                {busy ? (
                  <>
                    Sending code… <LoaderCircle size={19} />
                  </>
                ) : (
                  <>
                    Send email code <ArrowRight size={20} />
                  </>
                )}
              </button>
            </form>
          )}
          <div className="sd-signup">
            New to SalonStudio?{" "}
            <a className="sd-link" href={signupHref}>
              Sign up
            </a>
          </div>
          <div className="sd-privacy">
            <ShieldCheck size={17} aria-hidden="true" />
            Password-free login
          </div>
        </div>
      </article>
    </main>
  );
}
