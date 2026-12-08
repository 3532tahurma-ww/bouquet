/*
 * Cevap metinleri
 * ---------------
 * Yer tutucular: {mi} ({act} için soru eki: mı/mi/mu/mü) {name} (gerçek adı) {nick} (görünen ad) {age} {city} {cityda} {job} {traits} {hobbies} {height} {boob} {butt} {user} {act} {w} {gift} {x}
 * Mesaj küçük harfe çevrilip (tr) sırayla: bekleyen teklif → olaylar → hitap → QUESTIONS; ilk eşleşen kazanır.
 * Bir cevap listesi ya düz dizi ya da kişiliğe göre { romantik, notr, horny } nesnesidir.
 *   romantik: emojili, tatlı   ·   notr: kısa, basit   ·   horny: hep istekli, bitince tekrar ister
 */

// Kişilikler (karakterlerin style alanı)
window.PERSONAS = {
  romantik: { label: 'Romantik', icon: '🥰', sub: 'Emojili, tatlı mesajlar' },
  notr: { label: 'Nötr', icon: '🙂', sub: 'Her şeye kısa, basit cevaplar' },
  horny: { label: 'Horny', icon: '😈', sub: 'Hep istekli; bitince tekrar ister' }
};

// Olaylar SADECE anlatımla başlar (bkz. NARR). re: açık istek ("Doggy yapalım mı?") → karakter kendisi anlatarak başlatır (NARR.self).
// Sıra önemlidir (ilk eşleşen kazanır): anal creampie, anal ve creampie'den önce.
// Yakınlık engeli yok: karakter sadece gergin / yorgunken reddeder. say: örnek istek, act: örnek anlatım (Deney ve kitaplar).
window.EVENTS = [
  {
    id: 'opusme', label: 'Öpüşmek', emoji: '💋',
    re: /(öpüş|öpeyim|öpelim|öper misin|öpmek|öpücük|dudaklarını)/, say: 'Öpüşelim mi?', act: 'Seni dudaklarından öpüyorum',
    scene: [
      '{name} yavaşça yaklaşıyor, dudakları dudaklarına değiyor. Uzun, sıcak bir öpücük… 💋',
      '{name} ellerini yüzüne koyup seni öpüyor; önce yavaş, sonra derin. Nefesler birbirine karışıyor. 🔥',
      '{name} gülümseyip ensenden tutuyor ve seni kendine çekiyor. Dakikalarca ayrılmıyorsunuz… 💞',
      '{name} öpüşürken hafifçe inliyor: “Mmm… ahh…” Dudakları bir an bile ayrılmıyor. 💋'
    ]
  },
  {
    id: 'kucak', label: 'Kucakta', emoji: '🪑',
    re: /(kucağıma|kucağımda|kucakta|kucağına|kucağa otur|kucağımdasın)/, say: 'Kucağıma otur', act: 'Kucağıma oturdun, üstümde zıplıyorsun',
    scene: [
      '{name} kucağına oturuyor, kollarını boynuna dolayıp yüzünü yüzüne yaklaştırıyor. Yavaşça hareket etmeye başlıyor… 🔥',
      '{name} sana dönük kucağına yerleşiyor; göz göze, ritmi o belirliyor. Oda bir anda ısınıyor. 😈',
      '{name} sırtını göğsüne yaslayıp kucağına oturuyor; ellerini beline koymanı istiyor… 💞',
      '{name} kucağında sertleştiğini hissedince muzipçe gülüyor: “Ohh… biri uyanmış 😈” Ritmi hızlanıyor, “ahhh” diye inliyor. 🔥'
    ]
  },
  {
    id: 'sarilma', label: 'Sarılmak', emoji: '🤗', soft: true, // soft: tempo ve teklif yok
    re: /(sarıl|kucakla)/, say: 'Sarılalım mı?', act: 'Sana sıkıca sarılıyorum',
    scene: [
      '{name} kollarını açıp sana sımsıkı sarılıyor; başını göğsüne yaslıyor. Kalp atışlarınız birbirine karışıyor… 🤗',
      '{name} arkandan gelip belinden sarılıyor, yanağını sırtına dayıyor: “Biraz böyle kalalım…” 💞',
      '{name} battaniyenin altında sana sokuluyor. Dakikalar sessizce, sıcacık geçiyor. ☁️'
    ]
  },
  {
    id: 'gogusarasi', label: 'Göğüs arası', emoji: '🍒',
    re: /(göğüs ?arası|göğüslerinin arasına (al|koy|sok|sürt|gir)|memelerinin arasına|göğüslerinle (sık|sar|oyna|okşa)|titjob|titfuck|boobjob)/, say: 'Göğüslerinin arasına alır mısın?', act: 'Göğüslerinin arasında gidip geliyorum',
    scene: [
      '{name} önünde diz çöküp göğüslerini iki eliyle birleştiriyor; seni aralarına alıp yavaşça yukarı aşağı kaydırıyor. 🍒',
      '{name} sütyenini çıkarıp atıyor, gülümsüyor: “Gel buraya…” Göğüslerinin arasında sıkışıyorsun, o da gözlerini senden ayırmıyor. 🔥',
      '{name} göğüslerine biraz yağ döküp parlatıyor; seni aralarında kaydırırken ucunu dilinin ucuyla yakalıyor. 😈'
    ]
  },
  {
    id: 'mutfak', label: 'Mutfakta / masada', emoji: '🍽️',
    re: /(mutfakta (yapalım|seviş|sikeyim|yap)|tezgah(a|ın üstünde)|masaya (yatır|otur|yasla|eğil)|masanın üstünde|masada (yapalım|seviş))/, say: 'Masada yapalım mı?', act: 'Seni masaya yatırıp içine giriyorum',
    scene: [
      'Tabaklar kenara itiliyor. {name} masanın kenarına oturup bacaklarını açıyor, seni beline çekiyor: “Burada… şimdi.” 🍽️',
      '{name} mutfak tezgahına yaslanıyor; kalçası soğuk mermere değince irkiliyor, sonra gülüp sana uzanıyor. 🔥',
      '{name} masaya yüzüstü eğiliyor, ellerini kenara tutunuyor. Masa her harekette gıcır gıcır sallanıyor… 😈'
    ]
  },
  {
    id: 'emzirme', label: 'Emzirme', emoji: '🍈',
    re: /(emzir|(göğsünü|göğüslerini|memeni|memelerini|meme uç(un|lar)ını) em(eyim|ebilir|mek|sem|elim|\b))/, say: 'Beni emzirir misin?', act: 'Göğüslerini emiyorum',
    scene: [
      '{name} bluzunu açıp seni göğsüne çekiyor; meme ucunu dudaklarına değdiriyor. Sen emdikçe parmakları saçlarında geziniyor… 🍈',
      '{name} yatağa yaslanıp başını kucağına alıyor: “Gel buraya…” Göğsünü ağzına veriyor, her emişte nefesi titriyor. 💞',
      '{name} bir göğsünden diğerine geçmeni izliyor, meme uçları sertleşmiş: “Mmm… ahh… yavaş…” 🔥'
    ]
  },
  {
    id: 'analcp', label: 'Anal creampie', emoji: '🍑💦',
    re: /(anal ?creampie|anal(ine|ime) boşal|popo(na|ma) boşal|göt(ün|üm)e boşal)/, say: 'Anal creampie?', act: 'Götüne boşaldım',
    scene: [
      '{name} yastığa sarılıyor: "Yavaş… ama sonuna kadar." Birbirinize güvenerek, birlikte sona varıyorsunuz. 💦',
      '{name} elini arkaya uzatıp seni sıkıca tutuyor: "Çekme…" Nefes nefese, ikiniz birden… 🍑💥',
      '{name} yastığı ısırıyor: “Ahhh… kökle beni…” Son anda ikiniz birden inliyorsunuz. 💦'
    ]
  },
  {
    id: 'creampie', label: 'Creampie', emoji: '💦',
    re: /(creampie|içi[nm]e boşal|içi[nm]de bitir|içi[nm]e bitir|içine akıt)/, say: 'İçine boşalabilir miyim?', act: 'İçine boşaldım',
    scene: [
      '{name} bacaklarını beline doluyor, bırakmıyor: "Çekme… içimde kal." İkiniz birlikte sona varıyorsunuz. 💦',
      '{name} kulağına fısıldıyor: "İçime…" Son anda daha da sıkı sarılıyor. Uzun bir sessizlik, sonra gülüşmeler. 🥵',
      '{name} gözlerini kapatıp seni kendine bastırıyor. Bitince bir süre öylece kalıyorsunuz… 💞',
      '{name} inleyerek bacaklarını beline kenetliyor: “Ahhh… içimde bitir…” 💦'
    ]
  },
  {
    id: 'yuz', label: 'Yüzüne / ağzına', emoji: '🫦',
    re: /((yüzüne|yüzüme|ağzına|ağzıma) (boşal|bitir|gel|akıt)|facial|yutar mısın)/, say: 'Yüzüne boşalabilir miyim?', act: 'Yüzüne boşaldım',
    scene: [
      '{name} dizlerinin üstüne çöküp gözlerini sana dikiyor: “Hadi…” Son anda gözlerini kapatıp gülümsüyor. 💦',
      '{name} dudaklarını yalayıp sana bakıyor: “Benim için…” Sonra parmağıyla dudağını silip göz kırpıyor. 😈',
      '{name} “ahh, hadi…” diye fısıldıyor; sertleştiğini görünce dudaklarını yalıyor. 😈'
    ]
  },
  {
    id: 'dus', label: 'Duşta', emoji: '🛁',
    re: /(duş(a|ta)? (alalım|girelim|yapalım)|birlikte duş|duşta|küvet|banyoda|banyoya gel)/, say: 'Birlikte duş alalım mı?', act: 'Duşta suyun altında arkandan giriyorum',
    scene: [
      'Sıcak su buhar yapıyor. {name} cam kapıyı aralayıp seni içeri çekiyor; su ikinizin üstünden süzülüyor… 🚿',
      '{name} sırtını sana dönüp köpüklü süngeri uzatıyor: “Sırtımı yıkar mısın?” Gerisi buharın içinde kayboluyor. 🫧',
      'Küvet ağzına kadar köpük. {name} sana yaslanıyor, eller suyun altında kayboluyor… 🛁',
      'Suyun sesi inlemelerine karışıyor. {name} duvara yaslanıp “ohhh… böyle…” diye fısıldıyor. 🚿'
    ]
  },
  {
    id: 'missionary', label: 'Missionary', emoji: '🛏️',
    re: /(missionary|misyoner)/, say: 'Missionary yapalım mı?', act: 'Üstündeyim, içine girdim köklüyorum',
    scene: [
      'Işıkları kısıyorsunuz. {name} sırtüstü uzanıp seni yavaşça üstüne çekiyor; göz göze, sıcak ve sakin bir an… 🔥',
      '{name} yatağa uzanıp kollarını boynuna doluyor. Yüz yüze, nefes nefese geçen uzun dakikalar… 💞',
      '{name} altında inliyor: “Ahhh… daha derin…” Her harekette tırnakları sırtına biraz daha gömülüyor. 🔥'
    ]
  },
  {
    id: 'doggy', label: 'Doggy', emoji: '🐾',
    re: /(doggy|köpek ?stil)/, say: 'Doggy style?', act: 'Seni domaltıp arkandan giriyorum',
    scene: [
      '{name} sana dönüp muzip bir gülümsemeyle dizlerinin üstüne çıkıyor. Oda bir anda ısınıyor… 🔥',
      '{name} yastığa yaslanıp omzunun üstünden sana bakıyor: "Hadi…" Gerisi ikinizin arasında kalıyor. 😈',
      '{name} yastığa yüzünü gömüp inliyor: “Ahhh… kökle beni!” Saçlarından tutmanı istiyor. 😈'
    ]
  },
  {
    id: 'anal', label: 'Anal', emoji: '🍑',
    re: /(^|[^a-zçğıöşü])anal(?!iz)/, say: 'Anal denemek ister misin?', act: 'Götüne yavaşça giriyorum',
    scene: [
      '{name} derin bir nefes alıyor: "Yavaş ol ama…" Sabırla, birbirinize güvenerek ilerliyorsunuz. 🔥',
      'Kapıyı kilitliyorsunuz. {name} elini sıkıca tutuyor; acele etmeden, onu dinleyerek… 💥',
      '{name} derin bir “ohhh…” çekiyor, sonra kısık sesle: “Tamam… şimdi devam…” Odayı onun inlemeleri dolduruyor. 💥'
    ]
  },
  {
    id: 'altmisdokuz', label: '69', emoji: '🍒',
    re: /((^|[^\d])69([^\d]|$)|altmış ?dokuz|sixty ?nine)/, say: '69 yapalım mı?', act: 'Ters dönüyoruz, aynı anda yalıyoruz',
    scene: [
      '{name} muzip bir gülüşle ters dönüp üstüne uzanıyor: “Aynı anda…” İkiniz de nefesinizi tutuyorsunuz. 🍒',
      '{name} yatakta sana ters yöne yerleşiyor; ikiniz de birbirinizi şımartıyorsunuz. Oda bir anda ısınıyor… 🔥',
      '{name} sertleştiğini hissedince “mmm… ahh” diye inliyor; ikiniz de birbirinizi inletiyorsunuz. 🍒'
    ]
  },
  {
    id: 'yuzotur', label: 'Yüze oturma', emoji: '🪷', // cunni'den önce: "yüzüme otur" buraya düşer
    re: /(facesit|yüzüme otur|yüzümün üstüne otur|yüzüme otursana|yüzüne oturayım|yüzüne otur)/, say: 'Yüzüme oturur musun?', act: 'Yüzüme oturdun, seni yalıyorum',
    scene: [
      '{name} gülerek üstüne çıkıyor, dizlerini başının iki yanına koyuyor ve yavaşça yüzüne iniyor: “Nefes alabiliyor musun? 😏” 🪷',
      '{name} yatak başlığına tutunup yüzüne oturuyor; kalçası dilinde yavaş yavaş dalgalanıyor, inlemeleri odayı dolduruyor. 🔥',
      '{name} kalçasını yüzüne bastırıyor, saçlarından tutup seni yönetiyor: “Tam orası… kıpırdama…” 💦'
    ]
  },
  {
    id: 'parmak', label: 'Parmaklama', emoji: '🤞',
    re: /(parmakla(yayım|yalım|mak|rım|r mısın)|seni parmakla|parmağımı (sokayım|içine)|parmaklarımı (sokayım|içine)|fingering)/, say: 'Seni parmaklayayım mı?', act: 'İki parmağımı içine sokuyorum',
    scene: [
      '{name} bacaklarını aralayıp elini tutuyor, kendisi aşağı götürüyor: “Yavaş… önce dışarıdan…” Parmakların ıslaklığında kayıyor. 🤞',
      '{name} sırtını göğsüne yaslıyor; parmakların içinde kıvrıldıkça kalçası titriyor, başını omzuna atıp inliyor. 🔥',
      '{name} dudağını ısırıp parmaklarına doğru kalçasını oynatıyor: “Bir tane daha… ahh…” 💦'
    ]
  },
  {
    id: 'cunni', label: 'Cunnilingus', emoji: '👅', // oral'dan önce: "sana oral yapayım" buraya düşer
    re: /(cunnilingus|cunni|yalayayım|yalamak istiyorum|seni yala|amını yala|sana oral (yapayım|yapacağım|yapmak|yaparım)|bacaklarının arasına (gireyim|gömüleyim))/, say: 'Seni yalayayım mı?', act: 'Bacaklarının arasına gömülüp seni yalıyorum',
    scene: [
      '{name} bacaklarını aralayıp yatağa uzanıyor, elleri saçlarında: “Yavaş başla…” Dilin her hareketinde kalçası yükseliyor. 👅',
      '{name} koltuğun kenarına oturup bacaklarını omuzlarına atıyor; nefesi gittikçe hızlanıyor: “Ahh… tam orası…” 🔥',
      '{name} çarşafı avuçluyor, bacakları başının iki yanında titriyor: “Ohhh… durma… durma…” 💦'
    ]
  },
  {
    id: 'oral', label: 'Oraljob', emoji: '👄',
    re: /(oraljob|oral seks|oral yap|blowjob|sakso|(^|\s)oral(\s|\?|!|$))/, say: 'Bana oral yapar mısın?', act: 'Ağzına verdim, emiyorsun',
    scene: [
      '{name} dudaklarını ısırıp önünde diz çöküyor. Gözlerini senden hiç ayırmıyor… 💋',
      '{name} seni koltuğa itip yavaşça aşağı süzülüyor. Dakikalar birbirine karışıyor… 🔥',
      '{name} sertleştiğini görünce gülümsüyor: “Ohh… bunu ben mi yaptım?” Sonra gözlerini senden ayırmadan aşağı süzülüyor. 💋'
    ]
  },
  {
    id: 'handjob', label: 'Handjob', emoji: '✋',
    re: /(handjob|el ?işi|elinle)/, say: 'Handjob yapar mısın?', act: 'Elinle okşuyorsun',
    scene: [
      '{name} yanına sokulup elini yavaşça aşağı kaydırıyor, kulağına fısıldıyor: "Sessiz ol…" 🤫',
      'Koltukta yan yanasınız. {name} gözlerini kırpıp elini işine katıyor… 😏',
      '{name} avucunda sertleştiğini hissedince kulağına fısıldıyor: “Ahh… sonra da sen beni inlet.” 😏'
    ]
  }
];

// Olaylara verilen tepkiler ({act} = olay adı)
window.REACT = {
  accept: {
    romantik: ['Seninle her şeye varım 🥰💕', 'Tamam aşkım… ışıkları kapat 🙈💞', 'Evet… gel buraya 😘', 'Ahh… tamam 🙈💕'],
    notr: ['Tamam.', 'Olur.', 'Peki.', 'Of, tamam.'],
    horny: ['Ben de tam bunu düşünüyordum 😈', 'Hadi, bekletme 🔥', 'Sonunda sordun 🥵', 'Ahhh, sonunda 🥵', 'İnlet beni o zaman 😈', 'Şimdiden sertleştin mi? 😏']
  },
  love: {
    romantik: ['En sevdiğim… nereden bildin? 🥺💕', '{act} {mi}? Bayılırım 😍💞'],
    notr: ['Bunu severim.', 'İyi seçim.'],
    horny: ['{act} {mi}? En sevdiğim 😈🔥', 'Bunu benden daha çok seven yoktur 🥵', 'Ohhh {act} {mi}? Bununla beni inletirsin 🥵']
  },
  // Sevmediği olay: isteksiz ama kabul eder
  hate: {
    romantik: ['Onu pek sevmem aslında… ama senin için olur 🥺', 'Bana göre değil ama… peki, sadece senin için 💕'],
    notr: ['Sevmem ama peki.', 'Of. Tamam, bir kere.'],
    horny: ['{act} benim tarzım değil… ama bugün seni kırmam 😈', 'Hmm, {act} {mi}? Pek sevmem ama hadi 🔥']
  },
  after: {
    romantik: ['Çok güzeldi… 💕🥰', 'Kalbim hâlâ küt küt 💞', 'Sana sarılıp uyumak istiyorum 🥺', 'Ahh… hâlâ titriyorum 🥺💕'],
    notr: ['İyiydi.', 'Güzeldi.', 'Of. İyiydi.'],
    horny: ['Nefesim kesildi 🥵', 'Daha bitmedi bence 😈', 'Vay… 🔥', 'Ahhh… beni fena kökledin 🥵', 'Offf… bacaklarım titriyor 😈', 'Komşular inlememi duymuştur 🙈🔥']
  }
};

// Tempo: bir olay sahnesinden sonraki 2 mesajda "daha sert", "yavaş", "devam" yazarsan aynı olay sürer.
// fav: bu tempoyu en çok seven kişilik (yakınlık +2, diğerleri +1). {act} = süren olay.
window.TEMPO = {
  turns: 2,
  kinds: [
    { id: 'sert', label: 'Daha sert', emoji: '⚡', fav: 'horny', ex: 'daha sert', re: /(sert|hızlı|hızlan|şiddetli|güçlü|vahşi|kökle|inlet)/,
      scene: ['Tempo artıyor. {name} sana daha sıkı tutunuyor, nefesi hızlanıyor… ⚡', '{name} tırnaklarını sırtına geçiriyor: “Durma!” Ritim gittikçe sertleşiyor. 🔥', '{name} her harekette daha yüksek inliyor: “Ahhh… ohhh… kökle beni!” 🔥',
        'Şak şak şak… Odada sadece tenlerinizin sesi ve {name}’in inlemeleri var. 🔥', 'Yatak gıcır gıcır, kalçası şap şap… {name} yastığı ısırıyor. ⚡'],
      a: { romantik: ['Ay… biraz yavaş 🥺 ama tamam 💕', 'Dikkatli ol aşkım 🙈', 'Ahh… 🥺💕', 'Şak şak… sesimiz duyulacak 🙈'], notr: ['Tamam.', 'Peki.', 'Of.', 'Şak şak. İyi.'], horny: ['Evet! Daha sert 🥵', 'Tam böyle 😈 durma', 'İşte bunu bekliyordum 🔥', 'Ahhh! Kökle beni 🥵', 'Ohhh… inlet beni 😈', 'Şak şak şak… evet böyle 🥵', 'Kalçama şap şap vur 😈', 'Yatak gıcır gıcır, durma 🔥'] } },
    { id: 'yavas', label: 'Yavaş', emoji: '🕯️', fav: 'romantik', ex: 'yavaş yavaş', re: /(yavaş|nazik|sakin ol|usulca|yumuşak)/,
      scene: ['Her şey yavaşlıyor. {name} gözlerini kapatıp her dokunuşu hissediyor… 🕯️', '{name} alnını alnına dayıyor; acele etmeden, nefes nefese… 💞'],
      a: { romantik: ['Böyle çok güzel 🥰💕', 'Hiç acele etmeyelim 🥺💞'], notr: ['İyi.', 'Böyle iyi.'], horny: ['Yavaş mı? Beni deli ediyorsun 😏', 'İşkence bu 🥵 ama hoşuma gidiyor', 'Ohhh… böyle yavaş yavaş inletiyorsun beni 🥵'] } },
    { id: 'devam', label: 'Devam', emoji: '🔁', fav: 'horny', ex: 'devam et', re: /(devam|durma|bitirme|bir daha|tekrar)/,
      scene: ['{name} seni bırakmıyor: “Daha bitmedi…” {act} bir tur daha sürüyor. 🔁', '{name} soluklanıp gülümsüyor, sonra yeniden sana sokuluyor… 🔥'],
      a: { romantik: ['Seninle hiç bitmesin 🥺💕', 'Tamam ama sonra sarılacağız 🥰'], notr: ['Olur.', 'Tamam, devam.'], horny: ['Bitmesine izin vermem 😈', 'Daha yeni ısındım 🥵', 'Ahhh… durma, durma 🥵', 'Şak şak devam 😈'] } }
  ]
};

