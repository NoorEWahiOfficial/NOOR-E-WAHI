import type { MasailItem } from '../types';

export const MASAIL_CATEGORIES = [
  { id: 'all', bn: 'সকল মাসায়েল', en: 'All Topics' },
  { id: 'wudu', bn: 'অজু ও গোসল', en: 'Wudu & Ghusl' },
  { id: 'salah', bn: 'নামাজ ও বিধান', en: 'Salah & Rules' },
  { id: 'fasting', bn: 'রোজা ও রমজান', en: 'Fasting & Ramadan' },
  { id: 'zakat', bn: 'যাকাত', en: 'Zakat' },
  { id: 'hajj', bn: 'হজ ও উমরাহ', en: 'Hajj & Umrah' },
  { id: 'halal', bn: 'হালাল ও হারাম', en: 'Halal & Haram' },
  { id: 'marriage', bn: 'বিবাহ ও পরিবার', en: 'Marriage & Family' },
  { id: 'business', bn: 'ব্যবসা ও অর্থনীতি', en: 'Business & Finance' },
  { id: 'daily', bn: 'দৈনন্দিন জীবন', en: 'Daily Islamic Life' },
  { id: 'women', bn: 'নারীদের প্রশ্নোত্তর', en: "Women's Questions" },
  { id: 'children', bn: 'শিশুদের ইসলামী শিক্ষা', en: "Children's Education" },
  { id: 'janazah', bn: 'জানাযা ও দাফন', en: 'Janazah & Burial' },
  { id: 'qa', bn: 'সাধারণ প্রশ্নোত্তর', en: 'Common Q&A' },
];

