'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useToast } from '@/hooks/use-toast'
import { format } from 'date-fns'
import { tr } from 'date-fns/locale'
import { LogOut, Save } from 'lucide-react'

const statusOptions = [
  { value: 'new', label: 'Yeni' },
  { value: 'processing', label: 'İşleniyor' },
  { value: 'completed', label: 'Tamamlandı' },
  { value: 'canceled', label: 'İptal Edildi' },
]

const paymentStatusOptions = [
  { value: 'unpaid', label: 'Ödenmedi' },
  { value: 'paid_pending', label: 'Ödeme Kontrol Ediliyor' },
  { value: 'paid_confirmed', label: 'Ödeme Onaylandı' },
  { value: 'canceled', label: 'İptal Edildi' },
]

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

export default function AdminPage() {
  const [orders, setOrders] = useState([])
  const [paymentSettings, setPaymentSettings] = useState(null)
  const [loading, setLoading] = useState(true)
  const [savingSettings, setSavingSettings] = useState(false)
  const router = useRouter()
  const { toast } = useToast()
  const supabase = createClient()

  useEffect(() => {
    checkAdminAndFetchData()
  }, [])

  const checkAdminAndFetchData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Oturum bulunamadı')

      const { data: profile } = await supabase
        .from('profiles')
        .select('is_admin')
        .eq('id', user.id)
        .single()

      if (!profile || !profile.is_admin) {
        router.push('/app/packages')
        return
      }

      await Promise.all([fetchOrders(), fetchPaymentSettings()])
    } catch (error) {
      toast({
        title: 'Hata',
        description: 'Yetkiniz yok.',
        variant: 'destructive',
      })
      router.push('/app/packages')
    } finally {
      setLoading(false)
    }
  }

  const fetchOrders = async () => {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        packages:package_id (
          title,
          price_try
        ),
        profiles:user_id (
          email
        )
      `)
      .order('created_at', { ascending: false })

    if (error) {
      toast({
        title: 'Hata',
        description: 'Siparişler yüklenemedi.',
        variant: 'destructive',
      })
    } else {
      setOrders(data || [])
    }
  }

  const fetchPaymentSettings = async () => {
    const { data, error } = await supabase
      .from('payment_settings')
      .select('*')
      .eq('id', 1)
      .single()

    if (!error && data) {
      setPaymentSettings(data)
    }
  }

  const updateOrderStatus = async (orderId, field, value) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ [field]: value })
        .eq('id', orderId)

      if (error) throw error

      toast({
        title: 'Başarılı',
        description: 'Sipariş güncellendi.',
      })

      fetchOrders()
    } catch (error) {
      toast({
        title: 'Hata',
        description: error.message,
        variant: 'destructive',
      })
    }
  }

  const savePaymentSettings = async () => {
    setSavingSettings(true)
    try {
      const { error } = await supabase
        .from('payment_settings')
        .update({
          receiver_title: paymentSettings.receiver_title,
          iban: paymentSettings.iban,
          bank_name: paymentSettings.bank_name,
          extra_note: paymentSettings.extra_note,
          updated_at: new Date().toISOString(),
        })
        .eq('id', 1)

      if (error) throw error

      toast({
        title: 'Başarılı',
        description: 'Ödeme ayarları kaydedildi.',
      })
    } catch (error) {
      toast({
        title: 'Hata',
        description: error.message,
        variant: 'destructive',
      })
    } finally {
      setSavingSettings(false)
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-slate-600">Yükleniyor...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <nav className="bg-white border-b border-slate-200">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <h1 className="text-xl font-bold text-slate-900">🛡️ Admin Panel</h1>
            <Button variant="ghost" onClick={handleLogout} className="flex items-center gap-2">
              <LogOut className="h-4 w-4" />
              Çıkış
            </Button>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="orders" className="space-y-6">
          <TabsList>
            <TabsTrigger value="orders">Siparişler ({orders.length})</TabsTrigger>
            <TabsTrigger value="payment">Ödeme Ayarları</TabsTrigger>
          </TabsList>

          {/* Siparişler */}
          <TabsContent value="orders" className="space-y-4">
            {orders.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-slate-600">Henüz sipariş bulunmuyor.</p>
                </CardContent>
              </Card>
            ) : (
              orders.map((order) => (
                <Card key={order.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <CardTitle className="text-lg">{order.packages?.title}</CardTitle>
                        <CardDescription>
                          <div className="space-y-1 mt-2">
                            <p>Müşteri: {order.profiles?.email}</p>
                            <p>Hedef URL: {order.target_url}</p>
                            {order.note && <p>Not: {order.note}</p>}
                            <p className="text-xs">
                              {format(new Date(order.created_at), 'dd MMMM yyyy HH:mm', { locale: tr })}
                            </p>
                          </div>
                        </CardDescription>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-lg">{order.packages?.price_try?.toFixed(2)} ₺</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Sipariş Durumu</Label>
                        <Select
                          value={order.status}
                          onValueChange={(value) => updateOrderStatus(order.id, 'status', value)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {statusOptions.map((opt) => (
                              <SelectItem key={opt.value} value={opt.value}>
                                {opt.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Ödeme Durumu</Label>
                        <Select
                          value={order.payment_status}
                          onValueChange={(value) => updateOrderStatus(order.id, 'payment_status', value)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {paymentStatusOptions.map((opt) => (
                              <SelectItem key={opt.value} value={opt.value}>
                                {opt.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <Badge className={statusColors[order.status]}>
                        {statusOptions.find(s => s.value === order.status)?.label}
                      </Badge>
                      <Badge className={paymentStatusColors[order.payment_status]}>
                        {paymentStatusOptions.find(s => s.value === order.payment_status)?.label}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          {/* Ödeme Ayarları */}
          <TabsContent value="payment">
            {paymentSettings && (
              <Card>
                <CardHeader>
                  <CardTitle>Havale / EFT Bilgileri</CardTitle>
                  <CardDescription>
                    Kullanıcıların göreceği ödeme bilgilerini buradan düzenleyebilirsiniz
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="receiver_title">Alıcı Ünvanı</Label>
                    <Input
                      id="receiver_title"
                      value={paymentSettings.receiver_title}
                      onChange={(e) => setPaymentSettings({...paymentSettings, receiver_title: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="iban">IBAN</Label>
                    <Input
                      id="iban"
                      value={paymentSettings.iban}
                      onChange={(e) => setPaymentSettings({...paymentSettings, iban: e.target.value})}
                      placeholder="TR00 0000 0000 0000 0000 0000 00"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bank_name">Banka Adı (Opsiyonel)</Label>
                    <Input
                      id="bank_name"
                      value={paymentSettings.bank_name || ''}
                      onChange={(e) => setPaymentSettings({...paymentSettings, bank_name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="extra_note">Ek Açıklama (Opsiyonel)</Label>
                    <Textarea
                      id="extra_note"
                      value={paymentSettings.extra_note || ''}
                      onChange={(e) => setPaymentSettings({...paymentSettings, extra_note: e.target.value})}
                      rows={3}
                      placeholder="Örn: Lütfen açıklama kısmına sipariş numaranızı yazınız."
                    />
                    <p className="text-xs text-slate-500">
                      İpucu: XXXX yazarsanız, sipariş numarasıyla otomatik değiştirilir
                    </p>
                  </div>
                  <Button
                    onClick={savePaymentSettings}
                    disabled={savingSettings}
                    className="w-full"
                    size="lg"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    {savingSettings ? 'Kaydediliyor...' : 'Kaydet'}
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
