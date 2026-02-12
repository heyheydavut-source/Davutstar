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
        {/* Koyu overlay */}
        <div className="absolute inset-0 bg-black/60"></div>
      </div>

      {/* İçerik */}
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center space-y-8 max-w-4xl mx-auto">
          <h1 className="text-6xl md:text-8xl font-bold text-white leading-tight drop-shadow-2xl">
            Dijital Hizmet Paketleri
          </h1>
          <p className="text-xl md:text-2xl text-white font-semibold drop-shadow-lg">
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
