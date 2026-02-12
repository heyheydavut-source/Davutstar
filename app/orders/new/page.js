'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'

export default function NewOrderPage() {
  const [selectedPackage, setSelectedPackage] = useState(null)
  const [targetUrl, setTargetUrl] = useState('')
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const { toast } = useToast()
  const supabase = createClient()

  const packageId = searchParams.get('packageId')

  useEffect(() => {
    if (packageId) {
      fetchPackage()
    }
  }, [packageId])

  const fetchPackage = async () => {
    try {
      const { data, error } = await supabase
        .from('packages')
        .select('*')
        .eq('id', packageId)
        .single()

      if (error) throw error
      setSelectedPackage(data)
    } catch (error) {
      toast({
        title: 'Hata',
        description: 'Paket bilgisi yüklenirken hata oluştu.',
        variant: 'destructive',
      })
      router.push('/app/packages')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Oturum bulunamadı')

      const { data, error } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          package_id: packageId,
          target_url: targetUrl,
          note: note || null,
        })
        .select()
        .single()

      if (error) throw error

      toast({
        title: 'Başarılı!',
        description: 'Siparişiniz oluşturuldu.',
      })

      router.push(`/app/orders/${data.id}`)
    } catch (error) {
      toast({
        title: 'Hata',
        description: error.message,
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  if (!selectedPackage) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <p className="text-slate-600">Yükleniyor...</p>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Yeni Sipariş</h1>
        <p className="text-slate-600 mt-2">Sipariş detaylarını girin</p>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>{selectedPackage.title}</CardTitle>
          <CardDescription>{selectedPackage.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-slate-900">
            {selectedPackage.price_try.toFixed(2)} ₺
          </div>
        </CardContent>
      </Card>

      <Card>
        <form onSubmit={handleSubmit}>
          <CardHeader>
            <CardTitle>Sipariş Bilgileri</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="targetUrl">Hedef URL *</Label>
              <Input
                id="targetUrl"
                type="url"
                placeholder="https://example.com"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="note">Not (Opsiyonel)</Label>
              <Textarea
                id="note"
                placeholder="Eklemek istediğiniz notlar..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={4}
              />
            </div>
          </CardContent>
          <CardFooter className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={loading}
            >
              İptal
            </Button>
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? 'Oluşturuluyor...' : 'Sipariş Oluştur'}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
