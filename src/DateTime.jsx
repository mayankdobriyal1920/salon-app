import React, { useState, useRef, useEffect } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Sunrise,
  Sun,
  Moon,
  Check,
  X,
} from "lucide-react";
import "@fontsource/manrope/latin-500.css";
import "@fontsource/manrope/latin-700.css";
import "@fontsource/manrope/latin-800.css";
import logo from "./assets/logo.png";
import "./DateTime.css";

const dayMs = 86400000,
  offset = 330 * 60000;
const localDay = (now) => Math.floor((now + offset) / dayMs);
const dateLabel = (
  day,
  opts = { weekday: "short", day: "numeric", month: "short" },
) =>
  new Date(day * dayMs).toLocaleDateString("en-GB", {
    ...opts,
    timeZone: "UTC",
  });
const time = (m) =>
  (Math.floor(m / 60) % 12 || 12) +
  ":" +
  String(m % 60).padStart(2, "0") +
  (m < 720 ? " AM" : " PM");
const duration = (m) =>
  [m >= 60 ? Math.floor(m / 60) + " hr" : "", m % 60 ? (m % 60) + " min" : ""]
    .filter(Boolean)
    .join(" ");
const money = (n) => "₹" + n.toLocaleString("en-IN");
const periods = [
  ["Morning", Sunrise, 600, 720],
  ["Afternoon", Sun, 720, 1020],
  ["Evening", Moon, 1020, 1200],
];

