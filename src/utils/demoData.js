/**
 * Demo Data Seeder
 * ----------------
 * Provides sample incident data for demonstration purposes.
 * Call seedDemoData() from browser console after login to populate Firestore.
 * 
 * Usage:
 *   import { seedDemoData } from './utils/demoData'
 *   seedDemoData(user.uid)
 */

import { db } from '../firebase'
import { collection, addDoc, serverTimestamp } from 'firebase/firestore'

const SAMPLE_INCIDENTS = [
  {
    title: 'Hit-and-Run Investigation - Highway 101',
    location: 'Highway 101, Mile Marker 45',
    cameraA: { id: 'CAM-A-H101', lat: 37.4419, lng: -122.1430 },
    cameraB: { id: 'CAM-B-H101', lat: 37.4390, lng: -122.1380 },
    status: 'active',
    cameraAEntries: [
      { id: 'a1', time: '2:05 PM', description: 'Red sedan', type: 'vehicle' },
      { id: 'a2', time: '2:07 PM', description: 'Black motorcycle', type: 'vehicle' },
      { id: 'a3', time: '2:08 PM', description: 'White delivery truck', type: 'vehicle' },
      { id: 'a4', time: '2:10 PM', description: 'Person in dark jacket walking', type: 'person' },
    ],
    cameraBExits: [
      { id: 'b1', time: '2:08 PM', description: 'Red sedan', type: 'vehicle' },
      { id: 'b2', time: '2:18 PM', description: 'Black motorcycle', type: 'vehicle' },
      { id: 'b3', time: '2:11 PM', description: 'White delivery truck', type: 'vehicle' },
      // a4 missing - person never exited
    ]
  },
  {
    title: 'Suspicious Activity - Downtown Bridge',
    location: 'Main St Bridge, Downtown District',
    cameraA: { id: 'CAM-A-BRIDGE', lat: 40.7128, lng: -74.0060 },
    cameraB: { id: 'CAM-B-BRIDGE', lat: 40.7100, lng: -74.0040 },
    status: 'resolved',
    cameraAEntries: [
      { id: 'c1', time: '11:15 PM', description: 'Silver SUV', type: 'vehicle' },
      { id: 'c2', time: '11:16 PM', description: 'Blue hatchback', type: 'vehicle' },
      { id: 'c3', time: '11:18 PM', description: 'Two persons on foot', type: 'person' },
    ],
    cameraBExits: [
      { id: 'd1', time: '11:17 PM', description: 'Silver SUV', type: 'vehicle' },
      { id: 'd2', time: '11:45 PM', description: 'Blue hatchback', type: 'vehicle' },
      // c3 missing - persons disappeared
    ]
  },
  {
    title: 'Theft Investigation - Industrial Road',
    location: 'Industrial Rd, Sector 7',
    cameraA: { id: 'CAM-A-IND', lat: 51.5074, lng: -0.1278 },
    cameraB: { id: 'CAM-B-IND', lat: 51.5050, lng: -0.1250 },
    status: 'active',
    cameraAEntries: [
      { id: 'e1', time: '3:20 AM', description: 'White van', type: 'vehicle' },
      { id: 'e2', time: '3:22 AM', description: 'Black sedan with tinted windows', type: 'vehicle' },
      { id: 'e3', time: '3:25 AM', description: 'Motorcycle', type: 'vehicle' },
    ],
    cameraBExits: [
      { id: 'f1', time: '3:23 AM', description: 'White van', type: 'vehicle' },
      // e2 missing - black sedan vanished
      { id: 'f3', time: '3:27 AM', description: 'Motorcycle', type: 'vehicle' },
    ]
  }
]

export async function seedDemoData(userId) {
  if (!userId) {
    console.error('seedDemoData requires a userId. Please log in first.')
    return
  }

  try {
    console.log('[DemoData] Seeding sample incidents...')
    
    for (const incident of SAMPLE_INCIDENTS) {
      const docRef = await addDoc(collection(db, 'incidents'), {
        ...incident,
        createdBy: userId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
      console.log(`[DemoData] Created incident: ${docRef.id}`)
    }
    
    console.log('[DemoData] Successfully seeded demo data!')
    alert('Demo data seeded successfully! Refresh the dashboard to see incidents.')
  } catch (error) {
    console.error('[DemoData] Error seeding data:', error)
    alert('Error seeding demo data. Check console for details.')
  }
}

export { SAMPLE_INCIDENTS }

