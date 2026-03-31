import { useParams, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { toast } from 'react-hot-toast'
import {
  ArrowLeft, Star, Tag, DollarSign, ExternalLink, Copy,
  Check, MessageSquare, Send, Loader2, GitCompare,
} from 'lucide-react'
import Navbar from '../components/Navbar'
import { getAgentDetail, addReview } from '../api/api'

const PRICING_STYLES = {
  Free: { bg: 'rgba(16,185,129,0.12)', text: '#34d399', border: 'rgba(16,185,129,0.25)' },
  Freemium: { bg: 'rgba(245,158,11,0.12)', text: '#fbbf24', border: 'rgba(245,158,11,0.25)' },
  Paid: { bg: 'rgba(99,102,241,0.12)', text: '#a5b4fc', border: 'rgba(99,102,241,0.25)' },
}

function StarRating({ value, onChange, readonly = false }) {
  const [hover, setHover] = useState(0)
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          disabled={readonly}
          onClick={() => onChange && onChange(i)}
          onMouseEnter={() => !readonly && setHover(i)}
          onMouseLeave={() => !readonly && setHover(0)}
          className={`transition-colors duration-150 ${readonly ? 'cursor-default' : 'cursor-pointer'}`}
        >
          <Star
            size={readonly ? 14 : 20}
            className={`transition-colors duration-150 ${i <= (hover || value) ? 'text-amber-400' : 'text-white/20'
              }`}
            fill={i <= (hover || value) ? 'currentColor' : 'none'}
          />
        </button>
      ))}
    </div>
  )
}

