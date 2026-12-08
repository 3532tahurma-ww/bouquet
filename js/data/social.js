// Sosyal özellikler: sesli odalar, canlı yayın, sıralama, seviye, etkinlikler, ziyaretçiler (app.js kullanır)

// Sesli odalar. fee: giriş ücreti (coin, 0 = ücretsiz), tone: oda sohbetinde kullanılacak satır havuzu (ROOM_LINES)
window.ROOMS = [
  { id: 'gece', name: 'Gece Sohbeti', emoji: '🌙', tone: 'gece', fee: 0, color: ['#3b1d63', '#7b5cff'], topic: 'Uyuyamayanlar buraya' },
  { id: 'tanisma', name: 'Tanışma Kafesi', emoji: '☕', tone: 'tanisma', fee: 0, color: ['#ff8a5c', '#ff3d8b'], topic: 'Yeni yüzler, yeni hikâyeler' },
  { id: 'muzik', name: 'Müzik Odası', emoji: '🎵', tone: 'muzik', fee: 0, color: ['#19c3b0', '#2f80ed'], topic: 'Şarkı söyle, istek yap' },
  { id: 'dert', name: 'Dertleşme', emoji: '🫂', tone: 'dert', fee: 0, color: ['#6b7280', '#a78bfa'], topic: 'İçini dök, dinleyen var' },
  { id: 'flort', name: 'Flört Masası', emoji: '💘', tone: 'flort', fee: 300, color: ['#ff3d8b', '#c026d3'], topic: 'Premium oda · cesurlar için' },
  { id: 'vip', name: 'VIP Lounge', emoji: '🥂', tone: 'flort', fee: 1000, minLv: 3, color: ['#ffb72b', '#b45309'], topic: 'Sadece Lv3 ve üstü' }
];
window.ROOM_SEATS = 8;

// Oda sohbeti: karakterlerin kendiliğinden söyledikleri ({user}: kullanıcının adı, {name}: odadaki biri)
window.ROOM_LINES = {
  gece: ['Kimse uyumuyor mu bu gece? 🌙', 'Gece en güzel sohbet saati', 'Çay demleyen var mı? ☕', 'Uykum kaçtı, bari burada takılayım', 'Şu an ne dinliyorsunuz?', 'Gece insanı başka düşünüyor 💭'],
  tanisma: ['Selam yeni gelenler 👋', 'Nerelisiniz millet?', 'Ben ilk defa geliyorum bu odaya 🙈', 'Herkes kendini bir kelimeyle anlatsın!', 'Burçlara inanan var mı? ♏', '{name} sen ne iş yapıyorsun?'],
  muzik: ['Sıradaki şarkı benden 🎤', 'Biri gitar çalsın 🎸', 'Bu şarkıyı çok seviyorum 🎶', 'Arabesk mi pop mu? 😄', '{name} söylesene bir tane!', 'Sesim kısık ama deneyeceğim 🎵'],
  dert: ['Bugün hiç iyi değilim aslında…', 'Anlatınca hafifliyor insan', 'Sizi dinlemek iyi geliyor 🫂', 'Hiç kimse anlamıyor bazen', '{name} sen nasılsın gerçekten?', 'Burada olduğunuz için teşekkürler 💜'],
  flort: ['Burada tek olan var mı? 😏', 'Bu odada kalp kırmak yasak 💘', '{name} bugün çok iddialısın 😉', 'İlk buluşmada nereye gidilir sizce?', 'Kim kime hediye atacak bakalım 👀', 'Sesini sevdim {name} 😍']
};
// Kullanıcı odada yazınca karakterlerin cevabı
window.ROOM_REPLY = ['{user} hoş geldin 👋', 'Haklısın {user} 😄', 'Aynen öyle!', '{user} çok tatlısın 🥰', 'Hahaha 😂', 'Katılıyorum {user}', 'Biraz daha anlat {user}', '😍😍', 'Ooo {user} konuştu 👏'];
window.ROOM_JOIN = ['{user} odaya katıldı', '{user} koltuğa oturdu 🎙️'];
// Odadaki ve yayındaki diğer (sahte) kullanıcılar
window.FAKE_USERS = ['Mert', 'Kaan', 'Burak', 'Emre', 'Oğuz', 'Serkan', 'Tolga', 'Can', 'Barış', 'Kerem', 'Arda', 'Yiğit', 'Onur', 'Cem', 'Umut', 'Batu', 'Efe', 'Alp', 'Deniz', 'Selim', 'Kıvanç', 'Taylan', 'Ozan', 'Berk'];
window.FAKE_COMMENTS = ['Çok güzelsin 😍', 'Selam herkese 👋', 'Sesine bayıldım', 'Bir şarkı söyler misin?', '❤️❤️❤️', 'Nerelisin?', 'Bugün çok şık olmuş', 'Hediye geliyor 🎁', 'Merhaba canım', 'Takip ettim 💗', 'Gülüşün çok tatlı', 'Kaç yaşındasın?', '😂😂', 'İyi yayınlar 🌹', 'Beni de selamla'];

