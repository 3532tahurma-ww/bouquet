# Coin Ekonomisi: Harcamayı Emek ve Kayıp Hissiyle Bağlamak

Hedef: Coin harcamak keyifli olsun, ama sonunda "bir şey verdim, bir şey kaybettim" hissi bıraksın. Coin emekle kazanılır. Harcandığında o emeğin gittiği hissedilmeli.

---

## 1. Mevcut durum: Kaybetme hissi neden yok?

Kaynaklar: `js/app.js` (`COST`, `COIN_START`, `RECHARGE_PACKS`, `spend()`, cüzdan), `js/data/lines.js` (`GIFTS`, `GIFT_BIG`).

Hesap: 300 coin = 14,65 ₺. Buna göre 1 coin ≈ 4,9 kuruş ve normal bir dokunuş (`TAP_BASE` = 40 kuruş) ≈ **8 coin**. İlk 100 dokunuş 100 kuruş eder, yani dokunuş başına ≈ 20 coin.

| Şey | Coin | Dokunuş karşılığı | ₺ karşılığı |
|---|---|---|---|
| Mesaj | 40 | ~5 | 1,95 ₺ |
| 🌹 Gül | 10 | ~1 | 0,49 ₺ |
| 💍 Yüzük | 500 | ~61 | 24 ₺ |
| 📞 Sesli / dk | 800 | ~98 | 39 ₺ |
| 📹 Görüntülü / dk | 1000 | ~122 | 49 ₺ |
| Başlangıç bakiyesi | **5000** | **~610** | **244 ₺** |

Tap limitleri (300 dokunuş / 30 dk) ile 30 dakikalık dokunuş en fazla ≈ 2.450 coin eder. Bu da ≈ 3 dakikalık sesli aramaya denk gelir.

Bu tablodan çıkan sorunlar:

1. **Başlangıç bakiyesi çok yüksek.** 5000 coin 125 mesaj eder. Bedava gelen para "ev parası" (house money) gibi gevşek harcanır. Kullanıcı coin'in değerini öğrenmeden alışkanlık edinir.
2. **Fiyatların sırası ters.** Gül (10) mesajdan (40) ucuz, yüzük sadece 12,5 mesaj eder. Hediye konuşmaktan ucuz olunca "fedakârlık" anlamını kaybeder.
3. **Harcama sessiz.** `spend()` yalnızca sayıyı değiştiriyor. Görsel ya da işitsel bir "acı" anı yok.
4. **Coin ile emek arasında görünür bağ yok.** Kullanıcı "40 coin" görüyor, "5 dokunuşum" görmüyor. Coin, zaten ödeme acısını azaltmak için icat edilmiş bir soyutlama.
5. **Arama ücreti dakika başında tek darbe olarak kesiliyor.** Arada bir şey hissedilmiyor.
6. **Kazanma ile harcama simetrik değil.** Kazanmak yavaş ve emekli (dokunuş dokunuş). Harcamak ise tek dokunuşla anında ve izsiz. Bu asimetri doğru, ama harcama tarafı görünmez kaldığı için etkisini kaybediyor.

---

## 2. Ekonomik öneriler

### 2.1 Başlangıç bakiyesini düşür (5000 → 800–1000)
20–25 mesaj, ilk merakı karşılar ama kısa sürede cüzdana gitmeyi gerektirir. Kullanıcı coin'in değerini ilk günden emekle öğrenir. **Tek satırlık değişiklik, en büyük etki.**

### 2.2 Fiyat hiyerarşisini yeniden kur
Kural: Bir hediye, birkaç mesajdan daha "ağır" olmalı.

| Hediye | Şimdi | Öneri |
|---|---|---|
| 🌹 Gül | 10 | ~60 |
| ☕ Kahve | 20 | ~80 |
| 🍫 Çikolata | 30 | ~120 |
| 🧸 Ayıcık | 80 | ~250 |
| 💐 Buket | 150 | ~500 |
| 👙 İç çamaşırı | 200 | ~700 |
| 🧴 Parfüm | 250 | ~900 |
| 💍 Yüzük | 500 | ~2000 |

- `aff` değerleri de buna göre ölçeklenmeli. Yoksa sadece pahalılık artar, getiri artmaz ve kayıp anlamsızlaşır.
- `GIFT_BIG` (150) ve "istekli 30+" eşikleri yeni ölçeğe taşınmalı.
- `books.js` içindeki tablolar `GIFTS` üzerinden üretiliyor, kendiliğinden güncellenir.

### 2.3 Azalan getiri
Aynı karaktere kısa sürede aynı hediye gidince yakınlık getirisi düşsün (×1 → ×0,6 → ×0,35, zamanla toparlansın). "Spam hediye" stratejisi biter, her harcama bir **karar** olur. Karar vermek de emektir.

