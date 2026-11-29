import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'
import { Check, Copy, Eye, EyeOff, FileUp } from 'lucide-react'
import { QRCodeSVG as QRCode } from 'qrcode.react'
import { API, MAX_BYTES, formatBytes, getSenderId } from '../lib/api'

const EXPIRIES = [
  { value: 5, label: '5 min', long: '5 minutes' },
  { value: 30, label: '30 min', long: '30 minutes' },
  { value: 60, label: '1 hour', long: '1 hour' },
  { value: 1440, label: '24 hours', long: '24 hours' },
]

const LIMITS = [
  { value: 1, label: '1' },
  { value: 3, label: '3' },
  { value: 5, label: '5' },
  { value: 0, label: 'Unlimited' },
]

const STRENGTH = ['', 'Weak', 'Fair', 'Good', 'Strong']

function passwordStrength(pw) {
  if (!pw) return 0
  if (pw.length < 6) return 1
  if (pw.length < 10) return 2
  return /[A-Z]/.test(pw) && /[0-9]/.test(pw) ? 4 : 3
}

function Segmented({ legend, name, options, value, onChange }) {
  return (
    <fieldset className="field">
      <legend className="field__label">{legend}</legend>
      <div className="seg" role="radiogroup" aria-label={legend}>
        {options.map(o => (
          <label key={o.value} className="seg__item">
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export default function UploadPage() {
  const [file, setFile] = useState(null)
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [email, setEmail] = useState('')
  const [expiry, setExpiry] = useState(30)
  const [maxDownloads, setMaxDownloads] = useState(0)
  const [burn, setBurn] = useState(false)
  const [errors, setErrors] = useState({})
  const [dragging, setDragging] = useState(false)
  const [progress, setProgress] = useState(null)
  const [slow, setSlow] = useState(false)
  const [result, setResult] = useState(null)
  const [copied, setCopied] = useState(false)
  const fileInput = useRef(null)

  const strength = passwordStrength(password)
  const expiryText = EXPIRIES.find(e => e.value === expiry).long
  const uploading = progress !== null

  function pickFile(f) {
    if (!f) return
    if (f.size > MAX_BYTES) {
      setErrors(prev => ({ ...prev, file: `${f.name} is ${formatBytes(f.size)}. Pick a file under 100 MB.` }))
      return
    }
    setFile(f)
    setErrors(prev => ({ ...prev, file: undefined }))
  }

  function validate() {
    const next = {}
    if (!file) next.file = 'Choose the file to send.'
    if (!password) next.password = 'Write a password for the link.'
    else if (password.length < 4) next.password = 'Write a password of at least 4 characters.'
    if (email && !/^\S+@\S+\.\S+$/.test(email)) next.email = 'Write an email address with an @, or leave it empty.'
    setErrors(next)
    if (next.file) fileInput.current?.focus()
    else if (next.password) document.getElementById('pw')?.focus()
    else if (next.email) document.getElementById('email')?.focus()
    return Object.keys(next).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return

    const form = new FormData()
    form.append('file', file)
    form.append('password', password)
    form.append('senderId', getSenderId())
    form.append('senderEmail', email)
    form.append('expiryMinutes', expiry)
    form.append('maxDownloads', maxDownloads)
    form.append('burnAfterRead', burn)

    setProgress(0)
    setSlow(false)
    const slowTimer = setTimeout(() => setSlow(true), 6000)
    try {
      const { data } = await axios.post(`${API}/api/upload`, form, {
        onUploadProgress: ev => { if (ev.total) setProgress(Math.min(99, Math.round((ev.loaded / ev.total) * 100))) },
      })
      setResult({ ...data, expiresAt: new Date(Date.now() + expiry * 60000), burn })
    } catch {
      toast.error('The upload failed. Check your connection and try again.')
    } finally {
      clearTimeout(slowTimer)
      setProgress(null)
      setSlow(false)
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(result.link)
    } catch {
      const el = document.getElementById('share-link')
      el?.select()
      document.execCommand('copy')
    }
    setCopied(true)
    toast.success('Link copied')
    setTimeout(() => setCopied(false), 2000)
  }

  function reset() {
    setResult(null)
    setFile(null)
    setPassword('')
    setCopied(false)
  }

  if (result) {
    const time = result.expiresAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    return (
      <div className="wrap grid app-grid">
        <div className="span-5 app-intro">
          <h1>Your link is ready</h1>
          <p className="t-lead">Send the link, and the password by another route. The password is not in the link.</p>
          <dl className="summary">
            <div><dt>File</dt><dd>{file?.name}</dd></div>
            <div><dt>Deleted at</dt><dd>{time}, in {expiryText}</dd></div>
            <div><dt>Downloads</dt><dd>{result.maxDownloads === 'unlimited' ? 'Unlimited until then' : `${result.maxDownloads}, then deleted`}</dd></div>
            <div><dt>Burn after read</dt><dd>{result.burn ? 'On' : 'Off'}</dd></div>
          </dl>
        </div>
        <div className="span-6 start-7 app-card app-card--result">
          <div className="field">
            <label className="field__label" htmlFor="share-link">Link</label>
            <input id="share-link" className="input input--mono" readOnly value={result.link} onFocus={e => e.target.select()} />
          </div>
          <div className="btn-row">
            <button type="button" className="btn btn--primary" onClick={copyLink}>
              {copied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
              {copied ? 'Copied' : 'Copy the link'}
            </button>
            <Link className="btn btn--secondary" to="/dashboard">Open the dashboard</Link>
          </div>
          <div className="qr">
            <div className="qr__code"><QRCode value={result.link} size={148} aria-label="QR code for the link" /></div>
            <p className="muted">Scan to open the link on a phone.</p>
          </div>
          <button type="button" className="link link--button" onClick={reset}>Send another file</button>
        </div>
      </div>
    )
  }

  return (
    <div className="wrap grid app-grid">
      <div className="span-5 app-intro">
        <h1>Send a file with an end date</h1>
        <p className="t-lead">Choose a file, set a password and pick when the link ends. You get a link and a QR code to send.</p>
        <dl className="summary" aria-label="What this link will do">
          <div><dt>Deleted after</dt><dd>{expiryText}</dd></div>
          <div><dt>Downloads</dt><dd>{maxDownloads === 0 ? 'Unlimited until then' : `${maxDownloads}, then deleted`}</dd></div>
          <div><dt>Wrong passwords</dt><dd>3, then deleted</dd></div>
          <div><dt>Burn after read</dt><dd>{burn ? 'On, deleted when opened' : 'Off'}</dd></div>
        </dl>
      </div>

      <form className="span-6 start-7 app-card" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <span className="field__label" id="file-label">File</span>
          <label
            className={'drop' + (dragging ? ' is-over' : '') + (errors.file ? ' is-invalid' : '')}
            onDragOver={e => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={e => { e.preventDefault(); setDragging(false); pickFile(e.dataTransfer.files[0]) }}
          >
            <FileUp size={22} aria-hidden="true" />
            <span className="drop__text">
              {file
                ? <><b>{file.name}</b><span className="muted">{formatBytes(file.size)}, click to change</span></>
                : <><b>Choose a file</b><span className="muted">or drop it here, up to 100 MB</span></>}
            </span>
            <input
              ref={fileInput}
              type="file"
              className="drop__input"
              aria-labelledby="file-label"
              aria-invalid={errors.file ? 'true' : undefined}
              aria-describedby={errors.file ? 'file-error' : undefined}
              onChange={e => pickFile(e.target.files[0])}
            />
          </label>
          {errors.file && <p className="field__error" id="file-error">{errors.file}</p>}
        </div>

        <div className="field">
          <label className="field__label" htmlFor="pw">Password</label>
          <div className="input-wrap">
            <input
              id="pw"
              className="input"
              type={showPw ? 'text' : 'password'}
              autoComplete="new-password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              aria-invalid={errors.password ? 'true' : undefined}
              aria-describedby={errors.password ? 'pw-error' : undefined}
            />
            <button type="button" className="input-wrap__btn" onClick={() => setShowPw(v => !v)} aria-label={showPw ? 'Hide the password' : 'Show the password'}>
              {showPw ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
            </button>
          </div>
          {password && (
            <div className="strength" aria-live="polite">
              <div className="strength__bars" aria-hidden="true">
                {[1, 2, 3, 4].map(i => <i key={i} className={i <= strength ? `is-on s${strength}` : ''} />)}
              </div>
              <span>{STRENGTH[strength]}</span>
            </div>
          )}
          {errors.password && <p className="field__error" id="pw-error">{errors.password}</p>}
        </div>

        <div className="field">
          <label className="field__label" htmlFor="email">Email for alerts <span className="muted">(optional)</span></label>
          <input
            id="email"
            className="input"
            type="email"
            autoComplete="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            aria-invalid={errors.email ? 'true' : undefined}
            aria-describedby={errors.email ? 'email-error' : undefined}
          />
          {errors.email && <p className="field__error" id="email-error">{errors.email}</p>}
        </div>

        <Segmented legend="Expires after" name="expiry" options={EXPIRIES} value={expiry} onChange={setExpiry} />
        <Segmented legend="Downloads allowed" name="limit" options={LIMITS} value={maxDownloads} onChange={setMaxDownloads} />

        <div className="switch-row">
          <span className="switch-row__text">
            <span className="field__label" id="burn-label">Burn after read</span>
            <span className="muted">Delete the file the moment it is opened.</span>
          </span>
          <button type="button" role="switch" aria-checked={burn} aria-labelledby="burn-label" className={'switch' + (burn ? ' is-on' : '')} onClick={() => setBurn(v => !v)}>
            <i />
          </button>
        </div>

        <button type="submit" className="btn btn--primary btn--wide" disabled={uploading}>
          {uploading ? (progress < 99 ? `Uploading ${progress}%` : 'Encrypting and storing') : 'Create the link'}
        </button>
        <p className="form__status" role="status">
          {uploading && <span className="progress"><i style={{ width: progress + '%' }} /></span>}
          {slow && 'The server was asleep. It wakes within a minute, so the first upload is slow.'}
        </p>
      </form>
    </div>
  )
}
