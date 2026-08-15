const STEPS = [
  {
    title: "Vendos VIN-in",
    text: "Shkruaj numrin 17-shifror të shasisë së makinës në fushën e kërkimit.",
  },
  {
    title: "Kontrollojmë burimet",
    text: "Kërkojmë te VinAudit dhe, nëse nevojitet, te NHTSA (falas) për të gjetur specifikimet.",
  },
  {
    title: "Shiko rezultatet",
    text: "Merr menjëherë specifikimet, tërheqjet dhe më shumë, pa regjistrim.",
  },
];

const INCLUDED = [
  "Marka, modeli, viti, motori",
  "Tërheqjet e regjistruara (recalls)",
  "Ngjyrat dhe pajisjet (kur ofrohen nga burimi)",
  "Garancitë (kur ofrohen nga burimi)",
  "Fotografi (kur ofrohen nga burimi)",
];

const NOT_INCLUDED = [
  "Numri i aksidenteve",
  "Kilometrazhi / historiku i odometrit",
  "Statusi i titullit (i pastër / salvage)",
  "Historiku i pronësisë",
];

const FIND_VIN = [
  "Poshtë xhamit të përparmë, nga ana e shoferit (i dukshëm nga jashtë)",
  "Brenda kornizës së derës së shoferit",
  "Në lejen e qarkullimit / dokumentet e regjistrimit",
  "Në policën e sigurimit të mjetit",
];

const FAQ = [
  {
    q: "A është plotësisht falas ky kontroll?",
    a: "Po. Mjeti përdor VinAudit dhe, kur nevojitet, NHTSA vPIC (burim falas i qeverisë amerikane) — nuk paguan asgjë dhe nuk kërkohet regjistrim.",
  },
  {
    q: "Pse disa fusha mungojnë te rezultatet?",
    a: "Kur burimi kryesor (VinAudit) nuk është i disponueshëm, kërkimi kalon automatikisht te NHTSA, i cili ofron specifikime dhe tërheqje, por jo ngjyra, pajisje, garanci apo fotografi.",
  },
  {
    q: "A ruhet numri im VIN?",
    a: "Jo. Kërkimet nuk ruhen në asnjë bazë të dhënash — VIN-i përdoret vetëm për thirrjen te burimi i të dhënave dhe shfaqet te ti.",
  },
  {
    q: "Sa e saktë është kjo e dhënë?",
    a: "Të dhënat vijnë direkt nga prodhuesit dhe NHTSA, por mund të mos jenë 100% të plota për çdo VIN, veçanërisht për makina jashtë tregut amerikan.",
  },
];

export default function InfoSections() {
  return (
    <div className="info-sections">
      <section className="info-section">
        <h2>Si funksionon</h2>
        <ol className="steps">
          {STEPS.map((step, i) => (
            <li key={step.title}>
              <span className="step-number">{i + 1}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="info-section">
        <h2>Çfarë përfshin kontrolli falas</h2>
        <div className="feature-compare">
          <div className="feature-compare-card feature-compare-card--yes">
            <h3 className="feature-compare-title feature-compare-title--yes">Përfshihet</h3>
            <ul className="feature-list">
              {INCLUDED.map((item) => (
                <li key={item}>
                  <span className="feature-icon feature-icon--yes">✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="feature-compare-card feature-compare-card--no">
            <h3 className="feature-compare-title feature-compare-title--no">
              Nuk përfshihet (kërkon burim me pagesë)
            </h3>
            <ul className="feature-list">
              {NOT_INCLUDED.map((item) => (
                <li key={item}>
                  <span className="feature-icon feature-icon--no">–</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="info-section">
        <h2>Ku ta gjeni VIN-in</h2>
        <ul className="plain-list">
          {FIND_VIN.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className="info-section">
        <h2>Pyetje të shpeshta</h2>
        <div className="faq">
          {FAQ.map(({ q, a }) => (
            <details key={q}>
              <summary>
                {q}
                <span className="faq-chevron" aria-hidden="true">
                  ⌄
                </span>
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
