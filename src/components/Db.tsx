import { motion } from 'framer-motion'

export type Mood = 'happy' | 'worried' | 'down' | 'bug' | 'cut' | 'sleep'

const PALETTE = {
  leader: { body: '#4fb6f5', top: '#a9dcfb' },
  follower: { body: '#34c995', top: '#9ce9cb' },
  gray: { body: '#b9bfd3', top: '#dfe2ec' },
}

interface Props {
  kind: 'leader' | 'follower'
  mood?: Mood
  size?: number
  className?: string
  pulse?: boolean
  fluid?: boolean
}

/** Cartoon database character (cylinder with bands + face). */
export function Db({ kind, mood = 'happy', size = 96, className = '', pulse = false, fluid = false }: Props) {
  const c = mood === 'down' ? PALETTE.gray : PALETTE[kind]
  const ink = '#1f2a44'
  const ey = 66, my = 80
  return (
    <motion.svg
      viewBox="0 0 120 130"
      width={fluid ? '100%' : size}
      height={fluid ? undefined : (size * 130) / 120}
      className={className}
      animate={pulse ? { y: [0, -6, 0] } : mood === 'worried' ? { rotate: [0, -2, 2, 0] } : { y: 0 }}
      transition={pulse ? { duration: 0.5 } : mood === 'worried' ? { repeat: Infinity, duration: 1.2 } : {}}
      aria-hidden
    >
      <path d="M12 24v80a48 14 0 0 0 96 0V24" fill={c.body} stroke={ink} strokeWidth="4" />
      <path d="M12 34a48 14 0 0 0 96 0M12 44a48 14 0 0 0 96 0" fill="none" stroke={ink} strokeWidth="3" />
      <ellipse cx="60" cy="24" rx="48" ry="14" fill={c.top} stroke={ink} strokeWidth="4" />
      {mood === 'down' || mood === 'cut' ? (
        <g stroke={ink} strokeWidth="4" strokeLinecap="round">
          <path d="M40 60l10 10M50 60l-10 10M70 60l10 10M80 60l-10 10" />
          <path d="M50 88h20" />
        </g>
      ) : mood === 'sleep' ? (
        <g stroke={ink} strokeWidth="4" strokeLinecap="round" fill="none">
          <path d="M39 66q6 5 12 0M69 66q6 5 12 0" />
          <path d="M52 86q8 4 16 0" />
        </g>
      ) : (
        <g>
          <circle cx="45" cy={ey} r="5.5" fill={ink} />
          <circle cx="75" cy={ey} r="5.5" fill={ink} />
          <circle cx="47" cy={ey - 2} r="1.8" fill="#fff" />
          <circle cx="77" cy={ey - 2} r="1.8" fill="#fff" />
          {mood === 'worried' ? (
            <path d={`M48 ${my + 6}q12 -9 24 0`} stroke={ink} strokeWidth="4" fill="none" strokeLinecap="round" />
          ) : mood === 'bug' ? (
            <path d={`M47 ${my + 2}l6 -4l7 4l7 -4l6 4`} stroke={ink} strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          ) : (
            <path d={`M47 ${my}q13 12 26 0`} stroke={ink} strokeWidth="4" fill="none" strokeLinecap="round" />
          )}
          <circle cx="33" cy={ey + 12} r="5" fill="#ff8fb1" opacity=".7" />
          <circle cx="87" cy={ey + 12} r="5" fill="#ff8fb1" opacity=".7" />
        </g>
      )}
      {mood === 'worried' && <path d="M98 44q7 10 0 14q-7 -4 0 -14z" fill="#7cd3ff" stroke={ink} strokeWidth="2.5" />}
      {mood === 'bug' && <text x="92" y="20" fontSize="22">🐞</text>}
      {mood === 'down' && <text x="88" y="18" fontSize="22">💥</text>}
      {mood === 'cut' && <text x="88" y="18" fontSize="22">🔌</text>}
      {mood === 'sleep' && <text x="90" y="16" fontSize="18">💤</text>}
    </motion.svg>
  )
}
