'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { useToast } from '@/hooks/use-toast'
import { format } from 'date-fns'
import { tr } from 'date-fns/locale'
import { Copy, CheckCircle } from 'lucide-react'

const statusLabels = {
  new: 'Yeni',
  processing: 'İşleniyor',
  completed: 'Tamamlandı',
  canceled: 'İptal Edildi',
}

const paymentStatusLabels = {
  unpaid: 'Ödenmedi',
  paid_pending: 'Ödeme Kontrol Ediliyor',
  paid_confirmed: 'Ödeme Onaylandı',
  canceled: 'İptal Edildi',
}

const statusColors = {
  new: 'bg-blue-100 text-blue-800',
  processing: 'bg-yellow-100 text-yellow-800',
  completed: 'bg-green-100 text-green-800',
  canceled: 'bg-red-100 text-red-800',
}

const paymentStatusColors = {
  unpaid: 'bg-slate-100 text-slate-800',
  paid_pending: 'bg-orange-100 text-orange-800',
  paid_confirmed: 'bg-green-100 text-green-800',
  canceled: 'bg-red-100 text-red-800',
}

export default function OrderDetailPage() {
  const [order, setOrder] = useState(null)
  const [paymentSettings, setPaymentSettings] = useState(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const supabase = createClient()

  useEffect(() => {
    fetchOrderDetails()
    fetchPaymentSettings()
  }, [params.id])

  const fetchOrderDetails = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Oturum bulunamadı')

      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          packages:package_id (
            title,
            description,
            price_try
          )
        `)
        .eq('id', params.id)
        .eq('user_id', user.id)
        .single()

      if (error) throw error
      setOrder(data)
    } catch (error) {
      toast({
        title: 'Hata',
        description: 'Sipariş bulunamadı.',
        variant: 'destructive',
      })
      router.push('/app/orders')
    } finally {
      setLoading(false)
    }
  }

  const fetchPaymentSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('payment_settings')
        .select('*')
        .eq('id', 1)
        .single()

      if (error) throw error
      setPaymentSettings(data)
    } catch (error) {
      console.error('Ödeme ayarları yüklenemedi:', error)
    }
  }

  const handlePaymentConfirm = async () => {
    setUpdating(true)
    try {
      const { error } = await supabase
        .from('orders')
        .update({ payment_status: 'paid_pending' })
        .eq('id', params.id)

      if (error) throw error

      toast({
        title: 'Başarılı!',
        description: 'Ödeme bildirimi alındı. En kısa sürede kontrol edilecektir.',
      })

      // Yenile
      fetchOrderDetails()
    } catch (error) {
      toast({
        title: 'Hata',
        description: error.message,
        variant: 'destructive',
      })
    } finally {
      setUpdating(false)
    }
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
    toast({
      title: 'Kopyalandı!',
      description: 'Panoya kopyalandı.',
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <p className="text-slate-600">Yükleniyor...</p>
      </div>
    )
  }

  if (!order) return null

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <Button variant="ghost" onClick={() => router.back()} className="mb-4">
          ← Geri
        </Button>
        <h1 className="text-3xl font-bold text-slate-900">Sipariş Detayı</h1>
        <p className="text-slate-600 mt-2">
          {format(new Date(order.created_at), 'dd MMMM yyyy HH:mm', { locale: tr })}
        </p>
      </div>

      <div className="space-y-6">
        {/* Paket Bilgileri */}
        <Card>
          <CardHeader>
            <CardTitle>{order.packages?.title}</CardTitle>
            <CardDescription>{order.packages?.description}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-slate-600">Tutar:</span>
                <span className="text-2xl font-bold">{order.packages?.price_try?.toFixed(2)} ₺</span>
              </div>
              <Separator />
              <div className="flex gap-2">
                <Badge className={statusColors[order.status]}>
                  {statusLabels[order.status]}
                </Badge>
                <Badge className={paymentStatusColors[order.payment_status]}>
                  {paymentStatusLabels[order.payment_status]}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sipariş Bilgileri */}
        <Card>
          <CardHeader>
            <CardTitle>Sipariş Bilgileri</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-slate-600 mb-1">Hedef URL</p>
              <p className="font-medium break-all">{order.target_url}</p>
            </div>
            {order.note && (
              <div>
                <p className="text-sm text-slate-600 mb-1">Not</p>
                <p className="text-slate-700">{order.note}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Ödeme Bölümü */}
        {order.payment_status === 'unpaid' && paymentSettings && (
          <Card className="border-blue-200 bg-blue-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                💳 Havale / EFT ile Ödeme
              </CardTitle>
              <CardDescription>
                Aşağıdaki hesap bilgilerine ödemenizi yapabilirsiniz
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-white p-4 rounded-lg space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">Alıcı Ünvanı:</span>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{paymentSettings.receiver_title}</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => copyToClipboard(paymentSettings.receiver_title)}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <Separator />
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">IBAN:</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-medium">{paymentSettings.iban}</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => copyToClipboard(paymentSettings.iban)}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                {paymentSettings.bank_name && (
                  <>
                    <Separator />
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-slate-600">Banka:</span>
                      <span className="font-medium">{paymentSettings.bank_name}</span>
                    </div>
                  </>
                )}
                <Separator />
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">Tutar:</span>
                  <span className="text-lg font-bold text-blue-600">
                    {order.packages?.price_try?.toFixed(2)} ₺
                  </span>
                </div>
              </div>

              {paymentSettings.extra_note && (
                <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-lg">
                  <p className="text-sm text-yellow-800">
                    ℹ️ {paymentSettings.extra_note.replace('XXXX', order.id.slice(0, 8))}
                  </p>
                </div>
              )}

              <Button
                onClick={handlePaymentConfirm}
                disabled={updating}
                className="w-full"
                size="lg"
              >
                {updating ? 'Kaydediliyor...' : '✓ Ödeme Yaptım'}
              </Button>
            </CardContent>
          </Card>
        )}

        {order.payment_status === 'paid_pending' && (
          <Card className="border-orange-200 bg-orange-50">
            <CardContent className="py-6 text-center">
              <CheckCircle className="h-12 w-12 text-orange-600 mx-auto mb-3" />
              <h3 className="font-semibold text-lg mb-2">Ödemeniz Kontrol Ediliyor</h3>
              <p className="text-slate-600">
                Ödeme bildiriminiz alındı. En kısa sürede kontrol edilecek ve onaylanacaktır.
              </p>
            </CardContent>
          </Card>
        )}

        {order.payment_status === 'paid_confirmed' && (
          <Card className="border-green-200 bg-green-50">
            <CardContent className="py-6 text-center">
              <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-3" />
              <h3 className="font-semibold text-lg mb-2">Ödeme Onaylandı</h3>
              <p className="text-slate-600">
                Ödemeniz başarıyla onaylandı. Siparişiniz işleme alınmıştır.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
