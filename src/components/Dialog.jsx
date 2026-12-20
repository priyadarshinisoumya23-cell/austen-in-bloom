import { useEffect, useRef } from 'react'

export default function Dialog({ label, className, onClose, children }) {
  const ref = useRef()
  useEffect(() => { const d = ref.current; d.showModal(); return () => d.close() }, [])
  return (
    <dialog ref={ref} className={className} aria-label={label} onCancel={(e) => { e.preventDefault(); onClose() }} onClick={(e) => e.target === ref.current && onClose()}>
      <div className="inside">{children}</div>
    </dialog>
  )
}
