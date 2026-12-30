import React, { useState, useRef, useEffect } from "react";
import {
  MapPin,
  ChevronDown,
  Heart,
  Search,
  SlidersHorizontal,
  Scissors,
  Flower2,
  Sparkles,
  Paintbrush,
  LayoutGrid,
  Star,
  Clock3,
  ArrowRight,
  CalendarDays,
  Compass,
  UserRound,
  X,
  Navigation,
  MapPinOff,
  Check,
} from "lucide-react";
import "@fontsource/manrope/latin-500.css";
import "@fontsource/manrope/latin-700.css";
import "@fontsource/manrope/latin-800.css";
import logo from "./assets/logo.png";
import one from "./assets/one.jpg";
import two from "./assets/two.jpg";
import three from "./assets/three.jpg";
import "./Explore.css";

// Sample neighbourhood centres and fictional salon data for the preview.
export const areas = [
  ["Koregaon Park", 18.5362, 73.8938],
  ["Kalyani Nagar", 18.5481, 73.9021],
  ["Viman Nagar", 18.5679, 73.9143],
  ["Baner", 18.559, 73.786],
  ["Aundh", 18.558, 73.807],
  ["Shivaji Nagar", 18.531, 73.847],
  ["Kothrud", 18.507, 73.808],
  ["Hadapsar", 18.508, 73.926],
].map(([name, latitude, longitude]) => ({
  name,
  latitude,
  longitude,
  city: "Pune",
}));
const categories = [
  ["All", LayoutGrid],
  ["Hair", Scissors],
  ["Nails", Paintbrush],
  ["Skin", Sparkles],
  ["Spa", Flower2],
];
export const services = [
  ["Haircut & styling", "Hair", 650, 45],
  ["Hair spa", "Hair", 950, 60],
  ["Head massage", "Spa", 450, 30],
  ["Classic manicure", "Nails", 550, 40],
  ["Glow facial", "Skin", 1200, 60],
  ["Beard trim", "Hair", 250, 20],
];
export const examples = [
  {
    id: 1,
    name: "Studio Noir",
    address: "Lane 5, Koregaon Park",
    latitude: 18.5398,
    longitude: 73.8938,
    rating: 4.9,
    reviews: 186,
    image: one,
    ids: [0, 1, 2, 3, 4],
    today: true,
    time: "3:30 PM",
  },
  {
    id: 2,
    name: "Blush & Bloom",
    address: "North Main Road, Koregaon Park",
    latitude: 18.5362,
    longitude: 73.9023,
    rating: 4.8,
    reviews: 124,
    image: two,
    ids: [0, 1, 3, 4],
    today: true,
    time: "4:15 PM",
  },
  {
    id: 3,
    name: "The Cutting Room",
    address: "Lane 7, Koregaon Park",
    latitude: 18.521,
    longitude: 73.8938,
    rating: 4.7,
    reviews: 92,
    image: three,
    ids: [0, 2, 5],
    today: false,
    time: "10:00 AM",
  },
];
export function distanceKm(a, b) {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((b.latitude - a.latitude) * rad) / 2) ** 2 +
    Math.cos(a.latitude * rad) *
      Math.cos(b.latitude * rad) *
      Math.sin(((b.longitude - a.longitude) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(Math.min(1, h)));
}
const price = (n) => "₹" + n.toLocaleString("en-IN");
const when = (s) => (s.today ? "Today" : "Tomorrow") + " · " + s.time;
function Sheet({ title, close, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="ex-sheet"
      aria-labelledby="ex-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="ex-in">
        <div className="ex-row">
          <h2 id="ex-title">{title}</h2>
          <button aria-label="Close" onClick={close}>
            <X size={21} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export default function Explore({
  area = areas[0],
  salons = examples,
  saved,
  onSavedChange,
  email = "ananya@example.com",
  onChangeLocation = () => (location.hash = "location"),
  onLogout = () => (location.hash = "login"),
  onOpenSalon,
  onBookings,
  bookings = [],
  onProfile,
}) {
  const [local, setLocal] = useState([]),
    favorites = saved ?? local;
  const [category, setCategory] = useState("All"),
    [query, setQuery] = useState(""),
    [order, setOrder] = useState("Nearest"),
    [today, setToday] = useState(false),
    [onlySaved, showSaved] = useState(false),
    [sheet, setSheet] = useState(null);
  const near = salons
    .map((s) => ({ ...s, km: distanceKm(area, s) }))
    .filter((s) => s.km <= 2);
  const matches = near
    .filter(
      (s) => (!onlySaved || favorites.includes(s.id)) && (!today || s.today),
    )
    .map((s) => ({
      ...s,
      matching: s.ids.filter(
        (i) =>
          (category === "All" || services[i][1] === category) &&
          [s.name, s.address, services[i][0], services[i][1]]
            .join(" ")
            .toLowerCase()
            .includes(query.trim().toLowerCase()),
      ),
    }))
    .filter((s) => s.matching.length);
  const min = (s) => Math.min(...s.matching.map((i) => services[i][2]));
  matches.sort((a, b) =>
    order === "Top rated"
      ? b.rating - a.rating
      : order === "Lowest price"
        ? min(a) - min(b)
        : a.km - b.km,
  );
  function reset() {
    setCategory("All");
    setQuery("");
    setOrder("Nearest");
    setToday(false);
    showSaved(false);
  }
  function favorite(id) {
    (onSavedChange ?? setLocal)(
      favorites.includes(id)
        ? favorites.filter((k) => k !== id)
        : [...favorites, id],
    );
  }
  const active = order !== "Nearest" || today;
  const close = () => setSheet(null);
  return (
    <div className="ex">
      <header className="ex-top">
        <div className="ex-wrap ex-row">
          <div className="ex-brand">
            <img src={logo} alt="SalonStudio" />
            <span>
              Salon<b>Studio</b>
            </span>
          </div>
          <button className="ex-location" onClick={onChangeLocation}>
            <span>Search area</span>
            <strong>
              {area.name}
              <ChevronDown size={16} />
            </strong>
          </button>
          <button
            className={"ex-heart " + (onlySaved ? "chosen" : "")}
            aria-label="Saved salons"
            aria-pressed={onlySaved}
            onClick={() => showSaved(!onlySaved)}
          >
            <Heart size={21} fill={onlySaved ? "currentColor" : "none"} />
            {favorites.length > 0 && <sup>{favorites.length}</sup>}
          </button>
        </div>
      </header>
      <main className="ex-wrap">
        <div className="ex-heading">
          <h1>Find your salon</h1>
          <div className="ex-tools">
            <div className="ex-search">
              <Search size={20} />
              <input
                aria-label="Search salons or services"
                placeholder="Search salons or services"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {query && (
                <button aria-label="Clear search" onClick={() => setQuery("")}>
                  <X size={17} />
                </button>
              )}
            </div>
            <button
              className={"ex-filter " + (active ? "chosen" : "")}
              aria-label="Filters"
              onClick={() => setSheet("Filters")}
            >
              <SlidersHorizontal size={20} />
            </button>
          </div>
        </div>
        <div className="ex-cats" role="group" aria-label="Service categories">
          {categories.map(([name, Icon]) => (
            <button
              key={name}
              aria-pressed={name === category}
              onClick={() => setCategory(name)}
            >
              <span>
                <Icon size={22} />
              </span>
              {name}
            </button>
          ))}
        </div>
        <div className="ex-row ex-title">
          <h2>{onlySaved ? "Saved salons" : "Nearby salons"}</h2>
          <span>
            <MapPin size={15} />
            Within 2 km
          </span>
        </div>
        {active && (
          <button
            className="ex-clear"
            onClick={() => {
              setOrder("Nearest");
              setToday(false);
            }}
          >
            {[order, today ? "Available today" : ""]
              .filter(Boolean)
              .join(" · ")}{" "}
            <X size={15} />
          </button>
        )}
        <section className="ex-grid" aria-label="Salon results">
          {matches.map((s) => (
            <article key={s.id}>
              <div className="ex-photo">
                <img src={s.image} alt="" />
                <span>
                  <Navigation size={14} />
                  {s.km.toFixed(1)} km
                </span>
                <button
                  aria-label={"Save " + s.name}
                  aria-pressed={favorites.includes(s.id)}
                  onClick={() => favorite(s.id)}
                >
                  <Heart
                    size={19}
                    fill={favorites.includes(s.id) ? "currentColor" : "none"}
                  />
                </button>
              </div>
              <div className="ex-info">
                <div className="ex-row">
                  <h3>{s.name}</h3>
                  <span className="ex-rating">
                    <Star size={15} fill="#f7af31" color="#f7af31" />
                    {s.rating} <small>({s.reviews})</small>
                  </span>
                </div>
                <p>{s.address}</p>
                <div className="ex-next">
                  <Clock3 size={15} />
                  Next slot · {when(s)}
                </div>
                <div className="ex-row ex-foot">
                  <span>
                    From <strong>{price(min(s))}</strong>
                  </span>
                  <button
                    aria-label={"View services at " + s.name}
                    onClick={() => (onOpenSalon ? onOpenSalon(s) : setSheet(s))}
                  >
                    View services <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>
        {!matches.length && (
          <section className="ex-empty" role="status">
            <MapPinOff size={36} />
            <h3>
              {!near.length
                ? "No salons within 2 km"
                : onlySaved
                  ? "No saved matches nearby"
                  : "No matching salons"}
            </h3>
            <p>
              {near.length
                ? "Try another service or clear your filters."
                : "Try Koregaon Park to explore the sample salons."}
            </p>
            <button
              className="ex-action"
              onClick={near.length ? reset : onChangeLocation}
            >
              {near.length ? "Clear filters" : "Change location"}
            </button>
          </section>
        )}
        <p className="ex-note">
          Preview · Sample salons, prices and availability
        </p>
      </main>
      <nav aria-label="Main navigation">
        <div>
          {[
            [
              Compass,
              "Explore",
              () => {
                reset();
                window.scrollTo(0, 0);
              },
            ],
            [
              CalendarDays,
              "Bookings",
              onBookings ?? (() => setSheet("Bookings")),
            ],
            [UserRound, "Profile", onProfile ?? (() => setSheet("Profile"))],
          ].map(([Icon, name, fn]) => (
            <button
              key={name}
              onClick={fn}
              aria-current={name === "Explore" ? "page" : undefined}
            >
              <Icon size={22} />
              {name}
            </button>
          ))}
        </div>
      </nav>
      {sheet && (
        <Sheet title={sheet.name || sheet} close={close}>
          {sheet === "Filters" ? (
            <>
              <div className="ex-options">
                {["Nearest", "Top rated", "Lowest price"].map((x) => (
                  <button
                    key={x}
                    aria-pressed={order === x}
                    onClick={() => setOrder(x)}
                  >
                    {x}
                    {order === x && <Check size={19} />}
                  </button>
                ))}
              </div>
              <label>
                <input
                  type="checkbox"
                  checked={today}
                  onChange={(e) => setToday(e.target.checked)}
                />
                Available today
              </label>
              <button className="ex-action" onClick={close}>
                Show {matches.length}{" "}
                {matches.length === 1 ? "salon" : "salons"}
              </button>
            </>
          ) : sheet === "Profile" ? (
            <>
              <p>{email}</p>
              <button
                className="ex-option"
                onClick={() => {
                  close();
                  showSaved(true);
                }}
              >
                Saved salons ({favorites.length})
              </button>
              <button className="ex-option" onClick={onChangeLocation}>
                Change location
              </button>
              <button className="ex-action" onClick={onLogout}>
                Log out
              </button>
            </>
          ) : sheet === "Bookings" ? (
            <>
              {bookings.length ? (
                bookings.map((b) => (
                  <div key={b.id} className="ex-service">
                    <strong>
                      {b.name} · {b.id}
                    </strong>
                    <p>{b.label}</p>
                    <small>
                      {b.serviceNames} · ₹{b.total.toLocaleString("en-IN")}
                    </small>
                  </div>
                ))
              ) : (
                <p>No appointments booked in this preview.</p>
              )}
              <button className="ex-action" onClick={close}>
                Explore salons
              </button>
            </>
          ) : (
            <>
              <p>{sheet.address}</p>
              <div className="ex-next">
                <Clock3 size={16} />
                Next slot · {when(sheet)}
              </div>
              {sheet.matching.map((i) => (
                <div className="ex-row ex-service" key={i}>
                  <div>
                    {services[i][0]}
                    <small>{services[i][3]} min</small>
                  </div>
                  <strong>{price(services[i][2])}</strong>
                </div>
              ))}
              <button className="ex-action" onClick={close}>
                Back to explore
              </button>
            </>
          )}
        </Sheet>
      )}
    </div>
  );
}
