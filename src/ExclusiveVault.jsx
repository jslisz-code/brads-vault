import { useState, useEffect } from 'react'
import ChaosMode from './ChaosMode'

const vaults = [
  { id: 'gold', name: 'Gold Vault', price: 100, image: 'vault-gold.webp' },
  { id: 'diamond', name: 'Diamond Vault', price: 250, image: 'vault-diamond.webp' },
]

const ages = [
  { group: 'Toddler', ages: '1-5' },
  { group: 'Child', ages: '6-12' },
  { group: 'Teenager', ages: '13-19' },
  { group: 'Young Adult', ages: '20-29' },
  { group: 'Adult', ages: '30-59' },
  { group: 'Senior', ages: '60+' },
]

function ExclusiveCard({ vault, addToCart, CashBurst }) {
  const [totalMystery, setTotalMystery] = useState(false)
  const [personalized, setPersonalized] = useState(false)
  const [gender, setGender] = useState('')
  const [age, setAge] = useState('')
  const [theme, setTheme] = useState('')
  const [notes, setNotes] = useState('')
  const [cashBurst, setCashBurst] = useState(null)

  useEffect(() => {
    if (cashBurst === null) return
    const timer = setTimeout(() => setCashBurst(null), 900)
    return () => clearTimeout(timer)
  }, [cashBurst])

  function handleSubmit(event) {
    event.preventDefault()
    const includePreferences = personalized && !totalMystery
    addToCart({
      ...vault,
      personalized: Boolean(includePreferences && (gender || age || theme.trim() || notes.trim())),
      totalMystery,
      gender: includePreferences ? gender || null : null,
      age: includePreferences ? age || null : null,
      theme: includePreferences ? theme.trim() : '',
      notes: includePreferences ? notes.trim() : '',
      total: vault.price,
      cartId: crypto.randomUUID(),
    })
    setCashBurst(crypto.randomUUID())
  }

  return (
    <article className="exclusive-card">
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
      <div className="exclusive-price">${vault.price.toLocaleString()}</div>
      <ul className="exclusive-benefits">
        <li>✓ Free Gender Personalization</li>
        <li>✓ Free Age Personalization</li>
        <li>✓ Custom Theme Requests</li>
      </ul>

      <form className="exclusive-cart-form" onSubmit={handleSubmit}>
        <ChaosMode
          enabled={totalMystery}
          price={vault.price}
          name={vault.name}
          onChange={(enabled) => {
            setTotalMystery(enabled)
            if (enabled) {
              setPersonalized(false)
              setGender('')
              setAge('')
              setTheme('')
              setNotes('')
            }
          }}
        />

        <label className="customize-option">
          <input
            type="checkbox"
            checked={personalized}
            onChange={(event) => {
              setPersonalized(event.target.checked)
              if (event.target.checked) setTotalMystery(false)
            }}
          />
          <span>Personalize your box</span>
          <strong>FREE</strong>
        </label>

        {personalized && (
          <div className="personalization exclusive-personalization">
            <label htmlFor={`${vault.id}-gender`}>Recipient's Gender</label>
            <select id={`${vault.id}-gender`} value={gender} onChange={(event) => setGender(event.target.value)}>
              <option value="">No preference</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
            <label htmlFor={`${vault.id}-age`}>Recipient's Age Group</label>
            <select id={`${vault.id}-age`} value={age} onChange={(event) => setAge(event.target.value)}>
              <option value="">No preference</option>
              {ages.map(({ group, ages }) => (
                <option key={group} value={group}>Ages {ages}: {group}</option>
              ))}
            </select>
            <label htmlFor={`${vault.id}-theme`}>Specific Theme (Optional)</label>
            <input id={`${vault.id}-theme`} type="text" value={theme} onChange={(event) => setTheme(event.target.value)} placeholder="Sports, gaming, fashion, collectibles..." />
            <label htmlFor={`${vault.id}-notes`}>Additional Requests (Optional)</label>
            <textarea id={`${vault.id}-notes`} rows={4} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Tell us more about your ideal mystery box..." />
          </div>
        )}

        <div className="cart-celebration">
          <button type="submit" className="gold-button full-width">
            Add to Cart · {vault.price.toFixed(2)}
          </button>
          {cashBurst !== null && <CashBurst key={cashBurst} />}
        </div>
      </form>
      <small className="final-sale">All sales are final.</small>
    </article>
  )
}

export default function ExclusiveVault({ addToCart, CashBurst }) {
  return (
    <section className="exclusive-page" id="exclusive-vault">
      <div className="exclusive-heading">
        <span className="eyebrow">BEYOND THE ORDINARY</span>
        <h2>The Exclusive Vault</h2>
        <p>Greater mysteries. Extraordinary value.</p>
        <p>Complimentary age and gender personalization is included with every box.</p>
      </div>
      <div className="exclusive-grid">
        {vaults.map((vault) => (
          <ExclusiveCard key={vault.id} vault={vault} addToCart={addToCart} CashBurst={CashBurst} />
        ))}
      </div>
      <p className="exclusive-image-note">
        Images are illustrative packaging concepts. Actual packaging and mystery contents may vary.
      </p>
    </section>
  )
}
