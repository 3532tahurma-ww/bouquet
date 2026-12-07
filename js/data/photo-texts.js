/*
 * 📸 Metin fotoğraflar: sohbette karakter resim yerine anlatımlı bir "fotoğraf" atar (CarmenFans gibi).
 * kinds: tür (istekte geçen kelime → tür), shots: türün kareleri (lv 1 giyinik / iç çamaşırı, 2 üstsüz / açık, 3 çıplak / açık seçik),
 * pl: karenin çekilebileceği mekanlar (yoksa türün şartına uyan her mekan),
 * places: mekan + dekor cümleleri (tags: ayna, su, dis), body: bedenine göre eklenen cümleler, lead: fotoğraftan önceki mesajı (kişiliğe göre).
 * Seviye: yakınlık + kişilik (Horny +30, Romantik −10) + mutluysa 10 → 75+ 🔥🔥🔥, 40+ 🔥🔥, altı 🔥.
 * İstenen tür seviyeden açıksa daha hafif bir tür gönderir ("soft" mesajıyla); reddetmez.
 * boob / butt: kare sadece bu göğüs / kalça ölçüsündeki karakterlere çıkar.
 * Jetonlar: {göğüs} C cup, {gs} göğüs sıfatı (minicik…iri), {kalça} dolgun, {ks} kalça sıfatı (küçük…kocaman), {saç} sarı, {ten} buğday, {göz} yeşil, {boy} 168 cm, {yer} mekan ("mutfak masasında"). Boş kalan jeton silinir.
 */
