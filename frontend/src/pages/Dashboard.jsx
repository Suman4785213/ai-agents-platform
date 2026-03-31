import { useState, useEffect, useCallback } from 'react'
import { toast } from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import {
  Search, Bot, Zap, RefreshCw, Grid3X3, List, TrendingUp,
  Activity, Users, Star, X, GitCompare, ChevronLeft, ChevronRight,
  SlidersHorizontal, PlusCircle,
} from 'lucide-react'
import Navbar        from '../components/Navbar'
import AgentCard     from '../components/AgentCard'
import LoadingSpinner from '../components/LoadingSpinner'
import { getAgents, searchAgents } from '../api/api'

const SKELETON_COUNT = 8

function CardSkeleton() {
  return (
    <div className="card-agent pointer-events-none">
      <div className="flex items-start justify-between mb-4">
        <div className="skeleton w-12 h-12 rounded-2xl" />
        <div className="skeleton w-16 h-6 rounded-full" />
      </div>
      <div className="skeleton w-3/4 h-4 rounded mb-2" />
      <div className="skeleton w-full h-3 rounded mb-1" />
      <div className="skeleton w-2/3 h-3 rounded mb-4" />
      <div className="skeleton w-full h-px" />
    </div>
  )
}

function StatCard({ icon: Icon, label, value, color, trend }) {
  return (
    <div className="glass rounded-xl p-4 flex items-center gap-4">
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: `${color}18`, border: `1px solid ${color}30` }}
      >
        <Icon size={18} style={{ color }} />
      </div>
      <div className="min-w-0">
        <p className="text-white/40 text-xs font-medium truncate">{label}</p>
        <p className="text-white font-bold text-xl leading-tight">{value}</p>
      </div>
      {trend && (
        <div className="ml-auto flex items-center gap-1 text-emerald-400 text-xs font-medium">
          <TrendingUp size={12} />
          {trend}
        </div>
      )}
    </div>
  )
}

