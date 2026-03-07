'use client'
import dynamic from 'next/dynamic'

const App = dynamic(() => import('./crimtrack/App'), { ssr: false })

export default function Home() {
  return <App />
}
