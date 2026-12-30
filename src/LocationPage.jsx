import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ChevronRight,
  MapPin,
  Navigation,
  Search,
  ShieldCheck,
  CheckCircle2,
  LoaderCircle,
  Scissors,
  Store,
  Flower2,
  X,
} from "lucide-react";
import "@fontsource/manrope/latin-500.css";
import "@fontsource/manrope/latin-700.css";
import "@fontsource/manrope/latin-800.css";
import logo from "./assets/logo.png";
import "./LocationPage.css";

const sampleAreas = [
  "Koregaon Park",
  "Kalyani Nagar",
  "Viman Nagar",
  "Baner",
  "Aundh",
  "Shivaji Nagar",
  "Kothrud",
  "Hadapsar",
].map((name) => ({ name, city: "Pune" }));

function Neighbourhood() {
  return (
    <div className="loc-map" aria-hidden="true">
      <svg viewBox="0 0 500 560" preserveAspectRatio="xMidYMid slice">
        <rect width="500" height="560" fill="#f1ebf7" />
        <g transform="rotate(-22 250 280)">
          <path
            fill="#d7eddf"
            d="M40 107h112v98H40zM355 290h150v89H355zM76 413h96v91H76z"
          />
          <path
            stroke="white"
            strokeWidth="10"
            fill="none"
            d="M-100 38H650M-100 105H650M-100 206H650M-100 280H650M-100 382H650M-100 504H650M-100 570H650M37 -100V700M154 -100V700M248 -100V700M354 -100V700M442 -100V700M114 206V382M354 155H650M-100 440H248M304 382V700"
          />
          <path
            fill="none"
            stroke="white"
            strokeWidth="19"
            d="M-100 310Q123 330 230 188T640 42M-50 518L650 314"
          />
        </g>
        <path
          stroke="#d2e5fc"
          strokeWidth="40"
          fill="none"
          d="M-35 355Q90 319 183 432T540 453"
        />
        <circle
          cx="250"
          cy="280"
          r="138"
          fill="#8408d0"
          fillOpacity=".09"
          stroke="#a765d6"
          strokeWidth="2"
          strokeDasharray="6 7"
        />
        <circle cx="250" cy="280" r="78" fill="#8812d2" fillOpacity=".09" />
      </svg>
      <div className="loc-pin">
        <MapPin fill="#7800bd" color="#7800bd" size={90} strokeWidth={1.3} />
        <span>
          <img src={logo} alt="" />
        </span>
      </div>
      {[Scissors, Store, Flower2].map((Icon, i) => (
        <span key={i} className={"loc-place place" + i}>
          <Icon size={22} />
        </span>
      ))}
      <span className="loc-range">2 km</span>
    </div>
  );
}
export default function LocationPage({
  areas = sampleAreas,
  onBack,
  onSelect,
}) {
  const [mode, setMode] = useState("start");
  const [query, search] = useState("");
  const [message, setMessage] = useState("");
  const [choice, choose] = useState(null);
  const ticket = useRef(0);
  const heading = useRef(null);
  const busy = mode === "busy",
    manual = mode === "manual",
    done = mode === "done";
  useEffect(
    () => () => {
      ticket.current++;
    },
    [],
  );
  useEffect(() => {
    if (manual || done) heading.current?.focus();
  }, [manual, done]);
  function show(next) {
    ticket.current++;
    setMessage("");
    search("");
    setMode(next);
  }
  function finish(area) {
    choose(area);
    show("done");
    onSelect?.(area);
  }
  function locate() {
    const id = ++ticket.current;
    setMessage("");
    function fail(err) {
      if (id !== ticket.current) return;
      setMode("start");
      setMessage(
        err?.code === 1
          ? "Location access is blocked. Choose an area below or allow location in your browser settings."
          : err?.code === 3
            ? "Location took too long. Try again or choose an area."
            : "Location is unavailable. Please choose an area manually.",
      );
    }
    if (!navigator.geolocation) return fail();
    setMode("busy");
    try {
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          if (id === ticket.current)
            finish({
              name: "Current location",
              latitude: coords.latitude,
              longitude: coords.longitude,
            });
        },
        fail,
        { timeout: 10000, maximumAge: 60000 },
      );
    } catch {
      fail();
    }
  }
  const filtered = areas.filter((a) =>
    (a.name + " " + a.city).toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <main className="loc-page">
      <article className={"loc-panel " + (manual ? "loc-manual" : "")}>
        <Neighbourhood />
        <section className="loc-body">
          <header>
            {onBack && (
              <button
                aria-label="Back"
                className="loc-back"
                onClick={() => {
                  if (mode !== "start") show("start");
                  else onBack();
                }}
              >
                <ArrowLeft size={20} />
              </button>
            )}
            <div className="loc-brand">
              <img src={logo} alt="" />
              <span>
                Salon<b>Studio</b>
              </span>
            </div>
          </header>
          {manual ? (
            <>
              <h1 tabIndex={-1} ref={heading}>
                Choose your area
              </h1>
              <p>Find salons within 2 km of a neighbourhood.</p>
              <div className="loc-search">
                <Search size={20} />
                <input
                  aria-label="Search areas"
                  placeholder="Search areas in Pune"
                  value={query}
                  onChange={(e) => search(e.target.value)}
                />
                {query && (
                  <button aria-label="Clear search" onClick={() => search("")}>
                    <X size={18} />
                  </button>
                )}
              </div>
              <div className="loc-list">
                {filtered.map((a) => (
                  <button key={a.name + a.city} onClick={() => finish(a)}>
                    <MapPin size={19} />
                    <span>
                      {a.name}
                      <small>{a.city}</small>
                    </span>
                    <ChevronRight size={18} />
                  </button>
                ))}
                {!filtered.length && (
                  <p role="status">
                    No matching areas. Try another neighbourhood.
                  </p>
                )}
              </div>
              <button className="loc-alt" onClick={() => show("start")}>
                Back to location options
              </button>
            </>
          ) : done ? (
            <>
              <CheckCircle2 size={42} color="#7800bd" />
              <h1 tabIndex={-1} ref={heading}>
                Location selected
              </h1>
              <p>
                <strong>
                  {choice.name}
                  {choice.city ? ", " + choice.city : ""}
                </strong>
              </p>
              <p>Your salon search will cover a 2 km radius.</p>
              <button className="loc-primary" onClick={() => show("start")}>
                Change location
              </button>
            </>
          ) : (
            <>
              <h1>Find salons near you</h1>
              <p>
                See salons within 2 km, check available times and book your next
                visit.
              </p>
              <button className="loc-primary" disabled={busy} onClick={locate}>
                {busy ? (
                  <>
                    <LoaderCircle size={20} />
                    Finding your location…
                  </>
                ) : (
                  <>
                    <Navigation size={19} />
                    Use my location
                  </>
                )}
              </button>
              <button className="loc-secondary" onClick={() => show("manual")}>
                <MapPin size={20} />
                Choose area manually
              </button>
              {message && (
                <p className="loc-error" role="alert">
                  {message}
                </p>
              )}
              <div className="loc-note">
                <ShieldCheck size={18} />
                Location access is optional.
              </div>
            </>
          )}
        </section>
      </article>
    </main>
  );
}
