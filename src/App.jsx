import { useState, useEffect } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import ExclusiveVault from "./ExclusiveVault";

const products = [
  {
    id: "standard",
    name: "Standard Mystery Box",
    price: 25,
    value: 50,
    description: "A vault of surprises packed with incredible value.",
    size: "standard",
  },
  {
    id: "premium",
    name: "Premium Mystery Box",
    price: 50,
    value: 100,
    description: "Bigger surprises. Greater value. The ultimate mystery.",
    size: "premium",
  },
];

const money = (amount) => `${amount.toFixed(2)}`;

const cashParticles = [
  { x: -92, y: -67, spin: -38, delay: 0, coin: false },
  { x: -69, y: -103, spin: 32, delay: 24, coin: true },
  { x: -42, y: -128, spin: -45, delay: 12, coin: false },
  { x: -15, y: -94, spin: 36, delay: 42, coin: false },
  { x: 10, y: -139, spin: 55, delay: 0, coin: true },
  { x: 36, y: -113, spin: -30, delay: 36, coin: false },
  { x: 67, y: -96, spin: 42, delay: 8, coin: false },
  { x: 94, y: -61, spin: -35, delay: 20, coin: false },
  { x: 53, y: -55, spin: 80, delay: 48, coin: true },
];

let cashAudioContext;
let coinDropBuffer;

// Build an original sound of loose coins striking a hard surface,
// bouncing, rattling against one another and finally settling.
function createCoinDropBuffer(context) {
  const rate = context.sampleRate;
  const buffer = context.createBuffer(1, Math.ceil(rate * 0.78), rate);
  const samples = buffer.getChannelData(0);

  // Each coin has irregularly spaced, progressively softer impacts.
  const impacts = [
    [0.025, 0.85, 1.00], [0.052, 0.70, 1.18],
    [0.083, 0.91, 0.79], [0.116, 0.58, 1.35],
    [0.145, 0.74, 0.96], [0.178, 0.44, 1.18],
    [0.214, 0.56, 0.79], [0.249, 0.37, 1.35],
    [0.286, 0.46, 1.00], [0.329, 0.29, 0.96],
    [0.365, 0.32, 1.18], [0.399, 0.24, 0.79],
    [0.427, 0.19, 1.35], [0.451, 0.16, 1.00],
    [0.473, 0.12, 0.96], [0.490, 0.09, 1.18],
    [0.504, 0.07, 0.79], [0.515, 0.05, 1.00],
  ];

  for (const [offset, strength, size] of impacts) {
    const first = Math.round(offset * rate);
    const duration = Math.round(rate * 0.14);
    const frequencies = [1190, 2730, 4190, 6370, 8120];
    const amplitudes = [0.16, 0.25, 0.21, 0.12, 0.055];
    const decays = [0.021, 0.026, 0.017, 0.009, 0.005];
    const phases = frequencies.map(() => Math.random() * Math.PI * 2);
    let lowNoise = 0;

    for (let i = 0; i < duration && first + i < samples.length; i++) {
      const t = i / rate;
      const noise = Math.random() * 2 - 1;
      lowNoise += (noise - lowNoise) * 0.23;

      // A sharp, noisy contact transient plus a low floor knock.
      const click = (noise - lowNoise) * 0.55 * Math.exp(-t / 0.0025);
      const knock = Math.sin(2 * Math.PI * 210 * t) * 0.18 * Math.exp(-t / 0.007);
      let metal = 0;
      for (let m = 0; m < frequencies.length; m++) {
        const frequency = frequencies[m] * size;
        if (frequency >= rate / 2) continue;
        metal += amplitudes[m]
          * Math.sin(2 * Math.PI * frequency * t + phases[m])
          * Math.exp(-t / decays[m]);
      }

      const attack = Math.min(1, t / 0.00045);
      samples[first + i] += strength * attack * (click + knock + metal);
    }
  }

  let peak = 0;
  for (const sample of samples) peak = Math.max(peak, Math.abs(sample));
  if (peak > 0) {
    const gain = 0.48 / peak;
    for (let i = 0; i < samples.length; i++) samples[i] *= gain;
  }
  return buffer;
}