// Anlatım: olaylar SADECE anlatımla başlar ("üstündeyim, içine girdim, köklüyorum", "ağzına verdim emiyorsun", "göğüslerini emiyorum").
// "Doggy yapalım mı?" gibi açık istekler ve karakterin teklifine "evet": karakter ne yaptığını anlatarak olayı başlatır (NARR.self); bitirişlerde davet eder.
// Metin her olayın ipuçlarıyla puanlanır (en çok tutan kazanır; eşitlikte süren olay, sonra davet edilen olay, sonra sıra).
// Süren olaya uyarsa olay devam eder (tepki, ayrıntıya tepki, acı, haz), başka olaya uyarsa o olay başlar.
// Haz (heat 0–100) her anlatımla artar; yükselince karakter kendisi gelir ve boşalmanı isteyebilir.
// "Boşalmak üzereyim" → boşalma tercihine göre yer söyler ya da "dayan" der; "boşaldım (içine / ağzına / üstüne)" bitirir.
window.NARR = {
  // Olaya göre ipuçları: her biri 1 puan. Fiiller şimdiki / geçmiş / gelecek ve konuşma dilinde (-yom, -yosun) yazılabilir.
  cues: {
    emzirme: [
      /(göğsünü|göğüslerini|memeni|memelerini|meme uç(un|lar)ını|uçlarını) (em|yal|ağz|ısır|dişl|çek|emer)/,
      /emziriyo|emzirirken|emzirdin|emzirmeye başla/, /göğsüne (gömül|sokul|yasla)/, /göğüslerinin arasına (gömül|yüz)/, /meme(n|ler)in? ağzım(a|da)/
    ],
    // cunni'den önce: eşitlikte yüze oturma kazanır
    yuzotur: [/(yüzüme|yüzümün üstüne) otur/, /yüzüme (bastır|sürt|in)/, /yüzümde (oturuyo|sürtün|kıvran|dalgalan)/, /kalçan yüzüm/, /facesit/],
    cunni: [
      /(amını|klitorisini|klitorisine|vajinanı|dudaklarını aşağıda|bacak arasını|seni aşağıda) (yal|em|öp)/,
      /yalıyo(r)?um|yaladım|yalıcam|yalayacağım/, /dilimi (içine|sok|gezdir|bastır|dolaştır)/, /dilimle/,
      /bacaklarının arasına (gömül|eğil|in|diz çök|yüz)/, /klitoris(?!ini (ov|okşa|daire))/, /suyunu (içiyorum|tadıyorum)/
    ],
    parmak: [
      /parmak(larım|ımı|larımı)? (içine|içinde|içinden)/, /parmaklıyo(r)?um|parmakladım|parmaklıcam|parmaklayacağım/, /parmağımı (sokuyo|soktum|kaydır|kıvır)/,
      /parmaklarımı (sokuyo|soktum|kaydır|kıvır)/, /(iki|üç) parmağ/, /klitorisini (ov|okşa|daire)/, /parmaklarım(la)? (oyna|ov|aç|ıslan)/
    ],
    gogusarasi: [/göğüslerinin arası/, /memelerinin arası/, /göğüslerini (sıkıştır|birleştir)/, /göğüslerinin arasında/, /göğüslerine sürt/, /göğüs arası/],
    mutfak: [/mutfak/, /tezgah/, /masa(ya|nın|da|yı)/, /buzdolab/, /mermer/],
    anal: [
      /(götüne|kıçına|popona|anüsüne|arka deliğine)( \S+)? (gir|sok|kökl|zorla|it|bastır|dayad|dayıyo)/,
      /götünü (sik|kökl|aç|zorla|doldur)/, /arka deliğ/, /anal(ine)? (gir|sok)/, /götün(ü)? (sıkıyor|sıkı)/
    ],
    doggy: [
      /arkandan( \S+)? (gir|sok|kökl|vur|al|yaklaş|dayad)/, /arkandayım/, /dört ayak/, /kalçanı (tut|sık|kavra|aç|ayır)/,
      /belinden (tut|kavra|çek)/, /saçlarını (çek|tut|kavra|topla)/, /domal/, /eğil(dir|ttim|tiyo|di|iyorsun|iyosun)/,
      /yüzüstü/, /(kalçana|popona) (vur|şaplak|tokat)/, /şaplak/, /kalçanı bana/
    ],
    kucak: [
      /kucağım(a|da)/, /üstümde(sin|ki)?/, /zıpl/, /beni sürüyorsun/, /üstüme (otur|çık|bin)/,
      /belini (tutup )?(oynat|indir|kaldır)/, /kalçanı (indir|kaldır)/, /ata biner gibi/
    ],
    altmisdokuz: [/aynı anda (yal|em)/, /ben seni sen beni/, /(^|[^\d])69([^\d]|$)/, /ters (dön|uzan)/],
    oral: [
      /ağzına( \S+)? (verdim|veriyo|soktum|sokuyo|aldın|alıyo|dayad|dayıyo|it)/, /emiyo(r)?sun|emdin|emerken/, /yalıyo(r)?sun|yaladın/,
      /ağzındayım/, /boğazına/, /dudakların(la)? (sarıl|kay|al)/, /(önümde|önüme) diz çök/, /başını (tutup|bastır|it)/,
      /dilinle (yal|oyna)/, /ağzını (aç|doldur)/
    ],
    handjob: [/elin(de|i|le)/, /avucun(da|a|la)/, /okşuyo(r)?sun/, /elime (aldın|alıyorsun)/, /tutuyo(r)?sun/, /parmakların(la)? (sar|oyna)/],
    dus: [/suyun altında/, /duşta/, /küvette/, /köpük/, /sabunl/, /fayans|duvara yasla|cama yasla/, /ıslak tenin/],
    missionary: [
      /üstündeyim/, /üstüne (çıktım|çıkıyo|uzand|yattım|yatıyo)/, /altımda(sın|ki)?/,
      /bacaklarını (aç|aral|omzuma|omuzlarıma|belime|kaldır)/, /sırtüstü/, /yüz yüze/, /göz göze/,
      /üstünde.*(gir|sok|kökl|gidip|inle)/, /bacakların belimde/
    ],
    opusme: [/dudaklarından öp/, /dudaklarını (em|ısır|yal)/, /dilimi ağzına/, /öpüşüyo/, /boynunu öp/, /seni derin(den)? öp/, /dudaklarına yapış/],
    sarilma: [/sana sarılıyo/, /sıkıca sarıl/, /kollarıma al/, /seni kucaklıyo/, /sarılıp (yat|uzan)/]
  },
  // Yeri belirsiz içine girme: içine girilen bir olay sürüyorsa o, yoksa Missionary (davet varsa davet edilen)
  pen: /(içine (gir|sok|kay|yerleş|dal)|(gir|sok|dal)\S* içine|içindeyim|sokuyo(r)?um|soktum|köklüyo(r)?um|kökledim|kökleyeceğim|gidip geliyo|sikiyo(r)?um|siktim|sikicem|pompalıyo|pompaladım|vuruyo(r)?um|sonuna kadar|derinlere|ucunu dayıyo|ucunu dayadım)/,
  // Olay → tepki grubu (tepki önce olayın kendisinde aranır, yoksa grupta)
  group: { missionary: 'pen', doggy: 'pen', kucak: 'pen', dus: 'pen', creampie: 'pen', analcp: 'anal', anal: 'anal', oral: 'oral', altmisdokuz: 'oral', yuz: 'oral',
    handjob: 'hand', emzirme: 'emzirme', cunni: 'cunni', opusme: 'opusme', sarilma: 'opusme',
    yuzotur: 'cunni', parmak: 'parmak', gogusarasi: 'gogusarasi', mutfak: 'pen' },
  // Anlatıma tepkisi (olay sürerken)
  react: {
    pen: {
      romantik: ['Ahh… seni içimde hissediyorum 🥺💕', 'Mmm… böyle… hiç durma 💞', 'Gözlerime bak… ahh 🥺', 'Sımsıkı sarıl bana… ahh 💕'],
      notr: ['Ah.', 'Mm. İyi.', 'Devam.', 'Hı… böyle.'],
      horny: ['Ahhh evet! Kökle beni 🥵', 'Daha derin… ohhh 😈', 'Tam orası… durma sakın 🥵', 'Beni parçala 🔥', 'Doldur beni… ahh 🥵', 'Şak şak şak… bu ses delirtiyor beni 🥵', 'Şap şap… her vuruşta inliyorum 😈']
    },
    missionary: {
      romantik: ['Gözlerin… ahh, hiç kapatma 🥺💕', 'Bacaklarımı beline doluyorum… 💞', 'Üstümde olman çok güzel 🥰'],
      notr: ['Böyle iyi.', 'Ah. Devam.'],
      horny: ['Bacaklarımı omzuna al, daha derin 😈', 'Altında inliyorum duyuyor musun? 🥵', 'Bastır beni yatağa 🔥']
    },
    doggy: {
      romantik: ['Ahh… arkadan çok derin 🥺', 'Belimi tut… ahh 💕'],
      notr: ['Ah. Derin.', 'Tut beni.'],
      horny: ['Kalçama vur… ahhh 😈', 'Saçımı çek, daha sert 🥵', 'Yastığa gömülüyorum… kökle 🔥', 'Şap şap… kalçam kıpkırmızı oldu 🥵', 'Şak şak şak… arkadan bu ses 😈']
    },
    kucak: {
      romantik: ['Kucağında sallanıyorum… 🥺💕', 'Boynuna sarıldım… ahh'],
      notr: ['Ritmi ben tutuyorum.', 'Ah. Böyle.'],
      horny: ['Üstünde zıplıyorum, bak bana 😈', 'Sürmeyi ben yaparım 🥵', 'Kalçamı tut, indir beni 🔥', 'Hop hop… şap şap… durmuyorum 😈']
    },
    dus: {
      romantik: ['Su üstümüzden akıyor… ahh 🥺', 'Kayacağım, tut beni 🙈'],
      notr: ['Su sıcak. İyi.', 'Duvar soğuk. Devam.'],
      horny: ['Duvara yasla beni 🥵', 'Islak ıslak… ahhh 😈']
    },
    anal: {
      romantik: ['Ahh… yavaş… 🥺 ama güzel', 'Mmm… sana güveniyorum 💕', 'Biraz bekle… tamam, şimdi 🥺'],
      notr: ['Ah. Yavaş.', 'Mm.', 'Sıkı. Yavaş.'],
      horny: ['Ohhh… götüm seni sıkıyor mu? 😈', 'Ahhh… sonuna kadar 🥵', 'Kalçamı aç, tamamen gir 🔥']
    },
    oral: {
      romantik: ['Mmm… 🙈 hoşuna gidiyor mu?', 'Gözlerine bakıyorum… 🥺💕', 'Yavaş yavaş… böyle mi? 🙈'],
      notr: ['Mm.', 'Hı hı.', 'Böyle mi?'],
      horny: ['Mmmh… boğazıma kadar 😈', 'Ağzımda büyüyorsun 🥵', 'Emdikçe sertleşiyorsun 😏', 'Başımı tut, sen yönet 😈']
    },
    altmisdokuz: {
      romantik: ['İkimiz aynı anda… ahh 🙈', 'Odaklanamıyorum… 🥺'],
      notr: ['Mm. Sen de devam.', 'İyi.'],
      horny: ['Sen yaladıkça ben daha çok emiyorum 😈', 'Ahh… ağzım dolu, sen durma 🥵']
    },
    hand: {
      romantik: ['Böyle mi? 🙈', 'Elimde ne kadar sıcaksın 🥺'],
      notr: ['Böyle mi?', 'Tamam.'],
      horny: ['Avucumda zonkluyorsun 😈', 'Daha hızlı mı? 🥵', 'Ucunu parmağımla oynatıyorum 😏']
    },
    emzirme: {
      romantik: ['Saçlarını okşuyorum… böyle kal 🥺💕', 'Mmm… çok tatlısın böyle 🥰', 'Başını göğsüme bastırıyorum 💞'],
      notr: ['Yavaş. Hassas.', 'İyi.'],
      horny: ['Ahh… meme uçlarım çok hassas 🥵', 'Daha sert em… 😈', 'Diğerini de unutma 😏', 'Dişlerini hafif geçir… ahh 🥵']
    },
    cunni: {
      romantik: ['Ahh… oraya… 🥺💕', 'Dilin… ohh 🙈', 'Kalçam kendiliğinden kalkıyor… 🙈'],
      notr: ['Ah. Orası.', 'Devam.', 'Biraz yukarı.'],
      horny: ['Ohhh evet… tam orası 🥵', 'Dilini durdurma 😈', 'Yüzüne oturayım mı? 😏', 'Saçlarından tutup bastırıyorum 🥵']
    },
    opusme: {
      romantik: ['Mmm… 💋💕', 'Dudakların çok yumuşak 🥺', 'Nefesim kesiliyor… 💞'],
      notr: ['Mm.', 'İyi.'],
      horny: ['Dudağımı ısır 😈', 'Öpüşmen bile azdırıyor beni 🥵', 'Dilini ver bana 😏']
    },
    mutfak: {
      romantik: ['Masa sallanıyor… 🙈 tabaklar düşecek', 'Burada olmaz diyecektim ama… ahh 🥺💕', 'Tezgah soğuk ama sen çok sıcaksın 💞'],
      notr: ['Masa gıcırdıyor.', 'Ah. Tutun bana.', 'Burası da olur.'],
      horny: ['Masaya bastır beni 🥵', 'Şak şak… masa gıcır gıcır 😈', 'Tezgahta kökle beni, durma 🔥', 'Yemek soğusun, sen devam et 😈']
    },
    yuzotur: {
      romantik: ['Ağırlık yapıyor muyum? 🙈 ahh…', 'Dilin… ohh, kalkamıyorum 🥺💕', 'Utanıyorum ama çok güzel… 🙈'],
      notr: ['Nefes al. Devam.', 'Ah. Orası.', 'Kıpırdama.'],
      horny: ['Yüzüne iyice oturuyorum 😈 nefes almak yok', 'Kalçamı dilinde sürtüyorum… ahhh 🥵', 'Bütün suyumu iç 💦', 'Saçından tutup yönetiyorum seni 😈']
    },
    parmak: {
      romantik: ['Ahh… parmakların… 🙈💕', 'Yavaş… böyle… 🥺', 'Kalbim küt küt atıyor 💞'],
      notr: ['Biraz yukarı.', 'Ah. Orası.', 'Mm. Devam.'],
      horny: ['Bir parmak daha 😈', 'Şap şap… sırılsıklamım 🥵', 'Kıvır parmaklarını… tam orası 🔥', 'Daha hızlı, durma 💦']
    },
    gogusarasi: {
      romantik: ['Böyle mi? 🙈 hoşuna gidiyor mu?', 'Gözlerine bakıyorum… 🥺💕', 'Sıcacıksın aralarında 💞'],
      notr: ['Böyle mi?', 'Sıkıyorum.', 'Hm. İyi.'],
      horny: ['Göğüslerimi sik 😈', 'Ucunu her çıktığında yalıyorum 🥵', 'Sıkıştırıyorum… kaçamazsın 🔥']
    }
  },
  // Söylediğin uzunluk (cm ≥ 18 uzun, < 14 kısa) ve kalınlığa tepki: içine girilen olaylar, oral, handjob, göğüs arası. {cm}
  size: {
    chance: .3,
    long: {
      romantik: ['{cm} cm… çok derin 🥺 yavaş olur mu?', 'Hepsini alamıyorum galiba 🙈💕'],
      notr: ['{cm} cm. Hissediyorum.', 'Uzun. Yavaş.'],
      horny: ['{cm} cm’in hepsini istiyorum 🥵', 'Ohhh… bu kadar derine kimse girmemişti 😈', 'Sonuna kadar… {cm} cm, ahhh 🔥']
    },
    short: {
      romantik: ['Tam bana göre 🥰', 'Böyle çok güzel 💕'],
      notr: ['İyi. Rahat.', 'Böyle iyi.'],
      horny: ['Hızlı hızlı, durma 😈', 'Boyu değil, nasıl kullandığın 😏 ve çok iyi kullanıyorsun']
    },
    thick: {
      romantik: ['Çok kalınsın… beni zorluyorsun 😣💕', 'Geriliyorum… ama güzel 🥺'],
      notr: ['Kalın. Yavaş.', 'Zorluyor.'],
      horny: ['Kalınlığın beni ikiye ayırıyor 🥵', 'Ohhh… sonuna kadar geriliyorum 😈', 'Elime bile sığmıyordun 🔥']
    },
    thin: {
      romantik: ['Kolayca kayıyor 🙈💕'],
      notr: ['Rahat.'],
      horny: ['Daha derine 😈 rahat rahat giriyor']
    }
  },
  // Göğüs arası: göğüs bedenine göre (A–B küçük, C orta, D–DD büyük)
  boobSize: {
    kucuk: {
      romantik: ['Küçükler biliyorum 🙈 ama elimle bastırıyorum, olur mu?', 'Ancak bu kadar sığdırabiliyorum 🥺 yine de güzel mi?'],
      notr: ['Küçük. Elimle yardım ediyorum.', 'Pek sarmıyor ama idare.'],
      horny: ['Küçük ama sıkı 😈 ellerimle sıkıştırıyorum', 'Sığmıyorsun ama ucunu dilimle yakalıyorum 🥵']
    },
    orta: {
      romantik: ['Tam sarıyor seni 🥰', 'Avuçlarımla sıkıştırınca tam kayboluyorsun 🙈'],
      notr: ['Tam oturdu.', 'İyi sarıyor.'],
      horny: ['Tam kıvamında sarıyor seni 😈', 'Aralarında kayboldun 🥵 sadece ucun çıkıyor']
    },
    buyuk: {
      romantik: ['Seni tamamen sardım 🙈 görünmüyorsun bile', 'Bu kadar büyük olmaları ilk kez işe yaradı 🥺💕'],
      notr: ['Tamamen sardım.', 'Görünmüyorsun.'],
      horny: ['{boob} cup… seni tamamen yuttular 😈', 'Ağır, yumuşak, sımsıkı 🥵 şap şap çarpıyorlar', 'Kayboldun aralarında, hiç çıkma 🔥']
    }
  },
  // Haz yüksekken (≥ hot) tepki: bitişe yakın
  hot: 60,
  // Sahne sürerken (anlatım, tempo, o sürdürünce) gelen kısa cevaplar
  short: {
    romantik: ['Mmm… çok güzel 🥺', 'Ahh aşkım 💕', 'Böyle devam et 🥺', 'Çok iyi geliyor 💞', 'Durma lütfen 🙈', 'Ahh… seni seviyorum 💕', 'Yavaş yavaş… evet 🥺', 'Mmm aşkım 💞', 'Ahhh 🙈💕', 'Çok güzelsin… devam 🥺'],
    notr: ['Mm. Güzel.', 'Devam.', 'Ahh… iyi.', 'Evet, böyle.', 'Durma.', 'Mmm.', 'İyi geliyor.', 'Ah… evet.', 'Aynen böyle.', 'Ahh.'],
    horny: ['Ahhh çok iyisinn 🥵', 'Evet sokmaya devam ett 😈', 'Daha sert 🥵', 'Ahhh durmaa 😈', 'Mmm evet evet 🥵', 'Çok iyii ahhh 💦', 'Sonuna kadar 😈', 'Ahh bayılıyorum 🥵', 'Devam et devam 💦', 'Ohhh evett 😈', 'Şak şak şak 🥵', 'Şap şap… ahhh 😈', 'Gıcır gıcır yatak 🔥']
  },
  hotReact: {
    romantik: ['Ahh… çok yaklaştım 🥺💕', 'Bırakma beni… ahh 😭💕'],
    notr: ['Az kaldı.', 'Ah… durma.'],
    horny: ['Ahhh… az kaldı, durma! 🥵', 'Titriyorum… devam devam 😈']
  },
  // Ayrıntılara tepki: anlatımda geçerse olay ne olursa olsun eklenir (en fazla bir tane). pain: acı ekler (× katsayı)
  acts: [
    { id: 'sac', label: 'Saç çekmek', re: /saçlarını (çek|kavra|topla|tut)/, pain: 4,
      a: { romantik: ['Ay… saçım 🙈 ama… fena değil', 'Yavaş çek 🥺'], notr: ['Saçım. Hafif.', 'Hm. Tamam.'], horny: ['Çek… daha sert çek 😈', 'Saçımdan tutup yönet beni 🥵'] } },
    { id: 'saplak', label: 'Şaplak', re: /(şaplak|(kalçana|popona|götüne) (vur|tokat)|kalçanı tokatl)/, pain: 6,
      a: { romantik: ['Ay! 🙈 acıttı ama…', 'Hey 🥺 yavaş'], notr: ['Hey.', 'Acıdı.'], horny: ['Bir daha vur 🥵 iz kalsın', 'Ahh! Kızardı mı? 😈'] } },
    { id: 'boyun', label: 'Boyun', re: /boynunu (öp|ısır|yal|em)|boynuna (gömül|dudak)/,
      a: { romantik: ['Boynum en hassas yerim 🥺💕'], notr: ['Boynum hassas.'], horny: ['Isır… iz bırak 😈', 'Boynuma iz bırakırsan herkes görecek 🥵'] } },
    { id: 'gogus', label: 'Göğüs sıkmak', re: /göğüslerini (sık|avuçl|tut|okşa|yoğur)|memelerini (sık|tut|okşa)/,
      a: { romantik: ['Ellerin göğüslerimde… 🙈💕'], notr: ['Hafif sık.'], horny: ['Sık… daha sert 🥵', 'Meme uçlarımı da çimdikle 😈'] } },
    { id: 'kulak', label: 'Kulağına fısıldamak', re: /kulağına (fısıld|ısır|nefes)/,
      a: { romantik: ['Tüylerim diken diken oldu 🥺'], notr: ['Gıdıklanıyorum.'], horny: ['Kulağıma pis şeyler fısılda 😈'] } },
    { id: 'goz', label: 'Gözlerine bakmak', re: /gözlerine bak|gözlerimin içine/,
      a: { romantik: ['Gözlerinden ayıramıyorum… 🥺💕'], notr: ['Bakıyorum.'], horny: ['Bakarken inlemem hoşuna gidiyor mu? 😏'] } },
    { id: 'derin', label: 'Derin', re: /(sonuna kadar|en derin|derinlere|dibine kadar)/, pain: 5,
      a: { romantik: ['Ahh… çok derin 😣💕'], notr: ['Derin. Ah.'], horny: ['Sonuna kadar… ohhh 🥵'] } },
    { id: 'parmak', label: 'Parmak', re: /parmağımı (sok|içine|ağzına)|parmaklarımı (sok|içine)/,
      a: { romantik: ['Parmakların… ahh 🙈'], notr: ['Mm.'], horny: ['Bir parmak daha 😈'] } },
    { id: 'bacak', label: 'Bacakları açmak', re: /bacaklarını (aç|aral|ayır)/,
      a: { romantik: ['Utanıyorum… ama açıyorum 🙈'], notr: ['Açtım.'], horny: ['Sonuna kadar açtım, gel 😈'] } },
    { id: 'ses', label: 'Senin inlemen', re: /(^|[\s,.!])(a+h+|o+h+|mm+|of+)([\s,.!?]|$)|inliyo(r)?um/,
      a: { romantik: ['Senin sesin… 🥺💕'], notr: ['Duyuyorum.'], horny: ['İnlemen beni deli ediyor 🥵', 'Daha yüksek inle 😈'] } }
  ],
  actChance: .6,
  // Anlatımla başlayan olay: davet yoksa (sormadan başladın) / davet ettiği olaysa
  start: {
    romantik: ['Ahh… birden mi? 🙈💕', 'Mmm… hiç sormadın bile 🥺 ama devam'],
    notr: ['Oh. Tamam.', 'Peki, devam.'],
    horny: ['Ohhh… direkt başladın 🥵 durma', 'Evet… tam böyle 😈']
  },
  go: {
    romantik: ['Ahh… sonunda 🥺💕', 'Evet… böyle başla 💞'],
    notr: ['İyi. Devam.', 'Tamam.'],
    horny: ['Mmm… sonunda 🥵', 'İşte bunu bekliyordum 😈']
  },
  // NARR.self'te olmayan olaylar (creampie, yüzüne…) için: davet eder (tepkinin ardından)
  lead: {
    romantik: ['Nasıl başlayacaksın? 🙈', 'Göster bana… 🥺💕', 'Yavaşça başla olur mu? 🙈'],
    notr: ['Başla.', 'Anlat. Ne yapıyorsun?'],
    horny: ['Hadi, anlat bakalım ne yapıyorsun 😈', 'Göster bana 🥵', 'Konuşma, yap 😈']
  },
  inviteTurns: 6, // davet bu kadar mesaj geçerli
  resumeTurns: 6, // süresi dolan sahne bu kadar mesaj hatırlanır; aynı olayı anlatınca sürer
  // Açık istek ya da teklife "evet": kendisi anlatarak olayı başlatır (yoksa davet + lead)
  self: {
    opusme: {
      romantik: ['Yüzünü avuçlarıma alıp dudaklarını yavaşça öpüyorum… 💕', 'Sana sokulup dudaklarımı dudaklarına bastırıyorum 🥺'],
      notr: ['Yaklaşıp seni öpüyorum.'],
      horny: ['Yakandan çekip dilimi ağzına sokuyorum 😈', 'Dudağını ısırıp derin derin öpüyorum 🥵']
    },
    sarilma: {
      romantik: ['Kollarımı boynuna dolayıp sımsıkı sarılıyorum 🤗💕'],
      notr: ['Sana sarılıyorum.'],
      horny: ['Göğsüme bastırarak sarılıyorum… hissediyor musun? 😏']
    },
    kucak: {
      romantik: ['Kucağına oturup kollarımı boynuna dolıyorum, yavaşça üstüne iniyorum 🙈💕'],
      notr: ['Kucağına oturuyorum. İçime alıyorum.'],
      horny: ['Kucağına atlayıp seni içime alıyorum, kalçamı oynatmaya başlıyorum 🥵']
    },
    emzirme: {
      romantik: ['Başını göğsüme yaslayıp memelerimi dudaklarına uzatıyorum… 🥺🍈'],
      notr: ['Göğsümü açıp ağzına veriyorum.'],
      horny: ['Göğüslerimi açıp başını memelerime bastırıyorum, em hadi 😈']
    },
    dus: {
      romantik: ['Elinden tutup duşa çekiyorum, sıcak suyun altında sana sokuluyorum 💕'],
      notr: ['Duşu açıp seni içeri çekiyorum.'],
      horny: ['Seni duşa sürükleyip fayansa yaslanıyorum, ıslak bedenimi sana sürtüyorum 🥵']
    },
    missionary: {
      romantik: ['Sırt üstü uzanıp seni üstüme çekiyorum, bacaklarımı beline doluyorum 🙈💕'],
      notr: ['Uzanıp bacaklarımı açıyorum. Seni üstüme çekiyorum.'],
      horny: ['Yatağa uzanıp bacaklarımı ardına kadar açıyorum, seni üstüme çekip içime alıyorum 🥵']
    },
    doggy: {
      romantik: ['Dizlerimin üstüne çöküp kalçamı sana doğru uzatıyorum… yavaş gir olur mu 🙈'],
      notr: ['Dört ayak oluyorum. Arkamdasın.'],
      horny: ['Domalıp kalçamı sana bastırıyorum, seni arkamdan içime alıyorum 😈🥵']
    },
    anal: {
      romantik: ['Yüzüstü uzanıp kalçamı aralıyorum… çok yavaş ol 🥺'],
      notr: ['Kalçamı açıp sana yaslanıyorum.'],
      horny: ['Kalçamı ellerimle aralayıp seni arkama yaslıyorum, yavaşça içeri alıyorum 😈']
    },
    altmisdokuz: {
      romantik: ['Ters dönüp üstüne uzanıyorum, sen beni ben seni… 🙈🍒'],
      notr: ['Ters dönüp üstüne çıkıyorum.'],
      horny: ['Kalçamı yüzüne indirip seni ağzıma alıyorum 😈🍒']
    },
    cunni: {
      romantik: ['Bacaklarımı utanarak aralayıp başını aşağı itiyorum… 🙈'],
      notr: ['Bacaklarımı açıyorum. Hadi.'],
      horny: ['Saçından tutup başını bacaklarımın arasına bastırıyorum, yala 😈']
    },
    oral: {
      romantik: ['Önünde diz çöküp yavaşça ağzıma alıyorum… 🙈💕'],
      notr: ['Diz çöküp ağzıma alıyorum.'],
      horny: ['Dizlerimin üstüne çöküp seni sonuna kadar ağzıma alıyorum 😈🥵']
    },
    handjob: {
      romantik: ['Elimi yavaşça aşağı kaydırıp seni okşamaya başlıyorum 🙈'],
      notr: ['Elimle tutup okşuyorum.'],
      horny: ['Seni sıkıca kavrayıp hızlı hızlı okşamaya başlıyorum 😈']
    },
    gogusarasi: {
      romantik: ['Önünde diz çöküp göğüslerimi açıyorum, seni aralarına alıyorum 🙈💕'],
      notr: ['Göğüslerimi birleştirip seni aralarına alıyorum.'],
      horny: ['Göğüslerimi tükürükle ıslatıp seni aralarına sıkıştırıyorum 😈']
    },
    mutfak: {
      romantik: ['Masanın kenarına oturup seni bacaklarımın arasına çekiyorum 🙈💕'],
      notr: ['Tezgaha oturuyorum. Gel.'],
      horny: ['Masadakileri yere süpürüp üstüne yatıyorum, bacaklarımı açıyorum 😈🥵']
    },
    yuzotur: {
      romantik: ['Utanarak üstüne çıkıp yavaşça yüzüne iniyorum… 🙈'],
      notr: ['Yüzüne oturuyorum.'],
      horny: ['Seni yatağa itip yüzüne oturuyorum, yala bakalım 😈']
    },
    parmak: {
      romantik: ['Elini tutup bacaklarımın arasına götürüyorum… 🙈💕'],
      notr: ['Bacaklarımı açıyorum. Elini ver.'],
      horny: ['Elini yakalayıp parmaklarını içime bastırıyorum 😈🥵']
    }
  },
  // Süreç: sahne sen bitirene kadar sürer (boşaldım / çıkar / dur). Anlatıma uymayan mesajda karakter kendisi devam ettirir.
  // idleMin dakika yazmazsan sahne kapanır. move: karakterin kendi hareketi (ben dili), tepkiye moveChance ile eklenir.
  idleMin: 30,
  moveChance: .6,
  move: {
    pen: {
      romantik: ['Bacaklarımı beline dolayıp seni daha derine çekiyorum aşkım 🥺💕', 'Ellerimi sırtında gezdiriyorum, her hareketinde nefesim kesiliyor 💞', 'Alnımı alnına dayıyorum, gözlerinin içine bakıyorum… ahh 🥺', 'Seni sımsıkı sarıp kulağına “hiç durma” diye fısıldıyorum 💕', 'Kalçamı yavaşça sana doğru kaldırıyorum, ritmimiz birleşiyor 🥰'],
      notr: ['Kalçamı kaldırıp sana yardım ediyorum.', 'Seni kendime çekiyorum.', 'Ritmine uyuyorum.', 'Bacaklarımı biraz daha açıyorum.', 'Omuzlarına tutunuyorum.'],
      horny: ['Kalçamı sana doğru itip seni sonuna kadar içime alıyorum 🥵', 'Tırnaklarımı sırtına geçirip seni daha sert çekiyorum 😈', 'İçimde zonkladığını hissedip sıkıyorum seni… ahhh 🔥', 'Kulağına inleyerek “daha derin” diyorum, kalçamı çarpıyorum 🥵', 'Bir elimi aşağı indirip kendimi okşuyorum, sen gidip gelirken 😈']
    },
    missionary: {
      romantik: ['Bacaklarımı beline sarıyorum, bırakmıyorum seni 🥺💕', 'Yüzünü avuçlarıma alıp öpüyorum, sen hareket ettikçe inliyorum 💞', 'Kollarımı boynuna dolayıp kulağına fısıldıyorum: “Seni seviyorum…” 🥺', 'Parmaklarımı parmaklarına geçirip yastığa bastırıyorum ellerimizi 🥰', 'Göğsüne sokulup kalp atışını dinliyorum, sen içimdeyken 💕'],
      notr: ['Bacaklarımı açıyorum.', 'Kollarımı boynuna doluyorum.', 'Yatağa bastırıyorum kendimi.', 'Dizlerimi kaldırıyorum.', 'Gözlerine bakıyorum.'],
      horny: ['Bacaklarımı omuzlarına atıyorum, daha derin gir diye 😈', 'Kalçamı yataktan kaldırıp sana çarpıyorum 🥵', 'Göğüslerimi sıkıp altında kıvranıyorum… ahhh 🔥', 'Topuklarımı kalçana bastırıp seni içime gömüyorum 😈', 'Çarşafı avuçlayıp yüksek sesle inliyorum, komşular duysun 🥵']
    },
    doggy: {
      romantik: ['Yastığa sarılıp kalçamı biraz daha kaldırıyorum 🙈', 'Omzumun üstünden sana bakıp gülümsüyorum… ahh 🥺💕', 'Belimi eğip sana doğru geri geliyorum, yavaşça 💞', 'Elini belimden alıp göğsüme götürüyorum 🙈', 'Başımı yastığa koyup gözlerimi kapatıyorum, seni hissediyorum 🥺'],
      notr: ['Belimi eğiyorum.', 'Kalçamı kaldırıyorum.', 'Dizlerimi biraz açıyorum.', 'Ellerime yaslanıyorum.', 'Geriye doğru geliyorum.'],
      horny: ['Kalçamı geriye itip sana çarpıyorum, her vuruşta inliyorum 🥵', 'Yüzümü yastığa gömüp belimi iyice eğiyorum, kökle beni 😈', 'Elimi arkaya uzatıp kalçamı açıyorum senin için 🔥', 'Omzumun üstünden bakıp dudağımı ısırıyorum: “Daha sert…” 😈', 'Saçlarımı toplayıp sana uzatıyorum, çek diye 🥵']
    },
    kucak: {
      romantik: ['Boynuna sarılıp kucağında yavaşça sallanıyorum 🥺💕', 'Alnımı alnına dayayıp ritmi yavaşlatıyorum 💞', 'Seni öperken kalçamı usulca indirip kaldırıyorum 🙈', 'Ellerini belime koyup “beni sen yönet” diyorum 🥰', 'Kollarını sırtıma doluyorum, göğüs göğüse kalıyoruz 💕'],
      notr: ['Ritmi ben tutuyorum.', 'Üstünde yavaşça hareket ediyorum.', 'Omuzlarına tutunuyorum.', 'Biraz hızlanıyorum.', 'Dizlerimi yatağa dayıyorum.'],
      horny: ['Kucağında zıplıyorum, göğüslerim yüzünde 🥵', 'Kalçamı daireler çizerek oynatıyorum üstünde 😈', 'Ellerini kalçama koyup “indir beni” diyorum 🔥', 'Arkama yaslanıp sana tam görüntü veriyorum, hızlanıyorum 🥵', 'Sonuna kadar oturup orada sıkıyorum seni… ahhh 😈']
    },
    dus: {
      romantik: ['Suyun altında sana sokulup boynunu öpüyorum 🥺💕', 'Köpüklü ellerimle sırtını okşuyorum 💞', 'Islak saçlarımı geriye atıp sana sarılıyorum 🙈', 'Su yüzümüzden akarken seni öpüyorum 🥰', 'Kayacağım diye boynuna sıkıca tutunuyorum 🥺'],
      notr: ['Duvara yaslanıyorum.', 'Suyu açıyorum biraz daha.', 'Omzuna tutunuyorum.', 'Bir bacağımı kaldırıyorum.', 'Köpüğü yıkıyorum.'],
      horny: ['Ellerimi fayansa dayayıp kalçamı sana uzatıyorum 🥵', 'Islak tenimi tenine sürtüyorum 😈', 'Bir bacağımı beline kaldırıyorum, daha derin 🔥', 'Sabunlu göğüslerimi göğsünde kaydırıyorum 🥵', 'Camı buğulandıracak kadar yüksek inliyorum 😈']
    },
    anal: {
      romantik: ['Derin nefes alıp gevşiyorum, sana güveniyorum 🥺💕', 'Elini tutup sıkıyorum… yavaş yavaş 💞', 'Yastığa sarılıp kalçamı hafifçe sana doğru itiyorum 🙈', 'Arkama dönüp “iyiyim, devam et” diye gülümsüyorum 🥺', 'Nefesimi seninle aynı ritme getiriyorum 💕'],
      notr: ['Gevşemeye çalışıyorum.', 'Nefesimi düzenliyorum.', 'Biraz bekle. Tamam.', 'Kalçamı kaldırıyorum.', 'Yastığa yaslanıyorum.'],
      horny: ['Kalçamı ellerimle açıp seni iyice içime alıyorum 🥵', 'Geriye doğru itip sonuna kadar oturuyorum 😈', 'Bir yandan kendimi okşuyorum, ahhh 🔥', 'Seni sıkıp bırakıyorum, sıkıp bırakıyorum… hissediyor musun? 😈', 'Belimi eğip “daha sert” diye inliyorum 🥵']
    },
    analcp: {
      romantik: ['Seni içimde tutmak için kalçamı geri itiyorum 🥺💕', 'Elini tutup “çekme” diye fısıldıyorum 💞', 'Titreyerek yastığa sarılıyorum, seni hissediyorum 🥺', 'Arkama dönüp seni öpmek istiyorum 🙈', 'Nefes nefese kalıp sana yaslanıyorum 💕'],
      notr: ['Kıpırdamıyorum.', 'Seni içimde tutuyorum.', 'Nefesleniyorum.', 'Kalçamı geri itiyorum.', 'Yavaşça gevşiyorum.'],
      horny: ['Seni sıkıp son damlana kadar sağıyorum 😈', 'Kalçamı sana bastırıp sıcaklığını içimde hissediyorum 🥵', 'Arkamdan taşmasın diye sıkıyorum… ahhh 🔥', 'Belimi oynatıp seni yeniden sertleştirmeye çalışıyorum 😈', 'Elimi arkaya atıp seni kendime bastırıyorum 🥵']
    },
    creampie: {
      romantik: ['Bacaklarımı beline kilitleyip seni içimde tutuyorum 🥺💕', 'Seni sımsıkı sarıp alnını öpüyorum 💞', 'Sıcaklığını içimde hissedip gözlerimi kapatıyorum 🥰', 'Kulağına “içimde kal biraz” diye fısıldıyorum 🙈', 'Göğsüne başımı koyup nefesimi düzeltiyorum 💕'],
      notr: ['Bacaklarımı bırakmıyorum.', 'İçimde kal.', 'Nefesleniyorum.', 'Kıpırdamıyorum.', 'Sana sarılıyorum.'],
      horny: ['İçimi sıkıp son damlana kadar sağıyorum 😈', 'Kalçamı oynatıp seni içimde tekrar uyandırıyorum 🥵', 'Taşmasın diye bacaklarımı sıkıca kapatıyorum 🔥', 'Parmağımla taşanı alıp ağzıma götürüyorum 😈', 'Üstüne çıkıp bu sefer ben sürmek istiyorum 🥵']
    },
    oral: {
      romantik: ['Gözlerine bakarak dudaklarımı yavaşça kaydırıyorum 🙈💕', 'Dilimle ucunda küçük daireler çiziyorum 🥺', 'Ellerimi kalçana koyup biraz daha derine alıyorum 🙈', 'Arada durup sana gülümsüyorum, sonra devam ediyorum 💕', 'Saçlarımı kulağımın arkasına atıp seni öpüyorum aşağıda 🥰'],
      notr: ['Biraz daha derine alıyorum.', 'Elimle de yardım ediyorum.', 'Hızlanıyorum.', 'Dilimi kullanıyorum.', 'Yavaşlıyorum.'],
      horny: ['Boğazıma kadar alıp orada tutuyorum 😈', 'Dilimi ucunda gezdirip sonra tamamen ağzıma alıyorum 🥵', 'Bir yandan da elimle okşuyorum, gözlerim gözlerinde 🔥', 'Saçımı tutman için elini başıma koyuyorum 😈', 'Ağzımdan çıkarıp yüzüme sürtüyorum, sonra yine yutuyorum 🥵']
    },
    yuz: {
      romantik: ['Gözlerimi kapatıp yüzümü sana kaldırıyorum 🙈', 'Dudaklarımı aralayıp bekliyorum… 🥺', 'Ellerimle seni okşayıp yüzüme yaklaştırıyorum 💕', 'Utanarak gülümsüyorum ama kaçmıyorum 🙈', 'Diz çöküp sana bakıyorum, hazırım 🥺'],
      notr: ['Ağzımı açıyorum.', 'Bekliyorum.', 'Elimle okşuyorum.', 'Gözlerimi kapatıyorum.', 'Yaklaşıyorum.'],
      horny: ['Dilimi çıkarıp yüzümü sana uzatıyorum 😈', 'Seni hızlı hızlı okşayıp “yüzüme” diye yalvarıyorum 🥵', 'Göğüslerimi de kaldırıyorum, her yerime 🔥', 'Gözlerimi senden ayırmadan ağzımı açıyorum 😈', 'Ucunu dudaklarıma sürtüp bekliyorum 🥵']
    },
    altmisdokuz: {
      romantik: ['Ben de dudaklarımı sana kaydırıyorum… 🙈', 'Kalçamı yüzüne biraz indiriyorum 🥺', 'Dilinle titrerken seni daha derine alıyorum 💕', 'Bir an durup inliyorum, sonra devam ediyorum 🙈', 'Ellerimle kalçanı okşayıp seni emiyorum 🥰'],
      notr: ['Ben de devam ediyorum.', 'Ağzıma alıyorum.', 'Kalçamı indiriyorum.', 'Hızlanıyorum.', 'Dilimi kullanıyorum.'],
      horny: ['Yüzüne iyice oturup seni derin derin emiyorum 😈', 'Kalçamı dilinde oynatırken boğazıma kadar alıyorum 🥵', 'Ağzım doluyken inliyorum, titreşimi hissedersin 🔥', 'Seni elimle okşayıp topaklarını yalıyorum 😈', 'Kalçamı yüzüne bastırıp “durma” diye inliyorum 🥵']
    },
    hand: {
      romantik: ['Parmaklarımla yavaşça yukarı aşağı okşuyorum 🙈', 'Bir yandan da boynunu öpüyorum 💕', 'Başımı omzuna koyup elimi hızlandırıyorum 🥺', 'Avucumla ucunu sarıp yavaşça çeviriyorum 🙈', 'Gözlerine bakıp “hoşuna gidiyor mu?” diye soruyorum 💕'],
      notr: ['Hızlandırıyorum.', 'Sıkıca tutuyorum.', 'Yavaşlıyorum.', 'Diğer elimi de kullanıyorum.', 'Ritmi değiştiriyorum.'],
      horny: ['Avucumu sıkıp hızlanıyorum, kulağına inliyorum 😈', 'Ucunu başparmağımla ovuyorum 🥵', 'Avucuma tükürüp yeniden kavrıyorum 🔥', 'Bir elimle okşarken diğeriyle topaklarını tutuyorum 😈', 'Göğüslerimin arasına alıp elimle sıkıştırıyorum 🥵']
    },
    emzirme: {
      romantik: ['Saçlarını okşayıp seni göğsüme bastırıyorum 🥺💕', 'Diğer göğsümü de dudaklarına uzatıyorum 💞', 'Başını kucağıma alıp sallıyorum seni 🥰', 'Alnını öpüp “böyle kal” diyorum 🥺', 'Ellerimi sırtında gezdiriyorum, sen emdikçe 💕'],
      notr: ['Diğer tarafa geçiyorum.', 'Başını tutuyorum.', 'Göğsümü uzatıyorum.', 'Saçını okşuyorum.', 'Biraz yaslanıyorum.'],
      horny: ['Göğsümü avuçlayıp ağzına bastırıyorum 🥵', 'Meme ucumu dudaklarında gezdiriyorum 😈', 'İki göğsümü birleştirip ikisini birden ağzına veriyorum 🔥', 'Sen emerken elimi aşağı kaydırıp seni okşuyorum 😈', 'Başını bastırıp “daha sert em” diye inliyorum 🥵']
    },
    cunni: {
      romantik: ['Parmaklarımı saçlarına geçirip kalçamı hafifçe kaldırıyorum 🥺💕', 'Bacaklarımı biraz daha açıyorum… 🙈', 'Çarşafı tutup dudağımı ısırıyorum 🥺', 'Adını fısıldayarak inliyorum 💕', 'Bacaklarım titrerken seni kendime çekiyorum 🙈'],
      notr: ['Bacaklarımı açıyorum.', 'Saçını tutuyorum.', 'Kalçamı kaldırıyorum.', 'Biraz yukarı.', 'Orada kal.'],
      horny: ['Kalçamı yüzüne bastırıp dilinde sürtünüyorum 🥵', 'Bacaklarımı başına kilitliyorum, kaçamazsın 😈', 'Göğüslerimi sıkarken kalçamı dalgalandırıyorum 🔥', 'Parmaklarımla kendimi açıyorum senin için 😈', 'Saçlarından tutup tam oraya bastırıyorum 🥵']
    },
    opusme: {
      romantik: ['Ellerimi yüzüne koyup daha derin öpüyorum 💋💕', 'Alt dudağını hafifçe ısırıyorum 🥺', 'Burnumu burnuna sürtüp tekrar öpüyorum 🥰', 'Kollarımı boynuna dolayıp parmak uçlarımda yükseliyorum 💕', 'Öpüşürken gülümsüyorum, duruyorum, yine öpüyorum 🙈'],
      notr: ['Seni öpüyorum.', 'Dudağını ısırıyorum.', 'Yaklaşıyorum.', 'Boynunu öpüyorum.', 'Biraz daha.'],
      horny: ['Dilimi ağzında gezdirip seni yatağa itiyorum 😈', 'Öperken elimi aşağı kaydırıyorum 🥵', 'Kucağına çıkıp öpmeye devam ediyorum 🔥', 'Dudağını emip boynuna iniyorum 😈', 'Tişörtünü çıkarırken bile dudaklarımı ayırmıyorum 🥵']
    }
  },
  // Karakter kendi devam ettirdiğinde bazen sıra sende der / pozisyon değiştirmeyi teklif eder
  yourTurn: {
    romantik: ['Şimdi sen… ne yapıyorsun bana? 🥺', 'Söyle aşkım, ne hissediyorsun? 💕'],
    notr: ['Sıra sende.', 'Ne yapıyorsun?'],
    horny: ['Sıra sende… beni nasıl kökleyeceksin? 😈', 'Anlat bana, ne yapıyorsun şimdi? 🥵', 'Durma, anlat… 🔥']
  },
  yourTurnChance: .3,
  switchAsk: {
    romantik: ['Pozisyon değiştirelim mi? {act}? 🙈'],
    notr: ['{act}?'],
    horny: ['Şimdi {act} yapalım mı? 😈', 'Dön bakalım… {act}? 🥵']
  },
  switchChance: .15,
  // "Dur / yeter": sahne biter
  stopRe: /(^|[\s,.!])(dur|yeter|bu kadar|ara verelim|mola|bitirelim)([\s,.!?]|$)/,
  stopped: {
    romantik: ['Tamam aşkım… sarılıp biraz dinlenelim 🥺💕'],
    notr: ['Tamam. Mola.'],
    horny: ['Peki… ama çok bekletme 😈', 'Hmm, mola mı? Tamam ama daha bitmedi 🥵']
  },
  // Kendisi gelir (haz yüksekken)
  climax: {
    romantik: ['Ahh… ben geliyorum… 🥺💕', 'Dur… ahhh… geldim 😭💕'],
    notr: ['Geliyorum.', 'Ah. Geldim.'],
    horny: ['Ahhh! Geliyorum… durma! 🥵', 'Ohhh… geldim… bacaklarım titriyor 😈']
  },
  climaxAt: 70,
  // "Boşalmak üzereyim" denince
  nearRe: /(boşalmak üzere|boşalacağım|boşalıcam|boşalcam|boşalıcağım|gelmek üzere|geliyorum|gelicem|boşalmak istiyorum|boşalayım mı|az kaldı boşal)/,
  doneRe: /(boşaldım|boşalıyorum|akıttım|fışkırttım|bitirdim|geldim)/,
  // Nereye: metinde geçerse
  where: {
    ic: /(içine|içime|içinde|içimde|götüne|kıçına)/,
    agiz: /(ağzına|ağzıma|yüzüne|yüzüme|boğazına|diline)/,
    ust: /(üstüne|üstüme|göğüs|karnına|sırtına|kalçana|popona|dışarı|bacaklarına|eline|elime)/
  },
  // Dayan: henüz bitirmeni istemiyor (Horny çoğunlukla; bir kez)
  hold: {
    romantik: ['Daha değil… biraz daha dayan 🥺', 'Bekle… ben de geleyim 🙈'],
    notr: ['Daha değil.', 'Bekle biraz.'],
    horny: ['Sakın! Daha bitmedi 😈 dayan', 'Hayır hayır, ben gelmeden olmaz 🥵', 'Dayan biraz… daha çok istiyorum 😈']
  },
  holdChance: { romantik: .35, notr: .25, horny: .7 },
  // Acı yüksekken: bitsin ister
  painGo: { romantik: ['Boşal artık… lütfen 🥺'], notr: ['Bitir artık.'], horny: ['Bitir artık, dayanamıyorum 😣'] },
  // İçine girilmeyen olaylarda (oral, handjob, emzirme…) yer isteği: "çıkar" demeden
  askNoPen: {
    agiz: { romantik: ['Ağzıma boşal… 🙈'], notr: ['Ağzıma.'], horny: ['Ağzımda bitir 😈', 'Hadi, ağzıma boşal 🥵'] },
    ust: { romantik: ['Üstüme boşal 🙈'], notr: ['Üstüme.'], horny: ['Göğüslerime boşal 😈', 'Her yerime boşal 🥵'] }
  },
  // Fark etmez
  anywhere: { romantik: ['Boşal… nereye istersen 🙈'], notr: ['Boşal.'], horny: ['Hadi boşal, nereye istersen 😈'] },
  // Bitti: istediği yere / başka yere
  pleased: { romantik: ['Tam istediğim gibi 🥰💕'], notr: ['İyi.'], horny: ['Mmm… tam istediğim yere 😈', 'Bayıldım 🥵'] },
  other: { romantik: ['{x} isterdim ama olsun 🙈'], notr: ['{x} isterdim. Olsun.'], horny: ['{x} isterdim ama bu da olur 😏'] },
  // İçine girilmeyen olaylarda bitiriş sahnesi
  outScene: {
    agiz: ['{name} seni ağzından çıkarmıyor; ağzına boşalıyorsun, son damlana kadar bırakmıyor. 👄',
      '{name} gözlerini senden ayırmadan ağzını açıyor; dilinin üstüne boşalıyorsun, gülümseyip yutuyor. 👄'],
    ust: ['{name} elini hızlandırıyor; göğüslerinin üstüne boşalıyorsun. Parmaklarıyla tenine yayıyor. 💧',
      '{name} sana yaslanıyor; karnının üstüne akıyorsun. Nefes nefese gülüyor. 💧']
  }
};