export const MASAIL_LIBRARY: MasailItem[] = [
  {
    id: 'wudu-fard',
    category: 'wudu',
    questionBn: 'অজুর ফরজ কয়টি ও কী কী?',
    questionEn: 'What are the obligatory (Fard) acts of Wudu?',
    answerBn:
      'পবিত্র কুরআনের সূরা আল-মায়েদা (৫:৬) অনুযায়ী অজুর চারটি মৌলিক ফরজ হলো: (১) সম্পূর্ণ মুখমণ্ডল ধৌত করা, (২) কনুইসহ উভয় হাত ধৌত করা, (৩) মাথার অংশবিশেষ মাসাহ করা, (৪) টাখনুসহ উভয় পা ধৌত করা।',
    answerEn:
      'Based on Surah al-Ma\'idah (5:6), the four universally agreed obligatory acts are: washing the face, washing both arms including the elbows, wiping the head, and washing both feet including the ankles.',
    source: 'Al-Quran (5:6) · Classical Fiqh Consensus',
    madhhabNotesBn:
      'হানাফী মাযহাবে এ ৪টি ফরজ। শাফেয়ী ও হাম্বলী মাযহাবে নিয়ত ও ধারাবাহিকতা (তারতীব) ফরজের অন্তর্ভুক্ত; মালেকী মাযহাবে নিয়ত, দালক (মালিশ) ও মুওয়ালাত (ধারাবাহিক বিরতিহীনতা) অন্তর্ভুক্ত।',
    madhhabNotesEn:
      'Hanafi counts these 4 core acts; Shafi\'i and Hanbali add intention (Niyyah) and sequence (Tartib); Maliki also requires continuity and rubbing.',
    rulingType: 'Fard / Wajib',
  },
  {
    id: 'ghusl-fard',
    category: 'wudu',
    questionBn: 'ফরজ গোসলের আবশ্যকীয় কাজ কী কী?',
    questionEn: 'What are the obligatory acts of Ghusl?',
    answerBn:
      'সকল মাযহাবের ঐকমত্যে সারা শরীরে (চুলের গোড়াসহ) পানি পৌঁছানো ফরজ। হানাফী ও হাম্বলী মতে কুলি করা ও নাকে পানি দেওয়াও ফরজ গোসলের অংশ।',
    answerEn:
      'All schools agree water must reach the entire body including hair roots. Hanafi and Hanbali schools additionally treat rinsing the mouth and nose as obligatory in Ghusl.',
    source: 'Al-Quran (5:6) · Sahih Muslim (Book of Purification)',
    rulingType: 'Fard / Wajib',
  },
  {
    id: 'salah-missed-rakat',
    category: 'salah',
    questionBn: 'জামাতে রুকু পেলে কি সেই রাকাত পাওয়া যায়?',
    questionEn: 'If someone joins the congregation in Ruku, does that Rakat count?',
    answerBn:
      'অধিকাংশ ফকীহের (চার মাযহাবের জামহুর) মতে, ইমামের সাথে তাকবীর বলে রুকুতে কিছু মুহূর্ত শরিক হতে পারলে সেই রাকাত পাওয়া যায়।',
    answerEn:
      'According to the majority of jurists across all four classical schools, catching the Imam in Ruku with stillness counts as having caught that Rakat.',
    source: 'Sunan Abu Dawood · Sahih al-Bukhari (Book of Adhan)',
    madhhabNotesBn: 'ইমাম বুখারীসহ কিছু মুহাদ্দিসের মতে সূরা ফাতিহা না পেলে রাকাত হয় না; এ বিষয়ে ফিকহী মতভেদ রয়েছে।',
    rulingType: 'Scholarly Discussion',
  },
  {
    id: 'salah-asr-time',
    category: 'salah',
    questionBn: 'আসরের নামাজের ওয়াক্ত কখন শুরু হয়?',
    questionEn: 'When does the Asr prayer time begin?',
    answerBn:
      'সূর্যের ছায়া কোনো বস্তুর মূল দৈর্ঘ্যের সমান হলে (জামহুর/শাফেয়ী/মালেকী/হাম্বলী মত) অথবা দ্বিগুণ হলে (হানাফী মাযহাবের প্রসিদ্ধ মত) আসরের ওয়াক্ত শুরু হয়। বাংলাদেশে ইসলামিক ফাউন্ডেশন ও সাধারণ মসজিদসমূহে হানাফী সময় অনুসরণ করা হয়।',
    answerEn:
      'Shafi\'i, Maliki, and Hanbali schools mark Asr at shadow length equal to object (1x); the standard Hanafi view marks it at twice object length (2x). In Bangladesh, 2x (Hanafi) is widely followed.',
    source: 'Sahih Muslim (Times of Prayer) · Classical Fiqh Manuals',
    rulingType: 'Scholarly Discussion',
  },
  {
    id: 'fasting-forgetful-eating',
    category: 'fasting',
    questionBn: 'রোজার কথা ভুলে গিয়ে কিছু খেয়ে ফেললে কি রোজা ভেঙে যায়?',
    questionEn: 'Does eating or drinking forgetfully break the fast?',
    answerBn:
      'না, রোজা ভাঙে না। মনে পড়ার সাথে সাথে খাওয়া বন্ধ করতে হবে এবং বাকি দিন রোজা পূর্ণ করতে হবে। সহীহ হাদিসে এসেছে, "আল্লাহই তাকে খাইয়েছেন ও পান করিয়েছেন।"',
    answerEn:
      'No, the fast remains valid. Stop immediately upon remembering and complete the fast. The Prophet ﷺ said Allah fed and gave them drink.',
    source: 'Sahih al-Bukhari & Sahih Muslim (Book of Fasting)',
    rulingType: 'Halal / Permissible',
  },
  {
    id: 'zakat-nisab',
    category: 'zakat',
    questionBn: 'কার ওপর যাকাত ফরজ হয়?',
    questionEn: 'Who is obligated to pay Zakat?',
    answerBn:
      'যে প্রাপ্তবয়স্ক ও বিবেকবান মুসলিমের নিকট মৌলিক প্রয়োজন ও ঋণ বাদ দিয়ে নিসাব পরিমাণ (সাড়ে ৭ তোলা/৮৭.৪৮ গ্রাম স্বর্ণ অথবা সাড়ে ৫২ তোলা/৬১২.৩৬ গ্রাম রৌপ্য বা এর সমমূল্যের নগদ/ব্যবসায়িক সম্পদ) এক চান্দ্র বছর (হওল) পূর্ণ থাকে, তার ওপর মোট যাকাতযোগ্য সম্পদের ২.৫% যাকাত ফরজ।',
    answerEn:
      'Any sane adult Muslim possessing wealth above the Nisab threshold (approx. 87.48g gold or 612.36g silver equivalent, net of basic needs and due debts) for one full lunar year owes 2.5%.',
    source: 'Al-Quran (9:60, 2:43) · Sunan Abu Dawood',
    madhhabNotesBn: 'নগদ অর্থের ক্ষেত্রে স্বর্ণ নাকি রৌপ্যের নিসাব হিসাব হবে—বাংলাদেশের অধিকাংশ আলেম দরিদ্রের কল্যাণে রৌপ্যের নিসাব ধরার পরামর্শ দেন। ব্যক্তিগত বা বড় অঙ্কের হিসাব স্থানীয় মুফতির সাথে যাচাই করুন।',
    rulingType: 'Fard / Wajib',
  },
  {
    id: 'hajj-umrah',
    category: 'hajj',
    questionBn: 'হজ কার ওপর ফরজ হয়?',
    questionEn: 'For whom is Hajj obligatory?',
    answerBn:
      'জীবনে একবার হজ ফরজ হয় সেই মুসলিমের ওপর, যার শারীরিক সক্ষমতা এবং যাওয়া-আসা ও পরিবারের স্বাভাবিক খরচের পর নিরাপদে হজ করার আর্থিক সামর্থ্য রয়েছে।',
    answerEn:
      'Hajj is obligatory once in a lifetime for every adult Muslim who is physically able and financially capable of covering travel and family maintenance safely.',
    source: 'Al-Quran, Surah Ali Imran (3:97)',
    rulingType: 'Fard / Wajib',
  },
  {
    id: 'halal-haram-principle',
    category: 'halal',
    questionBn: 'ইসলামে হালাল ও হারামের মূলনীতি কী?',
    questionEn: 'What is the foundational principle of Halal and Haram?',
    answerBn:
      'সাধারণ দৈনন্দিন বস্তু, খাদ্য ও লেনদেনে মূলনীতি হলো বৈধতা (হালাল), যতক্ষণ না কুরআন বা সহীহ সুন্নাহ দ্বারা হারাম হওয়া প্রমাণিত হয়। তবে ইবাদতের ক্ষেত্রে মূলনীতি হলো—তা কেবল শরীয়তের প্রমাণের মাধ্যমেই নির্ধারিত হবে।',
    answerEn:
      'In worldly matters (food, trade, habits), everything is permissible unless prohibited by Quran or Sunnah. In acts of worship, practices require authentic textual basis.',
    source: 'Al-Quran (2:29, 7:32) · Classical Usul al-Fiqh',
    rulingType: 'Halal / Permissible',
  },
  {
    id: 'marriage-mahr',
    category: 'marriage',
    questionBn: 'বিবাহে মোহরানা ও সাক্ষীর বিধান কী?',
    questionEn: 'What are the rulings regarding Mahr and witnesses in Nikah?',
    answerBn:
      'বিবাহের অন্যতম আবশ্যিক শর্ত হলো ইজাব-কবুল এবং দুজন প্রাপ্তবয়স্ক মুসলিম পুরুষ সাক্ষী (অথবা হানাফী মতে একজন পুরুষ ও দুজন নারী)। স্ত্রীর জন্য সম্মানজনক মোহরানা নির্ধারণ ও পরিশোধ করা ফরজ (সূরা আন-নিসা ৪:৪)।',
    answerEn:
      'Valid Nikah requires offer and acceptance before qualified witnesses. Mahr (bridal gift) is an obligatory right of the wife (Quran 4:4).',
    source: 'Al-Quran (4:4) · Sahih al-Bukhari',
    madhhabNotesBn: 'মেয়ের ওলীর (অভিভাবক) অনুমতি বিষয়ে শাফেয়ী, মালেকী ও হাম্বলী মাযহাব এটিকে আবশ্যিক শর্ত মনে করে; হানাফী মাযহাবে প্রাপ্তবয়স্ক নারীর সম্মতিকে প্রাধান্য দেওয়া হয় তবে ওলীর সাথে পরামর্শ উৎসাহিত করা হয়।',
    rulingType: 'Fard / Wajib',
  },
  {
    id: 'business-riba',
    category: 'business',
    questionBn: 'ইসলামে ব্যবসা ও সুদের (রিবা) মধ্যে পার্থক্য কী?',
    questionEn: 'How does Islam differentiate lawful trade from interest (Riba)?',
    answerBn:
      'পবিত্র কুরআন স্পষ্ট ঘোষণা করেছে: "আল্লাহ ব্যবসাকে হালাল করেছেন এবং সুদকে হারাম করেছেন।" (সূরা আল-বাকারা ২:২৭৫)। ব্যবসায় ঝুঁকি, শ্রম ও প্রকৃত পণ্য বা সেবা বিনিময় থাকে; আর সুদে নিশ্চিত অতিরিক্ত অর্থ নেওয়া হয় কোনো প্রকৃত বিনিময় ছাড়াই।',
    answerEn:
      'Quran 2:275 permits trade while forbidding Riba. Lawful commerce involves real asset/service exchange and shared risk, unlike guaranteed interest on loans.',
    source: 'Al-Quran (2:275–279)',
    rulingType: 'Haram / Prohibited',
  },
  {
    id: 'daily-salam',
    category: 'daily',
    questionBn: 'সালাম দেওয়ার ও জবাব দেওয়ার বিধান কী?',
    questionEn: 'What is the ruling on giving and replying to Salam?',
    answerBn:
      'প্রথমে সালাম দেওয়া সুন্নাত, আর সালামের উত্তর দেওয়া ওয়াজিব। হাদিসে এসেছে, সালাম বিনিময়ের মাধ্যমে পারস্পরিক ভালোবাসা ও শান্তি বৃদ্ধি পায়।',
    answerEn:
      'Initiating Salam is a commended Sunnah, while responding to it is obligatory (Wajib/Fard Kifayah).',
    source: 'Al-Quran (4:86) · Sahih Muslim',
    rulingType: 'Sunnah / Mustahabb',
  },
  {
    id: 'women-hayd-prayer',
    category: 'women',
    questionBn: 'হায়েয (মাসিক) অবস্থায় নামাজ ও রোজার বিধান কী?',
    questionEn: 'What is the ruling for women on Salah and Fasting during menstruation?',
    answerBn:
      'হায়েয ও নিফাস অবস্থায় নামাজ ও রোজা নিষিদ্ধ (মাফ)। পবিত্র হওয়ার পর ছুটে যাওয়া নামাজের কাজা করতে হয় না, তবে রমজানের ছুটে যাওয়া ফরজ রোজা পরবর্তীতে কাজা করতে হয়। এ সময়ে যিকির, দোয়া ও ইস্তিগফার করা যাবে।',
    answerEn:
      'Salah and fasting are suspended during menstruation. Missed prayers do not need to be made up, while missed obligatory Ramadan fasts are made up later. Remembrance of Allah (Dhikr/Dua) remains encouraged.',
    source: 'Sahih al-Bukhari & Sahih Muslim (Kitab al-Hayd)',
    rulingType: 'Fard / Wajib',
  },
  {
    id: 'children-education',
    category: 'children',
    questionBn: 'সন্তানকে কবে থেকে নামাজে অভ্যস্ত করতে হবে?',
    questionEn: 'At what age should children be encouraged to pray?',
    answerBn:
      'হাদিসে নির্দেশিত আছে, সাত বছর বয়স হলে ভালোবাসা ও উৎসাহের মাধ্যমে সন্তানকে নামাজ শেখানো শুরু করতে হবে এবং দশ বছর বয়সে দৃঢ়ভাবে তাগিদ দিতে হবে। উত্তম চরিত্র, সত্যবাদিতা ও কুরআনের ভালোবাসা ছোটবেলা থেকেই গড়ে তোলা পিতামাতার দায়িত্ব।',
    answerEn:
      'Prophetic guidance recommends teaching children prayer gently starting at age seven and reinforcing consistency by age ten, alongside truthful character and love for the Quran.',
    source: 'Sunan Abu Dawood (Book of Prayer)',
    rulingType: 'Sunnah / Mustahabb',
  },
  {
    id: 'janazah-salat',
    category: 'janazah',
    questionBn: 'জানাযার নামাজের বিধান ও ফরজ কাজ কী কী?',
    questionEn: 'What is the ruling on Funeral Prayer (Salat al-Janazah)?',
    answerBn:
      'জানাযার নামাজ ফরজে কিফায়া (কিছু সংখ্যক মুসলিম আদায় করলে সবার পক্ষ থেকে আদায় হয়ে যায়)। এতে রুকু বা সিজদা নেই; চারটি তাকবীরসহ দাঁড়িয়ে মৃত ব্যক্তির জন্য ক্ষমা ও শান্তির দোয়া করা হয়।',
    answerEn:
      'Salat al-Janazah is a communal obligation (Fard Kifayah) performed standing with four Takbirs—no bowing or prostration—praying for Allah’s mercy upon the deceased.',
    source: 'Sahih al-Bukhari & Sahih Muslim (Book of Funerals)',
    rulingType: 'Fard / Wajib',
  },
  {
    id: 'common-scholar-note',
    category: 'qa',
    questionBn: 'জটিল ফতোয়া বা ব্যক্তিগত পারিবারিক বিষয়ে কী করণীয়?',
    questionEn: 'What should one do for complex personal or legal Fatwas?',
    answerBn:
      'তালাক, উত্তরাধিকার (ফারায়েজ), ব্যবসায়িক চুক্তি, চিকিৎসা সংক্রান্ত শর্ত বা ব্যক্তিগত জটিল বিষয়ের ক্ষেত্রে সাধারণ অ্যাপ বা ইন্টারনেটের তথ্যের ওপর নির্ভর না করে স্থানীয় বিশ্বস্ত মুফতি বা যোগ্য ইসলামী স্কলারের সরাসরি পরামর্শ নেওয়া জরুরি।',
    answerEn:
      'For divorce, inheritance distribution, financial contracts, medical exemptions, or sensitive rulings, always consult a qualified local scholar or recognized Darul Ifta directly.',
    source: 'Al-Quran (16:43) — "Ask the people of knowledge if you do not know."',
    rulingType: 'Scholarly Discussion',
  },
];
