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

  // SAMPLE reviews: placeholder names and text, shown with a "sample" tag.
  // Real reviews come from clients through the "Add review" button.
  reviews: [
    { id: 'r1', sample: true, name: 'Клиент 1', rating: 5, date: '2026-12-17', serviceId: 'cutbeard', staffId: 's1',
      text: { mk: 'Пример текст на рецензија.', en: 'Sample review text.' } },
    { id: 'r2', sample: true, name: 'Клиент 2', rating: 5, date: '2026-12-16', serviceId: 'cut', staffId: 's1',
      text: { mk: 'Пример текст на подолга рецензија, за да се види како изгледа во два реда на страницата.',
              en: 'Sample text for a longer review, to show how two lines look on the page.' },
      reply: { date: '2026-12-16', text: { mk: 'Пример одговор од берберницата.', en: 'Sample reply from the barbershop.' } } },
    { id: 'r3', sample: true, name: 'Клиент 3', rating: 5, date: '2026-12-16', serviceId: 'fade', staffId: 's1' },
    { id: 'r4', sample: true, name: 'Клиент 4', rating: 4, date: '2026-12-15', serviceId: 'cut', staffId: 's1',
      text: { mk: 'Пример текст на рецензија.', en: 'Sample review text.' } },
    { id: 'r5', sample: true, name: 'Клиент 5', rating: 5, date: '2026-12-14', serviceId: 'beard', staffId: 's1' },
    { id: 'r6', sample: true, name: 'Клиент 6', rating: 5, date: '2026-12-12', serviceId: 'premium', staffId: 's1',
      text: { mk: 'Пример текст на рецензија.', en: 'Sample review text.' } },
    { id: 'r7', sample: true, name: 'Клиент 7', rating: 5, date: '2026-12-11', serviceId: 'cut', staffId: 's1' },
    { id: 'r8', sample: true, name: 'Клиент 8', rating: 5, date: '2026-12-10', serviceId: 'fadebeard', staffId: 's1',
      text: { mk: 'Пример текст на рецензија.', en: 'Sample review text.' } },
    { id: 'r9', sample: true, name: 'Клиент 9', rating: 3, date: '2026-12-08', serviceId: 'buzz', staffId: 's1',
      text: { mk: 'Пример текст на рецензија со пониска оцена.', en: 'Sample text for a lower-rated review.' },
      reply: { date: '2026-12-09', text: { mk: 'Пример одговор од берберницата.', en: 'Sample reply from the barbershop.' } } },
    { id: 'r10', sample: true, name: 'Клиент 10', rating: 5, date: '2026-12-05', serviceId: 'kids', staffId: 's1' },
    { id: 'r11', sample: true, name: 'Клиент 11', rating: 5, date: '2026-12-03', serviceId: 'cutbeard', staffId: 's1',
      text: { mk: 'Пример текст на рецензија.', en: 'Sample review text.' } },
    { id: 'r12', sample: true, name: 'Клиент 12', rating: 5, date: '2026-11-28', serviceId: 'cut', staffId: 's1' }
  ]
};