### 2.4 Fırsat maliyetini görünür kıl
Coin kıt olunca karakterler arasında seçim yapmak gerekir: "Bu yüzüğü X'e alırsam Y'yi 2 gün arayamam." Kıtlığın kendisi kayıp hissi üretir. 2.1 ile birlikte bu kendiliğinden ortaya çıkar.

### 2.5 Bakım maliyeti (yumuşak)
Uzun süre ilgilenilmeyen karakterde yakınlık yavaşça erisin, ama sıfıra değil, bir taban seviyeye kadar. Yatırım yapılmış ilişkiyi kaybetme korkusu (sunk cost) harcamayı anlamlı kılar. Sert tutulursa sıkıntıya dönüşür, doz önemli.

### 2.6 Cüzdan gelirine günlük tavan
Mevcut limitler (90/5 dk, 150/10 dk, 300/30 dk) iyi, ama sonsuz tekrar edilebiliyor. Günlük bir tavan (ör. 1500 dokunuş) coin'i gerçekten kıt kaynak yapar. Bugün harcanan yarına kadar geri gelmez.

### 2.7 Büyük paket bonuslarını gözden geçir
Büyük paketler birim başına coin'i ucuzlatır. Çok coin birikince tek tek harcamalar önemsizleşir. Ya bonusları küçült ya da büyük paketleri cüzdan için gerçekten zorlu tut. 250.000 coin'lik paketin mevcut tap hızıyla ne kadar sürede alınabildiğini ölç.

### 2.8 Mesaj fiyatını uzunluğa bağlamayı düşün (opsiyonel) — *yeni*
Sabit 40 coin, tek kelimelik "ok" mesajını da aynı fiyata satıyor. Böylece kısa mesaj "israf" gibi hissedilir. Kullanıcı düşünerek ve dolu mesajlar yazmaya yönelir. Alternatif olarak, fiyatı sabit tutup kısa mesajları sohbet akışı için ucuz bırakmak da savunulabilir. Önce oyun hissinde test edilmeli.

### 2.9 Arama öncesi bütçe önizlemesi — *yeni*
Arama başlamadan önce: `Bakiyenle en fazla 4 dk konuşabilirsin`. Kullanıcı aramaya girmeden kaybın sınırını görür. Arama sırasında her dakika bu bütçeden düşer.

---

## 3. Psikolojik öneriler

### 3.1 Coin'i emeğe geri bağla (en güçlü araç)
Uygulamalar genelde ödeme acısını azaltmak için coin'i paradan koparır. Burada tam tersini yap:
- Hediye sayfasında her fiyatın altında: `🌹 60 · ≈ 7 dokunuş`
- Mesaj kutusu: `Mesaj yaz… (40 coin ≈ 5 dokunuş)`
- Arama ekranı: `800/dk ≈ 98 dokunuş`

Dokunuş birimi ₺'den daha etkili, çünkü kullanıcının **kendi parmağıyla yaşadığı** bir emek. Oran, kullanıcının o anki `tapInfo().after` değerinden hesaplanabilir. Böylece gelişim aldıkça fiyatlar "dokunuş" cinsinden ucuzlar, bu da gelişimlere anlam katar.

### 3.2 Harcama anını hissettir
- Bakiye bir anda değişmesin, 0,4–0,6 sn içinde geri sayarak düşsün (tick-down).
- Bakiyenin yanından kırmızı `−40` süzülüp kaybolsun.
- Coin rozeti kısa bir sarsılma ya da ezilme animasyonu yapsın.
- Pahalı harcamalarda (≥ 500) coin'ler rozetten karaktere doğru uçsun. Paranın **gittiği** görülür.

### 3.3 Pahalı işlemlerde basılı tutarak onay
Eşik üstü hediyelerde tek dokunuş yerine 1–1,5 sn basılı tutmak gereksin, bu sırada bir halka dolsun. Bedensel çaba gerektiren onay, harcamayı "kendi elimle verdim" hissine çevirir.

### 3.4 Göreli eşik: bakiyeye oranla acı — *yeni*
Sabit eşik yerine bakiyeye oran kullan: **bakiyenin %25'inden fazlasını** götüren her harcama basılı tutma ister ve daha güçlü animasyon alır. 500 coin, 50.000 bakiyesi olana önemsiz gelir, 800 bakiyesi olana ise ciddi. Acı, kullanıcının gerçek kaybına göre ölçeklenir.

### 3.5 Aramada taksimetre etkisi
Ücret yine dakika başında kesilsin, ama ekranda **saniye saniye artan** bir "harcanan" sayacı olsun: `🪙 −347`. Taksimetre, bilinen en güçlü ödeme acısı tetikleyicilerinden biri. Kalan süre 1 dakikanın altına inince sayaç sarı, 30 saniyenin altına inince kırmızı olsun.

