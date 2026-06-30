# Ahmet Yusuf AI

Ahmet Yusuf AI, 11 yaşındaki Ahmet Yusuf için hazırlanmış yerel ve gizli çalışan kişisel gelişim, eğitim ve yaşam takip masaüstü uygulamasıdır.

Uygulama bulut servis kullanmaz, online üyelik istemez ve verileri kullanıcının bilgisayarındaki yerel SQLite veritabanında tutar.

## Özellikler

- Electron + React + TypeScript masaüstü uygulaması
- Yerel SQLite veritabanı
- Prisma şeması
- Gerçek CRUD: ekle, düzenle, sil, ara
- Dashboard, grafikler, skorlar ve hızlı ekleme
- Ödev, okul, sağlık, spor, okuma, duygu, karakter, teknoloji, finans, aile, hedef, takvim, rapor ve veli notları
- Offline AI kural motoru
- PDF dışa aktarma
- Yerel yedek alma ve yedekten dönme altyapısı
- İsteğe bağlı yerel parola kaydı
- Karanlık/açık tema

## Kurulum

```bash
cd C:\CNC-Asistan\ahmet-yusuf-ai
npm install
npm run dev
```

Uygulama geliştirici modda Vite arayüzünü başlatır ve Electron penceresinde açar.

## Build

```bash
cd C:\CNC-Asistan\ahmet-yusuf-ai
npm run build
npm start
```

## Veritabanı

Electron sürümünde veriler Windows kullanıcı veri klasöründe saklanır:

```text
%APPDATA%\Ahmet Yusuf AI\ahmet-yusuf-ai.sqlite
```

Web önizleme modunda Electron köprüsü yoksa uygulama geçici olarak tarayıcı localStorage kullanır. Kalıcı üretim kullanımında Electron sürümü tercih edilmelidir.

## Telefona Direkt Kurulum - Android

Bu proje Android telefona kurulacak APK projesi olarak da hazırlanmıştır. Mobil paketleme Capacitor ile yapılır.

İlk kez Android klasörü oluşturmak için:

```bash
cd C:\CNC-Asistan\ahmet-yusuf-ai
npm run mobile:init
```

Uygulamayı güncel web build ile Android projesine kopyalamak için:

```bash
cd C:\CNC-Asistan\ahmet-yusuf-ai
npm run mobile:sync
```

Android Studio ile açmak için:

```bash
cd C:\CNC-Asistan\ahmet-yusuf-ai
npm run mobile:open
```

Komut satırından debug APK üretmek için:

```bash
cd C:\CNC-Asistan\ahmet-yusuf-ai\android
.\gradlew.bat assembleDebug
```

APK başarıyla derlenirse dosya burada oluşur:

```text
C:\CNC-Asistan\ahmet-yusuf-ai\android\app\build\outputs\apk\debug\app-debug.apk
```

Bu bilgisayarda APK derleme denemesi `JAVA_HOME is not set and no 'java' command could be found in your PATH` hatasıyla durdu. APK üretmek için Java JDK ve Android Studio/Android SDK kurulmalıdır.

### GitHub ile APK üretme

Bu projede `.github/workflows/android-apk.yml` dosyası vardır. Projeyi GitHub'a gönderince GitHub Actions otomatik olarak Android debug APK üretir.

GitHub'da APK almak için:

1. Projeyi GitHub reposuna yükleyin.
2. GitHub'da repo sayfasında `Actions` sekmesine girin.
3. `Android APK Build` workflow'unu açın.
4. İsterseniz `Run workflow` düğmesine basın veya `main/master` branch'e push yapın.
5. İş bitince sayfanın altındaki `Artifacts` bölümünden `ahmet-yusuf-ai-debug-apk` dosyasını indirin.

İndirilen zip içinde telefona kurulabilir debug APK bulunur.

Telefon sürümünde uygulama offline çalışır. Electron olmayan mobil/web ortamında veriler cihazın yerel tarayıcı depolamasında saklanır; Windows masaüstü sürümünde yerel SQLite kullanılır.

## Gizlilik

- Zorunlu internet bağlantısı yoktur.
- Online kimlik doğrulama yoktur.
- Supabase, Firebase veya harici bulut veritabanı yoktur.
- Online AI modu varsayılan olarak kapalıdır.
- AI için API anahtarı ileride eklenirse veri gönderimi kullanıcı onayına bağlı olmalıdır.

## Prisma

Prisma şeması `prisma/schema.prisma` içindedir. İstenirse `.env` dosyası oluşturulup aşağıdaki değer kullanılabilir:

```text
DATABASE_URL="file:./local-data/ahmet-yusuf-ai.sqlite"
```

Ardından:

```bash
npm run prisma:generate
npm run prisma:push
```
