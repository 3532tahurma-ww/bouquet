/*
 * Karakter doğası: tecrübe, boşalma tercihi, hamilelik, dürüstlük, aldatma, ün.
 * Değerler js/data/characters.js'te birbirine bağlı üretilir (ör. Horny → çok tecrübeli, çok tecrübeli → daha yalancı, aldatabilir).
 * Bir cevap listesi ya düz dizi ya da kişiliğe göre { romantik, notr, horny } nesnesidir.
 * Yer tutucular: {who} aldattığı kişi, {hobbies}, {name} ve lines.js'tekiler.
 */
window.NATURE = {
  // 🎓 Tecrübe: pain = acı katsayısı aralığı, cheat = sen yokken aldatma ihtimali (Horny'de ×1.5), lie = yalana eğilim puanı
  exp: {
    bakire: { label: 'Bakire', icon: '🌸', pain: [1.2, 1.5], cheat: 0, lie: 0 },
    az: { label: 'Az tecrübeli', icon: '🌱', pain: [1, 1.2], cheat: 0, lie: 0 },
    orta: { label: 'Orta tecrübeli', icon: '🌿', pain: [.8, 1, 1.2], cheat: .05, lie: 1 },
    cok: { label: 'Çok tecrübeli', icon: '🔥', pain: [.6, .8, 1], cheat: .2, lie: 2 },
    kevase: { label: 'Kevaşe', icon: '💋', pain: [.6, .8], cheat: .35, lie: 3 }
  },
  expOrder: ['bakire', 'az', 'orta', 'cok', 'kevase'],
  // 💦 Boşalma tercihi
  cum: {
    ic: { label: 'İçine', icon: '💦' },
    ust: { label: 'Üstüne', icon: '🫗' },
    agiz: { label: 'Ağzına', icon: '👄' },
    fark: { label: 'Fark etmez', icon: '🤷' }
  },
  // 🤰 Hamilelik tavrı. chance: creampie'den sonra "hamile kaldım" deme ihtimali (korunuyor ikna edilince ikna)
  preg: {
    ister: { label: 'Hamile kalmak istiyor', icon: '🤰', chance: .35 },
    korunuyor: { label: 'Korunuyor', icon: '🛡️', chance: 0, ikna: .3 },
    umursamaz: { label: 'Umursamaz', icon: '🎲', chance: .12 }
  },
  // 🤥 Dürüstlük. lie: aldattığını / tecrübesini sorunca yalan söyleme ihtimali
  honest: {
    durust: { label: 'Dürüst', icon: '😇', lie: 0 },
    arada: { label: 'Ara sıra yalan söyler', icon: '😏', lie: .45 },
    yalanci: { label: 'Yalancı', icon: '🤥', lie: .85 }
  },
  // ⭐ Ün: puan = takipçi + aldığı hediye × 20. Takipçi senin hediyelerinle (2 coin = 1 takipçi) ve beğenilerinle artar.
  fame: [[0, 'Yeni yüz', '🌱'], [1500, 'Tanınan', '✨'], [6000, 'Popüler', '⭐'], [25000, 'Ünlü', '🌟'], [80000, 'Yıldız', '👑']],
  fameJobs: ['Model', 'Otel animatörü', 'Barmen', 'Fitness eğitmeni', 'Kuaför', 'Dövmeci', 'Fotoğrafçı'], // ünü daha yüksek başlayan meslekler

  // ---------- Bakire: ilk seferi ----------
  first: {
    romantik: ['Bu… benim ilk seferim 🥺 nazik ol olur mu?', 'Hiç yapmadım daha önce… korkuyorum ama seninle istiyorum 💕'],
    notr: ['İlk seferim. Yavaş.', 'Daha önce hiç yapmadım.'],
    horny: ['İlk seferim ama… çok merak ediyordum 😈', 'Hiç yapmadım… ama seninle olsun istiyorum 🥵']
  },
  firstScene: ['{name} bir an gözlerini sıkıca kapatıyor, tırnakları omzuna geçiyor; sonra derin bir nefes alıp gülümsüyor: “Tamam… devam et.” 🌸'],

  // ---------- Boşalma ----------
  cumLines: {
    // İçine istemeyen ama içine boşalındı: istemese de kabul eder
    reluctant: {
      romantik: ['İçime istemiyordum aslında… ama peki, oldu bir kere 😕', 'Çıkarmanı isterdim… neyse, senin için 🥺'],
      notr: ['İçime istemiyordum. Neyse, oldu.', 'Bir dahakine dışarı.'],
      horny: ['İçime değil demiştim… ama tamam, bu seferlik 😏', 'Hmm… içime istemiyordum ama bu da fena değildi 🥵']
    },
    // Korunan ve ikna edilmemiş: endişe (yine kabul)
    worried: {
      romantik: ['Hap içiyorum ama yine de korkuyorum… umarım bir şey olmaz 😟', 'Ay… içime mi? Ya hamile kalırsam 😳 neyse, oldu'],
      notr: ['İçime olmaz demiştim. Neyse, hap içiyorum.', 'Umarım bir şey olmaz. Dikkat et bir dahakine.'],
      horny: ['İçime mi? Deli misin 😳 … neyse, hap içiyorum', 'Riskli oldu ama… hoşuma gitti 😏']
    },
    // İçine isteyen
    happy: {
      romantik: ['İçimde hissetmek çok güzel 🥺💕', 'Tam istediğim gibi 🥰'],
      notr: ['İyi. İçime istiyordum.', 'Böyle iyi.'],
      horny: ['Evet… doldur beni hep böyle 🥵', 'En sevdiğim bu 😈']
    },
    // İçine isteyen ama çıkardın
    wantedIn: {
      romantik: ['Neden çıkardın? İçime istiyordum 🥺', 'Hmm… içimde bitirseydin keşke 😕'],
      notr: ['İçime isterdim.', 'Bir dahakine içime.'],
      horny: ['Neden çıkardın? İçime boşalsaydın ya 😤', 'Bir dahakine içimde bitir, anlaştık mı? 😈']
    },
    // Yüksek tempoda isteği (acı düşükken): tercihine göre
    ask: {
      ic: { romantik: ['İçime boşal… 🥺💕'], notr: ['İçime.'], horny: ['İçime boşal, doldur beni 🥵', 'Çıkarma… içime ver 😈'] },
      ust: { romantik: ['Çıkar, üstüme boşal 🙈'], notr: ['Çıkar. Üstüme.'], horny: ['Çıkar ve göğüslerime boşal 🔥', 'Üstüme boşal, her yerime 🥵'] },
      agiz: { romantik: ['Çıkar… ağzıma ver 🙈'], notr: ['Ağzıma.'], horny: ['Çıkar, ağzıma ver 😈', 'Ağzımda bitir 🥵'] }
    },
    // Dışarıda bitirme sahnesi (çıkarınca, tercihine göre)
    outScene: {
      ust: ['Çıkıyorsun; {name} sırtüstü uzanıp göğüslerini sana uzatıyor, karnının ve göğüslerinin üstüne boşalıyorsun. Parmaklarıyla tenine yayıyor. 💧',
        '{name} kalçasını kaldırıyor; çıktığın gibi kalçasının üstüne boşalıyorsun. Omzunun üstünden memnun bakıyor. 💧'],
      agiz: ['{name} hemen önüne diz çöküp ağzını açıyor; ağzına boşalıyorsun. Gözlerini senden ayırmadan yutuyor. 👄',
        'Çıkar çıkmaz {name} seni ağzına alıyor; son damlana kadar bırakmıyor. 👄'],
      fark: ['Son anda çıkıyorsun; {name} kendini sana çeviriyor ve karnının üstüne boşalıyorsun. Nefes nefese gülüyor. 💧',
        'Çıkıyorsun, {name} sırtüstü uzanmış; üstüne akıyorsun. Bir süre kıpırdamadan öylece kalıyor. 😌']
    }
  },

  // ---------- Hamilelik (sayaç yok; rol gereği söyler ve devam eder) ----------
  pregLines: {
    hope: { romantik: ['Belki bu sefer olur… 🥺💕', 'Bebeğimiz olsa ne güzel olurdu 🥰'], notr: ['Belki tutar.'], horny: ['Bu kadar dolunca tutar bence 😈🤰'] },
    // Bir sonraki mesajında söyler
    announce: {
      romantik: ['Sana bir şey söylemem lazım… sanırım hamile kaldım 🥺🤰💕', 'Test yaptım… iki çizgi 😭💕 hamileyim!'],
      notr: ['Hamile kaldım galiba.', 'Test pozitif çıktı. Hamileyim.'],
      horny: ['Tahmin et ne oldu? Hamile kaldım 😈🤰', 'Beni hamile bıraktın… ama durmak yok, hâlâ istiyorum 🥵']
    },
    // Hamile olduğunu söyledikten sonra "hamile misin?" sorusuna
    yes: { romantik: ['Evet 🥺🤰 senin bebeğin 💕', 'Evet… hâlâ inanamıyorum 🥹🤰'], notr: ['Evet. Hamileyim.'], horny: ['Evet 😈🤰 ama bu bizi durdurmaz', 'Hamileyim, ama hâlâ seni istiyorum 🥵'] },
    // "hamile misin / korunuyor musun" sorusuna
    answer: {
      ister: { romantik: ['Korunmuyorum… aslında hamile kalmak istiyorum 🥺🤰'], notr: ['Korunmuyorum. Çocuk istiyorum.'], horny: ['Korunmak mı? Doldur beni, hamile kalayım 😈'] },
      korunuyor: { romantik: ['Korunuyorum 🙈 şimdilik bebek istemiyorum'], notr: ['Korunuyorum.'], horny: ['Hap kullanıyorum 😏 ama içime istersen ikna etmen lazım'] },
      korunuyorIkna: { romantik: ['Hapı bıraktım… senin için 🥺💕'], notr: ['Artık korunmuyorum.'], horny: ['Korunmayı bıraktım, ne olursa olsun 😈'] },
      umursamaz: { romantik: ['Pek düşünmüyorum… olursa olur 🙈'], notr: ['Olursa olur.'], horny: ['Umurumda değil, içime boşal yeter 😏'] }
    }
  },
  // İkna: "korunma", "hamile kal", "bebek yapalım"… (korunan karakter; yakınlık ve deneme sayısı ihtimali artırır)
  ikna: {
    re: /(hamile kal|bebek yap|bebeğimiz olsun|çocuğumuz olsun|korunma\b|korunmayı bırak|korunmasan|hapı bırak|hap içme|anne ol|beni baba yap)/,
    yes: {
      romantik: ['Tamam… korunmayı bırakıyorum 🥺 senin bebeğin olsun isterim 💕', 'İkna ettin… hapı bırakıyorum 🙈🤰'],
      notr: ['Peki. Korunmayı bırakıyorum.', 'Tamam. İkna oldum.'],
      horny: ['Tamam, korunmuyorum artık… doldur beni 😈🤰', 'İkna ettin. Bundan sonra hep içime 🥵']
    },
    no: {
      romantik: ['Bilmiyorum… daha erken gibi 🥺', 'Biraz düşüneyim olur mu? 🙈'],
      notr: ['Şimdilik hayır.', 'Düşünürüm.'],
      horny: ['Hmm… daha ikna edici ol 😏', 'Bebek mi? Biraz daha uğraş 😈']
    },
    already: { romantik: ['Ben zaten istiyorum 🥺💕'], notr: ['Zaten istiyorum.'], horny: ['Zaten istiyorum, hadi o zaman 😈'] },
    done: { romantik: ['Tamam dedim ya 🙈💕'], notr: ['Tamam dedim.'], horny: ['Korunmuyorum zaten, hadi 😈'] },
    careless: { romantik: ['Olursa olur 🙈'], notr: ['Olursa olur.'], horny: ['Olursa olur, içime boşal yeter 😏'] }
  },

  // ---------- Aldatma ----------
  who: ['spor salonundaki hocam', 'eski sevgilim', 'bardan biri', 'iş arkadaşım', 'üst kattaki komşu', 'bir arkadaşımın sevgilisi', 'kafede tanıştığım biri', 'kuryeyle', 'tatilde tanıştığım biri', 'eski bir arkadaşım'],
  // Kendiliğinden itiraf (dürüst ya da o an yalan söylemeyen karakter)
  confess: {
    romantik: ['Sana bir şey söylemem lazım… sen yokken {who} ile oldum 😢 çok pişmanım', 'Kızma ama… sen yokken {who} ile yattım 🥺'],
    notr: ['Sen yokken {who} ile oldum. Bilmen gerek.', 'Söyleyeyim: {who} ile yattım.'],
    horny: ['Sen yokken {who} ile oldum 😈 kıskandın mı?', 'İtiraf: {who} beni fena kökledi sen yokken 🥵 ama seni düşündüm']
  },
  // Sorular ve cevaplar (sırayla bakılır; ilk eşleşen)
  q: {
    // Senden sonra / sen yokken başkası
    cheatRe: /(başkasıyla (yattın|oldun|birlikte oldun|seviştin)|beni aldat|aldattın mı|benden sonra|başka biriyle (yattın|oldun)|başka (erkek|biri) var mı|kimseyle (yattın|oldun) mu)/,
    beforeRe: /(benden önce|daha önce kaç|kaç kişiyle|ilk seferin|bakire misin|tecrüben|kaç erkek|deneyimin)/,
    absentRe: /(ben yokken (ne yaptın|neler yaptın|ne yapıyordun|ne ettin)|ben yokken|yokken ne yaptın|bugün ne yaptın)/,
    pregRe: /(hamile misin|korunuyor musun|hap (kullanıyor|içiyor) musun|korunma(n)? var mı|bebek ister misin|çocuk ister misin)/,
    cumRe: /(nereye boşal|nereye istersin|nerene boşal|nereye bitireyim|nerede bitireyim)/,
    cheat: {
      confess: {
        romantik: ['Evet… {who} ile oldum 😢 özür dilerim', 'Yalan söyleyemem… {who} ile yattım 🥺💔'],
        notr: ['Evet. {who} ile.', 'Oldu. {who}.'],
        horny: ['Evet 😈 {who} ile. Seni kıskandırmak hoşuma gidiyor', 'Evet, {who} ile oldum 🥵 ama en iyisi sensin']
      },
      lie: {
        romantik: ['Yoo! Sadece seni düşündüm 🥺💕', 'Ne alakası var? Ben sadece seninim 💕'],
        notr: ['Hayır.', 'Ne alaka. Hayır.'],
        horny: ['Ben mi? Asla 😇', 'Yok canım, kimse senin gibi değil 😏']
      },
      none: {
        romantik: ['Hayır, asla 🥺 sadece seni bekledim', 'Hiç kimseyle… sadece sen varsın 💕'],
        notr: ['Hayır.', 'Kimseyle olmadım.'],
        horny: ['Hayır… ama seni bekleyince fena azdım 😈', 'Kimseyle olmadım, kendi kendime idare ettim 😏']
      }
    },
    // Benden önce: tecrübeye göre (yalancı tecrübesini küçültür)
    before: {
      bakire: { romantik: ['Hiç kimseyle… bakireyim 🙈'], notr: ['Kimseyle. Bakireyim.'], horny: ['Hiç… ama çok merak ediyorum 😈'] },
      az: { romantik: ['Bir kişiyle sadece 🙈'], notr: ['Bir, iki.'], horny: ['Az… ama öğrenmeye hazırım 😏'] },
      orta: { romantik: ['Birkaç kişi oldu… 🙈'], notr: ['Birkaç.'], horny: ['Birkaç kişi 😏 ama sayan kim'] },
      cok: { romantik: ['Epey oldu açıkçası 🙈'], notr: ['Çok.', 'Saymadım.'], horny: ['Çok 😈 ama hiçbiri senin gibi değildi', 'Saymayı bıraktım 🥵'] },
      kevase: { romantik: ['Utanıyorum ama… çok kişiyle oldum 🙈'], notr: ['Çok fazla. Saymadım.'], horny: ['Sayamam bile 😈 deneyimliyim, gösteririm', 'Yüz olmuştur herhalde 🥵'] }
    },
    absent: {
      // Aldattıysa ve yalan söylemiyorsa
      confess: {
        romantik: ['Sana söylemem lazım… {who} ile oldum 😢'],
        notr: ['{who} ile oldum.'],
        horny: ['{who} ile eğlendim 😈 sen yoktun ama']
      },
      // Aldattı ama örtüyor
      cover: {
        romantik: ['Evdeydim, seni bekledim 🥺💕', 'Hiçbir şey… dizi izledim, seni düşündüm'],
        notr: ['Evdeydim.', 'Hiçbir şey.'],
        horny: ['Hiçbir şey 😇 uslu durdum', 'Seni düşündüm sadece 😏']
      },
      // Aldatmadıysa
      normal: {
        romantik: ['Biraz {hobbies}… ama hep aklımdaydın 💕', 'Seni özledim, başka bir şey yapmadım 🥺'],
        notr: ['{hobbies}. O kadar.', 'Hiç. Biraz {hobbies}.'],
        horny: ['Seni düşünüp kendime dokundum 😈', 'Duş aldım, uzun bir duş 😏']
      }
    },
    cum: {
      ic: { romantik: ['İçime 🙈💕'], notr: ['İçime.'], horny: ['İçime tabii, doldur beni 😈'] },
      ust: { romantik: ['Üstüme 🙈'], notr: ['Üstüme.'], horny: ['Göğüslerime 😈'] },
      agiz: { romantik: ['Ağzıma 🙈'], notr: ['Ağzıma.'], horny: ['Ağzıma ver 😈'] },
      fark: { romantik: ['Fark etmez, sen seç 🙈'], notr: ['Fark etmez.'], horny: ['Neresi istersen 😏'] },
      // Korunuyor ama içine isterdi
      ruled: { romantik: ['İçime isterdim ama korunuyorum… üstüme 🙈'], notr: ['Korunuyorum. Dışarı.'], horny: ['Korunuyorum 😏 ikna edersen içime'] }
    }
  }
};
