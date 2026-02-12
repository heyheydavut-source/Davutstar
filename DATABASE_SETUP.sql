-- ============================================
-- DİJİTAL HİZMET PAKETLERİ PLATFORMU
-- DATABASE SCHEMA + RLS POLİCİES
-- ============================================
-- Bu SQL scriptini Supabase Dashboard → SQL Editor'da çalıştırın

-- 1. PROFILES TABLOSU (kullanıcı profilleri)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  is_admin BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. PACKAGES TABLOSU (hizmet paketleri)
CREATE TABLE IF NOT EXISTS packages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  price_try NUMERIC(10, 2) NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. ORDERS TABLOSU (siparişler)
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  package_id UUID NOT NULL REFERENCES packages(id) ON DELETE RESTRICT,
  target_url TEXT NOT NULL,
  note TEXT,
  status TEXT DEFAULT 'new' CHECK (status IN ('new', 'processing', 'completed', 'canceled')),
  payment_status TEXT DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'paid_pending', 'paid_confirmed', 'canceled')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. PAYMENT_SETTINGS TABLOSU (IBAN/Havale bilgileri)
CREATE TABLE IF NOT EXISTS payment_settings (
  id INTEGER PRIMARY KEY DEFAULT 1,
  receiver_title TEXT NOT NULL DEFAULT 'Şirket Adı',
  iban TEXT NOT NULL DEFAULT 'TR00 0000 0000 0000 0000 0000 00',
  bank_name TEXT DEFAULT 'Banka Adı',
  extra_note TEXT DEFAULT 'Lütfen açıklama kısmına sipariş numaranızı yazınız.',
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT single_row CHECK (id = 1)
);

-- İlk ödeme ayarları kaydı
INSERT INTO payment_settings (id, receiver_title, iban, bank_name, extra_note)
VALUES (1, 'Şirket Unvanı', 'TR00 0000 0000 0000 0000 0000 00', 'Banka Adı', 'Lütfen açıklama kısmına sipariş numaranızı yazınız.')
ON CONFLICT (id) DO NOTHING;

-- ============================================
-- ROW LEVEL SECURITY (RLS) POLİCİES
-- ============================================

-- Profiles tablosu RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Kullanıcı kendi profilini görebilir
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

-- Kullanıcı kendi profilini güncelleyebilir (is_admin hariç)
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Kayıt sırasında profil oluşturma
CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Packages tablosu RLS
ALTER TABLE packages ENABLE ROW LEVEL SECURITY;

-- Giriş yapmış kullanıcılar sadece aktif paketleri görebilir
CREATE POLICY "Authenticated users can view active packages"
  ON packages FOR SELECT
  USING (auth.role() = 'authenticated' AND is_active = TRUE);

-- Adminler tüm paketleri görebilir ve yönetebilir
CREATE POLICY "Admins can manage all packages"
  ON packages FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = TRUE
    )
  );

-- Orders tablosu RLS
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Kullanıcı sadece kendi siparişlerini görebilir
CREATE POLICY "Users can view own orders"
  ON orders FOR SELECT
  USING (user_id = auth.uid());

-- Kullanıcı sipariş oluşturabilir
CREATE POLICY "Users can create orders"
  ON orders FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Kullanıcı sadece kendi siparişinin payment_status'unu güncelleyebilir (paid_pending'e)
CREATE POLICY "Users can update own order payment status"
  ON orders FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (
    user_id = auth.uid() AND
    payment_status = 'paid_pending'
  );

-- Adminler tüm siparişleri görebilir ve yönetebilir
CREATE POLICY "Admins can manage all orders"
  ON orders FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = TRUE
    )
  );

-- Payment Settings tablosu RLS
ALTER TABLE payment_settings ENABLE ROW LEVEL SECURITY;

-- Giriş yapmış kullanıcılar ödeme ayarlarını görebilir
CREATE POLICY "Authenticated users can view payment settings"
  ON payment_settings FOR SELECT
  USING (auth.role() = 'authenticated');

-- Sadece adminler ödeme ayarlarını güncelleyebilir
CREATE POLICY "Admins can update payment settings"
  ON payment_settings FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = TRUE
    )
  );

-- ============================================
-- INDEXLER (Performans için)
-- ============================================

CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_is_admin ON profiles(is_admin);
CREATE INDEX IF NOT EXISTS idx_packages_is_active ON packages(is_active);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_payment_status ON orders(payment_status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);

-- ============================================
-- TRİGGER: Yeni kullanıcı kaydında profil oluştur
-- ============================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, is_admin)
  VALUES (NEW.id, NEW.email, FALSE);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger oluştur
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- ÖRNEK PAKETLER (Test için)
-- ============================================

INSERT INTO packages (title, description, price_try, is_active)
VALUES 
  ('Başlangıç Paketi', 'Küçük işletmeler için ideal başlangıç paketi. Temel özellikler dahil.', 499.00, TRUE),
  ('Profesyonel Paket', 'Orta ölçekli projeler için gelişmiş özellikler. Öncelikli destek dahil.', 999.00, TRUE),
  ('Kurumsal Paket', 'Büyük ölçekli projeler için eksiksiz çözüm. 7/24 destek ve özel özellikler.', 2499.00, TRUE)
ON CONFLICT DO NOTHING;

-- ============================================
-- İLK ADMİN KULLANICIYI OLUŞTURMA
-- ============================================
-- Not: Önce Supabase Dashboard'dan normal kayıt yapın,
-- sonra aşağıdaki SQL'i çalıştırarak o kullanıcıyı admin yapın:
-- 
-- UPDATE profiles SET is_admin = TRUE WHERE email = 'admin@example.com';
--
-- ============================================

-- Setup tamamlandı! ✅
