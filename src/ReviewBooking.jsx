import React, { useRef, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Check,
  CheckCircle2,
  Store,
  UserRound,
  Phone,
  Mail,
  LoaderCircle,
} from "lucide-react";
import "@fontsource/manrope/latin-500.css";
import "@fontsource/manrope/latin-700.css";
import "@fontsource/manrope/latin-800.css";
import logo from "./assets/logo.png";
import { api } from "./lib/api";
import "./ReviewBooking.css";

const price = (n) => "₹" + n.toLocaleString("en-IN");
const lengthLabel = (n) =>
  [n >= 60 ? Math.floor(n / 60) + " hr" : "", n % 60 ? (n % 60) + " min" : ""]
    .filter(Boolean)
    .join(" ");
const format = (ms, options) =>
  new Date(ms).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    ...options,
  });
const time = (ms) =>
  format(ms, {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).toUpperCase();
const valid = (c) =>
  /\p{L}/u.test(c.fullName) &&
  /^\+?\d{8,15}$/.test(c.phone.replace(/[\s().-]/g, ""));
export default function ReviewBooking({
  salon,
  services,
  draft,
  email,
  contact,
  onContact,
  onTime,
  onServices,
  onConfirm,
  onExplore,
  receipt,
}) {
  const [editing, edit] = useState(!valid(contact)),
    [form, update] = useState(contact);
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const rows = draft.serviceIds.map((i) => services[i]);
  const minutes = rows.reduce((sum, r) => sum + r[3], 0),
    total = rows.reduce((sum, r) => sum + r[2], 0);
  const start = Date.parse(draft.startAt);
  const date = format(start, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const range = time(start) + " – " + time(start + minutes * 60000) + " IST";
  function save(e) {
    e.preventDefault();
    if (!valid(form)) {
      setError("Enter a full name and a phone number with 8 to 15 digits.");
      return;
    }
    onContact({
      ...form,
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
    });
    edit(false);
    setError("");
  }
  async function submit() {
    if (lock.current || receipt || editing || !valid(contact)) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      const res = await api.post("/appointments", {
        salonId: draft.salonId,
        serviceIds: draft.serviceIds,
        startAt: draft.startAt,
        total,
        minutes,
        customer: { ...contact, email },
      });
      // Server returns the created appointment
      setBusy(false);
      if (res.appointment) {
        window.scrollTo(0, 0);
        // Show receipt by navigating with receipt data
        window.location.hash = "#review";
        // Mark as receipt via a global or reload
        window.location.reload();
      }
    } catch {
      lock.current = false;
      setError("This time is no longer available. Please choose another time.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="rv">
      <header>
        <button
          aria-label={receipt ? "Explore salons" : "Back to date and time"}
          onClick={receipt ? onExplore : onTime}
        >
          <ArrowLeft size={21} />
        </button>
        <h1>{receipt ? "Booking details" : "Review booking"}</h1>
        <div className="rv-brand">
          <img src={logo} alt="SalonStudio" />
          <span>
            Salon<b>Studio</b>
          </span>
        </div>
      </header>
      {receipt && (
        <section role="status" className="rv-done">
          <CheckCircle2 size={30} />
          <div>
            <h2>Demo booking confirmed</h2>
            <p>{receipt.id} · Saved for this session only.</p>
          </div>
        </section>
      )}
      <main>
        <div className="rv-column">
          <section className="rv-card">
            <div className="rv-salon">
              <img src={salon.image} alt="" />
              <div>
                <h2>{salon.name}</h2>
                <p>{salon.address}, Pune</p>
              </div>
            </div>
            <div className="rv-date">
              <div>
                <strong>
                  <CalendarDays size={18} />
                  {date}
                </strong>
                <p>
                  <Clock3 size={17} />
                  {range}
                </p>
              </div>
              {!receipt && <button onClick={onTime}>Change</button>}
            </div>
          </section>
          <section className="rv-card">
            <div className="rv-row">
              <h2>Booked for</h2>
              {!receipt && !editing && (
                <button
                  onClick={() => {
                    update(contact);
                    edit(true);
                    setError("");
                  }}
                >
                  Edit
                </button>
              )}
            </div>
            {editing && !receipt ? (
              <form onSubmit={save}>
                <label>
                  Full name
                  <input
                    autoComplete="name"
                    required
                    value={form.fullName}
                    onChange={(e) =>
                      update({ ...form, fullName: e.target.value })
                    }
                  />
                </label>
                <label>
                  Phone number
                  <input
                    type="tel"
                    autoComplete="tel"
                    required
                    value={form.phone}
                    onChange={(e) => update({ ...form, phone: e.target.value })}
                  />
                </label>
                <p>
                  <Mail size={16} />
                  {email}
                </p>
                <div role="alert">{error}</div>
                <div className="rv-row">
                  {valid(contact) && (
                    <button
                      type="button"
                      onClick={() => {
                        edit(false);
                        setError("");
                      }}
                    >
                      Cancel
                    </button>
                  )}
                  <button type="submit">Save details</button>
                </div>
              </form>
            ) : (
              <div className="rv-contact">
                <strong>
                  <UserRound size={17} />
                  {(receipt?.customer || contact).fullName}
                </strong>
                <p>
                  <Phone size={16} />
                  {(receipt?.customer || contact).phone}
                </p>
                <p>
                  <Mail size={16} />
                  {receipt?.customer.email || email}
                </p>
              </div>
            )}
          </section>
        </div>
        <section className="rv-card rv-bill">
          <div className="rv-row">
            <h2>Services ({rows.length})</h2>
            {!receipt && <button onClick={onServices}>Edit services</button>}
          </div>
          {rows.map(([name, , cost, len]) => (
            <div key={name} className="rv-item">
              <div>
                {name}
                <p>{lengthLabel(len)}</p>
              </div>
              <strong>{price(cost)}</strong>
            </div>
          ))}
          <div className="rv-total">
            <div>
              Total<p>{lengthLabel(minutes)}</p>
            </div>
            {price(total)}
          </div>
          <div className="rv-pay">
            <Store size={21} />
            <div>
              Pay at the salon<p>No payment required now.</p>
            </div>
          </div>
          {!receipt && (
            <p className="rv-note">
              Preview only. No reservation will be sent to the salon.
            </p>
          )}
        </section>
      </main>
      <footer>
        {!editing && error && (
          <div role="alert">
            {error}
            <button onClick={onTime}>Choose another time</button>
          </div>
        )}
        <div className="rv-bar">
          <div>
            <p>{receipt ? "Total" : "To pay at salon"}</p>
            <strong>{price(total)}</strong>
          </div>
          <button
            className="rv-primary"
            disabled={busy || editing}
            onClick={receipt ? onExplore : submit}
          >
            {receipt ? (
              "Explore salons"
            ) : busy ? (
              <>
                <LoaderCircle size={18} />
                Confirming…
              </>
            ) : (
              <>
                <Check size={18} />
                Confirm booking
              </>
            )}
          </button>
        </div>
      </footer>
    </div>
  );
}
