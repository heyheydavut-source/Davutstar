'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'

export default function Home() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
      <div className="container mx-auto px-4">
        <div className="text-center space-y-8 max-w-4xl mx-auto">
          <h1 className="text-6xl md:text-8xl font-bold text-white leading-tight">
            Dijital Hizmet Paketleri
          </h1>
          <p className="text-xl md:text-2xl text-slate-300">
            Profesyonel çözümler, uygun fiyatlar
          </p>
          <Button
            onClick={() => router.push('/login')}
            size="lg"
            className="text-lg px-12 py-7 bg-blue-600 hover:bg-blue-700 text-white shadow-2xl hover:shadow-blue-500/50 transition-all"
          >
            Giriş Yap
          </Button>
        </div>
      </div>
    </div>
  )
}
