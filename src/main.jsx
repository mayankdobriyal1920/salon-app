import ReviewBooking from "./ReviewBooking";
import DateTime, { availableTimes } from "./DateTime";
import SalonDetails from "./SalonDetails";
import Explore, { areas, examples, services, distanceKm } from "./Explore";
import LocationPage from "./LocationPage";
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import Login from "./Login";
import Signup from "./Signup";
import VerifyEmail from "./VerifyEmail";

const demoRequest = () => new Promise((resolve) => setTimeout(resolve, 450));
async function demoVerify({ code }) {
  await demoRequest();
  return code === "123456";
}
function App() {
  const [area, setArea] = useState(areas[0]);
  const [saved, setSaved] = useState([]);
  const [route, setRoute] = useState(location.hash);
  const [draft, setDraft] = useState(() => ({
    salonId: 1,
    serviceIds: [0, 2],
    startAt: new Date(
      (Math.floor((Date.now() + 19800000) / 86400000) + 1) * 86400000 +
        16200000,
    ).toISOString(),
  }));
  const [bookings, setBookings] = useState([]);
  const ledger = React.useRef([]);
  const [contact, setContact] = useState({
    fullName: "Ananya Sharma",
    phone: "+91 98765 43210",
  });
  function getSlots(day, minutes, id, now) {
    return availableTimes(day, minutes, id, now).filter((m) => {
      const ms = day * 86400000 - 19800000 + m * 60000;
      return !ledger.current.some(
        (b) => ms < b.ms + b.minutes * 60000 && ms + minutes * 60000 > b.ms,
      );
    });
  }
  function confirm(data) {
    const ms = Date.parse(data.startAt);
    if (
      !getSlots(
        Math.floor((ms + 19800000) / 86400000),
        data.minutes,
        data.salonId,
        Date.now(),
      ).includes(((ms + 19800000) % 86400000) / 60000)
    )
      throw Error("Slot unavailable");
    const item = { ...data, ms, id: "SD" + (1042 + ledger.current.length) };
    ledger.current = [...ledger.current, item];
    setBookings(ledger.current);
    return item;
  }
  const salon = examples.find((s) => route === "#salon-" + s.id) || null;
  const [session, setSession] = useState({
    origin: "#login",
    email: "ananya@example.com",
  });
  useEffect(() => {
    function navigate() {
      setRoute(location.hash);
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);
  useEffect(() => {
    document.title =
      !route || route === "#review"
        ? "Review booking · SalonDesk"
        : route === "#time"
          ? "Date & time · SalonDesk"
          : (salon?.name ||
              { "#login": "Log in", "#signup": "Sign up" }[route] ||
              (route === "#verify"
                ? "Verify email"
                : route === "#location"
                  ? "Choose location"
                  : "Explore salons")) + " · SalonDesk";
  }, [route]);
  function begin(data) {
    if (location.hash !== route) return;
    setContact(
      typeof data === "string"
        ? { fullName: "", phone: "" }
        : { fullName: data.fullName, phone: data.phone },
    );
    setSession(
      typeof data === "string"
        ? { origin: "#login", email: data }
        : { origin: "#signup", email: data.email, details: data },
    );
    location.hash = "verify";
  }
  const current = examples.find((s) => s.id === draft.salonId);
  if (
    (!route || route === "#review") &&
    draft.startAt &&
    current &&
    distanceKm(area, current) <= 2
  )
    return (
      <ReviewBooking
        salon={current}
        services={services}
        draft={draft}
        email={session.email}
        contact={contact}
        onContact={setContact}
        onTime={() => (location.hash = "time")}
        onServices={() => (location.hash = "salon-" + current.id)}
        onConfirm={confirm}
        receipt={bookings.find(
          (b) =>
            b.startAt === draft.startAt &&
            b.salonId === draft.salonId &&
            b.serviceIds.join() === draft.serviceIds.join(),
        )}
        onExplore={() => (location.hash = "explore")}
      />
    );
  if (
    (route === "#time" || route === "#review" || !route) &&
    current &&
    distanceKm(area, current) <= 2
  )
    return (
      <DateTime
        initialStart={draft.startAt}
        getSlots={getSlots}
        onReview={(data) => {
          setDraft(data);
          location.hash = "review";
        }}
        salon={current}
        services={services}
        serviceIds={draft.serviceIds}
        onBack={() => (location.hash = "salon-" + current.id)}
      />
    );
  if (salon && distanceKm(area, salon) <= 2)
    return (
      <SalonDetails
        key={salon.id}
        initialSelection={draft.salonId === salon.id ? draft.serviceIds : []}
        onContinue={(value) => {
          setDraft({
            ...value,
            startAt:
              value.salonId === draft.salonId ? draft.startAt : undefined,
          });
          location.hash = "time";
        }}
        salon={{ ...salon, km: distanceKm(area, salon) }}
        services={services}
        saved={saved.includes(salon.id)}
        onFavorite={() =>
          setSaved((prev) =>
            prev.includes(salon.id)
              ? prev.filter((id) => id !== salon.id)
              : [...prev, salon.id],
          )
        }
        onBack={() => (location.hash = "explore")}
      />
    );
  if (route === "#location")
    return (
      <LocationPage
        areas={areas}
        onBack={() => (location.hash = "explore")}
        onSelect={(place) => {
          setArea(place);
          location.hash = "explore";
        }}
      />
    );
  if (!["#login", "#signup", "#verify"].includes(route))
    return (
      <Explore
        bookings={bookings}
        onOpenSalon={(s) => (location.hash = "salon-" + s.id)}
        area={area}
        saved={saved}
        onSavedChange={setSaved}
        email={session.email}
        onChangeLocation={() => (location.hash = "location")}
        onLogout={() => {
          setSaved([]);
          ledger.current = [];
          setBookings([]);
          setContact({ fullName: "", phone: "" });
          setDraft({ salonId: 1, serviceIds: [0, 2] });
          setArea(areas[0]);
          setSession({ origin: "#login", email: "" });
          location.hash = "login";
        }}
      />
    );
  if (route === "#login")
    return (
      <Login
        initialEmail={session.email}
        signupHref="#signup"
        requestCode={demoRequest}
        onCodeRequested={begin}
      />
    );
  if (route === "#signup")
    return (
      <Signup
        initialValues={session.details}
        loginHref="#login"
        requestCode={demoRequest}
        onCodeRequested={begin}
      />
    );
  return (
    <VerifyEmail
      email={session.email}
      onChangeEmail={() => (location.hash = session.origin)}
      verifyCode={demoVerify}
      onVerified={() => (location.hash = "location")}
      resendCode={demoRequest}
      preview
    />
  );
}
createRoot(document.getElementById("root")).render(<App />);
