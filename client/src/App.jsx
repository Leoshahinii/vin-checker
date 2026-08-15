import { useState } from "react";
import VinForm from "./components/VinForm";
import VehicleDetails from "./components/VehicleDetails";
import InfoSections from "./components/InfoSections";
import ResultsGate from "./components/ResultsGate";
import { fetchVin } from "./services/vinApi";
import "./App.css";

function App() {
  const [pendingResult, setPendingResult] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleSearch(vin) {
    setLoading(true);
    setError(null);
    setResult(null);
    setPendingResult(null);
    try {
      const data = await fetchVin(vin);
      setPendingResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <header className="site-header">
        <div className="site-header-inner">
          <span className="brand">VIN Check</span>
          <span className="badge">Falas · VinAudit + NHTSA</span>
        </div>
      </header>

      <main className="app">
        <div className="hero">
          <h1>Kontrolli i Shasisë (VIN)</h1>
          <p>Vendos numrin e shasisë (17 karaktere) të makinës për të parë specifikimet, tërheqjet dhe më shumë.</p>
        </div>

        <VinForm onSubmit={handleSearch} loading={loading} />

        {error && <div className="error-banner">{error}</div>}
        {loading && <div className="loading-banner">Duke marrë të dhënat...</div>}

        {pendingResult && !result && (
          <ResultsGate onContinue={() => setResult(pendingResult)} />
        )}

        {result && <VehicleDetails data={result} />}

        <InfoSections />
      </main>

      <footer className="site-footer">
        <p>
          Të dhënat ofrohen nga VinAudit dhe/ose NHTSA vPIC (SHBA). Ky mjet shërben vetëm për
          qëllime informative dhe nuk zëvendëson një inspektim profesional të mjetit.
        </p>
      </footer>
    </div>
  );
}

export default App;
