import { useNavigate, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { LogOut, Cpu, LayoutDashboard, GitCompare, PlusCircle, Code2 } from 'lucide-react'

export default function Navbar() {
  const navigate  = useNavigate()
  const location  = useLocation()
  const [username, setUsername] = useState('User')
  const [role, setRole]         = useState('user')

  useEffect(() => {
    const storedUsername = localStorage.getItem('username')
    const storedRole    = localStorage.getItem('role')
    console.log('Navbar Role:', storedRole)
    if (storedUsername) setUsername(storedUsername)
    if (storedRole)    setRole(storedRole)
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('username')
    localStorage.removeItem('role')
    navigate('/login')
  }

  const navLinks = [
    { path: '/dashboard',  label: 'Dashboard',  icon: LayoutDashboard },
    { path: '/compare',    label: 'Compare',     icon: GitCompare },
    ...(role === 'developer'
      ? [{ path: '/add-agent', label: 'Add Agent', icon: PlusCircle }]
      : []),
  ]

  return (
    <header className="sticky top-0 z-50">
      <div className="glass border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/dashboard')}>
              <div className="relative">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
                  <Cpu size={16} className="text-white" />
                </div>
                <div className="absolute -inset-0.5 rounded-lg blur opacity-40"
                  style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', zIndex: -1 }} />
              </div>
              <span className="text-lg font-bold tracking-tight">
                <span className="gradient-text-blue">Nexus</span>
                <span className="text-white">AI</span>
              </span>
            </div>

            {/* Nav links */}
            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map(({ path, label, icon: Icon }) => (
                <button
                  key={path}
                  onClick={() => navigate(path)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    location.pathname === path
                      ? 'bg-white/[0.08] text-white'
                      : 'text-white/50 hover:text-white hover:bg-white/[0.04]'
                  }`}
                >
                  <Icon size={15} />
                  {label}
                </button>
              ))}
            </nav>

            {/* Right side */}
            <div className="flex items-center gap-3">
              {/* Role badge */}
              {role === 'developer' && (
                <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
                  style={{ background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.25)', color: '#34d399' }}>
                  <Code2 size={10} />
                  Dev
                </div>
              )}

              {/* Avatar */}
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white"
                  style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
                  {username.charAt(0).toUpperCase()}
                </div>
                <span className="hidden sm:block text-sm font-medium text-white/70">{username}</span>
              </div>

              {/* Divider */}
              <div className="w-px h-6 bg-white/10" />

              {/* Logout */}
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-white/50 hover:text-red-400 hover:bg-red-500/[0.08] transition-all duration-200"
                title="Sign out"
              >
                <LogOut size={15} />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
