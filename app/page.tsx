'use client'

import dynamic from 'next/dynamic'

const Game = dynamic(() => import('./components/Game'), {
  ssr: false,
  loading: () => (
    <div style={{
      width: '100vw',
      height: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#000',
      color: '#fff',
      fontSize: '24px'
    }}>
      در حال بارگذاری...
    </div>
  )
})

export default function Home() {
  return <Game />
}