// Sample reservations expressed in minutes from midnight in Pune.
export function availableTimes(day, minutes, salonId, now = Date.now()) {
  const shift = ((day + salonId) % 3) * 30;
  const busy = [
    [750 + shift, 780 + shift],
    [960 + shift, 990 + shift],
  ];
  return Array.from({ length: 20 }, (_, i) => 600 + i * 30).filter(
    (start) =>
      day * dayMs - offset + start * 60000 > now &&
      start + minutes <= 1200 &&
      busy.every(([a, b]) => start >= b || start + minutes <= a),
  );
}
export default function DateTime({
  salon,
  services,
  serviceIds,
  onBack,
  onReview,
  initialStart,
  getSlots = availableTimes,
}) {
  const rows = serviceIds.map((i) => services[i]);
  const total = rows.reduce((n, s) => n + s[2], 0),
    minutes = rows.reduce((n, s) => n + s[3], 0);
  const [now, refresh] = useState(Date.now);
  const today = localDay(now);
  const days = Array.from({ length: 14 }, (_, i) => today + i);
  const slots = (d) => getSlots(d, minutes, salon.id, now);
  const previous = Date.parse(initialStart);
  const previousDay = localDay(previous);
  const previousMinute = ((previous + offset) % dayMs) / 60000;
  const keep =
    days.includes(previousDay) && slots(previousDay).includes(previousMinute);
  const [day, setDay] = useState(() =>
    keep ? previousDay : days.find((d) => slots(d).length) || today,
  );
  const [start, pick] = useState(keep ? previousMinute : null);
  const strip = useRef(null),
    dialog = useRef(null);
  useEffect(() => {
    strip.current
      ?.querySelector('[aria-pressed="true"]')
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, []);
  const open = slots(day),
    valid = open.includes(start);
  useEffect(() => {
    const tick = () => refresh(Date.now());
    const id = setInterval(tick, 15000);
    window.addEventListener("focus", tick);
    return () => {
      clearInterval(id);
      window.removeEventListener("focus", tick);
    };
  }, []);
  useEffect(() => {
    if (day < today) {
      setDay(today);
      pick(null);
    }
    if (!valid) dialog.current?.close();
  }, [day, today, valid]);
  function choose(d) {
    setDay(d);
    pick(null);
  }
  function review() {
    const latest = Date.now();
    if (!getSlots(day, minutes, salon.id, latest).includes(start)) {
      refresh(latest);
      pick(null);
      return;
    }
    if (onReview)
      onReview({
        salonId: salon.id,
        serviceIds,
        total,
        minutes,
        startAt: new Date(day * dayMs - offset + start * 60000).toISOString(),
        timeZone: "Asia/Kolkata",
      });
    else dialog.current.showModal();
  }
  return (
    <div className="tm">
      <header>
        <button aria-label="Back to services" onClick={onBack}>
          <ArrowLeft size={21} />
        </button>
        <h1>Date & time</h1>
        <div className="tm-brand">
          <img src={logo} alt="SalonStudio" />
          <span>
            Salon<b>Studio</b>
          </span>
        </div>
      </header>
      <main>
        <aside>
          <div className="tm-salon">
            <img src={salon.image} alt="" />
            <div>
              <h2>{salon.name}</h2>
              <p>{salon.address}</p>
            </div>
          </div>
          <div className="tm-items">
            {rows.map(([name, , price, len]) => (
              <div key={name}>
                <div>
                  {name}
                  <small>{duration(len)}</small>
                </div>
                <strong>{money(price)}</strong>
              </div>
            ))}
          </div>
          <div className="tm-summary">
            <span>
              <Clock3 size={16} />
              {duration(minutes)} · {money(total)}
            </span>
            <button onClick={onBack}>Edit services</button>
          </div>
        </aside>
        <section className="tm-picker">
          <div className="tm-row">
            <h2>{dateLabel(day, { month: "long", year: "numeric" })}</h2>
            <div className="tm-arrows">
              {[-1, 1].map((n, i) => (
                <button
                  key={n}
                  aria-label={i ? "Later dates" : "Earlier dates"}
                  onClick={() =>
                    strip.current.scrollBy({
                      left: n * strip.current.clientWidth * 0.85,
                      behavior: "smooth",
                    })
                  }
                >
                  {i ? <ChevronRight size={19} /> : <ChevronLeft size={19} />}
                </button>
              ))}
            </div>
          </div>
          <div
            ref={strip}
            className="tm-strip"
            role="group"
            aria-label="Appointment date"
          >
            {days.map((d) => (
              <button
                key={d}
                aria-pressed={d === day}
                aria-label={dateLabel(d, {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
                onClick={(e) => {
                  choose(d);
                  e.currentTarget.scrollIntoView({
                    block: "nearest",
                    inline: "nearest",
                  });
                }}
              >
                {d === today ? "Today" : dateLabel(d, { weekday: "short" })}
                <b>{new Date(d * dayMs).getUTCDate()}</b>
                <small>{dateLabel(d, { month: "short" })}</small>
              </button>
            ))}
          </div>
          <div className="tm-row tm-times">
            <h2>Available times</h2>
            <small>IST · Pune</small>
          </div>
          {periods.map(([name, Icon, from, to]) => {
            const group = open.filter((t) => t >= from && t < to);
            return group.length ? (
              <section className="tm-group" key={name}>
                <h3>
                  <Icon size={17} />
                  {name}
                </h3>
                <div>
                  {group.map((t) => (
                    <button
                      key={t}
                      aria-pressed={valid && t === start}
                      onClick={() => pick(t)}
                    >
                      {valid && start === t && <Check size={14} />}
                      {time(t)}
                    </button>
                  ))}
                </div>
              </section>
            ) : null;
          })}
          {!open.length && (
            <div className="tm-empty">
              <CalendarDays />
              <h3>No openings for {duration(minutes)}</h3>
              <p>Try a different day or edit your services.</p>
              {days.some((d) => d > day && slots(d).length) && (
                <button
                  onClick={() => {
                    const d = days.find((d) => d > day && slots(d).length);
                    choose(d);
                    strip.current.children[d - today].scrollIntoView({
                      block: "nearest",
                      inline: "nearest",
                    });
                  }}
                >
                  Next available day <ArrowRight size={16} />
                </button>
              )}
            </div>
          )}
          <p className="tm-note">
            Sample availability · Only times that fit your services are shown.
          </p>
        </section>
      </main>
      <footer>
        <div>
          <div aria-live="polite">
            <strong>{dateLabel(day)}</strong>
            <small>
              {valid
                ? time(start) + " – " + time(start + minutes)
                : "Select a time"}
            </small>
          </div>
          <button className="tm-primary" disabled={!valid} onClick={review}>
            Review booking <ArrowRight size={18} />
          </button>
        </div>
      </footer>
      <dialog
        ref={dialog}
        aria-labelledby="tm-title"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        {valid && (
          <div className="tm-modal">
            <div className="tm-row">
              <h2 id="tm-title">Appointment summary</h2>
              <button aria-label="Close" onClick={() => dialog.current.close()}>
                <X size={20} />
              </button>
            </div>
            <h3>{salon.name}</h3>
            <p>
              {dateLabel(day)} · {time(start)} – {time(start + minutes)} IST
            </p>
            <div className="tm-items">
              {rows.map(([name, , price]) => (
                <div key={name}>
                  <span>{name}</span>
                  <strong>{money(price)}</strong>
                </div>
              ))}
            </div>
            <div className="tm-row">
              <strong>Total · {duration(minutes)}</strong>
              <strong>{money(total)}</strong>
            </div>
            <p className="tm-note">
              Preview only. No appointment has been reserved.
            </p>
            <button
              className="tm-primary"
              onClick={() => dialog.current.close()}
            >
              Change date or time
            </button>
          </div>
        )}
      </dialog>
    </div>
  );
}
