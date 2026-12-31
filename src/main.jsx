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
import { isAuthenticated, logout, getUser } from "./lib/auth";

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
  const [contact, setContact] = useState(() => {
    const user = getUser();
    return user
      ? { fullName: user.fullName || "", phone: user.phone || "" }
      : { fullName: "", phone: "" };
  });

  // Auth guard: if not logged in, force login page
  useEffect(() => {
    if (!isAuthenticated() && !["#login", "#signup", "#verify"].includes(route)) {
      window.location.hash = "#login";
    }
  }, [route, isAuthenticated()]);

  function getSlots(day, minutes, id, now) {
    return availableTimes(day, minutes, id, now).filter((m) => {
      const ms = day * 86400000 - 19800000 + m * 60000;
      return !ledger.current.some(
        (b) => ms < b.ms + b.minutes * 60000 && ms + minutes * 60000 > b.ms,
      );
    });
  }

  async function confirm(data) {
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
        ? "Review booking · SalonStudio"
        : route === "#time"
          ? "Date & time · SalonStudio"
          : (salon?.name ||
              { "#login": "Log in", "#signup": "Sign up" }[route] ||
              (route === "#verify"
                ? "Verify email"
                : route === "#location"
                  ? "Choose location"
                  : "Explore salons")) + " · SalonStudio";
  }, [route]);

  const current = examples.find((s) => s.id === draft.salonId);

  // Auth-protected routes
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
        email={getUser()?.email || ""}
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
        email={getUser()?.email || ""}
        onChangeLocation={() => (location.hash = "location")}
        onLogout={() => {
          logout();
        }}
      />
    );

  if (route === "#login")
    return (
      <Login
        initialEmail={getUser()?.email || ""}
        signupHref="#signup"
      />
    );

  if (route === "#signup")
    return (
      <Signup
        initialValues={undefined}
        loginHref="#login"
      />
    );

  return (
    <VerifyEmail
      email={sessionStorage.getItem("sd_pending_email") || getUser()?.email || ""}
      onChangeEmail={() => {
        const origin = sessionStorage.getItem("sd_verify_origin") || "#login";
        sessionStorage.removeItem("sd_verification_token");
        sessionStorage.removeItem("sd_pending_email");
        sessionStorage.removeItem("sd_verify_origin");
        window.location.hash = origin;
      }}
      preview={false}
    />
  );
}

createRoot(document.getElementById("root")).render(<App />);
