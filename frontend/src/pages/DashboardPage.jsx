import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'
import axios from 'axios'
import toast from 'react-hot-toast'
import { API, authHeaders, getToken } from '../lib/api'

function describe(alert) {
  switch (alert.event) {
    case 'FILE_OPENED': return { chip: 'Opened', tone: 'ok', text: 'Someone entered the password and opened the file.' }
    case 'WRONG_PASSWORD': return { chip: `Try ${alert.failCount ?? ''}`.trim(), tone: 'warn', text: `Wrong password, attempt ${alert.failCount ?? ''} of 3.` }
    case 'FILE_DELETED': return { chip: 'Deleted', tone: 'bad', text: alert.reason ? `Deleted: ${alert.reason}.` : 'The file was deleted.' }
    default: return { chip: 'Event', tone: 'plain', text: alert.message || 'Activity on a link.' }
  }
}

export default function DashboardPage() {
  const [alerts, setAlerts] = useState([])
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    const client = new Client({
      webSocketFactory: () => new SockJS(`${API}/ws`),
      // Called on every (re)connect so an expired token is replaced before the handshake.
      beforeConnect: async () => { client.connectHeaders = { Authorization: `Bearer ${await getToken()}` } },
      onConnect: () => {
        setConnected(true)
        client.subscribe('/user/queue/alerts', msg => {
          const data = JSON.parse(msg.body)
          setAlerts(prev => [{ ...data, id: crypto.randomUUID(), at: new Date() }, ...prev])
        })
      },
      onDisconnect: () => setConnected(false),
      onWebSocketClose: () => setConnected(false),
      reconnectDelay: 3000,
    })
    client.activate()
    return () => { client.deactivate() }
  }, [])

  async function revoke(fileId) {
    try {
      await axios.delete(`${API}/api/file/${fileId}/revoke`, { headers: await authHeaders() })
      toast.success('Link revoked and file deleted')
      setAlerts(prev => prev.filter(a => a.fileId !== fileId))
    } catch {
      toast.error('The link could not be revoked. It may already be gone.')
    }
  }

  const opened = alerts.filter(a => a.event === 'FILE_OPENED').length
  const wrong = alerts.filter(a => a.event === 'WRONG_PASSWORD').length

  return (
    <div className="wrap dash">
      <div className="dash__head">
        <div>
          <h1>Activity on your links</h1>
          <p className="t-lead muted">Alerts appear here while this page is open.</p>
        </div>
        <span className={'pill' + (connected ? ' is-live' : '')} role="status">
          <i aria-hidden="true" />{connected ? 'Live' : 'Connecting'}
        </span>
      </div>

      <dl className="stats">
        <div><dt>Events</dt><dd>{alerts.length}</dd></div>
        <div><dt>Files opened</dt><dd>{opened}</dd></div>
        <div><dt>Wrong passwords</dt><dd>{wrong}</dd></div>
      </dl>

      {alerts.length === 0 ? (
        <div className="empty">
          <h2>No activity yet</h2>
          <p>When someone opens a file, gets a password wrong or a file is deleted, it shows up here at once.</p>
          <div className="btn-row"><Link className="btn btn--primary" to="/upload">Send a file</Link></div>
        </div>
      ) : (
        <ul className="feed">
          {alerts.map(alert => {
            const d = describe(alert)
            return (
              <li key={alert.id} className="feed__row">
                <time dateTime={alert.at.toISOString()}>{alert.at.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</time>
                <span className={`chip chip--${d.tone}`}>{d.chip}</span>
                <span className="feed__text">{d.text} <code title={alert.fileId}>{alert.fileId?.slice(0, 8)}</code></span>
                {alert.event !== 'FILE_DELETED'
                  ? <button type="button" className="btn btn--secondary btn--sm" onClick={() => revoke(alert.fileId)}>Revoke link</button>
                  : <span />}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
