
import { useState, useEffect, useRef } from 'react'
import ChaosMode from './ChaosMode'

const vaults = [
  { name: 'Gold Vault', price: 100, image: 'vault-gold.webp' },
  { name: 'Diamond Vault', price: 250, image: 'vault-diamond.webp' },
]

export default function ExclusiveVault() {
  const [selectedVault, setSelectedVault] = useState(null)
  const [chaosChoices, setChaosChoices] = useState({})
  const totalMystery = Boolean(chaosChoices[selectedVault?.price])

  function setVaultChaos(price, enabled) {
    setChaosChoices(previous => ({ ...previous, [price]: enabled }))
  }
  const inquiryFormRef = useRef(null)

  function scrollToInquiry() {
    inquiryFormRef.current?.scrollIntoView({
      behavior: 'auto',
      block: 'start',
    })
  }

  useEffect(() => {
    if (selectedVault) scrollToInquiry()
  }, [selectedVault])

  return (
    <section className="exclusive-page" id="exclusive-vault">

      <div className="exclusive-heading">
        <span className="eyebrow">BEYOND THE ORDINARY</span>

        <h2>The Exclusive Vault</h2>

        <p>Greater mysteries. Extraordinary value.</p>

        <p>
          Every Exclusive Vault contains at least twice
          its purchase price in retail merchandise value.
          Complimentary age and gender personalization
          is included with every box.
        </p>
      </div>

      <div className="exclusive-grid">
        {vaults.map((vault) => (
          <article
            key={vault.price}
            className={`exclusive-card ${
              selectedVault?.price === vault.price
                ? 'exclusive-selected'
                : ''
            }`}
          >
            <div className="exclusive-media">
              <span className="exclusive-gem" aria-hidden="true">◇</span>
              <img
                className="exclusive-photo"
                src={`${import.meta.env.BASE_URL}images/${vault.image}`}
                alt={`${vault.name} illustrative packaging concept`}
                width={1200}
                height={800}
                loading="lazy"
                onError={(event) => { event.currentTarget.hidden = true }}
              />
            </div>

            <h3>{vault.name}</h3>

            <div className="exclusive-price">
              ${vault.price.toLocaleString()}
            </div>

            <p className="exclusive-value">
              ${(vault.price * 2).toLocaleString()}+
              Guaranteed Retail Value
            </p>

            <ul className="exclusive-benefits">
              <li>✓ Guaranteed 2X Retail Value</li>
              <li>✓ Free Gender Personalization</li>
              <li>✓ Free Age Personalization</li>
              <li>✓ Custom Theme Requests</li>
            </ul>

            <ChaosMode
              enabled={Boolean(chaosChoices[vault.price])}
              price={vault.price}
              value={vault.price * 2}
              name={vault.name}
              onChange={(enabled) => setVaultChaos(vault.price, enabled)}
            />

            <button
              type="button"
              className="gold-button full-width"
              onClick={() => {
                if (selectedVault?.price === vault.price) {
                  scrollToInquiry()
                } else {
                  setSelectedVault(vault)
                }
              }}
            >
              {selectedVault?.price === vault.price
                ? 'Selected'
                : 'Inquire'}
            </button>
          </article>
        ))}
      </div>

      <p className="exclusive-image-note">
        Images are illustrative packaging concepts. Actual packaging and mystery contents may vary.
      </p>

      {selectedVault && (
        <form
          ref={inquiryFormRef}
          className="exclusive-form"
          onSubmit={(e) => e.preventDefault()}
        >
          <h2>Personalize Your Vault</h2>

          <p className="exclusive-form-subtitle">
            {selectedVault.name} ·
            ${selectedVault.price.toLocaleString()}
          </p>

          <ChaosMode
            enabled={totalMystery}
            price={selectedVault.price}
            value={selectedVault.price * 2}
            name={selectedVault.name}
            onChange={(enabled) => setVaultChaos(selectedVault.price, enabled)}
          />
          <input type="hidden" name="totalMystery" value={totalMystery ? "yes" : "no"} />

          {totalMystery ? null : (
            <>
          <label htmlFor="exclusive-gender">
            Recipient's Gender
          </label>

          <select id="exclusive-gender" name="gender">
            <option value="">No preference</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>

          <label htmlFor="exclusive-age">
            Recipient's Age Group
          </label>

          <select id="exclusive-age" name="age">
            <option value="">No preference</option>

            {[
              { group: 'Toddler', ages: '1-5' },
              { group: 'Child', ages: '6-12' },
              { group: 'Teenager', ages: '13-19' },
              { group: 'Young Adult', ages: '20-29' },
              { group: 'Adult', ages: '30-59' },
              { group: 'Senior', ages: '60+' },
            ].map(({ group, ages }) => (
              <option key={group} value={group}>
                Ages {ages}: {group}
              </option>
            ))}
          </select>

          <label htmlFor="exclusive-theme">
            Specific Theme (Optional)
          </label>

          <input
            id="exclusive-theme"
            name="theme"
            type="text"
            placeholder="Sports, gaming, fashion, collectibles..."
          />

          <label htmlFor="exclusive-notes">
            Additional Requests (Optional)
            <small className="muted" style={{ display: 'block', fontWeight: 400, marginTop: '6px', lineHeight: 1.6 }}>
              (This goes against company policy, so we cannot guarantee that your requests will be met... I might lose my job if I don't make this as random as f*****g possible lol)
            </small>
          </label>

          <textarea
            id="exclusive-notes"
            name="notes"
            rows={4}
            placeholder="Tell us more about your ideal mystery box..."
          />

          <small className="muted">
            Theme requests are subject to merchandise
            availability and confirmation.
          </small>

            </>
          )}

          <label htmlFor="exclusive-name">
            Full Name
          </label>

          <input
            id="exclusive-name"
            name="name"
            type="text"
            placeholder="Your full name"
            required
          />

          <label htmlFor="exclusive-email">
            Email Address
          </label>

          <input
            id="exclusive-email"
            name="email"
            type="email"
            placeholder="Your email address"
            required
          />

          <div className="exclusive-summary">

            <div>
              <span>Selected Vault</span>
              <strong>
                ${selectedVault.price.toLocaleString()}.00
              </strong>
            </div>

            {totalMystery ? (
              <div>
                <span>Assortment</span>
                <strong>Chaos Mode</strong>
              </div>
            ) : (
              <>
            <div>
              <span>Gender Personalization</span>
              <strong>FREE</strong>
            </div>

            <div>
              <span>Age Personalization</span>
              <strong>FREE</strong>
            </div>

            <div>
              <span>Theme Request</span>
              <strong>Included</strong>
            </div>

              </>
            )}

            <div className="exclusive-guarantee">
              <span>Guaranteed Minimum Retail Value</span>
              <strong>
                ${(selectedVault.price * 2).toLocaleString()}.00
              </strong>
            </div>

          </div>

          <button
            className="gold-button full-width"
            type="submit"
            disabled
          >
            Submit Inquiry
          </button>

          <small className="muted">
            Online inquiry submissions coming soon.
          </small>

          <small className="muted">
            No payment required to inquire.
            All completed sales are final.
          </small>

        </form>
      )}

    </section>
  )
}