export default function AgentDetail() {
  const { name } = useParams()
  const navigate = useNavigate()
  const [agent, setAgent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)
  const [reviewRating, setReviewRating] = useState(0)
  const [reviewText, setReviewText] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const fetch = async () => {
      setLoading(true)
      try {
        const res = await getAgentDetail(name)
        setAgent(res.data)
      } catch (err) {
        if (err.response?.status === 404) {
          toast.error('Agent not found')
          navigate('/dashboard')
        } else {
          toast.error('Failed to load agent')
        }
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [name, navigate])

  const handleCopy = () => {
    if (!agent?.api_url) return
    navigator.clipboard.writeText(agent.api_url)
    setCopied(true)
    toast.success('API URL copied!')
    setTimeout(() => setCopied(false), 2000)
  }

  const handleReviewSubmit = async (e) => {
    e.preventDefault()
    if (!reviewRating) { toast.error('Please select a rating'); return }
    setSubmitting(true)
    try {
      await addReview(agent.name, { rating: reviewRating, comment: reviewText })
      toast.success('Review submitted!')
      setReviewRating(0)
      setReviewText('')
      // Refresh agent
      const res = await getAgentDetail(name)
      setAgent(res.data)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to submit review')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen page-enter">
        <Navbar />
        <div className="flex flex-col items-center justify-center py-32 gap-4">
          <Loader2 size={36} className="text-indigo-400 animate-spin" />
          <p className="text-white/40 text-sm">Loading agent details…</p>
        </div>
      </div>
    )
  }

  if (!agent) return null

  const pricingStyle = PRICING_STYLES[agent.pricing] || PRICING_STYLES.Free
  const features = Array.isArray(agent.features) ? agent.features : []
  const reviews = Array.isArray(agent.reviews) ? agent.reviews : []

  const COLORS = [
    '#6366f1', '#8b5cf6', '#3b82f6', '#06b6d4', '#10b981', '#f59e0b',
  ]
  const accentColor = COLORS[agent.name.charCodeAt(0) % COLORS.length]

  return (
    <div className="min-h-screen page-enter">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-white/40 hover:text-white/80 text-sm mb-6 transition-colors duration-200"
        >
          <ArrowLeft size={15} />
          Back
        </button>

        {/* Hero card */}
        <div className="card-agent mb-6" style={{ cursor: 'default' }}>
          <div className="flex flex-col sm:flex-row gap-5">
            {/* Avatar */}
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold text-white shadow-lg flex-shrink-0"
              style={{ background: `linear-gradient(135deg, ${accentColor}, ${accentColor}99)` }}
            >
              {agent.name.charAt(0).toUpperCase()}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-start gap-3 mb-2">
                <h1 className="text-2xl font-bold text-white tracking-tight">{agent.name}</h1>
                <span className="text-xs font-medium px-2.5 py-1 rounded-full"
                  style={{ background: pricingStyle.bg, color: pricingStyle.text, border: `1px solid ${pricingStyle.border}` }}>
                  {agent.pricing}
                </span>
              </div>
              <p className="text-white/50 text-sm leading-relaxed mb-4">{agent.description}</p>

              {/* Meta chips */}
              <div className="flex flex-wrap gap-2">
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium"
                  style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.6)' }}>
                  <Tag size={11} />
                  {agent.category}
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium"
                  style={{ background: 'rgba(245,158,11,0.1)', color: '#fbbf24' }}>
                  <Star size={11} fill="currentColor" />
                  {Number(agent.rating || 0).toFixed(1)} / 5
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium"
                  style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.6)' }}>
                  <DollarSign size={11} />
                  {agent.pricing}
                </div>
                {agent.developer && agent.developer !== 'Unknown' && (
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium"
                    style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.6)' }}>
                    by {agent.developer}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          {/* Left column */}
          <div className="md:col-span-2 flex flex-col gap-6">

            {/* Features */}
            {features.length > 0 && (
              <div className="card-agent" style={{ cursor: 'default' }}>
                <h2 className="text-white font-semibold text-sm mb-3 uppercase tracking-wider opacity-60">Features</h2>
                <div className="flex flex-wrap gap-2">
                  {features.map((f, i) => (
                    <span key={i} className="text-xs px-3 py-1.5 rounded-lg font-medium text-indigo-300"
                      style={{ background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.2)' }}>
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Reviews */}
            <div className="card-agent" style={{ cursor: 'default' }}>
              <h2 className="text-white font-semibold text-sm mb-4 uppercase tracking-wider opacity-60 flex items-center gap-2">
                <MessageSquare size={13} />
                Reviews ({reviews.length})
              </h2>

              {/* Submit review */}
              <form onSubmit={handleReviewSubmit} className="mb-5 pb-5 border-b border-white/[0.06]">
                <p className="text-white/50 text-xs mb-2">Leave a review</p>
                <StarRating value={reviewRating} onChange={setReviewRating} />
                <textarea
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Share your experience…"
                  className="input-field mt-3 resize-none text-sm"
                  rows={3}
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary mt-3 h-9 px-4 !text-xs gap-2"
                >
                  {submitting ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
                  Submit Review
                </button>
              </form>

              {reviews.length === 0 ? (
                <p className="text-white/30 text-sm">No reviews yet. Be the first!</p>
              ) : (
                <div className="flex flex-col gap-4">
                  {reviews.map((r, i) => (
                    <div key={i} className="flex gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                        style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
                        {(r.username || 'A').charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-white/80 text-sm font-medium">{r.username || 'Anonymous'}</span>
                          <StarRating value={r.rating} readonly />
                        </div>
                        {r.comment && <p className="text-white/40 text-sm">{r.comment}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right sidebar */}
          <div className="flex flex-col gap-4">
            {/* API URL */}
            {agent.api_url && (
              <div className="card-agent" style={{ cursor: 'default' }}>
                <h2 className="text-white/50 text-xs font-semibold uppercase tracking-wider mb-3">API Endpoint</h2>
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <code className="text-xs text-indigo-300 flex-1 truncate">{agent.api_url}</code>
                  <button onClick={handleCopy} className="text-white/40 hover:text-white transition-colors">
                    {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                  </button>
                </div>
                <div className="relative z-50 pointer-events-auto">
                  <input
                    value={agent.api_url}
                    className="w-full p-2 bg-gray-800 rounded"
                  />
                </div>
                <button
                  onClick={() => {
                    const url = agent.api_url?.startsWith("http")
                      ? agent.api_url
                      : `https://${agent.api_url}`;

                    console.log("Opening:", url);

                    window.open(url, "_blank", "noopener,noreferrer");
                  }}
                  className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 mt-2 relative z-50"
                >
                  <ExternalLink size={11} />
                  Open in new tab
                </button>
              </div>
            )}

            {/* Quick stats */}
            <div className="card-agent" style={{ cursor: 'default' }}>
              <h2 className="text-white/50 text-xs font-semibold uppercase tracking-wider mb-3">Quick Stats</h2>
              <div className="flex flex-col gap-3">
                <div className="flex justify-between text-sm">
                  <span className="text-white/40">Rating</span>
                  <span className="text-amber-400 font-medium flex items-center gap-1">
                    <Star size={12} fill="currentColor" />
                    {Number(agent.rating || 0).toFixed(1)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-white/40">Reviews</span>
                  <span className="text-white/70 font-medium">{reviews.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-white/40">Pricing</span>
                  <span className="font-medium" style={{ color: pricingStyle.text }}>{agent.pricing}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-white/40">Features</span>
                  <span className="text-white/70 font-medium">{features.length}</span>
                </div>
              </div>
            </div>

            {/* Compare CTA */}
            <button
              onClick={() => navigate(`/compare?names=${encodeURIComponent(agent.name)}`)}
              className="btn-secondary w-full flex items-center justify-center gap-2 text-sm"
            >
              <GitCompare size={14} />
              Compare this agent
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}