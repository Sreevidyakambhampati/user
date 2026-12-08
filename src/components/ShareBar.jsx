import { Link2 } from 'lucide-react'
import { BrandIcon } from './ui/BrandIcon'
import { useToast } from './ui/Toast'
import { siteOrigin } from '../config/env'

/** Share links open each platform's own share page; nothing is posted by this site. */
export function ShareBar({ path, title }) {
  const toast = useToast()
  const url = `${siteOrigin()}${path}`
  const enc = encodeURIComponent
  const links = [
    { key: 'whatsapp', label: 'Share on WhatsApp', href: `https://wa.me/?text=${enc(`${title} ${url}`)}` },
    { key: 'facebook', label: 'Share on Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}` },
    { key: 'x', label: 'Share on X', href: `https://twitter.com/intent/tweet?text=${enc(title)}&url=${enc(url)}` },
    { key: 'linkedin', label: 'Share on LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}` },
  ]

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      toast.success('Link copied', 'Paste it anywhere to share.')
    } catch {
      toast.error('Could not copy the link', url)
    }
  }

  return (
    <div className="flex items-center justify-between gap-3 text-[12.5px] text-mute">
      <span>Share</span>
      <div className="flex gap-1">
        {links.map((l) => (
          <a key={l.key} href={l.href} target="_blank" rel="noopener noreferrer" aria-label={l.label} className="grid h-8 w-8 place-items-center rounded-full text-maroon hover:bg-maroon-50">
            <BrandIcon name={l.key} size={15} />
          </a>
        ))}
        <button type="button" onClick={copy} aria-label="Copy link" className="grid h-8 w-8 place-items-center rounded-full text-maroon hover:bg-maroon-50"><Link2 size={15} /></button>
      </div>
    </div>
  )
}