### 3.6 Bakiyeyi birimlerle göster
`320 coin` yerine `8 mesajın kaldı`. Somut ve sayılabilir birimler kaybı netleştirir. Bakiye 10 mesajın altına inince rozet renk değiştirsin.

### 3.7 Bakiye kilometre taşları — *yeni*
Bir yüklemeden sonra bakiyenin yarısı ve dörtte üçü harcandığında küçük, sakin bir bildirim çıksın: `Son yüklemenin yarısı gitti`. Bu bir uyarı değil, farkındalık anı. Tutarın kendisinden çok, "bir şeyin eridiği" hissedilir.

### 3.8 Zihinsel muhasebe: karakter başına harcama
`state.spentBy` zaten tutuluyor. Profilde şöyle bir satır olsun: `Ona toplam 4.820 coin harcadın ≈ 590 dokunuş`. Harcama birikimli olarak hissedilir, ilişki de "yatırım" olarak algılanır (2.5 ile güçlenir).

### 3.9 Oturum ya da gün özeti
Gün değişince ya da uygulamaya dönülünce kısa bir özet: `Dün 1.240 coin harcadın · 151 dokunuş · en çok: Elif`. Kumarhanelerin özellikle göstermediği şey bu. Kaybı bilinçli hale getirir.

### 3.10 Coin geçmişini anlamlı yap
`pageCoins` şu an düz bir liste. Gün bazında gruplama, günlük net (+/−) ve basit bir gelir/gider çubuğu eklenirse "nereye gitti bu kadar coin?" anı yaşanır.

### 3.11 Emekle kazanılan ile hediye coin'i ayır (opsiyonel)
Başlangıç coin'leri gri, cüzdandan yüklenenler altın renkte görünsün. Önce gri coin harcansın. Altın coin'e geçildiği an kullanıcı fark eder: "Artık kendi emeğimi harcıyorum."

### 3.12 Ses: harcamanın ve kazanmanın farklı tınısı — *yeni*
Kazanırken hafif ve tatlı bir "tık", harcarken daha tok ve aşağı doğru inen bir "düşme" sesi çalsın. Kulak, göz fark etmese bile kaybı kaydeder. Ses kapatılabilir olmalı.

### 3.13 Geri dönüşsüzlüğü vurgula
Hediye gönderildikten sonra hediye kartı karaktere geçsin ve tıklanamaz hale gelsin. Onay penceresi değil, ton: "gitti, artık onun".

### 3.14 Kendi bütçeni koy — *yeni*
Ayarlarda opsiyonel bir günlük harcama bütçesi olsun. Aşılınca harcama engellenmesin, ama coin rozeti "bütçe aşıldı" durumuna geçsin. Kullanıcı kendi koyduğu sınırı aştığında kayıp hissi en güçlü haliyle ortaya çıkar, çünkü "kendime söz vermiştim" duygusu eklenir.

---

## 4. Getiri tarafı: Kayıp "güzel" kalsın — *yeni bölüm*

Kayıp hissi ancak karşılığında değerli bir şey alınınca "güzel ama acıttı" olur. Sadece pahalılaştırmak "boşa gitti" hissi doğurur ve kullanıcıyı uzaklaştırır.

### 4.1 Karakter harcamayı hatırlasın
Pahalı hediyeler `mem` içine yazılsın ve karakter ileride ona atıf yapsın: "Geçen hafta aldığın parfümü sürdüm bugün 🥰". Harcama tek seferlik bir an olmaktan çıkıp kalıcı bir hikâye parçası olur. Kullanıcı "o coin'ler gitti ama iz bıraktı" hisseder.

### 4.2 Hediye vitrini
`state.gifts` verisiyle karakter profilinde aldığı hediyeler sergilensin (en pahalısı en önde). Harcanan coin görünür bir "eser"e dönüşür.

### 4.3 Tepki hediyenin ağırlığıyla orantılı olsun
2000 coin'lik yüzüğe verilen tepki, 60 coin'lik güle verilenle aynı uzunlukta ve tonda olmamalı. Pahalı hediyeler için özel, daha uzun ve tekrar etmeyen tepki havuzları yaz. Fiyat arttıkça anın büyüklüğü de artmalı.

### 4.4 Arama sonrası anı
Arama bitince sohbete sadece "süre / harcanan" değil, karakterin o aramadan aklında kalan bir cümle de düşsün. Harcanan dakikaların bir karşılığı kalır.

---

## 5. Sınırlar: Neyi yapmamalı?

- **Sürtünmeyi sadece pahalı işlemlere koy.** Mesaj gibi sık işlemler hızlı kalmalı, yoksa sohbet akışı bozulur. Basılı tutma ve güçlü animasyonlar eşik üstü işlemlere özel olsun.
- **Bu öneriler harcamayı bilinçli kılar, harcamaya itmez.** FOMO, sahte indirim ve süreli teklif gibi şeyler bu hedefle çelişir, uzak durulmalı.
- **Bakım maliyeti (2.5) ve günlük tavan (2.6) en son eklenmeli,** önceki değişikliklerin etkisi görüldükten sonra. Ekonomiyi aynı anda her yönden sıkıştırmak hangi değişikliğin ne yaptığını görmeyi imkânsızlaştırır.

