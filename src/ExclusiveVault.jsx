
import { useState, useEffect, useRef } from 'react'

const vaults = [
  { name: 'Gold Vault', price: 100 },
  { name: 'Platinum Vault', price: 250 },
  { name: 'Diamond Vault', price: 500 },
  { name: 'Obsidian Vault', price: 1000 },
]

const genderOptions = [
  { value: '', label: 'No preference' },
  { value: 'Male', label: 'Male' },
  { value: 'Female', label: 'Female' },
]

const ageOptions = [
  { value: '', label: 'No preference' },
  { value: 'Toddler', label: 'Toddler', ages: 'Ages 1-5' },
  { value: 'Child', label: 'Child', ages: 'Ages 5-12' },
  { value: 'Teenager', label: 'Teenager', ages: 'Ages 13-19' },
  { value: 'Young Adult', label: 'Young Adult', ages: 'Ages 20-29' },
  { value: 'Adult', label: 'Adult', ages: 'Ages 30-59' },
  { value: 'Senior', label: 'Senior', ages: 'Ages 60+' },
]

function SafeDial({ options, initialValue, label, onConfirm, confirmLabel }) {
  const [turn, setTurn] = useState(() => Math.max(0, options.findIndex(option => option.value === initialValue)))
  const drag = useRef(null)
  const count = options.length
  const index = ((turn % count) + count) % count
  const selected = options[index]
  const step = 360 / count

  function pointerAngle(event) {
    const bounds = event.currentTarget.getBoundingClientRect()
    return Math.atan2(
      event.clientY - bounds.top - bounds.height / 2,
      event.clientX - bounds.left - bounds.width / 2
    ) * 180 / Math.PI
  }

  function startDrag(event) {
    if (!event.isPrimary || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { angle: pointerAngle(event), delta: 0, moved: false }
  }

  function moveDrag(event) {
    if (!drag.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return
    const angle = pointerAngle(event)
    const difference = ((angle - drag.current.angle + 540) % 360) - 180
    drag.current.angle = angle
    drag.current.delta += difference
    if (Math.abs(drag.current.delta) > 8) drag.current.moved = true
    const steps = Math.trunc(drag.current.delta / step)
    if (steps) {
      setTurn(previous => previous + steps)
      drag.current.delta -= steps * step
    }
  }

  function finishDrag(event) {
    if (!drag.current) return
    if (!drag.current.moved && event.type === 'pointerup') {
      setTurn(previous => previous + 1)
    } else if (event.type === 'pointerup') {
      const remaining = Math.round(drag.current.delta / step)
      if (remaining) setTurn(previous => previous + remaining)
    }
    drag.current = null
  }

  function handleKey(event) {
    if (['ArrowRight', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'Home', 'End'].includes(event.key)) {
      event.preventDefault()
      if (event.key === 'Home') setTurn(0)
      else if (event.key === 'End') setTurn(count - 1)
      else setTurn(previous => previous + (['ArrowRight', 'ArrowUp'].includes(event.key) ? 1 : -1))
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onConfirm(selected.value)
    }
  }

  return (
    <div className="safe-selector">
      <h3>{label}</h3>
      <p className="safe-instructions">Turn the dial or use the arrows to choose your combination.</p>
      <div className="safe-dial-shell">
        <span className="safe-pointer" aria-hidden="true" />
        <div
          className="safe-dial"
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-valuemin={1}
          aria-valuemax={count}
          aria-valuenow={index + 1}
          aria-valuetext={[selected.ages, selected.label].filter(Boolean).join(': ')}
          onKeyDown={handleKey}
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          onLostPointerCapture={() => { drag.current = null }}
        >
          <div className="safe-dial-ring" style={{ transform: `rotate(${turn * step}deg)` }} aria-hidden="true">
            {options.map((option, i) => (
              <span key={option.label} className="safe-dial-number" style={{ '--mark-angle': `${-i * step}deg` }}>
                {String(i + 1).padStart(2, '0')}
              </span>
            ))}
          </div>
          <div className="safe-dial-center">
            {selected.ages && <small>{selected.ages}</small>}
            <strong>{selected.label}</strong>
          </div>
        </div>
      </div>
      <div className="safe-dial-controls">
        <button type="button" aria-label="Previous option" onClick={() => setTurn(previous => previous - 1)}>↶</button>
        <span>{index + 1} / {count}</span>
        <button type="button" aria-label="Next option" onClick={() => setTurn(previous => previous + 1)}>↷</button>
      </div>
      <button className="gold-button full-width" type="button" onClick={() => onConfirm(selected.value)}>
        {confirmLabel}
      </button>
    </div>
  )
}

function VaultLock({ gender, age, setGender, setAge, unlocked, setUnlocked }) {
  const [stage, setStage] = useState(0)

  function confirm(value) {
    if (stage === 0) {
      setGender(value)
      setStage(1)
    } else {
      setAge(value)
      setUnlocked(true)
    }
  }

  return (
    <div className={`vault-lock ${unlocked ? 'vault-unlocked' : ''}`}>
      <div className="vault-lock-status" role="status">
        <span className="vault-lock-symbol" aria-hidden="true">
          <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <rect x="7" y="14" width="18" height="15" rx="3" />
            <path d={unlocked ? 'M11 14V8a5 5 0 0 1 10 0' : 'M11 14V9a5 5 0 0 1 10 0v5'} />
            <path d="M16 20v4" />
          </svg>
        </span>
        <strong>{unlocked ? 'VAULT UNLOCKED' : 'CRACK YOUR VAULT'}</strong>
        <span>{unlocked ? 'Your combination is complete.' : `Combination ${stage + 1} of 2`}</span>
      </div>
      <div className="vault-lock-progress" aria-label={unlocked ? 'Both selections confirmed' : stage === 1 ? 'Gender confirmed' : 'Choose gender first'}>
        <span className={stage === 1 || unlocked ? 'confirmed' : 'current'}>01 · Gender {stage === 1 || unlocked ? '✓' : ''}</span>
        <span className={unlocked ? 'confirmed' : stage === 1 ? 'current' : ''}>02 · Age group {unlocked ? '✓' : ''}</span>
      </div>
      {unlocked ? (
        <>
          <p className="vault-combination">
            {gender || 'No gender preference'} · {ageOptions.find(option => option.value === age)?.label || 'No age preference'}
          </p>
          <button type="button" className="vault-edit" onClick={() => { setStage(0); setUnlocked(false) }}>
            Edit combination
          </button>
        </>
      ) : (
        <>
          <SafeDial
            key={stage}
            options={stage === 0 ? genderOptions : ageOptions}
            initialValue={stage === 0 ? gender : age}
            label={stage === 0 ? "Recipient's Gender" : "Recipient's Age Group"}
            confirmLabel={stage === 0 ? 'Set Gender' : 'Unlock Vault'}
            onConfirm={confirm}
          />
          {stage === 1 && <button type="button" className="vault-edit" onClick={() => setStage(0)}>← Change gender</button>}
          <p className="muted">Every combination is valid. Personalization is complimentary.</p>
        </>
      )}
    </div>
  )
}

export default function ExclusiveVault() {
  const [selectedVault, setSelectedVault] = useState(null)
  const inquiryFormRef = useRef(null)
  const detailsRef = useRef(null)
  const [gender, setGender] = useState('')
  const [age, setAge] = useState('')
  const [unlocked, setUnlocked] = useState(false)

  function scrollToInquiry() {
    inquiryFormRef.current?.scrollIntoView({
      behavior: 'auto',
      block: 'start',
    })
  }

  useEffect(() => {
    if (selectedVault) scrollToInquiry()
  }, [selectedVault])

  useEffect(() => {
    if (unlocked) {
      detailsRef.current?.focus({ preventScroll: true })
      detailsRef.current?.scrollIntoView({ behavior: 'auto', block: 'start' })
    }
  }, [unlocked])

  return (
    <section className="exclusive-page">

      <div className="exclusive-heading">
        <span className="eyebrow">BEYOND THE ORDINARY</span>

        <h1>The Exclusive Vault</h1>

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
            <span className="exclusive-gem">◇</span>

            <h2>{vault.name}</h2>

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

          <VaultLock
            gender={gender}
            age={age}
            setGender={setGender}
            setAge={setAge}
            unlocked={unlocked}
            setUnlocked={setUnlocked}
          />

          <input type="hidden" name="gender" value={gender} />
          <input type="hidden" name="age" value={age} />

          <div className="vault-inquiry-details" hidden={!unlocked}>
            <h3 ref={detailsRef} tabIndex={-1}>Complete Your Inquiry</h3>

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

          </div>
        </form>
      )}

    </section>
  )
}
