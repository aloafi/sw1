import { Check, Copy } from 'lucide-react'
import { useState } from 'react'

export function CodeBlock({ code, title }: { code: string; title?: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = code; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove()
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }
  return (
    <div className="overflow-hidden rounded-2xl bg-[#1f2a44]">
      <div className="flex items-center justify-between bg-[#18213a] px-3 py-2">
        <div className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-[#ff6b6b]" /><span className="size-2.5 rounded-full bg-[#ffd166]" /><span className="size-2.5 rounded-full bg-[#06d6a0]" />
          {title && <span className="ltr ms-2 text-xs font-semibold text-white/60">{title}</span>}
        </div>
        <button onClick={copy} className="flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 text-xs font-bold text-white hover:bg-white/20">
          {copied ? <><Check size={13} /> تم النسخ</> : <><Copy size={13} /> نسخ</>}
        </button>
      </div>
      <pre className="ltr overflow-x-auto p-4 text-left text-[12.5px] leading-relaxed text-[#e6e9f5]"><code>{code}</code></pre>
    </div>
  )
}