---

## 6. Öncelik sırası (etki / emek)

| # | Öneri | Bölüm | Emek |
|---|---|---|---|
| 1 | Başlangıç bakiyesini düşür | 2.1 | Çok düşük |
| 2 | Hediye fiyatlarını yeniden ölçekle | 2.2 | Düşük |
| 3 | Fiyatların yanına "≈ N dokunuş" | 3.1 | Düşük |
| 4 | Bakiye tick-down ve `−N` animasyonu | 3.2 | Düşük |
| 5 | Aramada canlı harcanan sayacı ve bütçe önizlemesi | 3.5, 2.9 | Orta |
| 6 | "N mesajın kaldı" ve karakter başına harcama | 3.6, 3.8 | Düşük |
| 7 | Pahalı hediye tepkileri ve karakterin hatırlaması | 4.1, 4.3 | Orta |
| 8 | Göreli eşikle basılı tutma | 3.3, 3.4 | Orta |
| 9 | Azalan getiri, günlük özet, kilometre taşları | 2.3, 3.9, 3.7 | Orta |
| 10 | Hediye vitrini, ses, coin geçmişi iyileştirmesi | 4.2, 3.12, 3.10 | Orta |
| 11 | Bakım maliyeti, günlük cüzdan tavanı, kişisel bütçe | 2.5, 2.6, 3.14 | Orta (dengeleme gerektirir) |

---

## 7. Cüzdan: Tıklama dışında kazanç yolları

### 7.1 Temel ilke: Paranın nereden geldiği, nasıl harcanacağını belirler

Davranışsal ekonomide **zihinsel muhasebe** (mental accounting, Thaler) şunu söyler: İnsanlar parayı tek bir havuz olarak görmez. Her parayı geldiği yere göre ayrı bir "hesaba" koyar ve her hesabı farklı bir özenle harcar.

| Paranın kaynağı | Zihindeki hesap | Harcama davranışı |
|---|---|---|
| Emekle, zorlukla kazanılan | "Alın teri" | Özenli, harcarken acıtır |
| Beklenmedik, şansla gelen | "Ev parası" (house money) | Gevşek, kolay harcanır |
| Pasif, kendiliğinden gelen | "Cep harçlığı" | Orta, zamanla değersizleşir |
| Biriktirilmiş, büyüyen | "Birikim" | Dokunmak istenmez, harcarken en çok acıtır |

Bu yüzden asıl soru şu: "Hangi kazanç yolu kullanıcıyı kazandığı coin'i **alın teri** ya da **birikim** hesabına koymaya iter?" Şans ve bedava kaynaklı kazanç, bu dokümanın hedefini doğrudan baltalar.

Destekleyen diğer etkiler:
- **Emek gerekçelendirmesi (effort justification):** Bir şey için ne kadar emek verilirse, ona o kadar değer biçilir.
- **Emek sezgisi (effort heuristic):** İnsanlar zor kazanılan parayı daha değerli algılar ve daha temkinli harcar.
- **Sahiplenme etkisi (endowment):** Elde tutulan ve "benim" olan şeyden vazgeçmek, onu edinmekten daha çok acıtır. Biriktirme mekanikleri bu etkiyi büyütür.
- **Zaman bir maliyettir:** Bekleyerek kazanılan para, zamanın karşılığı olarak algılanır. Ama bekleme aktif bir emek değilse etkisi zayıflar.

### 7.2 Kazanç yolları ve psikolojik muhasebesi

Her öneri beş açıdan değerlendirildi: **emek hissi**, **zihindeki hesap**, **harcarken acı** (bu dokümanın hedefi), **sıkıcılık riski** ve **istismar riski** (sonsuz tekrar, makro, kolay yol).

#### A. Vardiya / mesai (zaman + dönüş zorunluluğu)
Kullanıcı bir "işe" başlar (ör. kafede garsonluk, 2 saat). Süre bitince maaşını almak için uygulamaya dönmesi gerekir. Vardiya sırasında kısa olaylar çıkar: "müşteri geldi, 30 sn içinde siparişi seç". Kaçırılan olay maaştan kesinti yapar.

- **Emek hissi:** Orta–yüksek. Zaman ve dikkat harcanıyor.
- **Hesap:** Alın teri. "2 saat çalıştım" net bir referans noktası.
- **Harcarken acı:** Yüksek. Coin artık "saat" cinsinden düşünülebilir: "Bu arama yarım mesaime mal oldu."
- **Sıkıcılık riski:** Düşük–orta. Olaylar çeşitlenirse.
- **İstismar riski:** Düşük. Zaman sınırı doğal bir tavan.

