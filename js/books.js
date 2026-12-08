/*
 * Bouquet - Kitaplık ve Tüm Cevaplar
 * ----------------------------------
 * #/kitap               kitaplık (raflar)
 * #/kitap/<kitap>       içindekiler
 * #/kitap/<kitap>/<n>   bölüm (0'dan başlar)
 * #/cevaplar            Tüm Cevaplar paneli (her kural, şart, etki ve 4 tonun bütün cümleleri)
 *
 * Tablolar js/data/characters.js ve js/data/lines.js'ten canlı üretilir: veri değişince kitap da güncel kalır.
 * Düz yazı kısımları js/app.js'teki davranışı anlatır (ruh hali eşikleri, sıralama, yüzdeler);
 * o kod değişirse buradaki anlatımı da güncelle.
 * app.js yönlendirme sırasında BQ_PAGES[sayfa](view, id, alt, api) çağırır.
 */
(function () {
  let A = null; // app.js api
  const TONES = Object.keys(PERSONAS);
  const TONE_ICON = Object.fromEntries(TONES.map(t => [t, PERSONAS[t].icon]));
  const ICON_BACK = '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sampleOf = t => CHARACTERS.find(c => c.style === t) || CHARACTERS[0];
  const X = { act: 'Missionary', gift: 'Gül', x: '…' };

  // Regex'i okunur anahtar kelimelere çevirir
  const kw = re => re.source
    .replace(/\(\?![^)]*\)/g, '').replace(/\(\^\|[^)]*\)/g, '')
    .replace(/\[(\^?)([^\]]*)\]/g, (m, neg, s) => (neg ? '' : s[0]))
    .replace(/\\s|\\\?|[\^$?!]/g, ' ').replace(/[()]/g, '')
    .split('|').map(s => s.trim()).filter(s => /[a-zçğıöşü]{2}/i.test(s));
  const kwHtml = re => kw(re).map(k => `<span class="kw">${esc(k)}</span>`).join(' ');

  // Bir cevap kaynağının (dizi ya da tonlara göre nesne) belirli tondaki satırları, karaktere göre doldurulmuş
  const toneLines = (src, t, c) => {
    const ch = c ? { ...c, style: t } : { ...sampleOf(t) };
    return A.lines(src, ch).map(s => A.fill(s, ch, X));
  };
  const isPerTone = src => !Array.isArray(src);

  // ---------- Küçük yapı taşları ----------
  const tb = (head, rows) => `<div class="bk-tbw"><table class="bk-tb"><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table></div>`;
  const p = s => `<p>${s}</p>`;
  const h = s => `<h3>${s}</h3>`;
  const note = s => `<div class="bk-note">${s}</div>`;
  const ul = items => `<ul>${items.map(i => `<li>${i}</li>`).join('')}</ul>`;
  const tryBtn = (text, id) => `<button class="try" data-try="${esc(text)}" data-id="${id || ''}">▶ Dene: “${esc(text)}”</button>`;
  const link = (book, n, label) => `<a class="bk-link" href="#/kitap/${book}${n === undefined ? '' : '/' + n}">${label}</a>`;
  const toneTable = (src, c) => tb(['Ton', 'Cümleler'], (isPerTone(src) ? TONES : ['hepsi']).map(t =>
    [`${TONE_ICON[t] || '🗣️'} ${A ? (A.STYLES[t] || 'Bütün tonlar') : t}`, (t === 'hepsi' ? A.lines(src, sampleOf('utangac')).map(s => A.fill(s, c || sampleOf('utangac'), X)) : toneLines(src, t, c)).map(s => `<div class="ln">${esc(s)}</div>`).join('')]));
  // Tonlara göre cümleleri tek hücrede
  const askLines = src => TONES.map(t => `<div class="ln">${TONE_ICON[t]} ${toneLines(src, t).map(esc).join(' · ')}</div>`).join('');
  const offerTxt = R => R.offer ? ' <small class="muted">teklif: ' + Object.entries(R.offer).map(([t, v]) => `${TONE_ICON[t]} %${Math.round(v * 100)}`).join(' ') + '</small>' : '';
  // Kurallı / serbest cevaplı giriş soruları (burç, film, giyim…)
  const askRows = () => Object.entries(ASK_REPLY).filter(([, R]) => R && (R.rules || R.any)).flatMap(([k, R]) => [
    ...(R.rules || []).map(r => [k, kwHtml(r.re), askLines(r.a) + offerTxt(R)]),
    [k, R.rules ? 'başka bir cevap' : 'herhangi bir cevap' + (R.xs ? ` ({x}: ${R.xs.map(esc).join(', ')})` : ''), askLines(R.any) + offerTxt(R)]
  ]);
  // ---------- Örnek sohbetler (gerçek motorla, sabit tohumla üretilir) ----------
  const EXAMPLES = [
    { id: 'tanisma', title: '🥰 Romantik: ilk tanışma', style: 'romantik', aff: 5, desc: 'Tanışma, kendinden bahsetme, iltifat ve hitap. Hafıza adını ve şehrini öğrenir; her olumlu söz yakınlığı artırır.',
      steps: ['selam', 'nasılsın', 'adım Can', 'İzmirliyim', 'gözlerin çok güzel', 'aşkımmm', 'beni hatırlıyor musun'] },
    { id: 'notr', title: '🙂 Nötr: kısa cevaplar', style: 'notr', aff: 20, desc: 'Nötr kişilik her şeye kısa ve emojisiz cevap verir; olayları kısa bir “Tamam.” ile kabul eder. İstekte olayı kısa bir anlatımla kendisi başlatır.',
      steps: ['selam', 'naber', 'kaç yaşındasın', 'çok güzelsin', 'Missionary yapalım mı?', 'üstündeyim, bacaklarını açıyorum'] },
    { id: 'gece', title: '😈 Horny: ateşli gece', style: 'horny', aff: 60, desc: 'Horny karakter kendisi yazar, sorusuna verdiğin cevaptan sonra teklif eder; “evet” dersen olayı kendisi anlatarak başlatır; sen anlattıkça sahne sürer, ayrıntılara (saç, şaplak) ayrıca tepki verir.',
      steps: [{ inc: 'open', ask: 'inlet' }, 'evet sabaha kadar', 'doggy yapalım', 'seni domaltıp arkandan giriyorum', 'saçlarını çekip köklüyorum', 'kalçana şaplak atıyorum'] },
    { id: 'tempo', title: '⚡ Tempo ve sesler', style: 'horny', aff: 60, desc: 'Olay sürerken “yavaş”, “daha sert”, “kökle” aynı olayı sürdürür; cevaplarda inlemeler ve “ahhh” sesleri gelir.',
      steps: ['üstündeyim, içine girdim', 'yavaş yavaş', 'daha sert', 'kökle beni'] },
    { id: 'red', title: '😕 Yakınlık düşükken', style: 'romantik', aff: 0, desc: 'Yakınlık engeli yoktur: sıfır yakınlıkta bile anlatınca olay başlar. Sevmediği olayı isteksizce kabul eder; iltifatlar yakınlığı yükseltir.',
      steps: ['götüne yavaşça giriyorum', 'çok tatlısın', 'kokun çok güzel', 'seni dudaklarından öpüyorum'] },
    { id: 'cm', title: '❔ Onun sorusu: kaç cm?', style: 'horny', aff: 40, desc: 'Giriş mesajındaki soruya verdiğin cevap ayrı değerlendirilir (sayı ≥ 18 ise “büyük” sayılır); ardından teklif gelebilir.',
      steps: [{ inc: 'open', ask: 'cm' }, '19', 'oral yapar mısın', 'ağzına verdim, emiyorsun', 'ahh devam'] },
    { id: 'giyim', title: '👗 Ne giyiyorsun?', style: 'horny', aff: 45, desc: 'Erotik giriş sorularından biri. Cevabında geçen kelimeye göre farklı karşılık verir.',
      steps: [{ inc: 'open', ask: 'giyim' }, 'sadece boxer', 'sertleştim'] },
    { id: 'hitap', title: '💕 Hitap ve teklif', style: 'romantik', aff: 40, desc: 'Sadece “aşkımmm”, “canım” yazınca aynı şekilde karşılık verir; bazen ardından bir şey teklif eder.',
      steps: ['aşkımmm', 'bebeğim 💕', 'evet'] },
    { id: 'cevapsiz', title: '🙄 Cevapsız kalınca', style: 'romantik', aff: 30, desc: 'Kendiliğinden attığı mesajlar cevapsız kalınca sitem edip yazmayı bırakır; sen yazınca önce sitem eder, sonra cevap verir.',
      steps: [{ inc: 'ping' }, { inc: 'ignored' }, 'selam, kusura bakma'] },
    { id: 'gunaydin', title: '☀️ Günaydından olaya', style: 'horny', aff: 50, desc: 'Günün saatine göre gelen mesajdan başlayan bir sohbet: azgın sözler, olay ve tempo.',
      steps: [{ inc: 'sabah' }, 'günaydın aşkım', 'sertleştim', 'kucağıma oturdun, zıplıyorsun', 'ahh daha sert'] },
    { id: 'anlatim', title: '✍️ Anlatarak', style: 'horny', aff: 60, desc: 'Olay sürerken ne yaptığını anlatırsın; karakter metnin hangi olaya uyduğunu anlayıp tepki verir, olaya geçer, kendisi gelir ve “boşalmak üzereyim” deyince yer söyler ya da “dayan” der.',
      steps: ['üstündeyim, içine girdim köklüyorum ah', 'bacaklarını omzuma alıp sonuna kadar giriyorum', 'daha sert köklüyorum', 'ağzına verdim emiyorsun', 'boşalmak üzereyim', 'boşalmak üzereyim', 'boşaldım'] },
    { id: 'gergin', title: '😠 Gerginken', style: 'notr', aff: 60, mood: { v: -.7 }, desc: 'Hakaret yakınlığı ve ruh halini düşürür; gergin karakter olayları reddeder, sohbete de soğuk cevap verir.',
      steps: ['aptal', 'arkandan giriyorum', 'bugün nasıl geçti'] }
  ];
  const exById = id => EXAMPLES.find(e => e.id === id);
  const chatPv = ex => {
    const { c, msgs } = A.simulate(ex.steps, ex);
    return `<div class="bk-chat"><div class="bc-head">${A.ava(c, 30, { dot: false, unread: false })}<b>${esc(c.name)}</b><small>${TONE_ICON[c.style]} ${A.STYLES[c.style]} · yakınlık ${ex.aff}${ex.mood ? ' · gergin' : ''}</small></div>` +
      msgs.map(m => m.from === 'src' ? `<div class="bc-src">⚙ ${esc(m.text)}</div>`
        : m.from === 'scene' ? `<div class="bc-scene"><b>${m.emoji} ${esc(m.label)}</b>${esc(m.text)}</div>`
        : m.from === 'sys' ? `<div class="bc-sys">${esc(m.text)}</div>`
        : `<div class="bc ${m.from}">${m.img ? '📷 Fotoğraf' : esc(m.text)}</div>`).join('') + '</div>';
  };
  const example = id => h('💬 Örnek mesajlaşma') + chatPv(exById(id)) + note(`Tümü: ${link('ornek', undefined, 'Örnek Sohbetler')}`);

  // ---------- İnleme, sesler ve fiiller ----------
  const SOUND = /(^|[^a-zçğıöşü])(a+h+|o+h+|of+|m{2,})([^a-zçğıöşü]|$)|inle|inli|kökle|sertleş/i;
  const soundLines = src => { const out = []; const walk = v => { if (typeof v === 'string') { if (SOUND.test(v)) out.push(v); } else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object' && !(v instanceof RegExp)) Object.values(v).forEach(walk); }; walk(src); return out; };
  const SOUND_SRC = () => [
    ['🎬 Olay sahneleri', EVENTS.map(e => e.scene)], ['✅ Olay tepkileri', REACT], ['🎯 Teklifler', [OFFER.ask, OFFER.again]],
    ['⚡ Tempo ve kısa cevaplar', [TEMPO.kinds.map(k => k.a), NARR.short]], ['❓ Soru cevapları', QUESTIONS.map(q => q.a)],
    ['📩 Giriş mesajları', Object.values(OPENERS).flat().map(o => o.t)], ['❔ Onun sorusuna cevap', ASK_REPLY], ['🔔 Sessizlik ve günün saati', [PINGS, DAYPART]],
    ['💭 Sohbet, hitap, ruh hali', [SMALLTALK_FLAT, HITAP.a, MOOD_LINES]]
  ];
  const charName = c => `<a class="bk-link" href="#/kitap/karakter/${CHARACTERS.indexOf(c) + 1}">${esc(c.name)}</a>`;

  // =====================================================================
  //  KİTAPLAR
  // =====================================================================
  const BOOKS = [
    {
      id: 'bouquet', icon: '📘', title: 'Bouquet Kitabı', sub: 'Uygulama nasıl kullanılır', c1: '#7b5cff', c2: '#c86bff', shelf: 'kullanim',
      chapters: [
        { title: '👋 Bouquet nedir?', body: () =>
          p('Bouquet, kalıp tabanlı bir sohbet uygulamasıdır: karakterler yapay zekâ değildir, yazdığın mesajı <b>kurallarla</b> eşleştirip hazır cümlelerden cevap verir. Her karakterin kendi tonu, ruh hali, uyku saatleri ve hafızası vardır.') +
          h('Ekranlar') +
          tb(['Ekran', 'Ne yapar'], [
            ['🏠 Ana sayfa', `${CHARACTERS.length} karakterlik liste: Tümü, Çevrimiçi, Popüler (üne göre), Yeni (henüz yazmadıkların); 🔎 isim, şehir, meslek ya da kişilikle arama. Her kartta ün ve takipçi.`],
            ['📞 📹 Arama', `Sohbetin altından sesli (${A.COST.voice} coin/dk) ya da görüntülü (${A.COST.video} coin/dk) arama. ${link('bouquet', 4, 'Arama')}`],
            ['🪙 Yükleme', 'Coin bakiyesi, paketler, 👛 cüzdan ve Coin Geçmişi. Coin rozetine ya da Ben → Coin yükle\'ye bas.'],
            ['💬 Mesaj', 'Sohbetlerin. Karakterler sana kendiliğinden de yazar. ⋮ menüsünden sabitle (en fazla 4), sil, “Hakkımda bildikleri”.'],
            ['📸 Akış', 'Karakterlerin paylaşımları. Beğeni yakınlığı +1 artırır, yorum sohbete düşer.'],
            ['👤 Ben', 'Adın, istatistikler, coin bakiyesi, hesap ve 🔒 Geliştirici paneli.'],
            ['🔒 Geliştirici paneli', 'Şifreli. Uygulamayı laboratuvara çeviren her şey burada: Deney, Fotoğraf Deneyi, Tüm Cevaplar, bu Kitaplık, komutlar, karakterlerin sevdiği / sevmediği olaylar ve yeni karakter üretme.'],
            ['🧪 Deney', 'Gerçek verilere dokunmayan test sohbeti (panelde).'],
            ['📜 Tüm Cevaplar', 'Her kuralın tetikleyicisi, şartı, etkisi ve bütün cümleleri (panelde).']
          ]) +
          note(`Ayrıntılar: ${link('bouquet', 1, 'Sohbet nasıl işler')} · ${link('olay', undefined, 'Olay Kitabı')} · ${link('soru', undefined, 'Sorular Kitabı')}`) },

        { title: '⚙️ Sohbet nasıl işler', body: () =>
          p('Mesajın küçük harfe çevrilir (Türkçe kurallarıyla: İ → i, I → ı) ve aşağıdaki sırayla denenir. <b>İlk eşleşen kazanır</b>, gerisine bakılmaz.') +
          `<ol class="bk-steps">
            <li><b>Hafıza</b> önce bilgi çıkarır (“İzmirliyim”, “25 yaşındayım”…). ${link('hafiza', 0, 'Hafıza Kitabı')}</li>
            <li><b>18 yaş engeli:</b> uygulama 18 yaş altına hitap etmez; küçük olduğunu söylersen karakter konuşmaz.</li>
            <li><b>Anlatım:</b> olaylar <b>sadece</b> böyle başlar: “üstündeyim, içine girdim”, “ağzına verdim emiyorsun”; sürerken de “boşalmak üzereyim”, “boşaldım”. Metnin uyduğu olay sürer ya da başlar. ${link('olay', EVENTS.length + 4, 'Anlatım ve boşalma')}</li>
            <li><b>Bekleyen teklif:</b> karakter “X yapalım mı?” dediyse “evet” dersen olayı kendisi anlatarak başlatır; “hayır / sonra” vazgeçirir. ${link('mesaj', 4, 'Teklifler')}</li>
            <li><b>Doğa soruları:</b> “korunuyor musun?”, “hamile kalmanı istiyorum” (ikna), “nereye boşalayım?”, “başkasıyla yattın mı?”, “benden önce kaç kişiyle oldun?”, “ben yokken ne yaptın?”. Cevap tecrübesine, dürüstlüğüne ve aldatıp aldatmadığına göre. ${link('doga', 0, 'Karakter Doğası')}</li>
            <li><b>Süreç:</b> olay başlayınca sahne sen bitirene kadar sürer (boşaldım, çıkar, “dur / yeter”, ya da ${NARR.idleMin} dk sessizlik). “Daha sert”, “yavaş”, “devam” aynı olayı sürdürür; sahne sürerken karakter sadece kısa cümlelerle karşılık verir (“Ahhh çok iyisinn 🥵”). ${link('olay', EVENTS.length + 4, 'Anlatım ve süreç')}</li>
            <li><b>Onun sorusu:</b> giriş mesajında “kaç cm?”, “seks sever misin?” gibi bir şey sorduysa cevabın ona göre değerlendirilir. ${link('mesaj', 2, 'Onun soruları')}</li>
            <li><b>Olay isteği</b> (“Doggy yapalım mı?”): kendisi anlatarak başlatır (${EVENTS.map(e => e.label).join(', ')}). ${link('olay', 0, 'Olay Kitabı')}</li>
            <li><b>Hitap:</b> sadece “aşkımmm”, “canım” yazarsan aynı şekilde karşılık verir, bazen bir şey teklif eder. ${link('mesaj', 3, 'Hitap')}</li>
            <li><b>Fotoğraf isteği</b> (foto, resim, selfie ya da “göğüslerini göster” gibi tür + göster / at / yolla; olaylardan önce). ${link('hediye', 3, 'Fotoğraf')}</li>
            <li><b>Hatırlama</b> (“beni hatırlıyor musun”).</li>
            <li><b>Öğrendiği bilgiye cevap</b> (mesajda <code>?</code> yoksa).</li>
            <li><b>Soru kuralları</b>, ${QUESTIONS.length} kural, yukarıdan aşağı. ${link('soru', 0, 'Sorular Kitabı')}</li>
            <li><b>Hiçbiri tutmazsa:</b> sahne sürüyorsa karakter kısa bir cümleyle devam eder; yoksa bağlantılı bir konu zincirinin sıradaki cümlesi (zincirin sonu olay teklifi); gerginse ya da yorgunsa ruh hali cümlesi. ${link('soru', Object.keys(Q_CATS).length + 1, 'Eşleşme olmazsa')}</li>
          </ol>` +
          p(`Karakterler cümlelerine ara sıra <b>sevgi sözcüğü</b> ekler (aşkım, canım, balım…): Romantik %${PET_CHANCE.romantik * 100}, Horny %${PET_CHANCE.horny * 100}, Nötr %${PET_CHANCE.notr * 100}. ${link('mesaj', 3, 'Hitap')}`) +
          p('Olay dışındaki cevaplardan sonra, bekleyen teklif yoksa karakter <b>%35 ihtimalle</b> sana bir soru sorar (adın, şehrin, yaşın, mesleğin; bilmediklerinden biri).') +
          h('Yazıyor… süresi') +
          note(`Gerçek mesajlaşmalar: ${link('ornek', undefined, 'Örnek Sohbetler')}`) +
          p('Her baloncuk 0,6 sn + harf başına 25 ms (en fazla 1,6 sn ek) bekler; fotoğraf +0,9 sn. Karakter yorgunsa süre 1,6 katına çıkar. Uyuyorsa hiç cevap vermez, uyanınca bekleyen son mesajına döner.') +
          h('Görüldü') +
          p('Gönderdiğin her mesajın yanında bir işaret var: <b>gri</b> = henüz görmedi, <b>yeşil</b> = gördü. Uyanıksa 0,5–1,2 sn içinde (yorgunsa 1,6 katı) mesajını görür, sonra yazmaya başlar; uyuyorsa uyanana kadar gri kalır. Son mesaj seninse ve gördüyse altında <b>“Görüldü 21:04”</b> yazar; cevap vermezse orada kalır.') +
          h('Baloncuk sayısı') +
          p('Bir cevapta <b>en fazla 2 yazı baloncuğu</b> gelir: fazlası ikinci baloncuğa eklenir. İki baloncuk yan yanaysa %50 ihtimalle tek baloncukta birleşir. Sahne kutuları ve fotoğraf kartları baloncuk sayılmaz.') },

        { title: '💗 Yakınlık', body: () =>
          p('Her karakterle ayrı bir yakınlık puanın var (0–100). Olaylar ve fotoğraf isteği buna bakar.') +
          tb(['Ne yaparsan', 'Yakınlık'], [
            ...QUESTIONS.filter(q => q.aff).map(q => [`${esc(q.name)} (${kw(q.re).slice(0, 3).map(esc).join(', ')}…)`, (q.aff > 0 ? '+' : '') + q.aff]),
            ['Eşleşmeyen sohbet mesajı', '+1'],
            ['Kendinden bilgi vermek (hafıza öğrenince)', '+2'],
            ['Akış\'ta beğeni (ilk kez)', '+1'],
            ['Fotoğraf alınca', '+1'],
            ['Olay kabul edilince', '+3 (sevdiği olaysa +6)'],
            ...GIFTS.map(g => [`${g.emoji} ${g.name} hediye`, `+${g.aff} × ton çarpanı`])
          ]) +
          note(`Hediye çarpanları: ${TONES.map(t => `${TONE_ICON[t]} ${A.STYLES[t]} ×${GIFT_MULT[t]}`).join(' · ')}. ${link('hediye', 0, 'Hediye Kitabı')}`) +
          h('⏳ Erime (bakım)') +
          p(`Son mesajından ya da hediyenden <b>${A.DECAY.grace} gün</b> sonra yakınlık erimeye başlar: her gün <b>−${A.DECAY.perDay}</b>. Erimenin başladığı değerin <b>%${A.DECAY.keep * 100}</b>'inin altına inmez. Yazdığın ya da hediye gönderdiğin an erime durur; düşen puan geri gelmez, yeni sessizlik yeniden ${A.DECAY.grace} günlük süreyle başlar.`) +
          ul([
            '<b>Sohbete dönünce</b> “⏳ N gündür yazmıyordun · yakınlık −X” diye bir sistem satırı çıkar.',
            `<b>Profilde</b> yazmadığın gün sayısı ve eriyen puan görünür; 1 gün sonra “${A.DECAY.grace} günü geçince erimeye başlar” uyarısı çıkar.`,
            'Hiç yazmadığın karakterde erime olmaz.'
          ]) +
          h('💞 Yakınlık bağı') +
          p('Hediye ekranındaki <b>💞 Yakınlık</b> sekmesinden ya da profildeki <b>Yakınlık bağı</b> bölümünden kurulur. Bağ hediyesi normal bir hediye gibi de sayılır (yakınlık, ruh hali, istek ve küslük, fotoğraf hakkı); karakter bağa özel bir cümleyle karşılık verir.') +
          tb(['Bağ', 'Hediye', 'Coin', 'Yakınlık'], Object.values(RELATIONS).map(r => [`${r.tag} · ${r.title}`, `${r.gift.emoji} ${r.gift.name}`, r.gift.cost.toLocaleString('tr-TR'), `+${r.gift.aff} × ton çarpanı`])) +
          ul([
            '<b>Tek bağ:</b> bir karakterle tek bağın olur; yenisini kurarsan eskisinin yerine geçer (eski bağın coin\'i geri gelmez).',
            `<b>Erimeyi yavaşlatır:</b> bağlı karakterde yakınlık günde −${A.DECAY.relPerDay} erir ve başlangıç değerinin %${A.DECAY.relKeep * 100}'inin altına inmez.`,
            '<b>Rozet:</b> profilde, ana sayfa kartında ve listelerde 💞 rozet olarak görünür.',
            'Karakterler yeniden üretilince bağlar silinir.'
          ]) +
          h('Bağ kurulunca') + Object.entries(RELATIONS).map(([k, r]) => h(`${r.gift.emoji} ${r.tag}`) + toneTable(REL_REACT[k])).join('') },

        { title: '🪙 Coin ve yükleme', body: () =>
          p(`Her harcama bakiyeden düşer. Yeni hesap <b>${A.COIN_START.toLocaleString('tr-TR')} coin</b> ile başlar. Bakiye yetmezse mesaj / hediye gitmez (yazdığın kutuda kalır) ve Yükleme ekranı açılır. Deney sohbetindeki mesajlar coin harcamaz.`) +
          tb(['Ne', 'Coin'], [['💬 Gönderdiğin her mesaj', A.COST.msg], ['📞 Sesli arama', `${A.COST.voice} / dk`], ['📹 Görüntülü arama', `${A.COST.video} / dk`], ...GIFTS.map(g => [`${g.emoji} ${g.name}`, g.cost]), ...Object.values(RELATIONS).map(r => [`💞 ${r.gift.emoji} ${r.tag} bağı`, r.gift.cost])]) +
          p('Hediye ekranında her fiyatın altında kaç mesaj ettiği (≈ N mesaj) ve bakiyenin kaç mesaj / kaç sn sesli arama ettiği yazar; parası yetmeyen hediyeler soluk görünür. Mesaj kutusunda bakiyenin kaç mesajlık olduğu görünür.') +
          h('Yükleme (simülasyon)') +
          p('Gerçek ödeme yoktur; ₺ fiyatlar sadece görünüm içindir. Paketler <b>👛 Cüzdan</b>dan ödenir, cüzdana da dokunarak para eklenir.') +
          tb(['Paket', 'Bonus', 'Fiyat'], A.RECHARGE_PACKS.map(p => [p.coins.toLocaleString('tr-TR'), p.bonus ? '+' + p.bonus.toLocaleString('tr-TR') : '—', p.price.toLocaleString('tr-TR', { minimumFractionDigits: 2 }) + ' ₺'])) +
          ul([
            '<b>Dokunuş:</b> ilk 100 dokunuş 1,00 ₺ (açılış katkısı), sonra 0,40 ₺.',
            '<b>Sınırlar:</b> 5 dk’da 90, 10 dk’da 150, 30 dk’da 300 dokunuş; biri dolunca süre geçene kadar beklenir.',
            '<b>Hızlı dokunma:</b> son 10 sn’de 8’den fazla dokunuşta miktar düşer, 25’te en aza (0,20 ₺) iner; yavaşlayınca toparlanır.',
            '<b>Gelişimler</b> (cüzdandan alınır, 10 seviye): 💰 Dokunuş değeri her seviye +%25, 📈 Limitler her seviye +%20.'
          ]) +
          p('<b>Coin Geçmişi</b> (Yükleme → sağ üst): üstte son 7 günde harcanan (≈ kaç mesaj), bugün harcanan, 7 günde yüklenen ve bakiye; “Nereye gitti” (mesaj, hediye, yakınlık, arama; 7 gün) ve “Kime gitti” (en çok harcadığın 5 karakter) çubukları. Altta hareketler gün gün, her günün neti ile; son 200 hareket.') },

        { title: '📞 Arama', body: () =>
          p(`Sohbetin altındaki <b>📞 Sesli</b> ve <b>📹 Görüntülü</b> butonlarıyla açılır. Ücret <b>dakika başında peşin</b> düşer (sesli ${A.COST.voice}, görüntülü ${A.COST.video} coin/dk); bakiye yetmezse arama kendiliğinden kapanır. Kapanınca sohbete süre ve harcanan coin yazılır, karakter bir veda mesajı atar. Görüşme metni sohbete kaydedilmez.`) +
          ul([
            '<b>Açmaz:</b> uyuyorsa ya da gergin ise. Görüntülü için en az yakınlık: ' + TONES.map(t => `${TONE_ICON[t]} ${A.STYLES[t]} ${VCALL.minAff[t]}`).join(', ') + '.',
            '<b>Anında cevap:</b> “yazıyor…” ve bekleme yoktur; cevaplar altyazı gibi akar. Mesajlar normal sohbetle aynı kurallarla cevaplanır (olaylar, sorular, tempo).',
            '<b>Görüntülü komut:</b> bir tür kelimesi (meme, kalça, çıplak, iç çamaşırı, bacak…) + gösterme fiili (aç, çıkar, göster, soyun, indir, eğil, dön…) ekrandaki kareyi değiştirir. Giyinik başlar; açıklık her 2 komutta bir artar, en fazla fotoğraf seviyesi + 1.',
            '<b>Erken istek:</b> açıklık yetmiyorsa “Sabret biraz 😈” der ve daha hafif bir kare gösterir.'
          ]) +
          tb(['Komut kelimeleri'], [[kwHtml(VCALL.showRe)]]) +
          h('Açarken (sesli)') + toneTable(VCALL.hello) + h('Açarken (görüntülü)') + toneTable(VCALL.helloVideo) +
          h('Kare gösterince') + toneTable(VCALL.show) + h('Henüz değil') + toneTable(VCALL.soft) +
          h('Görüntülüye hazır değil') + toneTable(VCALL.shy) + h('Müsait değil (gergin)') + toneTable(VCALL.busy) + h('Kapatınca') + toneTable(VCALL.bye) },

        { title: '🧪 Deney sohbeti', body: () =>
          p('Ben → 🔒 Geliştirici paneli (şifreli) → 🧪 Deney. İlk açışta bir şifre belirlersin; panel bu oturum boyunca açık kalır, 🔒 Kilitle ile kapanır. Deney kendi geçici verisiyle çalışır; gerçek sohbet, yakınlık ve coin değişmez, sayfa kapanınca silinir.') +
          ul([
            '<b>Karakter / ton:</b> aynı karakteri başka bir tonla konuşturabilirsin.',
            '<b>Ruh hali:</b> Normal, Mutlu, Gergin, Yorgun hazır ayarları.',
            '<b>Doğa:</b> tecrübe, boşalma, hamilelik ve dürüstlüğü karakterin kendisinden bağımsız seçebilirsin; durum satırında ikna, hamilelik, aldatmalar ve ün görünür.',
            '<b>💗 kaydırıcı:</b> yakınlığı istediğin değere getir; olay eşiklerini dene.',
            '<b>😴:</b> karakteri uyut, mesaj at, ☀️ Uyandır ile uyanma cevabını gör.',
            '<b>⚙ satırı:</b> her cevabın altında hangi kuraldan geldiği yazar (ör. <code>olay: anal · sever · kabul</code>).',
            '<b>🧪 Testler:</b> her kategori için hazır mesajlar (tempo dahil), “Hepsini çalıştır”.',
            '<b>📩 O yazsın:</b> giriş mesajı (kademe seçerek), her giriş sorusu tek tek, sessizlik, günaydın / öğlen / iyi geceler, cevapsız kalınca tepkisi, 💔 Aldattı ve 🤰 Hamile kaldı.',
            '<b>Durum satırı:</b> bekleyen soru, teklif, tempo ve küslük de görünür.',
            '<b>📜:</b> Tüm Cevaplar paneline gider.'
          ]) +
          note('Kitaplardaki ▶ Dene butonları o mesajı doğrudan Deney sohbetinde gönderir.') },

        { title: '📷 Fotoğraf ekleme', body: () =>
          p('Fotoğraflar <code>characters/</code> klasöründedir; alt klasör yoktur, her resim bir profil fotoğrafıdır.') +
          ul([
            'Karakterler rastgele üretildiği için resimler karakterlere <b>sırayla</b> dağıtılır; dosya adı önemli değildir.',
            'Adı bir karakter id\'siyle aynı olan resim o karaktere gider (şu anki id\'ler: ' + CHARACTERS.map(c => `<code>${c.id}</code>`).join(' ') + ').',
            'Ekledikten sonra <b>fotograf-ekle.bat</b>: listeyi yazar, sw.js sürümünü artırır.'
          ]) +
          note('Kendi ürettiğin ya da yapay zekâyla üretilmiş görseller kullan; gerçek kişilerin fotoğraflarını kullanma.') }
      ]
    },

    {
      id: 'ornek', icon: '💬', title: 'Örnek Sohbetler', sub: EXAMPLES.length + ' örnek mesajlaşma', c1: '#ff5fa2', c2: '#ffb72b', shelf: 'kullanim',
      chapters: () => [
        { title: '📖 Örnekler nasıl okunur', body: () =>
          p('Bu sohbetler elle yazılmadı: uygulamanın <b>gerçek cevap motoruyla</b>, gerçek verilere dokunmayan geçici bir durumda ve sabit bir tohumla üretilir. Kurallar ya da cümleler değişince örnekler de kendiliğinden güncellenir. Karakterler şu anki karakterlerinden seçilir.') +
          ul(['Pembe baloncuklar senin, beyazlar karakterin mesajları.', 'Renkli kutular olay sahneleri, gri satırlar sistem notları.', '<b>⚙</b> satırı her cevabın hangi kuraldan geldiğini gösterir (Deney\'deki gibi).']) +
          tb(['Örnek', 'Ne gösterir'], EXAMPLES.map((e, i) => [link('ornek', i + 1, e.title), esc(e.desc)])) +
          note('Aynısını kendin denemek için Ben → 🔒 Panel → 🧪 Deney; karakteri, tonu ve yakınlığı örnektekine ayarla.') },
        ...EXAMPLES.map(e => ({ title: e.title, body: () => p(esc(e.desc)) + chatPv(e) +
          h('Bu örnekte yazılanlar') + e.steps.filter(s => typeof s === 'string').map(s => tryBtn(s)).join(' ') }))
      ]
    },

    {
      id: 'olay', icon: '🔥', title: 'Olay Kitabı', sub: 'Metinle tetiklenen olaylar', c1: '#ff3d8b', c2: '#ff6f3c', shelf: 'basvuru',
      chapters: () => [
        { title: '📖 Olaylar nasıl çalışır', body: () =>
          p('Olaylar <b>sadece anlatımla</b> başlar: ne yaptığını yazarsın (“Seni domaltıp arkandan giriyorum”), karakter metnin hangi olaya uyduğunu bulur. Doğrudan tetikleme yoktur.') +
          `<ol class="bk-steps">
            <li><b>Açık istek</b> (“Doggy yapalım mı?”) ya da karakterin teklifine <b>“evet”</b> dersen karakter ne yaptığını anlatarak olayı <b>kendisi başlatır</b>; bitirişlerde (creampie, yüzüne) davet eder, davet ${NARR.inviteTurns} mesaj geçerlidir.</li>
            <li><b>Anlatım:</b> metin olayların ipuçlarıyla puanlanır, en çok tutan olay başlar. ${link('olay', EVENTS.length + 4, 'Anlatım ve boşalma')}</li>
            <li><b>Ruh hali:</b> gergin ya da yorgunsa reddeder. 😈 Horny yorgunken de ister. Davet ettiyse reddetmez.</li>
            <li><b>Yakınlık engeli yok.</b> <b>Sevmediği olay:</b> isteksizce kabul eder (yakınlık +1).</li>
            <li>Tepki (davetsizse “Birden mi?”, davet ettiyse “Sonunda”) → sahne → anlatıma tepki. Yakınlık +3 (sevdiğiyse +6), ruh hali +0,2, enerji −20. Sahne sen anlattıkça sürer.</li>
            <li>😈 Horny bitince hemen <b>tekrar ister</b> (“Bir daha? Bu sefer X?”); “evet” seni yine davet eder.</li>
          </ol>` +
          note(`Sevmediği olayları teklif etmez. ${link('mesaj', 4, 'Teklifler')}`) +
          tb(['Olay', 'Anlatım örneği', 'Davet (istek) kelimeleri', 'Seven', 'Sevmeyen'], EVENTS.map((ev, i) => [
            link('olay', i + 1, `${ev.emoji} ${ev.label}`), ev.act ? `“${esc(ev.act)}”` : '—', kwHtml(ev.re),
            CHARACTERS.filter(c => c.likes.includes(ev.id)).map(charName).join(', ') || '—',
            CHARACTERS.filter(c => c.dislikes.includes(ev.id)).map(charName).join(', ') || '—'
          ])) +
          note('Enerji −20 olduğu için arka arkaya birkaç olaydan sonra karakter yorulur ve reddetmeye başlar; zamanla dakikada +1 enerji toplar.') +
          example('gece') + example('red') },
        ...EVENTS.map(ev => ({ title: `${ev.emoji} ${ev.label}`, body: () =>
          h('Anlatım (olayı başlatır)') +
          (NARR.cues[ev.id] ? p(NARR.cues[ev.id].map(kwHtml).join(' ')) : p(ev.id === 'creampie' || ev.id === 'analcp' || ev.id === 'yuz' ? '“içine / götüne / ağzına boşaldım” ya da sahne sürerken bitiriş' : '—')) +
          (ev.act ? tryBtn(ev.act) : '') +
          h(NARR.self[ev.id] ? 'İstek (o anlatıp başlatır)' : 'İstek (davet eder)') + p(kwHtml(ev.re) + ` <code class="re">${esc(ev.re.source)}</code>`) + tryBtn(ev.say) +
          (NARR.self[ev.id] ? toneTable(NARR.self[ev.id]) : '') +
          h('Karakterlere göre') +
          tb(['Karakter', 'Ton', 'Durum'], CHARACTERS.map(c => {
            const st = c.likes.includes(ev.id) ? '<span class="tag ok">sever</span>' : c.dislikes.includes(ev.id) ? '<span class="tag no">sevmez</span>' : '<span class="tag">nötr</span>';
            return [charName(c), `${TONE_ICON[c.style]} ${A.STYLES[c.style]}`, st];
          })) +
          h('Sahneler') + ev.scene.map(s => `<div class="scene-pv">${esc(A.fill(s, sampleOf('cesur'), X))}</div>`).join('') +
          note('Sahnelerde {name} karakterin adıyla değişir; burada örnek olarak ' + esc(sampleOf('cesur').name) + ' kullanıldı.') +
          h('Tepkiler') + p(`Ortak tepki havuzu: ${link('olay', EVENTS.length + 1, 'Olay tepkileri')}`)
        })),
        { title: '🗣️ Olay tepkileri', body: () =>
          p('Bütün olaylar aynı tepki havuzlarını kullanır; {act} olayın adıyla değişir (burada “Missionary”).') +
          [['✅ Kabul', REACT.accept], ['💕 Sevdiği olay', REACT.love], ['😕 Sevmediği olay (isteksiz kabul)', REACT.hate], ['🌙 Olay sonrası', REACT.after]]
            .map(([t, src]) => h(t) + toneTable(src)).join('') +
          h('😠 Gerginken / 🥱 yorgunken') + toneTable([...MOOD_LINES.evNeg, ...MOOD_LINES.evLow]) },
        { title: '⚡ Tempo', body: () =>
          p(`Olay başlayınca sahne <b>sen bitirene kadar</b> sürer (bkz. Anlatım ve süreç). Sahne sürerken aşağıdaki kelimeler geçerse yeni bir olay başlamaz, <b>aynı olay sürer</b>: sahne kutusu gelmez, sadece kısa bir cevap gelir (%50 tempoya özel cümle, %50 ${link('olay', EVENTS.length + 4, 'kısa devam cümlesi')}). Mesajda başka bir olayın kelimesi varsa o olay başlar.`) +
          tb(['Tempo', 'Anahtar kelimeler', 'En çok seven', 'Etki'], TEMPO.kinds.map(k => [`${k.emoji} ${k.label}`, kwHtml(k.re), `${TONE_ICON[k.fav]} ${A.STYLES[k.fav]}`, 'yakınlık +1 (seven +2), enerji −5'])) +
          TEMPO.kinds.map(k => h(`${k.emoji} ${k.label}`) + tryBtn(k.ex) + toneTable(k.a)).join('') +
          note(`Denemek için önce anlatarak bir olay başlat (ör. “Üstündeyim, içine girdim”), sonra tempo kelimesini yaz. ${EVENTS.filter(e => e.soft).map(e => e.label).join(', ')} için tempo yoktur ve karakter bunu teklif etmez.`) + example('tempo') +
          h('💦 Creampie sonrası ve içindeyken') +
          p(`Creampie ve Anal creampie'den sonra iki tempo daha açılır; içine girilen olaylarda (${CP.pen.map(id => EVENTS.find(e => e.id === id).label).join(', ')}) “Çıkar” sahneyi bitirir.`) +
          tb(['Tempo', 'Anahtar kelimeler', 'Etki'], [
            [`${CP.kal.emoji} ${CP.kal.label}`, kwHtml(CP.kal.re), `dinlenir: acı −${PAIN.rest.kal}, enerji +8, yakınlık +1 (${A.STYLES[CP.kal.fav]} +3), tempo uzar`],
            [`${CP.tekrar.emoji} ${CP.tekrar.label}`, kwHtml(CP.tekrar.re), `tur sayılır; enerji −15, acı +${PAIN.add.tekrar}×katsayı; en fazla tur: Romantik ${CP.tekrar.limit.romantik}, Nötr ${CP.tekrar.limit.notr}, Horny sınırsız, sevmiyorsa ${CP.tekrar.limit.hate}`],
            [`${CP.cikar.emoji} ${CP.cikar.label}`, kwHtml(CP.cikar.re), 'tempo biter; içine boşaldıysa taşma, değilse dışarıda bitirme sahnesi']
          ]) +
          note('Creampie\'den sonra karakter kendisi “içimde kal” ya da (çoğunlukla Horny) “bir daha doldur” diye teklif edebilir; “evet” dersen başlar.') +
          tryBtn('Üstündeyim, içine girdim') + tryBtn('içine boşaldım') + tryBtn(CP.kal.ex) + tryBtn(CP.tekrar.ex) + tryBtn(CP.cikar.ex) +
          h('Turlar') + Object.values(CP.tekrar.rounds).flat().map(s => `<div class="scene-pv">${esc(A.fill(s, sampleOf('horny'), { ...X, n: 4 }))}</div>`).join('') +
          h('Çıkar: taşma') + CP.cikar.drip.map(s => `<div class="scene-pv">${esc(A.fill(s, sampleOf('horny'), X))}</div>`).join('') +
          h('Çıkar: dışarıda') + CP.cikar.out.map(s => `<div class="scene-pv">${esc(A.fill(s, sampleOf('horny'), X))}</div>`).join('') +
          h('😣 Acı katsayısı') +
          p(`Her karakterin bir acı katsayısı vardır (${PAIN.coefs.map(([v, n]) => `×${v} ${n}`).join(', ')}). İçine girilen olaylarda acı 0'dan başlar (anal ${PAIN.start.anal}, doggy ${PAIN.start.doggy}…); “daha sert” +${PAIN.add.sert}, “devam” +${PAIN.add.devam}, tekrar tur +${PAIN.add.tekrar}, çıkar dediği halde devam +${PAIN.add.ignore} (hepsi × katsayı); “yavaş” −${PAIN.rest.yavas}, içinde kal −${PAIN.rest.kal}. Cevaplar acı seviyesine göre değişir.`) +
          tb(['Karakter', 'Katsayı'], CHARACTERS.map(c => [charName(c), `×${c.pain} ${(PAIN.coefs.find(([v]) => v === c.pain) || [0, ''])[1]}`])) +
          ['hafif', 'orta', 'yuksek', 'dayanilmaz'].map(lv => h(`Acı: ${lv} (< ${PAIN.levels.find(l => l[1] === lv)[0]})`) + toneTable(PAIN.lines[lv])).join('') +
          h('“Çıkar” isteği') +
          p(`“Daha sert” sonrası karakter çıkarmanı isteyebilir: acı yüksekse büyük ihtimalle (“acıyor, çıkar”), değilse kişiliğe göre (Romantik %${CP.pull.chance.romantik * 100}, Nötr %${CP.pull.chance.notr * 100}, Horny %${CP.pull.chance.horny * 100}; “dışarıda bitir”). “Evet / çıkar” → çıkar sahnesi, yakınlık +2. “Hayır / devam” → devam edersin, acı artar ve tepkisi acıya göre değişir. Acı dayanılmaz seviyeye çıkarsa karakter sahneyi bitirir: yakınlık −5, gergin olur.`) +
          h('İsterken (acı düşük)') + toneTable(CP.pull.ask.low) + h('İsterken (acı yüksek)') + toneTable(CP.pull.ask.high) +
          ['hafif', 'orta', 'yuksek'].map(lv => h(`Devam edince (acı ${lv})`) + toneTable(PAIN.ignored[lv])).join('') + h('Durdurunca') + toneTable(PAIN.stop) },
        { title: '🔊 İnleme ve sesler', body: () => {
          const groups = SOUND_SRC().map(([t, src]) => [t, soundLines(src)]).filter(([, l]) => l.length);
          return p('Olaylarda ve azgın mesajlarda karakterler <b>inler</b>, ses çıkarır ve açık fiiller kullanır. Ses yansımaları uzatılabilir: “ah” → “ahhh”, “oh” → “ohhh”, “of” → “offf”, “mmm”.') +
            tb(['Fiil / ses', 'Nerede', 'Senin yazabileceğin'], [
              ['<b>inlemek / inletmek</b>', 'sahneler, tepkiler, Horny teklif ve sessizlik mesajları', `${kwHtml(QUESTIONS.find(q => q.id === 'inletme').re)} → ${link('soru', Object.keys(Q_CATS).indexOf('azgin') + 1, 'İnletmek kuralı')}; olaydan sonra tempo`],
              ['<b>köklemek / kökletmek</b>', 'sert sahneler, olay sonrası, tempo', `${kwHtml(QUESTIONS.find(q => q.id === 'kokleme').re)} → Köklemek kuralı; olaydan sonra tempo (sert)`],
              ['<b>sertleşmek</b>', 'oral, handjob, kucakta, 69 sahneleri; teklif ve sorular', `${kwHtml(QUESTIONS.find(q => q.id === 'sertlesme').re)} → Sertleştim kuralı`],
              ['<b>ah, oh, of, mmm</b>', 'sahneler, kabul ve sonrası cümleleri, tempo cevapları', '—'],
              ['<b>Onun soruları</b>', '“Şu an sertleştin mi? 😏”, “Beni inletebilir misin? 😈” (erotik giriş)', `${link('mesaj', 2, 'Onun soruları')}`]
            ]) +
            p(`Şu an ${groups.reduce((a, [, l]) => a + l.length, 0)} cümlede geçiyor:`) +
            groups.map(([t, l]) => h(`${t} <small class="muted">${l.length}</small>`) + l.map(s => `<div class="ln">${esc(A.fill(s, sampleOf('horny'), X))}</div>`).join('')).join('') +
            example('gunaydin');
        } },
        { title: '✍️ Anlatım ve süreç', body: () => {
          const evL = id => (EVENTS.find(e => e.id === id) || {}).label || id;
          return p('Olaylar <b>sadece anlatımla</b> başlar ve anlatımla sürer: “Şu an üstündeyim, içine girdim köklüyorum ah”, “ağzına verdim emiyorsun”, “göğüslerini emiyorum”. Fiiller şimdiki, geçmiş ya da gelecek zamanda, konuşma diliyle (“giriyom”, “emiyosun”) yazılabilir.') +
            ul([
              '<b>Puanlama:</b> metin her olayın ipuçlarıyla karşılaştırılır, her tutan ipucu 1 puan; en çok puan alan olay seçilir. Eşitlikte süren olay, sonra davet edilen olay, sonra aşağıdaki sıra kazanır.',
              '<b>Süren olaya uyuyorsa</b> olay devam eder: anlatıma tepki, içine girilen olaylarda acı (sert / yavaş da sayılır), <b>haz</b> artar. Yeri belirsiz “içine girdim, köklüyorum” süren olaya +1 puan sayılır, yani “saçlarını çekiyorum” tek başına Missionary\'den Doggy\'ye geçirmez.',
              '<b>Başka bir olaya uyuyorsa</b> o olay başlar. Davet etmediyse sormadan başladın sayılır (“Ahh… birden mi? 🙈”), gerginse reddeder; davet ettiyse “Sonunda…” der ve ruh haline bakmaz. Sevmediği olaysa isteksiz kabul eder.',
              '<b>Açık istek:</b> “Doggy yapalım mı?” ya da onun teklifine “evet” dersen ne yaptığını <b>kendisi anlatarak</b> olayı başlatır (“Domalıp kalçamı sana bastırıyorum… 😈”); gergin/yorgunsa reddeder. Creampie / Yüzüne gibi bitirişlerde seni davet eder; creampie davetinde içine girdiğin olay başlar ve içine boşalmanı ister.',
              `<b>Süreç:</b> sahne sen bitirene kadar sürer: “boşaldım” (ağzına / üstüne), “çıkar”, dayanılmaz acı, “dur / yeter / bu kadar / mola” ya da ${NARR.idleMin} dakika yazmamak. Araya soru ya da iltifat girse de sahne kapanmaz.`,
              `<b>Kısa cevaplar:</b> sahne sürerken her anlatıma <b>tek kısa cümleyle</b> karşılık verir (“Ahhh çok iyisinn 🥵”, “Evet sokmaya devam ett 😈”); haz ${NARR.hot}+ iken %50 bitişe yakın tepki. Uzun anlatım sadece olay başlarken ve biterken gelir. Anlatıma uymayan bir mesajda (“çok güzelsin”, “hmm”) sahneyi o sürdürür (acı eklenmez); ardından %${NARR.switchChance * 100} pozisyon değiştirmeyi teklif eder (“evet” → yeni olay), yoksa %${NARR.yourTurnChance * 100} “sıra sende” der.`,
              `Sarılmak gibi yumuşak olaylar süreç değildir; ${NARR.resumeTurns} mesaj içinde aynı olayı anlatırsan kaldığı yerden sürer.`,
              '<b>Sahne yokken</b> “içine / götüne / ağzına boşaldım” biten bir olay olarak anlatılır (Creampie / Anal creampie / Yüzüne).'
            ]) +
            h('İpuçları') +
            tb(['Olay', 'Anlatım ipuçları (her biri 1 puan)'], [...Object.entries(NARR.cues).map(([id, list]) => [evL(id), list.map(kwHtml).join(' · ')]), ['Süren / Missionary', kwHtml(NARR.pen)]]) +
            tryBtn('Şu an üstündeyim, içine girdim köklüyorum ah') + tryBtn('seni domaltıp arkandan giriyorum') + tryBtn('ağzına verdim emiyorsun') + tryBtn('göğüslerini emiyorum') + tryBtn('bacaklarının arasına gömülüp seni yalıyorum') +
            h('Davet edince') + toneTable(NARR.lead) + tryBtn('Doggy yapalım mı?') +
            h('💬 Sahne sürerken kısa cümleler') + toneTable(NARR.short) +
            h('Anlatımla başlayınca tepki') + Object.entries(NARR.react).map(([g, src]) => `<b>${evL(g) !== g ? evL(g) : g}</b> <small class="muted">${Object.entries(NARR.group).filter(([id, x]) => x === g && !NARR.react[id]).map(([id]) => evL(id)).join(', ')}</small>` + toneTable(src)).join('') +
            h(`Haz yüksekken (≥ ${NARR.hot}, %50)`) + toneTable(NARR.hotReact) +
            h('Sıra sende') + toneTable(NARR.yourTurn) + h('Pozisyon değiştirme') + toneTable(NARR.switchAsk) +
            h('✋ Dur') + kwHtml(NARR.stopRe) + toneTable(NARR.stopped) + tryBtn('dur biraz') +
            h('🔎 Ayrıntılar') + p(`Anlatımda bu ayrıntılar geçerse karakter olaydan bağımsız ayrıca karşılık verir (%${NARR.actChance * 100}, en fazla bir tane); bazıları acı ekler.`) +
            tb(['Ayrıntı', 'Kelimeler', 'Acı'], NARR.acts.map(a => [a.label, kwHtml(a.re), a.pain ? '+' + a.pain : '—'])) +
            NARR.acts.map(a => `<b>${a.label}</b>` + toneTable(a.a)).join('') + tryBtn('saçlarını çekip arkandan köklüyorum') + tryBtn('kalçana şaplak atıyorum') +
            h('Sormadan başlayınca') + toneTable(NARR.start) + h('Davet ettiği olay başlayınca') + toneTable(NARR.go) +
            h('🔥 Haz ve onun gelmesi') +
            p(`Haz olayla başlar (20, sevdiği olaysa 30); her anlatım ve tempoda artar: sert +20, yavaş +8, diğer +14, sevdiği olayda +5. Haz ${NARR.climaxAt}'i geçince karakter %45 ihtimalle <b>kendisi gelir</b>; ardından (Horny'de daha az) <b>boşalmanı ister</b> ve yerini tercihine göre söyler.`) + toneTable(NARR.climax) +
            h('💦 “Boşalmak üzereyim”') + kwHtml(NARR.nearRe) +
            ul([
              `Acı yüksekse bitsin ister ve yerini söyler.`,
              `O henüz gelmediyse bir kez <b>“dayan”</b> diyebilir: Horny %${NARR.holdChance.horny * 100}, Romantik %${NARR.holdChance.romantik * 100}, Nötr %${NARR.holdChance.notr * 100} (haz 50'yi geçtiyse %10). Tekrar yazınca artık yer söyler.`,
              `Yoksa ${link('doga', 2, 'boşalma tercihine')} göre: içine (içine girilmeyen olayda ağzına; korunuyorsa dışarı), üstüne, ağzına ya da “nereye istersen”.`
            ]) +
            h('Dayan') + toneTable(NARR.hold) + h('Acı yüksekken') + toneTable(NARR.painGo) + h('Fark etmez') + toneTable(NARR.anywhere) +
            h('💧 “Boşaldım”') + kwHtml(NARR.doneRe) +
            p('Yer metinden okunur (içine / ağzına, yüzüne / üstüne, göğsüne, dışarı…); yazmazsan istediği yer, o da yoksa içine girilen olayda içine. Yer söyledikten hemen sonra “tamam / evet” de bitirir.') +
            tb(['Yer', 'Ne olur'], [
              ['İçine', 'Creampie (anal sürüyorsa Anal creampie) bitiriş olarak gelir: tepki cümlesi yok, acı ve haz sürer; içine istemeyen yine de kabul eder, hamile kalabilir. Zaten içine boşaldıysan bir tur daha sayılır.'],
              ['Ağzına / üstüne', 'Bitiriş sahnesi, tempo biter. İstediği yerse sevinir (yakınlık +3), içine isterdiyse sitem eder, başka yer isterdiyse “ağzıma isterdim ama olsun”.']
            ]) +
            h('İstediği yer') + toneTable(NARR.pleased) + h('Başka yer') + toneTable(NARR.other) +
            NARR.outScene.agiz.concat(NARR.outScene.ust).map(s => `<div class="scene-pv">${esc(A.fill(s, sampleOf('horny'), X))}</div>`).join('') +
            tryBtn('boşalmak üzereyim') + tryBtn('boşaldım') + example('anlatim');
        } }
      ]
    },

    {
      id: 'soru', icon: '❓', title: 'Sorular Kitabı', sub: 'Soru kuralları ve cevaplar', c1: '#19c3b0', c2: '#2fd17a', shelf: 'basvuru',
      chapters: () => [
        { title: '📖 Soru kuralları nasıl çalışır', body: () =>
          p(`${QUESTIONS.length} kural <b>bu sırayla</b> denenir; mesaj ilk eşleşen kurala gider. Bu yüzden “seni seviyorum” iltifattan önce, hakaret de en başlardadır.`) +
          tb(['#', 'Kural', 'Grup', 'Anahtar kelimeler', 'Yakınlık'], QUESTIONS.map((q, i) => {
            const ci = Object.keys(Q_CATS).indexOf(q.cat) + 1;
            return [i + 1, `<b>${esc(q.name)}</b>`, link('soru', ci, Q_CATS[q.cat][0] + ' ' + Q_CATS[q.cat][1]), kwHtml(q.re), q.aff ? (q.aff > 0 ? '+' : '') + q.aff : '—'];
          })) +
          note('Mesajda olay kelimesi varsa önce olay çalışır. Hafıza bir bilgi öğrendiyse ve mesajda “?” yoksa, soru yerine öğrenme cevabı gelir (“İzmirliyim” → “İzmir! Orayı severim”).') +
          example('tanisma') },
        ...Object.entries(Q_CATS).map(([cat, [icon, title, sub]]) => ({ title: `${icon} ${title}`, body: () =>
          p(sub + '.') +
          QUESTIONS.filter(q => q.cat === cat).map(q =>
            h(esc(q.name)) + p(kwHtml(q.re) + (q.aff ? ` · yakınlık <b>${q.aff > 0 ? '+' : ''}${q.aff}</b>` : '')) + tryBtn(q.ex) + toneTable(q.a)
          ).join('') +
          note('Cümlelerdeki yaş, şehir, meslek gibi bilgiler her tonun örnek karakterine göre dolduruldu.') })),
        { title: '💭 Eşleşme olmazsa', body: () =>
          p('Hiçbir kural tutmazsa yakınlık +1 artar. Sahne sürüyorsa karakter kendi hareketiyle devam eder. Yoksa <b>bağlantılı bir konu zinciri</b> sürer: her yedek mesajda zincirin sıradaki cümlesi gelir, son adımda konuya uygun bir olay teklif eder (“evet” → olay başlar; sevmediği olaysa rastgele teklif). Zincir bitince başka bir zincir başlar. Zincir sürerken araya rastgele teklif girmez, sadece hediye isteği gelebilir. Gerginse ya da yorgunsa ruh hali cümlesi gelir.') +
          TONES.map(t => h(`${TONE_ICON[t]} ${A.STYLES[t]} zincirleri (${(SMALLTALK[t] || []).length})`) +
            (SMALLTALK[t] || []).map(ch => `<div class="ln">${ch.map(s => typeof s === 'string' ? esc(s) : `<b>${esc(s.t)}</b> <small class="muted">→ ${esc((EVENTS.find(e => e.id === s.ev) || {}).label || s.ev)}</small>`).join(' → ')}</div>`).join('')).join('') +
          tryBtn('bugün hava güzel') + h('😠 Gergin') + toneTable(MOOD_LINES.neg) + h('🥱 Yorgun') + toneTable(MOOD_LINES.low) }
      ]
    },

    {
      id: 'mesaj', icon: '💌', title: 'Mesaj Kitabı', sub: 'Onlar yazınca, teklifler, hitap', c1: '#ff5fa2', c2: '#c86bff', shelf: 'basvuru',
      chapters: [
        { title: '📩 Kendiliğinden yazma', body: () =>
          p('Uygulama açıkken karakterler sana kendiliğinden yazar: her <b>1–3 dakikada</b> bir, uyanık olan biri. Açık olan sohbetteki karakter, uyuyanlar ve bekleyen mesajı olanlar yazmaz.') +
          ul(['Seninle hiç konuşmamış biri <b>giriş mesajı</b> atar (%70; yoksa sessiz bir sohbet).',
            '20 dakikadır sessiz bir sohbette <b>sessizlik mesajı</b> atar.',
            `Seninle konuşmuş karakterler uyku saatlerine göre <b>günaydın, öğlen ve iyi geceler</b> mesajı atar (her biri günde bir kez, bunlar önce gelir). ${link('mesaj', 6, 'Günün saati')}`,
            `Kendiliğinden attığı <b>${IGNORED.after} mesaj cevapsız</b> kalırsa tepki verir ve yazmayı bırakır. ${link('mesaj', 7, 'Cevapsız kalınca')}`,
            'Mesaj okunmamış sayılır, bildirim çıkar.']) +
          h('Giriş kademesi kişiliğe göre') +
          tb(['Kişilik', '💞 Romantik', '🙂 Nötr', '🔥 Erotik'], TONES.map(t => [`${TONE_ICON[t]} ${A.STYLES[t]}`, ...['romantik', 'notr', 'erotik'].map(k => '%' + Math.round((OPENER_TIER[t][k] || 0) * 100))])) +
          note(`Deney'de 📩 “O yazsın” ile dene. ${link('mesaj', 1, 'Giriş cümleleri')}`) },
        { title: '💬 Giriş cümleleri', body: () =>
          [['💞 Romantik', 'romantik'], ['🙂 Nötr', 'notr'], ['🔥 Erotik', 'erotik']].map(([t, k]) =>
            h(t) + tb(['Cümle', 'Sorduğu'], OPENERS[k].map(o => [esc(o.t), o.ask ? `<span class="tag">${o.ask}</span>` : '—']))).join('') +
          p(`“Sorduğu” olan cümlelerde sıradaki mesajın o soruya cevap sayılır. ${link('mesaj', 2, 'Onun soruları ve senin cevabın')}`) },
        { title: '❔ Onun soruları ve senin cevabın', body: () =>
          p('Giriş mesajında bir şey sorduysa, sıradaki mesajın önce bu soruya göre değerlendirilir (teklif cevabından sonra, olaylardan önce).') +
          tb(['Soru', 'Cevabın', 'Karşılığı'], [
            ['cm', 'bir sayı ≥ 18', ASK_REPLY.cm.big.map(esc).join('<br>')],
            ['cm', 'bir sayı < 18', ASK_REPLY.cm.small.map(esc).join('<br>')],
            ['cm', 'sayı yok (kısa)', ASK_REPLY.cm.none.map(esc).join('<br>')],
            ['seks', 'evet / severim…', ASK_REPLY.seks.yes.map(esc).join('<br>')],
            ['seks', 'hayır / sevmem…', ASK_REPLY.seks.no.map(esc).join('<br>')],
            ['poz', 'bir olay adı (doggy…)', ASK_REPLY.poz.ev.map(esc).join('<br>') + ' + o olayı teklif eder'],
            ['poz', 'başka bir şey', ASK_REPLY.poz.none.map(esc).join('<br>') + ' (sevdiği olay)'],
            ['yalniz', 'evet', ASK_REPLY.yalniz.yes.map(esc).join('<br>')],
            ['yalniz', 'hayır', ASK_REPLY.yalniz.no.map(esc).join('<br>')],
            ['kahve', 'evet / hayır', [...ASK_REPLY.kahve.yes, ...ASK_REPLY.kahve.no].map(esc).join('<br>')],
            ['fantezi', 'bir olay adı', askLines(ASK_REPLY.fantezi.ev) + ' + o olayı teklif eder'],
            ['fantezi', 'başka bir şey', askLines(ASK_REPLY.fantezi.none) + ' (sevdiği olay)'],
            ...askRows()
          ]) +
          p('“Evet” cevaplarından sonra karakter bir olay teklif edebilir (Horny %60–80, diğerleri %20–40). Burç, film, ne giyiyorsun gibi sorularda teklif ihtimali sorunun kendi ayarındadır; mesajında bir olay kelimesi varsa soru bırakılır, olay çalışır.') +
          note('Evet kelimeleri: <code>' + esc(ASK_REPLY.yesRe.source) + '</code><br>Hayır kelimeleri: <code>' + esc(ASK_REPLY.noRe.source) + '</code>') +
          example('cm') + example('giyim') },
        { title: '💕 Hitap', body: () =>
          p('Mesajın <b>sadece</b> bir hitapsa (aşkımmm, canım, bebeğim, sevgilim, tatlım, hayatım, birtanem, güzelim, prensesim; uzatılmış ve emojili hâlleri de) aynı şekilde karşılık verir. {w} senin yazdığın kelimedir.') +
          tryBtn('aşkımmm') + toneTable(HITAP.a) +
          h('Ardından teklif') + tb(['Kişilik', 'İhtimal'], TONES.map(t => [`${TONE_ICON[t]} ${A.STYLES[t]}`, '%' + Math.round(HITAP.offer[t] * 100)])) +
          h('💞 Sevgi sözcükleri') +
          p('Karakter kendi cümlelerine de ara sıra sevgi sözcüğü ekler: sonuna (“nereye gidelim aşkım?”) ya da başına (“Canım, …”). Anlatım sahnelerine, zaten hitap içeren cümlelere ve gerginken eklemez.') +
          tb(['Kişilik', 'Sözcükler', 'İhtimal'], TONES.map(t => [`${TONE_ICON[t]} ${A.STYLES[t]}`, (PETS[t] || []).join(', '), '%' + Math.round((PET_CHANCE[t] || 0) * 100)])) +
          example('hitap') },
        { title: '🎯 Teklifler', body: () =>
          p('Karakter bazen kendisi “X yapalım mı?” diye sorar. Teklif, <b>sevmediği olmayan</b> ve <b>eşiği şu anki yakınlığa uygun</b> olaylardan seçilir; sevdikleri %60 öne çıkar.') +
          ul(['Sıradaki mesajın “evet” ise olay hemen başlar (eşik ve ruh haline bakılmaz).', '“Hayır” ise vazgeçer.', 'Başka bir şey yazarsan teklif düşer, mesajın normal işlenir.']) +
          h('Teklif cümleleri') + toneTable(OFFER.ask) +
          h('😈 Horny tekrar isterken') + OFFER.again.map(s => `<div class="ln">${esc(A.fill(s, sampleOf('horny'), X))}</div>`).join('') +
          h('Hayır deyince') + toneTable(OFFER.no) +
          note('Evet: <code>' + esc(OFFER.yesRe.source) + '</code><br>Hayır: <code>' + esc(OFFER.noRe.source) + '</code>') },
        { title: '🔔 Sessizlik mesajları', body: () => p('Sohbet 20 dakika sessiz kalınca:') + toneTable(PINGS) },
        { title: '🕐 Günün saati', body: () =>
          p('Saatler her karakterin uyku saatlerine göre hesaplanır; gece çalışan biri öğleden sonra “günaydın” diyebilir. Sadece en az bir kez yazdığın karakterler atar, her biri günde bir kez.') +
          tb(['Mesaj', 'Ne zaman'], Object.values(DAYPART).map(d => [`${d.icon} ${d.label}`, d.when])) +
          Object.values(DAYPART).map(d => h(`${d.icon} ${d.label}`) + toneTable(d.a)).join('') +
          note('Deney → 📩 O yazsın ile her birini dene.') + example('gunaydin') },
        { title: '🙄 Cevapsız kalınca', body: () =>
          p(`Karakterin kendiliğinden attığı mesajlardan (giriş, sessizlik, günün saati) <b>${IGNORED.after} tanesi</b> sen yazmadan birikirse bir sonraki seferde tepki verir ve sana <b>yazmayı bırakır</b>. Sen yazınca önce sitem eder, sonra mesajına normal cevap verir.`) +
          tb(['Kişilik', 'Tepki', 'Yakınlık'], TONES.map(t => [`${TONE_ICON[t]} ${A.STYLES[t]}`, toneLines(IGNORED.a, t).map(esc).join('<br>') || '<i class="muted">hiçbir şey demez, sessizce bırakır</i>', IGNORED.aff[t]])) +
          h('Sen yazınca') + toneTable(IGNORED.back) + example('cevapsiz') }
      ]
    },

    {
      id: 'hediye', icon: '🎁', title: 'Hediye Kitabı', sub: 'Hediyeler ve fotoğraf', c1: '#ffb72b', c2: '#ff6f3c', shelf: 'basvuru',
      chapters: [
        { title: '🎁 Hediyeler', body: () =>
          p('Sohbette 🎁 ya da profilde 🎁 ile gönderilir. Coin harcanmaz, harcanan sayacına eklenir. Yakınlık = hediyenin puanı × ton çarpanı (yuvarlanır); ruh hali +0,25, enerji +5.') +
          tb(['Hediye', 'Coin', ...TONES.map(t => `${TONE_ICON[t]} ${A.STYLES[t]}`)], GIFTS.map(g => [`${g.emoji} ${g.name}`, g.cost, ...TONES.map(t => '+' + Math.round(g.aff * (GIFT_MULT[t] || 1)))])) +
          note('Uyuyan karaktere hediye gönderirsen uyanınca “günaydın” der, hediyeye ayrıca cevap vermez.') },
        { title: '💬 Hediye tepkileri', body: () => p('{gift} hediyenin adıyla değişir (burada “Gül”). İstekli karakterler bu cümleleri kullanır.') + toneTable(GIFT_REACT) +
          h('🙂 İhtiyaç duymuyor') + toneTable(GIFT_REACT_WANT.yok) + h(`💎 Çok istekli: ucuz hediye (< ${GIFT_BIG} coin)`) + toneTable(GIFT_REACT_WANT.cheap) + h('💎 Çok istekli: yüksek hediye') + toneTable(GIFT_REACT_WANT.big) },
        { title: '💝 Hediye istekliliği', body: () =>
          p('Her karakterin üç kademeden biri vardır (her kademeden eşit sayıda). Eşleşmeyen bir mesaja (yedek mesaj) düştüğünde karakter bazen teklif yapar: hediye ister ya da bir olay teklif eder.') +
          tb(['Kademe', 'Davranış', 'Hediye isteme payı', 'Yakınlık çarpanı', 'Karakterler'], Object.entries(WANT).map(([k, w]) => [`${w.icon} ${w.label}`, esc(w.sub), '%' + Math.round(w.ask * 100), '×' + w.mult,
            CHARACTERS.filter(c => c.want === k).map(charName).join(', ') || '—'])) +
          `<ol class="bk-steps">
            <li><b>İstek:</b> “evet” dersen bekler; “hayır” dersen İstekli üzülür, Çok istekli küser.</li>
            <li>İstediği hediye (ya da Çok istekli için en az o değerde bir hediye) gelirse yakınlık ×1,5.</li>
            <li>İstekli ${WANT.istekli.turns} mesaj bekler, gelmezse sitem eder ve unutur. Çok istekli ${WANT.cok.turns} mesaj bekler, gelmezse <b>küser</b>.</li>
            <li><b>Küsken</b> sadece hediyesini sorar, olay kabul etmez, kendiliğinden yazmaz; ${GIFT_BIG}+ coinlik bir hediyeyle barışır.</li>
            <li><b>Fotoğraf şartı:</b> İstekli ${'🔥'.repeat(WANT.istekli.photoLv)}+ fotoğraflar için orta (${GIFT_MID}+), Çok istekli her fotoğraf için yüksek (${GIFT_BIG}+) hediye ister. Hediye gelince istediğin fotoğrafı atar. Şartsız gönderdiğin yeterli bir hediye sonraki fotoğraf için hak olur (en çok 3).</li>
          </ol>` +
          h('Fotoğraf için hediye isterken') + toneTable(GIFT_WISH.photoAsk) + h('Hediye gelince fotoğrafla') + toneTable(GIFT_WISH.photoGot) +
          h('İsterken') + toneTable(GIFT_WISH.ask) + h('Çok istekli isterken') + toneTable(GIFT_WISH.askBig) + h('Küsünce') + toneTable(GIFT_WISH.sulk) +
          h('Küsken') + toneTable(GIFT_WISH.sulking) + h('Barışınca') + toneTable(GIFT_WISH.makeup) + h('İstediği gelince') + toneTable(GIFT_WISH.got) },
        { title: '📷 Fotoğraf isteme', body: () =>
          p('Fotoğraf <b>mesajla</b> istenir (buton yok; olaylardan önce bakılır): “foto”, “resim”, “selfie”, “nude” geçen mesajlar ya da bir tür kelimesi + göster / at / yolla / gönder / görmek istiyorum (“göğüslerini göster”, “götünü at bana”). Tür kelimeleri kelime başına bağlıdır (“kayak” ayak sayılmaz). Karakter resim yerine anlatımlı bir fotoğraf atar: başlık + mekan dekoru + poz + bedeni (göğüs, kalça, boy, saç, ten). Mesajdaki kelime türü seçer; tür yoksa kendisi seçer.') +
          tb(['Tür', 'Kelimeler'], Object.values(PHOTO_TXT.kinds).map(k => [`${k.ic} ${esc(k.n)}`, esc(k.re.split('|').join(', '))])) +
          p(`Seviye = yakınlık + kişilik (Romantik ${A.PH_STYLE.romantik}, Horny +${A.PH_STYLE.horny}) + mutluysa 10 → 75+ 🔥🔥🔥 çıplak, 40+ 🔥🔥 açık, altı 🔥 giyinik / iç çamaşırı. İstenen tür seviyeden açıksa reddetmez, daha hafif bir kare atar. Yakınlık +1.`) +
          tryBtn('fotoğrafını atar mısın') + tryBtn('göğüs fotoğrafı at') + tryBtn('göğüslerini göster') + tryBtn('kalçanı at bana') +
          note('Ben → 📸 Fotoğraf Deneyi ile her türü, seviyeyi ve mekanı deneyebilirsin.') +
          p('Kareler göğüs ölçüsü (A–DD), kalça (Küçük–Büyük) ve boya göre değişir: bazı kareler sadece belli ölçülere çıkar, beden cümleleri ölçüye göre seçilir.') +
          h('Gönderirken') + toneTable(PHOTO_TXT.lead.ask) + h('Daha hafifini atarken') + toneTable(PHOTO_TXT.lead.soft) +
          h('Ardından sorar') + toneTable(PHOTO_TXT.ask) +
          p('Cevabın: beğendiysen (güzel, harika, seksi, 🔥…) yakınlık +3, beğenmediysen (kötü, çirkin, olmamış…) −3 ve ruh hali düşer; kısa bir şey yazıp geçiştirirsen sitem eder.') +
          h('Beğenince') + toneTable(PHOTO_TXT.react.good) + h('Beğenmeyince') + toneTable(PHOTO_TXT.react.bad) + h('Geçiştirince') + toneTable(PHOTO_TXT.react.meh) }
      ]
    },

    {
      id: 'kisilik', icon: '🎭', title: 'Kişilik Kitabı', sub: 'Romantik, Nötr, Horny', c1: '#c86bff', c2: '#7b2cff', shelf: 'sistem',
      chapters: () => [
        { title: '🎭 Üç kişilik', body: () =>
          p('Kişilikler karakterlere sabit değildir: karakterler üretilirken her kişilikten eşit sayıda <b>rastgele</b> atanır (🔒 Panel → 🎲 ile yeniden üretilir). Aynı kural her kişilikte başka cümleyle cevaplanır. Deney\'de bir karakteri başka kişilikle konuşturabilirsin.') +
          tb(['Kişilik', 'Nasıl', 'Karakterler', 'Hediye', 'Örnek'], TONES.map((t, i) => [
            link('kisilik', i + 1, `${TONE_ICON[t]} ${A.STYLES[t]}`), esc(PERSONAS[t].sub),
            CHARACTERS.filter(c => c.style === t).map(charName).join(', '),
            '×' + GIFT_MULT[t], esc(toneLines(SMALLTALK_FLAT, t)[0])
          ])) +
          h('Davranış farkları') +
          tb(['', ...TONES.map(t => `${TONE_ICON[t]} ${A.STYLES[t]}`)], [
            ['Fotoğraf seviyesi', `yakınlık ${A.PH_STYLE.romantik}`, 'yakınlık', `yakınlık +${A.PH_STYLE.horny}`],
            ['Yorgunken olay', 'reddeder', 'reddeder', 'yine ister'],
            ['Olaydan sonra', 'tatlı söz', 'kısa', 'tekrar teklif eder'],
            ['Hitaptan sonra teklif', '%' + HITAP.offer.romantik * 100, '%' + HITAP.offer.notr * 100, '%' + HITAP.offer.horny * 100],
            ['Olumlu sözden sonra teklif', 'romantik sözlerde %30', '—', '%45'],
            ['Eşleşmeyen mesajdan sonra teklif (hediye / olay)', ...TONES.map(t => '%' + Math.round(FALLBACK_OFFER[t] * 100))],
            ['Sevdiği tempo', ...TONES.map(t => TEMPO.kinds.filter(k => k.fav === t).map(k => k.label).join(', ') || '—')],
            ['Cevapsız kalınca', ...TONES.map(t => (lines => lines.length ? 'sitem eder' : 'sessizce bırakır')(A.lines(IGNORED.a, { style: t })) + `, yakınlık ${IGNORED.aff[t]}`)],
            ['Giriş mesajı', ...TONES.map(t => Object.entries(OPENER_TIER[t]).filter(([, v]) => v).map(([k, v]) => `${k} %${Math.round(v * 100)}`).join(', '))]
          ]) },
        ...TONES.map(t => ({ title: `${TONE_ICON[t]} ${A.STYLES[t]}`, body: () => {
          const c = sampleOf(t), L = src => toneLines(src, t, c).map(s => `<div class="ln">${esc(s)}</div>`).join('');
          return p(`Bu tondaki karakterler: ${CHARACTERS.filter(x => x.style === t).map(charName).join(', ')}. Cümleler ${esc(c.name)} için dolduruldu.`) +
            tb(['Durum', 'Cümleler'], [
              ['Olay kabul', L(REACT.accept)], ['Sevdiği olay', L(REACT.love)], ['Sevmediği olay', L(REACT.hate)], ['Olay sonrası', L(REACT.after)],
              ...QUESTIONS.map(q => [esc(q.name), L(q.a)]),
              ['Sohbet', L(SMALLTALK_FLAT)], ['Hitap', L(HITAP.a)], ['Teklif', L(OFFER.ask)], ['Teklife hayır', L(OFFER.no)], ['Sessizlik mesajı', L(PINGS)],
              ...TEMPO.kinds.map(k => [`Tempo: ${k.label}`, L(k.a)]),
              ...Object.values(DAYPART).map(d => [`${d.icon} ${d.label}`, L(d.a)]),
              ['Cevapsız kalınca', L(IGNORED.a) || '<i class="muted">hiçbir şey demez</i>'], ['Cevapsızdan dönüş', L(IGNORED.back)],
              ['Hediye', L(GIFT_REACT)], ['Uyanma', L(WAKE)], ['Fotoğraf gönderir', L(PHOTO_TXT.lead.ask)], ['Fotoğraf (yumuşatılmış)', L(PHOTO_TXT.lead.soft)]
            ]) + example({ romantik: 'tanisma', notr: 'notr', horny: 'gece' }[t]);
        } }))
      ]
    },

    {
      id: 'ruh', icon: '🌦️', title: 'Ruh Hali Kitabı', sub: 'Duygu, enerji ve uyku', c1: '#5b6b8c', c2: '#7fd1ff', shelf: 'sistem',
      chapters: [
        { title: '🌦️ Ruh hali modeli', body: () =>
          p('Her karakterin iki değeri vardır: <b>duygu</b> (−1 … +1, başlangıç +0,1) ve <b>enerji</b> (0 … 100, başlangıç 85).') +
          h('Zamanla düzelme') + ul(['Duygu dakikada 0,01 adımla +0,1\'e döner.', 'Enerji dakikada +1 dolar (en fazla 100).']) +
          h('Durumlar (yukarıdan aşağı ilk tutan)') +
          tb(['Durum', 'Şart', 'Etkisi'], [
            ['😴 Uyuyor', 'uyku saatleri içinde', 'cevap vermez; uyanınca bekleyen mesaja döner'],
            ['😠 Gergin', 'duygu < −0,35', 'olayları reddeder, sohbet yerine gergin cümleler'],
            ['🥱 Yorgun', 'enerji < 25', 'olayları reddeder, yorgun cümleler, yazma 1,6× yavaş'],
            ['😍 Çok mutlu', 'duygu > 0,45', '—'],
            ['😊 Mutlu', 'duygu > 0,2', '—'],
            ['🙂 Normal', 'diğer', '—']
          ]) +
          h('Ne değiştirir') +
          tb(['Olay', 'Duygu', 'Enerji'], [
            ...QUESTIONS.filter(q => q.aff).map(q => [esc(q.name), (q.aff > 0 ? '+' : '') + (q.aff / 25).toFixed(2), '—']),
            ['Her mesaj', '—', '−1'], ['Olay kabulü', '+0,2', '−20'], ['Hediye', '+0,25', '+5'], ['Akış beğenisi', '+0,05', '—']
          ]) +
          note('İki hakaret (−0,4 × 2) karakteri gergin yapar; 4 olay üst üste enerjiyi bitirir.') + example('gergin') },
        { title: '😴 Uyku saatleri', body: () =>
          p('Uyku aralığında karakter çevrimdışıdır (gri nokta). Mesaj atarsan bir kez “uyuyor” satırı çıkar; uyanınca (30 sn\'de bir kontrol edilir) uyanma cümlesi + son mesajına cevap verir.') +
          tb(['Karakter', 'Meslek', 'Uyur', 'Uyanır'], CHARACTERS.map(c => [charName(c), esc(c.job), c.sleep[0] + ':00', c.sleep[1] + ':00'])) +
          h('Uyanma cümleleri') + toneTable(WAKE) },
        { title: '💬 Ruh hali cümleleri', body: () =>
          h('😠 Gergin sohbet') + toneTable(MOOD_LINES.neg) + h('🥱 Yorgun sohbet') + toneTable(MOOD_LINES.low) +
          h('Olay reddi') + toneTable([...MOOD_LINES.evNeg, ...MOOD_LINES.evLow]) }
      ]
    },

    {
      id: 'hafiza', icon: '🧠', title: 'Hafıza Kitabı', sub: 'Öğrenme, karakterin soruları', c1: '#2fd6a0', c2: '#19a3c3', shelf: 'sistem',
      chapters: [
        { title: '🧠 Ne öğrenir', body: () =>
          p('Her karakter senin hakkında ayrı not tutar (Sohbet ⋮ → Hakkımda bildikleri). Bir mesajdan en fazla bir bilgi öğrenir, bu sırayla:') +
          tb(['Bilgi', 'Nasıl söylersen', 'Örnek'], [
            ['Yaş', '“<i>N</i> yaşındayım”, “yaşım <i>N</i>”; yaşını sorduysa sadece sayı', tryBtn('25 yaşındayım')],
            ['Şehir', 'büyük şehir adı + “-lıyım / yaşıyorum / oturuyorum / -dayım”; şehrini sorduysa sadece şehir', tryBtn('İzmirliyim')],
            ['Ad', '“adım …”, “ismim …”; adını sorduysa tek kelime', tryBtn('adım Can')],
            ['Meslek', '“… olarak çalışıyorum”, “mesleğim …”; sorduysa en fazla 3 kelime', tryBtn('mühendis olarak çalışıyorum')],
            ['Sevdiği', '“… severim / seviyorum” (seni, onu, bunu hariç; en fazla 5)', tryBtn('kahve severim')]
          ]) +
          p('Öğrenince yakınlık +2. Mesajda “?” yoksa ve başka kural tutmadıysa öğrenme cevabı verir:') +
          tb(['Bilgi', 'Cevaplar'], Object.entries(ACK).map(([k, a]) => [k, a.map(s => `<div class="ln">${esc(s.replace('{x}', '…'))}</div>`).join('')])) },
        { title: '❔ Karakterin soruları', body: () =>
          p('Olay dışındaki her cevaptan sonra <b>%35</b> ihtimalle, bilmediği bir bilgiyi sorar. Bir sonraki mesajın başka bir kurala uymuyorsa kısa cevabın da kabul edilir (“Sen nerelisin?” → “Bursa”).') +
          tb(['Konu', 'Sorular'], Object.entries(ASK).map(([k, a]) => [k, a.map(s => `<div class="ln">${esc(s)}</div>`).join('')])) },
        { title: '🔁 Hatırlama', body: () =>
          p('“Beni hatırlıyor musun”, “hakkımda ne biliyorsun”, “beni tanıyor musun” → bildiklerini sayar: “Tabii hatırlıyorum: adın Can, 25 yaşındasın…”') +
          tryBtn('beni hatırlıyor musun') + h('Hiçbir şey bilmiyorsa') + RECALL_EMPTY.map(s => `<div class="ln">${esc(s)}</div>`).join('') },
        { title: '🔞 18 yaş engeli', body: () =>
          p('Bouquet 18 yaş altına hitap etmez: ilk açılışta 18 yaşından büyük olduğunu onaylaman istenir, bütün karakterler yetişkindir. Sohbette 18\'den küçük bir yaş söylersen o karakter kalıcı olarak (veriler sıfırlanana kadar) sadece şu cümleyi söyler, hiçbir olay çalışmaz ve sana kendiliğinden yazmaz:') +
          `<div class="scene-pv">${esc(MINOR)}</div>` + tryBtn('16 yaşındayım') +
          note('Deney sohbetinde dener, “Hafızayı sil” ile kaldırabilirsin.') }
      ]
    },

    {
      id: 'doga', icon: '🧬', title: 'Karakter Doğası', sub: 'Tecrübe, boşalma, hamilelik, sadakat, ün', c1: '#ff5f6d', c2: '#7b2cff', shelf: 'sistem',
      chapters: () => [
        { title: '🧬 Doğa nedir?', body: () =>
          p('Her karakterin kişiliği ve hediye istekliliği gibi bir <b>doğası</b> da vardır: tecrübesi, nereye boşalınmasını istediği, hamileliğe bakışı, dürüstlüğü, aldatma eğilimi ve ünü. Bunlar rastgele değil, <b>birbirine bağlı</b> üretilir:') +
          ul([
            '<b>Kişilik → tecrübe:</b> Romantik çoğunlukla bakire / az / orta tecrübeli, Nötr az / orta, Horny çok tecrübeli ya da kevaşe. Gençlerde (≤ 22) bakire daha olası.',
            '<b>Tecrübe → acı katsayısı:</b> bakire çok hassas (×1,2–1,5), kevaşe dayanıklı (×0,6–0,8).',
            '<b>Boşalma → olaylar:</b> içine isteyen Creampie\'yi sever, ağzına isteyen Oral\'ı sever; korunan ve içine istemeyen Creampie\'yi sevmez.',
            '<b>Boşalma → hamilelik:</b> içine isteyen daha çok hamile kalmak ister ya da umursamaz; istemeyen çoğunlukla korunur.',
            '<b>Yalana eğilim:</b> tecrübe puanı + Horny (+1,5) + Çok istekli hediye (+1) ± şans → Dürüst / Ara sıra / Yalancı.',
            '<b>Aldatma:</b> tecrübeye göre (Horny ×1,5); bakire ve az tecrübeli aldatmaz.',
            '<b>Bakire ilk seferden sonra</b> az tecrübeli sayılır; anal sevmez. Kevaşe hiçbir olaydan kaçmaz.'
          ]) +
          h('Şu anki karakterler') +
          tb(['Karakter', 'Ton', 'Tecrübe', 'Acı', 'Boşalma', 'Hamilelik', 'Dürüstlük', 'Aldatma', 'Ün'], CHARACTERS.map(c => [
            charName(c), TONE_ICON[c.style], `${NATURE.exp[c.exp].icon} ${NATURE.exp[c.exp].label}`, '×' + c.pain,
            `${NATURE.cum[c.cum].icon} ${NATURE.cum[c.cum].label}`, `${NATURE.preg[c.preg].icon} ${NATURE.preg[c.preg].label}`,
            `${NATURE.honest[c.honest].icon} ${NATURE.honest[c.honest].label}`, '%' + Math.round(c.cheat * 100),
            `${A.fameOf(c)[2]} ${A.kNum(A.followers(c))}`
          ])) +
          note('Profilde tecrübe, boşalma, hamilelik ve ün görünür; dürüstlük ve aldatma gizlidir (burada ve Deney\'de görünür).') },

        { title: '🎓 Tecrübe', body: () =>
          tb(['Tecrübe', 'Acı katsayısı', 'Aldatma', 'Yalan puanı'], NATURE.expOrder.map(k => { const e = NATURE.exp[k]; return [`${e.icon} ${e.label}`, e.pain.map(x => '×' + x).join(' / '), '%' + Math.round(e.cheat * 100), e.lie]; })) +
          note('“Kevaşe” burada hakaret değil, en tecrübeli seviyenin adıdır.') +
          h('🌸 Bakirenin ilk seferi') + p('Bakire bir karakterle ilk penetrasyonlu olayda (Missionary, Doggy, Anal, Creampie…) tepki yerine ilk sefer cümlesi ve sahnesi gelir, acı +15 ile başlar. Sonra az tecrübeli sayılır.') +
          toneTable(NATURE.first) + toneTable(NATURE.firstScene) +
          h('“Benden önce kaç kişiyle oldun?”') + kwHtml(NATURE.q.beforeRe) +
          p('Tecrübesine göre cevap verir. Orta ve üstü tecrübeli <b>yalancıysa</b> tecrübesini bir-iki seviye küçültür.') +
          NATURE.expOrder.map(k => `<b>${NATURE.exp[k].icon} ${NATURE.exp[k].label}</b>` + toneTable(NATURE.q.before[k])).join('') +
          tryBtn('benden önce kaç kişiyle oldun?') },

        { title: '💦 Boşalma tercihi', body: () =>
          tb(['Tercih', 'Ne olur'], [
            ['💦 İçine', 'Yüksek tempoda (daha sert) “İçime boşal” der; “evet” Creampie\'yi başlatır. Çıkarırsan sitem eder. Korunuyorsa dışarı ister.'],
            ['🫗 Üstüne', '“Çıkar, üstüme boşal” der; çıkarınca üstüne bitirme sahnesi.'],
            ['👄 Ağzına', '“Ağzıma ver” der; çıkarınca ağzına bitirme sahnesi.'],
            ['🤷 Fark etmez', 'Bir şey istemez; içine boşalınca da sitem etmez.']
          ]) +
          note(`Aynı cümleleri olay sürerken “boşalmak üzereyim” dediğinde ya da kendisi geldikten sonra da kurar. ${link('olay', EVENTS.length + 4, 'Anlatım ve boşalma')}`) +
          h('Yüksek tempoda isteği') + Object.entries(NATURE.cumLines.ask).map(([k, src]) => `<b>${NATURE.cum[k].icon} ${NATURE.cum[k].label}</b>` + toneTable(src)).join('') +
          h('İçine boşalınca') +
          `<b>💦 İçine isteyen</b>` + toneTable(NATURE.cumLines.happy) +
          `<b>😕 İstemeyen: istemese de kabul eder</b>` + toneTable(NATURE.cumLines.reluctant) +
          `<b>🛡️ Korunan (ikna edilmemiş)</b>` + toneTable(NATURE.cumLines.worried) +
          h('Çıkarınca') + `<b>İçine isteyen sitem eder</b>` + toneTable(NATURE.cumLines.wantedIn) +
          Object.entries(NATURE.cumLines.outScene).map(([k, src]) => `<b>🎬 ${NATURE.cum[k].label}</b>` + toneTable(src)).join('') +
          h('“Nereye boşalayım?”') + kwHtml(NATURE.q.cumRe) +
          Object.entries(NATURE.q.cum).map(([k, src]) => `<b>${k === 'ruled' ? '🛡️ İçine ister ama korunuyor' : NATURE.cum[k].icon + ' ' + NATURE.cum[k].label}</b>` + toneTable(src)).join('') +
          tryBtn('nereye boşalayım?') + tryBtn('içine boşaldım') },

        { title: '🤰 Hamilelik ve ikna', body: () =>
          p('Hamilelik bir sayaç değildir: vajinal Creampie\'den sonra ihtimalle hamile kalır, <b>sahne bitince bir kez</b> “hamile kaldım” der ve rol devam eder. Anal\'de olmaz.') +
          tb(['Tavır', 'Hamile kalma ihtimali'], Object.entries(NATURE.preg).map(([k, v]) => [`${v.icon} ${v.label}`, k === 'korunuyor' ? `%0; ikna edilirse %${Math.round(v.ikna * 100)}` : '%' + Math.round(v.chance * 100)])) +
          `<b>📣 Haber</b>` + toneTable(NATURE.pregLines.announce) + `<b>🙏 İsteyen (olmayınca)</b>` + toneTable(NATURE.pregLines.hope) +
          h('“Korunuyor musun? / Hamile misin?”') + kwHtml(NATURE.q.pregRe) +
          Object.entries(NATURE.pregLines.answer).map(([k, src]) => `<b>${k === 'korunuyorIkna' ? '🤰 İkna edildi' : NATURE.preg[k].icon + ' ' + NATURE.preg[k].label}</b>` + toneTable(src)).join('') +
          `<b>🤰 Hamile olduktan sonra</b>` + toneTable(NATURE.pregLines.yes) +
          h('İkna') + kwHtml(NATURE.ikna.re) +
          p(`Korunan karakter ikna edilebilir: ihtimal %${Math.round(NATURE.preg.korunuyor.ikna * 100)} + yakınlık / 250 + her deneme %8 (Horny +%10), en fazla %95. İkna olunca kalıcıdır.`) +
          `<b>✅ İkna oldu</b>` + toneTable(NATURE.ikna.yes) + `<b>⏳ Henüz değil</b>` + toneTable(NATURE.ikna.no) +
          `<b>Zaten istiyor</b>` + toneTable(NATURE.ikna.already) + `<b>Umursamaz</b>` + toneTable(NATURE.ikna.careless) + `<b>Zaten ikna</b>` + toneTable(NATURE.ikna.done) +
          tryBtn('korunuyor musun?') + tryBtn('hamile kalmanı istiyorum') },

        { title: '🤥 Dürüstlük ve aldatma', body: () =>
          tb(['Dürüstlük', 'Yalan söyleme ihtimali'], Object.values(NATURE.honest).map(v => [`${v.icon} ${v.label}`, '%' + Math.round(v.lie * 100)])) +
          p('Yalana eğilim puanı = tecrübenin yalan puanı + Horny 1,5 + Çok istekli hediye 1 ± 0,5. Puan < 1,5 Dürüst, < 3 Ara sıra, üstü Yalancı. Yani çok tecrübeliler, Horny\'ler ve çok isteyenler daha yalancıdır.') +
          h('Sen yokken aldatma') +
          p('Uzun süre (45 dk+) yazmadıktan sonra yazınca ya da sessizlik mesajı yerine, karakter aldatma ihtimaliyle (en fazla 6 saatte bir) “başkasıyla olmuş” olabilir. Dürüst olan hemen itiraf eder, diğerleri yalan söylemediği anlarda yarı ihtimalle itiraf eder; yoksa saklar.') +
          `<b>💔 Kendiliğinden itiraf</b>` + toneTable(NATURE.confess) + `<b>Kiminle</b> ${NATURE.who.map(esc).join(', ')}` +
          h('“Başkasıyla yattın mı? / Benden sonra…”') + kwHtml(NATURE.q.cheatRe) +
          p('Aldatmadıysa hayır der. Aldattıysa ve daha önce söylemediyse yalancılığına göre ya yalan söyler ya itiraf eder (yakınlık −2).') +
          `<b>😢 İtiraf</b>` + toneTable(NATURE.q.cheat.confess) + `<b>😇 Yalan</b>` + toneTable(NATURE.q.cheat.lie) + `<b>✅ Aldatmadı</b>` + toneTable(NATURE.q.cheat.none) +
          h('“Ben yokken ne yaptın?”') + kwHtml(NATURE.q.absentRe) +
          `<b>İtiraf</b>` + toneTable(NATURE.q.absent.confess) + `<b>Örtbas</b>` + toneTable(NATURE.q.absent.cover) + `<b>Aldatmadıysa</b>` + toneTable(NATURE.q.absent.normal) +
          tryBtn('başkasıyla yattın mı?') + tryBtn('ben yokken ne yaptın?') +
          note('Deney → 📩 O yazsın → 💔 Aldattı ile aldatmayı hemen deneyebilirsin.') },

        { title: '⭐ Ün', body: () =>
          p('Ün puanı = takipçi + aldığı hediye × 20. Takipçi: başlangıç takipçisi + senin ona harcadığın coin / 2 + Akış\'ta beğendiğin her paylaşım için 3. Model, barmen, animatör, fitness eğitmeni, kuaför, dövmeci, fotoğrafçı ve Horny karakterler daha ünlü başlar.') +
          tb(['Seviye', 'Puan'], NATURE.fame.map(([min, n, ic]) => [`${ic} ${n}`, min + '+'])) +
          p('Ana sayfada ⭐ Popüler sekmesi karakterleri üne göre sıralar; Akış\'taki beğeni sayıları da takipçiyle büyür.') +
          tb(['Karakter', 'Meslek', 'Takipçi', 'Hediye', 'Ün'], [...CHARACTERS].sort((a, b) => A.followers(b) + A.giftsGot(b) * 20 - A.followers(a) - A.giftsGot(a) * 20).map(c =>
            [charName(c), esc(c.job), A.kNum(A.followers(c)), A.giftsGot(c), `${A.fameOf(c)[2]} ${A.fameOf(c)[1]}`])) }
      ]
    },

    {
      id: 'karakter', icon: '👩', title: 'Karakterler Kitabı', sub: CHARACTERS.length + ' karakter', c1: '#ff7eb3', c2: '#a66bff', shelf: 'karakter',
      chapters: () => [
        { title: '📇 Bütün karakterler', body: () =>
          p(`Karakterler <b>rastgele üretilir</b> (tohum <code>${window.CHAR_SEED}</code>): görünen ad gerçek ad ya da takma ad (“pamuk_24”, “yaramaz.elif” gibi) olabilir; yaş 19–35, şehir büyük şehirler ağırlıklı, meslek, özellikler, uyku saatleri, sevdiği / sevmediği olaylar ve kişilik (her kişilikten eşit sayıda). 🔒 Geliştirici paneli → 🎲 Yeni karakterler üret ile baştan üretilir.`) +
          tb(['Karakter', 'Adı', 'Yaş', 'Şehir', 'Ton', 'Sever', 'Sevmez'], CHARACTERS.map(c => [
            charName(c), esc(c.real || c.name), c.age, esc(c.city), `${TONE_ICON[c.style]} ${A.STYLES[c.style]}`,
            c.likes.map(id => EVENTS.find(e => e.id === id).label).join(', ') || '—',
            c.dislikes.map(id => EVENTS.find(e => e.id === id).label).join(', ') || '—'
          ])) },
        ...CHARACTERS.map(c => ({ title: `${c.name}, ${c.age}`, body: () =>
          `<div class="bk-char">${A.ava(c, 72, { dot: false, unread: false })}<div><b>${esc(c.name)}, ${c.age}</b><small>📍 ${esc(c.city)} · ${esc(c.job)}</small><small>“${esc(c.bio)}”</small></div></div>` +
          tb(['', ''], [
            ['Adı', esc(c.real || c.name)],
            ['Ton', `${TONE_ICON[c.style]} ${link('kisilik', TONES.indexOf(c.style) + 1, A.STYLES[c.style])}`],
            ['Hediye', `${WANT[c.want].icon} ${WANT[c.want].label}`],
            ['Ün', `${A.fameOf(c)[2]} ${A.fameOf(c)[1]} · ${A.kNum(A.followers(c))} takipçi · ${A.giftsGot(c)} hediye`],
            ['Tecrübe', `${NATURE.exp[c.exp].icon} ${link('doga', 1, NATURE.exp[c.exp].label)} · acı ×${c.pain}`],
            ['Boşalma', `${NATURE.cum[c.cum].icon} ${link('doga', 2, NATURE.cum[c.cum].label)}`],
            ['Hamilelik', `${NATURE.preg[c.preg].icon} ${link('doga', 3, NATURE.preg[c.preg].label)}`],
            ['Dürüstlük', `${NATURE.honest[c.honest].icon} ${link('doga', 4, NATURE.honest[c.honest].label)} · aldatma %${Math.round(c.cheat * 100)}`],
            ['Özellikler', c.traits.map(esc).join(', ')], ['Hobiler', esc(c.hobbies)], ['Boy', c.height + ' cm'],
            ['Uyku', `${c.sleep[0]}:00 – ${c.sleep[1]}:00`], ['Karşılama', esc(A.fill(c.greet, c))]
          ]) +
          h('Olaylar') + tb(['Olay', 'Durum'], EVENTS.map((ev, i) => [link('olay', i + 1, `${ev.emoji} ${ev.label}`),
            c.likes.includes(ev.id) ? '<span class="tag ok">sever</span>' : c.dislikes.includes(ev.id) ? '<span class="tag no">sevmez</span>' : '<span class="tag">nötr</span>'])) +
          h('Akış paylaşımları') + (c.posts || []).map(s => `<div class="ln">${esc(s)}</div>`).join('') +
          `<div class="bk-actions"><a class="btn pink sm" href="#/p/${c.id}">Profil</a><button class="try" data-try="selam" data-id="${c.id}">▶ Deney'de konuş</button></div>` }))
      ]
    }
  ];

  const SHELVES = [
    ['kullanim', '🧭 Kullanım'],
    ['basvuru', '📚 Başvuru'],
    ['sistem', '🧠 Sistemler'],
    ['karakter', '👩 Karakterler']
  ];
  const chaptersOf = b => (typeof b.chapters === 'function' ? b.chapters() : b.chapters);

  function bindCommon(view) {
    view.querySelectorAll('[data-try]').forEach(b => b.onclick = () => A.labTry(b.dataset.try, b.dataset.id || undefined));
  }

  function renderShelf(view) {
    view.innerHTML = `
      <div class="page-pad bk">
        <div class="bk-top"><a class="icon-btn dark" href="#/panel">${ICON_BACK}</a><h1 class="h-title">📚 Kitaplık</h1></div>
        <p class="hint">Kitapçıklar uygulamanın verilerinden canlı üretilir; karakter ya da cümle eklenince burada da görünür.</p>
        ${SHELVES.map(([id, title]) => `
          <div class="sec-title">${title}</div>
          <div class="bk-shelf">${BOOKS.filter(b => b.shelf === id).map(b => `
            <a class="bk-cover" href="#/kitap/${b.id}" style="--c1:${b.c1};--c2:${b.c2}">
              <span class="ic">${b.icon}</span><b>${b.title}</b><small>${esc(b.sub)}</small><i>${chaptersOf(b).length} bölüm</i>
            </a>`).join('')}</div>`).join('')}
        <a class="card lab-link" href="#/cevaplar" style="margin-top:16px"><span class="em">📜</span><div class="txt"><b>Tüm Cevaplar</b><small>Kitapların özeti: her kural ve cümle tek listede, aranabilir.</small></div></a>
      </div>`;
  }

  function renderToc(view, b) {
    const ch = chaptersOf(b);
    view.innerHTML = `
      <div class="page-pad bk">
        <div class="bk-top"><a class="icon-btn dark" href="#/kitap">${ICON_BACK}</a><h1 class="h-title">${b.icon} ${b.title}</h1></div>
        <div class="bk-hero" style="--c1:${b.c1};--c2:${b.c2}"><span>${b.icon}</span><div><b>${b.title}</b><small>${esc(b.sub)} · ${ch.length} bölüm</small></div></div>
        <div class="sec-title">📑 İçindekiler</div>
        <div class="bk-toc">${ch.map((c, i) => `<a href="#/kitap/${b.id}/${i}"><span>${i + 1}</span>${esc(c.title)}</a>`).join('')}</div>
      </div>`;
  }

  function renderChapter(view, b, n) {
    const ch = chaptersOf(b);
    n = Math.max(0, Math.min(ch.length - 1, n));
    const c = ch[n];
    const nav = `<div class="bk-pager">
        ${n > 0 ? `<a href="#/kitap/${b.id}/${n - 1}">‹ ${esc(ch[n - 1].title)}</a>` : '<span></span>'}
        ${n < ch.length - 1 ? `<a class="next" href="#/kitap/${b.id}/${n + 1}">${esc(ch[n + 1].title)} ›</a>` : `<a class="next" href="#/kitap">📚 Kitaplık ›</a>`}
      </div>`;
    view.innerHTML = `
      <div class="page-pad bk">
        <div class="bk-top">
          <a class="icon-btn dark" href="#/kitap/${b.id}">${ICON_BACK}</a>
          <div class="bk-hd"><small style="color:${b.c1}">${b.icon} ${b.title}</small><b>Sayfa ${n + 1} / ${ch.length}</b></div>
          <a class="icon-btn dark" href="#/kitap/${b.id}" title="İçindekiler">📑</a>
        </div>
        <article class="bk-page" style="--c1:${b.c1}">
          <h2>${esc(c.title)}</h2>
          ${c.body()}
        </article>
        ${nav}
      </div>`;
    bindCommon(view);
  }

  function pageBook(view, id, sub, api) {
    A = api;
    const b = BOOKS.find(x => x.id === id);
    if (!b) return renderShelf(view);
    if (sub === undefined || sub === '') return renderToc(view, b);
    renderChapter(view, b, parseInt(sub, 10) || 0);
  }

  // =====================================================================
  //  TÜM CEVAPLAR
  // =====================================================================
  // Her kural: { cat, icon, name, trig, cond(c), effect, groups: [[etiket, kaynak]], ex, book }
  function buildRules() {
    const R = [];
    const anyRe = list => new RegExp(list.map(r => r.source).join('|'));
    EVENTS.forEach((ev, i) => R.push({
      cat: 'olay', icon: ev.emoji, name: ev.label + ' (anlatım)', trig: NARR.cues[ev.id] ? anyRe(NARR.cues[ev.id]) : undefined, ex: ev.act, book: ['olay', i + 1],
      cond: c => (c ? `${c.name}: ${c.likes.includes(ev.id) ? 'sever' : c.dislikes.includes(ev.id) ? 'sevmez (isteksiz kabul)' : 'nötr'} · ` : '') + 'sadece anlatımla başlar · yakınlık şartı yok · davetsizse gergin/yorgunken red',
      effect: 'yakınlık +3 (sevdiği +6), duygu +0,2, enerji −20; sahne anlattıkça sürer',
      groups: [['🙈 Sormadan', NARR.start], ['😈 Davet ettiği', NARR.go], ['😕 Sevmediği', REACT.hate], ['🎬 Sahne', ev.scene], ['✍️ Anlatıma', NARR.react[ev.id] || NARR.react[NARR.group[ev.id]] || []]]
    }));
    EVENTS.forEach((ev, i) => R.push({
      cat: 'olay', icon: '💬', name: ev.label + (NARR.self[ev.id] ? ' isteği (o başlatır)' : ' isteği (davet)'), trig: ev.re, ex: ev.say, book: ['olay', i + 1],
      cond: () => 'açık istek ya da onun teklifine “evet”; gergin/yorgunsa red',
      effect: NARR.self[ev.id] ? 'kendisi anlatıp başlatır · sahne anlattıkça sürer' : `olay başlamaz · yakınlık +1 · ${NARR.inviteTurns} mesaj davet`,
      groups: NARR.self[ev.id] ? [['✍️ Onun anlatımı', NARR.self[ev.id]], ['😕 Sevmediği', REACT.hate], ['🎬 Sahne', ev.scene]] : [['✅ Kabul', REACT.accept], ['💕 Sevdiği', REACT.love], ['😕 Sevmediği', REACT.hate], ['👉 Davet', NARR.lead]]
    }));
    NARR.acts.forEach(a => R.push({ cat: 'olay', icon: '🔎', name: 'Ayrıntı: ' + a.label, trig: a.re, cond: () => `anlatımda geçerse, %${NARR.actChance * 100}`, effect: a.pain ? `acı +${a.pain} × katsayı` : '—', groups: [['Tepki', a.a]], book: ['olay', EVENTS.length + 4] }));
    R.push({ cat: 'olay', icon: '😠', name: 'Olay reddi (ruh hali)', cond: () => 'karakter gergin ya da yorgunsa', effect: '—', groups: [['Gergin', MOOD_LINES.evNeg], ['Yorgun', MOOD_LINES.evLow]], book: ['olay', EVENTS.length + 1] });
    QUESTIONS.forEach((q, i) => R.push({
      cat: 'soru', sub: q.cat, icon: Q_CATS[q.cat][0], name: `${i + 1}. ${q.name}`, trig: q.re, ex: q.ex,
      cond: () => `${i + 1}. sırada; öncekiler tutmadıysa`, effect: q.aff ? `yakınlık ${q.aff > 0 ? '+' : ''}${q.aff}, duygu ${(q.aff / 25).toFixed(2)}` : '—',
      groups: [['Cevap', q.a]], book: ['soru', Object.keys(Q_CATS).indexOf(q.cat) + 1]
    }));
    R.push({ cat: 'mesaj', icon: '💕', name: 'Hitap (aşkımmm, canım…)', trig: HITAP.re, ex: 'aşkımmm', cond: () => 'mesaj sadece bir hitapsa', effect: 'ardından teklif: ' + TONES.map(t => `${A.STYLES[t]} %${Math.round(HITAP.offer[t] * 100)}`).join(', '), groups: [['Karşılık', HITAP.a]], book: ['mesaj', 3] });
    R.push({ cat: 'mesaj', icon: '🎯', name: 'Teklif', cond: () => 'sevmediği değil ve eşiği yakınlığa uygun bir olay; hitap, olumlu söz, “evet” cevabı ya da (Horny) olay sonrası', effect: '“evet” → olay başlar, “hayır” → vazgeçer', groups: [['Teklif', OFFER.ask], ['Horny tekrar', OFFER.again], ['Hayır deyince', OFFER.no]], ex: 'evet', book: ['mesaj', 4] });
    [['romantik', '💞'], ['notr', '🙂'], ['erotik', '🔥']].forEach(([k, ic]) => R.push({ cat: 'mesaj', icon: ic, name: 'Giriş mesajı · ' + k, cond: () => 'seninle hiç konuşmamış karakter yazınca; kademe kişiliğe göre', effect: 'soru varsa sıradaki cevabın ona göre değerlendirilir', groups: [['Cümleler', OPENERS[k].map(o => o.t + (o.ask ? ` [soru: ${o.ask}]` : ''))]], book: ['mesaj', 1] }));
    R.push({ cat: 'mesaj', icon: '❔', name: 'Onun sorusuna cevabın', cond: () => 'giriş mesajında cm / seks / poz / yalnız / kahve sorduysa', effect: 'evet sonrası teklif edebilir', groups: [['cm ≥ 18', ASK_REPLY.cm.big], ['cm < 18', ASK_REPLY.cm.small], ['cm söylemedi', ASK_REPLY.cm.none], ['seks: evet', ASK_REPLY.seks.yes], ['seks: hayır', ASK_REPLY.seks.no], ['poz: olay', ASK_REPLY.poz.ev], ['poz: başka', ASK_REPLY.poz.none], ['yalnız: evet', ASK_REPLY.yalniz.yes], ['yalnız: hayır', ASK_REPLY.yalniz.no]], book: ['mesaj', 2] });
    R.push({ cat: 'mesaj', icon: '❔', name: 'Giriş sorusu: fantezi', cond: () => 'giriş mesajında fantezini sorduysa', effect: 'olay kelimesi varsa onu teklif eder', groups: [['Olay söyledin', ASK_REPLY.fantezi.ev], ['Başka bir şey', ASK_REPLY.fantezi.none]], book: ['mesaj', 2] });
    Object.entries(ASK_REPLY).filter(([, Q]) => Q && (Q.rules || Q.any)).forEach(([k, Q]) => R.push({
      cat: 'mesaj', icon: '❔', name: 'Giriş sorusu: ' + k, trig: Q.rules && Q.rules[0].re,
      cond: () => `giriş mesajında “${(Object.values(OPENERS).flat().find(o => o.ask === k) || {}).t || k}” dediyse, sıradaki mesajın`,
      effect: [Q.aff && `yakınlık +${Q.aff}`, Q.offer && 'teklif: ' + Object.entries(Q.offer).map(([t, v]) => `${A.STYLES[t]} %${Math.round(v * 100)}`).join(', ')].filter(Boolean).join(' · ') || '—',
      groups: [...(Q.rules || []).map(r => [kw(r.re).slice(0, 4).join(', '), r.a]), [Q.rules ? 'Başka bir cevap' : 'Herhangi bir cevap', Q.any]], book: ['mesaj', 2]
    }));
    R.push({ cat: 'mesaj', icon: '🔔', name: 'Sessizlik mesajı', cond: () => 'sohbet 20 dk sessizse, 1–3 dk\'da bir', effect: '—', groups: [['Cümleler', PINGS]], book: ['mesaj', 5] });
    Object.values(DAYPART).forEach(d => R.push({ cat: 'mesaj', icon: d.icon, name: d.label, cond: () => d.when + ' (uyku saatine göre), günde bir kez, seninle konuşmuşsa', effect: 'cevapsız sayılır', groups: [['Cümleler', d.a]], book: ['mesaj', 6] }));
    R.push({ cat: 'mesaj', icon: '🙄', name: 'Cevapsız kalınca', cond: () => `kendiliğinden attığı ${IGNORED.after} mesaj cevapsızsa`, effect: 'yazmayı bırakır · yakınlık ' + TONES.map(t => `${A.STYLES[t]} ${IGNORED.aff[t]}`).join(', '), groups: [['Tepki (Nötr sessizce bırakır)', IGNORED.a], ['Sen yazınca', IGNORED.back]], book: ['mesaj', 7] });
    R.push({ cat: 'olay', icon: '🔊', name: 'İnleme, sesler ve fiiller', cond: () => 'olaylarda, tempoda ve azgın mesajlarda', effect: 'inlemek/inletmek, köklemek, sertleşmek; ah, oh, of, mmm', groups: SOUND_SRC().map(([t, src]) => [t, soundLines(src)]).filter(([, l]) => l.length), book: ['olay', EVENTS.length + 3] });
    TEMPO.kinds.forEach(k => R.push({ cat: 'olay', icon: k.emoji, name: 'Tempo: ' + k.label, trig: k.re, ex: k.ex, cond: () => 'sahne sürerken, başka olay kelimesi yoksa', effect: `aynı olay sürer, sahne kutusu yok · yakınlık +1 (${A.STYLES[k.fav]} +2), enerji −5`, groups: [['Cevap (%50)', k.a], ['Kısa cümle (%50)', NARR.short]], book: ['olay', EVENTS.length + 2] }));
    const NB = ['olay', EVENTS.length + 4];
    Object.entries(NARR.react).forEach(([g, src]) => R.push({ cat: 'olay', icon: '✍️', name: 'Anlatım: ' + ((EVENTS.find(e => e.id === g) || {}).label || Object.entries(NARR.group).filter(([id, x]) => x === g && !NARR.react[id]).map(([id]) => (EVENTS.find(e => e.id === id) || {}).label).join(', ')),
      trig: NARR.cues[g] ? anyRe(NARR.cues[g]) : NARR.pen, cond: () => 'olay sürerken metin bu olaya uyarsa (başka olaya uyarsa o olay başlar)', effect: 'olay sürer · haz +14 (sert +20, yavaş +8) · içine girilen olaylarda acı', groups: [['Tepki', src], ['Sormadan başlayınca', NARR.start]], book: NB }));
    R.push({ cat: 'olay', icon: '🔥', name: 'Haz: o gelir', cond: () => `haz ≥ ${NARR.climaxAt}, %45`, effect: 'ardından (Horny\'de daha az) boşalmanı ister', groups: [['Gelir', NARR.climax]], book: NB });
    R.push({ cat: 'olay', icon: '💦', name: 'Boşalmak üzereyim', trig: NARR.nearRe, ex: 'boşalmak üzereyim', cond: c => c ? `${c.name}: ${NATURE.cum[c.cum].label}${c.preg === 'korunuyor' ? ', korunuyor' : ''}` : 'olay sürerken', effect: 'acı yüksekse “bitir”; o gelmediyse bir kez “dayan” olabilir; yoksa tercihine göre yer söyler', groups: [['Dayan', NARR.hold], ['Acı yüksek', NARR.painGo], ['Fark etmez', NARR.anywhere], ...Object.entries(NATURE.cumLines.ask).map(([k, s]) => ['Yer: ' + k, s])], book: NB });
    R.push({ cat: 'olay', icon: '💧', name: 'Boşaldım', trig: NARR.doneRe, ex: 'boşaldım', cond: () => 'olay sürerken; yer metinden, yoksa istediği yer', effect: 'içine → Creampie bitirişi · ağzına / üstüne → bitiriş sahnesi, tempo biter', groups: [['İstediği yer', NARR.pleased], ['Başka yer', NARR.other], ['İçine isterdi', NATURE.cumLines.wantedIn], ['🎬 Ağzına', NARR.outScene.agiz], ['🎬 Üstüne', NARR.outScene.ust]], book: NB });
    R.push({ cat: 'sohbet', icon: '💭', name: 'Eşleşme yok', cond: () => 'hiçbir kural tutmazsa, sahne yokken', effect: 'yakınlık +1 · konu zincirinin sıradaki cümlesi; son adım olay teklifi', groups: [['Sohbet zincirleri', SMALLTALK_FLAT]], ex: 'bugün hava çok sıcak', book: ['soru', Object.keys(Q_CATS).length + 1] });
    R.push({ cat: 'olay', icon: '🤝', name: 'Süreç: o sürdürür', cond: () => 'sahne sürerken anlatıma uymayan mesaj', effect: `kısa cümleyle sürdürür · haz artar, acı eklenmez · %${NARR.switchChance * 100} pozisyon teklifi, %${NARR.yourTurnChance * 100} “sıra sende”`, groups: [['Kısa cümle', NARR.short], ['Sıra sende', NARR.yourTurn], ['Pozisyon', NARR.switchAsk]], ex: 'çok güzelsin', book: NB });
    R.push({ cat: 'sistem', icon: '📞', name: 'Arama: açılış', cond: () => 'uyanıksa ve gergin değilse (görüntülüde yakınlık şartı)', effect: `sesli ${A.COST.voice}, görüntülü ${A.COST.video} coin/dk`, groups: [['Sesli', VCALL.hello], ['Görüntülü', VCALL.helloVideo], ['Hazır değil', VCALL.shy], ['Müsait değil', VCALL.busy]], book: ['bouquet', 4] });
    R.push({ cat: 'sistem', icon: '📹', name: 'Görüntülü: komut', trig: VCALL.showRe, ex: 'memelerini aç', cond: () => 'görüntülü aramada, tür kelimesiyle', effect: 'kare değişir · açıklık her 2 komutta artar · yakınlık +1', groups: [['Gösterir', VCALL.show], ['Henüz değil', VCALL.soft], ['Kapatınca', VCALL.bye]], book: ['bouquet', 4] });
    R.push({ cat: 'olay', icon: '✋', name: 'Süreç: dur', trig: NARR.stopRe, ex: 'dur biraz', cond: () => 'sahne sürerken', effect: 'sahne biter', groups: [['Cevap', NARR.stopped]], book: NB });
    R.push({ cat: 'mesaj', icon: '💞', name: 'Sevgi sözcüğü', cond: () => 'her cevapta, anlatım ve hitaplı cümleler hariç', effect: TONES.map(t => `${A.STYLES[t]} %${Math.round((PET_CHANCE[t] || 0) * 100)}`).join(', '), groups: [['Sözcükler', PETS]], book: ['mesaj', 3] });
    R.push({ cat: 'sohbet', icon: '👋', name: 'Karşılama (ilk mesaj)', cond: () => 'sohbet ilk açıldığında', effect: '—', groups: [['Karakterler', CHARACTERS.map(c => `${c.name}: ${c.greet}`)]], book: ['karakter', 0] });
    R.push({ cat: 'ruh', icon: '😠', name: 'Gerginken sohbet', cond: () => 'duygu < −0,35 ve kural tutmadı', effect: '—', groups: [['Cümleler', MOOD_LINES.neg]], book: ['ruh', 2] });
    R.push({ cat: 'ruh', icon: '🥱', name: 'Yorgunken sohbet', cond: () => 'enerji < 25 ve kural tutmadı', effect: 'yazma 1,6× yavaş', groups: [['Cümleler', MOOD_LINES.low]], book: ['ruh', 2] });
    R.push({ cat: 'ruh', icon: '☀️', name: 'Uyanma', cond: () => 'uyurken mesaj aldıysa, uyanınca', effect: 'ardından son mesaja cevap', groups: [['Cümleler', WAKE]], book: ['ruh', 1] });
    R.push({ cat: 'hediye', icon: '🎁', name: 'Hediye tepkisi', cond: () => 'hediye gönderilince (uyanıksa)', effect: 'yakınlık = puan × ton çarpanı, duygu +0,25, enerji +5', groups: [['Tepki', GIFT_REACT]], book: ['hediye', 1] });
    R.push({ cat: 'hediye', icon: '💝', name: 'Hediye isteği', cond: () => 'eşleşmeyen mesajdan sonra, istekliliğe göre', effect: 'evet → bekler · hayır / gelmezse Çok istekli küser', groups: [['İster', GIFT_WISH.ask], ['Çok istekli ister', GIFT_WISH.askBig], ['Evet', GIFT_WISH.yes], ['Hayır', GIFT_WISH.no], ['Unuttun', GIFT_WISH.forgot], ['Küser', GIFT_WISH.sulk], ['Küsken', GIFT_WISH.sulking], ['Ucuz hediyeyle', GIFT_WISH.stillSulk], ['Barışır', GIFT_WISH.makeup], ['İstediği geldi', GIFT_WISH.got]], book: ['hediye', 2] });
    R.push({ cat: 'hediye', icon: '📷', name: 'Fotoğraf isteği', trig: /(foto|resim|resm|selfie|nude|göster|bana at|at bana|yolla|gönder)/, ex: 'göğüslerini göster', cond: () => 'foto / resim / selfie ya da tür kelimesi + göster / at / yolla; seviye yakınlık ve kişiliğe göre', effect: 'anlatımlı fotoğraf · yakınlık +1', groups: [['Gönderir', PHOTO_TXT.lead.ask], ['Daha hafifini atar', PHOTO_TXT.lead.soft]], book: ['hediye', 3] });
    Object.entries(ACK).forEach(([k, a]) => R.push({ cat: 'hafiza', icon: '🧠', name: 'Öğrenince: ' + k, cond: () => 'bilgi öğrendi ve mesajda “?” yok', effect: 'yakınlık +2', groups: [['Cevap', a]], ex: { name: 'adım Can', city: 'İzmirliyim', age: '25 yaşındayım', job: 'mühendis olarak çalışıyorum', like: 'kahve severim' }[k], book: ['hafiza', 0] }));
    R.push({ cat: 'hafiza', icon: '❔', name: 'Karakterin soruları', cond: () => 'olay dışı cevaptan sonra %35, bilmediği konu', effect: 'kısa cevabın da öğrenilir', groups: Object.entries(ASK).map(([k, a]) => [k, a]), book: ['hafiza', 1] });
    R.push({ cat: 'hafiza', icon: '🔁', name: 'Hatırla', trig: /(hatırlıyor musun|hakkımda ne biliyorsun|beni tanıyor musun)/, ex: 'beni hatırlıyor musun', cond: () => '—', effect: 'bildiklerini sayar', groups: [['Hiçbir şey bilmiyorsa', RECALL_EMPTY]], book: ['hafiza', 2] });
    const N = NATURE, Q = N.q, natC = c => c ? `${c.name}: ${N.exp[c.exp].label}, ${N.cum[c.cum].label.toLocaleLowerCase('tr')}, ${N.preg[c.preg].label.toLocaleLowerCase('tr')}, ${N.honest[c.honest].label.toLocaleLowerCase('tr')}` : '';
    R.push({ cat: 'doga', icon: '🤰', name: 'Korunuyor musun / hamile misin', trig: Q.pregRe, ex: 'korunuyor musun?', cond: c => natC(c) || 'hamilelik tavrına göre', effect: '—', groups: [...Object.entries(N.pregLines.answer).map(([k, s]) => [k, s]), ['Hamileyse', N.pregLines.yes]], book: ['doga', 3] });
    R.push({ cat: 'doga', icon: '🙏', name: 'İkna (hamile kal, korunmayı bırak)', trig: N.ikna.re, ex: 'hamile kalmanı istiyorum', cond: c => natC(c) || 'korunan karakter ikna edilebilir', effect: `%${Math.round(N.preg.korunuyor.ikna * 100)} + yakınlık/250 + deneme × %8 (Horny +%10) · olunca yakınlık +2, kalıcı`, groups: [['İkna oldu', N.ikna.yes], ['Henüz değil', N.ikna.no], ['Zaten istiyor', N.ikna.already], ['Umursamaz', N.ikna.careless], ['Zaten ikna', N.ikna.done]], book: ['doga', 3] });
    R.push({ cat: 'doga', icon: '💦', name: 'Nereye boşalayım', trig: Q.cumRe, ex: 'nereye boşalayım?', cond: c => natC(c) || 'boşalma tercihine göre', effect: '—', groups: Object.entries(Q.cum), book: ['doga', 2] });
    R.push({ cat: 'doga', icon: '💦', name: 'İçine boşalınca', cond: c => natC(c) || 'Creampie / Anal creampie ve içindeyken her tur', effect: 'vajinalse hamile kalabilir (sahne bitince söyler)', groups: [['İçine isteyen', N.cumLines.happy], ['İstemeyen (kabul eder)', N.cumLines.reluctant], ['Korunan', N.cumLines.worried], ['İsteyen, olmadı', N.pregLines.hope], ['Hamile kaldı', N.pregLines.announce]], book: ['doga', 2] });
    R.push({ cat: 'doga', icon: '🔥', name: 'Yüksek tempoda bitiriş isteği', cond: c => natC(c) || '“daha sert” sonrası, acı düşükken', effect: 'içine: “evet” → Creampie · üstüne / ağzına: çıkarınca o sahne · içine isteyen çıkarılınca sitem', groups: [...Object.entries(N.cumLines.ask).map(([k, s]) => ['İster: ' + k, s]), ['Çıkarınca sitem', N.cumLines.wantedIn], ...Object.entries(N.cumLines.outScene).map(([k, s]) => ['🎬 ' + k, s])], book: ['doga', 2] });
    R.push({ cat: 'doga', icon: '🌸', name: 'Bakirenin ilk seferi', cond: c => c ? `${c.name}: ${c.exp === 'bakire' ? 'bakire' : 'bakire değil'}` : 'bakire, ilk penetrasyonlu olay', effect: 'acı +15, sonra az tecrübeli', groups: [['Cümle', N.first], ['🎬 Sahne', N.firstScene]], book: ['doga', 1] });
    R.push({ cat: 'doga', icon: '🎓', name: 'Benden önce kaç kişiyle', trig: Q.beforeRe, ex: 'benden önce kaç kişiyle oldun?', cond: c => natC(c) || 'tecrübeye göre; yalancı küçültür', effect: '—', groups: N.expOrder.map(k => [N.exp[k].label, Q.before[k]]), book: ['doga', 1] });
    R.push({ cat: 'doga', icon: '💔', name: 'Başkasıyla yattın mı', trig: Q.cheatRe, ex: 'başkasıyla yattın mı?', cond: c => natC(c) || 'aldattıysa dürüstlüğüne göre', effect: 'itirafta yakınlık −2', groups: [['İtiraf', Q.cheat.confess], ['Yalan', Q.cheat.lie], ['Aldatmadı', Q.cheat.none]], book: ['doga', 4] });
    R.push({ cat: 'doga', icon: '🕵️', name: 'Ben yokken ne yaptın', trig: Q.absentRe, ex: 'ben yokken ne yaptın?', cond: c => natC(c) || 'söylemediği aldatma varsa', effect: '—', groups: [['İtiraf', Q.absent.confess], ['Örtbas', Q.absent.cover], ['Aldatmadıysa', Q.absent.normal]], book: ['doga', 4] });
    R.push({ cat: 'doga', icon: '💔', name: 'Sen yokken aldattı (kendiliğinden)', cond: c => c ? `${c.name}: aldatma %${Math.round(c.cheat * 100)}` : '45 dk+ sonra yazınca ya da sessizlik mesajı yerine', effect: 'dürüst itiraf eder, yalancı saklar', groups: [['İtiraf', N.confess]], book: ['doga', 4] });
    R.push({ cat: 'sistem', icon: '🔞', name: '18 yaş engeli', ex: '16 yaşındayım', cond: () => '18\'den küçük yaş söylendiyse (kalıcı)', effect: 'olaylar kapanır', groups: [['Cümle', [MINOR]]], book: ['hafiza', 3] });
    return R;
  }

  const ANS_CATS = [['hepsi', 'Hepsi'], ['olay', '🔥 Olaylar'], ['soru', '❓ Sorular'], ['mesaj', '💌 Mesajlar'], ['sohbet', '💭 Sohbet'], ['ruh', '🌦️ Ruh hali'], ['hediye', '🎁 Hediye'], ['doga', '🧬 Doğa'], ['hafiza', '🧠 Hafıza'], ['sistem', '🔞 Sistem']];
  const ans = { cat: 'hepsi', sub: '', char: '', tone: '', q: '', open: {} };

  function pageAnswers(view, id, sub, api) {
    A = api;
    const rules = buildRules();
    const total = rules.reduce((n, r) => n + r.groups.reduce((m, [, src]) => m + (isPerTone(src) ? TONES.reduce((k, t) => k + (src[t] || []).length, 0) : src.length), 0), 0);
    view.innerHTML = `
      <div class="page-pad bk">
        <div class="bk-top"><a class="icon-btn dark" href="#/panel">${ICON_BACK}</a><h1 class="h-title">📜 Tüm Cevaplar</h1><a class="icon-btn dark" href="#/kitap" title="Kitaplık">📚</a></div>
        <p class="hint">${rules.length} kural · ${total} cümle. Bir karakter seçersen cümleler onun adı, şehri ve tonuyla dolar; ▶ Dene mesajı Deney sohbetinde gönderir.</p>
        <div class="ans-ctrl">
          <input class="field" id="ansQ" placeholder="Ara: kelime, cümle, kural…" value="${esc(ans.q)}">
          <div class="ans-row">
            <select id="ansChar"><option value="">Bütün tonlar (örnek karakter)</option>${CHARACTERS.map(c => `<option value="${c.id}"${c.id === ans.char ? ' selected' : ''}>${esc(c.name)} · ${A.STYLES[c.style]}</option>`).join('')}</select>
            <select id="ansTone"><option value="">Her ton</option>${TONES.map(t => `<option value="${t}"${t === ans.tone ? ' selected' : ''}>${TONE_ICON[t]} ${A.STYLES[t]}</option>`).join('')}</select>
          </div>
          <div class="tabs">${ANS_CATS.map(([k, l]) => `<button data-cat="${k}" class="${k === ans.cat ? 'active' : ''}">${l}</button>`).join('')}</div>
          ${ans.cat === 'soru' ? `<div class="test-chips">${[['', 'Bütün gruplar'], ...Object.entries(Q_CATS).map(([k, v]) => [k, v[0] + ' ' + v[1]])].map(([k, l]) => `<button data-sub="${k}" class="${k === ans.sub ? 'on' : ''}">${l}</button>`).join('')}</div>` : ''}
          <div class="ans-tools"><button id="ansOpen">Hepsini aç</button><button id="ansClose">Hepsini kapat</button></div>
        </div>
        <div id="ansList"></div>
      </div>`;

    const draw = () => {
      const c = ans.char ? CHARACTERS.find(x => x.id === ans.char) : null;
      const q = ans.q.toLocaleLowerCase('tr').trim();
      const tones = c && !ans.tone ? [c.style] : ans.tone ? [ans.tone] : TONES;
      const cards = rules.filter(r => (ans.cat === 'hepsi' || r.cat === ans.cat) && (!ans.sub || r.sub === ans.sub)).map(r => {
        const blocks = r.groups.map(([label, src]) => {
          const rows = isPerTone(src)
            ? tones.map(t => [t, toneLines(src, t, c)])
            : [['', A.lines(src, c || sampleOf('utangac')).map(s => A.fill(s, c || sampleOf(tones[0]), X))]];
          return { label, rows };
        });
        const hay = [r.name, r.trig ? kw(r.trig).join(' ') : '', ...blocks.flatMap(b => b.rows.flatMap(([, ls]) => ls))].join(' ').toLocaleLowerCase('tr');
        if (q && !hay.includes(q)) return '';
        const n = blocks.reduce((m, b) => m + b.rows.reduce((k, [, ls]) => k + ls.length, 0), 0);
        const key = r.cat + ':' + r.name;
        const open = ans.open[key] !== undefined ? ans.open[key] : !!q;
        const mark = s => (q ? esc(s).replace(new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), m => `<mark>${m}</mark>`) : esc(s));
        return `<details class="ans-card"${open ? ' open' : ''} data-key="${esc(key)}">
          <summary><span class="ic">${r.icon}</span><b>${esc(r.name)}</b><small>${n} cümle</small></summary>
          <div class="ans-body">
            ${r.trig ? `<div class="ans-meta"><span>Tetikleyici</span><div>${kwHtml(r.trig)} <code class="re">${esc(r.trig.source)}</code></div></div>` : ''}
            <div class="ans-meta"><span>Şart</span><div>${r.cond(c)}</div></div>
            <div class="ans-meta"><span>Etki</span><div>${esc(r.effect)}</div></div>
            ${blocks.map(b => `<div class="ans-grp"><div class="ans-gl">${b.label}</div>${b.rows.map(([t, ls]) => `<div class="ans-tone">${t ? `<span class="tchip">${TONE_ICON[t]} ${A.STYLES[t]}</span>` : ''}${ls.map(s => `<div class="ln">${mark(s)}</div>`).join('')}</div>`).join('')}</div>`).join('')}
            <div class="bk-actions">${r.ex ? `<button class="try" data-try="${esc(r.ex)}" data-id="${c ? c.id : ''}">▶ Dene: “${esc(r.ex)}”</button>` : ''}${r.book ? `<a class="bk-link" href="#/kitap/${r.book[0]}/${r.book[1]}">📖 Kitapta oku</a>` : ''}</div>
          </div></details>`;
      }).join('');
      const list = view.querySelector('#ansList');
      list.innerHTML = cards || '<div class="empty"><span class="big">🔍</span>Eşleşen kural yok.</div>';
      list.querySelectorAll('details').forEach(d => d.ontoggle = () => { ans.open[d.dataset.key] = d.open; });
      bindCommon(list);
    };

    view.querySelector('#ansQ').oninput = e => { ans.q = e.target.value; ans.open = {}; draw(); };
    view.querySelector('#ansChar').onchange = e => { ans.char = e.target.value; draw(); };
    view.querySelector('#ansTone').onchange = e => { ans.tone = e.target.value; draw(); };
    view.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { ans.cat = b.dataset.cat; ans.sub = ''; pageAnswers(view, id, sub, api); });
    view.querySelectorAll('[data-sub]').forEach(b => b.onclick = () => { ans.sub = b.dataset.sub; pageAnswers(view, id, sub, api); });
    view.querySelector('#ansOpen').onclick = () => { view.querySelectorAll('#ansList details').forEach(d => { d.open = true; }); };
    view.querySelector('#ansClose').onclick = () => { view.querySelectorAll('#ansList details').forEach(d => { d.open = false; }); };
    draw();
  }

  window.BQ_PAGES = Object.assign(window.BQ_PAGES || {}, { kitap: pageBook, cevaplar: pageAnswers });
})();