export default function Dashboard() {
  const navigate = useNavigate()
  const [role, setRole]               = useState(null)
  const [agents, setAgents]           = useState([])
  const [loading, setLoading]         = useState(true)
  const [searching, setSearching]     = useState(false)
  const [query, setQuery]             = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [viewMode, setViewMode]       = useState('grid')
  const [sortBy, setSortBy]           = useState('')          // '' | 'top_rated' | 'latest'
  const [page, setPage]               = useState(1)
  const [totalPages, setTotalPages]   = useState(1)
  const [total, setTotal]             = useState(0)
  const [compareList, setCompareList] = useState([])          // agent names queued for compare

  // Read role from localStorage on mount
  useEffect(() => {
    const storedRole = localStorage.getItem('role')
    console.log('User Role:', storedRole)
    setRole(storedRole)
  }, [])

  // Debounce
  useEffect(() => {
    const t = setTimeout(() => { setDebouncedQuery(query); setPage(1) }, 400)
    return () => clearTimeout(t)
  }, [query])

  const fetchAgents = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getAgents({ sort: sortBy, page, limit: 12 })
      const body = res.data
      if (body && body.agents) {
        setAgents(body.agents)
        setTotal(body.total)
        setTotalPages(body.pages)
      } else {
        // backwards compat if API returns array
        setAgents(Array.isArray(body) ? body : [])
      }
    } catch {
      toast.error('Failed to load agents')
      setAgents([])
    } finally {
      setLoading(false)
    }
  }, [sortBy, page])

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      fetchAgents()
      return
    }
    const doSearch = async () => {
      setSearching(true)
      try {
        const res = await searchAgents(debouncedQuery)
        setAgents(Array.isArray(res.data) ? res.data : [])
        setTotalPages(1)
      } catch {
        toast.error('Search failed')
      } finally {
        setSearching(false)
      }
    }
    doSearch()
  }, [debouncedQuery, fetchAgents])

  const clearSearch = () => { setQuery(''); setDebouncedQuery('') }

  // Compare logic
  const handleToggleCompare = (agent) => {
    setCompareList((prev) => {
      if (prev.includes(agent.name)) {
        return prev.filter((n) => n !== agent.name)
      }
      if (prev.length >= 3) {
        toast.error('You can compare up to 3 agents')
        return prev
      }
      toast.success(`${agent.name} added to compare`)
      return [...prev, agent.name]
    })
  }

  const goCompare = () => {
    if (compareList.length < 2) {
      toast.error('Select at least 2 agents to compare')
      return
    }
    navigate(`/compare?names=${compareList.map(encodeURIComponent).join(',')}`)
  }

  const stats = [
    { icon: Bot,      label: 'Total Agents',   value: loading ? '—' : total || agents.length, color: '#6366f1', trend: '+12%' },
    { icon: Activity, label: 'Active Now',      value: loading ? '—' : Math.max(1, Math.floor((total || agents.length) * 0.8)), color: '#10b981', trend: '+5%' },
    { icon: Users,    label: 'API Calls Today', value: '24.8K', color: '#f59e0b', trend: '+18%' },
    { icon: Star,     label: 'Avg. Rating',     value: '4.9',   color: '#ec4899', trend: '+0.2' },
  ]

  return (
    <div className="min-h-screen page-enter">
      <Navbar />

      {/* Floating Compare Bar */}
      {compareList.length > 0 && (
        <div
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-5 py-3 rounded-2xl shadow-2xl"
          style={{ background: 'rgba(15,22,41,0.96)', border: '1px solid rgba(99,102,241,0.35)', backdropFilter: 'blur(20px)' }}
        >
          <GitCompare size={16} className="text-indigo-400" />
          <span className="text-sm text-white/70 font-medium">
            {compareList.length} agent{compareList.length > 1 ? 's' : ''} selected
          </span>
          <div className="flex gap-1.5">
            {compareList.map((name) => (
              <span
                key={name}
                className="text-xs px-2 py-1 rounded-lg font-medium text-indigo-300"
                style={{ background: 'rgba(99,102,241,0.15)' }}
              >
                {name}
              </span>
            ))}
          </div>
          <button onClick={goCompare} className="btn-primary h-8 px-4 !text-xs !py-0">
            Compare →
          </button>
          <button
            onClick={() => setCompareList([])}
            className="p-1 rounded-lg text-white/30 hover:text-white/70 transition-colors"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium"
                  style={{ background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.25)', color: '#a5b4fc' }}>
                  <Zap size={10} />
                  Live Platform
                </div>
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mb-2">
                AI Agent{' '}
                <span className="gradient-text">Dashboard</span>
              </h1>
              <p className="text-white/40 text-base">
                Discover, compare and deploy intelligent AI agents at scale
              </p>
            </div>

            {/* Add Agent button – visible to developers */}
            {role === 'developer' && (
              <button
                onClick={() => navigate('/add-agent')}
                className="btn-primary h-11 px-5 gap-2 flex-shrink-0"
              >
                <span className="relative z-10 flex items-center gap-2">
                  <PlusCircle size={16} />
                  Add Agent
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
          {stats.map((s) => <StatCard key={s.label} {...s} />)}
        </div>

        {/* Search + controls bar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          {/* Search */}
          <div className="relative flex-1">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none" />
            <input
              id="agent-search"
              type="text"
              placeholder="Search by name, category or description…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="input-field pl-11 pr-10 h-11"
            />
            {searching && (
              <svg className="animate-spin w-4 h-4 absolute right-4 top-1/2 -translate-y-1/2 text-indigo-400" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            )}
            {query && !searching && (
              <button onClick={clearSearch} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70 transition-colors p-0.5">
                <X size={14} />
              </button>
            )}
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2">
            {/* Sort */}
            <div className="relative">
              <SlidersHorizontal size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => { setSortBy(e.target.value); setPage(1) }}
                className="input-field pl-8 pr-3 h-10 text-xs appearance-none cursor-pointer"
                style={{ width: '140px' }}
              >
                <option value="">Latest</option>
                <option value="top_rated">Top Rated</option>
              </select>
            </div>

            {/* View toggle */}
            <div className="glass flex rounded-xl p-1 gap-1">
              <button id="view-grid" onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-all duration-200 ${viewMode === 'grid' ? 'bg-indigo-500/20 text-indigo-400' : 'text-white/30 hover:text-white/60'}`}
                title="Grid view">
                <Grid3X3 size={15} />
              </button>
              <button id="view-list" onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-all duration-200 ${viewMode === 'list' ? 'bg-indigo-500/20 text-indigo-400' : 'text-white/30 hover:text-white/60'}`}
                title="List view">
                <List size={15} />
              </button>
            </div>

            {/* Refresh */}
            <button id="refresh-agents" onClick={fetchAgents}
              className="btn-secondary h-10 w-10 !p-0 !gap-0 flex items-center justify-center" title="Refresh">
              <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>

        {/* Results count */}
        {!loading && (
          <div className="flex items-center justify-between mb-5 animate-fade-in">
            <p className="text-white/30 text-sm">
              {query
                ? `${agents.length} result${agents.length !== 1 ? 's' : ''} for "${query}"`
                : `${total || agents.length} agent${(total || agents.length) !== 1 ? 's' : ''} available`}
            </p>
            {compareList.length > 0 && (
              <p className="text-indigo-400 text-xs font-medium">{compareList.length}/3 selected for compare</p>
            )}
          </div>
        )}

        {/* Content */}
        {loading ? (
          <div className={viewMode === 'grid'
            ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'
            : 'flex flex-col gap-3'}>
            {Array.from({ length: SKELETON_COUNT }).map((_, i) => <CardSkeleton key={i} />)}
          </div>
        ) : agents.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 animate-fade-in">
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center mb-4"
              style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.15)' }}>
              <Bot size={36} className="text-indigo-400/50" />
            </div>
            <h3 className="text-white/70 font-semibold text-lg mb-1">
              {query ? 'No agents found' : 'No agents yet'}
            </h3>
            <p className="text-white/30 text-sm text-center max-w-xs">
              {query
                ? `No agents match "${query}". Try a different search term.`
                : 'Agents will appear here once they are added to the platform.'}
            </p>
            {query && (
              <button onClick={clearSearch} className="btn-primary mt-5 text-sm h-9 px-4">
                Clear search
              </button>
            )}
          </div>
        ) : (
          <div className={viewMode === 'grid'
            ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'
            : 'flex flex-col gap-3'}>
            {agents.map((agent, index) => (
              <AgentCard
                key={agent._id || agent.name || index}
                agent={agent}
                index={index}
                onCompare={handleToggleCompare}
                compareList={compareList}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {!debouncedQuery && totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-10">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="btn-secondary h-9 w-9 !p-0 !gap-0 flex items-center justify-center disabled:opacity-30"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="text-white/40 text-sm">Page {page} of {totalPages}</span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="btn-secondary h-9 w-9 !p-0 !gap-0 flex items-center justify-center disabled:opacity-30"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </main>
    </div>
  )
}