#### B. Beceri gerektiren mini işler
Kısa, gerçek bir işi andıran oyunlar: sipariş fişini doğru eşleştirme, kasada para üstü hesaplama, kısa bir metni hatasız yazma (veri girişi), çiçekçide buket dizme. Kazanç, performansa bağlıdır.

- **Emek hissi:** Yüksek. Beceri ve dikkat isteniyor. Hata yapınca kazanç düşüyor.
- **Hesap:** Alın teri, hatta "hak edilmiş para". Yetkinlik hissi sahiplenmeyi artırır.
- **Harcarken acı:** Yüksek. "O 3 mükemmel turu bunun için mi oynadım?"
- **Sıkıcılık riski:** Orta. Az çeşit varsa tekrar yorar. Bu kısmen istenen bir şey (iş gibi hissettirmesi), ama dozu kaçmamalı.
- **İstismar riski:** Düşük–orta. Günlük tur sınırı ya da azalan getiri gerekir.
- **Dikkat:** Mini oyun **çok eğlenceli** olursa kazanç "ödül" hesabına kayar ve acı azalır. İdeal ton: "keyifli bir iş", "oyun" değil.

#### C. Sipariş panosu (freelance işler)
Panoda farklı işler listelenir: ücret, süre ve zorluk farklı. "Hızlı ama düşük ücretli" ya da "uzun ama iyi ücretli". Kullanıcı seçer, kabul eder ve tamamlar (A ya da B mekaniğiyle). Pano belli aralıklarla yenilenir.

- **Emek hissi:** Yüksek. Seçim yapmak da bir emek ve sorumluluk.
- **Hesap:** Alın teri. Seçilen iş "benim kararım", sahiplenme yüksek.
- **Harcarken acı:** Yüksek. Kullanıcı coin'i belli bir işle eşleştirir: "Bu yüzük = o uzun düğün siparişi."
- **Sıkıcılık riski:** Düşük. Çeşitlilik doğal olarak gelir.
- **İstismar riski:** Düşük. Pano yenilenme hızı tavanı belirler.
- **Not:** Bu yapı A ve B'yi tek bir çatı altında toplar. Mevcut tap mekaniği de panoda "basit iş" olarak kalabilir.

#### D. Birikim faizi (harcamamanın ödülü)
Cüzdandaki ₺ (ya da coin), belli bir süre dokunulmadan kalırsa küçük bir faiz kazanır (ör. günlük %1, tavanlı). Faiz yalnızca **harcanmamış** bakiyeye işler.

- **Emek hissi:** Düşük. Ama kazanç için değil, **harcamayı pahalılaştırmak** için var.
- **Hesap:** Birikim. Bu hesaptan para çıkmak en çok acıtır.
- **Harcarken acı:** Çok yüksek. Her harcama hem şimdiki coin'i hem de gelecekteki faizi götürür (fırsat maliyeti somutlaşır). Ekranda "Bu harcama yarınki faizinden 12 coin götürür" yazabilir.
- **Sıkıcılık riski:** Yok, pasif çalışır.
- **İstismar riski:** Orta. Tavan ve düşük oran şart, yoksa en iyi strateji "hiç harcamamak" olur.
- **Önem:** Bu bölümün en güçlü önerisi. Kazanç yolu olmanın ötesinde, harcama anına doğrudan bir kayıp ekler.

#### E. Günlük maaş / giriş ödülü (sınırlı kullan)
Her gün uygulamaya girince küçük ve sabit bir miktar gelir.

- **Emek hissi:** Çok düşük.
- **Hesap:** Cep harçlığı / ev parası.
- **Harcarken acı:** Düşük. Bedava gelen kolay gider.
- **Öneri:** Ya hiç olmasın ya da çok küçük kalsın (ör. 2–3 mesajlık). Asıl kazanç emekle gelmeli. Bir alternatif: girişte para değil, "bugünün sipariş panosu" açılsın. Ödül, iş fırsatının kendisi olur.

#### F. Şans çarkı / sandık / ganimet kutusu (önerilmez)
- **Hesap:** Ev parası, en gevşek harcanan para türü.
- **Harcarken acı:** Çok düşük. "Zaten şansla geldi."
- **Ek zarar:** Değişken ödül (variable reward) kumar döngüsü yaratır. Kullanıcıyı harcamanın değil, çevirmenin peşine düşürür.
- **Sonuç:** Bu dokümanın hedefine doğrudan zıt. Eklenmemeli.

#### G. Eşya satma / takas
Kullanıcı cüzdan gelişimlerini ya da kozmetik eşyaları yarı fiyatına geri satabilir.

