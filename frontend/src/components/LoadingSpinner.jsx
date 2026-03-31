export default function LoadingSpinner({ size = 'md', text = 'Loading agents...' }) {
  const sizes = {
    sm: 'w-6 h-6 border-2',
    md: 'w-10 h-10 border-2',
    lg: 'w-16 h-16 border-3',
  }

  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16">
      <div className="relative">
        {/* Outer ring */}
        <div
          className={`${sizes[size]} rounded-full animate-spin`}
          style={{
            borderColor: 'rgba(99, 102, 241, 0.15)',
            borderTopColor: '#6366f1',
          }}
        />
        {/* Inner ring */}
        <div
          className="absolute inset-1.5 rounded-full animate-spin"
          style={{
            border: '2px solid transparent',
            borderTopColor: '#8b5cf6',
            animationDirection: 'reverse',
            animationDuration: '0.8s',
          }}
        />
        {/* Center dot */}
        <div
          className="absolute inset-0 flex items-center justify-center"
        >
          <div className="w-2 h-2 rounded-full animate-pulse-slow"
            style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }} />
        </div>
      </div>
      {text && (
        <p className="text-white/40 text-sm font-medium animate-pulse">{text}</p>
      )}
    </div>
  )
}
