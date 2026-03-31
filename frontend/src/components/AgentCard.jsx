import { useNavigate } from 'react-router-dom'
import { GitCompare, Star, Tag } from 'lucide-react'

const COLORS = [
  { from: '#6366f1', to: '#8b5cf6', glow: 'rgba(99,102,241,0.3)' },
  { from: '#8b5cf6', to: '#ec4899', glow: 'rgba(139,92,246,0.3)' },
  { from: '#3b82f6', to: '#6366f1', glow: 'rgba(59,130,246,0.3)' },
  { from: '#06b6d4', to: '#3b82f6', glow: 'rgba(6,182,212,0.3)' },
  { from: '#10b981', to: '#06b6d4', glow: 'rgba(16,185,129,0.3)' },
  { from: '#f59e0b', to: '#ef4444', glow: 'rgba(245,158,11,0.3)' },
]

const PRICING_COLORS = {
  Free:     { bg: 'rgba(16,185,129,0.12)', text: '#34d399', border: 'rgba(16,185,129,0.2)' },
  Freemium: { bg: 'rgba(245,158,11,0.12)', text: '#fbbf24', border: 'rgba(245,158,11,0.2)' },
  Paid:     { bg: 'rgba(99,102,241,0.12)', text: '#a5b4fc', border: 'rgba(99,102,241,0.2)' },
}

export default function AgentCard({ agent, index, onCompare, compareList = [] }) {
  const navigate = useNavigate()
  const color    = COLORS[index % COLORS.length]
  const pricingStyle = PRICING_COLORS[agent.pricing] || PRICING_COLORS.Free
  const isQueued = compareList.includes(agent.name)

  const handleClick = () => navigate(`/agent/${agent.name}`)

  const handleCompare = (e) => {
    e.stopPropagation()
    if (onCompare) onCompare(agent)
  }

  return (
    <div
      onClick={handleClick}
      className="card-agent group animate-fade-in cursor-pointer"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      {/* Top shine */}
      <div
        className="absolute top-0 left-8 right-8 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{ background: `linear-gradient(90deg, transparent, ${color.from}, ${color.to}, transparent)` }}
      />

      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div
          className="w-12 h-12 rounded-2xl flex items-center justify-center text-lg font-bold text-white shadow-lg"
          style={{ background: `linear-gradient(135deg, ${color.from}, ${color.to})` }}
        >
          {(agent.name || 'A').charAt(0).toUpperCase()}
        </div>

        {/* Pricing badge */}
        <span
          className="text-xs font-medium px-2.5 py-1 rounded-full"
          style={{ background: pricingStyle.bg, color: pricingStyle.text, border: `1px solid ${pricingStyle.border}` }}
        >
          {agent.pricing || 'Free'}
        </span>
      </div>

      {/* Name */}
      <h3 className="font-semibold text-white text-base mb-1.5 truncate">{agent.name}</h3>

      {/* Description */}
      <p className="text-white/40 text-sm mb-3 line-clamp-2">{agent.description || '—'}</p>

      {/* Meta row */}
      <div className="flex items-center gap-3 mb-4">
        {/* Category */}
        <div className="flex items-center gap-1 text-xs text-white/50">
          <Tag size={11} />
          <span className="truncate max-w-[80px]">{agent.category || 'General'}</span>
        </div>
        {/* Rating */}
        {agent.rating > 0 && (
          <div className="flex items-center gap-1 text-xs text-amber-400">
            <Star size={11} fill="currentColor" />
            {Number(agent.rating).toFixed(1)}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-auto pt-3 border-t border-white/[0.05] flex items-center gap-2">
        <button
          onClick={(e) => { e.stopPropagation(); navigate(`/agent/${agent.name}`) }}
          className="flex-1 text-xs px-3 py-2 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-white/70 hover:text-white transition-all duration-200 font-medium"
        >
          View Details →
        </button>
        <button
          onClick={handleCompare}
          title={isQueued ? 'Remove from compare' : 'Add to compare'}
          className={`p-2 rounded-lg text-xs transition-all duration-200 font-medium ${
            isQueued
              ? 'bg-indigo-500/30 text-indigo-300 border border-indigo-500/30'
              : 'bg-white/[0.05] hover:bg-indigo-500/20 text-white/40 hover:text-indigo-300 border border-transparent hover:border-indigo-500/20'
          }`}
        >
          <GitCompare size={13} />
        </button>
      </div>
    </div>
  )
}