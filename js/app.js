/*
 * Bouquet - uygulama
 * Hash yönlendirme: #/home, #/messages, #/feed, #/me, #/p/<id> (profil), #/c/<id> (sohbet),
 *   #/panel (şifreli geliştirici paneli) ve arkasındaki #/lab, #/fotolab, #/kitap, #/cevaplar
 * Veri localStorage 'bq' anahtarında tutulur.
 */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const view = $('#view');
  const app = $('#app');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const byId = id => CHARACTERS.find(c => c.id === id);
  const lower = s => s.toLocaleLowerCase('tr').trim();
  const cap = s => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);
  const hash = s => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);

  // ---------- Hesaplar (bu cihazda) ----------
  // bq-acc: { list: [{ id, username, name, age, city, pin }], cur }. Her hesabın verisi 'bq:<id>', karakter tohumu 'bq-seed:<id>'.
  const ACC_KEY = 'bq-acc';
  const accDb = (() => { try { return Object.assign({ list: [], cur: null }, JSON.parse(localStorage.getItem(ACC_KEY))); } catch (e) { return { list: [], cur: null }; } })();
  const saveAcc = () => localStorage.setItem(ACC_KEY, JSON.stringify(accDb));
  const account = accDb.list.find(a => a.id === accDb.cur) || null;
  const KEY = account ? 'bq:' + account.id : null;

  // ---------- Durum ----------
  // Ücretler: mesaj tanesi, sesli / görüntülü arama dakikası. Yeni hesap COIN_START ile başlar.
  const COST = { msg: 40, voice: 800, video: 1000 };
  const COIN_START = 1000;
  // Yükleme paketleri (simülasyon): ₺ fiyat sadece görünüm, cüzdandan ödenir; gerçek ödeme yok
  const RECHARGE_PACKS = [
    { coins: 300, price: 14.65 }, { coins: 1000, price: 48.82 }, { coins: 3000, price: 146.46 },
    { coins: 7000, price: 341.74, bonus: 200 }, { coins: 14000, price: 683.48, bonus: 500 }, { coins: 35000, price: 1708.70, bonus: 1500 },
    { coins: 100000, price: 4881.99, bonus: 5000 }, { coins: 150000, price: 7322.99, bonus: 9000 }, { coins: 250000, price: 12204.98, bonus: 18000 }
  ];
  const walletDefaults = () => ({ purse: 0, purseSpent: 0, recharged: 0, tapsTotal: 0, taps: [], upgrades: {}, history: [] });
  const defaults = () => ({
    user: { name: 'Sen' }, coins: COIN_START, spentBy: {}, coinV: 3, wallet: walletDefaults(),
    chats: {}, aff: {}, stats: {}, unread: {}, mood: {}, mem: {}, asked: {}, pending: {}, offer: {},
    tempo: {}, day: {}, quiet: {}, wish: {}, sulk: {}, phSeen: {}, phCredit: {}, pingN: 0,
    ikna: {}, cheats: {}, preg: {}, devirg: {}, invite: {}, lastTp: {}, talk: {},
    pinned: [], likes: {}, gifts: {}, rel: {}, decay: {}, nextPing: 0, ageOk: false
  });
  // Karakterlere bağlı veriler (karakterler yeniden üretilince silinir)
  const PER_CHAR = ['chats', 'aff', 'stats', 'unread', 'mood', 'mem', 'asked', 'pending', 'offer', 'tempo', 'day', 'quiet', 'wish', 'sulk', 'phSeen', 'phCredit', 'likes', 'gifts', 'spentBy', 'rel', 'decay',
    'ikna', 'cheats', 'preg', 'devirg', 'invite', 'lastTp', 'talk'];
  let state;
  try { state = Object.assign(defaults(), (KEY && JSON.parse(localStorage.getItem(KEY))) || {}); }
  catch (e) { state = defaults(); }
  if (state.coinV !== 3) { state.coins = COIN_START; state.coinV = 3; } // eski sistemde coin sadece sayaçtı
  Object.keys(state.unread).forEach(id => { if (!byId(id)) delete state.unread[id]; });
  state.pinned = state.pinned.filter(byId);
  const save = () => { if (KEY) localStorage.setItem(KEY, JSON.stringify(state)); };

  // Her harcama bakiyeden düşer ve günlüğe yazılır. Bakiye yetmezse false döner, hiçbir şey düşmez.
  const labDefaults = () => ({ start: Date.now(), log: [] });
  state.lab = Object.assign(labDefaults(), state.lab || {});
  const msgCost = () => COST.msg;
  const W = () => state.wallet;
  const fmt = n => Number(n).toLocaleString('tr-TR');
  const tl = kurus => `${(kurus / 100).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₺`;
  // Fırsat maliyeti: coin miktarı kaç mesaj eder
  const asMsgs = n => Math.floor(n / COST.msg);
  const msgWord = n => `${fmt(asMsgs(n))} mesaj`;
  const showCoins = () => {
    document.querySelectorAll('#coinNum, .coin-num').forEach(el => { el.textContent = fmt(state.coins); });
    const inp = document.getElementById('msgInput');
    if (inp) inp.placeholder = `Mesaj yaz… (${COST.msg} coin · ${msgWord(state.coins)}lık bakiye)`;
  };
  // Coin geçmişi: + yükleme, − harcama (son 200). kind/id: harcama türü ve karakter (özet için)
  function coinLog(amount, reason, kind, id) {
    W().history.unshift({ t: Date.now(), amount, reason, ...(kind ? { kind } : {}), ...(id ? { id } : {}) });
    W().history.length = Math.min(W().history.length, 200);
  }
  const SPEND_LABEL = { msg: 'Mesaj', gift: 'Hediye', rel: 'Yakınlık', voice: 'Sesli arama', video: 'Görüntülü arama' };
  function spend(c, n, kind, item) {
    if (state.coins < n) return false;
    state.coins -= n;
    state.spentBy[c.id] = (state.spentBy[c.id] || 0) + n;
    state.lab.log.push({ t: Date.now(), id: c.id, n, kind, item });
    if (state.lab.log.length > 5000) state.lab.log.splice(0, state.lab.log.length - 5000);
    const g = kind === 'gift' ? giftOf(item) : kind === 'rel' && RELATIONS[item] ? { ...RELATIONS[item].gift, name: RELATIONS[item].tag } : null;
    coinLog(-n, `${c.name} · ${SPEND_LABEL[kind] || kind}${g ? ` ${g.emoji} ${g.name}` : ''}`, kind, c.id);
    showCoins();
    return true;
  }
  function noCoins(n) {
    toast(`🪙 Yetersiz coin (${fmt(n)} gerekli, ${fmt(state.coins)} var)`);
    location.hash = '#/recharge';
  }

  /* ---------- Cüzdan (simülasyon) ----------
   * Cüzdan menüsünde dokundukça para eklenir; coin paketleri bu bakiyeden alınır. Tutarlar kuruş.
   *   Açılış katkısı: ilk TAP_BONUS dokunuş TAP_FIRST kuruş, sonra TAP_BASE kuruş.
   *   Sınırlar: TAP_LIMITS = [dakika, en fazla dokunuş]; biri dolunca o pencere boşalana kadar dokunulamaz.
   *   Aşırı dokunma: son 10 sn'de TAP_CALM'dan fazla dokunuş olursa miktar adım adım düşer, TAP_HARD'da TAP_MIN olur.
   *   Gelişimler (cüzdandan alınır): "rate" dokunuş başı miktarı, "limit" sınırları step kadar artırır. Fiyat: cost × grow^seviye. */
  const TAP_FIRST = 100, TAP_BASE = 40, TAP_MIN = 20, TAP_BONUS = 100, TAP_CALM = 8, TAP_HARD = 25;
  const TAP_LIMITS = [[5, 90], [10, 150], [30, 300]];
  const TAP_UPGRADES = {
    rate: { name: 'Dokunuş değeri', icon: '💰', step: 0.25, max: 10, cost: 1500, grow: 1.75 },
    limit: { name: 'Limitler', icon: '📈', step: 0.2, max: 10, cost: 2500, grow: 1.8 }
  };
  const upLevel = id => W().upgrades[id] || 0;
  const upMult = id => 1 + TAP_UPGRADES[id].step * upLevel(id);
  function upgradeInfo(id) {
    const u = TAP_UPGRADES[id], lv = upLevel(id);
    return { id, name: u.name, icon: u.icon, lv, max: u.max, cost: lv < u.max ? Math.round(u.cost * u.grow ** lv) : null,
      now: 1 + u.step * lv, next: lv < u.max ? 1 + u.step * (lv + 1) : null };
  }
  function buyUpgrade(id) {
    const i = upgradeInfo(id), w = W();
    if (i.cost == null) return { ok: false, reason: 'max' };
    if (w.purse < i.cost) return { ok: false, reason: 'para' };
    w.purse -= i.cost;
    w.purseSpent += i.cost;
    w.upgrades = { ...w.upgrades, [id]: i.lv + 1 };
    save();
    return { ok: true, info: upgradeInfo(id) };
  }
  function tapLog() {
    const since = Date.now() - 30 * 60000;
    W().taps = W().taps.filter(t => t > since);
    return W().taps;
  }
  function tapInfo() {
    const w = W(), now = Date.now(), taps = tapLog();
    const bonusLeft = Math.max(0, TAP_BONUS - w.tapsTotal);
    const rm = upMult('rate'), lm = upMult('limit');
    const after = Math.round(TAP_BASE * rm), base = bonusLeft ? Math.max(TAP_FIRST, after) : after;
    const recent = taps.filter(t => now - t < 10000).length;
    const factor = recent <= TAP_CALM ? 1 : Math.max(0, 1 - (recent - TAP_CALM) / (TAP_HARD - TAP_CALM));
    const rate = Math.max(Math.round(TAP_MIN * rm), Math.round(base * factor));
    const limits = TAP_LIMITS.map(([min, max0]) => {
      const max = Math.round(max0 * lm), win = taps.filter(t => now - t < min * 60000);
      return { min, max, used: win.length, resetIn: win.length >= max ? win[win.length - max] + min * 60000 - now : 0 };
    });
    const wait = Math.max(0, ...limits.map(l => l.resetIn));
    return { rate, base, slowed: rate < base, bonusLeft, bonusTotal: TAP_BONUS, first: TAP_FIRST, after, limits, wait };
  }
  function tapPurse() {
    const info = tapInfo();
    if (info.wait) return { ok: false, amount: 0 };
    W().purse += info.rate;
    W().tapsTotal++;
    W().taps.push(Date.now());
    save();
    return { ok: true, amount: info.rate };
  }
  const packCost = p => Math.round(p.price * 100);
  function buyPack(p) {
    const cost = packCost(p), total = p.coins + (p.bonus || 0);
    if (W().purse < cost) return false;
    W().purse -= cost;
    W().purseSpent += cost;
    W().recharged += p.coins;
    state.coins += total;
    coinLog(total, 'Yükleme');
    save();
    showCoins();
    return true;
  }

  // Ekrana yağan emoji
  function burst(emoji, count = 14) {
    const layer = document.createElement('div');
    layer.className = 'burst';
    for (let i = 0; i < count; i++) {
      const s = document.createElement('span');
      s.textContent = emoji;
      s.style.left = Math.random() * 100 + '%';
      s.style.animationDelay = Math.random() * .6 + 's';
      s.style.fontSize = 18 + Math.random() * 22 + 'px';
      layer.appendChild(s);
    }
    document.body.appendChild(layer);
    setTimeout(() => layer.remove(), 2600);
  }

  const aff = c => state.aff[c.id] || 0;
  const addAff = (c, n) => { state.aff[c.id] = clamp(aff(c) + n, 0, 100); };
  const chat = c => (state.chats[c.id] = state.chats[c.id] || []);
  const mem = c => (state.mem[c.id] = state.mem[c.id] || {});

  /* ---------- Bakım: yazmayınca yakınlık erir ----------
   * Son mesajından / hediyenden DECAY.grace gün sonra her gün perDay kadar düşer, ama erimenin başladığı
   * değerin keep oranının altına inmez. Yakınlık bağı (RELATIONS) erimeyi yavaşlatır: relPerDay, relKeep.
   * state.decay[id] = { from: son temas, base: başlangıç yakınlığı, n: düşülen, seen: sohbette gösterilen } */
  const DECAY = { grace: 2, perDay: 2, keep: .5, relPerDay: 1, relKeep: .75 };
  const DAY = 864e5;
  const lastTouch = c => { const m = (state.chats[c.id] || []).findLast(x => x.from === 'me' && x.t); return m ? m.t : 0; };
  function decayAff(c) {
    const last = lastTouch(c);
    if (!last) return false;
    let d = state.decay[c.id];
    if (!d || d.from !== last) d = state.decay[c.id] = { from: last, base: aff(c), n: 0, seen: 0 };
    const bond = !!state.rel[c.id], days = (Date.now() - last) / DAY - DECAY.grace;
    if (days <= 0) return false;
    const max = d.base - Math.ceil(d.base * (bond ? DECAY.relKeep : DECAY.keep));
    const due = Math.min(max, Math.floor(days * (bond ? DECAY.relPerDay : DECAY.perDay)));
    if (due <= d.n) return false;
    addAff(c, -(due - d.n));
    d.n = due;
    return true;
  }
  const idleDays = c => Math.floor((Date.now() - lastTouch(c)) / DAY);

  // ---------- Fotoğraflar (js/data/photos.js) ----------
  // characters/ içindeki her resim bir profil fotoğrafı: adı karakter id'si olan (elif.jpg) ona,
  // kalanlar sırayla fotoğrafı olmayan karakterlere verilir.
  const PH = {};
  (function () {
    const files = [...(window.PHOTOS || [])];
    const base = f => f.replace(/\.[^.]+$/, '').toLocaleLowerCase('tr');
    CHARACTERS.forEach(c => {
      const i = files.findIndex(f => base(f) === c.id);
      if (i >= 0) PH[c.id] = files.splice(i, 1)[0];
    });
    CHARACTERS.filter(c => !PH[c.id]).forEach(c => { if (files.length) PH[c.id] = files.shift(); });
  })();
  const profilePhoto = c => (PH[c.id] ? 'characters/' + encodeURIComponent(PH[c.id]) : c.photo || null);
  const album = c => { const p = profilePhoto(c); return p ? [p] : []; };
  const coverPhoto = profilePhoto;

  // ---------- Günlük program ----------
  function awake(c) {
    if (c.forceSleep !== undefined) return !c.forceSleep;
    const h = new Date().getHours(), [s, e] = c.sleep || [3, 8];
    return !(s < e ? h >= s && h < e : h >= s || h < e);
  }

  // ---------- Ruh hali (valence -1..1, enerji 0..100; zamanla düzelir) ----------
  function mood(c) {
    const m = (state.mood[c.id] = state.mood[c.id] || { v: .1, e: 85, t: Date.now() });
    const min = (Date.now() - m.t) / 60000;
    if (min > 0) {
      m.v += Math.sign(.1 - m.v) * Math.min(Math.abs(.1 - m.v), min * .01);
      m.e = Math.min(100, m.e + min);
      m.t = Date.now();
    }
    return m;
  }
  function moodShift(c, dv, de = 0) { const m = mood(c); m.v = clamp(m.v + dv, -1, 1); m.e = clamp(m.e + de, 0, 100); }
  function moodState(c) {
    const m = mood(c);
    if (!awake(c)) return { em: '😴', label: 'Uyuyor', key: 'sleep' };
    if (state.sulk[c.id]) return { em: '😤', label: 'Küs', key: 'neg' };
    if (m.v < -.35) return { em: '😠', label: 'Gergin', key: 'neg' };
    if (m.e < 25) return { em: '🥱', label: 'Yorgun', key: 'low' };
    if (m.v > .45) return { em: '😍', label: 'Çok mutlu', key: 'pos' };
    if (m.v > .2) return { em: '😊', label: 'Mutlu', key: 'pos' };
    return { em: '🙂', label: 'Normal', key: 'ok' };
  }

  // ---------- Metin ----------
  function cityLoc(w) {
    const v = (w.match(/[aeıioöuü]/gi) || ['e']).pop().toLocaleLowerCase('tr');
    return w + "'" + (/[fstkçşhp]$/i.test(w) ? 't' : 'd') + ('aıou'.includes(v) ? 'a' : 'e');
  }
  // Soru eki: "Öpüşmek mi", "Doggy mi", "Anal mı", "69 mu"
  const qMi = w => { const v = (lower(w).match(/[aeıioöuü]/g) || ['u']).pop(); return 'm' + ({ a: 'ı', ı: 'ı', e: 'i', i: 'i', o: 'u', u: 'u', ö: 'ü', ü: 'ü' }[v]); };
  function fill(str, c, extra = {}) {
    const map = {
      mi: extra.act ? qMi(extra.act) : 'mı',
      name: c.real || c.name, nick: c.name, age: c.age, city: c.city, cityda: cityLoc(c.city), job: c.job,
      traits: c.traits.join(', '), hobbies: c.hobbies, height: c.height, boob: c.boob, butt: c.butt,
      user: mem(c).name || state.user.name, ...extra
    };
    return str.replace(/\{(\w+)\}/g, (m, k) => (k in map ? map[k] : m));
  }
  const lines = (src, c) => (Array.isArray(src) ? src : src[c.style] || Object.values(src)[0]);
  // Sevgi sözcüğü (PETS): sonuna ("…gidelim aşkım?") ya da başına ("Canım, …") eklenir
  function pet(c, raw, text) {
    if (Math.random() >= (PET_CHANCE[c.style] || 0) || /\{(name|w)\}|[“”"]/.test(raw) || PET_RE.test(lower(text)) || moodState(c).key === 'neg') return text;
    const p = pick(PETS[c.style] || PETS.notr);
    const [, body, tail] = text.match(/^([\s\S]*?)((?:[\s.,!?…]|\p{Extended_Pictographic}|‍|️)*)$/u);
    if (!body) return text;
    if (raw[0] !== '{' && Math.random() < .35) return cap(p) + ', ' + body.charAt(0).toLocaleLowerCase('tr') + body.slice(1) + tail;
    return body + ' ' + p + tail;
  }
  const her = (c, src, x) => { const raw = pick(lines(src, c)); return { from: 'her', text: pet(c, raw, fill(raw, c, x)) }; };

  // ---------- Hafıza ----------
  const CITIES = ['istanbul', 'ankara', 'izmir', 'bursa', 'antalya', 'adana', 'konya', 'gaziantep', 'şanlıurfa', 'kocaeli', 'mersin', 'diyarbakır', 'kayseri', 'eskişehir', 'samsun', 'denizli', 'sakarya', 'trabzon', 'malatya', 'erzurum', 'van', 'muğla', 'tekirdağ', 'manisa', 'aydın', 'balıkesir', 'hatay', 'rize', 'edirne', 'bodrum'];

  // Kullanıcının söylediklerinden bilgi çıkarır; [anahtar, değer] döner
  function learn(c, t) {
    const m = mem(c);
    // Sorulan soruya kısa cevap sayılması için mesaj başka bir kalıba uymamalı
    const other = EVENTS.some(e => e.re.test(t)) || QUESTIONS.some(q => q.re.test(t)) || TEMPO.kinds.some(k => k.re.test(t)) || HITAP.re.test(t) ||
      OFFER.yesRe.test(t) || OFFER.noRe.test(t) || t.includes('?') || /(hatırlıyor musun|hakkımda ne biliyorsun|beni tanıyor musun|foto|resim|selfie)/.test(t);
    const asked = other ? null : state.asked[c.id];
    const words = t.replace(/[.!?,]/g, '').split(/\s+/).filter(Boolean);
    let r;
    if ((r = t.match(/(\d{1,2}) yaşında|yaşım (\d{1,2})/)) || (asked === 'age' && (r = t.match(/^\D*(\d{1,2})\D*$/)))) {
      m.age = +(r[1] || r[2]);
      if (m.age < 18) m.minor = true;
      return ['age', m.age];
    }
    const city = CITIES.find(x => t.includes(x));
    if (city && (asked === 'city' || /(l[ıiuü]y[ıiuü]m|yaşıyorum|oturuyorum|[dt][ae]y[ıi]m)/.test(t))) {
      m.city = cap(city);
      return ['city', m.city];
    }
    if ((r = t.match(/(adım|ismim) ([a-zçğıöşü]+)/)) || (asked === 'name' && words.length === 1 && (r = [0, 0, words[0]]))) {
      m.name = cap(r[2]);
      return ['name', m.name];
    }
    if ((r = t.match(/([a-zçğıöşü]+) olarak çalışıyorum|mesleğim ([a-zçğıöşü]+)/)) || (asked === 'job' && words.length <= 3 && (r = [0, words.join(' ')]))) {
      m.job = r[1] || r[2];
      return ['job', m.job];
    }
    if ((r = t.match(/([a-zçğıöşü]+) (severim|seviyorum)/)) && !['seni', 'sizi', 'onu', 'bunu', 'çok'].includes(r[1])) {
      m.likes = [...new Set([...(m.likes || []), r[1]])].slice(-5);
      return ['like', r[1]];
    }
    return null;
  }

  function recall(c) {
    const m = mem(c), p = [];
    if (m.name) p.push(`adın ${m.name}`);
    if (m.age) p.push(`${m.age} yaşındasın`);
    if (m.city) p.push(`${cityLoc(m.city)} yaşıyorsun`);
    if (m.job) p.push(`${m.job} olarak çalışıyorsun`);
    if (m.likes && m.likes.length) p.push(`${m.likes.join(', ')} seviyorsun`);
    return p.length ? 'Tabii hatırlıyorum: ' + p.join(', ') + ' 😊' : pick(RECALL_EMPTY);
  }

  // ---------- Cevap motoru ----------
  let lastSrc = ''; // Deney ekranı için: cevabın hangi kuraldan geldiği

  // Teklif edilebilecek olaylar: sevmediği değil; sevdikleri öne çıkar
  function makeOffer(c, src) {
    let list = EVENTS.filter(ev => !ev.soft && !c.dislikes.includes(ev.id));
    if (!list.length) return null;
    const fav = list.filter(ev => c.likes.includes(ev.id));
    if (fav.length && Math.random() < .6) list = fav;
    const ev = pick(list);
    state.offer[c.id] = ev.id;
    return her(c, src, { act: ev.label });
  }
  const withOffer = (c, out, src, chance) => {
    if (out.some(x => x.text && x.text.includes('?'))) return out;
    if (Math.random() < chance) { const o = makeOffer(c, src); if (o) { out.push(o); lastSrc += ' · teklif: ' + state.offer[c.id]; } }
    return out;
  };

  // ---------- Hediye isteği ve küsme (WANT, GIFT_WISH: js/data/lines.js) ----------
  const want = c => WANT[c.want] ? c.want : 'istekli';
  const giftOf = id => GIFTS.find(g => g.id === id);
  // İstekli: çoğunlukla orta (GIFT_MID – GIFT_BIG), bazen yüksek; Çok istekli: yüksek (GIFT_BIG – GIFT_WISH_MAX).
  // photo: fotoğraf isteğinin metni (hediye gelince o fotoğrafı atar)
  function makeWish(c, photo) {
    const W = WANT[want(c)];
    const high = want(c) === 'cok' || (!photo && Math.random() < (W.high || 0));
    const list = GIFTS.filter(g => (high ? g.cost >= GIFT_BIG && g.cost <= GIFT_WISH_MAX : g.cost >= GIFT_MID && g.cost < GIFT_BIG));
    const g = pick(list.length ? list : GIFTS);
    state.wish[c.id] = { g: g.id, n: W.turns || 3, fresh: true, ...(photo ? { photo } : {}) };
    return her(c, photo ? GIFT_WISH.photoAsk : want(c) === 'cok' ? GIFT_WISH.askBig : GIFT_WISH.ask, { gift: `${g.emoji} ${g.name}` });
  }
  // Fotoğraf hakkı veren en düşük hediye (İstekli orta, Çok istekli yüksek)
  const photoMin = c => (want(c) === 'cok' ? GIFT_BIG : GIFT_MID);
  function startSulk(c, g) {
    delete state.wish[c.id];
    state.sulk[c.id] = g;
    moodShift(c, -.5);
    addAff(c, -3);
  }
  // Hediyeye tepki ve yakınlık; durumu (istek, küslük, fotoğraf hakkı) günceller. { msg, extra, n, why }
  // send: karakter uyanık (fotoğraf şartı karşılandıysa fotoğrafı hemen atar; uyuyorsa hak olarak saklar)
  function giftReact(c, g, send = true) {
    const wt = want(c), w = state.wish[c.id], x = { gift: g.name };
    let mult = WANT[wt].mult, src = GIFT_REACT, why = 'hediye', dv = .25, extra = [];
    if (state.sulk[c.id]) {
      if (g.cost >= GIFT_BIG) { delete state.sulk[c.id]; src = GIFT_WISH.makeup; why = 'küslük bitti'; dv = .8; }
      else { src = GIFT_WISH.stillSulk; mult = .3; why = 'küs: ucuz hediye'; dv = 0; }
    } else if (w && (w.g === g.id || ((wt === 'cok' || w.photo) && g.cost >= giftOf(w.g).cost))) {
      delete state.wish[c.id]; src = GIFT_WISH.got; mult *= 1.5; why = 'istediği hediye'; dv = .4;
      if (w.photo && send) { extra = sendPhoto(c, w.photo, GIFT_WISH.photoGot); why += ' · fotoğrafı attı'; }
      else if (w.photo) state.phCredit[c.id] = (state.phCredit[c.id] || 0) + 1;
    } else if (wt === 'yok') { src = GIFT_REACT_WANT.yok; why = 'ihtiyaç duymuyor'; }
    else if (wt === 'cok') {
      if (g.cost >= GIFT_BIG) { src = GIFT_REACT_WANT.big; why = 'yüksek hediye'; dv = .4; }
      else { src = GIFT_REACT_WANT.cheap; mult = .5; why = 'ucuz hediye'; dv = 0; }
    }
    // Şartsız gelen yeterli hediye bir sonraki fotoğraf için hak verir (en çok 3)
    if (!extra.length && !(w && w.photo) && wt !== 'yok' && !state.sulk[c.id] && g.cost >= photoMin(c) && why !== 'küslük bitti') {
      state.phCredit[c.id] = Math.min(3, (state.phCredit[c.id] || 0) + 1);
      why += ' · fotoğraf hakkı ' + state.phCredit[c.id];
    }
    const n = Math.round(g.aff * (GIFT_MULT[c.style] || 1) * mult);
    addAff(c, n);
    moodShift(c, dv, 5);
    return { msg: her(c, src, x), extra, n, why };
  }
  // Fotoğraf isteği: İstekli / Çok istekli belli seviyeden sonra hediye şartı koyar (hak varsa kullanır)
  function photoRequest(c, t) {
    const W = WANT[want(c)];
    if (!W.photoLv || phLevel(c).lv < W.photoLv) return sendPhoto(c, t);
    if (state.phCredit[c.id] > 0) {
      state.phCredit[c.id]--;
      const out = sendPhoto(c, t);
      lastSrc += ' · hediye hakkı kullanıldı';
      return out;
    }
    const w = state.wish[c.id];
    if (w && w.photo) {
      const g = giftOf(w.g);
      w.photo = t;
      lastSrc = 'fotoğraf: hâlâ hediye bekliyor (' + g.id + ')';
      return [her(c, GIFT_WISH.photoAsk, { gift: `${g.emoji} ${g.name}` })];
    }
    const m = makeWish(c, t);
    lastSrc = `fotoğraf: hediye şartı (${W.label}) → ${state.wish[c.id].g}`;
    return [m];
  }
  // Fotoğraftan sonra "Nasılım?" sorusuna cevap
  function photoFeedback(c, t) {
    const R = PT.react, good = PT.goodRe.test(t), bad = !good && PT.badRe.test(t);
    if (!good && !bad && (t.includes('?') || t.split(/\s+/).length > 4)) return null;
    const k = good ? 'good' : bad ? 'bad' : 'meh';
    if (good) { addAff(c, 3); moodShift(c, .15); }
    if (bad) { addAff(c, -3); moodShift(c, -.3); }
    lastSrc = 'fotoğraf yorumu: ' + ({ good: 'beğendi', bad: 'beğenmedi', meh: 'geçiştirdi' })[k];
    const out = [her(c, R[k])];
    return good ? withOffer(c, out, OFFER.ask, c.style === 'horny' ? .5 : c.style === 'romantik' ? .2 : 0) : out;
  }
  // Bekleyen hediye isteği: "evet/hayır" cevabı ya da süre dolunca (Çok istekli küser)
  function wishTurn(c, t) {
    const w = state.wish[c.id];
    if (!w) return null;
    const g = giftOf(w.g), x = { gift: `${g.emoji} ${g.name}` };
    if (w.fresh) {
      w.fresh = false;
      if (OFFER.yesRe.test(t)) { lastSrc = 'hediye isteği: evet'; return { stop: true, out: [her(c, GIFT_WISH.yes), { from: 'sys', text: `🎁 ${c.name} ${g.emoji} ${g.name} bekliyor: Hediye butonundan gönder.` }] }; }
      if (OFFER.noRe.test(t)) {
        if (want(c) === 'cok') { startSulk(c, w.g); lastSrc = 'hediye isteği: hayır → küstü'; return { stop: true, out: [her(c, GIFT_WISH.sulk, x)] }; }
        delete state.wish[c.id]; lastSrc = 'hediye isteği: hayır'; return { stop: true, out: [her(c, GIFT_WISH.no)] };
      }
    }
    if (--w.n > 0) return null;
    if (want(c) === 'cok') { startSulk(c, w.g); lastSrc = 'hediye gelmedi → küstü'; return { stop: true, out: [her(c, GIFT_WISH.sulk, x)] }; }
    delete state.wish[c.id];
    return { stop: false, out: [her(c, GIFT_WISH.forgot)] };
  }
  // Yedek mesaja düşünce: hediye isteği (istekliliğe göre) ya da olay teklifi
  // wishOnly: konu zinciri sürerken olay teklifi zincirin son adımına kalır
  function fallbackOffer(c, out, wishOnly) {
    if (state.wish[c.id] || Math.random() >= (FALLBACK_OFFER[c.style] || 0)) return;
    if (Math.random() < WANT[want(c)].ask) { out.push(makeWish(c)); lastSrc += ' · hediye isteği: ' + state.wish[c.id].g; return; }
    if (wishOnly) return;
    const o = makeOffer(c, OFFER.ask);
    if (o) { out.push(o); lastSrc += ' · teklif: ' + state.offer[c.id]; }
  }
  // Yedek mesaj: SMALLTALK konu zincirinin sıradaki adımı; { t, ev } adımı olay teklif eder
  function smallTalk(c) {
    const T = SMALLTALK[c.style] || SMALLTALK.notr;
    let s = state.talk[c.id];
    if (!s || !T[s.k] || s.i >= T[s.k].length) {
      const ks = T.map((_, i) => i).filter(i => !s || i !== s.k);
      s = state.talk[c.id] = { k: pick(ks.length ? ks : [0]), i: 0 };
    }
    const step = T[s.k][s.i++];
    lastSrc = `sohbet zinciri ${s.k + 1}/${s.i}`;
    if (typeof step === 'string') return { out: [her(c, [step])], ev: false };
    const ev = EVENTS.find(e => e.id === step.ev);
    if (ev && !c.dislikes.includes(ev.id)) { state.offer[c.id] = ev.id; lastSrc += ' · teklif: ' + ev.id; return { out: [her(c, [step.t])], ev: true }; }
    const o = makeOffer(c, OFFER.ask);
    if (o) lastSrc += ' · teklif: ' + state.offer[c.id];
    return { out: o ? [o] : [her(c, [T[s.k][0]].filter(x => typeof x === 'string'))], ev: !!o };
  }

  // Karakterin giriş mesajında sorduğu (kaç cm, seks sever misin…) sorulara verdiğin cevap
  function answerAsk(c, t, key) {
    const R = ASK_REPLY[key], yes = ASK_REPLY.yesRe.test(t), no = ASK_REPLY.noRe.test(t);
    const fav = () => { const l = EVENTS.filter(e => c.likes.includes(e.id)); return (l.length ? pick(l) : pick(EVENTS)).label; };
    let r;
    if (key === 'cm') {
      if ((r = t.match(/(\d{1,2})/))) {
        mem(c).cm = +r[1];
        lastSrc = 'giriş sorusu: cm = ' + r[1];
        return withOffer(c, [her(c, +r[1] >= 18 ? R.big : R.small)], OFFER.ask, c.style === 'horny' ? .6 : .2);
      }
      if (no || t.split(/\s+/).length <= 3) { lastSrc = 'giriş sorusu: cm (söylemedi)'; return [her(c, R.none)]; }
      return null;
    }
    if (key === 'poz' || key === 'fantezi') {
      const ev = EVENTS.find(e => e.re.test(t));
      if (ev) {
        state.offer[c.id] = ev.id;
        lastSrc = `giriş sorusu: ${key} → teklif ${ev.id}`;
        return [her(c, R.ev, { act: ev.label }), her(c, OFFER.ask, { act: ev.label })];
      }
      lastSrc = 'giriş sorusu: ' + key;
      return [her(c, R.none, { act: fav() })];
    }
    // Kurallı / serbest cevaplı sorular (burç, film, ne giyiyorsun…); mesajda olay varsa olaya bırakır
    if (R.rules || R.any) {
      if (EVENTS.some(e => e.re.test(t))) return null;
      const rule = (R.rules || []).find(x => x.re.test(t)), mm = rule && t.match(rule.re);
      const x = mm ? cap(mm[1] || mm[0]) : R.xs ? pick(R.xs) : '';
      if (R.aff) addAff(c, R.aff);
      lastSrc = `giriş sorusu: ${key}${mm ? ' (' + mm[0] + ')' : ''}`;
      return withOffer(c, [her(c, rule ? rule.a : R.any, { x })], OFFER.ask, (R.offer || {})[c.style] || 0);
    }
    if (!yes && !no) return null;
    lastSrc = `giriş sorusu: ${key} → ${yes ? 'evet' : 'hayır'}`;
    const out = [her(c, yes ? R.yes : R.no)];
    return yes && key !== 'kahve' ? withOffer(c, out, OFFER.ask, c.style === 'horny' ? .8 : .4) : out;
  }

  const isQ = s => /\?[^\s?]*\s*[^\s?]*$/u.test(s);
  function respond(c, text) {
    const t = lower(text), m = mem(c);
    const askedKey = state.asked[c.id], offerId = state.offer[c.id], tp = state.tempo[c.id];
    const lastHer = chat(c).filter(x => x.from === 'her').pop();
    const learned = learn(c, t);
    state.asked[c.id] = null;
    state.offer[c.id] = null;
    // Tempo: { ev, n kalan mesaj, pain acı, cp içine boşaldı, round tur, pull "çıkar" istedi, offer kal/tekrar teklifi } (pull ve offer tek mesaj bekler)
    // heat: haz, came: o geldi, held: "dayan" dedi, want: istediği yer, ask: yer söyledi (tek mesaj)
    // Süreç: olay (soft değilse) sen bitirene ya da NARR.idleMin dakika yazmayana kadar sürer
    const prevMe = chat(c).filter(x => x.from === 'me').slice(-2)[0], tpEv = tp && evOf(tp);
    const live = !!(tpEv && !tpEv.soft && !(prevMe && Date.now() - prevMe.t > NARR.idleMin * 60e3));
    state.tempo[c.id] = tp && (tp.n > 1 || live) ? { ...tp, n: Math.max(tp.n - 1, 1), pull: false, offer: null, ask: false } : null;
    // Süresi dolan sahne birkaç mesaj hatırlanır: aynı olayı anlatırsan kaldığı yerden sürer
    if (tp && tp.n <= 1 && !live) state.lastTp[c.id] = { tp: { ...tp, pull: false, offer: null, ask: false }, n: NARR.resumeTurns + 1 };
    const lt = state.lastTp[c.id];
    if (lt && --lt.n <= 0) delete state.lastTp[c.id];
    if (m.minor) { lastSrc = '18 yaş altı engeli'; return [{ from: 'her', text: MINOR }]; }
    // Küsken sadece hediyesini sorar
    if (state.sulk[c.id]) { const g = giftOf(state.sulk[c.id]) || GIFTS[0]; lastSrc = 'küs: hediye bekliyor (' + g.id + ')'; return [her(c, GIFT_WISH.sulking, { gift: `${g.emoji} ${g.name}` })]; }
    // Cevapsız kalıp yazmayı bıraktıysa önce sitem eder
    const back = state.quiet[c.id] ? [her(c, IGNORED.back)] : [];
    delete state.quiet[c.id];
    // Bekleyen hediye isteği: evet / hayır / küsme cevabı tek başına gider; unutulduysa sitemi cevabın önüne eklenir
    const wishR = wishTurn(c, t);
    if (wishR && wishR.stop) return [...back, ...wishR.out];
    if (wishR) back.push(...wishR.out);
    // Sahne yokken haber: hamile kaldım ya da (uzun aradan sonra) aldatma itirafı
    const mine = chat(c).filter(x => x.from === 'me'), gap = mine.length > 1 && Date.now() - mine[mine.length - 2].t > 45 * 60e3;
    let newsSrc = '';
    const news = tp ? null : (lastSrc = '', natureNews(c, gap));
    if (news) newsSrc = (lastSrc || 'hamile kaldı haberi') + ' · ';

    let out = null, fallback = false, tk, kq;
    const ev = EVENTS.find(e => e.re.test(t));
    const offered = offerId && EVENTS.find(e => e.id === offerId);
    const phReq = (PH_WORD.test(t) || (PH_ASK.test(t) && phKinds(t).length > 0)) && !QUESTIONS.find(q => q.id === 'ov_foto').re.test(t);
    // Davet: açık istek ya da teklife "evet" sonrası birkaç mesaj geçerli; anlatınca olay başlar
    const inv = state.invite[c.id];
    if (inv && --inv.n <= 0) delete state.invite[c.id];
    const stop = live && NARR.stopRe.test(t) && !NARR.doneRe.test(t);
    const tpo = tp && !stop && tempoTurn(c, tp, t);
    if (stop) { state.tempo[c.id] = null; out = [her(c, NARR.stopped)]; lastSrc = 'süreç: durdun · ' + tpEv.id; tk = true; }
    else if (tpo) { out = tpo; tk = true; }
    else if ((out = narrTurn(c, t, tp, inv))) tk = true;
    else if (offered && OFFER.yesRe.test(t)) { out = invite(c, offered, true); lastSrc = 'teklif: evet → ' + lastSrc; }
    else if (offered && OFFER.noRe.test(t)) { out = [her(c, OFFER.no)]; lastSrc = 'teklif: hayır'; }
    else if (!ev && (kq = QUESTIONS.find(q => q.kalip && q.re.test(t)))) {
      if (kq.aff) { addAff(c, kq.aff); moodShift(c, kq.aff / 25); }
      out = [her(c, kq.a)];
      lastSrc = 'kalıp: ' + kq.name;
      // Bekleyen sorusu cevaplanmadı: sonraki mesaj hâlâ ona cevap sayılır
      if (askedKey) { state.asked[c.id] = askedKey; lastSrc += ' · soru bekliyor: ' + askedKey; }
    }
    else if (askedKey === 'gor' && OFFER.yesRe.test(t)) { out = photoRequest(c, lower(lastHer ? lastHer.text : '')); lastSrc = 'göstereyim mi: evet · ' + lastSrc; }
    else if (askedKey === 'gor' && OFFER.noRe.test(t)) { out = [her(c, OFFER.no)]; lastSrc = 'göstereyim mi: hayır'; }
    else if ((out = natureTurn(c, t))) { /* lastSrc natureTurn içinde */ }
    else if (phReq) out = photoRequest(c, t);
    else if (askedKey === 'foto' && !ev && !learned && (out = photoFeedback(c, t))) { /* lastSrc photoFeedback içinde */ }
    else if (tp && !ev && (tk = TEMPO.kinds.find(k => k.re.test(t)))) out = runTempo(c, tp, tk);
    else if (ASK_REPLY[askedKey] && (out = answerAsk(c, t, askedKey))) { /* lastSrc answerAsk içinde */ }
    else if (ev) out = invite(c, ev);
    else if (HITAP.re.test(t)) {
      lastSrc = 'hitap';
      out = withOffer(c, [her(c, HITAP.a, { w: cap(text.trim().replace(/[\s!.?]+$/, '')) })], OFFER.ask, HITAP.offer[c.style] || 0);
    }
    else if (/(hatırlıyor musun|hakkımda ne biliyorsun|beni tanıyor musun)/.test(t)) { out = [{ from: 'her', text: recall(c) }]; lastSrc = 'hafıza: hatırla'; }
    else if (learned && !t.includes('?')) { out = [her(c, ACK[learned[0]], { x: learned[1] })]; lastSrc = 'hafıza: öğrendi ' + learned[0]; }
    else {
      const q = QUESTIONS.find(q => q.re.test(t));
      if (q) {
        if (q.aff) { addAff(c, q.aff); moodShift(c, q.aff / 25); }
        const favs = q.fav && EVENTS.filter(e => c.likes.includes(e.id));
        const fv = q.fav && pick(favs.length ? favs : EVENTS.filter(e => !e.soft && !c.dislikes.includes(e.id)));
        out = [her(c, q.a, fv ? { act: fv.label } : undefined)];
        lastSrc = 'soru: ' + (q.name || q.re.source.slice(0, 40)) + (fv ? ' · ' + fv.id : '');
        // Horny her fırsatta ister; romantik sevgi sözlerinden sonra bazen
        const qe = q.offerEv && (q.offerEv.find(([re]) => re.test(t)) || [])[1];
        if (qe && !c.dislikes.includes(qe) && Math.random() < (q.offerChance[c.style] || 0)) {
          const ev = EVENTS.find(e => e.id === qe);
          state.offer[c.id] = qe;
          out.push(her(c, OFFER.ask, { act: ev.label }));
          lastSrc += ' · teklif: ' + qe;
        }
        else if (q.aff > 0) withOffer(c, out, OFFER.ask, c.style === 'horny' ? .45 : c.style === 'romantik' && q.cat === 'romantik' ? .3 : 0);
      }
    }
    // Sahne sürerken anlatıma uymayan mesaj: karakter kendisi devam ettirir
    const curTp = state.tempo[c.id];
    if (!out && live && curTp && evOf(curTp)) { out = narrMore(c, curTp, evOf(curTp), t, true); tk = true; }
    if (!out) {
      fallback = true;
      addAff(c, 1);
      const ms = moodState(c).key;
      if (ms === 'neg' || ms === 'low') {
        out = [her(c, ms === 'neg' ? MOOD_LINES.neg : MOOD_LINES.low)];
        lastSrc = ms === 'neg' ? 'ruh hali: gergin' : 'ruh hali: yorgun';
        if (ms === 'low' && c.style === 'horny' && !learned) fallbackOffer(c, out);
      } else if (learned) out = [];
      // Zincirdeki soruya cevap: zincir kaldığı yerden sürer
      else if (askedKey === 'talk') out = smallTalk(c).out;
      // Başka bir sorusuna cevap: konu değiştirmeden karşılık verir
      else if (lastHer && isQ(lastHer.text)) {
        const k = OFFER.yesRe.test(t) ? 'yes' : OFFER.noRe.test(t) ? 'no' : 'any';
        out = [her(c, QA_ACK[k])];
        lastSrc = 'sorusuna cevap: ' + k;
      }
      // Tanınmayan soru: konu dışı zincir adımı yerine geçiştirir
      else if (isQ(t) || /(^|\s)m[ıiuü]\S*$/.test(t)) { out = [her(c, Q_DODGE)]; lastSrc = 'tanınmayan soru'; }
      else {
        // Hediye isteği zincir adımının yerine geçer; ikisi birden gelmez
        const w = [];
        lastSrc = 'yedek';
        fallbackOffer(c, w, true);
        out = w.length ? w : smallTalk(c).out;
      }
    }
    if (learned && fallback) { out = [her(c, ACK[learned[0]], { x: learned[1] })]; lastSrc = 'hafıza: öğrendi ' + learned[0]; }
    if (learned) addAff(c, 2);
    moodShift(c, 0, -1);

    // Ara sıra karakter de soru sorar (bekleyen teklif / hediye isteği yoksa)
    // Ara soru yeni konu açar: cevap zaten bir yedek/konu ya da soru içeriyorsa eklenmez
    if (!fallback && !out.some(x => x.text && x.text.includes('?')) &&
      !ev && !tk && !live && !phReq && !state.asked[c.id] && !state.offer[c.id] && !(state.wish[c.id] || {}).fresh && Math.random() < .35) {
      const missing = ['name', 'city', 'age', 'job'].filter(k => !m[k]);
      if (missing.length) {
        const k = pick(missing);
        state.asked[c.id] = k;
        out.push({ from: 'her', text: pick(ASK[k]) });
      }
    }
    // Cevap takip edilmeyen bir soruyla bittiyse sonraki mesaj ona cevap sayılır:
    // gösterme → 'gor' (evet: fotoğraf), olay adı → teklif (evet: olay), sohbet zinciri → 'talk' (zincir sürer)
    const endQ = out.length && out[out.length - 1].text;
    if (endQ && isQ(endQ) && !state.asked[c.id] && !state.offer[c.id] && !state.tempo[c.id] && !(state.wish[c.id] || {}).fresh) {
      const q = lower(endQ), qe = EVENTS.find(e => e.re.test(q) && !c.dislikes.includes(e.id));
      if (/(görmek ister misin|göstereyim mi|göstermemi ister misin|foto(ğraf)? atayım mı)/.test(q)) state.asked[c.id] = 'gor';
      else if (qe) { state.offer[c.id] = qe.id; lastSrc += ' · sorusu teklif: ' + qe.id; }
      else if (/^sohbet zinciri/.test(lastSrc)) state.asked[c.id] = 'talk';
    }
    if (wishR) lastSrc = 'hediye unutuldu · ' + lastSrc;
    if (back.length > (wishR ? wishR.out.length : 0)) lastSrc = 'cevapsızdan dönüş · ' + lastSrc;
    lastSrc = newsSrc + lastSrc;
    return [...back, ...(news ? [news] : []), ...out];
  }

  // ---------- Doğa (NATURE: js/data/nature.js) ----------
  // Tecrübe, boşalma tercihi, hamilelik (sayaç yok: bir kez "hamile kaldım" der, rol devam eder), dürüstlük, aldatma, ün
  const NT = window.NATURE;
  const expOf = c => (c.exp === 'bakire' && state.devirg[c.id] ? 'az' : c.exp || 'orta');
  const ikna = c => (state.ikna[c.id] = state.ikna[c.id] || { n: 0, ok: false });
  const guarded = c => c.preg === 'korunuyor' && !ikna(c).ok;
  const liar = c => Math.random() < (NT.honest[c.honest] || NT.honest.durust).lie;
  const cheatsOf = c => (state.cheats[c.id] = state.cheats[c.id] || []);
  const pregChance = c => { const P = NT.preg[c.preg] || {}; return c.preg === 'korunuyor' ? (ikna(c).ok ? P.ikna : 0) : P.chance || 0; };
  // Ün: takipçi = başlangıç + senin harcadığın coin / 2 + beğeni × 3; puan = takipçi + aldığı hediye × 20
  const followers = c => (c.followers || 0) + Math.floor((state.spentBy[c.id] || 0) / 2) + Object.keys(state.likes).filter(k => k.startsWith(c.id + ':')).length * 3;
  const giftsGot = c => (c.gifts0 || 0) + (state.gifts[c.id] || 0);
  const fameScore = c => followers(c) + giftsGot(c) * 20;
  const fameOf = c => { const s = fameScore(c); return [...NT.fame].reverse().find(([min]) => s >= min) || NT.fame[0]; };
  const kNum = n => (n >= 1e6 ? (n / 1e6).toFixed(1).replace('.0', '') + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'B' : n >= 1e3 ? (n / 1e3).toFixed(1).replace('.0', '') + 'B' : String(n));

  // İçine boşalınca: tercihine göre sevinç / endişe / isteksiz kabul; vajinal ise hamile kalabilir (bir sonraki mesajında söyler)
  function cumIn(c, ev) {
    const vag = ev.id === 'creampie', L = NT.cumLines, out = [];
    if (vag && guarded(c)) out.push(her(c, L.worried));
    else if (c.cum === 'ic') out.push(her(c, L.happy));
    else if (c.cum !== 'fark') out.push(her(c, L.reluctant));
    lastSrc += ` · içine (${c.cum}${vag && guarded(c) ? ', korunuyor' : ''})`;
    if (!vag || state.preg[c.id]) return out;
    const p = pregChance(c);
    if (Math.random() < p) { state.preg[c.id] = 'news'; lastSrc += ` · hamile kaldı (%${Math.round(p * 100)}, sahne bitince söyler)`; }
    else if (c.preg === 'ister' && Math.random() < .5) out.push(her(c, NT.pregLines.hope));
    return out;
  }
  // Korunan karakteri ikna: yakınlık ve deneme sayısı ihtimali artırır
  function persuade(c) {
    const I = NT.ikna, k = ikna(c);
    if (c.preg === 'ister') { lastSrc = 'ikna: zaten istiyor'; return [her(c, I.already)]; }
    if (c.preg === 'umursamaz') { lastSrc = 'ikna: umursamaz'; return [her(c, I.careless)]; }
    if (k.ok) { lastSrc = 'ikna: zaten ikna oldu'; return [her(c, I.done)]; }
    k.n++;
    const p = Math.min(.95, NT.preg.korunuyor.ikna + aff(c) / 250 + k.n * .08 + (c.style === 'horny' ? .1 : 0));
    const ok = Math.random() < p;
    if (ok) { k.ok = true; addAff(c, 2); }
    lastSrc = `ikna: ${ok ? 'başarılı' : 'olmadı'} (${k.n}. deneme, %${Math.round(p * 100)})`;
    return [her(c, ok ? I.yes : I.no)];
  }
  // Sen yokken aldatma (ihtimal c.cheat). Dürüst ya da o an yalan söylemeyen kendiliğinden itiraf edebilir.
  function maybeCheat(c, force) {
    const ch = cheatsOf(c), last = ch[ch.length - 1];
    if (!force && (!c.cheat || (last && Date.now() - last.t < 6 * 3600e3) || Math.random() >= c.cheat)) return null;
    const e = { who: pick(NT.who), t: Date.now(), told: false };
    ch.push(e);
    if (ch.length > 20) ch.shift();
    lastSrc = (lastSrc ? lastSrc + ' · ' : '') + `aldattı (${e.who})`;
    if (c.honest === 'durust' || (!liar(c) && Math.random() < .5)) { e.told = true; lastSrc += ' · itiraf etti'; return her(c, NT.confess, { who: e.who }); }
    lastSrc += ' · sakladı';
    return null;
  }
  // Sahne yokken bekleyen haber: önce hamilelik, sonra (ihtimalle) aldatma itirafı
  function natureNews(c, gap) {
    if (state.preg[c.id] === 'news' && !state.tempo[c.id]) { state.preg[c.id] = 'yes'; return her(c, NT.pregLines.announce); }
    return gap ? maybeCheat(c) : null;
  }
  // Sorular: hamilelik / ikna / nereye boşalayım / aldattın mı / benden önce / ben yokken
  function natureTurn(c, t) {
    const Q = NT.q, ch = cheatsOf(c), last = ch[ch.length - 1];
    if (Q.pregRe.test(t)) {
      if (state.preg[c.id] === 'yes') { lastSrc = 'hamilelik sorusu: hamile'; return [her(c, NT.pregLines.yes)]; }
      const k = c.preg === 'korunuyor' && ikna(c).ok ? 'korunuyorIkna' : c.preg;
      lastSrc = 'hamilelik sorusu: ' + k;
      return [her(c, NT.pregLines.answer[k])];
    }
    if (NT.ikna.re.test(t)) return persuade(c);
    if (Q.cumRe.test(t)) { const k = c.cum === 'ic' && guarded(c) ? 'ruled' : c.cum; lastSrc = 'boşalma sorusu: ' + k; return [her(c, Q.cum[k])]; }
    if (Q.cheatRe.test(t)) {
      if (!last) { lastSrc = 'aldatma sorusu: aldatmadı'; return [her(c, Q.cheat.none)]; }
      if (!last.told && liar(c)) { lastSrc = `aldatma sorusu: yalan (${c.honest})`; return [her(c, Q.cheat.lie)]; }
      ch.forEach(x => { x.told = true; });
      addAff(c, -2);
      lastSrc = 'aldatma sorusu: itiraf';
      return [her(c, Q.cheat.confess, { who: last.who })];
    }
    if (Q.beforeRe.test(t)) {
      const e = expOf(c), o = NT.expOrder, i = o.indexOf(e);
      const k = i >= 2 && liar(c) ? o[Math.max(1, i - 1 - (Math.random() < .5 ? 1 : 0))] : e;
      lastSrc = `tecrübe sorusu: ${e}${k !== e ? ' → yalan: ' + k : ''}`;
      return [her(c, Q.before[k])];
    }
    if (Q.absentRe.test(t)) {
      const fresh = ch.filter(x => !x.told);
      if (!fresh.length) { lastSrc = 'ben yokken: normal'; return [her(c, Q.absent.normal, { hobbies: lower(c.hobbies) })]; }
      if (liar(c)) { lastSrc = `ben yokken: örttü (${c.honest})`; return [her(c, Q.absent.cover)]; }
      fresh.forEach(x => { x.told = true; });
      lastSrc = 'ben yokken: itiraf';
      return [her(c, Q.absent.confess, { who: fresh[fresh.length - 1].who })];
    }
    return null;
  }

  // ---------- Acı (PAIN) ----------
  // Acı 0–100: artışlar karakterin acı katsayısıyla (c.pain) çarpılır; azalmalar çarpılmaz.
  const painAdd = (c, cur, d) => clamp(Math.round((cur || 0) + (d > 0 ? d * (c.pain || 1) : d)), 0, 100);
  const painLevel = p => PAIN.levels.find(([max]) => (p || 0) < max)[1];
  const painLabel = c => (PAIN.coefs.find(([v]) => v === c.pain) || [1, 'Normal'])[1];
  // Acı seviyesine göre cümle (hafifken bazen)
  const painLine = (c, p) => { const lv = painLevel(p); return lv !== 'hafif' || Math.random() < .35 ? [her(c, PAIN.lines[lv])] : []; };
  const evOf = tp => EVENTS.find(e => e.id === tp.ev);
  const sceneMsg = (c, list, ev, label, emoji, x = {}) => ({ from: 'scene', text: fill(pick(list), c, { act: ev.label, ...x }), emoji, label: `${ev.label} · ${label}` });

  // Tempo sırasında özel durumlar: "çıkar" isteğine cevap, kal / tekrar teklifine cevap, içinde kal, içindeyken tekrar, çıkar
  function tempoTurn(c, tp, t) {
    const ev = evOf(tp);
    if (!ev) return null;
    if (tp.pull) {
      if (OFFER.yesRe.test(t) || CP.cikar.re.test(t)) return pullOut(c, tp, true);
      if (CP.pull.noRe.test(t) || OFFER.noRe.test(t)) return ignorePull(c, tp);
    }
    if (tp.offer) {
      const cpEv = EVENTS.find(e => e.id === tp.offer);
      if (cpEv && (OFFER.yesRe.test(t) || cpEv.re.test(t))) { const o = finishCum(c, tp, ev, 'ic'); lastSrc = 'içime boşal: evet → ' + lastSrc; return o; }
      if (OFFER.yesRe.test(t)) return tp.offer === 'kal' ? stayIn(c, tp) : againIn(c, tp);
      if (OFFER.noRe.test(t)) { lastSrc = 'tempo teklifi: hayır (' + tp.offer + ')'; return [her(c, OFFER.no)]; }
    }
    if (tp.cp && CP.kal.re.test(t)) return stayIn(c, tp);
    if (tp.cp && CP.tekrar.re.test(t)) return againIn(c, tp);
    if (CP.pen.includes(ev.id) && CP.cikar.re.test(t)) return pullOut(c, tp, false);
    return null;
  }
  // Dayanılmaz acıda devam: karakter durdurur, sahne biter
  function painStop(c, tp) {
    const ev = evOf(tp);
    state.tempo[c.id] = null;
    addAff(c, -5);
    const m = mood(c);
    m.v = Math.min(m.v, -.5); // gergin olur: bir süre olay ve teklif yok
    lastSrc = `acı dayanılmaz (${tp.pain}) → durdurdu · yakınlık −5`;
    return [her(c, PAIN.stop), sceneMsg(c, PAIN.stopScene, ev, 'Durdu', '✋')];
  }
  // Yüksek tempoda "çıkar" isteği: acı yüksekse büyük ihtimalle, değilse kişiliğe göre (bitirişi başka yerde ister)
  function maybePull(c, out, pain) {
    const lv = painLevel(pain), high = lv === 'yuksek' || lv === 'dayanilmaz';
    const chance = lv === 'dayanilmaz' ? 1 : lv === 'yuksek' ? .6 : CP.pull.chance[c.style] || 0;
    const tp = state.tempo[c.id], ev = evOf(tp);
    // Acı yokken bitirişi tercihine göre ister: içine isteyen "içime boşal" der (korunuyorsa dışarı)
    if (!high && c.cum === 'ic') {
      if (tp.cp || Math.random() >= Math.max(chance, .4)) return;
      if (guarded(c)) { out.push(her(c, NT.q.cum.ruled)); tp.pull = true; lastSrc += ' · çıkar istedi (korunuyor)'; return; }
      out.push(her(c, NT.cumLines.ask.ic));
      tp.offer = ev.id === 'anal' ? 'analcp' : 'creampie';
      lastSrc += ' · içime boşal dedi';
      return;
    }
    if (Math.random() >= chance) return;
    out.push(her(c, !high && NT.cumLines.ask[c.cum] ? NT.cumLines.ask[c.cum] : CP.pull.ask[high ? 'high' : 'low']));
    tp.pull = true;
    lastSrc += ` · çıkar istedi (${high ? 'acı' : 'dışarıda bitir: ' + c.cum})`;
  }

  // Sahneden sonra "daha sert / yavaş / devam": aynı olay sürer
  function runTempo(c, tp, k) {
    const ev = evOf(tp), x = { act: ev.label }, fav = k.fav === c.style, pen = CP.pen.includes(ev.id);
    if (pen && k.id !== 'yavas' && painLevel(tp.pain) === 'dayanilmaz') return painStop(c, tp);
    const pain = pen ? painAdd(c, tp.pain, k.id === 'yavas' ? -PAIN.rest.yavas : PAIN.add[k.id] || 0) : 0;
    addAff(c, fav ? 2 : 1);
    moodShift(c, fav ? .1 : .02, -5);
    const heat = heatAdd(c, tp, ev, k);
    state.tempo[c.id] = { ...tp, n: TEMPO.turns, pain, heat, pull: false, offer: null };
    lastSrc = `tempo: ${k.id} · ${ev.id}${fav ? ' · sever' : ''}${pen ? ` · acı ${pain} (${painLevel(pain)})` : ''} · haz ${heat}`;
    const out = [her(c, Math.random() < .5 ? k.a : NARR.short, x)];
    if (pen) out.push(...painLine(c, pain));
    if (pen && (k.id === 'sert' || painLevel(pain) === 'dayanilmaz')) maybePull(c, out, pain);
    climax(c, out, ev);
    return out;
  }

  // ---------- Anlatım (NARR: js/data/lines.js) ----------
  // Haz: tempo ve anlatımla artar (sert +20, yavaş +8, diğer +14; sevdiği olayda +5)
  const heatAdd = (c, tp, ev, k) => clamp((tp.heat || 0) + (k && k.id === 'sert' ? 20 : k && k.id === 'yavas' ? 8 : 14) + (c.likes.includes(ev.id) ? 5 : 0), 0, 100);
  const narrGroup = ev => NARR.react[ev.id] || NARR.react[NARR.group[ev.id]] || NARR.react.pen;
  // Metnin uyduğu olay: her olayın ipuçları puanlanır. "İçine girdim, köklüyorum" gibi yeri belirsiz sözler
  // içine girilen süren olaya +1 sayılır. Eşitlikte süren olay, sonra davet edilen olay, sonra sıra kazanır.
  function narrEvent(t, cur, invEv) {
    const pen = NARR.pen.test(t), curPen = cur && CP.pen.includes(cur.id);
    const score = Object.entries(NARR.cues).map(([id, list]) => [id, list.filter(re => re.test(t)).length + (pen && curPen && cur.id === id ? 1 : 0)]).filter(([, n]) => n);
    if (!score.length) {
      if (!pen) return null;
      if (curPen) return cur.id;
      // Davet edilen olay içine girilen bir olaysa o (creampie davetinde Missionary, anal creampie davetinde Anal)
      return invEv === 'analcp' ? 'anal' : invEv && CP.pen.includes(invEv) && !CP.events.includes(invEv) ? invEv : 'missionary';
    }
    const max = Math.max(...score.map(s => s[1])), top = score.filter(s => s[1] === max).map(s => s[0]);
    return cur && top.includes(cur.id) ? cur.id : invEv && top.includes(invEv) ? invEv : top[0];
  }
  // Anlatımdaki ayrıntıya (saç çekmek, şaplak, boyun…) tepki; ihtimalle, en fazla bir tane
  function actOf(c, t) {
    const a = NARR.acts.find(x => x.re.test(t));
    if (!a || Math.random() >= NARR.actChance) return null;
    lastSrc += ' · ayrıntı: ' + a.id;
    return { msg: her(c, a.a), pain: a.pain || 0 };
  }
  // Açık istek ya da teklife "evet": karakter kendisi anlatarak olayı başlatır (NARR.self); yoksa davet eder, anlatınca başlar
  function invite(c, ev, offered) {
    const loves = c.likes.includes(ev.id), hates = c.dislikes.includes(ev.id), ms = moodState(c).key;
    if (!offered && (ms === 'neg' || (ms === 'low' && c.style !== 'horny'))) {
      delete state.invite[c.id];
      lastSrc = `davet: ${ev.id} · ruh hali reddi`;
      return [her(c, ms === 'neg' ? MOOD_LINES.evNeg : MOOD_LINES.evLow)];
    }
    if (NARR.self[ev.id]) { delete state.invite[c.id]; return runEvent(c, ev, true, 'self'); }
    state.invite[c.id] = { ev: ev.id, n: NARR.inviteTurns };
    addAff(c, 1);
    lastSrc = `davet: ${ev.id} · ${loves ? 'sever' : hates ? 'sevmez' : 'nötr'} · anlatınca başlar`;
    return [her(c, REACT[loves ? 'love' : hates ? 'hate' : 'accept'], { act: ev.label }), her(c, NARR.lead)];
  }
  const whereOf = t => Object.keys(NARR.where).find(k => NARR.where[k].test(t)) || null;
  // Haz yüksekken o gelir; ardından (Horny değilse çoğunlukla) senin boşalmanı ister
  function climax(c, out, ev) {
    const tp = state.tempo[c.id];
    if (!tp || tp.came || tp.pull || tp.offer || (tp.heat || 0) < NARR.climaxAt || Math.random() >= .45) return;
    tp.came = true;
    out.push(her(c, NARR.climax));
    lastSrc += ' · o geldi';
    if (c.style !== 'horny' || Math.random() < .3) { out.push(...askWhere(c, ev)); lastSrc += ' · boşalmanı istedi'; }
  }
  // Nereye boşalmanı istediği: tercihine göre (içine girilmeyen olayda içine yerine ağzına; korunuyorsa dışarı)
  function askWhere(c, ev) {
    const tp = state.tempo[c.id], pen = CP.pen.includes(ev.id);
    let w = c.cum;
    if (w === 'ic' && !pen) w = 'agiz';
    tp.ask = true;
    if (w === 'ic' && guarded(c)) { tp.want = 'ust'; return [her(c, NT.q.cum.ruled)]; }
    tp.want = w === 'fark' ? null : w;
    return [her(c, w === 'fark' ? NARR.anywhere : !pen ? NARR.askNoPen[w] : NT.cumLines.ask[w])];
  }
  // "Boşalmak üzereyim": acı yüksekse bitsin ister; o gelmeden bazen "dayan" der (bir kez); yoksa yerini söyler
  function nearCum(c, tp, ev) {
    const lv = painLevel(tp.pain), heat = tp.heat || 0;
    state.tempo[c.id] = { ...tp, n: TEMPO.turns, pull: false, offer: null };
    if (CP.pen.includes(ev.id) && (lv === 'yuksek' || lv === 'dayanilmaz')) { lastSrc = `boşalmak üzere · acı ${tp.pain} → bitir`; return [her(c, NARR.painGo), ...askWhere(c, ev)]; }
    const p = tp.came || tp.held ? 0 : c.style === 'horny' ? NARR.holdChance.horny : heat < 50 ? NARR.holdChance[c.style] : .1;
    if (Math.random() < p) {
      Object.assign(state.tempo[c.id], { held: true, heat: Math.min(100, heat + 15) });
      lastSrc = `boşalmak üzere → dayan dedi (haz ${heat}, %${Math.round(p * 100)})`;
      return [her(c, NARR.hold)];
    }
    lastSrc = `boşalmak üzere → ${c.cum}${tp.came ? ' (o geldi)' : ''}`;
    return askWhere(c, ev);
  }
  // Boşaldın: içine → Creampie (zaten içine boşaldıysan bir tur daha); ağzına / üstüne → bitiriş sahnesi, tempo biter
  function finishCum(c, tp, ev, where) {
    const pen = CP.pen.includes(ev.id);
    if (where === 'ic' && !pen) where = ['oral', 'altmisdokuz', 'yuz'].includes(ev.id) ? 'agiz' : 'ust';
    if (where === 'ic') {
      if (tp.cp) return againIn(c, tp);
      const cpEv = EVENTS.find(e => e.id === (['anal', 'analcp'].includes(ev.id) ? 'analcp' : 'creampie'));
      const out = runEvent(c, cpEv, true, 'finish');
      lastSrc = `boşaldın: içine (${ev.id} → ${cpEv.id}) · ` + lastSrc;
      return out;
    }
    state.tempo[c.id] = null;
    const want = c.cum, ok = want === where || want === 'fark' || (want === 'ic' && guarded(c));
    addAff(c, ok ? 3 : 1);
    moodShift(c, .1);
    const st = (state.stats[c.id] = state.stats[c.id] || {});
    if (where === 'agiz') st.yuz = (st.yuz || 0) + 1;
    lastSrc = `boşaldın: ${where} · ${ev.id} · ${ok ? 'istediği yer' : 'o ' + want + ' isterdi'}`;
    const scene = (pen ? NT.cumLines.outScene : NARR.outScene)[where];
    const line = ok ? NARR.pleased : want === 'ic' ? NT.cumLines.wantedIn : NARR.other;
    return [sceneMsg(c, scene, ev, 'Boşaldın', where === 'agiz' ? '👄' : '💧'), her(c, line, { x: ({ ust: 'Üstüme', agiz: 'Ağzıma' })[want] || '' })];
  }
  // Olay sürerken anlatım: bitiriş, aynı olayın devamı ya da anlatımla yeni olay
  // Olaylar sadece burada başlar. inv: bekleyen davet { ev }
  function narrTurn(c, t, tp, inv) {
    const invEv = inv && inv.ev;
    let cur = tp && evOf(tp);
    // Sahne süresi yeni dolduysa: aynı olayın anlatımı sahneyi kaldığı yerden sürdürür
    const lt = !cur && !invEv && state.lastTp[c.id];
    if (lt && !NARR.doneRe.test(t) && !NARR.nearRe.test(t)) {
      const old = evOf(lt.tp);
      if (old && narrEvent(t, old, null) === old.id) {
        delete state.lastTp[c.id];
        tp = state.tempo[c.id] = { ...lt.tp, n: TEMPO.turns };
        const out = narrMore(c, tp, old, t);
        lastSrc = 'sahne sürdü (süre dolmuştu) · ' + lastSrc;
        return out;
      }
    }
    if (cur && !cur.soft) {
      if (NARR.nearRe.test(t) && !NARR.doneRe.test(t)) return nearCum(c, tp, cur);
      if (NARR.doneRe.test(t) || (tp.ask && OFFER.yesRe.test(t))) return finishCum(c, tp, cur, whereOf(t) || tp.want || (CP.pen.includes(cur.id) ? 'ic' : ['oral', 'altmisdokuz'].includes(cur.id) ? 'agiz' : 'ust'));
    }
    // Sahne yokken "içine / ağzına boşaldım": bitiriş olayı anlatımla
    let id = null, done = false;
    if (!cur && NARR.doneRe.test(t)) { const w = whereOf(t); id = w === 'ic' ? (/(göt|kıç|anal|popo)/.test(t) ? 'analcp' : 'creampie') : w === 'agiz' ? 'yuz' : null; done = !!id; }
    id = id || narrEvent(t, cur, invEv);
    if (!id) return null;
    const nev = EVENTS.find(e => e.id === id);
    if (cur && cur.id === id) return narrMore(c, tp, nev, t);
    // Davet varsa ruh haline bakmaz; davet edilen olaysa "sonunda", değilse "birden mi?"
    const asked = !!invEv && (invEv === id || (CP.events.includes(invEv) && CP.pen.includes(id)) || (invEv === 'yuz' && NARR.group[id] === 'oral'));
    // Sahne zaten sürüyorsa (başka olaya geçiş) ya da davet varsa ruh haline bakmaz
    const out = runEvent(c, nev, !!invEv || !!cur, done ? (asked ? 'doneGo' : 'done') : asked ? 'go' : 'narr');
    if (state.tempo[c.id] && CP.events.includes(invEv) && !CP.events.includes(id)) state.tempo[c.id].want = 'ic';
    if (invEv) delete state.invite[c.id];
    lastSrc = `anlatım → ${nev.id}${invEv ? ` (davet: ${invEv})` : ''} · ` + lastSrc;
    const a = out.length > 1 && actOf(c, t);
    if (a) out.push(a.msg);
    return out;
  }
  // Aynı olayın anlatımı: tepki, acı, haz; o gelebilir, "çıkar" isteyebilir
  // self: anlatıma uymayan mesaj; karakter kendi hareketiyle sürdürür (acı eklenmez)
  function narrMore(c, tp, ev, t, self) {
    const k = !self && TEMPO.kinds.find(x => x.re.test(t)), pen = CP.pen.includes(ev.id);
    if (pen && !self && !(k && k.id === 'yavas') && painLevel(tp.pain) === 'dayanilmaz') return painStop(c, tp);
    lastSrc = '';
    const a = !self && actOf(c, t);
    const pain = !pen ? 0 : self ? tp.pain || 0 : painAdd(c, tp.pain, (k ? (k.id === 'yavas' ? -PAIN.rest.yavas : PAIN.add[k.id] || 0) : PAIN.add.devam) + (a ? a.pain : 0));
    const heat = heatAdd(c, tp, ev, k);
    addAff(c, 1);
    moodShift(c, .03, -4);
    state.tempo[c.id] = { ...tp, n: TEMPO.turns, pain, heat, pull: false, offer: null };
    lastSrc = `${self ? 'süreç (o sürdürdü)' : 'anlatım'}: ${ev.id}${k ? ' · ' + k.id : ''} · haz ${heat}${pen ? ` · acı ${pain} (${painLevel(pain)})` : ''}${lastSrc}`;
    // Kısa tepki; haz yüksekken bitişe yakın tepki
    const out = [her(c, heat >= NARR.hot && Math.random() < .5 ? NARR.hotReact : NARR.short, { act: ev.label })];
    if (a) out.push(a.msg);
    if (self) {
      const alt = pen && Math.random() < NARR.switchChance && pick(EVENTS.filter(e => CP.pen.includes(e.id) && !CP.events.includes(e.id) && e.id !== ev.id && !c.dislikes.includes(e.id)));
      if (alt) { state.offer[c.id] = alt.id; out.push(her(c, NARR.switchAsk, { act: alt.label })); lastSrc += ' · pozisyon teklifi: ' + alt.id; }
      else if (Math.random() < NARR.yourTurnChance) out.push(her(c, NARR.yourTurn));
    }
    if (pen) out.push(...painLine(c, pain));
    if (pen && ((k && k.id === 'sert') || painLevel(pain) === 'dayanilmaz')) maybePull(c, out, pain);
    climax(c, out, ev);
    return out;
  }
  // "Çıkar" dediği halde devam: acı artar; dayanılmaz olursa durdurur
  function ignorePull(c, tp) {
    const ev = evOf(tp), pain = painAdd(c, tp.pain, PAIN.add.ignore), lv = painLevel(pain);
    if (lv === 'dayanilmaz') return painStop(c, { ...tp, pain });
    const horny = c.style === 'horny';
    addAff(c, lv === 'hafif' ? (horny ? 2 : 0) : lv === 'orta' ? (horny ? 1 : -1) : (horny ? -1 : -2));
    moodShift(c, lv === 'hafif' ? .05 : lv === 'orta' ? -.1 : -.25, -5);
    state.tempo[c.id] = { ...tp, n: TEMPO.turns, pain, pull: false, offer: null };
    lastSrc = `çıkar dedi, devam etti · acı ${pain} (${lv})`;
    const out = [sceneMsg(c, PAIN.ignoredScene, ev, 'Devam', '🔥'), her(c, PAIN.ignored[lv])];
    if (lv === 'yuksek' && Math.random() < .7) { out.push(her(c, CP.pull.ask.high)); state.tempo[c.id].pull = true; lastSrc += ' · yine çıkar istedi'; }
    return out;
  }
  // Çıkar: tempoyu bitirir; içine boşaldıysa taşma sahnesi, değilse dışarıda bitirme
  function pullOut(c, tp, asked) {
    const ev = evOf(tp), drip = tp.cp || CP.events.includes(ev.id);
    state.tempo[c.id] = null;
    addAff(c, asked ? 2 : 1);
    moodShift(c, .1);
    // Dışarıda bitiriş tercihine göre (üstüne / ağzına); içine isteyen çıkarılınca sitem eder
    const scene = drip ? CP.cikar.drip : NT.cumLines.outScene[c.cum] || CP.cikar.out, wanted = !drip && !asked && c.cum === 'ic' && !guarded(c);
    lastSrc = `çıkar${asked ? ' (istediği için)' : ''} · ${ev.id}${drip ? ' · taşma' : ' · dışarıda: ' + c.cum}${wanted ? ' · içine isterdi' : ''} · acı ${tp.pain || 0}`;
    return [sceneMsg(c, scene, ev, CP.cikar.label, CP.cikar.emoji), her(c, wanted ? NT.cumLines.wantedIn : asked ? CP.pull.yes : CP.cikar.a)];
  }
  // İçinde kal: dinlenir (acı azalır, enerji toplanır); Horny ardından ikinci tur ister
  function stayIn(c, tp) {
    const ev = evOf(tp), K = CP.kal, fav = K.fav === c.style, pain = painAdd(c, tp.pain, -PAIN.rest.kal);
    addAff(c, fav ? 3 : 1);
    moodShift(c, fav ? .15 : .05, 8);
    state.tempo[c.id] = { ...tp, n: TEMPO.turns + 1, cp: true, pain, pull: false, offer: null };
    lastSrc = `içinde kal · ${ev.id}${fav ? ' · sever' : ''} · acı ${pain}`;
    const out = [sceneMsg(c, K.scene, ev, K.label, K.emoji), her(c, K.a)];
    if (Math.random() < CP.offerChance.tekrar[c.style]) { out.push(her(c, CP.offer.tekrar)); state.tempo[c.id].offer = 'tekrar'; lastSrc += ' · tekrar teklif'; }
    return out;
  }
  // İçindeyken tekrar: tur sayacı; enerji, acı ve kişiliğin tur sınırı durdurur
  function againIn(c, tp) {
    const ev = evOf(tp), K = CP.tekrar, round = (tp.round || 1) + 1, hates = c.dislikes.includes(ev.id);
    const lim = hates ? K.limit.hate : K.limit[c.style] || 2;
    const keep = () => { state.tempo[c.id] = { ...tp, n: TEMPO.turns, pull: false, offer: null }; };
    if (painLevel(tp.pain) === 'dayanilmaz') { keep(); lastSrc = `tekrar: acı dayanılmaz (${tp.pain})`; return [her(c, PAIN.lines.dayanilmaz)]; }
    if (mood(c).e < (c.style === 'horny' ? 8 : 15)) { keep(); lastSrc = 'tekrar: enerji bitti'; return [her(c, K.tired)]; }
    if (round > lim) { keep(); lastSrc = `tekrar: tur sınırı (${lim})`; return [her(c, K.stop)]; }
    const fav = K.fav === c.style, pain = painAdd(c, tp.pain, PAIN.add.tekrar), x = { n: round };
    addAff(c, fav ? 3 : hates ? 0 : 2);
    moodShift(c, hates ? 0 : .15, -15);
    const st = (state.stats[c.id] = state.stats[c.id] || {});
    st[ev.id] = (st[ev.id] || 0) + 1;
    state.tempo[c.id] = { ev: ev.id, n: TEMPO.turns, cp: true, round, pain };
    lastSrc = `içindeyken tekrar · ${round}. tur · ${ev.id}${hates ? ' · sevmez' : ''} · acı ${pain} (${painLevel(pain)})`;
    const out = [her(c, hates ? K.hate : K.a, x), sceneMsg(c, K.rounds[round] || K.rounds.more, ev, `${round}. tur`, K.emoji, x), her(c, K.after, x), ...cumIn(c, ev), ...painLine(c, pain)];
    if (round < lim && painLevel(pain) !== 'yuksek' && Math.random() < CP.offerChance.tekrar[c.style] * .6) {
      out.push(her(c, CP.offer.tekrar)); state.tempo[c.id].offer = 'tekrar'; lastSrc += ' · tekrar teklif';
    }
    return out;
  }

  // Yakınlık engeli yok. offered: karakterin kendi teklifine "evet" dendi (ruh hali kontrolü yok)
  // mode: 'narr' anlatımla başladı (sormadan), 'finish' sürmekte olan sahnede bitiriş (tepki cümlesi yok)
  function runEvent(c, ev, offered, mode) {
    const loves = c.likes.includes(ev.id), hates = c.dislikes.includes(ev.id);
    const x = { act: ev.label }, ms = moodState(c).key;
    lastSrc = loves ? 'sever' : hates ? 'sevmez' : 'nötr';
    // Horny yorgunken de ister; sadece gerginken reddeder
    if (!offered && (ms === 'neg' || (ms === 'low' && c.style !== 'horny'))) { lastSrc += ' · ruh hali reddi'; return [her(c, ms === 'neg' ? MOOD_LINES.evNeg : MOOD_LINES.evLow)]; }
    const prev = state.tempo[c.id];
    lastSrc += hates ? ' · isteksiz kabul' : ' · kabul';
    addAff(c, loves ? 6 : hates ? 1 : 3);
    moodShift(c, hates ? 0 : .2, -20);
    const st = (state.stats[c.id] = state.stats[c.id] || {});
    st[ev.id] = (st[ev.id] || 0) + 1;
    const pen = CP.pen.includes(ev.id), cp = CP.events.includes(ev.id);
    // Bakirenin ilk seferi: daha çok acır; sonrasında az tecrübeli sayılır
    const first = pen && c.exp === 'bakire' && !state.devirg[c.id];
    if (first) state.devirg[c.id] = true;
    // Bitirişte acı ve haz önceki sahneden devam eder
    const pain = pen ? painAdd(c, mode === 'finish' && prev ? prev.pain : 0, (mode === 'finish' ? 0 : PAIN.start[ev.id] || 0) + (first ? 15 : 0)) : 0;
    const heat = mode === 'finish' && prev ? prev.heat || 0 : loves ? 30 : 20;
    delete state.lastTp[c.id];
    if (!ev.soft) state.tempo[c.id] = { ev: ev.id, n: TEMPO.turns, pain, cp, heat, came: mode === 'finish' && prev ? prev.came : false };
    if (first) lastSrc += ' · ilk seferi (bakire)';
    // mode: 'narr' sormadan anlatımla başladı, 'go' davet edilen olayı anlattın (sahne sürer),
    //       'done' / 'doneGo' sahne yokken "içine / ağzına boşaldım" (biten olay), 'finish' süren sahnede bitiriş
    const going = mode === 'narr' || mode === 'go' || mode === 'self';
    if (mode) lastSrc += ({ narr: ' · anlatımla başladı (sormadan)', go: ' · anlatımla başladı (davet)', self: ' · kendisi anlatıp başlattı', done: ' · anlatım: bitti', doneGo: ' · anlatım: bitti (davet)', finish: ' · bitiriş' })[mode];
    if (pen) lastSrc += ` · acı ${pain}`;
    const rsrc = hates ? REACT.hate : (mode === 'narr' || mode === 'done') ? NARR.start : (mode === 'go' || mode === 'doneGo') ? NARR.go : REACT[loves ? 'love' : 'accept'];
    const react = mode === 'finish' ? null : mode === 'self' ? her(c, NARR.self[ev.id], x) : first ? her(c, NT.first) : her(c, rsrc, x);
    const out = [
      ...(mode === 'self' && hates ? [her(c, REACT.hate, x)] : []),
      ...(react ? [react] : []),
      ...(first ? [{ from: 'scene', text: fill(pick(NT.firstScene), c, x), emoji: '🌸', label: ev.label + ' · İlk sefer' }] : []),
      { from: 'scene', text: fill(pick(ev.scene), c, x), emoji: ev.emoji, label: ev.label },
      // Anlatımla başladıysa sahne sürüyor: "sonrası" yerine anlatıma tepki
      going ? her(c, narrGroup(ev), x) : her(c, REACT.after, x)
    ];
    if (cp) out.push(...cumIn(c, ev));
    if (going) return out;
    // Creampie'den sonra: içinde kal ya da bir daha teklifi
    if (cp) {
      const kind = Math.random() < CP.offerChance.tekrar[c.style] ? 'tekrar' : Math.random() < CP.offerChance.kal[c.style] ? 'kal' : null;
      if (kind) { out.push(her(c, CP.offer[kind])); state.tempo[c.id].offer = kind; lastSrc += ' · teklif: ' + CP[kind].label; return out; }
    }
    // Horny bitince tekrar ister
    if (c.style === 'horny') { const o = makeOffer(c, OFFER.again); if (o) { out.push(o); lastSrc += ' · tekrar teklif: ' + state.offer[c.id]; } }
    return out;
  }

  // ---------- Metin fotoğraflar (PHOTO_TXT: js/data/photo-texts.js, CarmenFans gibi) ----------
  // Resim yerine anlatımlı kare: başlık + mekan dekoru + poz + bedeni. Seviye 1 giyinik / iç çamaşırı, 2 açık, 3 çıplak.
  const PT = window.PHOTO_TXT;
  const PH_WORD = /(foto|resim|resm|selfie|\bpic|nude)/;
  // Kelimesiz istek: tür kelimesi + gösterme fiili ("göğüslerini göster", "kalçanı at bana")
  const PH_ASK = /(göster|görmek ist|görebilir miyim|görsem|bana at|at bana|atar mısın|atsana|yolla|gönder|çeksene|çek bana)/;
  const PH_STYLE = { romantik: -10, notr: 0, horny: 30 };
  // Tür kelimeleri kelime başına bağlı ("kayak" → ayak değil, "class" → ass değil)
  const phKinds = t => Object.entries(PT.kinds).filter(([, x]) => new RegExp(`(^|[^a-zçğıöşü])(${x.re})`).test(t)).map(([k]) => k);
  const phMin = (k, c) => Math.min(9, ...(PT.shots[k] || []).filter(s => !c || phFits(s, c)).map(s => s.lv));
  function phLevel(c) {
    const s = aff(c) + (PH_STYLE[c.style] || 0) + (moodState(c).key === 'pos' ? 10 : 0);
    return { lv: s >= 75 ? 3 : s >= 40 ? 2 : 1, s };
  }
  const PH_GS = { A: 'minicik', B: 'küçük', C: 'yuvarlak', D: 'dolgun', DD: 'iri' };
  const PH_KS = { 'Küçük': 'küçük', 'Orta': 'sıkı', 'Dolgun': 'dolgun', 'Büyük': 'kocaman' };
  const phTokens = (c, pl) => ({ 'göğüs': c.boob ? c.boob + ' cup' : '', gs: PH_GS[c.boob] || '', 'kalça': c.butt ? lower(c.butt) : '', ks: PH_KS[c.butt] || '',
    boy: c.height ? c.height + ' cm' : '', 'saç': c.hair || '', 'göz': c.eye || '', ten: c.skin || '', yer: pl ? pl.at : '' });
  const phFill = (s, tk) => { const t = String(s || '').replace(/\{([^}]+)\}/g, (_, k) => tk[k] || '').replace(/\s{2,}/g, ' ').replace(/\s+([,;.])/g, '$1').trim(); return t.charAt(0).toLocaleUpperCase('tr') + t.slice(1); };
  // Bedenine göre cümleler: türün ilk parçası kesin, ikincisi %50 (göğüs ölçüsü, kalça, boy, saç, göz, ten)
  function phBody(c, kind, tk) {
    const B = PT.body, parts = PT.parts[kind] || ['ten'];
    const lineOf = p => p === 'gogus' ? B.gogus[c.boob] || B.gogus.C
      : p === 'kalca' ? B.kalca[c.butt] || B.kalca['Orta']
      : p === 'boy' ? B.boy[c.height >= 172 ? 'tall' : c.height <= 158 ? 'short' : 'mid'] : B[p];
    return parts.filter((p, i) => i === 0 || Math.random() < .5).map(p => phFill(pick(lineOf(p) || ['']), tk)).filter(Boolean).join(' ');
  }
  const phFits = (s, c) => (!s.boob || s.boob.includes(c.boob)) && (!s.butt || s.butt.includes(c.butt));
  // Bir kare: tür + seviye (en yüksek uyan seviye %70) + mekan. opt.seen: son kareler (tekrar etmez), opt.tag: mekan şartı, opt.place: sabit mekan
  function phMake(c, kind, lv, opt = {}) {
    const K = PT.kinds[kind], shots = PT.shots[kind] || [];
    if (!K) return null;
    const fit0 = shots.map((s, i) => ({ ...s, key: kind + ':' + i })).filter(s => s.lv <= lv && phFits(s, c));
    const fitPl = fit0.filter(s => !opt.place || !s.pl || s.pl.includes(opt.place)), fit = fitPl.length ? fitPl : fit0;
    if (!fit.length) return null;
    const top = Math.max(...fit.map(s => s.lv)), seen = opt.seen || [], fresh = fit.filter(s => !seen.includes(s.key));
    const base = fresh.length ? fresh : fit, hi = base.filter(s => s.lv === top), s = pick(hi.length && Math.random() < .7 ? hi : base);
    const tag = opt.tag || K.req;
    const pls = s.pl ? PT.places.filter(p => s.pl.includes(p.id)) : PT.places.filter(p => (tag ? (p.tags || []).includes(tag) : !(p.tags || []).includes('su')));
    const pl = PT.places.find(p => p.id === opt.place) || pick(pls.length ? pls : PT.places);
    const tk = phTokens(c, pl);
    return { k: kind, lv: s.lv, key: s.key, pl: pl.id, t: phFill(s.t, tk), d: [phFill(pick(pl.d), tk), phFill(s.d, tk), phBody(c, kind, tk)].join(' ') };
  }
  // Tür belirtilmezse kendisi seçer: Romantik yumuşak türleri, Horny açık türleri sever
  function phPickKind(c, lv, soft) {
    const ks = Object.keys(PT.kinds).filter(k => (PT.shots[k] || []).some(s => s.lv === lv && phFits(s, c)));
    const pref = soft || c.style === 'romantik' ? ['yuz', 'kiyafet', 'ic', 'ayna', 'bacak'] : c.style === 'horny' ? ['gogus', 'kalca', 'ciplak', 'vajina', 'ic', 'ayna'] : [];
    const p = ks.filter(k => pref.includes(k));
    return pick(p.length && Math.random() < .6 ? p : ks.length ? ks : Object.keys(PT.kinds));
  }
  // İstek metninden tür; seviyeden açıksa daha hafif bir tür gönderir (reddetmez)
  // lead: fotoğraftan önceki mesajın kaynağı (verilmezse istek / yumuşatma cümlesi). Ardından "Nasılım?" diye sorar.
  function sendPhoto(c, t, lead) {
    const ks = phKinds(t), L = phLevel(c);
    const tag = ks.includes('ayna') && ks.length > 1 ? 'ayna' : '';
    let kind = ks.find(k => k !== 'ayna') || ks[0] || '', why = 'ask';
    if (kind && phMin(kind, c) > L.lv) { kind = ({ vajina: 'ic', ciplak: 'ic', dus: 'ayna' })[kind] || phPickKind(c, L.lv, true); why = 'soft'; }
    else if (L.lv === 1 && ['gogus', 'kalca'].includes(kind)) why = 'soft';
    if (!kind) kind = phPickKind(c, L.lv);
    const seen = (state.phSeen[c.id] = state.phSeen[c.id] || []);
    const ph = phMake(c, kind, L.lv, { seen, tag: kind === 'dus' ? '' : tag });
    seen.push(ph.key);
    if (seen.length > 12) seen.splice(0, seen.length - 12);
    addAff(c, 1);
    state.asked[c.id] = 'foto';
    lastSrc = `fotoğraf: ${PT.kinds[kind].n} · ${'🔥'.repeat(ph.lv)} (puan ${L.s})${why === 'soft' ? ' · yumuşatıldı' : ''} · ${ph.pl}`;
    return [her(c, lead || PT.lead[why]), { from: 'her', tph: ph }, her(c, PT.ask)];
  }
  function phCard(x) {
    const k = PT.kinds[x.k] || {}, pl = PT.places.find(p => p.id === x.pl) || {};
    return `<div class="tph"><div class="tph-ph"><span>${k.ic || '📸'}</span><em>${'🔥'.repeat(x.lv || 1)}</em><small>📷 ${pl.ic || ''} ${esc(pl.n || 'Fotoğraf')}</small></div>` +
      `<b class="tph-t">${esc(x.t)}</b><p class="tph-d">${esc(x.d)}</p></div>`;
  }

  // ---------- Parçalar ----------
  function ava(c, size, opts = {}) {
    const p = profilePhoto(c);
    const inner = p ? `<img src="${esc(p)}" alt="" loading="lazy">` : esc((c.real || c.name)[0]);
    const dot = opts.dot === false ? '' : `<i class="dot${awake(c) ? '' : ' off'}"></i>`;
    const un = opts.unread !== false && state.unread[c.id] ? `<b class="unread">${state.unread[c.id]}</b>` : '';
    return `<div class="ava" style="width:${size}px;height:${size}px;font-size:${Math.round(size * .42)}px;background:linear-gradient(135deg,${c.color[0]},${c.color[1]})">${inner}${dot}${un}</div>`;
  }
  const chips = c => { const f = fameOf(c); return `<span class="chip sex">♀ ${c.age}</span><span class="chip loc">📍 ${esc(c.city)}</span>` +
    (f[0] ? `<span class="chip fame">${f[2]} ${f[1]}</span>` : '') + `<span class="chip">👥 ${kNum(followers(c))}</span>` + relChip(c); };
  const relChip = c => { const r = RELATIONS[state.rel[c.id]]; return r ? `<span class="chip" style="background:${r.color};color:#fff">💞 ${r.tag}</span>` : ''; };
  const coinPill = () => `<a class="coin-pill" href="#/recharge">🪙 <b class="coin-num">${fmt(state.coins)}</b></a>`;
  const ICON_BACK = '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>';
  const ICON_MORE = '<svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="12" cy="19" r="1.2"/></svg>';
  const ICON_SEND = '<svg viewBox="0 0 24 24"><path d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12.6 2-12.6 2z"/></svg>';
  const ago = t => {
    const m = Math.round((Date.now() - t) / 60000);
    return m < 1 ? 'şimdi' : m < 60 ? `${m} dk önce` : m < 1440 ? `${Math.round(m / 60)} sa önce` : `${Math.round(m / 1440)} gün önce`;
  };

  function toast(msg) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    $('#toasts').appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  function updateBadge() {
    const n = Object.values(state.unread).reduce((a, b) => a + b, 0);
    const b = $('#navBadge');
    b.hidden = !n;
    b.textContent = n;
  }

  function sheet(html) {
    closeSheet();
    const bg = document.createElement('div');
    bg.className = 'sheet-bg';
    bg.innerHTML = `<div class="sheet"><i class="grip"></i>${html}</div>`;
    bg.onclick = e => { if (e.target === bg) closeSheet(); };
    app.appendChild(bg);
    return bg;
  }
  const closeSheet = () => { const s = $('.sheet-bg'); if (s) s.remove(); };

  function lightbox(list, i = 0) {
    const lb = document.createElement('div');
    lb.className = 'lightbox';
    const draw = () => {
      lb.innerHTML = `<img src="${esc(list[i])}" alt=""><button class="lb-close">✕</button>` +
        (list.length > 1 ? `<button class="lb-nav prev">‹</button><button class="lb-nav next">›</button><div class="lb-count">${i + 1} / ${list.length}</div>` : '');
      lb.querySelector('.lb-close').onclick = () => lb.remove();
      if (list.length > 1) {
        lb.querySelector('.prev').onclick = e => { e.stopPropagation(); i = (i - 1 + list.length) % list.length; draw(); };
        lb.querySelector('.next').onclick = e => { e.stopPropagation(); i = (i + 1) % list.length; draw(); };
      }
    };
    lb.onclick = e => { if (e.target === lb || e.target.tagName === 'IMG') lb.remove(); };
    draw();
    app.appendChild(lb);
  }

  // ---------- Ana sayfa ----------
  let cityFilter = 'Tümü', homeQ = '';

  function pageHome() {
    // Yeni: henüz senin hiç yazmadığın karakterler
    const isNew = c => !(state.chats[c.id] || []).some(m => m.from === 'me');
    const cities = ['Tümü', 'Çevrimiçi', 'Popüler', 'Yeni'];
    const q = lower(homeQ);
    const list = CHARACTERS
      .filter(c => ['Tümü', 'Popüler'].includes(cityFilter) || (cityFilter === 'Çevrimiçi' ? awake(c) : isNew(c)))
      .filter(c => !q || [c.name, c.real, c.city, c.job, PERSONAS[c.style].label].some(x => x && lower(x).includes(q)))
      .sort((a, b) => (cityFilter === 'Popüler' ? fameScore(b) - fameScore(a) : awake(b) - awake(a)));
    view.innerHTML = `
      <div class="page-pad">
        <div class="top-bar"><div class="brand">bouquet</div></div>
        <a class="banner green wide" href="#/feed"><b>Akış</b><small>Anları gör, beğen</small><span class="art">📸</span></a>
        <div class="tabs">${cities.map(x => `<button data-city="${esc(x)}" class="${x === cityFilter ? 'active' : ''}">${esc(x)}</button>`).join('')}</div>
        <input class="field" id="homeQ" placeholder="🔎 İsim, şehir, meslek, kişilik ara" value="${esc(homeQ)}" autocomplete="off" style="margin-bottom:8px">
        <div class="list">${list.map(c => `
          <div class="row">
            <a href="#/p/${c.id}">${ava(c, 72)}</a>
            <a class="info" href="#/p/${c.id}">
              <div class="name">${esc(c.name)}</div>
              <div class="chips">${chips(c)}</div>
              <div class="bio">${esc(c.bio)}</div>
            </a>
            <a class="hi-btn ${state.chats[c.id] ? 'msg' : 'hi'}" href="#/c/${c.id}">${state.chats[c.id] ? '💬' : 'Hi'}</a>
          </div>`).join('') || `<div class="empty"><span class="big">${cityFilter === 'Yeni' ? '💬' : '🌙'}</span>${cityFilter === 'Yeni' ? 'Herkesle konuştun.' : 'Şu an kimse çevrimiçi değil.'}</div>`}
        </div>
      </div>`;
    view.querySelectorAll('[data-city]').forEach(b => b.onclick = () => { cityFilter = b.dataset.city; pageHome(); });
    $('#homeQ').oninput = e => {
      homeQ = e.target.value;
      const pos = e.target.selectionStart;
      pageHome();
      const inp = $('#homeQ'); inp.focus(); inp.setSelectionRange(pos, pos);
    };
  }

  // ---------- Mesajlar ----------
  function lastText(m) {
    if (!m) return '';
    if (m.from === 'scene') return `${m.emoji} ${m.label}`;
    if (m.tph) return '📷 ' + m.tph.t;
    if (m.img) return '📷 Fotoğraf';
    return (m.from === 'me' ? 'Sen: ' : '') + m.text;
  }

  function pageMessages() {
    const ids = Object.keys(state.chats).filter(byId).sort((a, b) => {
      const pa = state.pinned.includes(a), pb = state.pinned.includes(b);
      if (pa !== pb) return pb - pa;
      return ((state.chats[b].at(-1) || {}).t || 0) - ((state.chats[a].at(-1) || {}).t || 0);
    });
    view.innerHTML = `
      <div class="page-pad"><div class="top-bar"><h1 class="h-title">Mesajlar</h1></div></div>
      ${ids.length ? '' : '<div class="empty"><span class="big">💬</span>Henüz sohbet yok. Ana sayfadan birine “Hi” de.</div>'}
      <div class="list">${ids.map(id => {
        const c = byId(id), last = state.chats[id].at(-1) || {};
        const time = last.t ? new Date(last.t).toLocaleTimeString('tr', { hour: '2-digit', minute: '2-digit' }) : '';
        return `<a class="msg-row" href="#/c/${id}" data-id="${id}">${ava(c, 56)}<div class="info">
          <div class="top"><span class="name">${state.pinned.includes(id) ? '📌 ' : ''}${esc(c.name)}</span><span class="time">${time}</span></div>
          <div class="last${state.pending[id] ? ' wait' : ''}">${state.pending[id] ? '😴 Uyuyor, uyanınca cevap verecek' : esc(lastText(last))}</div></div></a>`;
      }).join('')}</div>`;
    view.querySelectorAll('.msg-row').forEach(row => {
      let timer, fired = false, x0, y0;
      const cancel = () => clearTimeout(timer);
      row.addEventListener('pointerdown', e => {
        fired = false; x0 = e.clientX; y0 = e.clientY;
        timer = setTimeout(() => { fired = true; navigator.vibrate?.(30); rowMenu(byId(row.dataset.id)); }, 500);
      });
      row.addEventListener('pointermove', e => { if (Math.hypot(e.clientX - x0, e.clientY - y0) > 10) cancel(); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => row.addEventListener(ev, cancel));
      row.addEventListener('click', e => { if (fired) { e.preventDefault(); fired = false; } });
      row.addEventListener('contextmenu', e => e.preventDefault());
    });
  }

  // ---------- Profil ----------
  function pageProfile(c) {
    const st = state.stats[c.id] || {};
    const total = Object.values(st).reduce((a, b) => a + b, 0);
    const photos = album(c), cover = coverPhoto(c), ms = moodState(c);
    view.innerHTML = `
      <div class="cover" style="background:linear-gradient(160deg,${c.color[0]},${c.color[1]})">
        ${cover ? `<img src="${esc(cover)}" alt="" data-lb="${photos.indexOf(cover)}">` : `<div class="cover-letter">${esc((c.real || c.name)[0])}</div>`}
        <a class="round-btn left" href="#/home">${ICON_BACK}</a>
      </div>
      <div class="pcard">
        ${ava(c, 96, { dot: false, unread: false })}
        <div class="pname">${esc(c.name)}, ${c.age} <span class="online-pill${awake(c) ? '' : ' off'}">${awake(c) ? 'Çevrimiçi' : 'Uyuyor'}</span></div>
        <div class="pbio">${esc(c.bio)}</div>
        <div class="chips">${chips(c)}</div>
        <div class="stats">
          <div><b>${aff(c)}</b><span>Yakınlık</span></div>
          <div><b>${(state.chats[c.id] || []).filter(m => m.from === 'me').length}</b><span>Mesaj</span></div>
          <div><b>${kNum(followers(c))}</b><span>Takipçi</span></div>
          <div><b>${kNum(giftsGot(c))}</b><span>Hediye</span></div>
          <div><b>${total}</b><span>Olay</span></div>
        </div>
      </div>
      <div class="mood-strip"><span class="em">${ms.em}</span><div class="txt"><b>${ms.label}</b><small>Enerji %${Math.round(mood(c).e)} · Uyku ${c.sleep[0]}:00–${c.sleep[1]}:00</small></div></div>
      <div class="sheet-body">
        ${photos.length ? '' : `<div class="hint">Fotoğraf yok. <code>characters/</code> klasörüne <code>${c.id}.jpg</code> koyup <b>fotograf-ekle.bat</b>'ı çalıştır.</div>`}
        <div class="sec-title">Hakkında</div>
        ${c.real && c.real !== c.name ? `<div class="info-row"><span>Adı</span><b>${esc(c.real)}</b></div>` : ''}
        <div class="info-row"><span>Kişilik</span><b>${PERSONAS[c.style].icon} ${PERSONAS[c.style].label}</b></div>
        <div class="info-row"><span>Ün</span><b>${fameOf(c)[2]} ${fameOf(c)[1]} · ${kNum(followers(c))} takipçi</b></div>
        <div class="info-row"><span>Tecrübe</span><b>${NT.exp[expOf(c)].icon} ${NT.exp[expOf(c)].label}</b></div>
        <div class="info-row"><span>Acı katsayısı</span><b>×${c.pain || 1} · ${painLabel(c)}</b></div>
        <div class="info-row"><span>Boşalma</span><b>${NT.cum[c.cum].icon} ${NT.cum[c.cum].label}</b></div>
        <div class="info-row"><span>Hamilelik</span><b>${state.preg[c.id] === 'yes' ? '🤰 Hamile' : c.preg === 'korunuyor' && ikna(c).ok ? '🤰 Korunmayı bıraktı' : NT.preg[c.preg].icon + ' ' + NT.preg[c.preg].label}</b></div>
        <div class="info-row"><span>Hediye</span><b>${WANT[want(c)].icon} ${WANT[want(c)].label}${state.sulk[c.id] ? ' · 😤 küs' : ''}</b></div>
        <div class="info-row"><span>Yaş</span><b>${c.age}</b></div>
        <div class="info-row"><span>Şehir</span><b>${esc(c.city)}</b></div>
        <div class="info-row"><span>Meslek</span><b>${esc(c.job)}</b></div>
        <div class="info-row"><span>Boy</span><b>${c.height} cm</b></div>
        <div class="info-row"><span>Hobiler</span><b>${esc(c.hobbies)}</b></div>
        <div class="sec-title">Karakter</div>
        <div class="chips">${c.traits.map(t => `<span class="chip arch">${esc(t)}</span>`).join('')}</div>
        <div class="sec-title">Yakınlık <small class="muted">${aff(c)} / 100</small></div>
        <div class="bar light"><i style="width:${aff(c)}%"></i></div>
        ${decayNote(c)}
        <div class="sec-title">Yakınlık bağı</div>
        <div class="rel-grid">${Object.entries(RELATIONS).map(([k, r]) => `
          <div class="rel-card${state.rel[c.id] === k ? ' on' : ''}" style="--rc:${r.color}"><em>${r.gift.emoji}</em><b>${r.tag}</b><small>${r.title}</small>
            ${state.rel[c.id] === k ? '<i>💞 senin</i>' : `<button class="btn sm" data-rel="${k}">🪙 ${fmt(r.gift.cost)}</button>`}</div>`).join('')}</div>
        <p class="hint">Bağ kurulunca yakınlık daha yavaş erir. Karakter başına tek bağ olur, yenisi eskisinin yerine geçer.</p>
        <div class="sec-title">Olaylar</div>
        <div class="ev-grid">${EVENTS.map(ev => `<div class="ev"><span>${ev.emoji}</span><b>${ev.label}</b><small>${st[ev.id] || 0} kez</small></div>`).join('')}</div>
      </div>
      <div class="cta-bar"><button class="follow" id="giftBtn">🎁</button><a class="btn pink" href="#/c/${c.id}">💬 Sohbet et</a></div>`;
    view.querySelectorAll('[data-lb]').forEach(img => img.onclick = () => lightbox(photos, +img.dataset.lb));
    $('#giftBtn').onclick = () => giftSheet(c, () => pageProfile(c));
    view.querySelectorAll('[data-rel]').forEach(b => b.onclick = () => sendRel(c, b.dataset.rel, () => pageProfile(c)));
  }
  function decayNote(c) {
    if (!lastTouch(c)) return '';
    const d = state.decay[c.id], days = idleDays(c), bond = !!state.rel[c.id];
    if (d && d.n) return `<p class="hint decay">⏳ ${days} gündür yazmıyorsun · yakınlık −${d.n}${bond ? ' (bağ sayesinde yavaş eriyor)' : ''}</p>`;
    if (days >= 1) return `<p class="hint">⏳ ${days} gündür yazmıyorsun. ${DECAY.grace} günü geçince yakınlık erimeye başlar.</p>`;
    return '';
  }

  // ---------- Hediye ----------
  // Fırsat maliyeti: her fiyatın kaç mesaj ettiği, alınamayanlar soluk
  const priceTag = n => `<small>🪙 ${fmt(n)}</small><i class="cost-eq">≈ ${msgWord(n)}</i>`;
  function giftSheet(c, after, tab = 'gift') {
    const cls = (n, w) => [w && 'wish', n > state.coins && 'poor'].filter(Boolean).join(' ');
    const s = sheet(`
      <div class="sheet-head"><b>${esc(c.name)}'e hediye</b>${coinPill()}</div>
      <div class="tabs gift-tabs"><button data-tab="gift"${tab === 'gift' ? ' class="active"' : ''}>Hediye</button><button data-tab="rel"${tab === 'rel' ? ' class="active"' : ''}>💞 Yakınlık</button></div>
      <p class="hint">Bakiyen ${msgWord(state.coins)} ya da ${fmt(Math.floor(state.coins / COST.voice * 60))} sn sesli arama eder.</p>
      ${tab === 'gift' ? `
      <p class="hint">${WANT[want(c)].icon} ${WANT[want(c)].label}: ${WANT[want(c)].sub}</p>
      <div class="gift-grid">${GIFTS.map(g => {
        const w = (state.wish[c.id] || {}).g === g.id || state.sulk[c.id] === g.id;
        return `<button data-g="${g.id}" class="${cls(g.cost, w)}"><span>${g.emoji}</span><b>${g.name}</b>${priceTag(g.cost)}${w ? '<i class="cost-eq">istiyor</i>' : ''}</button>`;
      }).join('')}</div>` : `
      <p class="hint">Bağ kurar, profilinde rozet olarak görünür ve yakınlığın daha yavaş erir. Tek bağ olur, yenisi eskisinin yerine geçer.</p>
      <div class="gift-grid">${Object.entries(RELATIONS).map(([k, r]) => `<button data-rel="${k}" class="${cls(r.gift.cost, state.rel[c.id] === k)}"><span>${r.gift.emoji}</span><b>${r.tag} · ${r.title}</b>${priceTag(r.gift.cost)}${state.rel[c.id] === k ? '<i class="cost-eq">💞 senin</i>' : ''}</button>`).join('')}</div>`}`);
    s.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { closeSheet(); giftSheet(c, after, b.dataset.tab); });
    s.querySelectorAll('[data-rel]').forEach(b => b.onclick = () => { closeSheet(); sendRel(c, b.dataset.rel, after); });
    s.querySelectorAll('[data-g]').forEach(b => b.onclick = () => {
      const g = GIFTS.find(x => x.id === b.dataset.g);
      if (!spend(c, g.cost, 'gift', g.id)) return noCoins(g.cost);
      state.gifts[c.id] = (state.gifts[c.id] || 0) + 1;
      const r = giftReact(c, g, awake(c));
      const me ={ from: 'me', text: `${g.emoji} ${g.name} gönderdi`, gift: g.id, t: Date.now() };
      chat(c).push(me);
      if (!awake(c)) state.pending[c.id] = true;
      save();
      closeSheet();
      appendToOpen(c, me);
      const out = awake(c) ? [r.msg, ...r.extra] : [];
      deliver(c, out);
      toast(`${g.emoji} ${g.name} gönderildi · ${msgWord(g.cost)} gitti, ${msgWord(state.coins)} kaldı`);
      if (after) after();
    });
  }
  // Yakınlık hediyesi: bağ kurar (karakter başına tek bağ). Hediye etkileri giftReact'ten, tepki REL_REACT'ten gelir.
  function sendRel(c, k, after) {
    const r = RELATIONS[k], g = { id: 'rel-' + k, ...r.gift }, old = RELATIONS[state.rel[c.id]];
    if (state.rel[c.id] === k) return toast(`💞 ${c.name} ile zaten ${r.tag} sensin`);
    if (state.coins < g.cost) return noCoins(g.cost);
    if (!confirm(`${c.name} ile ${r.title} (${r.tag}) bağı kurulsun mu?\n${g.emoji} ${g.name} · ${fmt(g.cost)} coin ≈ ${msgWord(g.cost)}\nSonra kalan: ${fmt(state.coins - g.cost)} coin ≈ ${msgWord(state.coins - g.cost)}${old ? `\nMevcut ${old.tag} bağının yerine geçer.` : ''}`)) return;
    if (!spend(c, g.cost, 'rel', k)) return noCoins(g.cost);
    state.gifts[c.id] = (state.gifts[c.id] || 0) + 1;
    state.rel[c.id] = k;
    const res = giftReact(c, g, awake(c));
    const me = { from: 'me', text: `${g.emoji} ${g.name} gönderdi · ${r.tag} bağı`, gift: g.id, t: Date.now() };
    chat(c).push(me);
    if (!awake(c)) state.pending[c.id] = true;
    save();
    appendToOpen(c, me);
    deliver(c, awake(c) ? [her(c, REL_REACT[k]), ...res.extra] : []);
    burst(g.emoji);
    toast(`💞 Artık ${c.name} ile ${r.tag} sensin`);
    if (after) after();
  }

  // ---------- Sohbet ----------
  let openChat = null;

  const ICON_CHECK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  // tick: gönderdiğin mesajda görüldü işareti (gri: bekliyor, yeşil: gördü)
  function msgHtml(m, c, prev, tick = true) {
    if (m.from === 'sys') return `<div class="sys">${esc(m.text)}</div>`;
    if (m.from === 'scene') return `<div class="scene"><div class="scene-tag">${m.emoji} ${esc(m.label)}</div>${esc(m.text)}</div>`;
    if (m.from === 'me') return `<div class="msg me">${tick ? `<span class="seen${m.seen ? '' : ' wait'}">${ICON_CHECK}</span>` : ''}<div class="bubble${m.gift ? ' gift' : ''}">${esc(m.text)}</div></div>`;
    const cont = prev && prev.from === 'her';
    const body = m.tph ? `<div class="bubble tph-b">${phCard(m.tph)}</div>`
      : m.img ? `<div class="bubble pic"><img src="${esc(m.img)}" alt="" data-pic></div>` : `<div class="bubble">${esc(m.text)}</div>`;
    return `<div class="msg her${cont ? ' cont' : ''}">${ava(c, 36, { dot: false, unread: false })}${body}</div>`;
  }


  function refreshHead(c) {
    if (openChat !== c.id) return;
    $('#affBar').style.width = aff(c) + '%';
    $('#affNum').textContent = aff(c);
    showCoins();
  }

  function pageChat(c) {
    openChat = c.id;
    state.unread[c.id] = 0;
    const msgs = chat(c);
    if (!msgs.length) msgs.push({ from: 'her', text: fill(c.greet, c), t: Date.now() });
    // Eski mesajlar: cevaplanmış olanlar görülmüş sayılır
    const lastHer = msgs.findLastIndex(m => m.from === 'her');
    msgs.forEach((m, i) => { if (m.from === 'me' && !m.seen && i < lastHer) m.seen = m.t || Date.now(); });
    const dc = state.decay[c.id];
    if (dc && dc.n > dc.seen) {
      msgs.push({ from: 'sys', text: `⏳ ${idleDays(c)} gündür yazmıyordun · yakınlık −${dc.n - dc.seen}`, t: Date.now() });
      dc.seen = dc.n;
    }
    save();
    updateBadge();

    view.innerHTML = `
      <div class="chat">
        <div class="chat-head">
          <a class="icon-btn" href="#/messages">${ICON_BACK}</a>
          <a class="who" href="#/p/${c.id}">${ava(c, 40, { unread: false })}<span><b>${esc(c.name)}</b><small>${awake(c) ? 'Çevrimiçi' : 'Uyuyor 😴'} · ${esc(c.city)}</small></span></a>
          <button class="icon-btn" id="menuBtn">${ICON_MORE}</button>
        </div>
        <div class="hcard">
          <div class="info">
            <div class="meta">${esc(c.traits.join(' · '))}</div>
            <div class="lvbar">💗 Yakınlık <div class="bar"><i id="affBar" style="width:${aff(c)}%"></i></div><span id="affNum">${aff(c)}</span></div>
          </div>
        </div>
        <div class="msgs" id="msgs">${msgs.map((m, i) => msgHtml(m, c, msgs[i - 1])).join('')}</div>
        <form class="composer" id="composer">
          <input id="msgInput" placeholder="Mesaj yaz… (${COST.msg} coin · ${msgWord(state.coins)}lık bakiye)" autocomplete="off" maxlength="300">
          <button class="send-btn" type="submit">${ICON_SEND}</button>
        </form>
        <div class="chat-tools">
          <button id="tVoice"><span>📞</span>Sesli</button>
          <button id="tVideo"><span>📹</span>Görüntülü</button>
          <button id="tGift"><span>🎁</span>Hediye</button>
          <button id="tProfile"><span>👤</span>Profil</button>
        </div>
      </div>`;

    const box = $('#msgs'), input = $('#msgInput');
    seenLabel(c);
    box.scrollTop = box.scrollHeight;
    box.onclick = e => { if (e.target.dataset.pic !== undefined) lightbox([e.target.getAttribute('src')]); };
    $('#composer').onsubmit = e => { e.preventDefault(); if (send(c, input.value) !== false) input.value = ''; input.focus(); };
    $('#tGift').onclick = () => giftSheet(c);
    $('#tVoice').onclick = () => startCall(c, 'voice');
    $('#tVideo').onclick = () => startCall(c, 'video');
    $('#tProfile').onclick = () => { location.hash = '#/p/' + c.id; };
    $('#menuBtn').onclick = () => chatMenu(c);
    if (state.pending[c.id]) wake();
  }

  function chatMenu(c) {
    const pinned = state.pinned.includes(c.id);
    const s = sheet(`
      <div class="menu-list">
        <button data-a="mem">🧠 Hakkımda bildikleri</button>
        <button data-a="pin">📌 ${pinned ? 'Sabitlemeyi kaldır' : 'En üste sabitle'}</button>
        <button data-a="gift">🎁 Hediye gönder</button>
        <button data-a="clear" class="danger">🗑️ Sohbeti sil</button>
      </div>`);
    s.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
      const a = b.dataset.a;
      closeSheet();
      if (a === 'mem') {
        const m = mem(c), rows = [['Adın', m.name], ['Yaşın', m.age], ['Şehrin', m.city], ['Mesleğin', m.job], ['Sevdiklerin', (m.likes || []).join(', ')]];
        sheet(`<div class="sheet-head"><b>${esc(c.name)} senin hakkında</b></div>
          ${rows.map(([k, v]) => `<div class="info-row"><span>${k}</span><b>${v ? esc(v) : '<i class="muted">bilmiyor</i>'}</b></div>`).join('')}
          <p class="hint">Sohbette “İzmirliyim”, “25 yaşındayım”, “adım Can”, “mühendis olarak çalışıyorum”, “kahve severim” gibi şeyler söylediğinde öğrenir.</p>`);
      } else if (a === 'pin') togglePin(c);
      else if (a === 'gift') giftSheet(c);
      else if (a === 'clear' && deleteChat(c)) location.hash = '#/messages';
    });
  }

  function togglePin(c) {
    const pinned = state.pinned.includes(c.id);
    if (!pinned && state.pinned.length >= 10) { toast('En fazla 10 sohbet sabitlenebilir'); return false; }
    state.pinned = pinned ? state.pinned.filter(x => x !== c.id) : [c.id, ...state.pinned];
    save();
    toast(pinned ? 'Sabitleme kaldırıldı' : 'En üste sabitlendi 📌');
    return true;
  }
  function deleteChat(c) {
    if (!confirm(`${c.name} ile sohbet silinsin mi? (Yakınlık kalır)`)) return false;
    delete state.chats[c.id];
    delete state.pending[c.id];
    state.pinned = state.pinned.filter(x => x !== c.id);
    save();
    return true;
  }
  function rowMenu(c) {
    const pinned = state.pinned.includes(c.id);
    const s = sheet(`
      <div class="sheet-head"><b>${esc(c.name)}</b></div>
      <div class="menu-list">
        <button data-a="pin">📌 ${pinned ? 'Sabitlemeyi kaldır' : 'Sohbeti sabitle'}</button>
        <button data-a="clear" class="danger">🗑️ Sohbeti sil</button>
      </div>`);
    s.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
      closeSheet();
      if (b.dataset.a === 'pin' ? togglePin(c) : deleteChat(c)) pageMessages();
    });
  }

  function appendToOpen(c, m) {
    if (openChat !== c.id) return;
    const box = $('#msgs'), msgs = chat(c);
    box.insertAdjacentHTML('beforeend', msgHtml(m, c, msgs[msgs.length - 2]));
    seenLabel(c);
    box.scrollTop = box.scrollHeight;
    refreshHead(c);
  }

  // Görüldü: karakter uyanıkken cevaplamaya başlayınca son mesajların görülür. Son mesaj seninse ve görüldüyse altında "Görüldü 21:04".
  function markSeen(c) {
    const msgs = chat(c), now = Date.now();
    let changed = false;
    for (let i = msgs.length - 1; i >= 0 && msgs[i].from !== 'her'; i--) if (msgs[i].from === 'me' && !msgs[i].seen) { msgs[i].seen = now; changed = true; }
    if (!changed) return;
    save();
    if (openChat !== c.id) return;
    document.querySelectorAll('#msgs .seen.wait').forEach(el => el.classList.remove('wait'));
    seenLabel(c);
  }
  function seenLabel(c) {
    const box = $('#msgs');
    if (!box || openChat !== c.id) return;
    const old = $('#seenLabel');
    if (old) old.remove();
    const last = chat(c).findLast(m => m.from !== 'sys');
    if (last && last.from === 'me' && last.seen && !$('#typing')) {
      box.insertAdjacentHTML('beforeend', `<div class="seen-label" id="seenLabel">Görüldü ${new Date(last.seen).toLocaleTimeString('tr', { hour: '2-digit', minute: '2-digit' })}</div>`);
    }
  }

  function showTyping(c, on) {
    if (openChat !== c.id) return;
    const old = $('#typing');
    if (old) old.remove();
    if (on) { const sl = $('#seenLabel'); if (sl) sl.remove(); }
    if (on) {
      const box = $('#msgs');
      box.insertAdjacentHTML('beforeend', `<div class="msg her" id="typing">${ava(c, 36, { dot: false, unread: false })}<div class="bubble"><span class="typing-dots"><i></i><i></i><i></i></span></div></div>`);
      box.scrollTop = box.scrollHeight;
    }
  }

  // Cevapları sırayla, "yazıyor…" göstererek düşürür
  // Bir cevapta en fazla 2 yazı baloncuğu: fazlası ikinciye eklenir; 2 baloncuk yan yanaysa yarı ihtimalle tek baloncuk olur.
  // Sahne ve fotoğraf kartları baloncuk sayılmaz.
  function limitBubbles(out) {
    const txt = m => m.from === 'her' && !m.tph && !m.img && m.text;
    const idx = out.map((m, i) => (txt(m) ? i : -1)).filter(i => i >= 0);
    if (idx.length < 2) return out;
    const keep = idx.length === 2 && idx[1] === idx[0] + 1 && Math.random() < .5 ? [idx[0]] : idx.slice(0, 2);
    const host = out[keep[keep.length - 1]];
    const extra = idx.filter(i => i > keep[keep.length - 1] || (keep.length === 1 && i !== keep[0])).map(i => out[i].text);
    const merged = { ...host, text: [host.text, ...extra].join(' ') };
    return out.filter((m, i) => !idx.includes(i) || keep.includes(i)).map(m => (m === host ? merged : m));
  }
  const queues = {};
  function deliver(c, out) {
    out = limitBubbles(out);
    let p = queues[c.id] || Promise.resolve();
    const slow = moodState(c).key === 'low' ? 1.6 : 1;
    const last = chat(c).findLast(m => m.from !== 'sys');
    if (awake(c) && last && last.from === 'me' && !last.seen) p = p.then(() => new Promise(res => setTimeout(() => { markSeen(c); res(); }, (500 + Math.random() * 700) * slow)));
    out.forEach(m => {
      p = p.then(() => new Promise(res => {
        const typing = m.from === 'her';
        if (typing) showTyping(c, true);
        setTimeout(() => {
          showTyping(c, false);
          m.t = Date.now();
          chat(c).push(m);
          if (openChat !== c.id && m.from === 'her') {
            state.unread[c.id] = (state.unread[c.id] || 0) + 1;
            updateBadge();
            toast(`${c.name}: ${m.tph ? '📷 ' + m.tph.t : m.img ? '📷 Fotoğraf' : m.text}`);
          }
          save();
          appendToOpen(c, m);
          res();
        }, (typing ? 600 + Math.min(1600, (m.text || '').length * 25) + (m.img || m.tph ? 900 : 0) : 900) * slow);
      }));
    });
    queues[c.id] = p;
  }

  function send(c, text) {
    text = text.trim();
    if (!text) return false;
    if (!spend(c, msgCost(), 'msg')) { noCoins(msgCost()); return false; }
    const me = { from: 'me', text, t: Date.now() };
    chat(c).push(me);
    appendToOpen(c, me);
    if (!awake(c)) {
      if (!state.pending[c.id]) {
        const s = { from: 'sys', text: `😴 ${c.name} şu an uyuyor (${c.sleep[0]}:00–${c.sleep[1]}:00). Uyanınca cevap verecek.`, t: Date.now() };
        chat(c).push(s);
        appendToOpen(c, s);
      }
      state.pending[c.id] = true;
      save();
      return;
    }
    save();
    deliver(c, respond(c, text));
  }

  // Uyanan karakterler bekleyen son mesaja cevap verir
  function wake() {
    Object.keys(state.pending).forEach(id => {
      const c = byId(id);
      if (!c || !awake(c)) return;
      delete state.pending[id];
      const last = [...chat(c)].reverse().find(m => m.from === 'me');
      deliver(c, [her(c, WAKE), ...(last && !last.gift ? respond(c, last.text) : [])]);
    });
    save();
  }

  // ---------- Arama (VCALL: js/data/lines.js) ----------
  // Ücret dakika başında peşin düşer; bakiye yetmezse arama kapanır. Cevaplar beklemeden gelir (yazıyor / görüldü yok).
  // Görüntülü: tür kelimesi + gösterme komutu bir metin fotoğraf karesi açar; açıklık her 2 adımda bir artar (en fazla yakınlık seviyesi + 1).
  const VC = window.VCALL;
  let call = null;
  const mmss = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  function startCall(c, kind) {
    if (call) return;
    const cost = COST[kind], video = kind === 'video', label = video ? '📹 Görüntülü arama' : '📞 Sesli arama';
    const log = text => { const m = { from: 'sys', text, t: Date.now() }; chat(c).push(m); appendToOpen(c, m); save(); };
    if (!awake(c)) return log(`${label}: ${c.name} uyuyor, açmadı 😴`);
    if (state.coins < cost) return noCoins(cost);
    const neg = moodState(c).key === 'neg';
    if (neg || (video && aff(c) < VC.minAff[c.style])) {
      log(`${label}: ${c.name} açmadı`);
      deliver(c, [her(c, neg ? VC.busy : VC.shy)]);
      return;
    }
    spend(c, cost, kind);
    save();
    const maxLv = Math.min(3, phLevel(c).lv + 1);
    call = { c, kind, start: Date.now(), paid: 1, step: 0, seen: [] };
    const el = document.createElement('div');
    el.className = 'call' + (video ? ' video' : '');
    const first = video && (phMake(c, 'kiyafet', 1) || phMake(c, phPickKind(c, 1, true), 1));
    el.innerHTML = `
      <div class="call-top">
        <div class="call-who">${ava(c, 44, { dot: false, unread: false })}<span><b>${esc(c.name)}</b><small>${label} · <i id="callClock">00:00</i></small></span></div>
        <span class="coin-pill">🪙 <b class="coin-num">${fmt(state.coins)}</b><small> · ${cost}/dk</small></span>
      </div>
      <div class="call-stage" id="callStage">${video && first ? phCard(first) : `<div class="call-ava">${ava(c, 150, { dot: false, unread: false })}</div>`}</div>
      <div class="call-lines" id="callLines"></div>
      <form class="call-form" id="callForm">
        <input id="callInput" placeholder="${video ? 'Ne yapsın? (memelerini aç, kalçanı göster…)' : 'Konuş…'}" autocomplete="off" maxlength="300">
        <button class="send-btn" type="submit">${ICON_SEND}</button>
      </form>
      <button class="call-end" id="callEnd">📵 Kapat</button>`;
    app.appendChild(el);
    const lines = el.querySelector('#callLines'), input = el.querySelector('#callInput');
    const line = (cls, text) => {
      lines.insertAdjacentHTML('beforeend', `<div class="cl ${cls}">${esc(text)}</div>`);
      while (lines.children.length > 8) lines.firstElementChild.remove();
      lines.scrollTop = lines.scrollHeight;
    };
    const show = ph => { if (ph) { el.querySelector('#callStage').innerHTML = phCard(ph); call.seen.push(ph.key); } };
    const reply = out => setTimeout(() => {
      if (!call) return;
      limitBubbles(out.filter(m => !m.tph && !m.img)).forEach(m => line(m.from === 'scene' ? 'scene' : 'her', m.text));
      save();
    }, 350 + Math.random() * 450);
    reply([her(c, video ? VC.helloVideo : VC.hello)]);

    // Görüntülü komut: tür kelimesi + gösterme fiili
    function videoCmd(t) {
      const kinds = phKinds(t).filter(k => k !== 'ayna');
      if (!kinds.length || !(VC.showRe.test(t) || PH_ASK.test(t))) return null;
      const lv = Math.min(maxLv, 1 + Math.floor(call.step / 2));
      let kind = kinds[0], soft = false;
      if (phMin(kind, c) > lv) { kind = ({ vajina: 'ic', ciplak: 'ic', dus: 'kiyafet' })[kind] || phPickKind(c, lv, true); soft = true; }
      if (phMin(kind, c) > lv) kind = phPickKind(c, lv, true);
      show(phMake(c, kind, lv, { seen: call.seen }));
      call.step++;
      addAff(c, 1);
      moodShift(c, .03);
      return [her(c, soft ? VC.soft : VC.show)];
    }
    el.querySelector('#callForm').onsubmit = e => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      input.value = '';
      line('me', text);
      reply((video && videoCmd(lower(text))) || respond(c, text));
    };
    function end(why) {
      if (!call) return;
      clearInterval(call.timer);
      const sec = Math.floor((Date.now() - call.start) / 1000), paid = call.paid;
      call = null;
      el.remove();
      log(`${label} · ${mmss(sec)} · 🪙 ${paid * cost}${why ? ' · ' + why : ''}`);
      deliver(c, [her(c, VC.bye)]);
    }
    el.querySelector('#callEnd').onclick = () => end();
    call.timer = setInterval(() => {
      const sec = Math.floor((Date.now() - call.start) / 1000);
      el.querySelector('#callClock').textContent = mmss(sec);
      if (sec >= call.paid * 60) {
        if (!spend(c, cost, kind)) { toast('🪙 Coin bitti, arama kapandı'); return end('coin bitti'); }
        call.paid++;
        save();
      }
    }, 1000);
    input.focus();
  }

  // ---------- Akış ----------
  function feedPosts() {
    const day = new Date(); day.setHours(0, 0, 0, 0);
    return CHARACTERS.flatMap(c => {
      const a = album(c);
      return (c.posts || []).map((text, i) => {
        const key = `${c.id}:${i}`, h = hash(key);
        return { key, c, text, img: a.length ? a[(i + 1) % a.length] : null, t: day.getTime() + 8 * 3600e3 - (h % 60) * 3600e3, likes: 5 + h % 40 + Math.round(followers(c) * (.02 + (h % 50) / 1000)) };
      });
    }).filter(p => p.t < Date.now()).sort((a, b) => b.t - a.t);
  }

  function pageFeed() {
    const posts = feedPosts();
    view.innerHTML = `
      <div class="page-pad">
        <div class="top-bar"><h1 class="h-title">Akış</h1></div>
        ${posts.map(p => {
          const liked = state.likes[p.key];
          return `<div class="post">
            <a class="p-head" href="#/p/${p.c.id}">${ava(p.c, 44, { unread: false })}<div><b>${esc(p.c.name)}</b><small>📍 ${esc(p.c.city)} · ${ago(p.t)}</small></div></a>
            <p>${esc(p.text)}</p>
            ${p.img ? `<div class="p-img"><img src="${esc(p.img)}" alt="" loading="lazy" data-pic></div>` : ''}
            <div class="p-actions">
              <button class="${liked ? 'on' : ''}" data-like="${p.key}">${liked ? '❤️' : '🤍'} ${p.likes + (liked ? 1 : 0)}</button>
              <form data-cmt="${p.c.id}"><input placeholder="Yorum yaz…" maxlength="200"><button>Gönder</button></form>
            </div>
          </div>`;
        }).join('')}
      </div>`;
    view.querySelectorAll('[data-pic]').forEach(img => img.onclick = () => lightbox([img.getAttribute('src')]));
    view.querySelectorAll('[data-like]').forEach(b => b.onclick = () => {
      const k = b.dataset.like, c = byId(k.split(':')[0]);
      if (state.likes[k]) delete state.likes[k];
      else { state.likes[k] = true; addAff(c, 1); moodShift(c, .05); }
      save();
      pageFeed();
    });
    view.querySelectorAll('[data-cmt]').forEach(f => f.onsubmit = e => {
      e.preventDefault();
      const c = byId(f.dataset.cmt), inp = f.querySelector('input'), txt = inp.value.trim();
      if (!txt || send(c, txt) === false) return;
      inp.value = '';
      toast(`Yorumun ${c.name}'e iletildi 💬`);
    });
  }

  // ---------- Ben ----------
  function pageMe() {
    const totalEv = Object.values(state.stats).reduce((s, o) => s + Object.values(o).reduce((a, b) => a + b, 0), 0);
    const totalMsg = Object.values(state.chats).reduce((s, l) => s + l.filter(m => m.from === 'me').length, 0);
    const totalGift = Object.values(state.gifts).reduce((a, b) => a + b, 0);
    const best = [...CHARACTERS].sort((a, b) => aff(b) - aff(a)).slice(0, 3).filter(c => aff(c) > 0);
    view.innerHTML = `
      <div class="page-pad">
        <h1 class="h-title">Ben</h1>
        <div class="card">
          <div class="sec-title" style="margin-top:0">Adın</div>
          <input class="field" id="userName" value="${esc(state.user.name)}" maxlength="24">
          <div class="stats">
            <div><b>${Object.keys(state.chats).length}</b><span>Sohbet</span></div>
            <div><b>${totalMsg}</b><span>Mesaj</span></div>
            <div><b>${totalGift}</b><span>Hediye</span></div>
            <div><b>${totalEv}</b><span>Olay</span></div>
          </div>
        </div>
        <div class="card" style="margin-top:12px">
          <div class="sec-title" style="margin-top:0">Coin</div>
          <div class="info-row"><span>Bakiye</span><b>🪙 <span class="coin-num">${fmt(state.coins)}</span></b></div>
          <div class="lab-pair">
            <a class="btn pink" href="#/recharge">🪙 Coin yükle</a>
            <a class="btn ghost" href="#/coins">📜 Coin geçmişi</a>
          </div>
        </div>
        ${best.length ? `<div class="card" style="margin-top:12px"><div class="sec-title" style="margin-top:0">En yakınların</div>
          ${best.map(c => `<a class="row" href="#/c/${c.id}">${ava(c, 48)}<div class="info"><div class="name">${esc(c.name)} <small class="muted">${aff(c)}</small></div><div class="bar light"><i style="width:${aff(c)}%"></i></div></div></a>`).join('')}</div>` : ''}
        <a class="card lab-link" href="#/panel" style="margin-top:12px">
          <span class="em">${panelOpen() ? '🔓' : '🔒'}</span>
          <div class="txt"><b>Geliştirici paneli</b><small>Deney, Fotoğraf Deneyi, Kitaplık, Tüm Cevaplar · şifreli</small></div>
        </a>
        <div class="card" style="margin-top:12px">
          <div class="sec-title" style="margin-top:0">Hesap</div>
          <div class="info-row"><span>Kullanıcı adı</span><b>@${esc(account ? account.username : '-')}</b></div>
          ${account && account.age ? `<div class="info-row"><span>Yaş</span><b>${account.age}</b></div>` : ''}
          ${account && account.city ? `<div class="info-row"><span>Şehir</span><b>${esc(account.city)}</b></div>` : ''}
          <div class="lab-pair">
            <button class="btn ghost" id="aboutBtn">ℹ️ Hakkımızda</button>
            <button class="btn ghost" id="logoutBtn">🚪 Çıkış yap</button>
          </div>
        </div>
        <button class="btn ghost block danger-btn" id="resetBtn" style="margin-top:16px">Tüm verileri sıfırla</button>
      </div>`;
    $('#userName').onchange = e => {
      state.user.name = e.target.value.trim() || 'Sen';
      if (account) { account.name = state.user.name; saveAcc(); }
      save(); toast('Kaydedildi');
    };
    $('#aboutBtn').onclick = () => sheet(`<div class="sheet-head"><b>ℹ️ Hakkımızda</b></div>${aboutHtml()}`);
    $('#logoutBtn').onclick = () => { save(); accDb.cur = null; saveAcc(); location.hash = '#/home'; location.reload(); };
    $('#resetBtn').onclick = () => {
      if (!confirm('Tüm sohbetler, coinler ve yakınlıklar silinsin mi?')) return;
      state = defaults();
      state.lab = labDefaults();
      lab.st = defaults();
      save();
      updateBadge();
      pageMe();
    };
  }

  // ---------- Yükleme (simülasyon) ----------
  const BACK = href => `<a class="icon-btn" href="${href}" aria-label="Geri">${ICON_BACK}</a>`;
  function pageRecharge() {
    view.innerHTML = `
      <div class="eco recharge">
        <div class="eco-head">${BACK('#/me')}<h1>Yükleme</h1><a class="head-link" href="#/coins">Coin Geçmişi</a></div>
        <div class="balance-card">
          <small>Coin Bakiyesi</small>
          <span class="where">📍 Türkiye ›</span>
          <b class="coin-num">${fmt(state.coins)}</b>
          <span class="big-coin">🪙</span>
        </div>
        <div class="price-strip"><span>💬</span>Mesaj ${COST.msg} · 📞 ${COST.voice}/dk · 📹 ${COST.video}/dk</div>
        <div class="packs">
          ${RECHARGE_PACKS.map((p, i) => `
            <button class="pack" data-pack="${i}">
              ${p.bonus ? `<em>+${fmt(p.bonus)}</em>` : ''}
              <b>${fmt(p.coins)}</b>
              <span class="big-coin sm">🪙</span>
              <span class="price">${tl(packCost(p))}</span>
            </button>`).join('')}
        </div>
        <button class="purse" id="purse" type="button" aria-label="Cüzdanı aç">
          <span class="purse-flap"></span>
          <small>👛 Cüzdanım</small>
          <b id="purseVal">${tl(W().purse)}</b>
          <span class="purse-hint">Cüzdanı aç ›</span>
          <span class="purse-spent">Toplam harcama <b>${tl(W().purseSpent)}</b></span>
        </button>
      </div>`;
    const markPacks = () => view.querySelectorAll('[data-pack]').forEach(b => b.classList.toggle('short', W().purse < packCost(RECHARGE_PACKS[+b.dataset.pack])));
    markPacks();
    $('#purse').onclick = () => walletSheet(() => { const v = $('#purseVal'); if (v) v.textContent = tl(W().purse); markPacks(); });
    view.querySelectorAll('[data-pack]').forEach(b => b.onclick = () => buySheet(RECHARGE_PACKS[+b.dataset.pack]));
  }

  // Cüzdan menüsü (tam ekran): dokundukça para eklenir. onChange: bakiye değişince
  function walletSheet(onChange) {
    const bg = sheet(`
      <div class="ws-top"><button class="icon-btn" id="wsClose" aria-label="Kapat">${ICON_BACK}</button><b>👛 Cüzdanım</b><span></span></div>
      <div class="wallet-sheet">
        <b class="ws-bal" id="wsBal"></b>
        <div class="ws-row"><span>Toplam harcama</span><b id="wsSpent"></b></div>
        <button class="ws-tap" id="wsTap" type="button"><span class="ws-coin">₺</span><b id="wsRate"></b><small id="wsHint"></small></button>
        <div class="ws-note" id="wsNote"></div>
        <div class="ws-bonus" id="wsBonus"></div>
        <div class="ws-limits" id="wsLimits"></div>
        <div class="ws-ups"><div class="ws-ups-h">⚡ Gelişimler</div><div id="wsUps"></div></div>
      </div>`);
    const el = bg.firstElementChild;
    el.classList.add('full');
    el.querySelector('.grip').remove();
    const q = s => el.querySelector(s);
    q('#wsClose').onclick = closeSheet;
    const mm = ms => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
    function upCard(id) {
      const u = upgradeInfo(id), i = tapInfo();
      const val = m => id === 'rate' ? tl(Math.round(i.after / u.now * m)) + ' / dokunuş' : `${i.limits.map(l => Math.round(l.max / u.now * m)).join(' · ')} dokunuş`;
      return `<div class="ws-up">
        <span class="ws-up-ic">${u.icon}</span>
        <div class="ws-up-tx"><b>${u.name} <small>Sv.${u.lv}/${u.max}</small></b>
          <small>${u.next ? `${val(u.now)} → <em>${val(u.next)}</em>` : `${val(u.now)} · en üst seviye`}</small>
          <div class="bar"><i style="width:${u.lv / u.max * 100}%"></i></div></div>
        <button class="btn sm pink" data-up="${id}" ${u.cost == null || W().purse < u.cost ? 'disabled' : ''}>${u.cost == null ? 'MAX' : tl(u.cost)}</button>
      </div>`;
    }
    q('#wsUps').onclick = e => {
      const b = e.target.closest('[data-up]');
      if (!b) return;
      const r = buyUpgrade(b.dataset.up);
      if (!r.ok) return toast(r.reason === 'max' ? 'Zaten en üst seviyede' : '😕 Cüzdanda yeterli para yok');
      burst('⚡', 12);
      toast(`${r.info.icon} ${r.info.name} Sv.${r.info.lv}`);
      if (onChange) onChange();
      draw();
    };
    function draw() {
      const i = tapInfo();
      q('#wsBal').textContent = tl(W().purse);
      q('#wsSpent').textContent = tl(W().purseSpent);
      q('#wsRate').textContent = i.wait ? 'Sınır doldu' : `+${tl(i.rate)}`;
      q('#wsHint').textContent = i.wait ? `${mm(i.wait)} sonra tekrar` : 'dokun';
      q('#wsTap').disabled = !!i.wait;
      q('#wsTap').classList.toggle('slow', i.slowed);
      q('#wsNote').textContent = i.slowed ? `Çok hızlı dokunuyorsun, miktar düştü (normalde ${tl(i.base)}). Yavaşlayınca toparlanır.` : '';
      q('#wsBonus').innerHTML = i.bonusLeft
        ? `🎁 Açılış katkısı: ${i.bonusLeft} dokunuş daha ${tl(i.first)}, sonra ${tl(i.after)}<div class="bar"><i style="width:${(1 - i.bonusLeft / i.bonusTotal) * 100}%"></i></div>`
        : '';
      q('#wsLimits').innerHTML = i.limits.map(l => `<div class="ws-lim ${l.used >= l.max ? 'full' : ''}">
          <span>${l.min} dk</span><div class="bar"><i style="width:${Math.min(100, l.used / l.max * 100)}%"></i></div>
          <em>${l.used >= l.max ? mm(l.resetIn) : `${l.used}/${l.max}`}</em></div>`).join('');
      // her saniye çiziliyor: değişmediyse dokunma (düğmeye basarken yenilenmesin)
      const ups = Object.keys(TAP_UPGRADES).map(upCard).join('');
      if (q('#wsUps').dataset.html !== ups) { q('#wsUps').innerHTML = ups; q('#wsUps').dataset.html = ups; }
    }
    q('#wsTap').onclick = e => {
      const r = tapPurse();
      if (r.ok) {
        const f = document.createElement('i');
        f.className = 'purse-plus';
        f.textContent = `+${tl(r.amount)}`;
        const rect = e.currentTarget.getBoundingClientRect();
        f.style.left = `${(e.clientX - rect.left) || rect.width / 2}px`;
        e.currentTarget.appendChild(f);
        setTimeout(() => f.remove(), 700);
        if (onChange) onChange();
      }
      draw();
    };
    draw();
    const timer = setInterval(() => { if (!document.body.contains(el)) { clearInterval(timer); if (onChange) onChange(); return; } draw(); }, 1000);
  }

  // Paket al: cüzdandan öde
  function buySheet(p) {
    const total = p.coins + (p.bonus || 0), cost = packCost(p), have = W().purse, ok = have >= cost;
    const bg = sheet(`
      <h3 class="pay-h">Cüzdandan öde</h3>
      <div class="pay-coins"><span class="big-coin">🪙</span><b>${fmt(total)}</b>${p.bonus ? `<small>${fmt(p.coins)} + ${fmt(p.bonus)} bonus</small>` : ''}</div>
      <div class="pay-row"><span>Tutar</span><b>${tl(cost)}</b></div>
      <div class="pay-row"><span>👛 Cüzdan bakiyesi</span><b>${tl(have)}</b></div>
      <div class="pay-row"><span>${ok ? 'Ödeme sonrası' : 'Eksik'}</span><b class="${ok ? '' : 'minus'}">${tl(Math.abs(have - cost))}</b></div>
      ${ok ? '' : '<p class="demo-note">Cüzdanda yeterli para yok. Yükleme ekranında cüzdana dokunarak para ekle.</p>'}
      <button class="btn pink block" id="payBtn" ${ok ? '' : 'disabled'}>${ok ? 'Öde' : 'Yetersiz bakiye'}</button>`);
    bg.querySelector('#payBtn').onclick = e => {
      const b = e.currentTarget;
      b.disabled = true;
      b.innerHTML = '<span class="spinner"></span> İşleniyor…';
      setTimeout(() => {
        closeSheet();
        if (!buyPack(p)) return toast('😕 Cüzdanda yeterli para yok');
        burst('🪙', 22);
        toast(`🪙 +${fmt(total)} coin yüklendi`);
        if (location.hash === '#/recharge') pageRecharge();
      }, 900);
    };
  }

  // Özet (son 7 gün, harcama günlüğü state.lab.log'dan), nereye gittiği, kime gittiği; hareketler gün gün ve günün neti
  function pageCoins() {
    const h = W().history, now = Date.now();
    const sign = n => (n > 0 ? '+' : n < 0 ? '−' : '') + fmt(Math.abs(n));
    const week = state.lab.log.filter(x => now - x.t < 7 * DAY);
    const spent7 = week.reduce((a, x) => a + x.n, 0);
    const today0 = new Date().setHours(0, 0, 0, 0);
    const spentToday = week.filter(x => x.t >= today0).reduce((a, x) => a + x.n, 0);
    const loaded7 = h.filter(x => x.amount > 0 && now - x.t < 7 * DAY).reduce((a, x) => a + x.amount, 0);
    const byKind = {};
    week.forEach(x => { byKind[x.kind] = (byKind[x.kind] || 0) + x.n; });
    const kinds = Object.entries(byKind).sort((a, b) => b[1] - a[1]);
    const KIND_ICON = { msg: '💬', gift: '🎁', rel: '💞', voice: '📞', video: '📹' };
    const top = Object.entries(state.spentBy).map(([id, n]) => [byId(id), n]).filter(([c, n]) => c && n > 0).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const bars = (rows, max) => rows.map(([label, n]) => `
      <div class="spend-row"><span>${label}</span><div class="bar light"><i style="width:${Math.max(3, n / max * 100)}%"></i></div><b>${fmt(n)}</b></div>`).join('');
    const dayLabel = t => { const d = new Date(t).setHours(0, 0, 0, 0); return d === today0 ? 'Bugün' : d === today0 - DAY ? 'Dün' : new Date(t).toLocaleDateString('tr', { day: 'numeric', month: 'long', weekday: 'long' }); };
    const days = [];
    h.forEach(x => { const k = new Date(x.t).toDateString(); if (!days.length || days[days.length - 1].k !== k) days.push({ k, t: x.t, items: [] }); days[days.length - 1].items.push(x); });
    view.innerHTML = `
      <div class="eco light-page">
        <div class="eco-head">${BACK('#/recharge')}<h1>Coin Geçmişi</h1><span></span></div>
        <div class="card spend-sum" style="margin:0 16px 12px">
          <div class="spend-big"><small>Son 7 günde harcanan</small><b class="minus">−${fmt(spent7)}</b><i class="cost-eq">≈ ${msgWord(spent7)}</i></div>
          <div class="spend-mini">
            <div><small>Bugün</small><b>−${fmt(spentToday)}</b></div>
            <div><small>7 günde yüklenen</small><b>+${fmt(loaded7)}</b></div>
            <div><small>Bakiye</small><b>${fmt(state.coins)}</b><i class="cost-eq">≈ ${msgWord(state.coins)}</i></div>
          </div>
          ${kinds.length ? `<div class="sec-title">Nereye gitti <small class="muted">7 gün</small></div>${bars(kinds.map(([k, n]) => [`${KIND_ICON[k] || '🪙'} ${SPEND_LABEL[k] || k}`, n]), kinds[0][1])}` : ''}
          ${top.length ? `<div class="sec-title">Kime gitti <small class="muted">toplam</small></div>${bars(top.map(([c, n]) => [esc(c.name), n]), top[0][1])}` : ''}
        </div>
        <div class="card" style="margin:0 16px">
          ${days.length ? days.map(d => {
            const net = d.items.reduce((a, x) => a + x.amount, 0);
            return `<div class="hist-day"><b>${dayLabel(d.t)}</b><span class="${net >= 0 ? 'plus' : 'minus'}">net ${sign(net)}</span></div>` + d.items.map(x => `
            <div class="hist">
              <div><b>${esc(x.reason)}</b><small>${new Date(x.t).toLocaleTimeString('tr', { hour: '2-digit', minute: '2-digit' })}${x.amount < 0 ? ` · ≈ ${msgWord(-x.amount)}` : ''}</small></div>
              <span class="${x.amount >= 0 ? 'plus' : 'minus'}">${sign(x.amount)}</span>
            </div>`).join('');
          }).join('') : '<div class="empty">Henüz hareket yok</div>'}
        </div>
      </div>`;
  }

  // ---------- Geliştirici paneli (şifreli) ----------
  // Uygulamayı laboratuvara çeviren sayfalar (Deney, Fotoğraf Deneyi, Kitaplık, Tüm Cevaplar, yeni karakter) şifreyle ayrı tutulur.
  // Şifre bu cihazda (localStorage) özetlenmiş olarak saklanır; açılış bu oturum için geçerli (sessionStorage). Gerçek bir güvenlik değil, perde.
  const PANEL_KEY = 'bq-panel', PANEL_OPEN = 'bq-panel-open';
  const PANEL_PAGES = ['lab', 'fotolab', 'kitap', 'cevaplar'];
  const passHash = s => { let h = 2166136261; for (const ch of 'bq|' + s) h = Math.imul(h ^ ch.codePointAt(0), 16777619); return (h >>> 0).toString(36); };
  const panelOpen = () => sessionStorage.getItem(PANEL_OPEN) === '1';
  function pagePanel() {
    const hasPass = !!localStorage.getItem(PANEL_KEY), open = panelOpen();
    const head = `<div class="bk-top"><a class="icon-btn dark" href="#/me">${ICON_BACK}</a><h1 class="h-title">${open ? '🔓' : '🔒'} Geliştirici paneli</h1></div>`;
    if (!open) {
      view.innerHTML = `<div class="page-pad">${head}
        <div class="card">
          <p class="hint" style="margin-top:0">Deney, Fotoğraf Deneyi, Kitaplık ve Tüm Cevaplar uygulamayı bir laboratuvara çevirir: bütün kurallar, cümleler ve gizli özellikler (dürüstlük, aldatma…) görünür. Bu yüzden şifreyle ayrı tutulur.</p>
          <form id="panelForm">
            <input class="field" type="password" name="p" placeholder="${hasPass ? 'Şifre' : 'Yeni şifre (en az 4 karakter)'}" autocomplete="off">
            ${hasPass ? '' : '<input class="field" type="password" name="p2" placeholder="Yeni şifre (tekrar)" autocomplete="off" style="margin-top:8px">'}
            <button class="btn pink block" style="margin-top:10px">${hasPass ? 'Aç' : 'Şifre belirle ve aç'}</button>
          </form>
          <div id="panelErr"></div>
        </div></div>`;
      const f = $('#panelForm'), err = m => { $('#panelErr').innerHTML = `<div class="auth-err">${m}</div>`; };
      f.p.focus();
      f.onsubmit = e => {
        e.preventDefault();
        const p = f.p.value;
        if (hasPass) { if (passHash(p) !== localStorage.getItem(PANEL_KEY)) return err('Şifre yanlış.'); }
        else {
          if (p.length < 4) return err('Şifre en az 4 karakter olmalı.');
          if (p !== f.p2.value) return err('Şifreler aynı değil.');
          localStorage.setItem(PANEL_KEY, passHash(p));
        }
        sessionStorage.setItem(PANEL_OPEN, '1');
        pagePanel();
      };
      return;
    }
    view.innerHTML = `<div class="page-pad">${head}
      <a class="card lab-link" href="#/lab">
        <span class="em">🧪</span>
        <div class="txt"><b>Deney</b><small>Test sohbeti: bütün olayları, soruları ve cevapları dene. Gerçek sohbetlere dokunmaz.</small></div>
        <span class="coin-pill">🪙 ${state.coins}</span>
      </a>
      <a class="card lab-link" href="#/fotolab" style="margin-top:10px">
        <span class="em">📸</span>
        <div class="txt"><b>Fotoğraf Deneyi</b><small>Metin fotoğrafları dene: karakter, tür, seviye ve mekan seç.</small></div>
      </a>
      <div class="lab-pair">
        <a class="card lab-link" href="#/cevaplar"><span class="em">📜</span><div class="txt"><b>Tüm Cevaplar</b><small>Her kural, şart ve cümle</small></div></a>
        <a class="card lab-link" href="#/kitap"><span class="em">📚</span><div class="txt"><b>Kitaplık</b><small>Sistemler nasıl çalışır</small></div></a>
      </div>
      <details class="card panel-fold" style="margin-top:10px">
        <summary><b>⌨️ Komutlar</b><small>Olayları başlatan ve sürdüren yazılar</small></summary>
        <p class="hint">Olaylar sadece <b>anlatımla</b> başlar: ne yaptığını yaz. “Doggy yapalım mı?” gibi sorarsan ya da onun teklifine “evet” dersen o ne yaptığını anlatarak olayı kendisi başlatır (creampie/yüzüne gibi bitirişlerde seni davet eder). Yakınlık şartı yok; sadece yorgun/gerginse reddeder (davet ettiyse reddetmez).</p>
        ${EVENTS.map(ev => `<div class="info-row"><span>${ev.emoji} ${ev.label}</span><b>“${esc(ev.act || ev.say)}”</b></div>`).join('')}
        <p class="hint">Olaydan sonraki ${TEMPO.turns} mesajda ${TEMPO.kinds.map(k => `“${k.ex}”`).join(', ')} yazarsan aynı olay sürer. Creampie'den sonra “${CP.kal.ex}”, “${CP.tekrar.ex}”; içindeyken “${CP.cikar.ex}” sahneyi bitirir.</p>
        <p class="hint">Olay sürerken de anlatmaya devam et (“bacaklarını omzuma alıyorum”, “saçlarını çekiyorum”, “ağzına verdim emiyorsun”): hangi olaya uyduğunu anlayıp tepki verir, ayrıntılara (saç, şaplak, boyun…) ayrıca karşılık verir, başka bir olaya geçtiysen onu başlatır. Kendisi gelebilir, boşalmanı isteyebilir; “boşalmak üzereyim” dersen tercihine göre yer söyler ya da “dayan” der, “boşaldım (içine / ağzına / üstüne)” sahneyi bitirir.</p>
        <p class="hint">Her karakterin acı katsayısı var: sert tempo acıyı artırır, cevapları acıya göre değişir. Yüksek tempoda “çıkar” isteyebilir; devam edebilirsin ama acı dayanılmazsa sahneyi kendisi bitirir.</p>
        <p class="hint">Yaş, şehir, göğüs, kalça, boy, meslek, hobi, “kendini anlat”, “fotoğraf at”, “beni hatırlıyor musun” gibi şeyler de cevaplanır. İltifat, hediye ve beğeni yakınlığı artırır, hakaret düşürür.</p>
      </details>
      <details class="card panel-fold" style="margin-top:10px">
        <summary><b>💗 Sevdikleri</b><small>Karakterlerin sevdiği ve sevmediği olaylar</small></summary>
        ${CHARACTERS.map(c => {
          const evs = ids => ids.map(id => EVENTS.find(e => e.id === id)).filter(Boolean).map(e => `${e.emoji} ${e.label}`).join(', ') || '—';
          return `<a class="like-row" href="#/p/${c.id}">${ava(c, 36, { dot: false, unread: false })}<div><b>${esc(c.name)}</b>
            <small><i class="like">sever</i> ${evs(c.likes)}</small><small><i class="hate">sevmez</i> ${evs(c.dislikes)}</small></div></a>`;
        }).join('')}
      </details>
      <button class="btn ghost block" id="rerollBtn" style="margin-top:16px">🎲 Yeni karakterler üret</button>
      <div class="lab-pair">
        <button class="btn ghost" id="panelPass">🔑 Şifreyi değiştir</button>
        <button class="btn ghost" id="panelLock">🔒 Kilitle</button>
      </div></div>`;
    $('#panelLock').onclick = () => { sessionStorage.removeItem(PANEL_OPEN); pagePanel(); };
    $('#panelPass').onclick = () => {
      const s = sheet(`<div class="sheet-head"><b>🔑 Şifreyi değiştir</b></div><form id="passForm">
        <input class="field" type="password" name="old" placeholder="Eski şifre"><input class="field" type="password" name="p" placeholder="Yeni şifre" style="margin-top:8px">
        <button class="btn pink block" style="margin-top:10px">Kaydet</button></form><div id="passErr"></div>`);
      const f = s.querySelector('#passForm');
      f.onsubmit = e => {
        e.preventDefault();
        const bad = passHash(f.old.value) !== localStorage.getItem(PANEL_KEY) ? 'Eski şifre yanlış.' : f.p.value.length < 4 ? 'Şifre en az 4 karakter olmalı.' : '';
        if (bad) { s.querySelector('#passErr').innerHTML = `<div class="auth-err">${bad}</div>`; return; }
        localStorage.setItem(PANEL_KEY, passHash(f.p.value));
        closeSheet();
        toast('Şifre değişti');
      };
    };
    $('#rerollBtn').onclick = () => {
      if (!confirm('Karakterler rastgele yeniden üretilsin mi? Bütün sohbetler ve yakınlıklar silinir (coin bakiyesi kalır).')) return;
      PER_CHAR.forEach(k => { state[k] = {}; });
      state.pinned = [];
      save();
      newCharSeed();
      location.reload();
    };
  }

  // ---------- Deney: test sohbeti ----------
  // Kendi geçici durumunda çalışır (kaydedilmez); gerçek sohbet, yakınlık ve coinlere dokunmaz.
  const LAB_TESTS = [
    ['Olaylar (anlatım)', EVENTS.map(e => e.act)],
    ['Açık istek (o anlatıp başlatır)', ['Doggy yapalım mı?', 'Anal denemek ister misin?', 'Beni emzirir misin?', 'Seni yalayayım mı?', 'saçlarını çekiyorum']],
    ['Tempo (olaydan sonra)', ['Üstündeyim, içine girdim', ...TEMPO.kinds.map(k => k.ex)]],
    ['Creampie ve sonrası', ['Üstündeyim, içine girdim', 'içine boşaldım', CP.kal.ex, CP.tekrar.ex, 'ikinci tur', 'bir tur daha', CP.cikar.ex]],
    ['Acı ve çıkar isteği', ['Götüne yavaşça giriyorum', 'daha sert', 'daha sert', 'çıkarmam, devam', 'yavaş yavaş', 'evet']],
    ['Anlatım (olay sürerken)', ['Şu an üstündeyim, içine girdim köklüyorum ah', 'bacaklarını omzuma alıp sonuna kadar giriyorum', 'saçlarını çekip arkandan köklüyorum', 'kalçana şaplak atıyorum', 'kucağıma oturdun, zıplıyorsun', 'ağzına verdim emiyorsun', 'göğüslerini emiyorum', 'bacaklarının arasına gömülüp seni yalıyorum', 'boşalmak üzereyim', 'boşalmak üzereyim', 'boşaldım']],
    ['Boşalma ve hamilelik', ['nereye boşalayım?', 'korunuyor musun?', 'hamile kalmanı istiyorum', 'korunmayı bırak', 'Üstündeyim, içine girdim', 'daha sert köklüyorum', 'boşalmak üzereyim', 'içine boşaldım', 'çıkarıyorum', 'hamile misin?']],
    ['Tecrübe ve sadakat', ['benden önce kaç kişiyle oldun?', 'bakire misin?', 'başkasıyla yattın mı?', 'benden sonra başkasıyla yattın mı?', 'ben yokken ne yaptın?', 'beni aldattın mı?']],
    ...Object.entries(Q_CATS).map(([k, v]) => [v[0] + ' ' + v[1], QUESTIONS.filter(q => q.cat === k).map(q => q.ex)]),
    ['Hitap ve teklif', ['aşkımmm', 'canım', 'bebeğim 💕', 'evet', 'hayır']],
    ['Hafıza', ['adım Can', 'İzmirliyim', '25 yaşındayım', 'mühendis olarak çalışıyorum', 'kahve severim', 'beni hatırlıyor musun']],
    ['Fotoğraf', ['fotoğrafını atar mısın', 'aynada selfie at', 'göğüs fotoğrafı at', 'kalça fotoğrafı gönder', 'çıplak fotoğraf at', 'duş fotoğrafı at']],
    ['Diğer', ['bugün hava sıcak', 'hmm']],
    ['Engel', ['16 yaşındayım']]
  ];
  const MOOD_PRESET = { normal: { v: .1, e: 85 }, mutlu: { v: .6, e: 85 }, gergin: { v: -.7, e: 85 }, yorgun: { v: .1, e: 10 } };
  const STYLES = Object.fromEntries(Object.entries(PERSONAS).map(([k, v]) => [k, v.label]));
  const lab = { id: CHARACTERS[0].id, style: '', want: '', sleep: false, st: defaults(), tryText: '', nat: {} };
  function labRun(fn) { const real = state; state = lab.st; try { return fn(); } finally { state = real; } }
  // Doğa seçimleri (tecrübe, boşalma, hamilelik, dürüstlük) karakterin kendisini ezer; aldatma ihtimali tecrübeden yeniden hesaplanır
  const LAB_NAT = { exp: ['Tecrübe', NT.exp], cum: ['Boşalma', NT.cum], preg: ['Hamilelik', NT.preg], honest: ['Dürüstlük', NT.honest] };
  const labChar = () => {
    const c = byId(lab.id), n = lab.nat, style = lab.style || c.style, exp = n.exp || c.exp;
    const cheat = n.exp || lab.style ? +(NT.exp[exp].cheat * (style === 'horny' ? 1.5 : 1)).toFixed(2) : c.cheat;
    const cum = n.cum || c.cum, preg = n.preg || c.preg;
    return { ...c, style, want: lab.want || c.want, forceSleep: lab.sleep, exp, cheat, cum, preg, honest: n.honest || c.honest, ...natureLikes({ ...c, exp, cum, preg }) };
  };

  function labPush(c, list) {
    labRun(() => chat(c).push(...list.map(m => ({ ...m, t: Date.now() }))));
  }

  function labSend(text) {
    text = text.trim();
    if (!text) return;
    const c = labChar();
    labPush(c, [{ from: 'me', text }]);
    if (lab.sleep) {
      labRun(() => { state.pending[c.id] = true; });
      labPush(c, [{ from: 'sys', text: `😴 ${c.name} uyuyor. “Uyandır” ile cevabını gör.`, dbg: true }]);
    } else {
      const out = labRun(() => respond(c, text));
      labPush(c, [...out, { from: 'sys', text: '⚙ ' + lastSrc, dbg: true }]);
    }
    labDraw();
  }

  function labDraw() {
    const c = labChar();
    const msgs = labRun(() => chat(c).slice());
    const box = $('#msgs');
    box.innerHTML = msgs.map((m, i) => (m.dbg ? `<div class="sys dbg">${esc(m.text)}</div>` : msgHtml(m, c, msgs[i - 1], false))).join('')
      || '<div class="sys">Bir şey yaz ya da 🧪 Testler\'den seç.</div>';
    box.scrollTop = box.scrollHeight;
    const a = labRun(() => aff(c)), ms = labRun(() => moodState(c)), mm = labRun(() => ({ ...mem(c) })), en = labRun(() => Math.round(mood(c).e));
    const wait = labRun(() => [
      state.asked[c.id] && 'soru=' + state.asked[c.id], state.offer[c.id] && 'teklif=' + state.offer[c.id],
      state.tempo[c.id] && (tp => `tempo=${tp.ev} (${tp.n}) acı=${tp.pain || 0}/×${c.pain || 1}${tp.round ? ' tur=' + tp.round : ''} haz=${tp.heat || 0}${tp.came ? ' o-geldi' : ''}${tp.held ? ' dayan-dedi' : ''}${tp.want ? ' istediği=' + tp.want : ''}${tp.pull ? ' çıkar-istedi' : ''}${tp.offer ? ' teklif=' + tp.offer : ''}`)(state.tempo[c.id]), state.quiet[c.id] && 'sessiz',
      state.wish[c.id] && `hediye isteği=${state.wish[c.id].g} (${state.wish[c.id].n})`, state.sulk[c.id] && 'küs=' + state.sulk[c.id], state.phCredit[c.id] && 'foto hakkı=' + state.phCredit[c.id],
      unanswered(c) && 'cevapsız=' + unanswered(c)
    ].filter(Boolean).join(', '));
    const nat = labRun(() => {
      const ch = cheatsOf(c), k = ikna(c);
      return `doğa: ${NT.exp[expOf(c)].label}, boşalma=${c.cum}, ${c.preg}${c.preg === 'korunuyor' ? ` (ikna ${k.ok ? 'oldu' : k.n + ' deneme'})` : ''}` +
        `${state.preg[c.id] ? ' · hamile=' + state.preg[c.id] : ''}, ${NT.honest[c.honest].label.toLocaleLowerCase('tr')}, aldatma %${Math.round(c.cheat * 100)}` +
        `${ch.length ? ` · aldattı ${ch.length} (${ch.filter(x => !x.told).length} gizli)` : ''} · ün ${fameOf(c)[1]} (${kNum(followers(c))} takipçi, ${giftsGot(c)} hediye)`;
    });
    $('#labAff').value = a;
    $('#labAffNum').textContent = a;
    $('#labStatus').textContent = `${ms.em} ${ms.label} · enerji %${en} · hafıza: ${Object.entries(mm).map(([k, v]) => `${k}=${Array.isArray(v) ? v.join('/') : v}`).join(', ') || 'boş'}${wait ? ' · bekleyen: ' + wait : ''} · ${nat}`;
  }

  function pageLab() {
    const c = labChar();
    view.innerHTML = `
      <div class="chat">
        <div class="chat-head">
          <a class="icon-btn" href="#/panel">${ICON_BACK}</a>
          <div class="who">${ava(c, 40, { dot: false, unread: false })}<span><b>🧪 Deney</b><small>test sohbeti · kaydedilmez</small></span></div>
          <button class="icon-btn" id="labAll" title="Tüm cevaplar">📜</button>
        </div>
        <div class="lab-ctrl">
          <div class="lc-row">
            <select id="labChar">${CHARACTERS.map(x => `<option value="${x.id}"${x.id === lab.id ? ' selected' : ''}>${esc(x.name)} (${STYLES[x.style]})</option>`).join('')}</select>
            <select id="labStyle"><option value="">Kendi tonu</option>${Object.entries(STYLES).map(([k, v]) => `<option value="${k}"${k === lab.style ? ' selected' : ''}>${v}</option>`).join('')}</select>
            <select id="labMood">${Object.keys(MOOD_PRESET).map(k => `<option value="${k}">${cap(k)}</option>`).join('')}</select>
            <select id="labWant"><option value="">Kendi hediyesi</option>${Object.entries(WANT).map(([k, v]) => `<option value="${k}"${k === lab.want ? ' selected' : ''}>${v.icon} ${v.label}</option>`).join('')}</select>
          </div>
          <div class="lc-row">${Object.entries(LAB_NAT).map(([f, [n, src]]) => `<select data-nat="${f}"><option value="">${n}: kendi</option>${Object.entries(src).map(([k, v]) => `<option value="${k}"${k === lab.nat[f] ? ' selected' : ''}>${v.icon} ${v.label}</option>`).join('')}</select>`).join('')}</div>
          <div class="lc-row">
            <span>💗</span><input type="range" id="labAff" min="0" max="100"><b id="labAffNum"></b>
            <label class="lc-sleep"><input type="checkbox" id="labSleep"${lab.sleep ? ' checked' : ''}> 😴</label>
          </div>
          <div class="lc-row btns">
            <button id="labTests">🧪 Testler</button>
            <button id="labWake">☀️ Uyandır</button>
            <button id="labMem">🧠 Hafızayı sil</button>
            <button id="labClear">🗑️ Temizle</button>
            <button id="labOpen">📩 O yazsın</button>
          </div>
          <div class="lc-status" id="labStatus"></div>
        </div>
        <div class="msgs" id="msgs"></div>
        <form class="composer" id="composer">
          <input id="msgInput" placeholder="Test mesajı yaz…" autocomplete="off" maxlength="300">
          <button class="send-btn" type="submit">${ICON_SEND}</button>
        </form>
      </div>`;

    const input = $('#msgInput');
    $('#composer').onsubmit = e => { e.preventDefault(); labSend(input.value); input.value = ''; input.focus(); };
    $('#labChar').onchange = e => { lab.id = e.target.value; pageLab(); };
    $('#labStyle').onchange = e => { lab.style = e.target.value; labDraw(); };
    $('#labWant').onchange = e => { lab.want = e.target.value; labDraw(); };
    view.querySelectorAll('[data-nat]').forEach(s => s.onchange = () => { lab.nat[s.dataset.nat] = s.value; labDraw(); });
    $('#labMood').onchange = e => { const p = MOOD_PRESET[e.target.value]; labRun(() => { state.mood[c.id] = { ...p, t: Date.now() }; }); labDraw(); };
    $('#labAff').oninput = e => { labRun(() => { state.aff[c.id] = +e.target.value; }); $('#labAffNum').textContent = e.target.value; };
    $('#labSleep').onchange = e => { lab.sleep = e.target.checked; labDraw(); };
    $('#labWake').onclick = () => {
      lab.sleep = false;
      $('#labSleep').checked = false;
      const cc = labChar();
      const last = labRun(() => [...chat(cc)].reverse().find(m => m.from === 'me'));
      const out = labRun(() => [her(cc, WAKE), ...(last ? respond(cc, last.text) : [])]);
      labPush(cc, [...out, { from: 'sys', text: '⚙ uyanma · ' + (last ? lastSrc : 'bekleyen mesaj yok'), dbg: true }]);
      labDraw();
    };
    $('#labMem').onclick = () => { labRun(() => { delete state.mem[c.id]; delete state.asked[c.id]; }); toast('Hafıza silindi'); labDraw(); };
    $('#labClear').onclick = () => { labRun(() => { ['chats', 'wish', 'sulk', 'tempo', 'offer', 'ikna', 'cheats', 'preg', 'devirg'].forEach(k => delete state[k][c.id]); }); labDraw(); };
    $('#labTests').onclick = labTestSheet;
    $('#labOpen').onclick = labIncomingSheet;
    $('#labAll').onclick = () => { location.hash = '#/cevaplar'; };
    labDraw();
    if (lab.tryText) { const t = lab.tryText; lab.tryText = ''; labSend(t); }
  }

  // "O yazsın": karakterin kendiliğinden atabileceği her mesaj türü
  function labIncomingSheet() {
    const asks = Object.entries(OPENERS).flatMap(([tier, list]) => list.map((o, i) => [tier, i, o]).filter(([, , o]) => o.ask));
    const s = sheet(`
      <div class="sheet-head"><b>📩 O yazsın</b></div>
      <div class="sec-title">Giriş mesajı</div>
      <div class="test-chips"><button data-k="open">🎲 Kişiliğine göre</button><button data-k="open" data-tier="romantik">💞 Romantik</button><button data-k="open" data-tier="notr">🙂 Nötr</button><button data-k="open" data-tier="erotik">🔥 Erotik</button></div>
      <div class="sec-title">Giriş soruları <small class="muted">sıradaki mesajın cevap sayılır</small></div>
      <div class="test-chips">${asks.map(([tier, i, o]) => `<button data-k="open" data-tier="${tier}" data-i="${i}">${esc(o.t)}</button>`).join('')}</div>
      <div class="sec-title">Kendiliğinden</div>
      <div class="test-chips"><button data-k="ping">🔔 Sessizlik</button>${Object.entries(DAYPART).map(([k, d]) => `<button data-k="${k}">${d.icon} ${d.label}</button>`).join('')}<button data-k="ignored">🙄 Cevapsız kalınca</button></div>
      <div class="sec-title">Sen yokken</div>
      <div class="test-chips"><button data-n="cheat">💔 Aldattı</button><button data-n="preg">🤰 Hamile kaldı</button></div>
      <p class="hint">Gerçekte: günün saati mesajları uyku saatine göre günde bir kez; ${IGNORED.after} mesajın cevapsız kalınca tepki verip yazmayı bırakır, sen yazınca sitem ederek döner.
        Uzun süre yazmayınca aldatabilir (ihtimal tecrübeye bağlı); dürüst olan itiraf eder, yalancı saklar — sorunca da yalan söyleyebilir. Hamile kaldıysa sahne bitince bir kez söyler.</p>`);
    s.querySelectorAll('[data-n]').forEach(b => b.onclick = () => {
      closeSheet();
      const cc = labChar();
      lastSrc = '';
      const m = labRun(() => { if (b.dataset.n === 'cheat') return maybeCheat(cc, true); state.preg[cc.id] = 'news'; state.tempo[cc.id] = null; return natureNews(cc); });
      labPush(cc, [...(m ? [m] : []), { from: 'sys', text: '⚙ ' + (b.dataset.n === 'cheat' ? lastSrc : 'hamile kaldı haberi'), dbg: true }]);
      labDraw();
    });
    s.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      closeSheet();
      const cc = labChar(), { k, tier, i } = b.dataset;
      const m = labRun(() => incoming(cc, k, tier, i !== undefined ? OPENERS[tier][+i] : null));
      const info = k === 'open' ? `giriş mesajı: ${m.opener}${m.ask ? ' · soru: ' + m.ask : ''}` : k === 'ignored' ? `cevapsız tepkisi · yazmayı bıraktı${m ? '' : ' (nötr: sessizce)'}` : DAYPART[k] ? 'günün saati: ' + DAYPART[k].label : 'sessizlik mesajı';
      labPush(cc, [...(m ? [m] : []), { from: 'sys', text: '⚙ ' + info, dbg: true }]);
      labDraw();
    });
  }

  function labTestSheet() {
    const s = sheet(`
      <div class="sheet-head"><b>🧪 Testler</b><button class="btn sm" id="runAll">Hepsini çalıştır</button></div>
      ${LAB_TESTS.map(([title, list]) => `<div class="sec-title">${title}</div><div class="test-chips">${list.map(t => `<button data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div>`).join('')}
      <div class="sec-title">Hediyeler</div>
      <div class="test-chips">${GIFTS.map(g => `<button data-gift="${g.id}">${g.emoji} ${g.name}</button>`).join('')}</div>`);
    s.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { closeSheet(); labSend(b.dataset.t); });
    s.querySelectorAll('[data-gift]').forEach(b => b.onclick = () => {
      closeSheet();
      const c = labChar(), g = GIFTS.find(x => x.id === b.dataset.gift);
      labPush(c, [{ from: 'me', text: `${g.emoji} ${g.name} gönderdi`, gift: g.id }]);
      const r = labRun(() => giftReact(c, g));
      labPush(c, [r.msg, ...r.extra, { from: 'sys', text: `⚙ hediye (${WANT[want(c)].label}) · ${r.why} · ${r.n >= 0 ? '+' : ''}${r.n} yakınlık`, dbg: true }]);
      labDraw();
    });
    $('#runAll').onclick = () => {
      closeSheet();
      LAB_TESTS.filter(([title]) => title !== 'Engel').forEach(([, list]) => list.forEach(labSend));
    };
  }

  // Kitaplardaki örnek sohbetler: gerçek motorla, geçici bir durumda ve sabit tohumla (her açılışta aynı) çalışır.
  // steps: kullanıcı mesajı (metin) ya da { inc: 'open'|'ping'|'sabah'|…, tier, ask } (karakter kendiliğinden yazar)
  function simulate(steps, o = {}) {
    const base = byId(o.id) || CHARACTERS.find(x => x.style === o.style) || CHARACTERS[0];
    const c = { ...base, style: o.style || base.style, forceSleep: false };
    const tmp = defaults();
    tmp.user.name = 'Can';
    tmp.aff[c.id] = o.aff === undefined ? 50 : o.aff;
    tmp.mood[c.id] = { v: .3, e: 100, t: Date.now(), ...(o.mood || {}) };
    const real = state, rnd = Math.random;
    let s = o.seed || 7;
    Math.random = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    state = tmp;
    try {
      const out = [];
      steps.forEach(st => {
        if (typeof st === 'string') {
          out.push({ from: 'me', text: st });
          out.push(...respond(c, st), { from: 'src', text: lastSrc });
        } else {
          const tier = st.tier || (st.ask && Object.keys(OPENERS).find(k => OPENERS[k].some(x => x.ask === st.ask)));
          const m = incoming(c, st.inc, tier, st.ask && OPENERS[tier].find(x => x.ask === st.ask));
          if (m) out.push(m);
        }
      });
      return { c, msgs: out };
    } finally { state = real; Math.random = rnd; }
  }

  // ---------- Fotoğraf Deneyi ----------
  // Gerçek sohbete dokunmaz. Seviye "Otomatik" ise karakterin gerçek yakınlığından hesaplanır; istek metni sohbetteki gibi değerlendirilir.
  const plab = { id: CHARACTERS[0].id, kind: '', lv: 0, place: '', out: [] };
  function plabShot(c, kind) {
    const L = phLevel(c), lv = plab.lv || L.lv;
    const k = kind || plab.kind || phPickKind(c, lv);
    const ph = phMake(c, k, lv, { place: plab.place });
    if (!ph) return toast(`${PT.kinds[k].n} için ${'🔥'.repeat(lv)} seviyesinde kare yok`);
    plab.out.push({ id: c.id, ph, info: `${PT.kinds[k].n} · ${'🔥'.repeat(ph.lv)} · ${ph.pl} · ${ph.key}` });
  }
  function pageFotoLab() {
    const c = byId(plab.id) || CHARACTERS[0], L = phLevel(c);
    view.innerHTML = `
      <div class="chat">
        <div class="chat-head">
          <a class="icon-btn" href="#/panel">${ICON_BACK}</a>
          <div class="who">${ava(c, 40, { dot: false, unread: false })}<span><b>📸 Fotoğraf Deneyi</b><small>metin fotoğraflar · kaydedilmez</small></span></div>
          <span class="icon-btn"></span>
        </div>
        <div class="lab-ctrl">
          <div class="lc-row">
            <select id="plChar">${CHARACTERS.map(x => `<option value="${x.id}"${x.id === c.id ? ' selected' : ''}>${esc(x.name)} (${STYLES[x.style]})</option>`).join('')}</select>
            <select id="plKind"><option value="">🎲 Tür</option>${Object.entries(PT.kinds).map(([k, x]) => `<option value="${k}"${k === plab.kind ? ' selected' : ''}>${x.ic} ${esc(x.n)}</option>`).join('')}</select>
          </div>
          <div class="lc-row">
            <select id="plLv"><option value="0">Otomatik: ${'🔥'.repeat(L.lv)} (puan ${L.s})</option>${['Giyinik / iç çamaşırı', 'Açık', 'Çıplak'].map((n, i) => `<option value="${i + 1}"${plab.lv === i + 1 ? ' selected' : ''}>${'🔥'.repeat(i + 1)} ${n}</option>`).join('')}</select>
            <select id="plPlace"><option value="">🎲 Mekan</option>${PT.places.map(p => `<option value="${p.id}"${p.id === plab.place ? ' selected' : ''}>${p.ic} ${esc(p.n)}</option>`).join('')}</select>
          </div>
          <div class="lc-row btns">
            <button id="plShot">📸 Çek</button>
            <button id="plAll">🎞️ Her türden</button>
            <button id="plClear">🗑️ Temizle</button>
          </div>
          <div class="lc-status">${esc(c.name)} · yakınlık ${aff(c)} · ${PERSONAS[c.style].label} ${PH_STYLE[c.style] >= 0 ? '+' : ''}${PH_STYLE[c.style]} · ${c.boob} cup, ${esc(lower(c.butt))} kalça, ${c.height} cm, ${esc(c.hair || '-')} saç, ${esc(c.eye || '-')} göz, ${esc(c.skin || '-')} ten</div>
        </div>
        <div class="msgs" id="msgs">${plab.out.map(o => {
          const oc = byId(o.id) || c;
          return (o.me ? `<div class="msg me"><div class="bubble">${esc(o.me)}</div></div>` : '') +
            (o.lead ? `<div class="msg her">${ava(oc, 36, { dot: false, unread: false })}<div class="bubble">${esc(o.lead)}</div></div>` : '') +
            `<div class="msg her${o.lead ? ' cont' : ''}">${ava(oc, 36, { dot: false, unread: false })}<div class="bubble tph-b">${phCard(o.ph)}</div></div>` +
            `<div class="sys dbg">⚙ ${esc(o.info)}</div>`;
        }).join('') || '<div class="sys">📸 Çek ile kare üret ya da aşağıya bir istek yaz (“aynada selfie at”).</div>'}</div>
        <form class="composer" id="composer">
          <input id="msgInput" placeholder="İstek dene: göğüs fotoğrafı at…" autocomplete="off" maxlength="200">
          <button class="send-btn" type="submit">${ICON_SEND}</button>
        </form>
      </div>`;
    const box = $('#msgs');
    box.scrollTop = box.scrollHeight;
    $('#plChar').onchange = e => { plab.id = e.target.value; pageFotoLab(); };
    $('#plKind').onchange = e => { plab.kind = e.target.value; };
    $('#plLv').onchange = e => { plab.lv = +e.target.value; };
    $('#plPlace').onchange = e => { plab.place = e.target.value; };
    $('#plShot').onclick = () => { plabShot(c); pageFotoLab(); };
    $('#plAll').onclick = () => {
      const lv = plab.lv || L.lv;
      Object.keys(PT.kinds).filter(k => phMin(k, c) <= lv).forEach(k => plabShot(c, k));
      pageFotoLab();
    };
    $('#plClear').onclick = () => { plab.out = []; pageFotoLab(); };
    $('#composer').onsubmit = e => {
      e.preventDefault();
      const text = $('#msgInput').value.trim();
      if (!text) return;
      // Gerçek yakınlıkla, geçici bir durumda (görülen kareler kaydedilmez)
      const tmp = defaults();
      tmp.aff[c.id] = aff(c);
      tmp.mood[c.id] = { ...mood(c) };
      const real = state;
      state = tmp;
      let r;
      try { r = sendPhoto(c, lower(text)); } finally { state = real; }
      plab.out.push({ id: c.id, me: text, lead: r[0].text, ph: r[1].tph, info: lastSrc });
      pageFotoLab();
    };
  }

  // ---------- Hakkımızda ----------
  function aboutHtml() {
    return `<div class="about">
      <p><b>Bouquet</b>, kurgusal karakterlerle tanışıp sohbet ettiğin bir sohbet oyunudur. Her karakterin kendi kişiliği, uyku saati, ruh hali ve hafızası vardır.</p>
      <div class="about-grid">
        <div><span>💬</span><b>Sohbet</b><small>Romantik, nötr ya da horny kişilikler; seni tanır, adını ve şehrini hatırlar.</small></div>
        <div><span>🔥</span><b>Olaylar</b><small>Mesajındaki kelimeler sahneleri başlatır; karakterler de kendileri teklif eder.</small></div>
        <div><span>🎁</span><b>Hediyeler</b><small>Kimi hediyeye ihtiyaç duymaz, kimi ister, kimi alamazsa küser.</small></div>
        <div><span>📸</span><b>Fotoğraflar</b><small>Karakterler anlatımlı fotoğraflar gönderir; yakınlık arttıkça cesurlaşır.</small></div>
        <div><span>🌙</span><b>Günlük hayat</b><small>Uyurlar, sabah günaydın der, cevapsız kalınca sitem ederler.</small></div>
        <div><span>📚</span><b>Kitaplık</b><small>Bütün kurallar ve cevaplar Ben → Kitaplık'ta.</small></div>
      </div>
      <p class="hint">🔞 Sadece 18 yaş ve üzeri içindir. Bütün karakterler kurgusal ve yetişkindir.<br>🔒 Hesapların ve sohbetlerin sadece bu cihazda saklanır, hiçbir sunucuya gönderilmez. Coinler tamamen sanaldır.</p>
    </div>`;
  }

  // ---------- Ana menü: giriş / kayıt (hesap yoksa açılır) ----------
  // Giriş / çıkıştan sonra sayfa yeniden yüklenir; karakterler ve zamanlayıcılar o hesaba göre başlar.
  const auth = { mode: 'welcome', pick: null, error: '' };
  const pinHash = p => (p ? String(hash('bq:' + p)) : '');
  function openAccount(a) {
    accDb.cur = a.id;
    saveAcc();
    location.hash = '#/home';
    location.reload();
  }
  function register(f) {
    const username = lower(f.username || '').replace(/\s+/g, ''), name = (f.name || '').trim(), age = +f.age, pin = (f.pin || '').trim();
    if (!/^[a-z0-9._çğıöşü]{3,20}$/.test(username)) return 'Kullanıcı adı 3–20 karakter olmalı (harf, rakam, nokta, alt çizgi).';
    if (accDb.list.some(a => a.username === username)) return 'Bu kullanıcı adı bu cihazda zaten var.';
    if (!name) return 'Adını yaz.';
    if (f.age !== undefined && !(age >= 18 && age <= 99)) return age && age < 18 ? 'Bouquet 18 yaş ve üzeri içindir.' : 'Yaşını doğru yaz.';
    if (pin && !/^\d{4}$/.test(pin)) return 'PIN 4 haneli bir sayı olmalı.';
    const a = { id: Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36), username, name, age: age || null, city: (f.city || '').trim(), pin: pinHash(pin) };
    // İlk hesap: bu cihazdaki eski (hesapsız) sohbetler ve karakterler ona geçer
    if (!accDb.list.length && localStorage.getItem('bq')) {
      localStorage.setItem('bq:' + a.id, localStorage.getItem('bq'));
      if (localStorage.getItem('bq-seed')) localStorage.setItem('bq-seed:' + a.id, localStorage.getItem('bq-seed'));
    }
    let st;
    try { st = Object.assign(defaults(), JSON.parse(localStorage.getItem('bq:' + a.id)) || {}); } catch (e) { st = defaults(); }
    st.user = { ...st.user, name: f.guest ? (st.user.name || 'Sen') : name };
    if (!f.guest) st.ageOk = true;
    localStorage.setItem('bq:' + a.id, JSON.stringify(st));
    accDb.list.push(a);
    openAccount(a);
    return null;
  }
  function renderAuth() {
    app.classList.add('no-nav');
    const list = accDb.list, mode = auth.mode;
    const err = auth.error ? `<div class="auth-err">${esc(auth.error)}</div>` : '';
    const back = '<button class="auth-back" data-mode="welcome" aria-label="Geri">‹</button>';
    const letter = (n, size) => `<div class="ava" style="width:${size}px;height:${size}px;font-size:${Math.round(size * .42)}px;background:linear-gradient(135deg,#ff3d8b,#7b5cff)">${esc((n || '?').charAt(0).toLocaleUpperCase('tr'))}</div>`;
    let body;
    if (mode === 'login') {
      body = `${back}<h2>Hesabını seç</h2>
        <div class="acc-list">${list.map(a => `
          <div class="acc ${auth.pick === a.id ? 'on' : ''}" data-acc="${a.id}">
            ${letter(a.name || a.username, 46)}
            <div class="acc-info"><b>${esc(a.name || a.username)}</b><small>@${esc(a.username)}${a.pin ? ' · 🔒' : ''}</small></div>
            ${auth.pick === a.id && a.pin ? '<input class="pin" id="pinIn" type="password" inputmode="numeric" maxlength="4" placeholder="PIN" autocomplete="off">' : ''}
            <span class="go">›</span>
          </div>`).join('')}</div>
        ${err}
        <button class="btn ghost block" data-mode="register" style="margin-top:14px">+ Yeni hesap oluştur</button>`;
    } else if (mode === 'register') {
      body = `${back}<h2>Hesap oluştur</h2>
        <p class="auth-sub">Hesabın bu cihazda saklanır. Her hesabın kendi karakterleri, sohbetleri ve coinleri olur.</p>
        ${!list.length && localStorage.getItem('bq') ? '<div class="notice">Bu cihazdaki mevcut sohbetlerin ve karakterlerin yeni hesabına aktarılacak 💌</div>' : ''}
        <form id="regForm" autocomplete="off">
          <label class="auth-label">Kullanıcı adı</label><input class="field" name="username" maxlength="20" placeholder="ör. deniz.34" autocapitalize="none" required>
          <label class="auth-label">Adın</label><input class="field" name="name" maxlength="20" placeholder="Kızlar sana böyle hitap edecek" required>
          <div class="auth-two">
            <div><label class="auth-label">Yaşın</label><input class="field" name="age" inputmode="numeric" maxlength="2" required></div>
            <div><label class="auth-label">Şehrin</label><input class="field" name="city" maxlength="20" placeholder="isteğe bağlı"></div>
          </div>
          <label class="auth-label">PIN (isteğe bağlı)</label><input class="field" name="pin" type="password" inputmode="numeric" maxlength="4" placeholder="4 haneli · hesabı açarken sorulur">
          ${err}
          <button class="btn pink block" type="submit" style="margin-top:16px">Hesabı oluştur</button>
        </form>
        ${list.length ? '<button class="btn ghost block" data-mode="login" style="margin-top:10px">Mevcut hesaba giriş yap</button>' : ''}`;
    } else if (mode === 'about') {
      body = `${back}<h2>Hakkımızda</h2>${aboutHtml()}
        <button class="btn pink block" data-mode="${list.length ? 'login' : 'register'}" style="margin-top:16px">${list.length ? 'Giriş yap' : 'Hesap oluştur'}</button>`;
    } else {
      const online = CHARACTERS.filter(awake).length;
      body = `<div class="auth-logo">bouquet</div>
        <p class="auth-tag">Şu an <b>${online} kişi</b> çevrimiçi ve seninle sohbet etmek istiyor 💐</p>
        <button class="auth-pill" id="guestBtn"><span>👥</span>Ziyaretçi girişi</button>
        <button class="auth-pill" data-mode="${list.length ? 'login' : 'register'}"><span>${list.length ? '👤' : '✍️'}</span>${list.length ? 'Hesabımla giriş' : 'Hesap oluştur'}</button>
        <button class="auth-pill" data-mode="about"><span>ℹ️</span>Hakkımızda</button>
        ${err}
        <div class="auth-or"><span>Diğer giriş yöntemi</span></div>
        <div class="auth-alt">
          ${list.length ? '<button data-mode="login" aria-label="Hesaplarım">👤</button>' : ''}
          <button data-mode="register" aria-label="Yeni hesap">✍️</button>
          <button data-mode="about" aria-label="Hakkımızda">ℹ️</button>
        </div>
        <p class="auth-foot">🔞 18+ · Hesaplar sadece bu cihazda saklanır · coinler tamamen sanaldır</p>`;
    }
    // Arka plan: karakter fotoğraflarından kayan mozaik (4 sütun)
    const shots = (window.PHOTOS || []).map(f => 'characters/' + encodeURIComponent(f)).sort(() => Math.random() - .5).slice(0, 20);
    const cols = [0, 1, 2, 3].map(k => shots.filter((_, i) => i % 4 === k));
    const mosaic = shots.length ? `<div class="auth-mosaic" aria-hidden="true">${cols.map(col => `<div>${[...col, ...col].map(u => `<img src="${esc(u)}" alt="" loading="lazy">`).join('')}</div>`).join('')}</div>` : '';
    view.innerHTML = `<div class="auth ${mode === 'welcome' ? 'welcome' : ''}">${mosaic}<div class="auth-card ${mode === 'welcome' ? '' : 'card'}">${body}</div></div>`;

    view.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { auth.mode = b.dataset.mode; auth.error = ''; auth.pick = null; renderAuth(); });
    const guest = $('#guestBtn');
    if (guest) guest.onclick = () => {
      let e = 'x';
      for (let i = 0; i < 5 && e; i++) e = register({ username: 'ziyaretci' + Math.floor(1000 + Math.random() * 9000), name: 'Ziyaretçi', guest: true });
      if (e) { auth.error = e; renderAuth(); }
    };
    const tryPin = () => {
      const a = list.find(x => x.id === auth.pick);
      if (a && a.pin === pinHash($('#pinIn').value)) return openAccount(a);
      auth.error = 'PIN yanlış.'; renderAuth(); $('#pinIn').focus();
    };
    view.querySelectorAll('[data-acc]').forEach(el => el.onclick = e => {
      if (e.target.id === 'pinIn') return;
      const a = list.find(x => x.id === el.dataset.acc);
      if (!a.pin) return openAccount(a);
      if (auth.pick !== a.id) { auth.pick = a.id; auth.error = ''; renderAuth(); $('#pinIn').focus(); return; }
      tryPin();
    });
    const pin = $('#pinIn');
    if (pin) pin.oninput = () => { if (pin.value.length === 4) tryPin(); };
    const form = $('#regForm');
    if (form) form.onsubmit = e => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(form));
      const er = register(f);
      if (!er) return;
      auth.error = er; renderAuth();
      Object.entries(f).forEach(([k, v]) => { const i = $(`#regForm [name=${k}]`); if (i) i.value = v; });
    };
  }

  // ---------- Dış sayfalar (js/books.js: Kitaplık, Tüm Cevaplar) ----------
  const api = {
    esc, pick, cap, byId, ava, sheet, closeSheet, toast, cityLoc, profilePhoto, phCard, PH_STYLE,
    STYLES, MOOD_PRESET, MSG_COST: () => msgCost(), COST, COIN_START, RECHARGE_PACKS, DECAY,
    // Bir karakter için metni doldurur (kullanıcı adı yerine "Can" gibi örnek)
    fill: (s, c, x) => labRun(() => fill(s, c, x)),
    lines: (src, c) => lines(src, c),
    simulate, fameOf, followers, giftsGot, kNum,
    // Deney sohbetinde bir mesajı dene
    labTry: (text, id) => { if (id) lab.id = id; lab.tryText = text; location.hash = '#/lab'; }
  };

  // ---------- Yönlendirme ----------
  function route() {
    closeSheet();
    const lb = $('.lightbox'); if (lb) lb.remove();
    if (!KEY) { renderAuth(); return; }
    let [, page, id, sub] = (location.hash || '#/home').split('/').map(decodeURIComponent);
    // Laboratuvar sayfaları şifreli panelin arkasında
    if (PANEL_PAGES.includes(page) && !panelOpen()) { history.replaceState(null, '', '#/panel'); page = 'panel'; }
    openChat = null;
    if (CHARACTERS.filter(decayAff).length) save();
    const c = id && byId(id);
    const ext = window.BQ_PAGES && BQ_PAGES[page];
    app.classList.toggle('no-nav', ['c', 'p', 'lab', 'fotolab', 'recharge', 'coins'].includes(page) || !!ext);
    document.querySelectorAll('.nav a').forEach(a => a.classList.toggle('active', a.dataset.tab === (page === 'panel' ? 'me' : page)));
    if (page === 'c' && c) pageChat(c);
    else if (page === 'p' && c) pageProfile(c);
    else if (page === 'messages') pageMessages();
    else if (page === 'feed') pageFeed();
    else if (page === 'lab') pageLab();
    else if (page === 'fotolab') pageFotoLab();
    else if (page === 'me') pageMe();
    else if (page === 'recharge') pageRecharge();
    else if (page === 'coins') pageCoins();
    else if (page === 'panel') pagePanel();
    else if (ext) ext(view, id, sub, api);
    else {
      if (page !== 'home') history.replaceState(null, '', '#/home');
      document.querySelector('.nav a[data-tab=home]').classList.add('active');
      pageHome();
    }
    if (page !== 'c') window.scrollTo(0, 0);
  }

  // ---------- Kendiliğinden yazma ----------
  // kind: 'open' giriş mesajı (tier verilmezse kişiliğe göre romantik / nötr / erotik), 'ping' sessizlik mesajı,
  // 'sabah' | 'ogle' | 'gece' günün saatine göre, 'ignored' cevapsız kalınca (nötr için null: sessizce bırakır)
  function incoming(c, kind = 'ping', tier, o) {
    if (kind === 'open') {
      if (!tier) {
        const w = OPENER_TIER[c.style] || OPENER_TIER.notr;
        let r = Math.random();
        tier = 'notr';
        for (const k of Object.keys(w)) { if ((r -= w[k]) < 0) { tier = k; break; } }
      }
      o = o || pick(OPENERS[tier]);
      if (o.ask) state.asked[c.id] = o.ask;
      return { from: 'her', text: fill(o.t, c), opener: tier, ask: o.ask };
    }
    if (DAYPART[kind]) return { from: 'her', text: fill(pick(lines(DAYPART[kind].a, c)), c), ping: true, part: kind };
    if (kind === 'ignored') {
      state.quiet[c.id] = true;
      addAff(c, IGNORED.aff[c.style] || 0);
      moodShift(c, -.1);
      const l = lines(IGNORED.a, c);
      return l.length ? { from: 'her', text: fill(pick(l), c), ping: true, ignored: true } : null;
    }
    return { from: 'her', text: fill(pick(lines(PINGS, c)), c), ping: true };
  }

  // Uyku saatlerine göre günün bölümü: uyandıktan sonraki 2 saat, 12–14, uyumadan önceki 2 saat
  function dayPart(c) {
    const h = new Date().getHours(), [s, e] = c.sleep, d = (a, b) => (a - b + 24) % 24;
    if (d(h, e) < 2) return 'sabah';
    if (d(s, h) > 0 && d(s, h) <= 2) return 'gece';
    if (h >= 12 && h < 14) return 'ogle';
    return null;
  }
  // Son mesajından beri cevapsız kalan kendiliğinden mesaj sayısı
  function unanswered(c) {
    let n = 0;
    for (const m of [...chat(c)].reverse()) { if (m.from === 'me') break; if (m.from === 'her' && (m.ping || m.opener)) n++; }
    return n;
  }

  // Kendiliğinden mesajlar yavaş yavaş gelir: ilki ~1 dk sonra, sonra her mesajla aralar uzar (sn)
  const IDLE_MIN = 20; // dk
  const PING_GAP = n => (n < 1 ? [45, 90] : n < 3 ? [150, 300] : n < 6 ? [240, 480] : [360, 720]);
  const nextPingAt = () => { const [a, b] = PING_GAP(state.pingN || 0); return Date.now() + (a + Math.random() * (b - a)) * 1000; };
  function ping() {
    if (!state.ageOk || Date.now() < state.nextPing) return;
    state.nextPing = nextPingAt();
    const ok = c => awake(c) && c.id !== openChat && !state.pending[c.id] && !mem(c).minor && !state.quiet[c.id] && !state.sulk[c.id];
    const today = new Date().toDateString();
    const timed = CHARACTERS.filter(c => ok(c) && (state.chats[c.id] || []).some(m => m.from === 'me'))
      .map(c => [c, dayPart(c)]).filter(([c, p]) => p && (state.day[c.id] || {})[p] !== today);
    const fresh = CHARACTERS.filter(c => ok(c) && !(state.chats[c.id] || []).length);
    const idle = CHARACTERS.filter(c => {
      const l = ok(c) && (state.chats[c.id] || []).at(-1);
      return l && Date.now() - l.t > IDLE_MIN * 60e3;
    });
    let c, m;
    if (timed.length) {
      const [tc, part] = pick(timed);
      c = tc;
      (state.day[c.id] = state.day[c.id] || {})[part] = today;
      m = incoming(c, part);
    } else {
      const pool = fresh.length && (Math.random() < .7 || !idle.length) ? fresh : idle;
      if (!pool.length) { save(); return; }
      c = pick(pool);
      m = incoming(c, pool === fresh ? 'open' : unanswered(c) >= IGNORED.after ? 'ignored' : 'ping');
      // Uzun süre yazmadıysan: hamilelik haberi ya da "sen yokken…" itirafı
      if (pool === idle && m && !m.ignored) { const n = natureNews(c, true); if (n) m = { ...n, ping: true }; }
    }
    if (!m) { save(); return; }
    m.t = Date.now();
    chat(c).push(m);
    state.unread[c.id] = (state.unread[c.id] || 0) + 1;
    state.pingN = (state.pingN || 0) + 1;
    state.nextPing = nextPingAt();
    save();
    updateBadge();
    toast(`${c.name}: ${m.text}`);
    const h = location.hash || '#/home';
    if (h.startsWith('#/messages')) pageMessages();
    else if (h.startsWith('#/home')) pageHome();
  }

  // ---------- 18+ giriş ----------
  function ageGate() {
    if (!KEY || state.ageOk) return;
    const g = document.createElement('div');
    g.className = 'age-gate';
    g.innerHTML = `<div class="ag-box">
      <div class="logo" style="font-size:44px">bouquet</div>
      <b>🔞 Sadece yetişkinler için</b>
      <p>Bouquet 18 yaş ve üzeri kullanıcılar içindir; sohbetler cinsel temalar içerir. Bütün karakterler kurgusal ve yetişkindir.</p>
      <button class="btn pink block" id="agYes">18 yaşından büyüğüm</button>
      <button class="btn ghost block" id="agNo" style="margin-top:8px">Değilim</button>
    </div>`;
    app.appendChild(g);
    $('#agYes').onclick = () => { state.ageOk = true; state.nextPing = nextPingAt(); save(); g.remove(); };
    $('#agNo').onclick = () => { g.querySelector('.ag-box').innerHTML = '<b>🔞</b><p>Bu uygulama 18 yaş altına hitap etmez.</p>'; };
  }

  window.addEventListener('hashchange', route);
  route();
  updateBadge();
  wake();
  ageGate();
  if (state.ageOk && state.nextPing < Date.now()) state.nextPing = nextPingAt();
  setInterval(() => { wake(); ping(); }, 10000);
  setTimeout(() => $('#splash').classList.add('hide'), 500);

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
