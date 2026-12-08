// Social platform marks (Lucide no longer ships brand logos). Simplified single-colour glyphs.
const paths = {
  instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" />
    </>
  ),
  facebook: <path fill="currentColor" d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21z" />,
  youtube: <path fill="currentColor" fillRule="evenodd" d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3z" />,
  x: (
    <>
      <path fill="currentColor" d="M4 4h4.6l11.4 16h-4.6z" />
      <path d="M19.2 4 13.4 10.6M10.6 13.4 4.8 20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  linkedin: <path fill="currentColor" d="M4.5 9h3.3v10.5H4.5zM6.15 3.8a1.9 1.9 0 1 1 0 3.8 1.9 1.9 0 0 1 0-3.8zM10 9h3.2v1.5c.5-.9 1.6-1.8 3.4-1.8 3.4 0 4 2.2 4 5.1v5.7h-3.3v-5c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7v5.1H10z" />,
  whatsapp: (
    <>
      <path d="M20.5 11.8a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5l1.3-4.3A8.5 8.5 0 1 1 20.5 11.8z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path fill="currentColor" d="M9.2 7.8c-.3 0-.7.1-1 .5-.3.4-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.2 5 4.3 2.4.9 2.9.8 3.5.7.5-.1 1.7-.7 1.9-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.4l-1.9-.9c-.3-.1-.5-.1-.7.1l-.9 1.1c-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.4.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.1c-.2-.5-.4-.5-.6-.5z" />
    </>
  ),
}

export function BrandIcon({ name, size = 18, className = '' }) {
  const key = name === 'whatsappChannel' ? 'whatsapp' : name
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden="true">
      {paths[key]}
    </svg>
  )
}

export const PLATFORMS = [
  { key: 'instagram', label: 'Instagram', bg: 'bg-[linear-gradient(45deg,#E9A23B,#D62976,#7B3FBF)]', cover: 'bg-[linear-gradient(90deg,#F5D9B8,#EBB8CF,#C9B6E4)]', blurb: 'Photos and reels from public engagements and everyday moments.', cta: 'Follow' },
  { key: 'facebook', label: 'Facebook', bg: 'bg-[#1877F2]', cover: 'bg-[#D7E5FB]', blurb: 'Announcements, event albums and community conversations.', cta: 'Follow' },
  { key: 'youtube', label: 'YouTube', bg: 'bg-[#E62117]', cover: 'bg-[#F8D5D2]', blurb: 'Speeches, interviews and event highlights in full.', cta: 'Subscribe' },
  { key: 'x', label: 'X / Twitter', bg: 'bg-[#111]', cover: 'bg-[#DADADA]', blurb: 'Timely statements and quick updates.', cta: 'Follow' },
  { key: 'linkedin', label: 'LinkedIn', bg: 'bg-[#0A66C2]', cover: 'bg-[#D3E3F4]', blurb: 'Professional perspectives and long-form posts.', cta: 'Connect' },
  { key: 'whatsappChannel', label: 'WhatsApp Channel', bg: 'bg-[#25D366]', cover: 'bg-[#D2F2DE]', blurb: 'Important updates delivered to your phone. One-way channel; replies go to Public Connect.', cta: 'Follow Channel' },
]

export function PlatformBadge({ platform, size = 'md' }) {
  const meta = PLATFORMS.find((p) => p.key === platform)
  const dims = size === 'sm' ? 'h-8 w-8 rounded-lg' : size === 'lg' ? 'h-12 w-12 rounded-2xl' : 'h-10 w-10 rounded-xl'
  return (
    <span className={`grid place-items-center text-white ${dims} ${meta?.bg || 'bg-maroon'}`}>
      <BrandIcon name={platform} size={size === 'sm' ? 15 : size === 'lg' ? 22 : 18} />
    </span>
  )
}
