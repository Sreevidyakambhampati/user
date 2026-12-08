import { Navigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Check, Copy } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { useToast } from '../components/ui/Toast'

export default function ThankYou() {
  const { state } = useLocation()
  const toast = useToast()
  if (!state?.reference) return <Navigate to="/connect" replace />

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(state.reference)
      toast.success('Reference copied')
    } catch {
      toast.error('Could not copy', 'Please note the reference number down.')
    }
  }

  return (
    <section className="wrap max-w-[640px]! py-20 text-center md:py-24">
      <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 220, damping: 16 }} className="mx-auto mb-7 grid h-[92px] w-[92px] place-items-center rounded-full bg-maroon text-gold shadow-[0_0_0_10px_var(--color-ivory),0_0_0_11px_var(--color-gold)]">
        <Check size={38} />
      </motion.div>
      <div className="eyebrow eyebrow-center">Message received</div>
      <h1 className="mt-4 font-serif text-5xl leading-none font-medium text-maroon md:text-[52px]">Thank you, {state.name}.</h1>
      <p className="lead mt-4">
        {state.mode === 'local'
          ? 'This is a demo: your message is saved only in this browser and has not been sent to the office.'
          : 'Your message has reached our team. Please keep your reference number to follow up.'}
      </p>
      <div className="mx-auto my-8 inline-flex flex-col gap-1 rounded-xl border border-gold bg-white px-8 py-4">
        <small className="text-[10.5px] tracking-[0.2em] text-mute uppercase">Reference number</small>
        <b className="font-mono text-2xl tracking-[0.06em] text-maroon select-all">{state.reference}</b>
      </div>
      <div className="flex flex-col justify-center gap-3 sm:flex-row">
        <Button variant="ghost" size="sm" onClick={copy}><Copy size={14} />Copy reference</Button>
        <Button to="/" size="sm">Back to Home</Button>
      </div>
    </section>
  )
}