function playCoinDrop() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    if (!cashAudioContext || cashAudioContext.state === "closed") {
      cashAudioContext = new AudioContext();
      coinDropBuffer = null;
    }
    const context = cashAudioContext;
    if (context.state !== "running") {
      context.resume().catch(() => {});
    }
    if (!coinDropBuffer) coinDropBuffer = createCoinDropBuffer(context);
    const source = context.createBufferSource();
    source.buffer = coinDropBuffer;
    source.connect(context.destination);
    source.onended = () => source.disconnect();
    source.start();
  } catch {
    // Audio is optional; adding an item must still work without it.
  }
}

function CashBurst() {
  return (
    <span className="cash-burst" aria-hidden="true">
      {cashParticles.map((particle, index) => (
        <span
          key={index}
          className={`cash-particle ${particle.coin ? "cash-coin" : "cash-bill"}`}
          style={{
            "--cash-x": `${particle.x}px`,
            "--cash-y": `${particle.y}px`,
            "--cash-spin": `${particle.spin}deg`,
            "--cash-delay": `${particle.delay}ms`,
          }}
        >
          $
        </span>
      ))}
    </span>
  );
}

function MysteryBox({ size = "standard" }) {
  return (
    <div className={`box-art ${size}`} aria-hidden="true">
      <div className="box-glow" />
      <div className="mystery-package">
        <div className="package-lid" />
        <div className="package-ribbon" />
        <span className="question-mark">?</span>
        <span className="package-brand">MYSTERY BOX VAULT</span>
      </div>
    </div>
  );
}