- **Emek hissi:** Düşük.
- **Hesap:** Kayıp. Satış, alış fiyatının altında olduğu için "zarar ederek nakde çevirdim" duygusu yaratır.
- **Harcarken acı:** Dolaylı olarak artar. Kullanıcı satın alırken "geri satarsam yarısını kaybederim" diye düşünür.
- **Öneri:** Küçük bir ek mekanik olarak kalabilir, ana kazanç yolu olmamalı.

### 7.3 Karşılaştırma tablosu

| Yol | Emek | Hesap | Harcarken acı | Sıkıcılık | İstismar | Öneri |
|---|---|---|---|---|---|---|
| Tıklama (mevcut) | Orta | Alın teri | Orta | Yüksek | Orta | Panoda "basit iş" olarak kalsın |
| A. Vardiya | Orta–yüksek | Alın teri | Yüksek | Düşük–orta | Düşük | ✅ Ana yol |
| B. Beceri işleri | Yüksek | Alın teri | Yüksek | Orta | Düşük–orta | ✅ Ana yol |
| C. Sipariş panosu | Yüksek | Alın teri | Yüksek | Düşük | Düşük | ✅ Çatı yapı |
| D. Birikim faizi | Düşük | Birikim | Çok yüksek | Yok | Orta | ✅ Tavanlı ek |
| E. Günlük maaş | Çok düşük | Ev parası | Düşük | Yok | Düşük | ⚠️ Çok küçük ya da hiç |
| F. Şans çarkı | Yok | Ev parası | Çok düşük | Düşük | Yüksek | ❌ Eklenmemeli |
| G. Geri satma | Düşük | Kayıp | Dolaylı artış | Yok | Düşük | ➖ Küçük ek |

### 7.4 Birleştirici birim: "emek dakikası"

Kazanç yolları çoğalınca 3.1'deki "≈ N dokunuş" birimi yetersiz kalır. Yerine kullanıcının **kendi saatlik ücreti** üzerinden hesaplanan bir birim önerilir:

- Uygulama, kullanıcının son 7 gündeki kazancını harcanan emek süresine böler: `ortalama ücret = 180 coin / emek dakikası`.
- Bütün fiyatlar bu birimle gösterilir: `💍 2000 · ≈ 11 dk emek`, `📞 800/dk · ≈ 4,5 dk emek`.
- Böylece kullanıcı her harcamayı **kendi hayatından bir süreyle** karşılaştırır. Psikolojide "zaman bilinci" (time-money priming) olarak bilinen etki, insanları harcarken daha temkinli yapar.
- Kullanıcı becerisini geliştirdikçe ücreti artar ve fiyatlar "emek dakikası" olarak ucuzlar. İlerleme hissi de buradan gelir.

### 7.5 Kazanırken emeği görünür kıl

Harcamanın acıtması için kazancın da **hissedilmesi** gerekir:
- Her iş bitince kısa bir "maaş bordrosu": süre, başarı, kesinti, net kazanç.
- Cüzdanda bir "bu hafta çalıştığın süre" sayacı olsun.
- Coin geçmişinde (3.10) yüklemelerin yanında kaynağı yazsın: `+1.200 · Düğün buketi siparişi (14 dk)`. Kullanıcı coin'i hangi işten kazandığını görür ve harcarken bu bağı hatırlar.

### 7.6 Önerilen kurgu (öncelik sırasıyla)

1. **Sipariş panosu (C)**: Mevcut tıklama "basit iş" olarak buraya taşınır.
2. **İlk beceri işi (B)**: Uygulamanın temasına uygun olarak "buket dizme" (Bouquet). Sonra bir iki tane daha.
3. **Kazanç kaynağının geçmişte görünmesi ve maaş bordrosu (7.5)**.
4. **Birikim faizi (D)**: Düşük oranlı ve tavanlı.
5. **Emek dakikası birimi (7.4)**: 3.1'in yerine geçer.
6. **Vardiya (A)**: Zaman ve dönüş döngüsü eklenmek istenirse.
7. Günlük maaş (E) yalnızca çok küçük tutulursa. Şans çarkı (F) hiç eklenmez.

---

## 8. Sıkıcı işler: Coin'in değerini sıkıcılıkla yükseltmek

### 8.1 Neden sıkıcılık işe yarar?

