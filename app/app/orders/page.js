'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { format } from 'date-fns'
import { tr } from 'date-fns/locale'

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

export default function OrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const { toast } = useToast()
  const supabase = createClient()

  useEffect(() => {
    fetchOrders()
  }, [])

  const fetchOrders = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Oturum bulunamadı')

      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          packages:package_id (
            title,
            price_try
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      setOrders(data || [])
    } catch (error) {
      toast({
        title: 'Hata',
        description: 'Siparişler yüklenirken bir hata oluştu.',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <p className="text-slate-600">Yükleniyor...</p>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Siparişlerim</h1>
        <p className="text-slate-600 mt-2">Tüm siparişlerinizi buradan takip edebilirsiniz</p>
      </div>

      {orders.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-slate-600 mb-4">Henüz siparişiniz bulunmuyor.</p>
            <Button onClick={() => router.push('/app/packages')}>
              Paketleri İncele
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Card
              key={order.id}
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => router.push(`/app/orders/${order.id}`)}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle>{order.packages?.title}</CardTitle>
                    <p className="text-sm text-slate-600 mt-1">
                      {format(new Date(order.created_at), 'dd MMMM yyyy HH:mm', { locale: tr })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg">{order.packages?.price_try?.toFixed(2)} ₺</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  <Badge className={statusColors[order.status]}>
                    {statusLabels[order.status]}
                  </Badge>
                  <Badge className={paymentStatusColors[order.payment_status]}>
                    {paymentStatusLabels[order.payment_status]}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
