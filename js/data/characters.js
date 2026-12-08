/*
 * Karakterler (rastgele üretilir)
 * -------------------------------
 * İlk açılışta bir tohum (seed) seçilir ve localStorage 'bq-seed'de saklanır; aynı tohum hep aynı karakterleri verir.
 * Ben → 🎲 Yeni karakterler: yeni tohum, yeni karakterler (sohbetler silinir).
 *
 * Her karakter: id, name (görünen ad: gerçek ad ya da takma ad), real (gerçek ad), age, city, job, style (kişilik),
 *   traits, hobbies, height, boob, butt, sleep [başlangıç, bitiş], bio, likes, dislikes (olay id'leri), color, greet, posts.
 * style: 'romantik' | 'notr' | 'horny' (bkz. PERSONAS, js/data/lines.js); her kişilikten eşit sayıda üretilir.
 * likes   -> cevap daha istekli olur, tekliflerde öne çıkar
 * dislikes-> isteksizce kabul eder, kendisi teklif etmez
 * want    -> hediye istekliliği: 'yok' | 'istekli' | 'cok' (bkz. WANT, js/data/lines.js); her kademeden eşit sayıda
 * hair, eye, skin -> metin fotoğraflarda kullanılır (js/data/photo-texts.js)
 * Doğa (bkz. NATURE, js/data/nature.js; bu dosyadan önce yüklenir), birbirine bağlı:
 *   exp      -> tecrübe: bakire | az | orta | cok | kevase. Romantik → az tecrübe, Horny → çok tecrübe; gençlerde bakire daha olası
 *   pain     -> acı katsayısı (0.6 dayanıklı … 1.5 çok hassas), tecrübeye göre; tempo boyunca biriken acıyı çarpar
 *   cum      -> boşalma tercihi: ic | ust | agiz | fark. ic → creampie sever; agiz → oral sever
 *   preg     -> ister | korunuyor | umursamaz. İçine isteyen daha çok hamile kalmak ister; korunan ve içine istemeyen creampie sevmez
 *   honest   -> durust | arada | yalanci: tecrübe + Horny + çok hediye istekli → daha yalancı
 *   cheat    -> sen yokken aldatma ihtimali (tecrübe, Horny ×1.5)
 *   followers, gifts0 -> ün (bkz. NATURE.fame); bazı meslekler ve Horny daha ünlü başlar
 *   Bakire anal sevmez; kevaşe hiçbir şeyden kaçmaz.
 * Uygulama sadece 18 yaş ve üzeri içindir; yaş 19–35 arasında üretilir (18 altı yüklenmez).
 */
