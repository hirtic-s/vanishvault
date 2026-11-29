import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'
import { Download, Eye, FileX, X } from 'lucide-react'
import { API } from '../lib/api'

const MAX_TRIES = 3

function filenameFrom(disposition) {
  if (!disposition) return 'download'
  const part = disposition.split('filename=')[1]
  return part ? part.replace(/"/g, '') : 'download'
}

export default function AccessPage() {
  const { fileId } = useParams()
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(null)
  const [slow, setSlow] = useState(false)
  const [gone, setGone] = useState(null)
  const [triesLeft, setTriesLeft] = useState(MAX_TRIES)
  const [error, setError] = useState('')
  const [preview, setPreview] = useState(null)

  async function unlock(action) {
    if (!password) {
      setError('Write the password the sender gave you.')
      document.getElementById('access-pw')?.focus()
      return
    }
    setError('')
    setBusy(action)
    setSlow(false)
    const slowTimer = setTimeout(() => setSlow(true), 5000)

    try {
      const response = await axios.post(`${API}/api/file/${fileId}/verify`, { password }, { responseType: 'blob' })
      const type = response.headers['content-type'] || 'application/octet-stream'
      const url = window.URL.createObjectURL(new Blob([response.data], { type }))
      const name = filenameFrom(response.headers['content-disposition'])

      if (action === 'download') {
        const a = document.createElement('a')
        a.href = url
        a.download = name
        document.body.appendChild(a)
        a.click()
        a.remove()
        toast.success('File saved')
      } else {
        setPreview({ url, type, name })
      }
    } catch (err) {
      let message = 'Something went wrong. Try again.'
      const status = err.response?.status
      const body = err.response?.data
      if (body instanceof Blob) {
        try {
          const parsed = JSON.parse(await body.text())
          message = parsed.error || message
          if (status === 401) setTriesLeft(parsed.attemptsLeft ?? Math.max(0, triesLeft - 1))
        } catch { /* keep the default message */ }
      } else if (!err.response) {
        message = 'The server did not answer. Check your connection and try again.'
      }
      if ([403, 404, 410].includes(status)) setGone(message)
      else setError(message)
    } finally {
      clearTimeout(slowTimer)
      setBusy(null)
      setSlow(false)
    }
  }

  if (preview) {
    return (
      <div className="wrap preview">
        <div className="preview__bar">
          <div>
            <h1 className="preview__name">{preview.name}</h1>
            <span className="muted">{preview.type}</span>
          </div>
          <div className="btn-row">
            <a className="btn btn--primary" href={preview.url} download={preview.name}><Download size={18} aria-hidden="true" />Save file</a>
            <button type="button" className="btn btn--secondary" onClick={() => setPreview(null)}><X size={18} aria-hidden="true" />Close</button>
          </div>
        </div>
        <div className="preview__body">
          {preview.type.startsWith('image/') ? (
            <img src={preview.url} alt={preview.name} />
          ) : preview.type === 'application/pdf' ? (
            <iframe src={preview.url} title={preview.name} />
          ) : (
            <p className="preview__none">This file type does not open in the browser. Save it to read it.</p>
          )}
        </div>
      </div>
    )
  }

  if (gone) {
    return (
      <div className="wrap grid app-grid">
        <div className="span-5 app-intro">
          <FileX size={32} aria-hidden="true" className="app-intro__icon" />
          <h1>This file is gone</h1>
          <p className="t-lead">{gone} A file is deleted when its link expires, its downloads run out or three wrong passwords are tried.</p>
          <div className="btn-row"><Link className="btn btn--primary" to="/upload">Send a file</Link></div>
        </div>
      </div>
    )
  }

  return (
    <div className="wrap grid app-grid">
      <div className="span-5 app-intro">
        <h1>A private file is waiting</h1>
        <p className="t-lead">Write the password the sender gave you. Three wrong passwords delete the file.</p>
        <dl className="summary" aria-label="What you can do with the file">
          <div><dt>Tries left</dt><dd>{triesLeft} of {MAX_TRIES}</dd></div>
          <div><dt>Preview</dt><dd>Images and PDFs</dd></div>
          <div><dt>Save</dt><dd>Any file type</dd></div>
        </dl>
      </div>

      <form className="span-6 start-7 app-card" onSubmit={e => { e.preventDefault(); unlock('download') }} noValidate>
        <div className="field">
          <label className="field__label" htmlFor="access-pw">Password</label>
          <input
            id="access-pw"
            className="input input--lg"
            type="password"
            autoComplete="off"
            autoFocus
            value={password}
            onChange={e => setPassword(e.target.value)}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby="access-error"
          />
          <p className="field__error" id="access-error" role={error ? 'alert' : undefined}>{error}</p>
        </div>

        <div className="tries" aria-label={`${triesLeft} of ${MAX_TRIES} tries left`}>
          <div className="tries__dots" aria-hidden="true">
            {Array.from({ length: MAX_TRIES }, (_, i) => <i key={i} className={i < triesLeft ? 'is-on' : ''} />)}
          </div>
          <span>{triesLeft} {triesLeft === 1 ? 'try' : 'tries'} left</span>
        </div>

        <div className="btn-row">
          <button type="submit" className="btn btn--primary" disabled={!!busy}>
            <Download size={18} aria-hidden="true" />{busy === 'download' ? 'Unlocking' : 'Save file'}
          </button>
          <button type="button" className="btn btn--secondary" disabled={!!busy} onClick={() => unlock('view')}>
            <Eye size={18} aria-hidden="true" />{busy === 'view' ? 'Unlocking' : 'Preview file'}
          </button>
        </div>
        <p className="form__status" role="status">
          {slow && 'The server was asleep. It wakes within a minute, so the first unlock is slow.'}
        </p>
      </form>
    </div>
  )
}
