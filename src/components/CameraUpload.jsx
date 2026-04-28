/**
 * CameraUpload Component
 * Upload footage from Camera A and B with manual entry logs.
 * Supports TensorFlow.js object detection on images.
 */

import React, { useState } from 'react'
import { collection, addDoc, serverTimestamp } from 'firebase/firestore'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { motion } from 'framer-motion'
import { db, storage } from '../firebase'
import { useAuth } from '../hooks/useAuth'
import { createDetector, detectObjects, generateDescription } from '../utils/tfjsHelper'

function CameraUpload() {
  const { user } = useAuth()
  const [title, setTitle] = useState('')
  const [location, setLocation] = useState('')
  const [cameraAFile, setCameraAFile] = useState(null)
  const [cameraBFile, setCameraBFile] = useState(null)
  const [entriesA, setEntriesA] = useState([{ id: 'a1', time: '', description: '', type: 'vehicle' }])
  const [entriesB, setEntriesB] = useState([{ id: 'b1', time: '', description: '', type: 'vehicle' }])
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState('')

  const addEntry = (setEntries, prefix) => {
    setEntries(prev => [...prev, { id: `${prefix}${prev.length + 1}`, time: '', description: '', type: 'vehicle' }])
  }

  const updateEntry = (setEntries, index, field, value) => {
    setEntries(prev => prev.map((entry, i) => i === index ? { ...entry, [field]: value } : entry))
  }

  const removeEntry = (setEntries, index) => {
    setEntries(prev => prev.filter((_, i) => i !== index))
  }

  const handleFileSelect = async (camera, file) => {
    if (!file) return
    if (camera === 'A') setCameraAFile(file)
    else setCameraBFile(file)
    try {
      const detector = await createDetector()
      const url = URL.createObjectURL(file)
      const img = new Image()
      img.src = url
      img.onload = async () => {
        const predictions = await detectObjects(detector, img)
        const desc = generateDescription(predictions)
        if (camera === 'A') setEntriesA(prev => prev.map((e, i) => i === 0 ? { ...e, description: desc } : e))
        else setEntriesB(prev => prev.map((e, i) => i === 0 ? { ...e, description: desc } : e))
        URL.revokeObjectURL(url)
      }
    } catch (err) {
      console.warn('Detection skipped:', err.message)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!title || !location) {
      alert('Please fill in the incident title and location.')
      return
    }
    setUploading(true)
    setProgress('Uploading...')
    try {
      let cameraAUrl = ''
      let cameraBUrl = ''
      if (cameraAFile) {
        const sRef = ref(storage, `incidents/${user.uid}/${Date.now()}_A_${cameraAFile.name}`)
        await uploadBytes(sRef, cameraAFile)
        cameraAUrl = await getDownloadURL(sRef)
      }
      if (cameraBFile) {
        const sRef = ref(storage, `incidents/${user.uid}/${Date.now()}_B_${cameraBFile.name}`)
        await uploadBytes(sRef, cameraBFile)
        cameraBUrl = await getDownloadURL(sRef)
      }
      await addDoc(collection(db, 'incidents'), {
        title, location, status: 'active', createdBy: user.uid,
        createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
        cameraA: { url: cameraAUrl, entries: entriesA.filter(e => e.time && e.description) },
        cameraB: { url: cameraBUrl, entries: entriesB.filter(e => e.time && e.description) }
      })
      setProgress('Saved!')
      setTimeout(() => {
        setTitle(''); setLocation(''); setCameraAFile(null); setCameraBFile(null)
        setEntriesA([{ id: 'a1', time: '', description: '', type: 'vehicle' }])
        setEntriesB([{ id: 'b1', time: '', description: '', type: 'vehicle' }])
        setProgress(''); setUploading(false)
      }, 1500)
    } catch (err) {
      console.error(err)
      setProgress('Error: ' + err.message)
      setUploading(false)
    }
  }

  const renderEntries = (entries, setEntries, prefix) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      {entries.map((entry, idx) => (
        <div key={entry.id} style={{ display: 'grid', gridTemplateColumns: '1fr 2fr auto auto', gap: '0.5rem', alignItems: 'center', padding: '0.5rem', background: 'var(--bg-glass)', borderRadius: '8px' }}>
          <input type="time" className="input-field" value={entry.time} onChange={(e) => updateEntry(setEntries, idx, 'time', e.target.value)} style={{ padding: '0.4rem' }} />
          <input type="text" className="input-field" placeholder="Description" value={entry.description} onChange={(e) => updateEntry(setEntries, idx, 'description', e.target.value)} style={{ padding: '0.4rem' }} />
          <select className="input-field" value={entry.type} onChange={(e) => updateEntry(setEntries, idx, 'type', e.target.value)} style={{ padding: '0.4rem' }}>
            <option value="vehicle">Vehicle</option>
            <option value="person">Person</option>
            <option value="other">Other</option>
          </select>
          {entries.length > 1 && (
            <button type="button" onClick={() => removeEntry(setEntries, idx)} style={{ background: 'var(--danger)', color: '#fff', border: 'none', borderRadius: '4px', padding: '0.4rem 0.6rem', cursor: 'pointer' }}>✕</button>
          )}
        </div>
      ))}
      <button type="button" onClick={() => addEntry(setEntries, prefix)} className="btn btn-outline" style={{ padding: '0.4rem', fontSize: '0.85rem' }}>+ Add Entry</button>
    </div>
  )

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div className="glass-card">
          <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: 'var(--accent-primary)' }}>Incident Details</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Title</label>
              <input type="text" className="input-field" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Incident title" required />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Location</label>
              <input type="text" className="input-field" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Road location" required />
            </div>
        </div>
        </div>

        <div className="glass-card">
          <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: 'var(--accent-primary)' }}>Camera A (Entry)</h3>
          <label style={{ display: 'block', padding: '1.5rem', border: '2px dashed var(--border-color)', borderRadius: '12px', textAlign: 'center', cursor: 'pointer', marginBottom: '1rem', background: 'var(--bg-glass)' }}>
            <input type="file" accept="image/*,video/*" onChange={(e) => handleFileSelect('A', e.target.files[0])} style={{ display: 'none' }} />
            <div style={{ fontSize: '1.5rem' }}>📁</div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{cameraAFile ? cameraAFile.name : 'Upload Camera A footage'}</p>
          </label>
          <h4 style={{ fontSize: '0.9rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Entry Log</h4>
          {renderEntries(entriesA, setEntriesA, 'a')}
        </div>

        <div className="glass-card">
          <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: 'var(--accent-primary)' }}>Camera B (Exit)</h3>
          <label style={{ display: 'block', padding: '1.5rem', border: '2px dashed var(--border-color)', borderRadius: '12px', textAlign: 'center', cursor: 'pointer', marginBottom: '1rem', background: 'var(--bg-glass)' }}>
            <input type="file" accept="image/*,video/*" onChange={(e) => handleFileSelect('B', e.target.files[0])} style={{ display: 'none' }} />
            <div style={{ fontSize: '1.5rem' }}>📁</div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{cameraBFile ? cameraBFile.name : 'Upload Camera B footage'}</p>
          </label>
          <h4 style={{ fontSize: '0.9rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Exit Log</h4>
          {renderEntries(entriesB, setEntriesB, 'b')}
        </div>

        <div className="glass-card" style={{ textAlign: 'center' }}>
          {progress && <p style={{ color: 'var(--accent-primary)', marginBottom: '0.75rem' }}>{progress}</p>}
          <button type="submit" className="btn btn-primary" disabled={uploading} style={{ padding: '0.875rem 2.5rem' }}>
            {uploading ? 'Processing...' : 'Submit Incident'}
          </button>
        </div>
      </form>
    </motion.div>
  )
}

export default CameraUpload
