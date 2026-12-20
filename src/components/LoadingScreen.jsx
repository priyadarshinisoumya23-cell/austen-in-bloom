import { motion } from 'motion/react'

// A rose drawn in one unbroken pen line while the next room is prepared
export default function LoadingScreen({ text }) {
  return (
    <motion.div className="loading" role="status" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9 }}>
      <svg viewBox="0 0 200 260" aria-hidden="true"><path pathLength="1" d="M100 250C96 214 104 186 100 150M100 206C74 206 58 190 56 172 78 170 94 184 100 206M101 186C126 188 144 172 148 152 124 150 106 164 101 186M100 150C64 152 40 122 50 88 58 98 66 102 74 102 66 72 84 42 112 34 110 46 114 54 122 60 150 70 160 106 144 130 132 146 116 150 100 150M74 102C82 126 104 136 126 126 116 112 120 96 130 88 120 74 98 72 88 84 80 96 86 112 100 112 112 112 116 98 108 92 100 88 94 96 100 102" /></svg>
      <p>{text}</p>
    </motion.div>
  )
}