- **Hoş olmayan emek, değeri en çok artıran emektir.** Emek gerekçelendirmesi üzerine yapılan klasik deneylerde (Aronson & Mills), bir şeye ulaşmak için **nahoş** bir süreçten geçen insanlar ona, kolay ulaşanlardan çok daha fazla değer biçmiştir. Zihin, katlanılan sıkıntıyı "buna değmeliydi" diye haklı çıkarır.
- **Eğlenceli iş, ödüldür. Sıkıcı iş, emektir.** Mini oyun eğlenceliyse kazanılan coin "oyundan çıkan ödül" hesabına girer. Sıkıcı işten gelen coin ise "katlandığım şeyin karşılığı" olur. Harcarken acıtan, ikincisidir.
- **Sıkıcılık, zamanı uzun hissettirir.** Aynı 5 dakika sıkıcı bir işte 10 dakika gibi hissedilir. Kullanıcı coin'i daha "pahalıya" kazandığını düşünür.
- **"Buna tekrar katlanmak istemiyorum" etkisi.** Harcama anında kullanıcı, coin'i geri kazanmak için yapacağı sıkıcı işi hatırlar. Bu, kayıp hissini geleceğe de taşır: harcanan şey sadece coin değil, **önümdeki sıkıcı yarım saat**tir.

### 8.2 Sıkıcı iş önerileri

#### 8.2.1 Veri girişi (kopyalama)
Ekranda bir fatura, sipariş fişi ya da adres satırı görünür. Kullanıcı bunu kutuya **harfi harfine** yazar. Yapıştırma kapalı. Tek bir harf hatası olursa satır kabul edilmez ve baştan yazılır.
- Sıkıcılığın kaynağı: Anlamsız ve dikkat isteyen tekrar.
- Ücret: Satır başına küçük ve sabit.
- Hile önlemi: Metin görsel olarak gösterilir (seçilemez), her seferinde rastgele üretilir.

#### 8.2.2 Envanter sayımı
Bir rafta karışık çiçekler, vazolar, kurdeleler görünür. "Kaç tane sarı lale var?" Yanlış sayı girilirse o raf baştan sayılır.
- Sıkıcılığın kaynağı: Göz yoran, yavaş, tekrarlayan dikkat.
- Ücret: Raf başına. Zor raflar biraz daha iyi öder.
- Hile önlemi: Her raf rastgele dizilir.

#### 8.2.3 Ayıklama / sınıflandırma
Bir sepetten çiçekler tek tek gelir. Kullanıcı her birini doğru kutuya sürükler (renk, tür ya da tazelik). Bir sepette 40–60 çiçek olur. Ücret yalnızca sepet bitince verilir.
- Sıkıcılığın kaynağı: Aynı hareketi onlarca kez yapmak.
- Ücret: Sepet sonunda toplu. Yarıda bırakılırsa ödeme olmaz.
- Hile önlemi: Kutuların yeri her sepette değişir.

#### 8.2.4 Fiş karşılaştırma
Yan yana iki uzun liste (sipariş ve teslimat). Kullanıcı aradaki 1–3 farkı bulup işaretler.
- Sıkıcılığın kaynağı: Satır satır, yavaş tarama.
- Ücret: Doğru bulunan fark başına. Yanlış işaret ücretten düşer.

#### 8.2.5 Paketleme bandı
Her paket için aynı adımlar sırayla yapılır: kutuyu seç → kâğıdı sar → kurdeleyi bağla → etiketi yapıştır. Bir vardiya 20 paket. Sıra şaşarsa o paket iptal olur.
- Sıkıcılığın kaynağı: Fabrika bandı monotonluğu.
- Ücret: Paket başına, vardiya sonunda toplu.

#### 8.2.6 Ritim mesaisi (tıklamanın sıkıcı hali)
Mevcut tıklamanın yerine ya da yanına: Bir metronom atar. Yalnızca **vuruşa denk gelen** dokunuşlar sayılır. Erken ya da geç dokunuş sayılmaz. Hızlı dokunmak işe yaramaz, sabırla ritme uymak gerekir.
- Sıkıcılığın kaynağı: Mekanik bekleme ve tekrar. Makro ile hızlı tıklamanın da önüne geçer.
- Ücret: Mevcut tap oranıyla aynı ya da biraz yüksek.

#### 8.2.7 Bekleme kuyruğu (nöbet)
"Kasada nöbet": Ekran açık kalır, ilerleme çubuğu yavaşça dolar. Rastgele aralıklarla bir "müşteri geldi" düğmesi çıkar, 5 saniye içinde basılmazsa o dakikanın ücreti yanar. Sekme arka plana alınırsa çubuk durur.
- Sıkıcılığın kaynağı: Hiçbir şey yapmadan ama dikkatli beklemek. Gerçek mesainin en sıkıcı kısmı.
- Ücret: Dakika başına düşük ama süreklilik ödüllendirilir.
- Hile önlemi: Düğmenin yeri rastgele, uygulama odakta değilse ilerleme yok.

#### 8.2.8 Form doldurma (bürokrasi)
Her sipariş için aynı form doldurulur: müşteri adı, adres, ürün kodu, adet, teslim saati. Bilgiler bir fişten okunur. Bir alan yanlışsa form "reddedildi" olarak geri gelir.
- Sıkıcılığın kaynağı: Tekrar eden alanlar, reddedilme.
- Ücret: Form başına.

