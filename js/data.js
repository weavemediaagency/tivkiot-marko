/*
  ALL CONTENT FOR THE BARBER PAGE LIVES HERE.
  Everything below is SAMPLE content so the page can be previewed.
  Replace it with the barber's real details, then set demo to false.

  Text that appears in both languages is written as { mk: '...', en: '...' }.
  Photos: put files in the /photos folder and write e.g. src: 'photos/shop-1.jpg'.
  A photo with no src shows a grey placeholder tile.
*/
window.TERMIN_DATA = {
  demo: true,

  currency: { mk: 'ден', en: 'MKD' },
  slotStep: 15,          // minutes between bookable start times
  leadMinutes: 30,       // earliest booking = now + this many minutes
  bookingWindowDays: 60, // how far ahead clients can book

  business: {
    // Confirmed from Marko's Instagram (@tivkiotm), 2026-12-18: name, phone, "Since 2012".
    name: { mk: 'Тивкиот Марко', en: 'TivkioT Marko' },
    category: { mk: 'Бербер од 2012', en: 'Barber since 2012' },
    // Address not known yet. Leave empty to hide the address and the map.
    address: { mk: '', en: '' },
    phone: '+389 72 238 241',
    instagram: 'tivkiotm',
    photo: 'photos/marko.jpg',
    lat: null,
    lon: null
  },

  staff: [
    { id: 's1', name: { mk: 'Марко', en: 'Marko' }, photo: 'photos/marko.jpg' }
  ],

  services: [
    { id: 'cut', popular: true, price: 400, duration: 30,
      name: { mk: 'Шишање', en: 'Haircut' } },
    { id: 'cutbeard', popular: true, price: 600, duration: 45,
      name: { mk: 'Шишање + брада', en: 'Haircut + beard' } },
    { id: 'fade', popular: true, price: 500, duration: 30,
      name: { mk: 'Skin fade', en: 'Skin fade' },
      desc: { mk: 'Преод од нула кон должината горе, исчистени рабови.',
              en: 'Blend from skin up to the length on top, with clean edges.' } },
    { id: 'fadebeard', price: 700, duration: 45,
      name: { mk: 'Skin fade + брада', en: 'Skin fade + beard' } },
    { id: 'beard', price: 250, duration: 20,
      name: { mk: 'Средување брада', en: 'Beard trim' } },
    { id: 'buzz', price: 250, duration: 15,
      name: { mk: 'Шишање на нула (еден број)', en: 'Buzz cut (one length)' } },
    { id: 'kids', price: 300, duration: 30,
      name: { mk: 'Детско шишање', en: 'Kids haircut' } },
    { id: 'premium', price: 900, duration: 60,
      name: { mk: 'Комплетна услуга', en: 'Full service' },
      desc: { mk: 'Сè во еден термин, по една цена.', en: 'Everything in one visit, for one price.' },
      includes: [
        { mk: 'Шишање по желба', en: 'Haircut of your choice' },
        { mk: 'Средување брада', en: 'Beard trim' },
        { mk: 'Средување веѓи', en: 'Eyebrow tidy' },
        { mk: 'Миење коса', en: 'Hair wash' }
      ] }
  ],

  // Bundles paid at the shop and used over several visits.
  packages: [
    { id: 'p1', price: 1800, visits: 5, serviceId: 'cut',
      name: { mk: '5 шишања', en: '5 haircuts' } },
    { id: 'p2', price: 2700, visits: 5, serviceId: 'cutbeard',
      name: { mk: '5 × шишање + брада', en: '5 × haircut + beard' } }
  ],

  // Opening hours per weekday. [] means closed. Two ranges = a lunch break.
  hours: {
    mon: [['09:00', '19:00']],
    tue: [['09:00', '19:00']],
    wed: [['09:00', '19:00']],
    thu: [['09:00', '19:00']],
    fri: [['09:00', '19:00']],
    sat: [['09:00', '15:00']],
    sun: []
  },

  // Days that differ from the normal week (holidays, short days).
  specialDates: [
    { date: '2026-12-31', hours: [['09:00', '14:00']] },
    { date: '2027-01-01', hours: [] },
    { date: '2027-01-07', hours: [] }
  ],

  // Real photos. From Dex (marko, work-01, work-02) and Marko's Instagram (ig-*), 2026-12-18.
  photos: {
    space: [
      { src: 'photos/marko.jpg', ratio: 1 },
      { src: 'photos/ig-shop-1.jpg', ratio: 1 }
    ],
    portfolio: [
      { src: 'photos/work-01.jpg', ratio: 1 },
      { src: 'photos/ig-cut-5.jpg', ratio: 0.5625 },
      { src: 'photos/ig-cut-2.jpg', ratio: 0.75 },
      { src: 'photos/work-02.jpg', ratio: 1 },
      { src: 'photos/ig-cut-1.jpg', ratio: 0.75 },
      { src: 'photos/ig-cut-3.jpg', ratio: 0.75 },
      { src: 'photos/ig-cut-4.jpg', ratio: 0.563 }
    ],
    clients: []
  },

  // SAMPLE reviews, written for the demo. The names and texts are made up.
  // Each one shows a small "sample" tag on the page. Delete them all before the
  // site takes real bookings; real reviews come in through "Add review".
  reviews: [
    { id: 'r1', sample: true, name: 'Александар', rating: 5, date: '2026-12-17', serviceId: 'cutbeard', staffId: 's1',
      text: { mk: 'Најдобар фејд што сум го имал. Брадата ја среди до детаљ.', en: 'Best fade I have had. The beard was done down to the detail.' } },
    { id: 'r2', sample: true, name: 'Стефан', rating: 5, date: '2026-12-16', serviceId: 'cut', staffId: 's1',
      text: { mk: 'Закажав од телефон за една минута и влегов точно на време. Шишањето испадна баш како што барав.',
              en: 'Booked from my phone in a minute and got in right on time. The cut came out exactly as I asked.' },
      reply: { date: '2026-12-16', text: { mk: 'Фала, се гледаме наскоро!', en: 'Thanks, see you soon!' } } },
    { id: 'r3', sample: true, name: 'Никола', rating: 5, date: '2026-12-16', serviceId: 'fade', staffId: 's1' },
    { id: 'r4', sample: true, name: 'Филип', rating: 4, date: '2026-12-15', serviceId: 'cut', staffId: 's1',
      text: { mk: 'Одлично шишање. Една ѕвезда помалку само затоа што чекав десетина минути.', en: 'Great cut. One star less only because I waited about ten minutes.' } },
    { id: 'r5', sample: true, name: 'Давид', rating: 5, date: '2026-12-14', serviceId: 'beard', staffId: 's1' },
    { id: 'r6', sample: true, name: 'Мартин', rating: 5, date: '2026-12-12', serviceId: 'premium', staffId: 's1',
      text: { mk: 'Комплетната услуга вреди. Шишање, брада, миење, сè на едно место.', en: 'The full service is worth it. Cut, beard, wash, all in one visit.' } },
    { id: 'r7', sample: true, name: 'Бојан', rating: 5, date: '2026-12-11', serviceId: 'cut', staffId: 's1',
      text: { mk: 'Со години се шишам кај Марко и не менувам.', en: 'I have been going to Marko for years and I am not changing.' } },
    { id: 'r8', sample: true, name: 'Кристијан', rating: 5, date: '2026-12-10', serviceId: 'fadebeard', staffId: 's1',
      text: { mk: 'Чиста работа и добра атмосфера. Препорачувам.', en: 'Clean work and a good atmosphere. Recommended.' } },
    { id: 'r9', sample: true, name: 'Дарко', rating: 3, date: '2026-12-08', serviceId: 'buzz', staffId: 's1',
      text: { mk: 'Шишањето е во ред, но терминот ми доцнеше петнаесет минути.', en: 'The cut was fine, but my appointment started fifteen minutes late.' },
      reply: { date: '2026-12-09', text: { mk: 'Фала за искреноста. Следниот пат почнуваме на време.', en: 'Thanks for being honest. Next time we start on time.' } } },
    { id: 'r10', sample: true, name: 'Иван', rating: 5, date: '2026-12-05', serviceId: 'kids', staffId: 's1',
      text: { mk: 'Го донесов синот на прво шишање. Имаше трпение со него, малиот излезе насмеан.', en: 'Brought my son for his first haircut. He was patient with him and the little one left smiling.' } },
    { id: 'r11', sample: true, name: 'Петар', rating: 5, date: '2026-12-03', serviceId: 'cutbeard', staffId: 's1',
      text: { mk: 'Секогаш ист квалитет. Топ.', en: 'Same quality every time. Top.' } },
    { id: 'r12', sample: true, name: 'Горан', rating: 5, date: '2026-11-28', serviceId: 'cut', staffId: 's1' }
  ]
};