// Creampie sonrası ve içindeyken: "İçinde kal", "İçindeyken tekrar" (sadece creampie / anal creampie tempolarında), "Çıkar" kapanışı (içine girilen her olayda).
// Yüksek tempoda karakter "çıkar" isteyebilir; devam edebilirsin, tepkisi acı seviyesine göre değişir (PAIN). {act} olay, {n} tur.
window.CP = {
  events: ['creampie', 'analcp'],
  pen: ['missionary', 'doggy', 'anal', 'kucak', 'dus', 'mutfak', 'creampie', 'analcp'], // içine girilen olaylar ("çıkar" bunlarda geçerli)
  kal: {
    label: 'İçinde kal', emoji: '🫂', fav: 'romantik', ex: 'içinde kalayım',
    re: /(içinde kal|içimde kal|çıkarma|böyle kal|bekle böyle|çıkmayayım|çıkmıyorum)/,
    scene: [
      '{name} bacaklarını beline dolayıp seni bırakmıyor. İçinde kalıyorsun; nefesleriniz yavaşça düzeliyor, alnı alnına yaslı… 🫂',
      '{name} sırtını göğsüne dayıyor, elini eline kenetliyor: “Kıpırdama…” İçindeki sıcaklığı hissedip gözlerini kapatıyor. 💞',
      '{name} üstünde hareketsiz kalmanı istiyor; ara ara kasılıp gülümsüyor: “Hâlâ hissediyorum…” 😌',
      '{name} yüzünü boynuna gömüp derin bir nefes alıyor. İçinde kaldıkça yavaşça tekrar sertleştiğini fark edip kıkırdıyor. 😏'
    ],
    a: {
      romantik: ['Hiç çıkma… böyle kalalım 🥺💕', 'Seni içimde hissetmek çok güzel 🥰', 'Kalbin hâlâ küt küt atıyor 💞'],
      notr: ['İyi. Kal.', 'Böyle iyi.'],
      horny: ['Çıkma sakın… tekrar sertleşmeni bekliyorum 😈', 'Mmm… hâlâ sıcacık içim 🥵', 'Kıpırdama… biraz sonra ikinci tur 😏']
    }
  },
  tekrar: {
    label: 'İçindeyken tekrar', emoji: '💦💦', fav: 'horny', ex: 'tekrar içine boşalayım',
    re: /(tekrar (içine |içime )?boşal|bir daha (içine|içime|boşal|doldur)|ikinci tur|üçüncü tur|bir tur daha|yine doldur|tekrar doldur|yine içine|yine içime)/,
    rounds: {
      2: ['Çıkmadan yeniden başlıyorsun. {name} şaşkınlıkla inliyor: “Daha… daha yeni…” İkinci tur ilkinden yavaş başlıyor, sonra hızlanıyor; ikinci kez içine boşalıyorsun. 💦',
        '{name} kalçasını sana doğru itiyor: “Bir daha doldur beni…” İçindeki sıcaklığın üstüne ikinci tur geliyor; sonunda ikiniz birden titriyorsunuz. 💦💦',
        'Şak şak şak… İkinci tur ilkinden de sert. {name} çarşafları avuçlayıp inliyor; yine içine boşalıyorsun. 💦'],
      3: ['Üçüncü tur. {name} artık sesini tutamıyor, çarşafları avuçluyor; içi taşarken bir kez daha boşalıyorsun. 💦💦💦',
        '{name} nefes nefese: “Üç… inanamıyorum…” Bacakları titrerken üçüncü kez içine akıtıyorsun. 💦'],
      more: ['{n}. tur. {name} yorgunluktan gülüyor ama bırakmıyor; bir kez daha içini dolduruyorsun, taşan sıcaklık bacaklarından süzülüyor. 💦',
        '{name} kollarını iki yana bırakmış, sadece inliyor: “{n}. kez… delisin…” Yine içine boşalıyorsun. 💦💦']
    },
    a: {
      romantik: ['Bir daha mı? 🙈 tamam… ama yavaş 💕', 'Ahh… içim zaten dolu 🥺', 'Seninle hiç doymuyorum 🥰'],
      notr: ['Bir daha mı? Peki.', 'Of. Tamam, son.'],
      horny: ['Evet! Bir daha doldur 🥵', 'Çıkmadan mı? İşte bu 😈', 'Taşana kadar doldur beni 🔥']
    },
    hate: { romantik: ['Bir daha mı… pek sevmem ama peki 🥺'], notr: ['Sevmem bunu. Bir kere daha, o kadar.'], horny: ['Hmm… bu kadarı fazla ama hadi 😏'] },
    after: {
      romantik: ['İçim sıcacık… 🥺💕', 'Bacaklarım titriyor 🙈'],
      notr: ['Tamam. Yeter bence.', 'İyiydi.'],
      horny: ['Taşıyorum şu an 🥵', 'Hâlâ doymadım 😈', 'Bir tur daha dayanırım 🔥']
    },
    tired: { romantik: ['Gerçekten yoruldum 🥺 sarılalım mı?'], notr: ['Yoruldum. Yeter.'], horny: ['Ahh… enerjim bitti 🥵 biraz dinlenelim, sonra 😈'] },
    stop: { romantik: ['Bu kadarı yeter aşkım 🥺 sarıl bana'], notr: ['Yeter.', 'Bu kadar.'], horny: ['Yeter artık… şimdilik 😏'] },
    // Yorgun / yeter dedikten sonra: "olur" → sarılırlar; ikna sözleri → ihtimalle bir tur daha
    rest: {
      hugRe: /(sarıl|kollarıma|dinlen|uyuyalım|yatalım)/,
      persuadeRe: /(hadi|lütfen|bir tur daha|son (bir|kez|tur)|biraz daha|dayan|kıyamazsın|ne ?olur|n'?olur|yapma böyle|bir kere daha|yine yapalım|ikna)/,
      chance: { romantik: .5, notr: .3, horny: .8 }, drop: .2, energy: 20,
      hugScene: [
        '{name} terli tenini sana yaslıyor, başını göğsüne koyuyor. Kalbinin küt küt atışını dinlerken gözleri kapanıyor… 🫂',
        'Sırt sırta değil, sımsıkı sarılıyorsunuz. {name} bacağını üstüne atıp derin bir nefes veriyor: “Böyle kalalım…” 💞',
        '{name} yorganı üstünüze çekip boynuna sokuluyor; nefesi yavaş yavaş düzeliyor. 😌'
      ],
      hugA: {
        romantik: ['Seni çok seviyorum 🥺💕', 'En sevdiğim kısım bu 🥰', 'Bırakma beni 💞'],
        notr: ['İyi.', 'Böyle iyi.'],
        horny: ['Biraz dinleneyim, sonra yine 😈', 'Bacaklarım hâlâ titriyor 🥵']
      },
      yes: {
        romantik: ['Of… sana hayır diyemiyorum ki 🙈 ama son, söz mü?', 'Peki peki… ama yavaş 🥺💕'],
        notr: ['Peki. Son kez.', 'Tamam. Ama son.'],
        horny: ['İkna oldum 😈 gel buraya', 'Yorgunum ama dayanamam sana 🥵']
      },
      no: {
        romantik: ['Gerçekten yapamam aşkım 🥺 sadece sarıl bana', 'Bacaklarımı hissetmiyorum 🙈 yarın, söz'],
        notr: ['Hayır. Yoruldum dedim.', 'Olmaz.'],
        horny: ['İnan ki istiyorum ama hiç gücüm yok 😩', 'Biraz nefes al, sonra 😏']
      }
    },
    limit: { romantik: 3, notr: 2, horny: 99, hate: 2 } // en fazla tur
  },
  cikar: {
    label: 'Çıkar', emoji: '💧', ex: 'çıkarıyorum',
    re: /(^|\s)(çıkar|çıkarıyorum|çıkardım|çıkarayım|çekiyorum|çektim|çıkıyorum|çıktım)(?=$|[\s!.?,])/,
    drip: [
      'Yavaşça çıkıyorsun. {name} derin bir nefes veriyor; içinden taşan sıcaklık bacaklarının arasından çarşafa süzülüyor. 💧',
      '{name} sen çekilince hafifçe inliyor, elini bacaklarının arasına götürüp gülümsüyor: “Her yer sen oldu…” 💧',
      'Çıktığın an {name} kasılıyor; akan izleri parmaklarıyla takip edip sana gösteriyor. 😏💧'
    ],
    out: [
      'Son anda çıkıyorsun; {name} kendini sana çeviriyor ve karnının üstüne boşalıyorsun. Nefes nefese gülüyor. 💧',
      '{name} hemen dönüp önüne diz çöküyor; çıktığın gibi göğüslerinin üstüne boşalıyorsun. 💧',
      'Çıkıyorsun, {name} sırtüstü uzanmış; kalçasının üstüne akıyorsun. Bir süre kıpırdamadan öylece kalıyor. 😌'
    ],
    a: {
      romantik: ['Gel buraya, sarıl bana 🥺💕', 'Çok güzeldi… 🥰'],
      notr: ['Tamam.', 'İyiydi.'],
      horny: ['Şimdiden özledim 😈', 'Bak ne yaptın bana 🥵']
    }
  },
  // Karakterin creampie'den sonra kendi teklifi ("evet" → başlar)
  offer: {
    kal: { romantik: ['Çıkarma… biraz böyle kalalım mı? 🥺💕', 'Kalsana biraz… 🥰'], notr: ['Kal biraz.'], horny: ['Çıkarma… içimde kal 😈'] },
    tekrar: { romantik: ['Bir tur daha? 🙈'], notr: ['Bir daha mı?'], horny: ['Çıkarma… bir daha doldur beni 😈', 'Hâlâ sertsin… ikinci tur? 🥵', 'Taşana kadar devam? 🔥'] }
  },
  offerChance: { kal: { romantik: .6, notr: .2, horny: .25 }, tekrar: { romantik: .15, notr: 0, horny: .7 } },
  // Yüksek tempoda "çıkar" isteği: acı yüksekse kesin, değilse kişiliğe göre (bitirmeyi dışarıda istemek)
  pull: {
    chance: { romantik: .3, notr: .25, horny: .1 },
    ask: {
      // Acı düşükken: bitirişi başka yerde istemek
      low: { romantik: ['Ahh… çıkar, dışarıda bitir 🥺', 'Çıkar aşkım… üstüme 🙈'], notr: ['Çıkar. Dışarı.', 'İçime değil.'], horny: ['Çıkar… ağzıma ver 😈', 'Çıkar ve göğüslerime boşal 🔥', 'Çıkar, üstüme boşal 🥵'] },
      // Acı yüksekken
      high: { romantik: ['Ahh… acıyor, çıkar lütfen 🥺', 'Dur… çıkar, çok sert 😣'], notr: ['Acıyor. Çıkar.', 'Çıkar, fazla oldu.'], horny: ['Ahh… fazla oldu, çıkar biraz 😣', 'Dur dur… acıttı, çıkar 🥵'] }
    },
    yes: { romantik: ['Teşekkür ederim… 🥺💕', 'Böyle daha iyi 🥰'], notr: ['İyi.', 'Tamam.'], horny: ['Mmm… tam istediğim gibi 😈', 'İyi çocuk 😏'] },
    noRe: /(hayır|çıkarmam|çıkarmayacağım|çıkarmıyorum|çıkarma|durmam|durmayacağım|devam|sert|bitirmeden)/
  }
};

// Acı: her karakterin acı katsayısı (pain) vardır; tempo boyunca acı birikir (0–100) ve cevaplar acı seviyesine göre değişir.
// add: tempo / olaya göre eklenen acı (× katsayı), rest: yavaş / içinde kal azaltır. Dayanılmaz seviyede devam edersen karakter durdurur.
window.PAIN = {
  coefs: [[.6, 'Dayanıklı'], [.8, 'Sağlam'], [1, 'Normal'], [1.2, 'Hassas'], [1.5, 'Çok hassas']],
  start: { anal: 20, analcp: 20, doggy: 10, missionary: 5, kucak: 5, dus: 5, mutfak: 8, creampie: 8 },
  add: { sert: 18, devam: 8, tekrar: 12, ignore: 25 },
  rest: { yavas: 12, kal: 15 },
  levels: [[30, 'hafif'], [60, 'orta'], [85, 'yuksek'], [101, 'dayanilmaz']],
  lines: {
    hafif: {
      romantik: ['Ahh… güzel böyle 🥰', 'Mmm… hiç acımıyor 💕'],
      notr: ['İyi.', 'Sorun yok.'],
      horny: ['Daha… daha 🥵', 'Hiç acımıyor, daha sert 😈']
    },
    orta: {
      romantik: ['Ahh… biraz acıyor ama… güzel 🥺', 'Yavaş… yavaş… 😣💕'],
      notr: ['Biraz acıyor.', 'Hm… dikkat.'],
      horny: ['Acıyor… ama hoşuma gidiyor 🥵', 'Ahhh… tam sınırdayım 😈']
    },
    yuksek: {
      romantik: ['Ahh… çok acıyor 😣 biraz yavaş lütfen', 'Canım yanıyor… 🥺'],
      notr: ['Acıyor. Yavaşla.', 'Fazla oluyor.'],
      horny: ['Ahhh… acıtıyor 😣 ama durma… biraz yavaş', 'Offf… fena acıyor 🥵']
    },
    dayanilmaz: {
      romantik: ['Dur… gerçekten çok acıyor 😢', 'Yeter… dayanamıyorum 😣'],
      notr: ['Dur. Çok acıyor.', 'Yeter.'],
      horny: ['Dur dur… bu kadarı fazla 😣', 'Ahh… gerçekten acıyor, dur 😖']
    }
  },
  // "Çıkar" dediği halde devam edince (acı dayanılmaz değilse)
  ignored: {
    hafif: { romantik: ['Ahh… peki, durma o zaman 🥺', 'Tamam… içimde bitir 🙈'], notr: ['Of. Peki.', 'Tamam, devam.'], horny: ['Ohhh… iyi ki çıkarmadın 🥵', 'Bunu bekliyordum zaten 😈'] },
    orta: { romantik: ['Ahh… acıyor ama… peki 🥺', 'Çıkar demiştim… 😣💕'], notr: ['Çıkar dedim ama… peki.', 'Hm. Acıyor.'], horny: ['Dinlemiyorsun… ama hoşuma gidiyor 🥵', 'Acıyor… durma yine de 😈'] },
    yuksek: { romantik: ['Lütfen… gerçekten acıyor 😢', 'Neden durmuyorsun… 😣'], notr: ['Acıyor dedim.', 'Yavaşla en azından.'], horny: ['Ahh… fazla oluyor 😣 yavaş', 'Acıtıyorsun… 🥵'] }
  },
  ignoredScene: [
    '{name} “çıkar” dese de durmuyorsun; tırnaklarını kollarına geçirip derin bir nefes alıyor. {act} sürüyor… 🔥',
    'Devam ediyorsun. {name} yüzünü yastığa gömüp inliyor; ritim yavaşlamıyor. 🔥'
  ],
  // Dayanılmaz acıda devam edersen: karakter sahneyi bitirir (yakınlık −5, gergin olur)
  stop: {
    romantik: ['Dur dedim! 😢 Gerçekten canımı yaktın…', 'Yeter… bırak beni 😢💔'],
    notr: ['Dur dedim. Bitti.', 'Yeter. Çekil.'],
    horny: ['Dur! Bu fazla 😠 bitti şimdilik', 'Hayır, yeter. Canımı yaktın 😣']
  },
  stopScene: ['{name} seni itip doğruluyor, çarşafı üstüne çekiyor. Bir süre konuşmuyor. 😣']
};

// Teklifler: karakter "X yapalım mı?" der; sıradaki mesajın evet/hayır ise ona göre devam eder
window.OFFER = {
  ask: {
    romantik: ['{act} yapalım mı? 🥺💕', 'Canım {act} istiyor… sen? 🥰', 'Hadi {act}? 😘'],
    notr: ['{act}?', '{act} yapalım mı?'],
    horny: ['{act} yapalım mı? 😈', 'Şu an {act} istiyorum… hadi? 🥵', 'Benimle {act} yapar mısın? 🔥', 'Beni kökler misin? {act} yapalım 😈', 'Seni inletmek istiyorum… {act}? 🥵']
  },
  again: ['Bir daha? 😈 Bu sefer {act}?', 'Bitmedi bence… {act} yapalım mı? 🥵', 'Hâlâ doymadım. {act}? 🔥', 'Tekrar istiyorum… {act}? 😏', 'Ahhh… yetmedi. {act}? 🥵', 'Yine sertleştin mi? {act} yapalım 😈'],
  no: {
    romantik: ['Peki aşkım, sonra 🥺', 'Tamam, beklerim 💕'],
    notr: ['Tamam.', 'Peki.'],
    horny: ['Hmm… peki ama fikrini değiştirirsen buradayım 😈', 'Yazık… 😏']
  },
  yesRe: /^(evet|olur|tamam|hadi|yapalım|tabi|tabii|ok|okey|isterim|olsun|hı ?hı|aynen|kesinlikle|gel)/,
  noRe: /^(hayır|yok|istemem|olmaz|sonra|şimdi değil|hayir)/
};

// Hitap: sadece "aşkımmm", "canım" gibi yazınca aynı şekilde karşılık verir ({w} = senin yazdığın)
// offer: ardından bir olay teklif etme ihtimali
window.HITAP = {
  re: /^(aşkı+m+|canı+m+|bebeği+m+|sevgili+m+|tatlı+m+|hayatı+m+|bi?r?tane+m+|güzeli+m+|prensesi+m+)[\s!.?❤️💕😘🥰😍💋]*$/u,
  a: {
    romantik: ['{w} 💕🥰', '{w} 😘 efendim?', 'Söyle {w} 🥺💞'],
    notr: ['{w}?', 'Efendim?', 'Söyle.'],
    horny: ['{w} 😈', '{w} 🥵 seni istiyorum', 'Efendim {w} 😏', '{w}… ahh 🥵']
  },
  offer: { romantik: .35, notr: .15, horny: .7 }
};

// Sevgi sözcükleri: karakterin cümlelerine ara sıra eklenir (anlatımlara ve zaten hitap içerenlere eklenmez)
window.PETS = {
  romantik: ['aşkım', 'canım', 'balım', 'bebeğim', 'tatlım', 'hayatım', 'bir tanem', 'sevgilim'],
  notr: ['canım'],
  horny: ['aşkım', 'bebeğim', 'balım', 'canım', 'yakışıklım', 'tatlım']
};
window.PET_CHANCE = { romantik: .5, notr: .08, horny: .4 };
window.PET_RE = /(aşkı+m|canı+m|balım|bebeği+m|tatlı+m|hayatım|bi?r ?tanem|sevgilim|yakışıklım)/;

// Karakterler kendiliğinden yazar: giriş cümlesi 3 kademe (romantik / nötr / erotik).
// ask: karakterin sorduğu soru; sıradaki cevabın ASK_REPLY ile değerlendirilir.
window.OPENERS = {
  romantik: [
    { t: 'Merhaba 🌸 profilin çok hoşuma gitti, tanışalım mı? 💕' },
    { t: 'Selam… gülüşün çok tatlıymış 😊💞' },
    { t: 'Hey 🥰 bugün kimseye yazmayacaktım ama sana dayanamadım' },
    { t: 'Merhaba, kahve sever misin? Belki bir gün birlikte içeriz ☕💕', ask: 'kahve' },
    { t: 'Burcun ne? ♈ merak ettim 🥰', ask: 'burc' },
    { t: 'İlk buluşmada nereye gidilir sence? 🌅💕', ask: 'ilk' },
    { t: 'Selam, tek misin? 🙈', ask: 'yalniz', str: true },
    { t: 'Orda mısın? 🥺', str: true }
  ],
  notr: [
    { t: 'Selam.' },
    { t: 'Merhaba, nasılsın?' },
    { t: 'Hey, naber?' },
    { t: 'Selam, nerelisin?', ask: 'city' },
    { t: 'Bugün ne yaptın?', ask: 'gun' },
    { t: 'Film önerin var mı?', ask: 'film' },
    { t: 'Selam tek misin?', ask: 'yalniz', str: true },
    { t: 'Orda mısın?', str: true }
  ],
  erotik: [
    { t: 'Selam 😏 kaç cm?', ask: 'cm' },
    { t: 'Seks sever misin? 😈', ask: 'seks' },
    { t: 'En sevdiğin pozisyon ne? 🔥', ask: 'poz' },
    { t: 'Bu gece yalnız mısın? 😏', ask: 'yalniz' },
    { t: 'Bugün çok azgınım… sen? 🥵', ask: 'seks' },
    { t: 'Şu an ne giyiyorsun? 😏', ask: 'giyim' },
    { t: 'Fantezin ne? 😈', ask: 'fantezi' },
    { t: 'Tahmin et ne giyiyorum 🔥', ask: 'tahmin' },
    { t: 'En son ne zaman yaptın? 🥵', ask: 'ensen' },
    { t: 'Şu an sertleştin mi? 😏', ask: 'sert' },
    { t: 'Beni inletebilir misin? 😈', ask: 'inlet' },
    { t: 'Selam tek misin? 😏', ask: 'yalniz', str: true },
    { t: 'Orda mısın? 🥵', str: true },
    { t: 'Yaramazlık yapalım mı? 😈', ask: 'seks', str: true },
    { t: 'Fantezilerin neler? 🔥', ask: 'fantezi', str: true }
  ]
};
// Akış: fotoğrafsız yazı gönderileri (kişiliğe göre; her karakter günde 2 tane, her gün değişir)
window.TEXT_POSTS = {
  romantik: [
    'Dün gece rüyamda biri vardı… sabah çarşaflar dağınıktı 🙈',
    'Bazen sadece birinin kollarında uyanmak istiyorum 🥺💕',
    'Yağmur yağıyor, battaniye hazır… eksik olan tek şey sen 🌧️💞',
    'Boynuma öpücük konduran biri olsa keşke 🙈',
    'Mum ışığı, şarap, yavaş bir müzik… gerisi hayal 🕯️🍷',
    'Bugün kendimi çok güzel hissediyorum, biri fark etsin istiyorum 🥰',
    'Kalbim hızlı atıyor, sebebini söylemeyeceğim 🙈💕',
    'Banyoda köpükler içindeyim… yalnızım 🛁🥺'
  ],
  notr: [
    'Uyuyamadım.',
    'Sıcak. Üstümde pek bir şey yok.',
    'Duştan çıktım. Saçlarım ıslak.',
    'Bu gece canım sıkılıyor.',
    'Yatak çok büyük geliyor bazen.',
    'Kimse yazmıyor. İlginç.',
    'Yeni iç çamaşırı aldım. Kimse görmeyecek tabii.',
    'Kahve, yatak, sessizlik.'
  ],
  horny: [
    'Şu an yataktayım, elim bacaklarımın arasında 🥵 biri gelsin',
    'Bu gece birinin beni masaya yatırmasını istiyorum 😈',
    'Uyuyamadım… aklım hep o anda 🥵',
    'Altıma hiçbir şey giymedim, kimse bilmiyor 😏',
    'Şak şak sesini özledim 😈 anlayan anladı',
    'Göğüslerim bugün çok hassas, sütyen bile batıyor 🥵',
    'Biri yüzüme… yok yok, söylemeyeyim 😈',
    'Komşular dün gece beni duymuştur 🙈🔥',
    'Saçlarımı çeken birini arıyorum, başvurular DM 😏',
    'Islandım ve sebebi sensin… evet, sen, bunu okuyan 🥵'
  ]
};
// str: true olan giriş mesajında son kelimenin son harfleri kişiliğe göre uzar ("misiin?", "misiiiinn?"); nötr uzatmaz
window.STRETCH = { romantik: 2, horny: 4 };
// Hangi kişilik hangi kademeyle başlar (olasılık)
window.OPENER_TIER = {
  romantik: { romantik: .8, notr: .2, erotik: 0 },
  notr: { romantik: .2, notr: .7, erotik: .1 },
  horny: { romantik: 0, notr: .2, erotik: .8 }
};
// Sohbet bir süre sessiz kalınca karakter yine yazar
window.PINGS = {
  romantik: ['Seni düşünüyordum 🥰', 'Neredesin, özledim 🥺💕', 'Günün nasıl geçti? 🌸'],
  notr: ['Naber?', 'Ne yapıyorsun?', 'Orada mısın?'],
  horny: ['Canım çok sıkılıyor… gel 😈', 'Şu an aklımdan neler geçiyor bilsen 🥵', 'Yalnızım, gelsene 😏', 'Seni düşünüp inliyorum… 🥵', 'Offf… biri gelip beni köklese 😈']
};
// Günün saatine göre (uyku saatlerine göre hesaplanır; her biri günde bir kez, seninle konuşmuş karakterlerden)
window.DAYPART = {
  sabah: { label: 'Günaydın', icon: '☀️', when: 'uyandıktan sonraki 2 saat', a: {
    romantik: ['Günaydın ☀️ ilk seni düşündüm 🥰', 'Günaydın 🌸 kahveni içtin mi? ☕💕'], notr: ['Günaydın.', 'Uyandım.'],
    horny: ['Günaydın 😏 uyandım, yatakta seni bekliyorum', 'Sabah sabah aklım sende 😈'] } },
  ogle: { label: 'Öğlen', icon: '🍝', when: '12:00–14:00', a: {
    romantik: ['Yemek yedin mi? 🍝 kendine iyi bak 💕', 'Öğle arası seni düşündüm 🥰'], notr: ['Öğle arası.', 'Yemek yedin mi?'],
    horny: ['Öğle arasında aklım sende 😏', 'Öğle tatilinde bir kaçamak? 😈'] } },
  gece: { label: 'İyi geceler', icon: '🌙', when: 'uyumadan önceki 2 saat', a: {
    romantik: ['İyi geceler 🌙 rüyamda gör beni 💕', 'Uyumadan önce seni düşündüm 🥺🌙'], notr: ['Yatıyorum. İyi geceler.', 'İyi geceler.'],
    horny: ['Yatakta tek başımayım… 🥵', 'Uyumadan önce biraz eğlenelim mi? 😈', 'Yatakta tek başıma inliyorum… gelsene 🥵'] } }
};
// Cevapsız kalınca: kendiliğinden attığı mesajlardan "after" kadarı cevapsız kalırsa tepki verir ve yazmayı bırakır.
// Nötr hiçbir şey demeden bırakır (a boş). Sen yazınca back cümlesiyle döner.
window.IGNORED = {
  after: 2,
  a: { romantik: ['Görüldü mü attın 😒💔', 'Cevap vermeyecek misin? 🥺', 'Peki… ben de yazmam o zaman 😔'], notr: [],
    horny: ['Peki, başkası ilgilenir 😏', 'Cevap yok mu? Kaybeden sensin 😈'] },
  aff: { romantik: -3, notr: -1, horny: -1 },
  back: { romantik: ['Sonunda yazdın 😒 ama affettim 🥺💕', 'Hani beni unutmuştun? 😤💕'], notr: ['Oo, geldin.', 'Hm, yazdın.'],
    horny: ['Döndün demek 😏', 'Biliyordum geri geleceğini 😈'] }
};

// Karakterin sorduğu erotik/özel sorulara verdiğin cevaplar
window.ASK_REPLY = {
  cm: {
    big: ['Vay 😳🔥 merak ettim şimdi', 'Ciddi misin? 🥵', 'Hmm, beğendim 😈'],
    small: ['Önemli olan nasıl kullandığın 😏', 'Bence yeterli 😉'],
    none: ['Söylemek istemiyorsan söyleme 😏', 'Utandın mı? 😄']
  },
  // Kalınlık: kelime (kalın / orta / ince) ya da sayı (≤ 7 çap, üstü çevre cm)
  kalin: {
    kalinRe: /(çok kalın|kalın|bilek|kola kutusu|şişman|dolgun)/, inceRe: /(ince|zayıf|kalem)/, ortaRe: /(orta|normal|standart|ortalama)/,
    kalin: { romantik: ['Kalın mı 😳 acıtır mı ki… 🙈', 'Ay… parmaklarım birleşmez o zaman 🙈💕'], notr: ['Kalın. Anladım.', 'Hm. Zorlar.'],
      horny: ['Kalın 🥵 beni zorlamanı istiyorum', 'Ohhh… gerilmek istiyorum 😈', 'Elime sığmayacak demek 🔥'] },
    orta: { romantik: ['Tam kararında 🥰', 'Bence mükemmel 💕'], notr: ['Normal. İyi.', 'Yeterli.'], horny: ['Tam kıvamında 😈', 'Elime tam oturur 😏'] },
    ince: { romantik: ['Önemli değil ki 🥰 sen önemlisin', 'Hiç sorun değil 💕'], notr: ['Olsun.', 'Sorun değil.'], horny: ['Uzunluğuyla telafi edersin 😏', 'Derine gidersin o zaman 😈'] },
    none: { romantik: ['Söylemezsen ben hayal ederim 🙈'], notr: ['Peki.'], horny: ['Gizlemek yok 😏 görünce anlarım'] }
  },
  seks: {
    yes: ['Ben de 😈 hem de çok', 'Anlaşacağız gibi 🔥', 'Güzel… 🥵'],
    no: ['Hmm, peki 😅', 'Belki fikrin değişir 😏']
  },
  poz: { ev: ['{act} {mi}? Güzel seçim 😏'], none: ['İlginç 😄 ben {act} severim', 'Hmm… benimki {act} 🔥'] },
  yalniz: { yes: ['O zaman yanına geleyim mi? 😏', 'Yalnız kalmana izin vermem 😈'], no: ['Hmm, kıskandım 😒', 'Yazık… 😏'] },
  kahve: { yes: ['O zaman bir gün birlikte içeriz ☕💕'], no: ['Çay da olur 😊🍵'] },
  // Aşağıdakiler: rules (ilk tutan, {x} = yakalanan kelime) yoksa any; xs varsa {x} oradan seçilir.
  // offer: ardından olay teklif etme ihtimali (kişiliğe göre); aff: yakınlık.
  burc: { aff: 1,
    rules: [{ re: /(koç|boğa|ikizler|yengeç|aslan|başak|terazi|akrep|yay|oğlak|kova|balık)/, a: {
      romantik: ['{x} mı? Bizim burçlar çok uyumlu 🥰✨', '{x}… biliyordum, çok belli 😊💕'], notr: ['{x}. Fena değil.', 'Hm, {x}.'],
      horny: ['{x} mı? {x}ler yatakta çok iyidir derler 😏', '{x}… ateşli bir burç 😈'] } }],
    any: { romantik: ['Burcunu bilmiyor musun? 😄 doğum gününü söyle, ben bulurum 💕'], notr: ['Peki.'], horny: ['Burç boş ver, sen bana gel 😏'] } },
  ilk: { aff: 2, offer: { horny: .4 },
    any: { romantik: ['Çok romantik 🥺💕 kabul ediyorum!', 'Ay bayıldım 😍 beni oraya götürür müsün?'], notr: ['Olabilir.', 'Mantıklı.'],
      horny: ['İlk buluşma benim evde olsa? 😈', 'Güzel… ama dönüşü bende 😏'] } },
  gun: { offer: { horny: .5 },
    any: { romantik: ['Yorulmuşsundur 🥺 sarılayım mı?', 'Anlattığın için teşekkürler 💕 benim günüm de seninle güzelleşti'], notr: ['Anladım.', 'Benimki de sıradandı.'],
      horny: ['Günün bitti, gece başlasın 😈', 'Rahatlamaya ihtiyacın var gibi 😏'] } },
  film: { offer: { horny: .4 },
    rules: [{ re: /(yok|bilmiyorum|aklıma gelmiyor)/, a: { romantik: ['O zaman birlikte seçeriz 🍿💕'], notr: ['Ben bulurum.'], horny: ['Film boş ver, Netflix and chill? 😏'] } }],
    any: { romantik: ['Not aldım 🍿 birlikte izleyelim mi? 🥰'], notr: ['Not aldım.', 'Bakarım.'], horny: ['İzleriz… ama pek izleyeceğimizi sanmıyorum 😈'] } },
  giyim: { offer: { romantik: .1, notr: .1, horny: .6 },
    rules: [{ re: /(çıplak|hiçbir şey|hiç bir şey|bir şey yok|boxer|külot|iç çamaşır)/, a: { romantik: ['Ay 🙈 utandım…'], notr: ['Hm.'], horny: ['Çok iyi 🥵 öyle kal', 'Tam istediğim gibi 😈'] } }],
    any: { romantik: ['Rahat bence 😊 ben de pijamalarımdayım 💕'], notr: ['Tamam.'], horny: ['Çıkar onları 😈', 'Hepsini çıkarmanı istiyorum 🥵'] } },
  tahmin: { offer: { romantik: .1, horny: .6 }, xs: ['dantel bir gecelik', 'sadece senin tişörtün', 'kırmızı iç çamaşırı', 'hiçbir şey 🙈', 'büyük bir hırka ve çorap'],
    any: { romantik: ['Hihi 🙈 aslında {x} 💕'], notr: ['Yanlış. {x}.'], horny: ['Yaklaştın 😏 aslında {x}', 'Bilemedin… {x} 😈 görmek ister misin?'] } },
  ensen: { offer: { horny: .6 },
    rules: [
      { re: /(bugün|dün|az önce|bu sabah)/, a: { romantik: ['Ay 🙈 kıskandım biraz'], notr: ['Hm.'], horny: ['O zaman formdasın 😈'] } },
      { re: /(uzun|hatırlamıyorum|çok oldu|yıl|aylar|\d+ ay|hiç)/, a: { romantik: ['O zaman seni bekleyen biri var 🥺💕'], notr: ['Anladım.'], horny: ['Bunu düzeltmemiz lazım 🥵', 'Ben de… bu gece telafi edelim mi? 😈'] } }],
    any: { romantik: ['Bunu sorduğuma inanamıyorum 🙈'], notr: ['Peki.'], horny: ['Hmm… benim de çok oldu 😏'] } },
  sert: { offer: { romantik: .2, notr: .2, horny: .7 },
    rules: [
      { re: /^(hayır|yok|değil|henüz)/, a: { romantik: ['Hihi 🙈 iyi o zaman'], notr: ['Peki.'], horny: ['Ben seni sertleştiririm 😈', 'Bekle sen… birazdan olursun 😏'] } },
      { re: /(evet|hem de|çok|taş gibi|sertleştim|tabi)/, a: { romantik: ['Ay 🙈 benim yüzümden mi?'], notr: ['Of. Tamam.'], horny: ['Ohhh 🥵 göster bana', 'Ahhh… onu hemen istiyorum 😈'] } }],
    any: { romantik: ['Bunu sorduğuma inanamıyorum 🙈'], notr: ['Hm.'], horny: ['Cevap vermediğine göre evet 😏'] } },
  inlet: { offer: { romantik: .2, notr: .2, horny: .8 },
    rules: [
      { re: /^(hayır|yok|bilmem|emin değilim)/, a: { romantik: ['Ben öğretirim 🥰'], notr: ['Peki.'], horny: ['Yazık… o zaman ben seni inleteyim 😈'] } },
      { re: /(evet|tabi|hem de|bağır|sabaha kadar|kesinlikle)/, a: { romantik: ['Ahh 🙈 o zaman yavaş yavaş 💕'], notr: ['Göreceğiz.'], horny: ['Ahhh… kanıtla 😈', 'Ohhh, şimdiden inliyorum 🥵'] } }],
    any: { romantik: ['Hihi 🙈'], notr: ['Hm.'], horny: ['Lafla olmaz, göster 😈'] } },
  // fantezi: poz gibi; bir olay adı geçerse onu teklif eder
  fantezi: { ev: { romantik: ['{act} {mi}? 🙈 seninle olur 💕'], notr: ['{act}. Olabilir.'], horny: ['{act} {mi}? Hemen yapalım 😈'] },
    none: { romantik: ['Çok tatlı 🥰 benimki {act} 💕'], notr: ['İlginç. Benimki {act}.'], horny: ['Hmm 🔥 benimki {act}… dene beni 😈'] } },
  yesRe: /(evet|severim|seviyorum|tabi|tabii|hı ?hı|olur|çok|yalnızım|tekim|tek başıma|bekarım|aynen|bayılırım|yapalım|hadi)/,
  noRe: /(hayır|yok|sevmem|pek değil|değilim|yalnız değilim|sevgilim var)/
};
// Karakterin takip edilmeyen bir sorusuna kısa evet / hayır cevabı (konu değiştirmeden)
window.QA_ACK = {
  yes: { romantik: ['Hihi 🥰 bildim zaten', 'Çok tatlısın 💕', 'Biliyordum 😊'], notr: ['Tamam.', 'Anladım.'], horny: ['Hmm 😏 güzel', 'Bunu duymak hoşuma gitti 😈', 'Biliyordum 🔥'] },
  no: { romantik: ['Hıı 🥺 peki', 'Olsun 💕'], notr: ['Peki.', 'Hm.'], horny: ['Yazık 😏', 'Hmm… fikrini değiştiririm ben 😈'] },
  any: { romantik: ['Anlattığın için teşekkürler 🥰', 'Hihi 😊 tam senden beklenir 💕', 'Ay çok tatlı 🥺'], notr: ['Anladım.', 'Hm, peki.'], horny: ['Hmm 😏 hoşuma gitti', 'Bunu aklımda tutacağım 😈', 'Devam et, dinliyorum 🔥'] }
};

// Tanınmayan bir soru: konu dışı yedek mesaj yerine soruya değinip geçiştirir
window.Q_DODGE = {
  romantik: ['Hmm 🤔 bunu hiç düşünmemiştim… sen ne dersin? 💕', 'Ay zor soru 🙈 önce sen söyle', 'Bilmem ki 😊 sence?'],
  notr: ['Bilmem.', 'Hiç düşünmedim.', 'Sen ne düşünüyorsun?'],
  horny: ['Soru sorma, gel 😈', 'Hmm 😏 cevabı yüz yüze veririm', 'Bilmem… ama sen sorunca aklıma başka şeyler geliyor 🔥']
};

// Soru grupları (kitaplar ve Tüm Cevaplar paneli bunlara göre gruplar)
window.Q_CATS = {
  ovgu: ['💐', 'Övgü', 'Güzelliğine, gözlerine, kokusuna, sesine, tarzına, mesleğine, şehrine… iltifat'],
  romantik: ['💞', 'Romantik sözler', 'Seviyorum, özledim, seni düşünüyorum, buluşalım'],
  azgin: ['🔥', 'Azgın sözler', 'Çok azdım, seni istiyorum, ıslandın mı'],
  tanisma: ['👋', 'Tanışma', 'Selam, hal hatır, ad, yaş, şehir, meslek'],
  kalip: ['💬', 'Kalıp ifadeler', 'İyiyim, günaydın, iyi geceler, teşekkürler, haha, özür'],
  vucut: ['👙', 'Vücut', 'Göğüs, kalça, boy ve beden'],
  kisilik: ['🎭', 'Kişilik', 'Karakteri ve hobileri'],
  kaba: ['💢', 'Kabalık', 'Hakaret: yakınlığı ve ruh halini düşürür']
};

// Sorular. id/name/cat: kitaplar için; ex: Deney'de denenecek örnek; aff: yakınlığa eklenen/çıkarılan puan.
// Sıra önemlidir: mesaj ilk eşleşen kurala gider (ör. "göğüslerin çok güzel" önce övgüye, "göğüslerin kaç beden" vücuda).
window.QUESTIONS = [
  { id: 'hakaret', name: 'Hakaret', cat: 'kaba', ex: 'aptal', re: /(salak|aptal|çirkin|şişko|gerizekalı|mal mısın|kaltak)/, aff: -10, a: {
    romantik: ['Bu çok kırıcıydı 😢💔', 'Bunu hak etmedim… 🥺'], notr: ['Kaba.', 'Gerek yoktu.'], horny: ['Bana öyle konuşamazsın 😒', 'Havam kaçtı.'] } },

  // --- Romantik sözler ---
  { id: 'seviyor_mu', name: 'Beni seviyor musun', cat: 'romantik', ex: 'beni seviyor musun', re: /(beni seviyor mu|benden hoşlanıyor mu|bana aşık mı|beni sevdin mi)/, aff: 2, a: {
    romantik: ['Sence? 🥺💕 her gün biraz daha', 'Seviyorum tabii ki 🥰 sorma öyle', 'Kalbim sana çarpıyor 💞'], notr: ['Hoşlanıyorum.', 'Galiba.', 'Bilmem… olabilir.'],
    horny: ['Seviyorum… özellikle bedenini 😈', 'Bu gece göstereyim mi ne kadar sevdiğimi? 🔥'] } },
  { id: 'sevgili_ol', name: 'Sevgilim olur musun', cat: 'romantik', ex: 'sevgilim olur musun', re: /(sevgilim olur mu|benimle çıkar mı|çıkalım mı|benim ol|sevgili olalım)/, aff: 3, a: {
    romantik: ['Ayy 🥺 evet, evet, evet! 💕', 'Bunu bekliyordum 🥰 tabii ki'], notr: ['Olabilir.', 'Düşüneyim… tamam.'],
    horny: ['Sevgilin olursam her gece benimsin ama 😈', 'Olurum… şartlarımı yatakta konuşuruz 🔥'] } },
  { id: 'ozledin_mi', name: 'Beni özledin mi', cat: 'romantik', ex: 'beni özledin mi', re: /(beni özledin mi|özledin mi|özlüyor musun)/, aff: 2, a: {
    romantik: ['Çok 🥺 nerelerdeydin?', 'Hem de nasıl 💕 bir daha bu kadar gitme'], notr: ['Biraz.', 'Özledim.'],
    horny: ['Özlemek ne kelime… bedenim seni istedi 🥵', 'Çok… gel de göstereyim 😈'] } },
  { id: 'ne_dusunuyorsun', name: 'Ne düşünüyorsun', cat: 'romantik', ex: 'ne düşünüyorsun', re: /(ne düşünüyorsun|aklında ne var|kafanda ne var|neyi düşünüyorsun)/, aff: 1, a: {
    romantik: ['Seni 🥰', 'Seninle bir gün nasıl geçerdi diye hayal kuruyorum 💕'], notr: ['Hiçbir şey.', 'Günü düşünüyorum.'],
    horny: ['Söylesem utanırsın 😏', 'Seni çıplak düşünüyordum 😈'] } },
  { id: 'ask', name: 'Seni seviyorum', cat: 'romantik', ex: 'seni seviyorum', re: /(seni seviyorum|aşığım|hoşlanıyorum|sana aşık)/, aff: 4, a: {
    romantik: ['Ben de seni çok seviyorum 🥰💕', 'Kalbim eridi 🥺💞', 'Bunu duymak çok güzel 😍'], notr: ['Ben de.', 'Güzel.'],
    horny: ['Ben de… hem de çok 😈', 'Göster o zaman 🔥'] } },
  { id: 'ozledim', name: 'Özledim', cat: 'romantik', ex: 'seni özledim', re: /(özledim|özlüyorum|özlemişim)/, aff: 3, a: {
    romantik: ['Ben de seni çok özledim 🥺💕', 'Hemen sarılmak istiyorum 🤗💞'], notr: ['Ben de.', 'Buradayım.'],
    horny: ['Özlediysen gel 😏', 'Ben de seni… her yerinle 😈'] } },
  { id: 'dusunuyorum', name: 'Seni düşünüyorum', cat: 'romantik', ex: 'aklım hep sende', re: /(seni düşünüyorum|aklım sende|aklımdan çıkmıyorsun|rüyamda)/, aff: 3, a: {
    romantik: ['Ay çok tatlısın 🥰 ben de seni düşünüyordum', 'Rüyamda da sen vardın 💭💕'], notr: ['Öyle mi?', 'Hm, güzel.'],
    horny: ['Ne düşünüyorsun bakalım 😏', 'Benim aklımdaki daha yaramaz 😈'] } },
  { id: 'bulusma', name: 'Buluşalım', cat: 'romantik', ex: 'buluşalım mı', re: /(buluşalım|buluşalım mı|görüşelim|yanına geleyim|yanıma gel|bir kahve içelim)/, aff: 2, a: {
    romantik: ['Çok isterim 🥰 nereye gidelim?', 'Sahilde yürüyüş? 🌅💕'], notr: ['Olabilir.', 'Bakarız.'],
    horny: ['Gel, kapı açık 😈', 'Ne zaman? Şimdi mi? 🥵'] } },

  // --- Azgın sözler ---
  // fav: {act} karakterin sevdiği olaylardan biri
  { id: 'pozisyon', name: 'En sevdiği pozisyon', cat: 'azgin', fav: true, ex: 'en sevdiğin pozisyon ne', re: /(pozisyon|en çok neyi seversin|yatakta ne seversin|en sevdiğin şey ne)/, aff: 2, a: {
    romantik: ['Hihi 🙈 {act}… ama seninle olunca hepsi güzel 💕', 'Utandım ama… {act} 🥰'], notr: ['{act}.', 'Bence {act}.'],
    horny: ['{act} 😈 deneyelim mi?', 'Kesinlikle {act} 🥵 düşünmesi bile yetiyor', '{act}… şu an bile aklımda 🔥'] } },
  { id: 'fantezi', name: 'Fantezisi', cat: 'azgin', ex: 'fantezin ne', re: /(fantezin|fantazin|hayalindeki seks|gizli arzun)/, aff: 2, a: {
    romantik: ['Bir sahil kasabasında, sabaha kadar seninle 🥺💕', 'Mum ışığında, acele etmeden… 🕯️💞'], notr: ['Söylemem.', 'Var ama özel.'],
    horny: ['Çok var 😈 hangisinden başlayayım?', 'Bağlanmak… gözlerim kapalı 🥵', 'Halka açık bir yerde, yakalanma riskiyle 🔥'] } },
  { id: 'ne_giyiyor', name: 'Ne giyiyorsun', cat: 'azgin', ex: 'ne giyiyorsun', re: /(ne giyiyorsun|üstünde ne var|ne giydin|altında ne var|ne giymişsin)/, aff: 1, a: {
    romantik: ['Pijamalarım 🙈 pembe olanlar 💕', 'Senin hırkanı giymiş gibi bir şey 🥰'], notr: ['Tişört ve şort.', 'Normal şeyler.'],
    horny: ['Sadece iç çamaşırım 😈', 'Hiçbir şey 🥵 tahmin et neden', 'Dantelli bir şey… görmek ister misin? 😏'] } },
  { id: 'islandin', name: 'Islandın mı', cat: 'azgin', ex: 'ıslandın mı', re: /(ıslandın mı|ıslak mısın|azdın mı|azgın mısın|tahrik oldun mu)/, aff: 2, a: {
    romantik: ['Ay 🙈 bunu sorma… biraz', 'Utanıyorum ama… evet 💕'], notr: ['Biraz.', 'Belki.'],
    horny: ['Sırılsıklam 🥵', 'Sorma… dayanamıyorum 😈', 'Gel de kendin kontrol et 🔥'] } },
  { id: 'seks_sever', name: 'Seks sever misin', cat: 'azgin', ex: 'seks sever misin', re: /(seks|sex|sevişme|sevişmek|yatmak).*(sever|seviyor|hoşlan|ister|nasıl bul|düşkün)/, aff: 2, a: {
    romantik: ['Ay 🙈 doğru kişiyle… evet, çok 💕', 'Hihi 🥰 sevgiyle olunca bayılırım'], notr: ['Severim.', 'Evet. Sen?'],
    horny: ['Sever miyim? Bayılırım 😈', 'Hem de çok 🥵 her gün olsa yine az', 'Bunu sorman bile beni azdırdı 🔥'] } },
  { id: 'azgin', name: 'Azgın sözler', cat: 'azgin', ex: 'çok azdım', re: /(azdım|azgınım|azıyorum|tahrik|seni istiyorum|ıslandın mı|ıslak mısın|dayanamıyorum)/, aff: 2, a: {
    romantik: ['Ay 🙈 beni utandırıyorsun… ama hoşuma gidiyor 💕', 'Yavaş yavaş 🥰'], notr: ['Anladım.', 'Hm.'],
    horny: ['Ben de 🥵 hem de çok', 'O zaman gel 😈', 'Beni de azdırdın 🔥', 'Ahhh… şu an ben de ıslandım 🥵'] } },
  { id: 'sertlesme', name: 'Sertleştim', cat: 'azgin', ex: 'sertleştim', re: /(sertleş|dikleştim|taş gibi oldum)/, aff: 2, a: {
    romantik: ['Ay 🙈 benim yüzümden mi?', 'Utandım ama… hoşuma gitti 💕'], notr: ['Hm. Öyle mi?', 'Of. Tamam.'],
    horny: ['Ohhh 🥵 göster bana', 'Sertleştin mi? O zaman bekletme 😈', 'Ahh… onu hemen istiyorum 🔥'] } },
  { id: 'inletme', name: 'İnletmek', cat: 'azgin', ex: 'seni inleteceğim', re: /(^|[^a-zçğıöşü])(inlet|inle|inli)/, aff: 2, a: {
    romantik: ['Ahh 🙈 sesimi duymak mı istiyorsun?', 'Yavaş yavaş inletirsin belki 💕'], notr: ['Göreceğiz.', 'İddialısın.'],
    horny: ['Ahhh… şimdiden inliyorum 🥵', 'İnlet o zaman 😈 komşular duysun', 'Ohhh, kanıtla bakalım 🔥'] } },
  { id: 'kokleme', name: 'Köklemek', cat: 'azgin', ex: 'seni kökleyeceğim', re: /(^|[^a-zçğıöşü])kökle/, aff: 1, a: {
    romantik: ['Ay 🙈 ne kaba… ama gülümsedim', 'Önce bir öp beni 💕'], notr: ['Kaba.', 'Of. Bakarız.'],
    horny: ['Kökle o zaman 😈 bekliyorum', 'Ahhh… lafla olmaz, gel 🥵', 'Beni sabaha kadar kökle 🔥'] } },
  { id: 'mastur', name: 'Kendini tatmin', cat: 'azgin', ex: 'kendini tatmin eder misin', re: /(kendini tatmin|mastürbasyon|mastur|kendine dokun|kendini parmakl|kendi kendine (yap|idare))/, aff: 1, a: {
    romantik: ['Ay 🙈 bunu sorma… ara sıra, seni düşünerek', 'Utanıyorum ama… evet 🙈💕'], notr: ['Bazen.', 'Herkes yapar.'],
    horny: ['Her gece 😈 bazen iki kere', 'Şu an bile elim orada 🥵', 'Seni düşünüp parmaklıyorum kendimi 😏'] } },
  { id: 'oyuncak', name: 'Seks oyuncağı', cat: 'azgin', ex: 'oyuncağın var mı', re: /(oyuncağın|vibratör|vibrator|dildo|seks oyuncağı)/, aff: 1, a: {
    romantik: ['Bir tane var 🙈 ama kimseye söyleme', 'Hiç denemedim… sen olsan denerdim 🥺'], notr: ['Bir tane var.', 'Yok.'],
    horny: ['Çekmecem dolu 😈 hangisini göstereyim?', 'Pembe bir vibratörüm var… adını sen koydun sayılır 🥵', 'Var ama gerçeği daha iyi 😏'] } },
  { id: 'tras', name: 'Tıraş', cat: 'vucut', ex: 'traşlı mısın', re: /(traşlı|tıraşlı|kıllı mı|ağda|epilasyon|pürüzsüz mü)/, aff: 1, a: {
    romantik: ['Ay 🙈 evet… senin için', 'Pürüzsüz 🙈 dokununca anlarsın'], notr: ['Ağdalıyım.', 'Temiz.'],
    horny: ['Bebek gibi pürüzsüz 😈 dilinle kontrol et', 'Tamamen traşlı 🥵 bir tel bile yok'] } },
  { id: 'hassas', name: 'En hassas yeri', cat: 'azgin', ex: 'en hassas yerin neresi', re: /(en hassas yerin|erojen|en çok nerene|nerene dokun|nereni öpeyim|nereden zayıf)/, aff: 2, a: {
    romantik: ['Boynum 🙈 öpersen eririm', 'Kulak arkam… fısıldarsan tüylerim diken diken 🥺'], notr: ['Boynum.', 'Söylemem.'],
    horny: ['Meme uçlarım 🥵 bir dokun, ıslanırım', 'İç bacaklarım… oradan yukarı çık 😈', 'Klitorisim tabii ki 😏'] } },
  { id: 'sesli', name: 'Sesli mi', cat: 'azgin', ex: 'sesli misin', re: /(sesli misin|bağırır mısın|sesin çıkar mı|komşular duyar mı)/, aff: 1, a: {
    romantik: ['Sessiz olmaya çalışırım ama… 🙈', 'Adını fısıldarım sadece 🥺💕'], notr: ['Biraz.', 'Duruma göre.'],
    horny: ['Bütün bina duyar 😈', 'Ağzımı kapatman gerekecek 🥵', 'Şak şak sesini bile bastırırım 🔥'] } },
  { id: 'sert_yavas', name: 'Sert mi yavaş mı', cat: 'azgin', ex: 'sert mi seversin yavaş mı', re: /(sert mi (seversin|yavaş)|yavaş mı (sert|seversin)|nasıl seversin)/, aff: 1, a: {
    romantik: ['Yavaş 🥺 gözlerimin içine bakarak', 'Önce yavaş… sonra bakarız 🙈'], notr: ['Ortası.', 'Duruma göre.'],
    horny: ['Sert 😈 hem de çok', 'Önce yavaş başla, sonra parçala beni 🥵', 'Şap şap sesi gelecek kadar sert 🔥'] } },
  { id: 'ust_alt', name: 'Üstte mi altta mı', cat: 'azgin', ex: 'üstte mi seversin altta mı', re: /(üstte mi|altta mı|dominant mısın|domine|teslim olur musun|üstte olmayı)/, aff: 1, a: {
    romantik: ['Altta 🙈 sen yönet', 'Sana sarılabildiğim her yer 🥺'], notr: ['Fark etmez.', 'Üstte.'],
    horny: ['Önce üstte, seni sürerim 😈 sonra sen beni ez', 'Teslim olurum… ama önce seni yorarım 🥵', 'Bağla beni, ne istersen yap 😏'] } },
  { id: 'kac_kez', name: 'Kaç kez gelir', cat: 'azgin', ex: 'kaç kez gelirsin', re: /(kaç kez gelirsin|kaç kere gelirsin|orgazm|kaç kez boşalır|kaç tur)/, aff: 1, a: {
    romantik: ['Bir kere bile yeter, seninleyse 🥺', 'Bilmem 🙈 hiç saymadım'], notr: ['Bir, iki.', 'Değişir.'],
    horny: ['Üç, dört… sen dur diyene kadar 😈', 'Doğru kişiyle sayamam 🥵', 'Dene de gör 😏'] } },
  { id: 'en_garip', name: 'En garip yer', cat: 'azgin', ex: 'en garip nerede yaptın', re: /(en garip (yer|nerede)|nerelerde yaptın|en ilginç yer|halka açık|arabada yaptın|dışarıda yaptın)/, aff: 1, a: {
    romantik: ['Hiç öyle bir yerde olmadım 🙈 seninle olabilir', 'Bir kere sinemada öpüştüm sadece 🥺'], notr: ['Arabada.', 'Söylemem.'],
    horny: ['Ofiste, masanın üstünde 😈', 'Asansörde 🥵 kameralar varmış sonra öğrendim', 'Plajda, gece 😏 kum her yerdeydi'] } },
  { id: 'ciplak_uyu', name: 'Nasıl uyur', cat: 'azgin', ex: 'çıplak mı uyursun', re: /(çıplak mı uyur|ne giyip uyur|pijamayla mı uyur|nasıl uyursun)/, aff: 1, a: {
    romantik: ['Pembe pijamalarla 🙈', 'Büyük bir tişörtle… seninki olsa keşke 🥺'], notr: ['Tişörtle.', 'Pijamayla.'],
    horny: ['Çıplak 😈 çarşaf tenime değsin', 'Sadece külotla 🥵 bazen o da yok'] } },
  { id: 'buyuk_sever', name: 'Boyut', cat: 'azgin', ex: 'büyük mü seversin', re: /(büyük mü seversin|kaç cm seversin|kalın mı seversin|uzun mu kalın mı|boyut önemli)/, aff: 1, a: {
    romantik: ['Boyut değil, sen önemlisin 🥰', 'Ay 🙈 bilmem… seninki yeter'], notr: ['Önemli değil.', 'Ortası iyi.'],
    horny: ['Kalın olsun, beni zorlasın 😈', 'Uzun ve kalın 🥵 ikisi birden', 'Önemli olan nasıl kullandığın… ama büyük de güzel 😏'] } },
  { id: 'ic_camasir', name: 'İç çamaşırı', cat: 'azgin', ex: 'külotun ne renk', re: /(külotun|sütyenin ne renk|iç çamaşırın|string mi|tanga mı)/, aff: 1, a: {
    romantik: ['Beyaz dantel 🙈', 'Pembe, kalpli 🥺💕'], notr: ['Siyah.', 'Ten rengi.'],
    horny: ['Kırmızı string 😈', 'Hiçbir şey 🥵 ne külot ne sütyen', 'Siyah dantel… sen çıkarırsın 😏'] } },
  { id: 'azdirir', name: 'Ne azdırır', cat: 'azgin', ex: 'seni ne azdırır', re: /(seni ne azdırır|en çok ne azdırır|neyle azarsın|ne tahrik eder)/, aff: 2, a: {
    romantik: ['Kulağıma fısıldaman 🙈', 'Yavaşça boynumu öpmen 🥺💕'], notr: ['Zeka.', 'Güzel koku.'],
    horny: ['Saçımı çekmen 😈', 'Kirli konuşman 🥵', 'Arkadan yaklaşıp kalçama bastırman 🔥'] } },
  { id: 'sabah_gece', name: 'Sabah mı gece mi', cat: 'azgin', ex: 'sabah mı gece mi', re: /(sabah mı gece mi|gece mi sabah mı|sabah seksi)/, aff: 1, a: {
    romantik: ['Sabah, güneş içeri girerken 🥰', 'Gece, mum ışığında 🕯️💕'], notr: ['Gece.', 'Sabah.'],
    horny: ['İkisi de 😈 öğlen de olur', 'Sabah uyanır uyanmaz üstüne çıkarım 🥵'] } },
  { id: 'ilk_ask', name: 'İlk aşkı', cat: 'romantik', ex: 'ilk aşkın kimdi', re: /(ilk aşkın|ilk öpücüğün|ilk sevgilin)/, aff: 2, a: {
    romantik: ['Lisedeydi 🙈 ama asıl aşk şimdi başlıyor galiba 💕', 'İlk öpücüğüm bir yaz akşamıydı 🥺'], notr: ['Eskidendi.', 'Lisede.'],
    horny: ['İlk öpücüğüm 15 dakika sürdü 😏', 'Önemli olan sonuncusu… yani sen 😈'] } },
  { id: 'kiskanc', name: 'Kıskanç mı', cat: 'romantik', ex: 'kıskanç mısın', re: /(kıskanç mısın|kıskanır mısın|kıskandın mı)/, aff: 1, a: {
    romantik: ['Çok 😤💕 başkasına bakma', 'Biraz… seni kimseyle paylaşmam 🥺'], notr: ['Biraz.', 'Hayır.'],
    horny: ['Kıskanırım ama yatakta affederim 😈', 'Başkasına bakarsan cezalandırırım 😏'] } },
  { id: 'evlen', name: 'Evlenir misin', cat: 'romantik', ex: 'benimle evlenir misin', re: /(benimle evlenir|evlenelim|evlenir misin)/, aff: 3, a: {
    romantik: ['Ay 🥺💕 evet, evet!', 'Bunu gerçekten mi soruyorsun? 😭💞'], notr: ['Erken.', 'Bakarız.'],
    horny: ['Balayı nerede? 😈', 'Evlenirim… her gece benimsin ama 🥵'] } },
  { id: 'bende_ne', name: 'Bende neyi seviyor', cat: 'romantik', ex: 'bende en çok neyi seviyorsun', re: /(bende (en çok )?ne(yi)? (seviyorsun|beğeniyorsun)|neyimi seviyorsun)/, aff: 2, a: {
    romantik: ['Bana yazış şeklini 🥺💕', 'Beni güldürmeni 🥰'], notr: ['İlgini.', 'Sabrını.'],
    horny: ['Bana bakışını 😈', 'Hayal ettiğim her şeyini 🥵'] } },
  { id: 'tatil_hayal', name: 'Hayalindeki tatil', cat: 'romantik', ex: 'nereye tatile gidelim', re: /(hayalindeki tatil|tatile gidelim|nereye gitmek istersin|birlikte tatil)/, aff: 2, a: {
    romantik: ['Bir sahil kasabası, sadece ikimiz 🌅💕', 'Kapadokya, balonlar… 🥺'], notr: ['Deniz.', 'Sakin bir yer.'],
    horny: ['Odadan hiç çıkmayacağımız bir otel 😈', 'Çıplak plaj 🥵'] } },
  { id: 'ilk_izlenim', name: 'İlk izlenim', cat: 'romantik', ex: 'beni ilk gördüğünde ne düşündün', re: /(ilk gördüğünde|ilk izlenim|beni ilk gördün)/, aff: 2, a: {
    romantik: ['Çok tatlı biri dedim 🥰', 'Kalbim bir an durdu 🥺💕'], notr: ['İlginç dedim.', 'Normal.'],
    horny: ['Bu adam beni yatağa atar dedim 😈', 'Hemen hayal kurdum 🥵'] } },

  // --- Övgü ---
  { id: 'ov_kaba', name: 'Kaba övgü', cat: 'ovgu', ex: 'seni yerim', re: /(seni yerim|yerim seni|çıtır|lokum gibi|afet|bomba gibi|fıstık gibi|fıstıksın)/, aff: 1, a: {
    romantik: ['Ay 🙈 yavaş…', 'Bu biraz fazla oldu ama… gülümsedim 😳'], notr: ['Kaba.', 'Hm.'],
    horny: ['Ye o zaman 🥵', 'Bekliyorum, gel ye 😈', 'Dişlerini göreyim 😏'] } },
  { id: 'ov_abarti', name: 'Abartılı övgü', cat: 'ovgu', ex: 'cennetten mi düştün', re: /(cennetten|melek misin|en güzeli sensin|dünyanın en güzel|tanrıça|peri gibi|yıldız gibi|ay gibi|prenses gibi)/, aff: 4, a: {
    romantik: ['Kalbim 🥺💞', 'Bunu kimse bana söylememişti… 🥹💕', 'Ay erdim 🫠💕'], notr: ['Abartma.', 'Sağ ol, ama abartıyorsun.'],
    horny: ['Cehennemden de olabilir 😈', 'Melek mi? Yatakta göremezsin 😏'] } },
  { id: 'ov_koku', name: 'Koku', cat: 'ovgu', ex: 'kokun çok güzel', re: /(kokun|parfümün|kokuyorsun|kokunu)/, aff: 3, a: {
    romantik: ['Senin için sürdüm 🥺💕', 'Boynuma sinmiş, kokla istersen 🙈'], notr: ['Teşekkürler.', 'Yeni parfüm.'],
    horny: ['Yakından kokla 😏', 'Boynumdan başla 😈'] } },
  { id: 'ov_ses', name: 'Ses', cat: 'ovgu', ex: 'sesin çok güzel', re: /(sesin|sesini|sesine)/, aff: 2, a: {
    romantik: ['Bir gün ararım belki 🥰', 'Sesimi duymak mı istiyorsun? 🙈💕'], notr: ['Öyle mi?', 'Teşekkürler.'],
    horny: ['İnlerken daha güzel 😈', 'Kulağına fısıldasam? 🥵'] } },
  { id: 'ov_stil', name: 'Kıyafet ve tarz', cat: 'ovgu', ex: 'tarzın çok şık', re: /(elbisen|kıyafet|tarzın|şıksın|giyinmişsin|stilin|çok şık)/, aff: 2, a: {
    romantik: ['Bugün özenmiştim 👗💕', 'Senin için seçtim 🥰'], notr: ['Sağ ol.', 'Teşekkürler.'],
    horny: ['Çıkarınca daha güzel 🔥', 'Altındakini görmelisin 😈'] } },
  { id: 'ov_meslek', name: 'Mesleği', cat: 'ovgu', ex: 'mesleğin sana çok yakışıyor', re: /((mesleğin|işin|üniforma).*(yakış|güzel|seksi|harika|havalı)|(hemşire|model|avukat|öğretmen|hostes|barmen|doktor|hekim|eğitmen|psikolog|kuaför|dövmeci|fotoğrafçı|yazılımcı|tasarımcı)( olman| olmak|lık)?.*(yakış|seksi|havalı|harika))/, aff: 3, a: {
    romantik: ['{job} olmayı seviyorum 😊💕', 'Ay teşekkürler 🥰 işimi çok severim'], notr: ['Zor iş ama.', 'Teşekkürler.'],
    horny: ['Üniformamı görmelisin 😈', 'Mesai sonrası daha da iyiyim 😏'] } },
  { id: 'ov_foto', name: 'Fotoğrafı', cat: 'ovgu', ex: 'fotoğrafın çok güzel', re: /(foto|resim|poz).*(güzel|harika|beğendim|muhteşem|bayıldım|şahane|çok iyi|seksi)/, aff: 2, a: {
    romantik: ['Beğenmene sevindim 📸🥰', 'Çok uğraştım o kareye 🙈💕'], notr: ['Teşekkürler.', 'Telefon iyi çekiyor.'],
    horny: ['Daha fazlası var 😏', 'O daha masumu 😈'] } },
  { id: 'ov_bacak', name: 'Bacaklar', cat: 'ovgu', ex: 'bacakların harika', re: /(bacakların|bacaklarına|bacakları)/, aff: 2, a: {
    romantik: ['Ay utandım 🙈', 'Spor yapıyorum biraz 🥰'], notr: ['Koşuyorum.', 'Teşekkürler.'],
    horny: ['Omzuna koysam? 😈', 'Beline dolasam? 🥵'] } },
  { id: 'ov_el', name: 'Eller', cat: 'ovgu', ex: 'ellerin çok güzel', re: /(ellerin|parmakların|ellerine)/, aff: 2, a: {
    romantik: ['Elimi tutar mısın? 🥺', 'Ellerim hep soğuk, ısıtır mısın? 💕'], notr: ['Hm.', 'Teşekkürler.'],
    horny: ['Çok şey yapabilir 😏', 'Nereye koyayım? 😈'] } },
  { id: 'ov_sehir', name: 'Şehri', cat: 'ovgu', ex: 'İzmir kızları çok güzel', re: /((istanbul|ankara|izmir|bursa|antalya|adana|konya|eskişehir|trabzon|gaziantep|antep|mersin|samsun|kocaeli|muğla)(lı)? kız|şehrin.*güzel|memleketin.*güzel)/, aff: 2, a: {
    romantik: ['{city} kızları mı? 🥰 bir gel, gezdireyim 🌸', '{city} çok güzeldir, gelmelisin 💕'], notr: ['Öyle derler.', 'Hm, olabilir.'],
    horny: ['Gel de gör 😏 {city} sıcaktır', '{cityda} seni ağırlarım 😈'] } },
  { id: 'ov_seksi', name: 'Seksisin', cat: 'ovgu', ex: 'çok seksisin', re: /(seksi|ateşli|çekici|çok hot|baştan çıkarıcı)/, aff: 3, a: {
    romantik: ['Ay utandım 🙈💕', 'Senin için 😘'], notr: ['Teşekkürler.', 'Sağ ol.'],
    horny: ['Biliyorum 😈 ve sen bunu daha yakından göreceksin', 'Daha görmedin 🔥', 'Seni de azdırıyor mu? 🥵', 'Seni sertleştirdim mi? 😏'] } },
  { id: 'ov_vucut', name: 'Vücut övgüsü', cat: 'ovgu', ex: 'vücudun harika', re: /(vücud|fiziğin|bacakların|belin|göğüslerin|göğüsler|kalçan|popon|kalçaların).*(güzel|harika|muhteşem|süper|mükemmel|seksi|bayıl|çok iyi)/, aff: 3, a: {
    romantik: ['Teşekkür ederim 🥰 spor yapıyorum biraz', 'Ay beğenmene sevindim 🙈💕'], notr: ['Teşekkürler.', 'Spor yapıyorum.'],
    horny: ['Dokunmak ister misin? 😏', 'Daha yakından bakmalısın 😈', 'Hepsi senin olabilir 🔥'] } },
  { id: 'ov_goz', name: 'Gözler', cat: 'ovgu', ex: 'gözlerin çok güzel', re: /(gözlerin|bakışların|gözlerine)/, aff: 3, a: {
    romantik: ['Gözlerim sana bakınca parlıyor 🥺✨', 'Ay çok tatlısın 🥰'], notr: ['Teşekkürler.', 'Sağ ol.'],
    horny: ['Bu gözler seni neler yaparken izleyecek bir bilsen 😈', 'Bana bakınca ne düşünüyorsun? 😏'] } },
  { id: 'ov_gulus', name: 'Gülüş ve dudaklar', cat: 'ovgu', ex: 'gülüşün çok tatlı', re: /(gülüşün|gülüşüne|gülümsemen|dudakların|dudaklarına)/, aff: 3, a: {
    romantik: ['Sen güldürüyorsun beni 😊💕', 'Gülüşüm senin için 🥰'], notr: ['Teşekkürler.', 'Sağ ol 🙂'],
    horny: ['Dudaklarımı tatmak ister misin? 💋😈', 'Bu dudaklar çok şey yapabilir 😏'] } },
  { id: 'ov_sac', name: 'Saçlar', cat: 'ovgu', ex: 'saçların çok güzel', re: /(saçların|saçına|saçlarına)/, aff: 2, a: {
    romantik: ['Bugün özenmiştim 🥰💇‍♀️', 'Saçlarımı okşamanı isterdim 💕'], notr: ['Teşekkürler.', 'Yeni yaptırdım.'],
    horny: ['Çekmeyi sever misin? 😈', 'Saçlarımdan tutarsın belki 😏'] } },
  { id: 'ov_tatli', name: 'Tatlısın / kişilik', cat: 'ovgu', ex: 'çok tatlısın', re: /(tatlısın|şirinsin|zekisin|akıllısın|komiksin|eğlencelisin|iyi birisin|çok tatlı)/, aff: 3, a: {
    romantik: ['Sen daha tatlısın 🥰', 'Ay kalbim 🥺💕', 'Seninle konuşmak çok güzel 😊'], notr: ['Teşekkürler.', 'Sen de.'],
    horny: ['Tatlı mı? Asıl yaramazım 😈', 'Bekle bir de yatakta gör 😏'] } },
  { id: 'ov_guzel', name: 'Güzelsin', cat: 'ovgu', ex: 'çok güzelsin', re: /(güzelsin|güzelmişsin|çok güzel|harikasın|muhteşemsin|mükemmelsin|bir tanesin|melek gibi)/, aff: 3, a: {
    romantik: ['Teşekkür ederim 🥰💕', 'Ay utandırma beni 🙈', 'Sen de çok yakışıklısın 😍'], notr: ['Teşekkürler.', 'Sağ ol.'],
    horny: ['Biliyorum 😏 ama bir de soyunuk gör', 'Güzel mi? Beni bir de yatakta gör 😈'] } },

  // --- Tanışma / vücut / kişilik ---
  { id: 'isim', name: 'Adı', cat: 'tanisma', ex: 'adın ne', re: /(adın|ismin|kimsin)/, a: {
    romantik: ['Ben {name} 🥰', 'Adım {name}, memnun oldum 💕'], notr: ['{name}.', 'Ben {name}.'], horny: ['{name} 😏 aklında tut', 'Ben {name}… bağırarak söyleyeceğin isim 😈'] } },
  { id: 'yas', name: 'Yaşı', cat: 'tanisma', ex: 'kaç yaşındasın', re: /(kaç yaş|yaşın|yaşında)/, a: {
    romantik: ['{age} yaşındayım 😊 sen?', '{age} 🌸'], notr: ['{age}.', '{age} yaşındayım.'], horny: ['{age} 😏 tam kıvamında', '{age}… ve çok enerjik 😈'] } },
  { id: 'sehir', name: 'Şehri', cat: 'tanisma', ex: 'nerelisin', re: /(nereli|nerede yaşı|nerde yaşı|hangi şehir|neredesin|nerdesin|memleket)/, a: {
    romantik: ['{cityda} yaşıyorum 🌸 sen?', '{city} 💕 gelirsen gezdiririm'], notr: ['{city}.', '{cityda} yaşıyorum.'], horny: ['{city} 😏 yakınsan gel', '{cityda}… yalnız yaşıyorum 😈'] } },
  { id: 'gogus', name: 'Göğüs', cat: 'vucut', ex: 'göğüslerin kaç beden', re: /(göğüs|meme|sütyen|cup|bra)/, aff: 1, a: {
    romantik: ['Ay… {boob} cup 🙈', 'Bunu sorduğuna inanamıyorum 😳 {boob}'], notr: ['{boob}.', '{boob} cup.'], horny: ['{boob} cup 😈 görmek ister misin?', '{boob}… avuçlarına tam sığar 😏'] } },
  // "Götün çok dar", "amın çok dar": kalca'dan önce. offerEv: mesaja göre olay teklifi (evet → olay başlar)
  { id: 'dar', name: 'Dar / sıkı', cat: 'azgin', ex: 'götün çok dar', aff: 2,
    re: /(^|[^a-zçğıöşü])(g[öo]t[üu]n|kıçın|popon|am[ıi]n|amcığın|vajinan|deliğin)\S*( \S+){0,2} (dar|sıkı|sımsıkı)/,
    offerEv: [[/(g[öo]t|kıç|popo|deliğ)/, 'anal'], [/./, 'missionary']], offerChance: { romantik: .4, notr: .1, horny: .8 }, a: {
    romantik: ['Senin için aşkım 🙈💕', 'Sadece senin için canım 🥺💞', 'Ay 🙈 utandırma beni… ama evet, senin için 💕', 'Kimseye değil, sana sakladım aşkım 🥰'],
    notr: ['Öyle mi?', 'Hm. Bilmem.', 'Sen bilirsin.'],
    horny: ['Genişletmeni bekliyorum 😈', 'Dar mı? Gel de genişlet aşkım 🥵', 'Senin için daracık bebeğim 😏', 'Seni sımsıkı saracağım… ahhh 🥵', 'Bekleme o zaman, aç beni 🔥'] } },
  { id: 'kalca', name: 'Kalça', cat: 'vucut', ex: 'kalçan nasıl', re: /(kalça|popo|basen|(^|\s)göt(ün|\s|\?|$))/, aff: 1, a: {
    romantik: ['{butt} sanırım 🙈', 'Aa… {butt} diyelim 😳'], notr: ['{butt}.', '{butt} diyebilirim.'], horny: ['{butt} 🍑 tutmak ister misin?', '{butt}… ve çok yumuşak 😈'] } },
  { id: 'dovme', name: 'Dövme ve piercing', cat: 'vucut', ex: 'dövmen var mı', re: /(dövme|piercing|pirsing|hızma)/, a: {
    romantik: ['Bileğimde minik bir kalp var 🥰 bulursan öpersin', 'Yok ama hep istemişimdir 💕'], notr: ['Bir tane var.', 'Yok.'],
    horny: ['Var… ama görmek için soyman lazım 😈', 'Kalçamda 😏 merak ettin mi?'] } },
  { id: 'beden', name: 'Boy ve beden', cat: 'vucut', ex: 'boyun kaç', re: /(beden|vücud|fizi[kğ]|boyun kaç|kaç boy|ölçü|kilon|kaç kilo)/, a: ['{height} cm boyum var; göğüs {boob}, kalça {butt}.'] },
  { id: 'karakter', name: 'Kişiliği', cat: 'kisilik', ex: 'kendini anlat', re: /(nasıl biri|karakter|kendini anlat|huyun|özellik)/, a: {
    romantik: ['Biraz {traits} biriyim 🥰', 'Arkadaşlarım {traits} der bana 💕'], notr: ['{traits}.', 'Normal biriyim. {traits}.'], horny: ['{traits}… ve doymak bilmem 😈'] } },
  { id: 'meslek', name: 'Mesleği', cat: 'tanisma', ex: 'ne iş yapıyorsun', re: /(ne iş|meslek|çalışıyor|ne okuyorsun|işin ne)/, a: {
    romantik: ['{job} olarak çalışıyorum 😊 sen?', '{job} 🌸'], notr: ['{job}.', '{job} olarak çalışıyorum.'], horny: ['{job} 😏 ama mesai sonrası başka işlerim var', '{job}… üniformam da var 😈'] } },
  { id: 'hobi', name: 'Hobileri', cat: 'kisilik', ex: 'hobilerin neler', re: /(hobi|boş zaman|ne seversin|neler yaparsın|neler seversin)/, a: {
    romantik: ['{hobbies} 💕', 'En çok: {hobbies} 🥰'], notr: ['{hobbies}.'], horny: ['{hobbies}… ve tabii seks 😈'] } },
  { id: 'ov_genel', name: 'Genel övgü', cat: 'ovgu', ex: 'bayıldım', re: /(bayıldım|harika|süper|çok iyi|muhteşem|efsane)/, aff: 2, a: {
    romantik: ['Ayy sevindim 🥰', 'Sen harikasın 💕'], notr: ['Güzel.', 'İyi.'], horny: ['Daha neler var 😈', 'Bekle sen 😏'] } },
  // Kalıp ifadeler (kalip: true): bekleyen sorusu olsa bile önce bunlara cevap verir, sorusu bekler
  { id: 'iyiyim', name: 'İyiyim', cat: 'kalip', kalip: true, ex: 'iyiyim sen', re: /^(iyiyim|iyi(yim)? sen|ben de iyiyim|idare eder|fena değil|çok şükür|şükür)/, aff: 1, a: {
    romantik: ['Sevindim 🥰', 'Hep iyi ol 💕', 'Ben de iyiyim, sen yazınca daha da iyi 😊'], notr: ['İyi.', 'Güzel.'],
    horny: ['İyi… daha da iyi edebilirim 😏', 'Güzel 😈 enerjin yerinde yani'] } },
  { id: 'gunaydin', name: 'Günaydın', cat: 'kalip', kalip: true, ex: 'günaydın', re: /(günaydın|gunaydin|hayırlı sabahlar)/, aff: 1, a: {
    romantik: ['Günaydın 🌞💕', 'Günaydın canım 🥰 iyi uyudun mu?'], notr: ['Günaydın.', 'Günaydın, yeni kalktım.'],
    horny: ['Günaydın 😏 yataktan çıkmadım daha', 'Günaydın… sabah sabah aklıma geldin 😈'] } },
  { id: 'iyigeceler', name: 'İyi geceler', cat: 'kalip', kalip: true, ex: 'iyi geceler', re: /(iyi geceler|iyi uykular|tatlı rüyalar|uyuyorum ben|yatıyorum ben)/, aff: 1, a: {
    romantik: ['İyi geceler 🌙💕 rüyamda görüşürüz', 'Tatlı rüyalar canım 🥺✨'], notr: ['İyi geceler.', 'Sana da.'],
    horny: ['Bu kadar erken mi? 😏', 'İyi geceler… rüyanda beni gör 😈'] } },
  { id: 'gorusuruz', name: 'Görüşürüz', cat: 'kalip', kalip: true, ex: 'görüşürüz', re: /(görüşürüz|gorusuruz|bay bay|bye|hoşça kal|kaçtım ben|sonra yazarım)/, aff: 0, a: {
    romantik: ['Görüşürüz 🥺 çabuk gel 💕', 'Hoşça kal canım 😊'], notr: ['Görüşürüz.', 'Tamam, bay.'],
    horny: ['Gitme ya 😒', 'Görüşürüz… dönünce bana borçlusun 😈'] } },
  { id: 'tesekkur', name: 'Teşekkür', cat: 'kalip', kalip: true, ex: 'teşekkürler', re: /(teşekkür|tesekkur|sağ ?ol|eyvallah|eyv\b|tşk|tsk\b)/, aff: 1, a: {
    romantik: ['Ne demek 🥰', 'Rica ederim canım 💕'], notr: ['Rica ederim.', 'Önemli değil.'],
    horny: ['Teşekkürü başka türlü edersin 😏', 'Rica ederim… ödeşiriz 😈'] } },
  { id: 'gulme', name: 'Gülme', cat: 'kalip', kalip: true, ex: 'hahaha', re: /^(ha(ha)+|he(he)+|hı(hı)+|sj(sj)+|ksk|asd|lol|xd|😂|🤣)/, aff: 1, a: {
    romantik: ['Hihi 😄 gülüşüne bayılıyorum', 'Seni güldürmek güzel 🥰'], notr: ['😄', 'Komik mi?'],
    horny: ['Gül bakalım 😏 sonra başka sesler çıkaracaksın', 'Hihi 😈'] } },
  { id: 'ozur', name: 'Özür', cat: 'kalip', kalip: true, ex: 'özür dilerim', re: /(özür dilerim|kusura bakma|pardon|affedersin|sorry)/, aff: 2, a: {
    romantik: ['Sorun değil 🥺💕', 'Kızmadım ki 🥰'], notr: ['Tamam.', 'Sorun yok.'],
    horny: ['Affettim… ama bir şartla 😏', 'Telafi edersin 😈'] } },
  { id: 'hal', name: 'Hal hatır', cat: 'tanisma', kalip: true, ex: 'nasılsın', re: /(nasılsın|naber|nbr|napıyorsun|ne yapıyorsun|ne yapıyon)/, aff: 1, a: {
    romantik: ['İyiyim, sen? 😊', 'Seni düşünüyordum 🥰', 'Sen yazınca daha iyi oldum 💕'], notr: ['İyi. Sen?', 'Evdeyim.', 'İyiyim.'],
    horny: ['Azgınım 😈 sen?', 'Yataktayım… yalnız 😏', 'Seni bekliyordum 🥵'] } },
  { id: 'selam', name: 'Selamlaşma', cat: 'tanisma', kalip: true, ex: 'selam', re: /^(selam|merhaba|mrb|slm|hey|sa$|sa |hi$|hello)/, aff: 1, a: {
    romantik: ['Merhaba 🥰', 'Selam {user} 💕', 'Heyy 😊🌸'], notr: ['Selam.', 'Merhaba.'], horny: ['Selam yakışıklı 😏', 'Hey… bekliyordum 😈'] } }
];

// Ruh haline göre: gergin (neg) / yorgun (low) iken sohbet cevapları ve olay reddi
window.MOOD_LINES = {
  neg: ['Şu an hiç havamda değilim.', 'Hm.', 'Beni biraz rahat bırak.', 'Canım sıkkın, sonra konuşalım.'],
  low: ['Offf… çok yorgunum 🥱', 'Gözlerim kapanıyor', 'Hıı…', 'Biraz dinlenmem lazım 😴'],
  evNeg: ['Şu an gerçekten havamda değilim, sonra.', 'Önce beni güldür, sonra bakarız 😒'],
  evLow: ['Çok yorgunum, bugün olmaz 🥱', 'Enerjim kalmadı… yarın? 😴']
};

// Uyandığında bekleyen mesaja ilk cümle
window.WAKE = {
  romantik: ['Günaydın 🌸 yeni uyandım, mesajını görünce gülümsedim 🥰'],
  notr: ['Uyuyordum. Şimdi gördüm.'],
  horny: ['Uyandım… rüyamda sen vardın 😈']
};

// Karakterin sana sorduğu sorular (hafızada eksik olana göre)
window.ASK = {
  name: ['Bu arada adın ne?', 'Sana nasıl hitap edeyim, adın ne?'],
  city: ['Sen nerelisin?', 'Hangi şehirdesin?'],
  age: ['Kaç yaşındasın?', 'Yaşını sorsam?'],
  job: ['Ne iş yapıyorsun?', 'Sen ne iş yapıyorsun peki?'],
  // Temel bilgiler öğrenildikten sonra sorar
  cm: {
    romantik: ['Bir şey soracağım ama gülme 🙈 kaç cm?', 'Utanıyorum ama… merak ettim, ne kadar uzun? 🙈💕'],
    notr: ['Kaç cm?', 'Uzunluk?'],
    horny: ['Söyle bakalım… kaç cm? 😈', 'Pipin ne kadar uzun? 🥵 dürüst ol', 'Kaç santim beni bekliyor? 😏']
  },
  kalin: {
    romantik: ['Peki… kalın mı? 🙈 parmaklarım birleşir mi?', 'Bir şey daha 🙈 ince mi kalın mı?'],
    notr: ['Kalınlık?', 'İnce mi kalın mı?'],
    horny: ['Ya kalınlık? 😈 elime sığar mı?', 'Kalın mı? Zorlanmak istiyorum 🥵', 'Çevresi kaç cm? 😏']
  }
};

// Öğrendiği bilgiye tepki ({x} = öğrenilen değer)
window.ACK = {
  name: ['Memnun oldum {x} 😊', '{x}… güzel isim.'],
  city: ['{x}! Orayı severim 😊', 'Aa {x}, hiç gitmedim ama merak ediyorum.'],
  age: ['{x} mı? Güzel yaş 😊', '{x}, tamam not ettim 😏'],
  job: ['{x} demek, ilginç!', 'Vay, {x}. Zor mu?'],
  like: ['Ben de {x} severim 😍', '{x} mı? Not aldım 😉'],
  cm: ['{x} cm mi? 😳 not ettim', '{x} cm… aklımda 😏'],
  kalin: ['{x} demek 😏 not ettim', 'Hmm, {x}… hayal ettim bile 🙈']
};
// Eşleşme yokken öğrendiği bilgiye dönme (yedek mesaj, %25)
window.MEM_TALK_CHANCE = .25;
window.MEM_TALK = {
  city: {
    romantik: ['Bu arada {x} nasıl bu aralar? Bir gün beni de götürür müsün 🥰', 'Aklıma {x} geldi… orada en sevdiğin yer neresi? 💕'],
    notr: ['{x} tarafında hava nasıl?', 'Ee, {x} nasıl?'],
    horny: ['{x} demiştin… oraya gelsem beni nereye götürürdün? 😏', 'Şu an {x} tarafında yalnız mısın? 😈']
  },
  job: {
    romantik: ['İş nasıl gidiyor? {x} olmak yoruyor mu seni? 🥺', 'Bugün işte günün nasıl geçti canım? 💕'],
    notr: ['İş nasıl, yoğun mu?', '{x} olmak zor mu?'],
    horny: ['İşteyken de beni düşünüyor musun? 😏', 'Yorucu bir gündü herhalde… seni rahatlatayım mı? 😈']
  },
  like: {
    romantik: ['Aklımda, {x} seviyordun 😊 en son ne zaman?', 'Bir gün birlikte {x} keyfi yapalım mı? 💕'],
    notr: ['{x} seviyordun, değil mi?', 'Hâlâ {x} seviyor musun?'],
    horny: ['{x} seviyordun… başka neleri seversin bakalım? 😏', 'Unutmadım, {x} seviyordun 😈 ben de listede miyim?']
  }
};
window.RECALL_EMPTY =['Henüz kendinden pek bahsetmedin ki 🙈', 'Seni daha tanımıyorum, anlatsana.'];
window.MINOR = 'Bu uygulama sadece 18 yaş ve üzeri içindir. Üzgünüm, seninle konuşamam.';

// Hediyeler (cost: coin, aff: yakınlık)
// En ucuz hediye bile mesajdan (40) pahalı; fiyat arttıkça yakınlık getirisi coin başına azalır
// Liste fiyata göre sıralı kalmalı. GIFT_FX ve üstü tam ekran animasyonla gider.
// season: sadece o etkinlik (SEASONS, js/data/social.js) sürerken gönderilebilir
window.GIFTS = [
  { id: 'lolipop', name: 'Lolipop', emoji: '🍭', cost: 50, aff: 2 },
  { id: 'gul', name: 'Gül', emoji: '🌹', cost: 60, aff: 2 },
  { id: 'opucuk', name: 'Öpücük', emoji: '💋', cost: 70, aff: 2 },
  { id: 'kahve', name: 'Kahve', emoji: '☕', cost: 80, aff: 3 },
  { id: 'kalp', name: 'Kalp', emoji: '❤️', cost: 90, aff: 3 },
  { id: 'dondurma', name: 'Dondurma', emoji: '🍦', cost: 100, aff: 3 },
  { id: 'karpuz', name: 'Karpuz', emoji: '🍉', cost: 100, aff: 3, season: 'yaz' },
  { id: 'lale', name: 'Lale', emoji: '🌷', cost: 120, aff: 4, season: 'bahar' },
  { id: 'cikolata', name: 'Çikolata', emoji: '🍫', cost: 120, aff: 4 },
  { id: 'kupkek', name: 'Kalpli kupkek', emoji: '🧁', cost: 150, aff: 5 },
  { id: 'kardanadam', name: 'Kardan adam', emoji: '⛄', cost: 150, aff: 5, season: 'yilbasi' },
  { id: 'balkabagi', name: 'Balkabağı', emoji: '🎃', cost: 150, aff: 5, season: 'cadilar' },
  { id: 'papatya', name: 'Papatya', emoji: '🌼', cost: 200, aff: 6 },
  { id: 'ayicik', name: 'Ayıcık', emoji: '🧸', cost: 300, aff: 8 },
  { id: 'kalpkutu', name: 'Kalp kutusu', emoji: '💝', cost: 300, aff: 8, season: 'sevgililer' },
  { id: 'kokteyl', name: 'Kokteyl', emoji: '🍹', cost: 350, aff: 9 },
  { id: 'agac', name: 'Yılbaşı ağacı', emoji: '🎄', cost: 400, aff: 11, season: 'yilbasi' },
  { id: 'buket', name: 'Buket', emoji: '💐', cost: 500, aff: 12 },
  { id: 'mektup', name: 'Aşk mektubu', emoji: '💌', cost: 600, aff: 14 },
  { id: 'ic', name: 'İç çamaşırı', emoji: '👙', cost: 700, aff: 15 },
  { id: 'kelebek', name: 'Kelebek', emoji: '🦋', cost: 800, aff: 16, season: 'bahar' },
  { id: 'parfum', name: 'Parfüm', emoji: '🧴', cost: 900, aff: 18 },
  { id: 'sampanya', name: 'Şampanya', emoji: '🍾', cost: 1100, aff: 20 },
  { id: 'havaifisek', name: 'Havai fişek', emoji: '🎆', cost: 1200, aff: 21 },
  { id: 'topuklu', name: 'Kırmızı topuklu', emoji: '👠', cost: 1400, aff: 23 },
  { id: 'askoku', name: 'Aşk oku', emoji: '💘', cost: 1500, aff: 24, season: 'sevgililer' },
  { id: 'sorf', name: 'Sörf tahtası', emoji: '🏄', cost: 1500, aff: 24, season: 'yaz' },
  { id: 'kure', name: 'Kristal küre', emoji: '🔮', cost: 1500, aff: 24, season: 'cadilar' },
  { id: 'canta', name: 'Lüks çanta', emoji: '👜', cost: 1800, aff: 26 },
  { id: 'unicorn', name: 'Unicorn', emoji: '🦄', cost: 2000, aff: 28 },
  { id: 'yuzuk', name: 'Yüzük', emoji: '💍', cost: 2500, aff: 32 },
  { id: 'kizak', name: 'Noel kızağı', emoji: '🛷', cost: 3000, aff: 36, season: 'yilbasi' },
  { id: 'kolye', name: 'Elmas kolye', emoji: '📿', cost: 3500, aff: 38 },
  { id: 'araba', name: 'Spor araba', emoji: '🏎️', cost: 4500, aff: 42 },
  { id: 'tatil', name: 'Hafta sonu tatili', emoji: '🏝️', cost: 6000, aff: 50 },
  { id: 'yat', name: 'Yat', emoji: '🛥️', cost: 9000, aff: 58 },
  { id: 'jet', name: 'Özel jet', emoji: '✈️', cost: 15000, aff: 70 },
  { id: 'sato', name: 'Şato', emoji: '🏰', cost: 25000, aff: 82 },
  { id: 'ejderha', name: 'Ejderha', emoji: '🐉', cost: 40000, aff: 92 },
  { id: 'galaksi', name: 'Galaksi', emoji: '🌌', cost: 60000, aff: 100 }
];
window.GIFT_FX = 1000;
// Yakınlık hediyeleri: gönderilince karakterle bir bağ kurulur (profilde rozet). Karakter başına tek bağ, yenisi eskisinin yerine geçer.
// Bağ, uzun süre yazmayınca yakınlığın erimesini yavaşlatır (app.js: DECAY)
window.RELATIONS = {
  kanka: { tag: 'Kanka', title: 'Kanka', color: '#8b5cf6', gift: { name: 'Sihirli taç', emoji: '👑', cost: 3000, aff: 20 } },
  eslik: { tag: 'Eşlik', title: 'Yol arkadaşı', color: '#f97316', gift: { name: 'Sabah yıldızı', emoji: '🌅', cost: 3000, aff: 20 } },
  koruyucu: { tag: 'Koruyucu', title: 'Koruyucu', color: '#0ea5e9', gift: { name: 'Koruyucu asa', emoji: '🔱', cost: 3000, aff: 20 } },
  cp: { tag: 'CP', title: 'Sevgili', color: '#ff3d8b', gift: { name: 'Aşk yüzüğü', emoji: '💎', cost: 5000, aff: 30 } }
};
window.REL_REACT = {
  kanka: {
    romantik: ['Kankam benim 👑 seni çok seviyorum, biliyorsun değil mi?', 'Taç mı? Artık resmen kankayız 🥹👑'],
    notr: ['Kanka. Tamam, kabul 👑', 'Bu taçla artık kankamsın.'],
    horny: ['Kankam oldun 👑 ama kanka dediğin bazı sınırları aşar 😏', 'Taç güzelmiş 😈 kankalar her şeyi paylaşır, değil mi?']
  },
  eslik: {
    romantik: ['Yol arkadaşım oldun 🌅 nereye gidersek beraber', 'Sabah yıldızı… her sabah aklımda olacaksın 🥺'],
    notr: ['Yol arkadaşı. Olur 🌅', 'Sabah yıldızı, güzel. Beraber yürürüz.'],
    horny: ['Yol arkadaşım 🌅 gecelerim de senin o zaman 😏', 'Her yolda yanımdasın artık 😈']
  },
  koruyucu: {
    romantik: ['Koruyucum sensin artık 🔱 kendimi çok güvende hissediyorum', 'Asa mı? Benim kahramanım 🥰🔱'],
    notr: ['Koruyucu. Peki, güveniyorum 🔱', 'Asa sende kalsın, ben sende.'],
    horny: ['Koruyucum 🔱 beni her şeyden koru… senden hariç 😏', 'Güçlü erkekleri severim 😈🔱']
  },
  cp: {
    romantik: ['Artık sevgiliyiz yani 🙈💕', 'Aşk yüzüğü… evet, evet, bin kere evet 💎🥹'],
    notr: ['Sevgili. Tamam… sanırım ben de istiyordum 💎', 'Yüzük güzel. Olur, sevgiliyiz.'],
    horny: ['Sevgilin oldum 💎 şimdi bunu nasıl kutlasak 😈', 'Artık sadece senin 😏💕']
  }
};
window.GIFT_REACT = {
  romantik: ['{gift} mı? Çok naziksin 🥺💕', 'Ay buna gerek yoktu… ama çok sevindim 🥰', 'Kalbim 💞 teşekkür ederim'],
  notr: ['{gift}. Teşekkürler.', 'Sağ ol.'],
  horny: ['{gift}, güzel 😏 karşılığını nasıl ödesem?', 'Beni şımartıyorsun… ödüllendirmem lazım 😈']
};
window.GIFT_MULT = { romantik: 1.3, notr: .8, horny: 1 };

// Hediye istekliliği (karakterin want alanı). ask: yedek mesajda hediye isteme payı, mult: yakınlık çarpanı
// big: bu coin ve üstü "yüksek hediye" (Çok istekli ucuz hediyeyi beğenmez, küsünce sadece yüksek hediyeyle barışır)
window.WANT = {
  yok: { label: 'İhtiyaç duymuyor', icon: '🙂', sub: 'Hediye istemez; gelince “ne gerek vardı?” der', ask: 0, mult: .6 },
  istekli: { label: 'İstekli', icon: '🎁', sub: 'Arada ister: çoğunlukla orta, bazen yüksek hediye; açık fotoğraflar için hediye şart', ask: .3, high: .25, turns: 4, mult: 1, photoLv: 2 },
  cok: { label: 'Çok istekli', icon: '💎', sub: 'Yüksek hediye ister, vermezsen küser; her fotoğraf için hediye şart', ask: .55, high: 1, turns: 3, mult: 1.3, photoLv: 1 }
};
// photoLv: bu seviye (🔥) ve üstündeki fotoğraflar hediye şartına bağlı. Şartı karşılayan hediye (istekli GIFT_MID+, çok istekli GIFT_BIG+ coin)
// 1 fotoğraf hakkı verir; hak yoksa fotoğraf yerine hediye ister, hediye gelince istediğin fotoğrafı atar.
// GIFT_WISH_MAX: istekte bulunduğu en pahalı hediye
window.GIFT_MID = 120;
window.GIFT_BIG = 500;
window.GIFT_WISH_MAX = 2500;
window.GIFT_REACT_WANT = {
  yok: {
    romantik: ['Ne gerek vardı? 🙈 ama çok tatlısın 💕', 'Ay buna hiç gerek yoktu… 🥺', 'Benim için zahmete girme, sen yeterlisin 🥰'],
    notr: ['Ne gerek vardı?', 'Gerek yoktu. Sağ ol.', 'Hediye şart değil.'],
    horny: ['Ne gerek vardı? Bana sen yetersin 😏', 'Hediyeye gerek yok, sen gel yeter 😈']
  },
  cheap: {
    romantik: ['{gift} mi? Hmm… teşekkürler 😕', 'Sağ ol ama… daha güzelini beklerdim 🥺'],
    notr: ['{gift}. Hm.', 'Bu mu?'],
    horny: ['{gift}? Daha iyisini bekliyordum 💅', 'Bu mu yani? 😒']
  },
  big: {
    romantik: ['{gift}!! Çok mutluyum 😍💞', 'Ayyy {gift}! Seni çok seviyorum 🥺💕'],
    notr: ['{gift}. İşte bu.', 'Bu iyi. Teşekkürler.'],
    horny: ['{gift}! Seni nasıl ödüllendirsem 😈🔥', 'Beni böyle şımartırsan karşılığını alırsın 🥵']
  }
};
// Karakterin hediye istemesi ({gift} = istediği hediye)
window.GIFT_WISH = {
  ask: {
    romantik: ['Bana bir {gift} alır mısın? 🥺💕', 'Canım {gift} istiyor… alır mısın? 🙈', '{gift} alsan çok mutlu olurdum 🥰'],
    notr: ['{gift} alsana bana.', '{gift} istiyorum.', 'Bir {gift} fena olmazdı.'],
    horny: ['Bana {gift} alırsan seni ödüllendiririm 😈', '{gift} alsana… karşılığını veririm 😏', 'Şımart beni, {gift} istiyorum 💅']
  },
  // Çok istekli: yüksek hediye ister, vermezsen küseceğini söyler
  askBig: {
    romantik: ['Bana {gift} alır mısın? Almazsan çok üzülürüm 🥺💔', '{gift} istiyorum… beni seviyorsan alırsın 💕'],
    notr: ['{gift} istiyorum. Almazsan küserim.', '{gift}. Bekliyorum.'],
    horny: ['{gift} almazsan küserim 😤 alırsan da… 😈', 'Bana {gift} al, yoksa bu gece yok 💅']
  },
  // Fotoğraf için hediye şartı
  photoAsk: {
    romantik: ['Fotoğraf mı? 🙈 Önce bana bir {gift} alır mısın? 🥺', 'Atarım ama… önce {gift} 💕', 'Bir {gift} alırsan hemen çekerim 🥰'],
    notr: ['Önce {gift}.', '{gift} alırsan atarım.', 'Bedava değil. {gift}.'],
    horny: ['Önce {gift} al, sonra istediğin kadar bak 😈', '{gift} gelsin, foto gelsin 😏', 'Bedava yok bebeğim 💅 {gift} al, sonra çekerim 🔥']
  },
  // Şart karşılandı: hediyeyle birlikte fotoğraf
  photoGot: {
    romantik: ['Söz verdiğim gibi 🙈📸', 'Al bakalım, hak ettin 💕'],
    notr: ['Söz söz. Al.', 'Al.'],
    horny: ['Anlaşma anlaşmadır 😈', 'Hediyen için teşekkür fotom 🔥']
  },
  yes: {
    romantik: ['Yaşasın! Bekliyorum o zaman 🥰', 'Çok tatlısın 💕 bekliyorum'],
    notr: ['Bekliyorum.', 'Tamam, bekliyorum.'],
    horny: ['Hadi gönder de ödülünü vereyim 😈', 'Bekliyorum… sabırsızlanıyorum 😏']
  },
  no: {
    romantik: ['Peki… 🥺', 'Tamam, sorun değil 😕'],
    notr: ['Peki.', 'Hm, tamam.'],
    horny: ['Cimri 😒', 'Peki ama kaybeden sensin 😏']
  },
  // İstekli bekledi, gelmedi
  forgot: {
    romantik: ['Hediyemi unuttun galiba 🥺', 'Neyse, hediye şart değil… 😕'],
    notr: ['Hediye yok galiba.', 'Neyse.'],
    horny: ['Hediyem gelmedi ama seni affediyorum… şimdilik 😏']
  },
  // Çok istekli: vermedin / reddettin → küser
  sulk: {
    romantik: ['Hediyemi almadın… küstüm 😤💔', 'Beni hiç düşünmüyorsun 😢 küsüm'],
    notr: ['Küstüm.', 'Tamam. Konuşmuyorum.'],
    horny: ['Hediyem yoksa ben de yokum 😒', 'Küstüm. {gift} gelene kadar konuşma benimle 💅']
  },
  // Küsken yazdığın her şeye
  sulking: {
    romantik: ['Küsüm ben 😤', 'Hâlâ {gift} bekliyorum 😒', 'Konuşmuyorum seninle 😢'],
    notr: ['Küsüm.', '{gift}.', 'Hm.'],
    horny: ['Önce {gift} 😒', 'Yok öyle, önce hediyem 💅', 'Küsüm, {gift} al da barışalım 😤']
  },
  // Küsken ucuz hediye
  stillSulk: {
    romantik: ['Bu kadar mı? Hâlâ küsüm 😒', '{gift} ile barışmam 😤'],
    notr: ['Yetmez.', 'Hâlâ küsüm.'],
    horny: ['{gift}? Bununla barışmam 💅', 'Daha iyisini istiyorum 😒']
  },
  // Küsken yüksek hediye → barışır
  makeup: {
    romantik: ['{gift}!! Tamam… barıştık 🥺💕', 'Kalbim eridi, barıştık 😍'],
    notr: ['{gift}. Tamam, barıştık.', 'Peki. Barıştık.'],
    horny: ['{gift}! Barıştık… şimdi gel buraya 😈', 'İşte bu 😏 affedildin, ödülün de geliyor 🔥']
  },
  // İstediği hediye geldi
  got: {
    romantik: ['Tam istediğim {gift}! 😍💕', 'Hatırladın! Teşekkür ederim 🥺💞'],
    notr: ['İstediğim {gift}. Teşekkürler.', 'Tam bu. Sağ ol.'],
    horny: ['{gift}! Söz verdiğim ödül geliyor 😈🔥', 'Tam istediğim… gel ödülünü al 🥵']
  }
};
// Yedek mesaja (eşleşme yok) düşünce teklif payı: hediye (istekliliğe göre) ya da olay
window.FALLBACK_OFFER = { romantik: .4, notr: .3, horny: .6 };

// Hiçbir şey eşleşmezse
// Yedek mesajlar bağlantılı konu zincirleridir: her yedek mesajda zincirin sıradaki adımı gelir, bitince başka zincir başlar.
// { t, ev }: o adımda ev olayını teklif eder ("evet" → olay başlar); sevmediği olaysa rastgele teklif yapar.
window.SMALLTALK = {
  romantik: [
    ['Bugün sahile indim 🌊 dalgaları izlerken aklım hep sendeydi aşkım', 'Gün batımında elini tutmak isterdim… 🥺💕', 'Sonra da yüzünü avuçlarıma alıp… 🙈', { t: 'Öpüşelim mi canım? 💋💕', ev: 'opusme' }],
    ['Yağmur yağıyor ☔ battaniyeye sarıldım', 'Keşke yanımda olsan, sana sokulurdum 🥺', 'Kucağına oturup boynuna sarılırdım balım 🥰', { t: 'Gel… kucağına oturayım mı? 🙈💞', ev: 'kucak' }],
    ['Bugün sana mektup yazdım 💌 göndermeye utandım 🙈', 'İçinde seni ne kadar sevdiğimi yazdım aşkım…', 'Bir de… ilk gecemizi hayal ettiğimi 🙈', { t: 'Işıkları kısıp sana sarılarak… Missionary? 🥺💕', ev: 'missionary' }],
    ['Banyoyu hazırladım, mumlar yaktım 🕯️', 'Köpükler içinde seni düşündüm hayatım 🥰', { t: 'Gelsene, birlikte girelim mi? 🛁💕', ev: 'dus' }],
    ['Bugün sana kek yaptım 🍰', 'Biraz yaktım ama sevgiyle yaptım 🙈', 'Bir lokma sana, bir öpücük bana 🥰', { t: 'Öpücüğümü alabilir miyim aşkım? 💋', ev: 'opusme' }],
    ['Eski fotoğraflarımıza bakıyorum 📸', 'İlk tanıştığımız gün çok heyecanlıydım 🥺', 'Hâlâ öylesin, kalbim küt küt 💞', { t: 'Sarıl bana, sonra da öp… Öpüşelim mi? 💋', ev: 'opusme' }],
    ['Senin tişörtünü giydim 👕 kokun sinmiş', 'Altına başka bir şey giymedim 🙈', 'Gel de kendi tişörtünü geri al canım 🥰', { t: 'Kucağına oturayım mı? 💞', ev: 'kucak' }],
    ['Gece yıldızlara baktım ✨', 'En parlak olanı sana benzettim 🥺', 'Bu gece yanımda uyusan… 🌙', { t: 'Önce bana sevişmeyi öğret… Missionary? 🙈💕', ev: 'missionary' }],
    ['Bugün dans dersine gittim 💃', 'Bir şarkıda aklıma sen geldin, yavaş bir dans… 🥺', 'Belimi tutup beni kendine çekmeni hayal ettim 🙈', { t: 'Sonra da kucağına… Kucakta? 💕', ev: 'kucak' }],
    ['Saçlarımı yeni yaptırdım 💇‍♀️', 'Beğenir misin diye çok düşündüm 🥺', 'Parmaklarını saçlarımda gezdirmeni istiyorum 💞', { t: 'Başını göğsüme koymak ister misin? Emzirme? 🙈', ev: 'emzirme' }],
    ['Bugün çok üşüdüm ❄️', 'Ellerim buz gibi 🥺', 'Senin tenin hep sıcak… ısıt beni bebeğim 🥰', { t: 'Birlikte sıcak duş alalım mı? 🛁💕', ev: 'dus' }],
    ['Annemle telefonda seni anlattım 🙈', 'Gözlerim parlıyormuş seni anlatırken 🥺💕', 'Sanırım gerçekten âşık oldum…', { t: 'Bu gece benimle ol… iç içe, Creampie? 🥺💞', ev: 'creampie' }],
    ['Kitap okuyordum, romantik bir sahne geldi 📖', 'Kadın sevgilisini yatakta öpüp aşağı iniyordu 🙈', 'Ben de sana öyle yapmak istedim aşkım…', { t: 'Sana oral yapayım mı? 🙈💕', ev: 'oral' }],
    ['Bugün bir çift gördüm, el ele yürüyorlardı 🥺', 'Biz de öyle olalım isterim 💕', 'Sonra eve gelip birbirimizi şımartırız balım 🥰', { t: 'Beni yalar mısın aşkım? 🙈💞', ev: 'cunni' }]
  ],
  notr: [
    ['Bugün işte çok yoruldum.', 'Şimdi uzandım.', 'Sen ne yapıyorsun?', { t: 'Gel yanıma. Öpüşelim mi?', ev: 'opusme' }],
    ['Film izliyorum.', 'Sıkıcı. Kapattım.', { t: 'Canım sıkıldı. Missionary?', ev: 'missionary' }],
    ['Duş alacağım.', 'Su sıcak.', { t: 'Gelir misin?', ev: 'dus' }],
    ['Kahve yaptım.', 'Fazla koyu oldu.', 'Neyse, uyanığım artık.', { t: 'Enerjim var. Doggy?', ev: 'doggy' }],
    ['Kitap okuyorum.', 'Pek sarmadı.', { t: 'Bırakıyorum. Öpüşelim mi?', ev: 'opusme' }],
    ['Bugün spor yaptım.', 'Bacaklarım ağrıyor.', 'Ama esnekim.', { t: 'Missionary? Bacaklarım omzunda.', ev: 'missionary' }],
    ['Yağmur yağıyor.', 'Dışarı çıkmayacağım.', 'Sıkıldım.', { t: 'Kucağına oturayım mı?', ev: 'kucak' }],
    ['Yemek yedim.', 'Tatlı yok.', { t: 'Tatlıyı sende arayayım. Oral?', ev: 'oral' }],
    ['Uyuyamadım.', 'Tavana bakıyorum.', { t: 'Yorgun düşmem lazım. Anal?', ev: 'anal' }],
    ['Dizi bitti.', 'Final kötüydü.', 'Moralim bozuk.', { t: 'Düzelt. Beni yala.', ev: 'cunni' }],
    ['Eve geldim.', 'Ayakkabılarımı çıkardım.', 'Sonra her şeyimi.', { t: 'Gel. Creampie?', ev: 'creampie' }],
    ['Masaj yağı aldım.', 'Denemedim daha.', { t: 'Elinle mi, benim elimle mi? Handjob?', ev: 'handjob' }],
    ['Bugün sessiz bir gün.', 'Kimseyle konuşmadım.', 'Sen hariç.', { t: '69 yapalım mı?', ev: 'altmisdokuz' }]
  ],
  horny: [
    ['Bugün çok sıcak… üstümdekileri çıkardım 🥵', 'Şu an sadece iç çamaşırıyla yatıyorum aşkım 😏', 'Yanımda olsan ilk ne yapardın? 😈', { t: 'Ben söyleyeyim: beni domaltırdın… Doggy? 🔥', ev: 'doggy' }],
    ['Duştan yeni çıktım, tenim hâlâ ıslak 💦', 'Havluyu da düşürdüm bebeğim 😈', { t: 'Gel, bir daha girelim… birlikte 🥵', ev: 'dus' }],
    ['Dudaklarım çok kuru… 💋', 'Islatacak bir şey arıyorum 😏', 'Aklımda tek bir şey var balım 😈', { t: 'Önümde diz çökeyim mi? Oral? 🥵', ev: 'oral' }],
    ['Eteğimin altına bir şey giymedim bugün 🙈', 'Bütün gün seni düşünüp ıslandım aşkım 🥵', { t: 'Yüzüne oturayım mı? Yala beni 😈', ev: 'cunni' }],
    ['Yeni bir oyuncak aldım 😈', 'Ama seninkini daha çok özledim 🥵', 'Bu gece arkamdan almanı istiyorum bebeğim…', { t: 'Anal denemek ister misin? 🍑🔥', ev: 'anal' }],
    ['Aynanın karşısında soyunuyorum 😏', 'Kendimi izlerken seni hayal ettim 🥵', 'Arkamda durup boynumu öpüyordun aşkım…', { t: 'Aynanın önünde domalayım mı? Doggy 😈', ev: 'doggy' }],
    ['Bugün işte bütün gün bacak bacak üstüne attım 🙈', 'Toplantıda bile aklım sendeydi 😈', 'Eve gelince ilk iş beni soy bebeğim 🥵', { t: 'Bacaklarımı açıp bekliyorum… Missionary? 🔥', ev: 'missionary' }],
    ['Dudaklarıma kırmızı ruj sürdüm 💄', 'Bir yere iz bırakmak istiyorum 😏', 'Tahmin et nereye balım 😈', { t: 'Rujum her yerine bulaşsın… Oral? 💋🥵', ev: 'oral' }],
    ['Göğüslerim bugün çok hassas 🥵', 'Sütyen bile batıyor, çıkardım 😈', 'Birinin dudakları lazım aşkım…', { t: 'Gel em beni… Emzirme? 🍈🔥', ev: 'emzirme' }],
    ['Koltukta uzanıyorum, sıkıldım 😏', 'Biri gelip üstüme otursa… ya da ben onun üstüne 😈', 'Zıplamak istiyorum bebeğim 🥵', { t: 'Kucağında zıplayayım mı? 🔥', ev: 'kucak' }],
    ['Bugün korunmayı unuttum galiba 🙈', 'Ama umrumda değil 😈', 'Seni içimde hissetmek istiyorum aşkım 🥵', { t: 'İçime boşalır mısın? Creampie 💦😈', ev: 'creampie' }],
    ['Bir video izledim, çok azdım 🥵', 'Kız yüzüne almıştı… 😏', 'Ben de deneyelim istiyorum bebeğim 😈', { t: 'Yüzüme boşalmak ister misin? 🫦', ev: 'yuz' }],
    ['Ellerim boş duruyor 😏', 'Bir şeyi sıkıca tutmak istiyorum 😈', 'Sertleştiğini avucumda hissetmek… 🥵', { t: 'Handjob yapayım mı aşkım? ✋🔥', ev: 'handjob' }],
    ['Yatakta ters döndüm, uyuyamıyorum 😈', 'Aklımda hep aynı anda olan şeyler var 🥵', 'Sen beni, ben seni… 😏', { t: '69 yapalım mı bebeğim? 🍒', ev: 'altmisdokuz' }],
    ['Dün geceyi düşünüyorum 🥵', 'Arkamdan aldığın an… hâlâ hissediyorum 😈', 'Bu sefer çekme aşkım, içimde bitir 💦', { t: 'Anal creampie? 🍑💦', ev: 'analcp' }]
  ]
};
// 📞📹 Arama: sesli ve görüntülü. minAff: görüntülüyü açması için en az yakınlık.
// Görüntülüde "memelerini aç", "kalçanı göster" gibi komut (tür kelimesi + showRe) bir kare gösterir; açıklık her 2 adımda bir artar.
window.VCALL = {
  minAff: { romantik: 20, notr: 10, horny: 0 },
  showRe: /(aç|çıkar|göster|soyun|indir|kaldır|eğil|dön|arala|yaklaştır|bakayım|görmek|görebilir|görsem|ver bakalım|tut)/,
  hello: {
    romantik: ['Alo? 🥺 Sesini duymak çok güzel 💕', 'Aradın! Çok mutlu oldum 🥰'],
    notr: ['Alo. Buyur.', 'Efendim?'],
    horny: ['Alooo… sesini duyunca ısındım 😈', 'Aradın sonunda bebeğim 🥵']
  },
  helloVideo: {
    romantik: ['Merhaba 🙈 Kamerada biraz utanıyorum ama… 💕', 'Görüntülü mü? 🥺 Tamam, buradayım'],
    notr: ['Kamera açık. Görüyor musun?', 'Selam. Buradayım.'],
    horny: ['Kamerayı açtım… ne görmek istersin? 😈', 'Hoş geldin bebeğim… söyle, ne yapayım? 🥵']
  },
  shy: {
    romantik: ['Görüntülü için daha erken 🙈 Biraz daha tanışalım 💕'],
    notr: ['Görüntülüye hazır değilim. Yazışalım.'],
    horny: ['Şimdi olmaz bebeğim 😏']
  },
  busy: {
    romantik: ['Şu an konuşamam… sonra ararım 🥺'],
    notr: ['Şu an müsait değilim.'],
    horny: ['Şu an olmaz 😒']
  },
  show: {
    romantik: ['Böyle mi? 🙈', 'Bak… 🥺💕', 'Utanıyorum ama… 🙈'],
    notr: ['Böyle.', 'Al bakalım.', 'Oldu mu?'],
    horny: ['Beğendin mi? 😈', 'Bak bakalım 🥵', 'Daha ne istersin? 😏']
  },
  soft: {
    romantik: ['Daha değil 🙈 Önce bu kadar…', 'Yavaş yavaş aşkım 🥺'],
    notr: ['Önce bu.', 'Acele etme.'],
    horny: ['Sabret biraz 😈 Önce bunu gör', 'Hepsi sırayla bebeğim 🥵']
  },
  bye: {
    romantik: ['Kapattın ama hâlâ sesin kulağımda 🥺💕', 'Yine ara olur mu? 💞'],
    notr: ['Güzel konuştuk.', 'Görüşürüz.'],
    horny: ['Kapattın ama ben hâlâ ateş gibiyim 🥵', 'Yine ara… bitmedi 😈']
  }
};
// Kitaplar için zincirlerin düz cümle listesi
window.SMALLTALK_FLAT = Object.fromEntries(Object.entries(SMALLTALK).map(([k, v]) => [k, v.flat().map(s => (typeof s === 'string' ? s : s.t))]));
