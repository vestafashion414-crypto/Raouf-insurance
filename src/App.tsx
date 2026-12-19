import { useState, useEffect } from "react";
import QuoteForm from "./components/QuoteForm";
import DocumentUpload from "./components/DocumentUpload";
import AboutSection from "./components/AboutSection";
import BottomBar from "./components/BottomBar";
import VideoBackground from "./components/VideoBackground";
import { type QuoteFormData, type PriceResult } from "./data";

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
  const [reducedMotion, setReducedMotion] = useState(() => prefersReducedMotion());

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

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

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-transparent pb-20">
      <VideoBackground reducedMotion={reducedMotion} />

      <div className="relative z-10">
        {view === "form" && <QuoteForm onPriceCalculated={handlePriceCalculated} />}
        {view === "documents" && form && price && (
          <DocumentUpload form={form} price={price} onNewQuote={handleNewQuote} />
        )}
        <AboutSection />
      </div>

      <BottomBar onGetQuote={() => setView("form")} />
    </div>
  );
}
