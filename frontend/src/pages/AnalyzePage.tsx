import { useState, useRef } from 'react'
import axios from 'axios'
import { Upload, BarChart2, Loader, TrendingUp, AlertTriangle, Lightbulb } from 'lucide-react'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function AnalyzePage() {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = (f: File) => {
    setFile(f)
    const reader = new FileReader()
    reader.onload = e => setPreview(e.target?.result as string)
    reader.readAsDataURL(f)
  }

  const analyze = async () => {
    if (!file) return
    setLoading(true); setResult(null)
    const fd = new FormData()
    fd.append('image', file)
    try {
      const res = await axios.post('/api/analyze/chart', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      setResult(res.data)
    } catch (e: any) { alert(e.response?.data?.error ?? e.message) }
    setLoading(false)
  }

  const chartData = result?.jsonData?.slice(0, 20) ?? []
  const dataKeys = chartData.length > 0 ? Object.keys(chartData[0]).filter(k => typeof chartData[0][k] === 'number') : []
  const xKey = chartData.length > 0 ? Object.keys(chartData[0])[0] : 'x'

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-1">Analyze Chart</h1>
        <p className="text-gray-400">Google DePlot + LLaMA Vision + Nemotron-Super — extract data and insights from any chart</p>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-4">
          <div
            className="card border-2 border-dashed border-gray-700 hover:border-cyan-500 cursor-pointer min-h-56 flex items-center justify-center transition-colors"
            onClick={() => inputRef.current?.click()}
            onDrop={e => { e.preventDefault(); e.dataTransfer.files[0] && handleFile(e.dataTransfer.files[0]) }}
            onDragOver={e => e.preventDefault()}
          >
            {preview ? <img src={preview} alt="chart" className="max-h-56 object-contain rounded-lg" /> : (
              <div className="text-center">
                <BarChart2 className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                <div className="text-gray-400">Drop chart image here</div>
                <div className="text-xs text-gray-600 mt-1">Bar charts, line graphs, pie charts, scatter plots</div>
              </div>
            )}
          </div>
          <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} />
          <button className="btn-primary w-full py-3 flex items-center justify-center gap-2" onClick={analyze} disabled={loading || !file}>
            {loading ? <Loader className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
            {loading ? 'Extracting data...' : 'Analyze Chart'}
          </button>
        </div>

        <div className="space-y-4">
          {result && (
            <>
              <div className="card">
                <div className="flex items-center gap-2 mb-2">
                  <BarChart2 className="w-4 h-4 text-cyan-400" />
                  <span className="text-sm font-semibold text-white">Chart Description</span>
                </div>
                <p className="text-sm text-gray-300">{result.chartDescription}</p>
              </div>
              <div className="card">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-4 h-4 text-green-400" />
                  <span className="text-sm font-semibold text-white">Key Insights</span>
                </div>
                <p className="text-sm text-gray-300">{result.insights}</p>
              </div>
              {result.trends?.length > 0 && (
                <div className="card">
                  <div className="flex items-center gap-2 mb-2"><TrendingUp className="w-4 h-4 text-blue-400" /><span className="text-sm font-semibold text-white">Trends</span></div>
                  <ul className="space-y-1">{result.trends.map((t: string, i: number) => <li key={i} className="text-sm text-gray-300 flex gap-2"><span className="text-blue-400">→</span>{t}</li>)}</ul>
                </div>
              )}
              {result.recommendations?.length > 0 && (
                <div className="card">
                  <div className="flex items-center gap-2 mb-2"><Lightbulb className="w-4 h-4 text-yellow-400" /><span className="text-sm font-semibold text-white">Recommendations</span></div>
                  <ul className="space-y-1">{result.recommendations.map((r: string, i: number) => <li key={i} className="text-sm text-gray-300 flex gap-2"><span className="text-yellow-400">•</span>{r}</li>)}</ul>
                </div>
              )}
            </>
          )}
          {loading && <div className="card flex flex-col items-center justify-center py-16"><Loader className="w-10 h-10 text-cyan-400 animate-spin mb-4" /><div className="text-gray-400">DePlot + Vision extracting data...</div></div>}
          {!loading && !result && <div className="card flex items-center justify-center py-20 text-gray-500">Upload a chart image to begin</div>}
        </div>
      </div>

      {result?.jsonData?.length > 0 && (
        <div className="card">
          <h3 className="font-semibold text-white mb-4">Extracted Data — Interactive Chart</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey={xKey} tick={{ fill: '#9CA3AF', fontSize: 11 }} />
              <YAxis tick={{ fill: '#9CA3AF', fontSize: 11 }} />
              <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151' }} />
              {dataKeys.slice(0, 3).map((k, i) => (
                <Bar key={k} dataKey={k} fill={['#06B6D4', '#22D3EE', '#67E8F9'][i]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
          <details className="mt-4">
            <summary className="text-sm text-blue-400 cursor-pointer hover:text-blue-300">Raw Extracted Data (JSON)</summary>
            <pre className="mt-2 text-xs text-gray-400 overflow-auto max-h-48 bg-gray-800 rounded-lg p-3">{JSON.stringify(result.jsonData, null, 2)}</pre>
          </details>
        </div>
      )}
    </div>
  )
}
