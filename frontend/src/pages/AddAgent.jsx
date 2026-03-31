import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import {
  PlusCircle, ArrowLeft, Bot, Tag, DollarSign, Link2,
  Zap, AlignLeft, Loader2, Lock,
} from 'lucide-react'
import Navbar from '../components/Navbar'
import { addAgent } from '../api/api'

const CATEGORIES = [
  "AI Assistant",
  "Chatbot",
  "Code Assistant",
  "Image Generator",
  "Video Generator",
  "Voice AI",
  "Writing Assistant",
  "Research AI",
  "Automation AI",
  "Customer Support AI",
  "Data Analysis AI",
  "Education AI",
  "Marketing AI",
  "Finance AI",
  "Healthcare AI"
];

const PRICING_OPTIONS = ['Free', 'Freemium', 'Paid']

function Field({ label, icon: Icon, error, children }) {
  return (
    <div>
      <label className="flex items-center gap-1.5 text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">
        {Icon && <Icon size={11} />}
        {label}
      </label>
      {children}
      {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
    </div>
  )
}

export default function AddAgent() {
  const navigate = useNavigate()
  const [role, setRole] = useState(null)

  useEffect(() => {
    const storedRole = localStorage.getItem('role')
    setRole(storedRole)
  }, [])

  const [form, setForm] = useState({
    name: '',
    description: '',
    category: '',
    api_url: '',
    pricing: 'Free',
    features: '',
  })

  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  // Wait for role
  if (role === null) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="flex items-center justify-center py-32">
          <Loader2 className="animate-spin text-indigo-400" />
        </div>
      </div>
    )
  }

  // Block non-developers
  if (role !== 'developer') {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="flex flex-col items-center justify-center py-32 gap-4 text-white">
          <Lock size={40} />
          <h2>Developer Access Required</h2>
        </div>
      </div>
    )
  }

  const handleChange = (field) => (e) => {
    setForm({ ...form, [field]: e.target.value })
    setErrors({ ...errors, [field]: '' })
  }

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Name is required'
    if (!form.description.trim()) e.description = 'Description is required'
    if (!form.category) e.category = 'Category required'
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const e2 = validate()

    if (Object.keys(e2).length) {
      setErrors(e2)
      return
    }

    setSubmitting(true)

    try {
      await addAgent({
        ...form,
        features: form.features.split(',').map(f => f.trim())
      })

      toast.success('Agent added successfully!')
      navigate('/dashboard')
    } catch (err) {
      toast.error('Error adding agent')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="max-w-2xl mx-auto px-4 py-8 relative z-50">

        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-white/60 mb-6"
        >
          <ArrowLeft size={16} />
          Back
        </button>

        <h1 className="text-2xl text-white mb-6">Add New Agent</h1>

        {/* ✅ FIXED FORM */}
        <form
          onSubmit={handleSubmit}
          className="relative z-50 flex flex-col gap-6 bg-gray-900 p-6 rounded-xl"
          style={{ pointerEvents: 'auto' }}
        >

          <Field label="Agent Name" icon={Bot} error={errors.name}>
            <input
              value={form.name}
              onChange={handleChange('name')}
              placeholder="ChatGPT, Claude..."
              className="relative z-50 w-full p-3 bg-gray-800 rounded outline-none"
            />
          </Field>

          <Field label="Description" icon={AlignLeft} error={errors.description}>
            <textarea
              value={form.description}
              onChange={handleChange('description')}
              className="relative z-50 w-full p-3 bg-gray-800 rounded outline-none"
            />
          </Field>

          <Field label="Category" icon={Tag} error={errors.category}>
            <select
              value={form.category}
              onChange={handleChange('category')}
              className="relative z-50 w-full p-3 bg-gray-800 rounded"
            >
              <option value="">Select category</option>
              {CATEGORIES.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </Field>

          <Field label="API URL" icon={Link2}>
            <input
              value={form.api_url}
              onChange={handleChange('api_url')}
              className="relative z-50 w-full p-3 bg-gray-800 rounded"
            />
          </Field>

          <Field label="Features" icon={Zap}>
            <input
              value={form.features}
              onChange={handleChange('features')}
              placeholder="comma separated"
              className="relative z-50 w-full p-3 bg-gray-800 rounded"
            />
          </Field>

          <button
            type="submit"
            disabled={submitting}
            className="bg-purple-600 py-3 rounded text-white"
          >
            {submitting ? 'Publishing...' : 'Publish Agent'}
          </button>

        </form>
      </main>
    </div>
  )
}