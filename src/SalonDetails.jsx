import React, { useState, useRef } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Heart,
  Clock3,
  Star,
  MapPin,
  Plus,
  Check,
  Scissors,
  Flower2,
  Paintbrush,
  Sparkles,
  X,
  CalendarDays,
} from "lucide-react";
import "@fontsource/manrope/latin-500.css";
import "@fontsource/manrope/latin-700.css";
import "@fontsource/manrope/latin-800.css";
import logo from "./assets/logo.png";
import "./SalonDetails.css";

const icons = {
  Hair: Scissors,
  Spa: Flower2,
  Nails: Paintbrush,
  Skin: Sparkles,
};
const money = (value) => "₹" + value.toLocaleString("en-IN");
const duration = (n) =>
  n < 60
    ? n + " min"
    : Math.floor(n / 60) + " hr" + (n % 60 ? " " + (n % 60) + " min" : "");
export default function SalonDetails({
  salon,
  services,
  saved,
  onFavorite,
  onBack,
  onContinue,
  initialSelection = [],
}) {
  const [selected, select] = useState(initialSelection);
  const [filter, setFilter] = useState("All");
  const sheet = useRef(null);
  const categories = [
    "All",
    ...new Set(salon.ids.map((id) => services[id][1])),
  ];
  const visible = salon.ids.filter(
    (id) => filter === "All" || services[id][1] === filter,
  );
  const sum = (key) =>
    selected.reduce((total, id) => total + services[id][key], 0);
  const total = sum(2),
    minutes = sum(3);
  function toggle(id) {
    select((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  }
  function proceed() {
    if (!selected.length) return;
    if (onContinue)
      return onContinue({
        salonId: salon.id,
        serviceIds: selected,
        total,
        minutes,
      });
    sheet.current.showModal();
  }
  return (
    <div className="detail">
      <header className="dt-header">
        <div className="dt-brand">
          <img src={logo} alt="" />
          Salon<b>Studio</b>
        </div>
        <button onClick={onBack}>
          <ArrowLeft size={18} />
          Explore salons
        </button>
      </header>
      <main className="dt-layout">
        <section className="dt-salon">
          <div className="dt-hero">
            <img src={salon.image} alt={salon.name + " interior"} />
            <button
              className="dt-back"
              aria-label="Back to Explore"
              onClick={onBack}
            >
              <ArrowLeft size={21} />
            </button>
            <button
              className="dt-save"
              aria-label="Save salon"
              aria-pressed={saved}
              onClick={onFavorite}
            >
              <Heart size={21} fill={saved ? "currentColor" : "none"} />
            </button>
          </div>
          <div className="dt-overview">
            <h1>{salon.name}</h1>
            <div className="dt-meta">
              <Star size={17} fill="#f7ad27" color="#f7ad27" />
              <strong>{salon.rating}</strong> ({salon.reviews} reviews)
              <span>·</span>
              {salon.km.toFixed(1)} km
            </div>
            <p>
              <MapPin size={17} />
              {salon.address}, Pune
            </p>
            <p>
              <Clock3 size={17} />
              Daily · 10 AM – 8 PM
            </p>
          </div>
        </section>
        <section className="dt-menu">
          <div className="dt-title">
            <h2>Choose services</h2>
            {selected.length > 0 && (
              <button onClick={() => select([])}>Clear all</button>
            )}
          </div>
          <div className="dt-filters" role="group" aria-label="Categories">
            {categories.map((name) => (
              <button
                key={name}
                aria-pressed={filter === name}
                onClick={() => setFilter(name)}
              >
                {name}
              </button>
            ))}
          </div>
          <div className="dt-list">
            {visible.map((id) => {
              const [name, cat, cost, time] = services[id],
                Icon = icons[cat] || Scissors,
                chosen = selected.includes(id);
              return (
                <button
                  key={id}
                  className="dt-service"
                  onClick={() => toggle(id)}
                  aria-label={name + ", " + money(cost) + ", " + duration(time)}
                  aria-pressed={chosen}
                >
                  <span className="dt-icon">
                    <Icon size={21} />
                  </span>
                  <span className="dt-name">
                    {name}
                    <small>{duration(time)}</small>
                  </span>
                  <strong>{money(cost)}</strong>
                  <span className="dt-add">
                    {chosen ? <Check size={17} /> : <Plus size={18} />}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="dt-note">Preview · Sample prices and hours</div>
        </section>
      </main>
      <footer>
        <div className="dt-bar">
          <div aria-live="polite">
            <strong>{money(total)}</strong>
            <small>
              {selected.length
                ? selected.length + " selected · " + duration(minutes)
                : "No services selected"}
            </small>
          </div>
          <button
            className="dt-cta"
            disabled={!selected.length}
            onClick={proceed}
          >
            See availability <ArrowRight size={18} />
          </button>
        </div>
      </footer>
      <dialog
        ref={sheet}
        aria-labelledby="dt-review"
        onClick={(e) => {
          if (e.target === sheet.current) sheet.current.close();
        }}
      >
        <div className="dt-review">
          <div className="dt-title">
            <h2 id="dt-review">Your selection</h2>
            <button aria-label="Close" onClick={() => sheet.current.close()}>
              <X size={21} />
            </button>
          </div>
          <p>{salon.name}</p>
          {selected.map((id) => (
            <div className="dt-item" key={id}>
              <span>
                {services[id][0]}
                <small>{duration(services[id][3])}</small>
              </span>
              <strong>{money(services[id][2])}</strong>
              <button
                aria-label={"Remove " + services[id][0]}
                onClick={() => {
                  toggle(id);
                  if (selected.length === 1) sheet.current.close();
                }}
              >
                <X size={17} />
              </button>
            </div>
          ))}
          <div className="dt-item">
            <strong>Total · {duration(minutes)}</strong>
            <strong>{money(total)}</strong>
          </div>
          <div className="dt-time">
            <CalendarDays size={21} />
            <div>
              Next sample opening
              <small>
                {salon.today ? "Today" : "Tomorrow"} · {salon.time}
              </small>
            </div>
          </div>
          <p className="dt-note">
            This preview doesn’t reserve a time. Availability for your full
            selection needs confirmation.
          </p>
          <button className="dt-cta" onClick={() => sheet.current.close()}>
            Edit services
          </button>
        </div>
      </dialog>
    </div>
  );
}
