import { useState, useEffect } from 'react'
import StudentLayout from '../../components/layout/StudentLayout'
import api from '../../api'

export default function OtherDetailsPage() {
  const [details, setDetails] = useState([])

  useEffect(() => {
    api.get('/student/other-details')
      .then(r => setDetails(r.data))
      .catch(() => {
        // Default data
        setDetails([
          { particular: 'ID Card Issued', status: '-' },
          { particular: 'Canvas Login', status: 'mgauswami187' },
          { particular: 'Internet Login', status: '-' },
          { particular: 'Hostel', status: '-' },
          { particular: 'Academic Kit Issued', status: '-' },
          { particular: 'Hostel Kit Issued', status: '-' },
          { particular: 'Personal Email ID', status: 'GMITESH943@GMAIL.COM' },
          { particular: 'Library Barcode', status: 'STCABC240139' },
          { particular: 'Scholarship Type', status: '-' },
          { particular: 'Admission Category', status: '-' },
          { particular: 'Scholarship Amount', status: '-' },
        ])
      })
  }, [])

  return (
    <StudentLayout title="Other Details">
      <div className="bg-white rounded-lg shadow-sm p-4">
        <table className="w-full text-sm border-collapse max-w-3xl">
          <thead>
            <tr className="table-header">
              <th className="px-4 py-2 text-left border border-red-700 w-20">Sr. No.</th>
              <th className="px-4 py-2 text-left border border-red-700">Particular</th>
              <th className="px-4 py-2 text-left border border-red-700">Status</th>
            </tr>
          </thead>
          <tbody>
            {details.map((d, i) => (
              <tr key={i} className={i % 2 === 0 ? '' : 'bg-gray-50'}>
                <td className="px-4 py-2 border border-gray-200">{i + 1}</td>
                <td className="px-4 py-2 border border-gray-200">{d.particular}</td>
                <td className="px-4 py-2 border border-gray-200">{d.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </StudentLayout>
  )
}