window.CHAR_POOL = {
  // İlk 'base' karakter eski üretimle aynı kalır (eski sohbetler bozulmasın); kalanlar ayrıca eklenir
  count: 75, base: 12,
  names: ['Elif', 'Deniz', 'Selin', 'Ece', 'Zeynep', 'Melis', 'Aslı', 'Ceren', 'İpek', 'Derya', 'Naz', 'Sude', 'Defne', 'Ela', 'Irmak', 'Damla',
    'Buse', 'Gizem', 'Merve', 'Yağmur', 'Cansu', 'Pınar', 'Ezgi', 'Başak', 'Duru', 'Nehir', 'Lara', 'Beren', 'Sena', 'Tuğçe', 'Esra', 'Hazal', 'Ilgın', 'Asya', 'Melike', 'Ebru'],
  // names bitince buradan çekilir (tekrar olmasın diye ayrı)
  names2: ['Ayşe', 'Fatma', 'Gamze', 'Burcu', 'Seda', 'Özge', 'Dilara', 'Ezel', 'Nisan', 'Lal', 'Mira', 'Arya', 'Ada', 'Eylül', 'Ceyda', 'Şule',
    'Gökçe', 'Bengisu', 'Yasemin', 'Nur', 'Simge', 'Didem', 'Pelin', 'Tuba', 'Hande', 'Begüm', 'Su', 'Elçin', 'Rüya', 'Serra', 'Aleyna', 'Berfin',
    'Cemre', 'Derin', 'Ecrin', 'Feyza', 'Hilal', 'İlayda', 'Kübra', 'Leyla', 'Mine', 'Nazlı', 'Öykü', 'Rabia', 'Sıla', 'Tuana', 'Zehra', 'Ayça'],
  // Takma ad kökleri (kişiliğe göre)
  nicks: {
    romantik: ['pamuk', 'minnoş', 'çilek', 'papatya', 'yıldız', 'kelebek', 'tatlış', 'bal', 'masal', 'gülpembe', 'ayışığı', 'lavanta'],
    notr: ['gri', 'kahve', 'kitapkurdu', 'nokta', 'bulut', 'sade', 'pazartesi', 'kuzey', 'sessiz', 'lodos'],
    horny: ['yaramaz', 'ateş', 'şeytan', 'kedicik', 'gececi', 'tehlike', 'vişne', 'fıstık', 'acıbiber', 'kızıl', 'baharat']
  },
  nickChance: .45,
  // Görünen ad süsleri: eski rnd sırasını bozmaz, mix() ile seçilir. name = süslü, nick = sade (cümle içinde)
  deco: {
    extraChance: 45, year: 2026,
    roots: {
      romantik: ['babygirl', 'honey', 'moonchild', 'angel', 'sugar', 'peach', 'cherry', 'bunny', 'dreamy', 'sweetie', 'gülücük', 'pofuduk'],
      notr: ['lowkey', 'offline', 'mood', 'nope', 'stoic', 'grey', 'random', 'beige', 'sessizce', 'yalnızkurt'],
      horny: ['badgirl', 'kitty', 'spicy', 'naughty', 'wild', 'lilith', 'danger', 'foxy', 'vixen', 'cherrybomb', 'gecekuşu']
    },
    jobTag: {
      'Grafik tasarımcı': 'design', 'Barmen': 'barmaid', 'Hukuk öğrencisi': 'law', 'Otel animatörü': 'anim', 'Avukat': 'av',
      'Üniversite öğrencisi': 'uni', 'Hemşire': 'nurse', 'Yazılımcı': 'dev', 'Model': 'model', 'Restoran sahibi': 'chef',
      'Öğretmen': 'ogretmen', 'Fitness eğitmeni': 'fit', 'Hostes': 'fly', 'Dövmeci': 'ink', 'Psikolog': 'psk',
      'Fotoğrafçı': 'photo', 'Diş hekimi': 'dr', 'Kuaför': 'hair'
    },
    // fx: [efekt, ağırlık], frame: çerçeve olasılığı (%), $ = ad
    styles: {
      romantik: {
        fx: [['none', 5], ['stretch', 2], ['script', 2], ['bubble', 1], ['smallcaps', 2]], frame: 60,
        frames: ['꒰ $ ꒱', '$ ♡', '♡ $ ♡', '˚₊‧ $ ‧₊˚', '✿ $', '$ 🌸', '$ 🎀', '🧸 $', '$ ☾', '⁺˖ $ ˖⁺', '$ 💕', '🍓 $']
      },
      notr: {
        fx: [['none', 8], ['smallcaps', 2], ['fullwidth', 1], ['strike', 1], ['leet', 1]], frame: 30,
        frames: ['[ $ ]', '$ ·', '· $ ·', '$ ☁', '$ ⌁', '— $', '$ ◦', '☕ $', '$ 📚', '$ 🌙']
      },
      horny: {
        fx: [['none', 3], ['bold', 2], ['script', 1], ['xx', 2], ['mixcase', 1], ['leet', 1], ['caps', 1], ['stretch', 1]], frame: 75,
        frames: ['⛧ $ ⛧', '$ 🔥', '😈 $', '$ 🖤', '⸸ $ ⸸', '🍒 $ 🍒', '$ 😏', '× $ ×', '⚡ $', '$ 💋', '🌶️ $']
      }
    }
  },
  // [şehir, ağırlık, plaka, Akış paylaşımı]
  cities: [
    ['İstanbul', 6, '34', 'Boğaz\'da çay keyfi 🌊'], ['Ankara', 3, '06', 'Kuğulu Park\'ta yürüyüş 🦢'], ['İzmir', 3, '35', 'Kordon\'da gün batımı 🌅'],
    ['Bursa', 2, '16', 'Uludağ manzarası 🏔️'], ['Antalya', 2, '07', 'Konyaaltı\'nda deniz 🏖️'], ['Adana', 1, '01', 'Adana sıcağında dondurma şart 🍦'],
    ['Konya', 1, '42', 'Akşam yürüyüşü, serin hava ✨'], ['Eskişehir', 1, '26', 'Porsuk kenarında çay 🌸'], ['Trabzon', 1, '61', 'Uzungöl sisli ama çok güzel 🌫️'],
    ['Gaziantep', 1, '27', 'Baklava molası 🍯'], ['Mersin', 1, '33', 'Tantuni yemeden dönülmez 🌯'], ['Kocaeli', 1, '41', 'Sapanca\'da hafta sonu 🌲'],
    ['Samsun', 1, '55', 'Sahilde bisiklet 🚲'], ['Muğla', 1, '48', 'Bodrum\'da tatil havası ⛵']
  ],
  // j: meslek, h: hobiler, p: Akış paylaşımları, night: gece çalışır (gündüz uyur)
  jobs: [
    { j: 'Grafik tasarımcı', h: 'Çizim, sergi gezmek, kahve', p: ['Yeni logo çalışması bitti 🎨', 'Müşteri “biraz daha büyük olsun” dedi 🙃'] },
    { j: 'Barmen', h: 'Dans, gece hayatı, sörf', p: ['Bu akşam bardayım, ilk içki benden 🍸', 'Yeni kokteyl tarifi denedim 🍹'], night: true },
    { j: 'Hukuk öğrencisi', h: 'Satranç, münazara, koşu', p: ['Final haftası. Rahatsız etmeyin.', 'Satrançta kaybetmekten nefret ederim ♟️'] },
    { j: 'Otel animatörü', h: 'Plaj voleybolu, karaoke', p: ['Bu akşam karaoke gecesi 🎤', 'Bugün 200 kişiye zumba yaptırdım 💃'] },
    { j: 'Avukat', h: 'Şarap tadımı, pilates', p: ['Davayı kazandık. Şarap zamanı 🍷', 'Yeni topuklular 👠'] },
    { j: 'Üniversite öğrencisi', h: 'Konser, bisiklet, meme paylaşmak', p: ['Vize yerine konsere gittim, pişman değilim 🎸', 'Sabah 8 dersi 💀'] },
    { j: 'Hemşire', h: 'Yemek yapmak, doğa yürüyüşü', p: ['Gece nöbeti bitti, kahvaltı hak edildi 🥐', 'Nöbet arası kahve ☕🩺'], night: true },
    { j: 'Yazılımcı', h: 'Oyun, kodlama, kahve', p: ['Prod\'a cuma deploy edildi. Dua edin.', 'Yeni mekanik klavye geldi ⌨️'] },
    { j: 'Model', h: 'Fotoğraf çekimi, yoga', p: ['Bugünkü çekimden bir kare 📸', 'Yeni kampanya yakında 😏'] },
    { j: 'Restoran sahibi', h: 'Yemek, gece sohbetleri', p: ['Bugün gelen herkese tatlı benden 🍮', 'Restoranda canlı müzik gecesi 🎶'] },
    { j: 'Öğretmen', h: 'Fotoğraf, çay, kitap', p: ['Öğrencilerim bana resim çizdi 🥹', 'Tatile 3 gün kaldı 📚'] },
    { j: 'Fitness eğitmeni', h: 'Spor, boks, smoothie', p: ['Bugün 100 kg squat 💪', 'Protein smoothie tarifi isteyen? 🥤'] },
    { j: 'Hostes', h: 'Seyahat, dil öğrenmek', p: ['Bugün 3 ülke gördüm ✈️', 'Otel odasından manzara 🌃'], night: true },
    { j: 'Dövmeci', h: 'Çizim, motor, rock', p: ['Yeni dövme tasarımı 🖋️', 'Bugün 6 saat seans 😮‍💨'] },
    { j: 'Psikolog', h: 'Kitap, meditasyon, tiyatro', p: ['Bugün kendime de seans yaptım 😄', 'Tiyatro gecesi 🎭'] },
    { j: 'Fotoğrafçı', h: 'Gezmek, analog fotoğraf', p: ['Gün batımını yakaladım 📷', 'Karanlık odada saatler 🎞️'] },
    { j: 'Diş hekimi', h: 'Pilates, seyahat', p: ['Hastalarım gülümsesin diye 😁', 'Hafta sonu kaçamağı 🧳'] },
    { j: 'Kuaför', h: 'Moda, dans', p: ['Bugün 5 gelin saçı yaptım 💇‍♀️', 'Yeni renk denedim 💜'] }
  ],
  traits: {
    romantik: ['utangaç', 'romantik', 'şefkatli', 'naif', 'tatlı', 'duygusal', 'sadık', 'hayalperest', 'kıskanç', 'neşeli', 'sıcakkanlı', 'nazik'],
    notr: ['mesafeli', 'zeki', 'mantıklı', 'alaycı', 'içe dönük', 'hırslı', 'sakin', 'pratik', 'kuralcı', 'sessiz', 'ciddi'],
    horny: ['cesur', 'tutkulu', 'dominant', 'spontane', 'iddialı', 'özgür ruhlu', 'gece kuşu', 'kendinden emin', 'oyuncu', 'meydan okuyan', 'vahşi']
  },
  bios: {
    romantik: ['Kahve, kitap ve yağmurlu günler ☕📚', 'Gerçek aşka hâlâ inanıyorum 💕', 'Gün batımı + sen = mükemmel 🌅', 'Kalbi kocaman biri 🌸', 'Bir çiçek, bir şiir, bir sen 🌷'],
    notr: ['Vaktimi boşa harcama.', 'Kısa yaz.', '{job}. {city}.', 'Kahve. Kitap. Uyku.', 'Burada ne aradığımı ben de bilmiyorum.'],
    horny: ['Ne istediğini bilen erkekleri severim 😈', 'Gece daha yeni başlıyor 🌙', 'Utangaç değilim, sen de olma 😏', 'Acı severim, hem yemekte hem hayatta 🌶️', 'Kurallar sıkıcı 🔥']
  },
  greets: {
    romantik: ['Selam… profilime bakmışsın galiba 🙈', 'Merhaba 🌸 ilk kez burada birine yazıyorum 😳', 'Selaaam! Bugün çok güzel bir gün değil mi? 😄', 'Merhaba, nasılsın? 😊💕'],
    notr: ['Merhaba. Kısa tut lütfen.', 'Mm, selam.', 'Selam.', 'Merhaba, buyur.'],
    horny: ['Hey yakışıklı, sonunda yazdın 😏', 'Bakalım beni sıkmadan ne kadar dayanabileceksin 😈', 'Selam! Fotoğraflarımı beğendin mi? 😘', 'Enerjim çok yüksek bugün 😏']
  },
  // Olay tercihleri: [havuz, en az, en fazla]
  likes: {
    romantik: [['opusme', 'sarilma', 'missionary', 'kucak', 'handjob', 'dus'], 2, 3],
    notr: [['handjob', 'oral', 'missionary', 'dus', 'doggy', 'kucak', 'opusme'], 1, 2],
    horny: [['doggy', 'anal', 'oral', 'creampie', 'analcp', 'kucak', 'yuz', 'altmisdokuz', 'dus'], 3, 4]
  },
  dislikes: {
    romantik: [['anal', 'analcp', 'yuz', 'doggy', 'altmisdokuz'], 1, 3],
    notr: [['anal', 'analcp', 'creampie', 'yuz', 'missionary', 'doggy'], 1, 2],
    horny: [['sarilma', 'handjob'], 0, 1]
  },
  // Sonradan eklenen olaylar: [10'da sever, 10'da sevmez] (havuzları değiştirmez, eski karakterler aynı kalır)
  newEvents: {
    romantik: { emzirme: [4, 1], cunni: [5, 1], gogusarasi: [3, 2], mutfak: [3, 2], yuzotur: [2, 3], parmak: [5, 1] },
    notr: { emzirme: [1, 3], cunni: [3, 1], gogusarasi: [3, 2], mutfak: [3, 2], yuzotur: [2, 2], parmak: [4, 1] },
    horny: { emzirme: [4, 1], cunni: [6, 0], gogusarasi: [6, 1], mutfak: [7, 0], yuzotur: [7, 0], parmak: [6, 0] }
  },
  boob: ['A', 'B', 'B', 'C', 'C', 'D', 'DD'],
  butt: ['Küçük', 'Orta', 'Orta', 'Dolgun', 'Büyük'],
  hair: ['sarı', 'kumral', 'kahverengi', 'siyah', 'kızıl', 'açık kahve', 'platin'],
  eye: ['kahverengi', 'ela', 'yeşil', 'mavi', 'siyah', 'bal rengi'],
  skin: ['buğday', 'açık', 'bronz', 'porselen', 'esmer'],
  colors: [['#ff9ac2', '#ff3d8b'], ['#2fd6a0', '#19a3c3'], ['#7b8cff', '#4a3cdb'], ['#ffb72b', '#ff6f3c'], ['#c86bff', '#7b2cff'], ['#ff7eb3', '#ff5fa2'],
    ['#6be29f', '#2fb17a'], ['#5b6b8c', '#2c3550'], ['#ff5f6d', '#ffc371'], ['#ff6f3c', '#d7263d'], ['#7fd1ff', '#3c8dff'], ['#ff3d8b', '#a66bff']]
};

