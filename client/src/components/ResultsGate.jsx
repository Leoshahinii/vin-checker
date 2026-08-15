import { useEffect, useState } from "react";
import AdSlot from "./AdSlot";

const GATE_SECONDS = Number(import.meta.env.VITE_GATE_SECONDS) || 5;
const SLOT_1 = import.meta.env.VITE_ADSENSE_SLOT_GATE_1;
const SLOT_2 = import.meta.env.VITE_ADSENSE_SLOT_GATE_2;

export default function ResultsGate({ onContinue }) {
  const [secondsLeft, setSecondsLeft] = useState(GATE_SECONDS);

  useEffect(() => {
    if (secondsLeft <= 0) return undefined;
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const canContinue = secondsLeft <= 0;

  return (
    <div className="results-gate">
      <p className="results-gate-note">Duke përgatitur rezultatet e tua...</p>

      <AdSlot slotId={SLOT_1} />
      <AdSlot slotId={SLOT_2} />

      <button
        type="button"
        className="results-gate-button"
        onClick={onContinue}
        disabled={!canContinue}
      >
        {canContinue ? "Shiko rezultatet →" : `Shiko rezultatet (${secondsLeft})`}
      </button>
    </div>
  );
}
