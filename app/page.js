'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'

export default function Home() {
  const router = useRouter()

  return (
    <div className="min-h-screen relative flex items-center justify-center overflow-hidden">
      {/* Arkaplan Fotoğrafı */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: 'url(https://customer-assets.emergentagent.com/job_service-hub-408/artifacts/rnvzw3wo_hf_20260212_185112_ce69c848-15ea-4439-90a6-208131b0a3a7.png)',
        }}
      >
        {/* Hafif koyu overlay - arkadaki fotoğraf görünsün */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/20 to-black/40"></div>
      </div>

      {/* İçerik */}
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center space-y-8 max-w-4xl mx-auto">
          <h1 className="text-6xl md:text-8xl font-bold text-white/90 leading-tight drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]">
            Dijital Hizmet Paketleri
          </h1>
          <p className="text-xl md:text-2xl text-white/85 font-semibold drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
            DAVUTSTAR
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