### 8.3 Sıkıcılığı artıran ek kurallar

- **Dikkat kontrolü:** Uzun işlerde rastgele bir "kontrol sorusu" çıkar ("Son paketin kurdelesi ne renkti?"). Yanlış cevap o turun ücretini yarıya indirir. Otomatik ya da dalgın çalışmayı cezalandırır.
- **Toplu ödeme:** Ücret iş bitince tek seferde verilir. Yarıda bırakılan iş ödeme almaz. "Bu kadar uğraştım, bitirmem lazım" duygusu emek hissini derinleştirir.
- **Gecikmeli maaş:** Büyük işlerin ücreti hemen değil, birkaç saat sonra (ya da ertesi gün) "hesaba geçer". Beklemek de emeğe eklenir. Kazanılan coin'in geç gelmesi, onu daha değerli kılar.
- **Brüt / net:** Bordroda brüt ücretten "vergi" ve "komisyon" düşülür: `Brüt 1.000 · Kesinti −220 · Net 780`. Kayıp hissi daha kazanırken başlar ve net coin daha kıt görünür.
- **Hata = baştan:** Sıkıcı işlerde hatanın cezası kısmi kesinti değil, o birimin tekrarı olsun. Kullanıcı bir hatanın kendisine kaç dakikaya mal olduğunu hisseder.

### 8.4 Sıkıcılık primi: Seçim kullanıcıda

Gerçek ekonomideki **telafi edici ücret farkı** (compensating wage differential) mantığı uygulanır: Sıkıcı ve nahoş işler daha iyi öder. Sipariş panosunda (7.2 C) bu açıkça görünsün:

| İş | Keyif | Süre | Ücret / dk |
|---|---|---|---|
| Buket dizme (beceri) | Yüksek | 3 dk | 100 coin |
| Envanter sayımı | Düşük | 6 dk | 140 coin |
| Veri girişi | Çok düşük | 8 dk | 170 coin |
| Kasada nöbet | Çok düşük | 15 dk | 120 coin |

Bu yapı iki işe yarar:
1. Kullanıcı sıkıcı işi **kendisi seçer**. Seçilen sıkıntı dayatılan sıkıntıdan daha çok sahiplenilir ve terk ettirmez.
2. Coin hangi yoldan gelirse gelsin kullanıcı şunu bilir: "Hızlı coin istiyorsam sıkıcı işe katlanmam lazım." Coin'in değeri sıkıntıyla ölçülür hale gelir.

### 8.5 Muhasebe: Sıkıcı işlerin psikolojik bilançosu

| Kalem | Etki |
|---|---|
| ➕ Coin'e biçilen değer | Çok yüksek (nahoş emek + uzayan zaman hissi) |
| ➕ Harcarken acı | Çok yüksek ("buna tekrar katlanmak istemiyorum") |
| ➕ Zihindeki hesap | Kesin olarak "alın teri" |
| ➕ Hile ve makroya direnç | Yüksek (rastgelelik + dikkat kontrolü) |
| ➖ Terk riski | Yüksek. Sıkıcılık tek yol olursa kullanıcı uygulamayı bırakır |
| ➖ Hayal kırıklığı | Hata = baştan kuralı fazla sert olursa öfkeye dönüşür |
| ➖ Ödüle karşı küsme | Kazanılan coin'in karşılığı (sohbet, tepki, anı) zayıfsa "bu kadar uğraş boşa" hissi doğar |

**Denge kuralları:**
- Sıkıcı işler **tek yol olmamalı**, en iyi ödeyen yol olmalı. Keyifli ama düşük ücretli seçenek her zaman dursun (8.4).
- Bir sıkıcı işin tek turu 5–10 dakikayı geçmesin. Uzun mesai, kısa turların toplamı olsun. Böylece her tur bir "bitirdim" anıyla kapanır.
- Bölüm 4'teki getiri önerileri (karakterin hatırlaması, hediye vitrini, büyük tepkiler) burada **zorunlu** hale gelir. Sıkıntıyla kazanılan coin, ancak güçlü bir karşılıkla harcanırsa "acıttı ama değdi" olur.

### 8.6 Önerilen sıra

1. **Ritim mesaisi (8.2.6)**: Mevcut tıklamayı dönüştürür, en az emekle.
2. **Brüt/net bordro ve toplu ödeme (8.3)**: Var olan kazanca hemen uygulanabilir.
3. **Veri girişi (8.2.1)**: Basit arayüz, güçlü etki.
4. **Sipariş panosunda sıkıcılık primi (8.4)**: 7.2 C ile birlikte.
5. **Envanter sayımı ve ayıklama (8.2.2, 8.2.3)**: Temaya uygun, çizim gerektirir.
6. **Kasada nöbet, dikkat kontrolü, gecikmeli maaş (8.2.7, 8.3)**: Dengeyi gördükten sonra.
