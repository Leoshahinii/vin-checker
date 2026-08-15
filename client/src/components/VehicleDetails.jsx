function prettifyKey(key) {
  return key
    .replace(/_/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function AttributesGrid({ attributes }) {
  const entries = Object.entries(attributes || {}).filter(
    ([, value]) => value !== null && value !== "" && value !== undefined
  );
  if (entries.length === 0) return <p className="empty">Nuk ka të dhëna.</p>;

  return (
    <dl className="attributes-grid">
      {entries.map(([key, value]) => (
        <div className="attributes-grid-item" key={key}>
          <dt>{prettifyKey(key)}</dt>
          <dd>{String(value)}</dd>
        </div>
      ))}
    </dl>
  );
}

function ObjectListSection({ items, emptyLabel }) {
  if (!items || items.length === 0) return <p className="empty">{emptyLabel}</p>;

  return (
    <ul className="object-list">
      {items.map((item, i) => (
        <li key={i} className="object-list-item">
          {typeof item === "string" ? (
            item
          ) : (
            <dl className="attributes-grid attributes-grid--compact">
              {Object.entries(item)
                .filter(([, v]) => v !== null && v !== "" && v !== undefined)
                .map(([key, value]) => (
                  <div className="attributes-grid-item" key={key}>
                    <dt>{prettifyKey(key)}</dt>
                    <dd>{String(value)}</dd>
                  </div>
                ))}
            </dl>
          )}
        </li>
      ))}
    </ul>
  );
}

function SummaryTable({ summary }) {
  if (!summary) return null;

  const rows = [
    ["Marka", summary.make || "S'ka të dhëna"],
    ["Modeli", summary.model || "S'ka të dhëna"],
    ["Viti", summary.year || "S'ka të dhëna"],
    ["Motori", summary.engine || "S'ka të dhëna"],
    ["Numri i problemeve (tërheqjeve)", summary.problemsCount],
    [
      "Numri i aksidenteve",
      summary.accidentsCount ?? "Nuk ofrohet nga burimi falas",
    ],
    ["Kilometrazhi", summary.mileageKm ? `${summary.mileageKm} km` : "Nuk ofrohet nga burimi falas"],
  ];

  return (
    <table className="summary-table">
      <tbody>
        {rows.map(([label, value]) => (
          <tr key={label}>
            <th>{label}</th>
            <td>{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function PhotosSection({ photos }) {
  if (!photos || photos.length === 0) return <p className="empty">Nuk ka fotografi.</p>;

  return (
    <div className="photos-grid">
      {photos.map((photo, i) => {
        const src = typeof photo === "string" ? photo : photo.url || photo.link;
        if (!src) return null;
        return <img key={i} src={src} alt={`Foto e makinës ${i + 1}`} loading="lazy" />;
      })}
    </div>
  );
}

export default function VehicleDetails({ data }) {
  if (!data) return null;

  const { attributes, colors, equipment, recalls, warranties, photos, source, summary } = data;

  return (
    <div className="vehicle-details">
      {source === "nhtsa" && (
        <p className="source-note">
          Këto rezultate vijnë nga një burim bazë (falas, NHTSA) sepse VinAudit nuk ishte i
          disponueshëm. Disa fusha (ngjyrat, pajisjet, garancitë, fotografitë) mund të mungojnë.
        </p>
      )}

      <section>
        <h2>Përmbledhje e shpejtë</h2>
        <SummaryTable summary={summary} />
      </section>

      <section>
        <h2>Detajet e plota</h2>
        <AttributesGrid attributes={attributes} />
      </section>

      <section>
        <h2>Ngjyrat</h2>
        <ObjectListSection items={colors} emptyLabel="Nuk ka të dhëna për ngjyrat." />
      </section>

      <section>
        <h2>Pajisjet</h2>
        <ObjectListSection items={equipment} emptyLabel="Nuk ka të dhëna për pajisjet." />
      </section>

      <section>
        <h2>Tërheqjet (Recalls)</h2>
        <ObjectListSection items={recalls} emptyLabel="Nuk ka tërheqje të regjistruara." />
      </section>

      <section>
        <h2>Garancitë</h2>
        <ObjectListSection items={warranties} emptyLabel="Nuk ka të dhëna për garancitë." />
      </section>

      <section>
        <h2>Fotografi</h2>
        <PhotosSection photos={photos} />
      </section>
    </div>
  );
}