window.PHOTO_TXT = {
  kinds: {
    ayna: { ic: '🪞', n: 'Ayna', re: 'ayna|aynada|selfie', req: 'ayna' },
    ic: { ic: '👙', n: 'İç çamaşırı', re: 'sütyen|sutyen|külot|kulot|tanga|iç çamaşır|ic camasir|jartiyer|dantel|lingerie|korse|babydoll' },
    gogus: { ic: '🍒', n: 'Göğüs', re: 'meme|göğüs|gogus|boob|tit|frikik|dekolte' },
    kalca: { ic: '🍑', n: 'Kalça', re: 'kalça|kalca|popo|göt|got|kıç|kic|ass|arkadan' },
    ciplak: { ic: '🔞', n: 'Çıplak', re: 'çıplak|ciplak|nude|soyun|üstsüz|ustsuz|hiçbir şey giymeden|kıyafetsiz' },
    vajina: { ic: '🌸', n: 'Bacak arası', re: 'amcık|amcik|vajina|pussy|bacak ara|bacaklarının ara|aşağısı|asagisi' },
    bacak: { ic: '🦵', n: 'Bacak ve ayak', re: 'bacak|ayak|çorap|corap|topuklu|külotlu çorap|file çorap' },
    dus: { ic: '🚿', n: 'Duş ve küvet', re: 'duş|dus|banyo|küvet|kuvet|ıslak|islak|köpük', req: 'su' },
    kiyafet: { ic: '👗', n: 'Kıyafet', re: 'kıyafet|kiyafet|elbise|etek|kombin|ne giydin|ne giyiyorsun|üstündeki|ustundeki' },
    yuz: { ic: '💋', n: 'Yüz ve dudak', re: 'yüz|yuz|surat|dudak|gülüş|gulus|gözlerin|gozlerin|yüzünü' }
  },
  shots: {
    ayna: [
      { lv: 1, t: 'Aynada sütyenimle poz verdim', d: 'Telefonu göğüs hizasında tuttum, sütyenimin dantelleri ekranın yarısını kaplıyor; diğer elimle saçımı ensemden topladım.' },
      { lv: 1, t: 'Boy aynasında baştan aşağı ben', d: 'Bir bacağımı hafifçe büktüm, kalçamı yana verdim; üstümde sadece bol bir tişört var, altından külotumun kenarı görünüyor.' },
      { lv: 1, t: 'Aynaya yan dönüp çektim', d: 'Yan durdum, karnımı içeri çektim; {bel} belimden kalçama inen kıvrım aynada tam ortada kaldı.' },
      { lv: 2, t: '{gs} göğüslerimi gösterdiğim ayna karşısında fotom', d: 'Sütyenimi yere bıraktım, bir elimle telefonu tutup diğer kolumu göğüslerimin altından geçirdim; meme uçlarım kolumun üstünden taşıyor.' },
      { lv: 2, t: 'Aynada arkamı döndüm', d: 'Omzumun üstünden aynaya baktım, tangam kalçamın arasında kaybolmuş; sırtımdaki çukura ışık düşüyor.' },
      { lv: 3, t: 'Aynada çırılçıplak, filtresiz', d: 'Hiçbir şey giymeden aynanın tam karşısına geçtim, ayaklarım omuz genişliğinde açık; telefon yüzümün yarısını kapatıyor, gerisini kapatmadım.' },
      { lv: 3, t: 'Ayna önünde dizlerimin üstünde', d: 'Aynanın önünde dizlerimin üstüne çöktüm, bacaklarımı araladım; aynada hem yüzümü hem bacaklarımın arasını görebiliyorsun.' }
    ],
    ic: [
      { lv: 1, t: 'Kırmızı jartiyerli fotom', d: 'Kırmızı dantel takımımı giydim, jartiyer askıları siyah çoraplarımın üstüne gerili; bir ayağımı sandalyeye koyup çorabımı düzeltirken çektim.' },
      { lv: 1, t: 'Yeni siyah dantel takımım', d: 'Siyah dantel sütyen ve aynı takımın tangası; dantelin arasından tenim seçiliyor, askıyı bir omzumdan kaydırdım.' },
      { lv: 1, pl: ['yatak', 'otel'], t: 'Beyaz iç çamaşırımla yatakta', d: 'Beyaz pamuklu sütyen ve külot, saf görünüyorum ama bakışım öyle değil; dizlerimi göğsüme çektim, ayak bileklerimi çaprazladım.' },
      { lv: 1, t: 'Saten babydoll altında hiçbir şey', d: 'Pembe saten babydoll giydim, kumaş tenime yapışıyor; ışığa karşı durunca altında hiçbir şey olmadığı belli oluyor.' },
      { lv: 2, t: 'Sütyenimi yarıya kadar indirdim', d: 'Sütyenimin kaplarını aşağı çektim, dantel göğüslerimin altında kaldı; {göğüs} göğüslerim yukarı itilmiş, meme uçlarım dimdik.' },
      { lv: 2, t: 'Korsem sıkı, külotum yok', d: 'Bordo korsemin bağcıklarını iyice sıktım, belim incecik oldu; altına külot giymedim, jartiyer askıları çıplak tenimde.' },
      { lv: 3, t: 'Tangamı kenara çektim', d: 'Bacaklarımı açıp oturdum, tangamın ağını iki parmağımla yana çektim; dantel ıslanmış, kumaşın altında kalan her şey kadrajda.' }
    ],
    gogus: [
      { lv: 1, t: 'Dekoltemden bir kare', d: 'Bluzumun üç düğmesini açtım, öne eğildim; {göğüs} göğüslerimin arasındaki çizgi kameranın tam ortasında.' },
      { lv: 1, boob: ['C', 'D', 'DD'], t: 'Sütyenimin içinden fotom', d: 'Telefonu yukarıdan tuttum, sütyenimin içine doğru çektim; kaplar {göğüs} göğüslerimi zor tutuyor, dantelin kenarında tenim taşıyor.' },
      { lv: 1, boob: ['A', 'B'], t: 'Bralette, altında minicik göğüslerim', d: 'İnce bir bralette giydim, kumaş göğüslerimin üstünde boşluk bırakıyor; öne eğilince içi tamamen görünüyor.' },
      { lv: 2, t: '{gs} göğüslerim, sütyensiz', d: 'Sütyenimi tamamen çıkardım, kollarımı başımın arkasında birleştirdim; göğüslerim yukarı kalktı, meme uçlarım soğuktan sertleşmiş.' },
      { lv: 2, t: 'Ellerimle kapattım ama tam değil', d: 'Çıplak göğüslerimi avuçlarımla kapatmaya çalıştım, parmaklarımın arasından meme uçlarım görünüyor; dudağımı ısırıyorum.' },
      { lv: 2, t: 'Islak tişört, altı çıplak', d: 'Beyaz tişörtümü bardaktaki suyla ıslattım; kumaş göğüslerime yapıştı, meme uçlarımın rengi ve şekli tamamen belli.' },
      { lv: 3, t: 'Göğüslerimi yağladım', d: 'Göğüslerime bebek yağı döktüm, avuçlarımla aşağıdan yukarı sıvazladım; ışıkta parlıyorlar, meme uçlarım parmaklarımın arasından kayıyor.' },
      { lv: 2, boob: ['D', 'DD'], t: 'Kollarımın arasında sıkıştırdım', d: 'Kollarımı iki yandan bastırdım, {göğüs} göğüslerim birbirine yapıştı; aralarındaki çizgi derin, taşmak üzereler.' },
      { lv: 3, boob: ['C', 'D', 'DD'], t: 'İki elimle sıkıp kameraya uzattım', d: 'Göğüslerimi iki yandan birleştirip kameraya doğru kaldırdım, arasına bir şey koysan kaybolur; meme uçlarımı başparmaklarımla sıkıştırdım.' },
      { lv: 3, boob: ['A', 'B'], t: 'Minik göğüslerimi avuçladım', d: 'Her birini tek avucumla kapattım, sonra parmaklarımı araladım; küçük meme uçlarım parmaklarımın arasında dimdik.' }
    ],
    kalca: [
      { lv: 1, t: 'Taytımın arkasından', d: 'Dar taytımla arkamı döndüm, hafifçe eğildim; kumaş kalçama yapıştı, dikiş tam ortadan geçiyor.' },
      { lv: 1, t: 'Eteğimi biraz kaldırdım', d: 'Kısa eteğimin arkasını iki parmakla kaldırdım, kalçamın alt kıvrımı göründü; külotum hâlâ yerinde.' },
      { lv: 1, butt: ['Dolgun', 'Büyük'], t: 'Kot şortum dar geliyor', d: 'Kot şortumu zor ilikledim, kalçamın alt yarısı paçalardan taşıyor; arkamı dönüp omzumun üstünden baktım.' },
      { lv: 1, butt: ['Küçük', 'Orta'], t: 'Spor şortumla', d: 'Kısa spor şortumla parmak uçlarıma kalktım; {ks} kalçam şortun içinde yukarı toplanmış.' },
      { lv: 2, pl: ['yatak', 'salon', 'otel', 'somine'], t: '{ks} kalçam, tangayla', d: 'Yüzüstü uzandım, karnımın altına bir yastık koydum; kalçam havada, tangam iyice içine gömülmüş.' },
      { lv: 2, t: 'Şaplağın izi kalçamda', d: 'Kendi kalçama iki şaplak attım, kızarıklığı çektim; beş parmağımın izi tek tek seçiliyor, tangam kenarda.' },
      { lv: 3, t: 'Kalçamı iki elimle araladım', d: 'Dört ayak üstündeyim, iki elimle kalçamı açtım; arkam da önüm de kadrajda, utanmadım.' },
      { lv: 3, t: 'Çırılçıplak arkadan', d: 'Hiçbir şey giymeden arkamı döndüm, bir dizimi yükseğe koydum; kalçamın arasından bacaklarımın arası görünüyor.' }
    ],
    ciplak: [
      { lv: 2, pl: ['yatak', 'otel'], t: 'Çarşafın altında çıplağım', d: 'İnce beyaz çarşafa sarındım, kumaş göğüslerimin üstünden kaydı; bir bacağım tamamen dışarıda, gerisini çarşafın şeklinden tahmin et.' },
      { lv: 2, t: 'Sadece kollarım ve bacaklarımla örtündüm', d: 'Çıplak oturdum, dizlerimi göğsüme çektim, kollarımı dizlerime doladım; her şey gizli ama hiçbir şey giymediğim apaçık.' },
      { lv: 3, t: '{yer} çıplak fotom', d: 'Üstümde tek bir parça yok; ayaklarımı yere bastım, ellerimi iki yana bıraktım; saklamadım, saklamak da istemedim.' },
      { lv: 3, t: 'Baştan aşağı, hiçbir şey saklamadan', d: 'Telefonu karşıya yasladım, zamanlayıcıyla geri çekildim; {boy} boyumun tamamı kadrajda, ayak parmaklarımdan saçlarıma kadar çırılçıplak.' },
      { lv: 3, pl: ['yatak', 'salon', 'otel', 'somine', 'mutfak'], t: 'Sırtüstü, bacaklarım açık', d: 'Sırtüstü uzandım, bir kolumu başımın üstüne attım, bacaklarımı yavaşça araladım; kamera tavandan bakıyormuş gibi tuttum.' }
    ],
    vajina: [
      { lv: 3, t: 'Bacaklarımın arası, yakından', d: 'Bacaklarımı açıp telefonu iyice yaklaştırdım; dudaklarım ıslak, parmaklarımla biraz araladım.' },
      { lv: 3, t: 'İki parmağım içimde', d: 'Bir dizimi kaldırdım, iki parmağımı içime soktum, başparmağım klitorisimde; çekerken elim titredi.' },
      { lv: 3, t: 'Külotum dizlerimde', d: 'Külotumu dizlerime kadar indirdim, bacaklarımı külotun gerdiği kadar açtım; kumaşın ortasındaki ıslaklık da kadrajda.' }
    ],
    bacak: [
      { lv: 1, t: 'Bacak bacak üstüne', d: 'Kısa elbisemle bacak bacak üstüne attım, eteğim uyluğumun yarısına kaydı; {bacak} bacaklarım kadrajın tamamını kaplıyor.' },
      { lv: 1, t: 'File çoraplarım ve topuklularım', d: 'Siyah file çorap ve rugan topuklular; ayaklarımı öne uzattım, çorabın ağları dizlerimde geriliyor.' },
      { lv: 1, t: 'Yeni ojem ve çıplak ayaklarım', d: 'Ayaklarımı kameraya uzattım, ayak parmaklarımı kıvırdım; kırmızı ojem yeni sürüldü, tabanlarımda losyon parlıyor.' },
      { lv: 2, t: 'Çoraplarımı tek tek çıkarırken', d: 'Bir çorabımı dizime kadar sıyırdım, diğeri yerinde; eteğim belime toplanmış, külotum görünüyor.' }
    ],
    dus: [
      { lv: 1, pl: ['banyo', 'dus'], t: 'Duştan yeni çıktım', d: 'Havluyu göğüslerimin üstünde sıkıştırdım, saçlarımdan omuzlarıma su damlıyor; ayna buğulu, yüzümü zar zor seçiyorsun.' },
      { lv: 2, pl: ['dus'], t: 'Duş camına yaslandım', d: 'Göğüslerimi buğulu duş camına bastırdım, camda iki yuvarlak iz kaldı; arkamdan sıcak su akıyor.' },
      { lv: 2, pl: ['kuvet'], t: 'Köpüğün arasından', d: 'Küvette köpüklerin arasından sadece göğüslerimin üstü ve bir bacağım çıkıyor; köpük meme uçlarımın tam sınırında.' },
      { lv: 3, pl: ['dus'], t: 'Suyu bacaklarımın arasına tuttum', d: 'Duş başlığını çıkardım, suyu bacaklarımın arasına tuttum; dizlerim büküldü, bir elimle duvara tutundum.' },
      { lv: 3, pl: ['dus'], t: 'Köpüklü, çıplak, kalçam sana dönük', d: 'Duşta arkamı döndüm, kalçamı köpükledim; köpük bacaklarımdan aşağı süzülüyor, iki elimle kalçamı araladım.' }
    ],
    kiyafet: [
      { lv: 1, t: 'Bugünkü kombinim', d: 'Dar kot, kısa bir bluz ve göbeğim açıkta; ellerimi arka ceplerime soktum, kalçamı biraz yana verdim.' },
      { lv: 1, t: 'Kısa siyah elbisem', d: 'Askılı kısa siyah elbise; altında sütyen yok, askı inceliğinden belli. Eteği uyluğumun ortasında bitiyor.' },
      { lv: 1, t: 'Senin gömleğini giydim', d: 'Sadece senin büyük beyaz gömleğin; düğmelerin yarısı açık, kollarını kıvırdım, altında külotum var mı yok mu sen bul.' },
      { lv: 2, t: 'Fermuarımı yarıya kadar açtım', d: 'Dar elbisemin arka fermuarını yarıya kadar indirdim, elbise omuzlarımdan kaydı; sütyensiz sırtım ve göğsümün yanı açıkta.' }
    ],
    yuz: [
      { lv: 1, t: 'Dudaklarımı ısırırken', d: 'Yakın çekim: {göz} gözlerim kamerada, alt dudağımı dişlerimin arasına aldım; rujum yeni sürüldü.' },
      { lv: 1, pl: ['yatak', 'otel'], t: 'Uyanır uyanmaz', d: 'Makyajsız, {saç} saçlarım yastığa dağılmış; yorganı burnuma kadar çektim, sadece gözlerim gülüyor.' },
      { lv: 2, t: 'Dilimi çıkardım', d: 'Ağzımı açıp dilimi çıkardım, gözlerim yukarı bakıyor; dudaklarımın kenarından tükürüğüm parlıyor, aklımdakini tahmin et.' }
    ]
  },
  // 🏠 mekanlar: at = "… mutfak masasında", d = dekor; tags: ayna (aynası var), su (ıslak), dis (dışarı / riskli)
  places: [
    { id: 'salon', ic: '🛋️', n: 'Salon kanepesi', at: 'salonumdaki kanepede', d: ['Salonumdaki gri keten kanepedeyim; arkada kitaplık, sehpada yarım kalmış bir kadeh şarap, perdeler yarı kapalı.', 'Salonda koyu yeşil kadife kanepenin üstündeyim; yerde kalın bir halı, televizyon kapalı, tek ışık abajurdan.'] },
    { id: 'mutfak', ic: '🍳', n: 'Mutfak masası', at: 'mutfak masasının üstünde', d: ['Mutfak masasının üstüne oturdum; ahşap masa soğuk, yanımda kahve kupası ve dağılmış kahvaltı tabakları, pencereden sabah ışığı vuruyor.', 'Mutfakta, mermer desenli masanın üstündeyim; arkada asılı tavalar, tezgâhta yarım kesilmiş bir limon.'] },
    { id: 'tezgah', ic: '🔪', n: 'Mutfak tezgâhı', at: 'mutfak tezgâhında', d: ['Mutfak tezgâhına çıkıp oturdum; beyaz fayanslar, yanımda kaynamayı bekleyen çaydanlık, buzdolabında mıknatıslar.'] },
    { id: 'yatak', ic: '🛏️', n: 'Yatak odası', at: 'yatağımda', d: ['Yatak odamdayım; beyaz nevresimler dağınık, komodinde tek bir lamba yanıyor, perdeden sokak ışığı süzülüyor.', 'Yatağımın ortasındayım; saten çarşaf, başucunda yastık yığını, duvarda loş bir şerit led.'] },
    { id: 'boyayna', ic: '🪞', n: 'Boy aynası', at: 'yatak odamdaki boy aynasının karşısında', tags: ['ayna'], d: ['Yatak odamdaki boy aynasının karşısındayım; arkada dağınık yatak, sandalyeye atılmış kıyafetler, tavandan sarı bir ışık.', 'Dolabımın kapağındaki boy aynasının önündeyim; arkamda askıda elbiseler, yerde çıkarılmış topuklular.'] },
    { id: 'banyo', ic: '🧼', n: 'Banyo aynası', at: 'banyo aynasının önünde', tags: ['ayna'], d: ['Banyodayım; lavabonun üstünde parfüm şişeleri ve rujlar, ayna kenarları buğulu, beyaz fayanslarda damlalar.'] },
    { id: 'dus', ic: '🚿', n: 'Duş', at: 'duşta', tags: ['su'], d: ['Cam duşakabinin içindeyim; sıcak su açık, cam buğulanmış, raflarda şampuan ve vücut köpüğü.'] },
    { id: 'kuvet', ic: '🛁', n: 'Küvet', at: 'küvette', tags: ['su'], d: ['Köpüklü küvetteyim; kenarda mumlar yanıyor, bir kadeh şarap fayansın üstünde, su ılık.'] },
    { id: 'balkon', ic: '🌇', n: 'Balkon', at: 'balkonda', tags: ['dis'], d: ['Balkondayım; karşı apartmanın ışıkları yanıyor, saksılardaki sardunyalar arkamda, rüzgâr tenimi ürpertiyor.'] },
    { id: 'pencere', ic: '🪟', n: 'Pencere önü', at: 'pencerenin önünde', d: ['Salon penceresinin önündeyim; tül perde arkamda, gün batımı tenime turuncu bir ışık vuruyor, perdeyi kapatmadım.'] },
    { id: 'somine', ic: '🔥', n: 'Şömine önü', at: 'şöminenin önündeki halıda', d: ['Şöminenin önündeki yumuşak beyaz halıdayım; ateşin ışığı tenimde titriyor, yanımda bir battaniye ve sıcak çikolata.'] },
    { id: 'masa', ic: '💻', n: 'Çalışma masası', at: 'çalışma masamda', d: ['Çalışma masamdayım; laptop açık, kenarda kalem kutusu ve post-it\'ler, masa lambasının ışığı sadece bana düşüyor.'] },
    { id: 'gardirop', ic: '👗', n: 'Giyinme köşesi', at: 'dolabımın önünde', tags: ['ayna'], d: ['Dolabımın önündeyim; kapaklar açık, askılarda elbiseler, yerde denenip bırakılmış iç çamaşırları.'] },
    { id: 'koridor', ic: '🚪', n: 'Koridor', at: 'koridorda, kapının arkasında', d: ['Evin koridorundayım; giriş kapısının hemen arkası, askıda montlar, ayakkabılar dağınık; biri zili çalsa…'] },
    { id: 'araba', ic: '🚗', n: 'Arabanın arka koltuğu', at: 'arabanın arka koltuğunda', tags: ['dis'], d: ['Arabamın arka koltuğundayım; camlar hafif buğulu, otoparkın floresan ışıkları içeri vuruyor, deri koltuk tenime yapışıyor.'] },
    { id: 'otel', ic: '🏨', n: 'Otel odası', at: 'otel odasında', tags: ['ayna'], d: ['Otel odasındayım; kocaman beyaz yatak, pencereden şehrin ışıkları, kapıda "Rahatsız etmeyin" kartı asılı.'] },
    { id: 'soyunma', ic: '🏋️', n: 'Spor salonu soyunma odası', at: 'spor salonunun soyunma odasında', tags: ['ayna', 'dis'], d: ['Spor salonunun soyunma odasındayım; dolapların kapakları metal, bank ıslak, içeriden duş sesi geliyor.'] }
  ],
  // 🧬 bedenine göre eklenen cümleler: göğüs (A…DD), kalça (Küçük…Büyük), boy (short ≤158, mid, tall ≥172), saç, göz, ten.
  // parts: türe göre hangi bedenden cümle eklenir (ilki kesin, ikincisi %50)
  parts: {
    ayna: ['gogus', 'boy'], ic: ['gogus', 'kalca'], gogus: ['gogus', 'ten'], kalca: ['kalca', 'boy'], ciplak: ['gogus', 'kalca'],
    vajina: ['kalca', 'ten'], bacak: ['boy', 'ten'], dus: ['gogus', 'sac'], kiyafet: ['kalca', 'boy'], yuz: ['goz', 'sac']
  },
  body: {
    gogus: {
      A: ['Göğüslerim minicik, tek avucuma rahat sığıyor; meme uçlarım küçük ve dimdik.', 'A cup göğüslerim neredeyse dümdüz; sütyene hiç gerek duymuyorum zaten.', 'Küçücük göğüslerimin üstünde pembe meme uçlarım her şeyden çok dikkat çekiyor.'],
      B: ['Göğüslerim küçük ama dik; avucuna tam oturur.', 'B cup göğüslerim ince bedenime çok yakışıyor, yuvarlak ve sıkı.', 'Göğüslerim küçük, sütyensizken bile hiç sarkmıyor.'],
      C: ['Göğüslerim tam avucumu dolduruyor, yuvarlak ve dik duruyorlar.', 'C cup göğüslerimin arasında hafif bir çizgi oluşuyor; ne az ne fazla.', 'Göğüslerim dolgun ama dik, meme uçlarım tam ortada.'],
      D: ['Göğüslerim avucuma sığmıyor, aralarındaki gölge kadrajın yarısını kaplıyor.', 'D cup göğüslerim ağır ve dolgun; sütyensizken hafifçe yana düşüyorlar.', 'Dolgun göğüslerim her nefeste kalkıp iniyor, alt kıvrımları belli.'],
      DD: ['Göğüslerim o kadar iri ki kadraja zor sığdı; iki elimle bile kapatamıyorum.', 'DD göğüslerim ağırlıklarıyla aşağı sarkıyor, aralarında koca bir gölge var.', 'İri göğüslerim kumaşı zorluyor; hareket ettikçe sallanıyorlar.']
    },
    kalca: {
      'Küçük': ['Küçük, sıkı kalçam; iki avucuna tam oturur.', 'Kalçam minik ve dik; tangam bile bol duruyor.'],
      'Orta': ['Kalçam yuvarlak ve sıkı, belimden keskin bir kıvrımla iniyor.', 'Kalçam ne küçük ne büyük; tam şeftali gibi.'],
      'Dolgun': ['Dolgun kalçam kumaşı geriyor, kıvrımı kadrajın ortasında.', 'Kalçam dolgun ve yumuşak; her adımda hafifçe sallanıyor.'],
      'Büyük': ['Kalçam kadraja sığmadı, kenarları ekrandan taşıyor.', 'Kalçam o kadar büyük ki tangam aradan hiç görünmüyor.', 'Koca kalçam belime göre iki kat; oturunca iki yana yayılıyor.']
    },
    boy: {
      short: ['Minyonum, {boy}; telefonu yukarıdan tutunca daha da küçük görünüyorum.', '{boy} boyumla kadrajın tamamına sığdım, minicik görünüyorum.'],
      mid: ['{boy} boyumla tam kadraja oturdum, baştan aşağı.', 'Ne uzun ne kısa, {boy}; bacaklarım bedenime orantılı.'],
      tall: ['{boy} boyumla bacaklarım kadraja zor sığdı.', 'Uzun bacaklarım kadrajın yarısını kaplıyor; {boy} olmanın keyfi.']
    },
    sac: ['{saç} saçlarım omuzlarımdan göğüslerime dökülüyor.', '{saç} saçlarım dağınık, birkaç tutam yüzüme düşmüş.', '{saç} saçlarım ıslak, sırtıma yapışmış.'],
    goz: ['{göz} gözlerim doğrudan kameraya bakıyor.', '{göz} gözlerimde yaramaz bir parıltı var.'],
    ten: ['{ten} tenim ışıkta parlıyor, tek bir bikini izi yok.', '{ten} tenimde soğuktan küçük ürpertiler var.', '{ten} tenim pürüzsüz, losyon kokuyor.']
  },
  // 💬 fotoğraftan sonra ne düşündüğünü sorar; cevabına göre tepki (good: beğendin, bad: beğenmedin, meh: geçiştirdin)
  ask: {
    romantik: ['Nasılım? 🙈', 'Beğendin mi? 🥺', 'Güzel olmuş muyum? 💕', 'Çok mu utanç verici? 🙈'],
    notr: ['Nasıl?', 'Beğendin mi?', 'Olmuş mu?'],
    horny: ['Nasılım? 😈', 'Beğendin mi? Sertleştin mi? 😏', 'Söyle, ne yapmak isterdin? 🔥', 'Bakıp durdun mu? 😏']
  },
  goodRe: /(güzel|harika|muhteşem|şahane|mükemmel|seksi|ateşli|bayıldım|beğendim|çok iyi|süpersin|süper|nefis|tanrıça|aşık|sertleştim|azdım|vay|offf*|ohh*|wow|tatlı|enfes|❤|😍|🔥|🥵)/,
  badRe: /(beğenmedim|kötü|çirkin|şişman|olmamış|berbat|iğrenç|sıkıcı|daha iyisi|idare eder|eh işte|vasat)/,
  react: {
    good: {
      romantik: ['Ay gerçekten mi? 🥺💕 çok sevindim', 'Kızardım şu an 🙈 teşekkür ederim', 'Senin için çektim zaten 💗'],
      notr: ['İyi.', 'Sevindim.', 'Tamam, beğenmene sevindim.'],
      horny: ['Biliyordum 😈 daha fazlasını ister misin?', 'Sertleştin değil mi? 😏', 'O zaman bir dahakine daha açığını atarım 🔥']
    },
    bad: {
      romantik: ['Beğenmedin mi? 😢', 'Çok uğraşmıştım ama… 🥺💔', 'Bir daha atmam o zaman 😔'],
      notr: ['Peki.', 'Sen bilirsin.', 'Hm. Bir daha atmam.'],
      horny: ['Beğenmedin mi? Kaybeden sensin 💅', 'Hmm, kör müsün? 😒', 'O zaman bir dahakini başkasına atarım 😏']
    },
    meh: {
      romantik: ['Bir şey demeyecek misin? 🥺', 'Hiç yorum yok mu? 😕'],
      notr: ['Yorum yok yani.', 'Hm.'],
      horny: ['Sadece bu mu? Bir şey söyle 😏', 'Bakıp sustun… beğendin demek 😈']
    }
  },
  lead: {
    ask: {
      romantik: ['Al bakalım… kimseye gösterme 🙈💕', 'Senin için çektim, beğen lütfen 💗', 'Elim titredi çekerken 🥺📸', 'Seni düşünerek çektim 🥰'],
      notr: ['Al.', 'Çektim. Al.', 'Bu kadar.', '📸'],
      horny: ['İstediğin buysa, al 😈', 'Şu an çektim, sıcacık 🔥', 'Bak ama dokunamazsın… henüz 😏', 'Beğenirsin bence 😈', 'Daha fazlası da var 😏']
    },
    soft: {
      romantik: ['O kadarı için biraz erken 🥺 Ama şunu alabilirsin:', 'Utanırım… daha hafif bir tane atsam? 🙈', 'Sana güveniyorum ama biraz zaman ver 💗 Şunu al şimdilik.'],
      notr: ['O olmaz. Bu var.', 'Şimdilik bu.'],
      horny: ['Hak etmen lazım onu 😈 Şimdilik bu kadar.', 'Biraz daha ısıt beni, sonra bakarız 😏 Al bu sana yeter.']
    }
  }
};