// Canlı yayın / yetenek şovu: yayıncının konuşmaları ({user}: hediye atan, {gift}: hediye)
window.LIVE_LINES = {
  talk: ['Herkese merhaba, hoş geldiniz 💕', 'Bugün nasılsınız?', 'Yorumları okuyorum, yazın 😊', 'Hedefe az kaldı, hadi 🙏', 'Takip etmeyi unutmayın 💗', 'Bir istek gelsin, ne yapayım?', 'Bugün çok mutluyum 🥰', 'Sizinle olmak çok güzel'],
  thanks: ['{user} teşekkür ederim {gift} için 😍', 'Ayyy {user}! {gift} 🥺💕', '{user} sen bir tanesin 😘', '{gift} mi? {user} beni şımartıyorsun 🥰'],
  goal: ['Hedef tamamlandı!! 🎉 hepinizi çok seviyorum', 'Yaşasın, hedefe ulaştık 🥳 söz verdiğim gibi…']
};
// Yayın türü: karakterin hobisine göre seçilir (yoksa sohbet)
window.LIVE_KINDS = [
  { re: /(şarkı|müzik|gitar|piyano)/i, label: '🎤 Şarkı söylüyor' },
  { re: /(dans|bale)/i, label: '💃 Dans ediyor' },
  { re: /(yemek|mutfak|tatlı)/i, label: '🍳 Yemek yapıyor' },
  { re: /(resim|çizim|sanat)/i, label: '🎨 Resim yapıyor' },
  { re: /(oyun|game)/i, label: '🎮 Oyun oynuyor' },
  { re: /(spor|yoga|fitness|koşu|pilates)/i, label: '🧘 Spor yapıyor' }
];

// Kullanıcı seviyesi: toplam harcanan coin. vip: bu seviyeden sonra VIP rozeti; color: isim ve balon rengi
window.LEVELS = [0, 1000, 3000, 7000, 15000, 30000, 60000, 120000, 250000, 500000, 1000000];
window.VIP = [
  { lv: 2, name: 'VIP 1', color: '#22c55e', frame: 'linear-gradient(135deg,#86efac,#16a34a)' },
  { lv: 4, name: 'VIP 2', color: '#0ea5e9', frame: 'linear-gradient(135deg,#7dd3fc,#0369a1)' },
  { lv: 6, name: 'VIP 3', color: '#8b5cf6', frame: 'linear-gradient(135deg,#c4b5fd,#6d28d9)' },
  { lv: 8, name: 'VIP 4', color: '#ff3d8b', frame: 'linear-gradient(135deg,#fda4af,#e11d48)' },
  { lv: 10, name: 'VIP 5', color: '#f59e0b', frame: 'linear-gradient(135deg,#fde68a,#f59e0b,#b45309)' }
];

// Sezon etkinlikleri: [ay, gün] başlangıç / bitiş (bitiş dahil; yıl dönümünü aşabilir). gifts: GIFTS içindeki season alanı
// goal: etkinlik hediyelerine bu kadar coin harcayınca ödül çerçevesi açılır
window.SEASONS = [
  { id: 'yilbasi', name: 'Yılbaşı Festivali', emoji: '🎄', from: [12, 1], to: [1, 7], color: ['#16a34a', '#dc2626'], goal: 5000, reward: '❄️ Kar tanesi çerçevesi' },
  { id: 'sevgililer', name: 'Sevgililer Haftası', emoji: '💝', from: [2, 1], to: [2, 16], color: ['#ff3d8b', '#be123c'], goal: 5000, reward: '💘 Aşk çerçevesi' },
  { id: 'bahar', name: 'Bahar Şenliği', emoji: '🌸', from: [4, 1], to: [5, 15], color: ['#f472b6', '#a3e635'], goal: 4000, reward: '🌸 Çiçek çerçevesi' },
  { id: 'yaz', name: 'Yaz Partisi', emoji: '🏖️', from: [6, 15], to: [8, 31], color: ['#06b6d4', '#facc15'], goal: 4000, reward: '☀️ Güneş çerçevesi' },
  { id: 'cadilar', name: 'Cadılar Gecesi', emoji: '🎃', from: [10, 20], to: [11, 3], color: ['#f97316', '#4c1d95'], goal: 4000, reward: '🦇 Yarasa çerçevesi' }
];

// Ziyaretçi bildirimleri
window.VISIT_TEXT = { visit: 'profiline baktı', hi: 'sana selam verdi 👋', follow: 'seni takip etmeye başladı 💗' };
