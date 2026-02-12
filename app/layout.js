import '../globals.css'
import { Toaster } from '@/components/ui/toaster'

export const metadata = {
  title: 'Dijital Hizmet Paketleri',
  description: 'Profesyonel dijital hizmet paketleri platformu',
}

export default function RootLayout({ children }) {
  return (
    <html lang="tr">
      <body>
        {children}
        <Toaster />
      </body>
    </html>
  )
}
