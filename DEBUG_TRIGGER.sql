-- ============================================
-- TRİGGER DEBUG VE DÜZELTİLMESİ
-- ============================================

-- 1. PROFILES TABLOSUNU KONTROL ET
SELECT 
  column_name, 
  data_type, 
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_name = 'profiles'
ORDER BY ordinal_position;

-- 2. MEVCUT TRİGGER'I SİL
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

-- 3. DEBUG İÇİN LOGLAMA EKLE
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Log başlangıç
  RAISE NOTICE 'Trigger başladı: User ID = %, Email = %', NEW.id, NEW.email;
  
  -- Profile oluştur
  INSERT INTO public.profiles (id, email, is_admin)
  VALUES (NEW.id, NEW.email, FALSE);
  
  -- Log başarı
  RAISE NOTICE 'Profile başarıyla oluşturuldu: %', NEW.id;
  
  RETURN NEW;
EXCEPTION
  WHEN unique_violation THEN
    -- Zaten var
    RAISE NOTICE 'Profile zaten var: %', NEW.id;
    RETURN NEW;
  WHEN OTHERS THEN
    -- Hata detayı
    RAISE WARNING 'Profile oluşturma hatası: % - %', SQLERRM, SQLSTATE;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. TRİGGER'I OLUŞTUR
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- 5. MEVCUT KULLANICILARI EKLE
INSERT INTO public.profiles (id, email, is_admin)
SELECT 
  au.id, 
  au.email, 
  FALSE
FROM auth.users au
LEFT JOIN public.profiles p ON au.id = p.id
WHERE p.id IS NULL;

-- 6. SONUÇ KONTROLÜ
SELECT 
  (SELECT COUNT(*) FROM auth.users) as auth_users_count,
  (SELECT COUNT(*) FROM public.profiles) as profiles_count,
  (SELECT COUNT(*) FROM auth.users au WHERE NOT EXISTS (
    SELECT 1 FROM public.profiles p WHERE p.id = au.id
  )) as missing_profiles;

-- 7. SON 5 KULLANICI - KONTROL
SELECT 
  au.id,
  au.email,
  au.created_at as auth_created,
  p.id as profile_id,
  p.created_at as profile_created,
  CASE 
    WHEN p.id IS NULL THEN '❌ PROFILE YOK'
    ELSE '✅ PROFILE VAR'
  END as status
FROM auth.users au
LEFT JOIN public.profiles p ON au.id = p.id
ORDER BY au.created_at DESC
LIMIT 5;
