import React, { useState } from "react";
import {
  ArrowRight,
  Mail,
  Phone,
  UserRound,
  ShieldCheck,
  LoaderCircle,
  CheckCircle2,
} from "lucide-react";
import "@fontsource/manrope/latin-500.css";
import "@fontsource/manrope/latin-700.css";
import "@fontsource/manrope/latin-800.css";
import logo from "./assets/logo.png";
import portrait from "./assets/hair.jpg";
import { api } from "./lib/api";
import { setToken, setUser } from "./lib/auth";
import "./Signup.css";

const fields = [
  ["fullName", "Full name", "Your full name", "text", "name", UserRound],
  ["phone", "Phone number", "Your phone number", "tel", "tel", Phone],
  ["email", "Email address", "you@example.com", "email", "email", Mail],
];
export default function Signup({
  initialValues,
  loginHref = "#login",
}) {
  const [values, update] = useState(() => ({
    ...(initialValues ?? { fullName: "", phone: "", email: "" }),
    email: sessionStorage.getItem("sd_pending_email") || initialValues?.email || "",
  }));
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [status, setStatus] = useState("idle"); // idle | sending | sent | failed
  const busy = status === "sending";
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget;
    const data = {
      fullName: values.fullName.trim(),
      phone: values.phone.replace(/[\s().-]/g, ""),
      email: values.email.trim(),
    };
    const issues = {};
    if (!/\p{L}/u.test(data.fullName))
      issues.fullName = "Enter your full name.";
    if (!/^\d{10}$/.test(data.phone))
      issues.phone = "Enter a valid 10-digit mobile number.";
    if (
      !form.elements.email.validity.valid ||
      !/^\S+@[^@\s]+\.[^@\s]+$/.test(data.email)
    )
      issues.email = "Enter a valid email address.";
    setErrors(issues);
    const first = Object.keys(issues)[0];
    if (first) {
      form.elements.namedItem(first).focus();
      return;
    }
    setStatus("sending");
    setApiError("");
    try {
      const res = await api.post("/auth/customer-register", {
        ...data,
        role: "customer",
      });
      sessionStorage.setItem("sd_verification_token", res.verificationToken);
      sessionStorage.setItem("sd_pending_email", res.email);
      sessionStorage.setItem("sd_verify_origin", "#signup");
      setStatus("sent");
    } catch (err) {
      // Extract error message from API response
      const message = err.message || "Failed to create account. Please try again.";
      setApiError(message);
      setStatus("failed");
      return;
    }
  }
  return (
    <main className="su-login">
      <article className="su-panel" aria-labelledby="su-title">
        <img className="su-portrait" src={portrait} alt="" />
        <div className="su-content">
          <div className="su-brand">
            <img src={logo} alt="" />
            <span>
              Salon<b>Studio</b>
            </span>
          </div>
          <h1 id="su-title">Create your account</h1>
          {status === "sent" ? (
            <div className="su-result" role="status">
              <CheckCircle2 size={28} aria-hidden="true" />
              <h2>Account created</h2>
              <p>
                A verification code was sent to{" "}
                <strong>{values.email.trim()}</strong>.
              </p>
              <button
                type="button"
                className="su-link"
                onClick={() => {
                  setStatus("idle");
                  window.location.hash = "#verify";
                }}
              >
                Continue to code verification
              </button>
            </div>
          ) : (
            <>
              <p>We’ll send a one-time code to your email.</p>
              <form noValidate onSubmit={submit}>
                {fields.map(([name, label, hint, type, auto, Icon]) => (
                  <div className="su-group" key={name}>
                    <label htmlFor={"su-" + name}>{label}</label>
                    <div className="su-field">
                      <Icon aria-hidden="true" size={20} />
                      <input
                        id={"su-" + name}
                        name={name}
                        type={type}
                        autoComplete={auto}
                        autoCapitalize={name === "fullName" ? "words" : "none"}
                        required
                        maxLength={name === "phone" ? 10 : undefined}
                        placeholder={hint}
                        value={values[name]}
                        readOnly={busy}
                        aria-invalid={!!errors[name]}
                        aria-describedby={"su-error-" + name}
                        onChange={(e) => {
                          let val = e.target.value;
                          if (name === "phone") {
                            // Only allow digits, max 10
                            val = val.replace(/\D/g, "").slice(0, 10);
                          }
                          update({ ...values, [name]: val });
                          setErrors({ ...errors, [name]: "" });
                          setStatus("idle");
                        }}
                      />
                    </div>
                    <div
                      className="su-error"
                      id={"su-error-" + name}
                      role="alert"
                    >
                      {errors[name]}
                    </div>
                  </div>
                ))}
                <div role="alert" className="su-error">
                  {status === "failed" && apiError ? apiError : ""}
                </div>
                <button type="submit" className="su-primary" disabled={busy}>
                  {busy ? (
                    <>
                      Creating account…{" "}
                      <LoaderCircle size={20} aria-hidden="true" />
                    </>
                  ) : (
                    <>
                      Create account{" "}
                      <ArrowRight size={20} aria-hidden="true" />
                    </>
                  )}
                </button>
              </form>
            </>
          )}
          <div className="su-signup">
            Already have an account?{" "}
            <a href={loginHref} className="su-link">
              Log in
            </a>
          </div>
          <div className="su-privacy">
            <ShieldCheck size={17} aria-hidden="true" />
            Password-free signup
          </div>
        </div>
      </article>
    </main>
  );
}
