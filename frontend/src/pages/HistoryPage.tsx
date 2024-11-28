import { useState, useEffect } from 'react'
import axios from 'axios'
import { BarChart2, Download } from 'lucide-react'

export default function HistoryPage() {
  const [analyses, setAnalyses] = useState<any[]>([])
  const [selected, setSelected] = useState<any>(null)

  useEffect(() => { axios.get('/api/analyze').then(r => setAnalyses(r.data.analyses ?? [])) }, [])

  const load = async (id: string) => {
    const r = await axios.get(`/api/analyze/${id}`)
    setSelected(r.data)
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Analysis History</h1>
      <div className="grid grid-cols-5 gap-6">
        <div className="col-span-2 space-y-2">
          {analyses.length === 0 && <div className="card text-center py-8 text-gray-500">No analyses yet</div>}
          {analyses.map(a => (
            <div key={a.id} className={`card cursor-pointer hover:border-cyan-600 transition-colors ${selected?.id === a.id ? 'border-cyan-600' : ''}`} onClick={() => load(a.id)}>
              <div className="flex items-center gap-3">
                <BarChart2 className="w-5 h-5 text-cyan-400 flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="text-white text-sm font-medium truncate">{a.filename}</div>
                  <div className="text-xs text-gray-500 mt-0.5 line-clamp-2">{a.chart_description}</div>
                  <div className="text-xs text-gray-600 mt-0.5">{new Date(a.created_at).toLocaleDateString()}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="col-span-3">
          {selected ? (
            <div className="space-y-4">
              <div className="card">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-bold text-white">{selected.filename}</h2>
                  <a href={`/api/analyze/${selected.id}/export?format=csv`} download className="btn-secondary text-xs flex items-center gap-1">
                    <Download className="w-3 h-3" />Export CSV
                  </a>
                </div>
                <div className="text-sm text-gray-300">{selected.chart_description}</div>
              </div>
              <div className="card">
                <div className="text-sm font-medium text-gray-400 mb-2">Insights</div>
                <div className="text-sm text-gray-300">{selected.insights}</div>
              </div>
              {selected.json_data?.length > 0 && (
                <div className="card">
                  <div className="text-sm font-medium text-gray-400 mb-2">Data ({selected.json_data.length} rows)</div>
                  <pre className="text-xs text-gray-300 bg-gray-800 rounded p-3 overflow-auto max-h-48">{JSON.stringify(selected.json_data?.slice(0, 10), null, 2)}</pre>
                </div>
              )}
            </div>
          ) : (
            <div className="card flex items-center justify-center py-20 text-gray-500">Select an analysis</div>
          )}
        </div>
      </div>
    </div>
  )
}
