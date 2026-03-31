import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import {
  GitCompare, Search, X, Plus, Star, Tag, DollarSign,
  Zap, Loader2, Check, Minus,
} from 'lucide-react'
import Navbar from '../components/Navbar'
import { compareAgents, searchAgents } from '../api/api'

const MAX = 3

function AgentPickerRow({ onAdd, selectedNames }) {
  const [q, setQ] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!q.trim()) { setResults([]); return }
    const t = setTimeout(async () => {
      setLoading(true)
      try {
        const res = await searchAgents(q)
        setResults(Array.isArray(res.data) ? res.data.slice(0, 8) : [])
        setOpen(true)
      } catch { /* ignore */ }
      finally { setLoading(false) }
    }, 350)
    return () => clearTimeout(t)
  }, [q])

  const handleSelect = (agent) => {
    onAdd(agent)
    setQ('')
    setResults([])
    setOpen(false)
  }

  return (
    <div className="relative">
      <div className="relative">
        <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none" />
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => results.length && setOpen(true)}
          placeholder="Search an agent to add…"
          className="input-field pl-9 h-10 text-sm"
        />
        {loading && (
          <Loader2 size={14} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-indigo-400 animate-spin" />
        )}
      </div>
      {open && results.length > 0 && (
        <div className="absolute top-full mt-1 left-0 right-0 z-40 rounded-xl overflow-hidden shadow-2xl"
          style={{ background: 'rgba(10,15,30,0.98)', border: '1px solid rgba(255,255,255,0.08)' }}>
          {results.map((a) => {
            const alreadyIn = selectedNames.includes(a.name)
            return (
              <button
                key={a.name}
                onClick={() => !alreadyIn && handleSelect(a)}
                disabled={alreadyIn}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm text-left transition-colors duration-150 ${
                  alreadyIn
                    ? 'opacity-40 cursor-not-allowed'
                    : 'hover:bg-white/[0.05] cursor-pointer'
                }`}
              >
                <div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                  style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}>
                  {a.name.charAt(0).toUpperCase()}
                </div>
                <span className="flex-1 text-white/80 truncate">{a.name}</span>
                {alreadyIn
                  ? <Check size={12} className="text-emerald-400" />
                  : <Plus size={12} className="text-white/30" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

const ROWS = [
  { key: 'category', label: 'Category',    icon: Tag },
  { key: 'pricing',  label: 'Pricing',     icon: DollarSign },
  { key: 'rating',   label: 'Rating',      icon: Star },
  { key: 'features', label: 'Features',    icon: Zap },
]

const COLORS = ['#6366f1', '#8b5cf6', '#3b82f6']

function renderCell(agent, key) {
  if (key === 'rating') {
    const r = Number(agent.rating || 0)
    return (
      <div className="flex items-center gap-1.5">
        <Star size={13} fill="currentColor" className="text-amber-400" />
        <span className="font-medium text-white">{r.toFixed(1)}</span>
        <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden ml-1">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-400 to-amber-500"
            style={{ width: `${(r / 5) * 100}%` }}
          />
        </div>
      </div>
    )
  }
  if (key === 'features') {
    const feats = Array.isArray(agent.features) ? agent.features : []
    if (!feats.length) return <span className="text-white/30 text-xs">—</span>
    return (
      <div className="flex flex-wrap gap-1">
        {feats.slice(0, 5).map((f, i) => (
          <span key={i} className="text-xs px-2 py-0.5 rounded-md text-indigo-300"
            style={{ background: 'rgba(99,102,241,0.12)' }}>
            {f}
          </span>
        ))}
        {feats.length > 5 && (
          <span className="text-xs text-white/30">+{feats.length - 5} more</span>
        )}
      </div>
    )
  }
  const v = agent[key]
  return <span className="text-white/80 text-sm">{v || '—'}</span>
}

export default function ComparePage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [selected, setSelected] = useState([])       // agent objects
  const [loading, setLoading] = useState(false)

  const initialNames = searchParams.get('names')
    ? searchParams.get('names').split(',').map(decodeURIComponent).filter(Boolean)
    : []

  useEffect(() => {
    if (!initialNames.length) return
    const load = async () => {
      setLoading(true)
      try {
        const res = await compareAgents(initialNames)
        setSelected(res.data.agents || [])
        if (res.data.not_found?.length) {
          toast(`Agents not found: ${res.data.not_found.join(', ')}`, { icon: '⚠️' })
        }
      } catch {
        toast.error('Failed to load agents for comparison')
      } finally {
        setLoading(false)
      }
    }
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const addAgent = (agent) => {
    if (selected.find((a) => a.name === agent.name)) return
    if (selected.length >= MAX) {
      toast.error(`Maximum ${MAX} agents`)
      return
    }
    setSelected((prev) => [...prev, agent])
  }

  const removeAgent = (name) => setSelected((prev) => prev.filter((a) => a.name !== name))

  const selectedNames = selected.map((a) => a.name)

  return (
    <div className="min-h-screen page-enter">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-3">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium"
              style={{ background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.25)', color: '#a5b4fc' }}>
              <GitCompare size={10} />
              Side-by-Side Compare
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight mb-1">
            Compare <span className="gradient-text">AI Agents</span>
          </h1>
          <p className="text-white/40 text-sm">Select up to {MAX} agents to compare side by side</p>
        </div>

        {/* Agent picker */}
        {selected.length < MAX && (
          <div className="mb-6 max-w-md">
            <AgentPickerRow onAdd={addAgent} selectedNames={selectedNames} />
          </div>
        )}

        {/* Selected tags */}
        {selected.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {selected.map((a, i) => (
              <div key={a.name} className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm font-medium"
                style={{ background: `${COLORS[i]}18`, border: `1px solid ${COLORS[i]}30`, color: COLORS[i] }}>
                {a.name}
                <button onClick={() => removeAgent(a.name)} className="opacity-60 hover:opacity-100 transition-opacity">
                  <X size={12} />
                </button>
              </div>
            ))}
            {selected.length < 2 && (
              <span className="text-white/30 text-xs self-center">Add at least 2 agents</span>
            )}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 size={32} className="text-indigo-400 animate-spin" />
          </div>
        ) : selected.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 animate-fade-in">
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center mb-4"
              style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.15)' }}>
              <GitCompare size={32} className="text-indigo-400/50" />
            </div>
            <h3 className="text-white/60 font-semibold text-lg mb-1">No agents selected</h3>
            <p className="text-white/30 text-sm text-center max-w-xs">
              Search and add agents above to start comparing, or{' '}
              <button onClick={() => navigate('/dashboard')} className="text-indigo-400 hover:underline">
                browse the dashboard
              </button>.
            </p>
          </div>
        ) : (
          /* Comparison table */
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="text-left p-4 text-white/30 text-xs uppercase tracking-wider font-semibold w-32">
                    Feature
                  </th>
                  {selected.map((agent, i) => (
                    <th key={agent.name} className="p-4">
                      <div className="flex flex-col items-center gap-2">
                        <div
                          className="w-12 h-12 rounded-2xl flex items-center justify-center text-lg font-bold text-white shadow-lg"
                          style={{ background: `linear-gradient(135deg, ${COLORS[i]}, ${COLORS[i]}aa)` }}
                        >
                          {agent.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-white font-semibold text-sm">{agent.name}</p>
                          <p className="text-white/30 text-xs truncate max-w-[120px]">{agent.category}</p>
                        </div>
                        <button
                          onClick={() => removeAgent(agent.name)}
                          className="text-white/20 hover:text-red-400 transition-colors"
                        >
                          <X size={13} />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ROWS.map((row) => (
                  <tr
                    key={row.key}
                    className="border-t border-white/[0.05] hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-2 text-white/40 text-xs font-medium">
                        <row.icon size={12} />
                        {row.label}
                      </div>
                    </td>
                    {selected.map((agent) => (
                      <td key={agent.name} className="p-4 text-center">
                        {renderCell(agent, row.key)}
                      </td>
                    ))}
                    {/* Pad empty columns */}
                    {Array.from({ length: MAX - selected.length }).map((_, i) => (
                      <td key={`empty-${i}`} className="p-4">
                        <div className="flex items-center justify-center">
                          <Minus size={14} className="text-white/10" />
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
                {/* Description row */}
                <tr className="border-t border-white/[0.05] hover:bg-white/[0.02] transition-colors">
                  <td className="p-4 text-white/40 text-xs font-medium">Description</td>
                  {selected.map((agent) => (
                    <td key={agent.name} className="p-4 text-center">
                      <p className="text-white/50 text-sm leading-relaxed">{agent.description || '—'}</p>
                    </td>
                  ))}
                  {Array.from({ length: MAX - selected.length }).map((_, i) => (
                    <td key={`empty-${i}`} className="p-4" />
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  )
}
