import { useState } from 'react'
import { useParams } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'
import { Lock, Download, ShieldX, Eye, X } from 'lucide-react'

const API = import.meta.env.VITE_API_URL

export default function AccessPage() {
  const { fileId } = useParams()
  const [password, setPassword] = useState('')
  const [loading, setLoading]   = useState(false)
  const [deleted, setDeleted]   = useState(false)
  const [attemptsLeft, setAttemptsLeft] = useState(3)
  const [preview, setPreview]     = useState(null)
  const [fileData, setFileData]   = useState(null)

  async function handleVerify(e, action = 'download') {
    if (e) e.preventDefault()
    setLoading(true)

    try {
      const response = await axios.post(
        `${API}/api/file/${fileId}/verify`,
        { password },
        { responseType: 'blob' }
      )

      const blob = new Blob([response.data], { type: response.headers['content-type'] })
      const url  = window.URL.createObjectURL(blob)
      
      const disposition = response.headers['content-disposition']
      const filename = disposition
        ? disposition.split('filename=')[1].replace(/"/g, '')
        : 'download'

      if (action === 'download') {
        const link = document.createElement('a')
        link.href  = url
        link.setAttribute('download', filename)
        document.body.appendChild(link)
        link.click()
        link.remove()
        toast.success('File downloaded!')
      } else {
        setPreview({ url, type: response.headers['content-type'], name: filename })
      }

    } catch (err) {
      // For blob responses, we need to read the error message from the blob
      const errorData = err.response?.data
      let message = 'Something went wrong'
      
      if (errorData instanceof Blob) {
        const text = await errorData.text()
        try {
          const parsed = JSON.parse(text)
          message = parsed.error || message
          if (err.response.status === 401) {
             setAttemptsLeft(parsed.attemptsLeft ?? attemptsLeft - 1)
          }
        } catch (e) {}
      }

      const status = err.response?.status
      if ([403, 410, 404].includes(status)) setDeleted(true)
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  if (preview) return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col p-6">
      <div className="flex items-center justify-between mb-6 bg-gray-900 p-4 rounded-2xl">
        <div>
          <h2 className="text-xl font-bold">{preview.name}</h2>
          <p className="text-sm text-gray-400">{preview.type}</p>
        </div>
        <div className="flex gap-3">
          <a href={preview.url} download={preview.name} 
             className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-xl transition font-semibold">
            <Download size={18} /> Download
          </a>
          <button onClick={() => setPreview(null)}
                  className="bg-gray-800 hover:bg-gray-700 p-2 rounded-xl transition">
            <X size={24} />
          </button>
        </div>
      </div>
      
      <div className="flex-1 bg-gray-900 rounded-3xl overflow-hidden flex items-center justify-center p-4">
        {preview.type.startsWith('image/') ? (
          <img src={preview.url} alt={preview.name} className="max-w-full max-h-full object-contain" />
        ) : preview.type === 'application/pdf' ? (
          <iframe src={preview.url} className="w-full h-full border-none rounded-2xl" title="PDF Preview" />
        ) : (
          <div className="text-center space-y-4">
             <ShieldX size={64} className="mx-auto text-gray-600" />
             <p className="text-gray-400 italic">Preview not available for this file type.</p>
             <a href={preview.url} download={preview.name} className="text-blue-400 hover:underline">Download to view</a>
          </div>
        )}
      </div>
    </div>
  )

  if (deleted) return (
    <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center p-6">
      <div className="bg-gray-900 rounded-2xl p-8 max-w-sm w-full text-center space-y-4 shadow-2xl border border-red-900/30">
        <ShieldX size={48} className="mx-auto text-red-500" />
        <h2 className="text-2xl font-bold text-red-400">File Destroyed</h2>
        <p className="text-gray-400">This file no longer exists or the link has expired. It has been permanently deleted from our servers.</p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center p-6">
      <div className="bg-gray-900 rounded-2xl p-8 max-w-sm w-full space-y-6 shadow-2xl border border-gray-800">

        <div className="text-center">
          <div className="w-16 h-16 bg-blue-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Lock size={32} className="text-blue-400" />
          </div>
          <h2 className="text-2xl font-bold">Secure File</h2>
          <p className="text-gray-400 text-sm mt-1">Enter password to unlock file</p>
        </div>

        <form onSubmit={handleVerify} className="space-y-4">
          <input
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="w-full bg-gray-800 rounded-xl px-4 py-4 outline-none text-white text-center text-2xl tracking-[0.5em] transition focus:ring-2 focus:ring-blue-500/50"
            autoFocus
          />

          <div className="flex justify-center gap-2">
            {[...Array(3)].map((_, i) => (
              <div key={i}
                className={`w-3 h-1 rounded-full transition-all ${i < attemptsLeft ? 'bg-blue-500' : 'bg-gray-700'}`} />
            ))}
          </div>
          <p className="text-center text-xs text-gray-500">{attemptsLeft} attempt{attemptsLeft !== 1 ? 's' : ''} remaining</p>

          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={(e) => handleVerify(e, 'view')} disabled={loading || !password}
              className="flex items-center justify-center gap-2 bg-gray-800 hover:bg-gray-700 disabled:opacity-50 rounded-xl py-3 font-semibold transition border border-gray-700">
              <Eye size={18} /> View
            </button>
            <button type="button" onClick={(e) => handleVerify(e, 'download')} disabled={loading || !password}
              className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-xl py-3 font-semibold transition">
              <Download size={18} /> Save
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
