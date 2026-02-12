# 🚀 Dijital Hizmet Paketleri Platformu

Profesyonel, minimal ve hızlı dijital hizmet satış platformu.

## 📋 Özellikler

✅ **Kullanıcı Sistemi**
- E-posta/Şifre ile kayıt ve giriş (Supabase Auth)
- Otomatik profil oluşturma

✅ **Paket Yönetimi**
- Aktif hizmet paketlerini görüntüleme
- Paket detayları ve fiyatlandırma

✅ **Sipariş Sistemi**
- Kolay sipariş oluşturma
- Sipariş takibi
- Durum güncellemeleri

✅ **Ödeme (Havale/EFT)**
- IBAN bilgileri gösterimi
- Ödeme bildirimi
- Admin tarafından ödeme onayı

✅ **Admin Paneli**
- Tüm siparişleri görüntüleme
- Sipariş durumu güncelleme
- Ödeme durumu yönetimi
- IBAN bilgilerini düzenleme

## 🛠️ Teknolojiler

- **Frontend & Backend:** Next.js 14 (App Router, TypeScript)
- **Styling:** Tailwind CSS + shadcn/ui
- **Database & Auth:** Supabase
- **Icons:** Lucide React

## 📦 Kurulum

### 1. Bağımlılıkları Yükle

```bash
yarn install
```

### 2. Supabase Veritabanı Kurulumu

1. [Supabase Dashboard](https://supabase.com/dashboard) açın
2. Projenizi seçin
3. Sol menüden **SQL Editor**'ü açın
4. `DATABASE_SETUP.sql` dosyasındaki SQL scriptini kopyalayın
5. SQL Editor'e yapıştırıp **RUN** butonuna tıklayın

Bu işlem:
- ✅ Tüm tabloları oluşturur (profiles, packages, orders, payment_settings)
- ✅ RLS (Row Level Security) politikalarını ekler
- ✅ Performans için indexleri oluşturur
- ✅ Otomatik profil oluşturma trigger'ını ekler
- ✅ Örnek paketleri ekler

### 3. Environment Variables

`.env` dosyası zaten yapılandırılmış durumda:

```env
NEXT_PUBLIC_SUPABASE_URL=https://krvnbbbjbgryekygidod.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_9D9UsmcQMYIQxhkgrcz-9A_MmTsh7ed
```

### 4. Uygulamayı Başlat

```bash
yarn dev
```

Uygulama **http://localhost:3000** adresinde çalışacaktır.

## 👤 İlk Admin Kullanıcısını Oluşturma

1. Uygulamada normal bir kullanıcı olarak kayıt olun
2. Supabase Dashboard → SQL Editor'e gidin
3. Aşağıdaki SQL'i çalıştırın (e-posta adresinizi değiştirin):

```sql
UPDATE profiles SET is_admin = TRUE WHERE email = 'your-email@example.com';
```

4. Çıkış yapıp tekrar giriş yapın
5. `/admin` URL'sine gidin - Artık admin paneline erişebilirsiniz!

## 📱 Sayfa Yapısı

```
/                           # Anasayfa (Hero + Giriş Yap butonu)
/login                      # Giriş / Kayıt
/app/packages               # Hizmet Paketleri
/app/orders                 # Siparişlerim
/app/orders/new             # Yeni Sipariş Oluştur
/app/orders/[id]            # Sipariş Detayı (IBAN ile ödeme)
/admin                      # Admin Paneli (sadece adminler)
```

## 🔒 Güvenlik

- ✅ Row Level Security (RLS) aktif
- ✅ Middleware ile route koruması
- ✅ Kullanıcılar sadece kendi siparişlerini görebilir
- ✅ Admin paneline sadece yetkili kullanıcılar erişebilir
- ✅ Ödeme durumları admin tarafından kontrol edilir

## 💳 Ödeme Sistemi

Platform **sadece Havale/EFT** ile çalışır:

1. Kullanıcı sipariş oluşturduktan sonra IBAN bilgilerini görür
2. Ödemeyi gerçekleştirdikten sonra "Ödeme Yaptım" butonuna basar
3. Sipariş durumu "Ödeme Kontrol Ediliyor" olur
4. Admin panelinden ödeme onaylanır
5. Kullanıcı bilgilendirilir

## 🎨 Özelleştirme

### Paket Ekleme/Düzenleme

Supabase Dashboard → Table Editor → `packages` tablosuna gidin ve yeni paketler ekleyin.

### Ödeme Bilgilerini Değiştirme

Admin panelinden "Ödeme Ayarları" sekmesine gidin ve IBAN bilgilerini güncelleyin.

## 🐛 Sorun Giderme

### Database hatası alıyorum
- Supabase SQL scriptini çalıştırdığınızdan emin olun
- RLS politikalarının doğru kurulduğunu kontrol edin

### Admin paneline erişemiyorum
- Kullanıcınızın `is_admin` değerinin `TRUE` olduğunu kontrol edin
- Çıkış yapıp tekrar giriş yapın

### Paketler görünmüyor
- `packages` tablosunda `is_active = TRUE` olan kayıtlar olduğundan emin olun

## 📞 Destek

Herhangi bir sorun için Supabase Dashboard'daki logları kontrol edin veya geliştirici ile iletişime geçin.

---

**Built with ❤️ using Next.js, Supabase & shadcn/ui**