function ProductCard({ product, addToCart }) {
  const [personalized, setPersonalized] = useState(false);
  const [gender, setGender] = useState("");
  const [age, setAge] = useState("");
  const [cashBurst, setCashBurst] = useState(null);

  useEffect(() => {
    if (cashBurst === null) return;
    const timer = setTimeout(() => setCashBurst(null), 900);
    return () => clearTimeout(timer);
  }, [cashBurst]);

  const total = product.price + (personalized ? 10 : 0);

  function handleSubmit(event) {
    event.preventDefault();

    addToCart({
      ...product,
      personalized,
      gender: personalized ? gender : null,
      age: personalized ? age : null,
      total,
      cartId: crypto.randomUUID(),
    });

    setCashBurst(crypto.randomUUID());
    playCoinDrop();
  }

  return (
    <article className="product-card">
      <div className="value-tag">2X RETAIL VALUE</div>

      <MysteryBox size={product.size} />

      <div className="product-content">
        <h3>{product.name}</h3>
        <p>{product.description}</p>

        <div className="product-price">${product.price}</div>

        <div className="retail-value">
          ${product.value}+ Guaranteed Retail Value
        </div>

        <form onSubmit={handleSubmit}>
          <label className="customize-option">
            <input
              type="checkbox"
              checked={personalized}
              onChange={(e) => setPersonalized(e.target.checked)}
            />
            <span>Personalize your box</span>
            <strong>+$10</strong>
          </label>

          {personalized && (
            <div className="personalization">
              <label htmlFor={`${product.id}-gender`}>Gender</label>

              <select
                id={`${product.id}-gender`}
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                required
              >
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>

              <label htmlFor={`${product.id}-age`}>Recipient's Age Group</label>

              <select
                id={`${product.id}-age`}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                required
              >
                <option value="">Select age group</option>

                {[
                  { group: "Toddler", ages: "1-5" },
                  { group: "Child", ages: "5-12" },
                  { group: "Teenager", ages: "13-19" },
                  { group: "Young Adult", ages: "20-29" },
                  { group: "Adult", ages: "30-59" },
                  { group: "Senior", ages: "60+" },
                ].map(({ group, ages }) => (
                  <option key={group} value={group}>
                    Ages {ages}: {group}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="cart-celebration">
            <button className="gold-button full-width" type="submit">
              Add to Cart · {money(total)}
            </button>
            {cashBurst !== null && <CashBurst key={cashBurst} />}
          </div>
        </form>

        <small className="final-sale">All sales are final.</small>
      </div>
    </article>
  );
}

function ContestCountdown() {
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    function updateCountdown() {
      const now = new Date();

      const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

      setRemaining(Math.max(0, Math.floor((nextMonth - now) / 1000)));
    }

    updateCountdown();

    const timer = setInterval(updateCountdown, 1000);

    return () => clearInterval(timer);
  }, []);

  const units = [
    ["Days", Math.floor(remaining / 86400)],
    ["Hours", Math.floor((remaining % 86400) / 3600)],
    ["Minutes", Math.floor((remaining % 3600) / 60)],
    ["Seconds", remaining % 60],
  ];

  return (
    <div className="countdown">
      {units.map(([label, value]) => (
        <div className="countdown-item" key={label}>
          <strong>{String(value).padStart(2, "0")}</strong>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}

function App() {
  const [cart, setCart] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("mbv-cart") || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const [acceptedPolicy, setAcceptedPolicy] = useState(false);
  const [notification, setNotification] = useState("");

  useEffect(() => {
    localStorage.setItem("mbv-cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    if (!notification) return;

    const timer = setTimeout(() => setNotification(""), 3000);

    return () => clearTimeout(timer);
  }, [notification]);

  const subtotal = cart.reduce((sum, item) => sum + item.total, 0);

  function addToCart(item) {
    setCart((previous) => [...previous, item]);
    setAcceptedPolicy(false);
    setNotification(`${item.name} added to your cart!`);
  }

  function removeFromCart(cartId) {
    setCart((previous) => previous.filter((item) => item.cartId !== cartId));
    setAcceptedPolicy(false);
  }

  return (
    <BrowserRouter>
      <div className="site">
        <div className="announcement">
          DOUBLE THE RETAIL VALUE. EVERY BOX. EVERY TIME.
        </div>

        <header className="header">
          <a className="logo" href="/#home">
            <span className="logo-icon">◈</span>
            <span>
              MYSTERY BOX
              <strong>VAULT</strong>
            </span>
          </a>

          <nav className="navigation" aria-label="Main navigation">
            <a href="/#home">Home</a>
            <a href="/#shop">Shop</a>

            <NavLink to="/exclusive-vault" className="exclusive-nav" end>
              Exclusive Vault
            </NavLink>

            <a href="/#how-it-works">How It Works</a>
            <a href="/#contest">Monthly Contest</a>
            <a href="/#faq">FAQ</a>
          </nav>

          <a className="cart-button" href="/#cart">
            Cart ({cart.length})
          </a>
        </header>

        <main>
          <Routes>
            <Route
              path="/"
              element={
                <>
                  <section className="hero" id="home">
                    <div className="hero-content">
                      <span className="eyebrow">THE SURPRISE IS WORTH IT</span>

                      <h1>
                        Unlock the Mystery.
                        <span>Discover the Value.</span>
                      </h1>

                      <p>
                        Unpredictable surprises. Unbeatable value. Every mystery
                        box contains merchandise worth at least twice its
                        original purchase price.
                      </p>

                      <a href="#shop" className="gold-button">
                        Unlock Your Vault
                      </a>

                      <div className="hero-benefits">
                        <span>✓ Guaranteed 2X Retail Value</span>
                        <span>✓ Optional Personalization</span>
                        <span>✓ Monthly Giveaways</span>
                      </div>
                    </div>

                    <MysteryBox size="premium" />
                  </section>

                  <section className="section" id="shop">
                    <div className="section-heading">
                      <span className="eyebrow">CHOOSE YOUR SURPRISE</span>
                      <h2>Explore the Vault</h2>
                      <p>Two boxes. Endless possibilities.</p>
                    </div>

                    <div className="product-grid">
                      {products.map((product) => (
                        <ProductCard
                          key={product.id}
                          product={product}
                          addToCart={addToCart}
                        />
                      ))}
                    </div>
                  </section>

                  <section className="section how-it-works" id="how-it-works">
                    <div className="section-heading">
                      <span className="eyebrow">THREE SIMPLE STEPS</span>
                      <h2>How It Works</h2>
                    </div>

                    <div className="steps-grid">
                      <article className="step-card">
                        <span className="step-number">01</span>
                        <h3>Choose Your Box</h3>
                        <p>
                          Select your $25 Standard or $50 Premium Mystery Box.
                        </p>
                      </article>

                      <article className="step-card">
                        <span className="step-number">02</span>
                        <h3>Make It Personal</h3>
                        <p>
                          Customize your box by age and gender for an additional
                          $10, or leave it a complete mystery.
                        </p>
                      </article>

                      <article className="step-card">
                        <span className="step-number">03</span>
                        <h3>Unlock the Surprise</h3>
                        <p>
                          Receive your mystery box, discover what's inside, and
                          enjoy at least double the retail value.
                        </p>
                      </article>
                    </div>
                  </section>

                  <section className="section contest" id="contest">
                    <span className="eyebrow">ONE WINNER. EVERY MONTH.</span>

                    <h2>Unbox. Share. Win.</h2>

                    <p>
                      Show us your Mystery Box Vault unboxing for a chance to
                      win another mystery box absolutely FREE!
                    </p>

                    <div className="hashtag">#UnlockTheVault</div>

                    <p className="secondary-hashtag">
                      #MysteryBoxVault · #MysteryBoxVaultContest
                    </p>

                    <div className="contest-steps">
                      <span>01. Unbox your mystery box</span>
                      <span>
                        02. Post to at least two social media accounts
                      </span>
                      <span>03. Include all official contest hashtags</span>
                    </div>

                    <div className="contest-eligibility">
                      <h3>How to Qualify</h3>
                      <p>
                        To be eligible to win a FREE Mystery Box, you must share
                        your unboxing on at least two of your social media
                        accounts using all three official hashtags:
                      </p>

                      <p className="required-hashtags">
                        #UnlockTheVault
                        <br />
                        #MysteryBoxVault
                        <br />
                        #MysteryBoxVaultContest
                      </p>

                      <p>
                        Both posts must be publicly visible for verification.
                        One winner will be selected each month based on
                        creativity and presentation.
                      </p>
                    </div>

                    <h3>Monthly Entry Countdown</h3>

                    <ContestCountdown />

                    <p className="muted">
                      One winning unboxing will be selected each month based on
                      creativity and presentation.
                    </p>

                    <small>
                      Contest launch date and official rules coming soon.
                    </small>
                  </section>

                  <section className="section" id="winners">
                    <div className="section-heading">
                      <span className="eyebrow">THE HALL OF FAME</span>
                      <h2>Winner's Vault</h2>
                      <p>Our monthly unboxing champions.</p>
                    </div>

                    <div className="empty-state">
                      <span className="winner-icon">♛</span>
                      <h3>Our First Winner Is Coming</h3>
                      <p>
                        Your unboxing could be the first featured in the
                        Winner's Vault.
                      </p>
                    </div>
                  </section>

                  <section className="section" id="cart">
                    <div className="section-heading">
                      <span className="eyebrow">YOUR SELECTIONS</span>
                      <h2>Your Shopping Cart</h2>
                    </div>

                    <div className="cart-panel">
                      {cart.length === 0 ? (
                        <div className="empty-state">
                          <h3>Your vault is empty.</h3>
                          <p>Discover your next surprise.</p>
                          <a className="gold-button" href="#shop">
                            Shop Mystery Boxes
                          </a>
                        </div>
                      ) : (
                        <>
                          {cart.map((item) => (
                            <div className="cart-item" key={item.cartId}>
                              <div>
                                <h3>{item.name}</h3>

                                <p>
                                  {item.personalized
                                    ? `Personalized · ${item.gender} · ${item.age}`
                                    : "Standard assortment"}
                                </p>

                                <small>${item.value}+ retail value</small>

                                <button
                                  className="remove-button"
                                  onClick={() => removeFromCart(item.cartId)}
                                >
                                  Remove
                                </button>
                              </div>

                              <strong>{money(item.total)}</strong>
                            </div>
                          ))}

                          <div className="cart-total">
                            <span>Subtotal</span>
                            <strong>{money(subtotal)}</strong>
                          </div>

                          <p className="muted">
                            Shipping and applicable taxes are not included.
                          </p>

                          <label className="policy-checkbox">
                            <input
                              type="checkbox"
                              checked={acceptedPolicy}
                              onChange={(e) =>
                                setAcceptedPolicy(e.target.checked)
                              }
                            />
                            I understand that all sales are final and mystery
                            box contents are a surprise.
                          </label>

                          <button className="gold-button full-width" disabled>
                            Checkout Coming Soon
                          </button>

                          <small className="checkout-note">
                            Online payments are not yet connected.
                          </small>
                        </>
                      )}
                    </div>
                  </section>

                  <section className="section" id="faq">
                    <div className="section-heading">
                      <span className="eyebrow">HAVE QUESTIONS?</span>
                      <h2>Frequently Asked Questions</h2>
                    </div>

                    <div className="faq-list">
                      <details>
                        <summary>What is inside a mystery box?</summary>
                        <p>
                          The contents are a surprise! Each box contains an
                          assortment of merchandise.
                        </p>
                      </details>

                      <details>
                        <summary>Is the retail value guaranteed?</summary>
                        <p>
                          Yes. The $25 box contains at least $50 in retail
                          merchandise value, and the $50 box contains at least
                          $100 in retail merchandise value. Personalization fees
                          are separate.
                        </p>
                      </details>

                      <details>
                        <summary>Can I personalize my mystery box?</summary>
                        <p>
                          Yes! For an additional $10, select the recipient's
                          gender and age group: Toddler (ages 1-5), Child (ages 5-12),
                          Teenager (ages 13-19), Young Adult (ages 20-29),
                          Adult (ages 30-59), or Senior (ages 60+).
                        </p>
                      </details>

                      <details>
                        <summary>Can I return my mystery box?</summary>
                        <p>
                          All sales are final. We do not accept returns or
                          exchanges based on personal preferences. Damaged,
                          defective or incorrect orders will be addressed in
                          accordance with applicable consumer rights.
                        </p>
                      </details>

                      <details>
                        <summary>How can I win a free mystery box?</summary>
                        <p>
                          Share your unboxing on at least two of your social
                          media accounts using #UnlockTheVault, #MysteryBoxVault
                          and #MysteryBoxVaultContest. Both posts must be
                          publicly visible for verification. One winner will
                          receive a free Mystery Box each month once the contest
                          launches.
                        </p>
                      </details>

                      <details>
                        <summary>How long does shipping take?</summary>
                        <p>
                          Shipping rates and delivery estimates will be
                          announced before the store launches.
                        </p>
                      </details>
                    </div>
                  </section>
                </>
              }
            />

            <Route path="/exclusive-vault" element={<ExclusiveVault />} />
          </Routes>
        </main>

        <footer className="footer">
          <div className="footer-brand">
            <h3>MYSTERY BOX VAULT</h3>
            <p>Unlock the mystery. Discover the value.</p>
          </div>

          <div className="footer-links">
            <a href="/#shop">Shop</a>
            <a href="/exclusive-vault">Exclusive Vault</a>
            <a href="/#contest">Contest</a>
            <a href="/#faq">FAQ & Returns Policy</a>
          </div>

          <p className="footer-hashtag">#UnlockTheVault</p>

          <div className="footer-signature">
            <img
              src={`${import.meta.env.BASE_URL}images/js-logo.svg`}
              alt="Jordan Slisz signature"
            />
          </div>

          <p className="designer-copyright">
            © {new Date().getFullYear()} Jordan Slisz || Mystery Box Vault ~ All
            rights reserved.
          </p>
        </footer>

        {notification && (
          <div className="notification" role="status">
            ✓ {notification}
          </div>
        )}
      </div>
    </BrowserRouter>
  );
}

export default App;
