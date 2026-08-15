import { useState } from "react";

const VIN_REGEX = /^[A-HJ-NPR-Z0-9]{17}$/i;

export default function VinForm({ onSubmit, loading }) {
  const [vin, setVin] = useState("");
  const [touched, setTouched] = useState(false);

  const isValid = VIN_REGEX.test(vin.trim());

  function handleSubmit(e) {
    e.preventDefault();
    setTouched(true);
    if (!isValid) return;
    onSubmit(vin.trim().toUpperCase());
  }

  return (
    <form className="vin-form" onSubmit={handleSubmit}>
      <label htmlFor="vin">Numri i shasisë (VIN)</label>
      <div className="vin-form-row">
        <input
          id="vin"
          type="text"
          value={vin}
          maxLength={17}
          placeholder="p.sh. 1HGCM82633A004352"
          onChange={(e) => setVin(e.target.value.toUpperCase())}
          onBlur={() => setTouched(true)}
          disabled={loading}
          autoComplete="off"
        />
        <button type="submit" disabled={loading || !isValid}>
          {loading ? "Duke kërkuar..." : "Kërko"}
        </button>
      </div>
      {touched && !isValid && (
        <p className="field-error">
          VIN-i duhet të ketë saktësisht 17 karaktere alfanumerike (pa shkronjat I, O, Q).
        </p>
      )}
    </form>
  );
}
