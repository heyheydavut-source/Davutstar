'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'

export default function Home() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="container mx-auto px-4 h-screen flex flex-col items-center justify-center">
        <div className="text-center space-y-6 max-w-4xl">
          <h1 className="text-6xl md:text-8xl font-bold text-white mb-4">
            Dijital Hizmet Paketleri
          </h1>
          <p className="text-xl md:text-2xl text-slate-300 mb-8">
            Profesyonel çözümler, uygun fiyatlar
          </p>
          <Button
            onClick={() => router.push('/login')}
            size="lg"
            className="text-lg px-8 py-6 bg-blue-600 hover:bg-blue-700 text-white"
          >
            Giriş Yap
          </Button>
        </div>
      </div>
    </div>
  )
}
