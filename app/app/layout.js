'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'
import { LogOut, Package, ShoppingCart } from 'lucide-react'

export default function AppLayout({ children }) {
  const router = useRouter()
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-8">
              <h1 className="text-xl font-bold text-slate-900">Dijital Hizmet Paketleri</h1>
              <div className="hidden md:flex space-x-4">
                <Button
                  variant="ghost"
                  onClick={() => router.push('/app/packages')}
                  className="flex items-center gap-2"
                >
                  <Package className="h-4 w-4" />
                  Paketler
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => router.push('/app/orders')}
                  className="flex items-center gap-2"
                >
                  <ShoppingCart className="h-4 w-4" />
                  Siparişlerim
                </Button>
              </div>
            </div>
            <Button variant="ghost" onClick={handleLogout} className="flex items-center gap-2">
              <LogOut className="h-4 w-4" />
              Çıkış
            </Button>
          </div>
        </div>
      </nav>
      <main className="container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  )
}
