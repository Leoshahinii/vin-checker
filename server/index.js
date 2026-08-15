import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const VINAUDIT_API_KEY = process.env.VINAUDIT_API_KEY;
// Kur backend-i publikohet veçmas nga frontend-i, kufizo CORS te domain-i i frontend-it
// (p.sh. https://vin-checker.vercel.app). E lëmë të hapur (*) nëse s'është vendosur.
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN
  ? process.env.CLIENT_ORIGIN.split(",").map((origin) => origin.trim())
  : true;

const VIN_REGEX = /^[A-HJ-NPR-Z0-9]{17}$/i;

// vPIC returns this literal string for fields that don't apply to a vehicle.
const NHTSA_NA_SENTINEL = "Not Applicable";
// Internal/administrative vPIC fields that aren't useful to show a user.
const NHTSA_FIELD_BLOCKLIST = new Set([
  "ErrorCode",
  "ErrorText",
  "AdditionalErrorText",
  "PossibleValues",
  "PossibleValuesInfo",
  "SuggestedVIN",
  "Note",
]);

app.use(cors({ origin: CLIENT_ORIGIN }));

function buildSummary(attributes, recalls) {
  const attrs = attributes || {};

  const make = attrs.make || attrs.Make || null;
  const model = attrs.model || attrs.Model || null;
  const year = attrs.year || attrs.ModelYear || null;

  let engine = attrs.engine || null;
  if (!engine) {
    const parts = [attrs.DisplacementL && `${attrs.DisplacementL}L`, attrs.EngineCylinders && `${attrs.EngineCylinders}-cil.`, attrs.EngineHP && `${attrs.EngineHP} hp`].filter(Boolean);
    engine = parts.length > 0 ? parts.join(", ") : null;
  }

  return {
    make,
    model,
    year,
    engine,
    problemsCount: Array.isArray(recalls) ? recalls.length : 0,
    // Aksidentet dhe kilometrazhi kërkojnë VinAudit History API (produkt tjetër, me pagesë) —
    // as VinAudit Specifications API as NHTSA vPIC (burimet falas që përdorim) nuk i ofrojnë.
    accidentsCount: null,
    mileageKm: null,
  };
}

async function fetchFromVinAudit(vin) {
  if (!VINAUDIT_API_KEY) {
    return { result: null, reason: "no-data" };
  }

  const url = new URL("https://specifications.vinaudit.com/v3/specifications");
  url.searchParams.set("vin", vin);
  url.searchParams.set("include", "attributes,equipment,colors,recalls,warranties,photos");
  url.searchParams.set("format", "json");
  url.searchParams.set("key", VINAUDIT_API_KEY);

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (!data.success) {
      return { result: null, reason: "no-data" };
    }

    return {
      result: {
        input: data.input,
        attributes: data.attributes,
        equipment: data.equipment,
        colors: data.colors,
        recalls: data.recalls,
        warranties: data.warranties,
        photos: data.photos,
        summary: buildSummary(data.attributes, data.recalls),
        source: "vinaudit",
      },
      reason: null,
    };
  } catch (err) {
    console.error("VinAudit request failed:", err);
    return { result: null, reason: "network" };
  }
}

async function fetchNhtsaRecalls(make, model, modelYear) {
  const url = new URL("https://api.nhtsa.gov/recalls/recallsByVehicle");
  url.searchParams.set("make", make);
  url.searchParams.set("model", model);
  url.searchParams.set("modelYear", modelYear);

  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
    const data = await response.json();
    return data.results && data.results.length > 0 ? data.results : undefined;
  } catch (err) {
    console.error("NHTSA recalls request failed:", err);
    return undefined;
  }
}

async function fetchFromNhtsa(vin) {
  try {
    const response = await fetch(
      `https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/${encodeURIComponent(vin)}?format=json`
    );
    const data = await response.json();
    const decoded = data.Results && data.Results[0];

    if (!decoded || (!decoded.Make && !decoded.ModelYear)) {
      return { result: null, reason: "no-data" };
    }

    const attributes = Object.fromEntries(
      Object.entries(decoded).filter(
        ([key, value]) =>
          value !== "" &&
          value !== null &&
          value !== undefined &&
          value !== NHTSA_NA_SENTINEL &&
          !NHTSA_FIELD_BLOCKLIST.has(key)
      )
    );

    let recalls;
    if (decoded.Make && decoded.Model && decoded.ModelYear) {
      recalls = await fetchNhtsaRecalls(decoded.Make, decoded.Model, decoded.ModelYear);
    }

    return {
      result: {
        input: { vin },
        attributes,
        recalls,
        summary: buildSummary(attributes, recalls),
        source: "nhtsa",
      },
      reason: null,
    };
  } catch (err) {
    console.error("NHTSA vPIC request failed:", err);
    return { result: null, reason: "network" };
  }
}

app.get("/api/vin/:vin", async (req, res) => {
  const vin = req.params.vin.trim().toUpperCase();

  if (!VIN_REGEX.test(vin)) {
    return res.status(400).json({
      error: "Numri i shasisë (VIN) duhet të ketë 17 karaktere alfanumerike (pa I, O, Q).",
    });
  }

  const vinaudit = await fetchFromVinAudit(vin);
  if (vinaudit.result) {
    return res.json(vinaudit.result);
  }

  const nhtsa = await fetchFromNhtsa(vin);
  if (nhtsa.result) {
    return res.json(nhtsa.result);
  }

  if (vinaudit.reason === "network" || nhtsa.reason === "network") {
    return res.status(502).json({
      error: "Dështoi lidhja me shërbimet e deshifrimit të VIN-it. Provo përsëri më vonë.",
    });
  }

  return res.status(404).json({
    error: "Nuk u gjetën të dhëna për këtë VIN, as nga VinAudit as nga burimi bazë NHTSA.",
  });
});

app.listen(PORT, () => {
  console.log(`VIN checker server po dëgjon në http://localhost:${PORT}`);
});
