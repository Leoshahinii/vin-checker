import { useEffect } from "react";

// Vetë skripti i adsbygoogle.js ngarkohet gjithmonë te <head> (client/index.html),
// i kërkuar nga Google për verifikimin e faqes — këtu vetëm regjistrojmë njësinë.
const ADSENSE_CLIENT = import.meta.env.VITE_ADSENSE_CLIENT_ID;

export default function AdSlot({ slotId }) {
  const configured = Boolean(ADSENSE_CLIENT && slotId);

  useEffect(() => {
    if (!configured) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (err) {
      console.error("AdSense push dështoi:", err);
    }
  }, [configured]);

  if (!configured) {
    return (
      <div className="ad-slot ad-slot--placeholder">
        <span>Hapësirë reklame (konfiguro VITE_ADSENSE_* në client/.env)</span>
      </div>
    );
  }

  return (
    <ins
      className="adsbygoogle ad-slot"
      style={{ display: "block" }}
      data-ad-client={ADSENSE_CLIENT}
      data-ad-slot={slotId}
      data-ad-format="auto"
      data-full-width-responsive="true"
    />
  );
}