window.makeCharacters = function (seed) {
  const P = CHAR_POOL;
  let s = seed >>> 0;
  const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pick = a => a[Math.floor(rnd() * a.length)];
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const some = ([pool, min, max], not = []) => shuffle(pool.filter(x => !not.includes(x))).slice(0, int(min, max));
  // Aynı üretimde tekrar etmesin diye çekilişli havuzlar
  const bags = {};
  const draw = (key, list) => { if (!bags[key] || !bags[key].length) bags[key] = shuffle(list); return bags[key].pop(); };
  const weighted = list => { let r = rnd() * list.reduce((a, x) => a + x[1], 0); return list.find(x => (r -= x[1]) < 0) || list[0]; };
  const lowerTr = x => x.toLocaleLowerCase('tr');
  const tag = seed.toString(36).slice(-3);
  // Sonradan eklenen alanlar ayrı bir karıştırmayla seçilir; eski tohumların karakterleri değişmesin
  const mix = (i, k) => Math.imul((seed >>> 0) ^ Math.imul(i + 1, 0x9E3779B1) ^ Math.imul(k, 0x85EBCA6B), 0xC2B2AE35) >>> 0;
  // Görünen ad süsleri (yalnızca mix ile, rnd sırası değişmez)
  const D = P.deco;
  const hp = (i, k, a) => a[mix(i, k) % a.length];
  const hw = (i, k, list) => { let r = mix(i, k) % list.reduce((a, x) => a + x[1], 0); return (list.find(x => (r -= x[1]) < 0) || list[0])[0]; };
  const withLi = w => { const v = (w.match(/[aeıioöuü]/g) || ['e']).pop(); return w + 'l' + { a: 'ı', ı: 'ı', e: 'i', i: 'i', o: 'u', u: 'u', ö: 'ü', ü: 'ü' }[v]; };
  const cp = (lo, dg) => ch => { const a = ch.charCodeAt(0); return a >= 97 && a <= 122 ? String.fromCodePoint(lo + a - 97) : dg && a >= 48 && a <= 57 ? String.fromCodePoint(dg + a - 48) : ch; };
  const FONTS = {
    bold: cp(0x1D41A, 0x1D7CE), script: cp(0x1D4EA), fullwidth: cp(0xFF41, 0xFF10), bubble: cp(0x24D0),
    smallcaps: ch => { const k = 'abcdefghijklmnopqrstuvwxyz'.indexOf(ch); return k < 0 ? ch : 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ'[k]; },
    strike: ch => /[a-z0-9]/.test(ch) ? ch + '̶' : ch
  };
  // Türkçe harflerin font karşılığı yok: öyle adlara font uygulanmaz
  const font = (s, f) => /[çğıöşü]/.test(s) ? s : [...s].map(f).join('');
  const FX = {
    stretch: s => s.replace(/([a-zçğıöşü])$/, x => x.repeat(3)),
    leet: s => s.replace(/[aeio]/g, x => ({ a: '4', e: '3', i: '1', o: '0' })[x]),
    mixcase: s => [...s].map((x, k) => k % 2 ? x.toLocaleUpperCase('tr') : x).join(''),
    caps: s => s.toLocaleUpperCase('tr'),
    xx: s => `xX_${s}_Xx`
  };
  function extraNick(i, style, n, age, city, plate, job) {
    const root = hp(i, 51, D.roots[style]), c = lowerTr(city), t = D.jobTag[job];
    return hp(i, 52, [`${n}${D.year - age}`, `${withLi(c)}.${n}`, `${n}_${plate}`, t ? `${t}.${n}` : `${n}.${c}`, `${root}_${n}`, root, `${n}.${root}`]);
  }
  function decorate(i, style, s, isReal) {
    const d = D.styles[style], fx = isReal && mix(i, 56) % 2 ? 'none' : hw(i, 53, d.fx);
    if (fx !== 'none') { s = lowerTr(s); s = FONTS[fx] ? font(s, FONTS[fx]) : FX[fx](s); }
    return mix(i, 54) % 100 < d.frame ? hp(i, 55, d.frames).replace('$', s) : s;
  }
  const keys = Object.keys(P.traits);
  const styles = [...shuffle(Array.from({ length: P.base }, (_, i) => keys[i % 3])),
    ...Array.from({ length: P.count - P.base }, (_, i) => [mix(i, 40), keys[i % 3]]).sort((a, b) => a[0] - b[0]).map(x => x[1])];
  const wants = ['yok', 'istekli', 'cok'], wOff = mix(0, 1) % 3;

  return styles.map((style, i) => {
    const real = i < P.names.length ? draw('name', P.names) : draw('name2', P.names2), age = int(19, 35);
    const [city, , plate, cityPost] = weighted(P.cities);
    const job = draw('job', P.jobs);
    let name = real;
    if (rnd() < P.nickChance) {
      const b = pick(P.nicks[style]), n = lowerTr(real);
      name = pick([b, `${b}_${age}`, `${b}.${n}`, `${n}_${b}`, `${b}_${plate}`, `${n}.${b}${int(1, 99)}`]);
    } else if (mix(i, 50) % 100 < D.extraChance) name = extraNick(i, style, lowerTr(real), age, city, plate, job.j);
    const nick = name;
    name = decorate(i, style, name, name === real);
    const len = int(7, 8), start = job.night ? int(5, 9) : pick([22, 23, 0, 0, 1, 1, 2, 3]);
    const likes = some(P.likes[style]);
    const t = str => str.replace('{job}', job.j).replace('{city}', city);
    const o = {
      id: tag + i, name, nick, real, age, city, job: job.j, style,
      traits: shuffle(P.traits[style]).slice(0, 3), hobbies: job.h,
      height: int(155, 180), boob: pick(P.boob), butt: pick(P.butt), sleep: [start, (start + len) % 24],
      bio: t(draw('bio' + style, P.bios[style])), likes, dislikes: some(P.dislikes[style], likes),
      color: draw('color', P.colors), greet: draw('greet' + style, P.greets[style]),
      posts: [...job.p, cityPost],
      want: wants[(i + wOff) % 3],
      hair: P.hair[mix(i, 2) % P.hair.length], eye: P.eye[mix(i, 3) % P.eye.length], skin: P.skin[mix(i, 4) % P.skin.length],
    };
    return Object.assign(o, nature(i, o));
  }).filter(c => c.age >= 18);

  // Doğa (js/data/nature.js): alanlar birbirine bağlı üretilir
  function nature(i, { style, age, job, want, likes, dislikes }) {
    const N = NATURE, wp = (h, t) => { let r = h % t.reduce((a, x) => a + x[1], 0); return (t.find(x => (r -= x[1]) < 0) || t[0])[0]; };
    const expW = {
      romantik: [['bakire', age <= 22 ? 4 : 2], ['az', 4], ['orta', 3], ['cok', 1]],
      notr: [['bakire', age <= 22 ? 2 : 1], ['az', 3], ['orta', 4], ['cok', 2], ['kevase', 1]],
      horny: [['orta', 1], ['cok', 4], ['kevase', 3]]
    }[style];
    const exp = wp(mix(i, 6), expW), E = N.exp[exp];
    const pain = E.pain[mix(i, 7) % E.pain.length];
    const cum = wp(mix(i, 8), {
      romantik: [['ic', 3], ['ust', 2], ['fark', 3], ['agiz', 1]],
      notr: [['ic', 2], ['ust', 3], ['fark', 3], ['agiz', 2]],
      horny: [['ic', 4], ['ust', 3], ['agiz', 3], ['fark', 1]]
    }[style]);
    const preg = wp(mix(i, 9), cum === 'ic' ? [['ister', 3], ['umursamaz', 3], ['korunuyor', 2]] : [['korunuyor', 5], ['umursamaz', 2], ['ister', 1]]);
    // Yalana eğilim: tecrübe + Horny + çok istekli hediye + biraz şans
    const lie = E.lie + (style === 'horny' ? 1.5 : 0) + (want === 'cok' ? 1 : 0) + (mix(i, 10) % 3 - 1) * .5;
    const honest = lie < 1.5 ? 'durust' : lie < 3 ? 'arada' : 'yalanci';
    const cheat = +(E.cheat * (style === 'horny' ? 1.5 : 1)).toFixed(2);
    const tiers = [[[100, 1400], 6], [[1500, 5800], 4], [[6000, 24000], 2], [[25000, 90000], 1]];
    let t = wp(mix(i, 11), tiers.map((x, k) => [k, x[1]]));
    if (N.fameJobs.includes(job) || style === 'horny') t = Math.min(3, t + 1);
    const [lo, hi] = tiers[t][0], followers = lo + mix(i, 12) % (hi - lo);
    const gifts0 = Math.floor(followers / 500) + mix(i, 13) % 6;
    // Sonradan eklenen olaylar (eski karakterler değişmesin diye ayrı çekilir): [10'da sever, 10'da sevmez]
    const L = [...likes], D = [...dislikes];
    Object.entries(P.newEvents[style]).forEach(([id, [lk, dk]], k) => { const r = mix(i, 30 + k) % 10; if (r < lk) L.push(id); else if (r >= 10 - dk) D.push(id); });
    return { exp, pain, cum, preg, honest, cheat, followers, gifts0, ...natureLikes({ likes: L, dislikes: D, exp, cum, preg }) };
  }
};
// Doğa olaylara yansır (Deney'de doğa seçilince de kullanılır)
window.natureLikes = ({ likes, dislikes, exp, cum, preg }) => {
  const L = new Set(likes), D = new Set(dislikes);
  if (cum === 'ic') { L.add('creampie'); D.delete('creampie'); }
  if (cum === 'agiz') { L.add('oral'); D.delete('oral'); }
  if (exp === 'bakire') ['anal', 'analcp'].forEach(x => { L.delete(x); D.add(x); });
  if (exp === 'kevase') { D.clear(); L.add('anal'); }
  if (preg === 'korunuyor' && cum !== 'ic') { L.delete('creampie'); D.add('creampie'); }
  return { likes: [...L], dislikes: [...D] };
};

// Her hesabın kendi tohumu var (bq-acc, js/app.js)
window.SEED_KEY = (() => { try { const a = JSON.parse(localStorage.getItem('bq-acc')); return a && a.cur ? 'bq-seed:' + a.cur : 'bq-seed'; } catch (e) { return 'bq-seed'; } })();
window.newCharSeed = () => { const s = 1 + Math.floor(Math.random() * 2147483646); localStorage.setItem(SEED_KEY, s); return s; };
window.CHAR_SEED = +localStorage.getItem(SEED_KEY) || newCharSeed();
window.CHARACTERS = makeCharacters(CHAR_SEED);
