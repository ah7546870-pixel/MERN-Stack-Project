import { useState } from 'react'
import './App.css'
import { uploadUserFile } from '../services/taskService.js'

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function App() {
  const [userId, setUserId] = useState('')
  const [file, setFile] = useState(null)
  const [isUploading, setIsUploading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  function handleFileChange(event) {
    setFile(event.target.files?.[0] ?? null)
    setResult(null)
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setResult(null)

    if (!file) {
      setError('Choose a file before uploading.')
      return
    }

    setIsUploading(true)
    try {
      setResult(await uploadUserFile(userId, file))
    } catch (uploadError) {
      setError(
        uploadError instanceof TypeError
          ? 'Could not reach the upload server. Check that the backend is running and the API URL is correct.'
          : uploadError.message || 'The upload could not be completed.',
      )
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Filedrop home">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 14.5v3A2.5 2.5 0 0 0 7.5 20h9a2.5 2.5 0 0 0 2.5-2.5v-3" />
            </svg>
          </span>
          <span>filedrop<span className="brand-period">.</span></span>
        </a>
        <span className="topbar-note">
          <span className="status-dot" />
          Secure file transfer
        </span>
      </header>

      <section className="content">
        <div className="intro">
          <p className="eyebrow"><span /> USER FILES</p>
          <h1>Give your files<br />a <span>safe place.</span></h1>
          <p className="intro-copy">
            Upload a document to a user account. Your file is securely stored
            and ready whenever you need it.
          </p>
          <div className="feature-list">
            <div className="feature">
              <span className="feature-icon shield-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M12 3 19 6v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3Z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
              </span>
              <span><strong>Private by design</strong><small>Linked to the right user</small></span>
            </div>
            <div className="feature">
              <span className="feature-icon cloud-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M7.5 18h9a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.7 1.3A3.4 3.4 0 0 0 7.5 18Z" />
                  <path d="M12 10v7m0 0-2.5-2.5M12 17l2.5-2.5" />
                </svg>
              </span>
              <span><strong>Stored in the cloud</strong><small>Available from a secure link</small></span>
            </div>
          </div>
        </div>

        <div className="upload-card">
          <div className="card-heading">
            <div>
              <p className="card-kicker">NEW UPLOAD</p>
              <h2>Upload a file</h2>
            </div>
            <span className="step-badge">01 <span>/ 01</span></span>
          </div>

          <form onSubmit={handleSubmit}>
            <label className="field-label" htmlFor="user-id">User ID</label>
            <div className="input-wrap">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="8" r="3.5" />
                <path d="M5 20v-1.5a7 7 0 0 1 14 0V20H5Z" />
              </svg>
              <input
                id="user-id"
                name="userId"
                type="text"
                placeholder="Enter the user's MongoDB ID"
                value={userId}
                onChange={(event) => setUserId(event.target.value)}
                required
              />
            </div>
            <p className="field-hint">The file will be attached to this user account.</p>

            <label className="field-label file-label" htmlFor="file">Your file</label>
            <label className={`drop-zone${file ? ' has-file' : ''}`} htmlFor="file">
              <input
                id="file"
                name="file"
                type="file"
                onChange={handleFileChange}
                required
              />
              <span className="upload-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M12 15V4m0 0L8 8m4-4 4 4M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4" />
                </svg>
              </span>
              {file ? (
                <span className="file-selected">
                  <strong>{file.name}</strong>
                  <small>{formatFileSize(file.size)} · {file.type || 'File'}</small>
                  <span className="change-file">Choose a different file</span>
                </span>
              ) : (
                <span className="drop-copy">
                  <strong>Click to browse</strong> or drop a file here
                  <small>Images, PDFs, documents and more</small>
                </span>
              )}
            </label>

            {error && <p className="notice error-notice" role="alert">{error}</p>}
            {result && (
              <div className="notice success-notice" role="status">
                <strong>{result.message || 'File uploaded successfully.'}</strong>
                {result.fileUrl && (
                  <a href={result.fileUrl} target="_blank" rel="noreferrer">
                    View uploaded file <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
            )}

            <button className="submit-button" type="submit" disabled={isUploading}>
              {isUploading ? (
                <>Uploading<span className="button-spinner" aria-hidden="true" /></>
              ) : (
                <>Upload file <span aria-hidden="true">→</span></>
              )}
            </button>
          </form>

          <div className="card-footer">
            <span className="lock-icon" aria-hidden="true">◇</span>
            <span>Private and encrypted in transit</span>
            <span className="endpoint-tag">POST /:id/upload</span>
          </div>
        </div>
      </section>

      <footer className="page-footer">
        <span>© 2026 Filedrop</span>
        <span>Thoughtful file management.</span>
      </footer>
    </main>
  )
}

export default App
