import { useState, lazy, Suspense } from "react";
import QuoteForm from "./components/QuoteForm";
import DocumentUpload from "./components/DocumentUpload";
import AboutSection from "./components/AboutSection";
import BottomBar from "./components/BottomBar";
import { type QuoteFormData, type PriceResult } from "./data";

const CinematicExperience = lazy(() => import("./components/CinematicExperience"));

type View = "form" | "documents";

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export default function App() {
  const [view, setView] = useState<View>("form");
  const [form, setForm] = useState<QuoteFormData | null>(null);
  const [price, setPrice] = useState<PriceResult | null>(null);
  const [cinemaDone, setCinemaDone] = useState(() => prefersReducedMotion());

  const handlePriceCalculated = (formData: QuoteFormData, result: PriceResult) => {
    setForm(formData);
    setPrice(result);
    if (!result.needsContact) {
      setView("documents");
    }
  };

  const handleNewQuote = () => {
    setForm(null);
    setPrice(null);
    setView("form");
  };

  const goQuote = () => {
    if (!cinemaDone) {
      window.scrollTo(0, window.innerHeight * 5 + 10);
      setCinemaDone(true);
    }
    setView("form");
    document.getElementById("quote")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-ink-950 pb-20">
      {!cinemaDone && (
        <Suspense fallback={null}>
          <CinematicExperience
            reducedMotion={prefersReducedMotion()}
            onComplete={() => setCinemaDone(true)}
          />
        </Suspense>
      )}

      {/* scroll runway for the 5 story scenes */}
      {!cinemaDone && <div style={{ height: "500vh" }} aria-hidden />}

      <div id="quote" className="relative z-10">
        {view === "form" && <QuoteForm onPriceCalculated={handlePriceCalculated} />}
        {view === "documents" && form && price && (
          <DocumentUpload form={form} price={price} onNewQuote={handleNewQuote} />
        )}
        <AboutSection />
      </div>

      <BottomBar onGetQuote={goQuote} />
    </div>
  );
}
