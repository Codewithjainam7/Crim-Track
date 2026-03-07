import './globals.css'

export const metadata = {
  title: 'CrimTrack — Criminal Investigation Tracker',
  description: 'Professional law enforcement investigation management system',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
