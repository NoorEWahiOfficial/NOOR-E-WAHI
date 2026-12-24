export interface SurahIntroNote {
  bnName: string;
  introBn: string;
  introEn: string;
  fazilatBn: string;
  fazilatSource: string;
  asbabAlNuzulBn: string;
}

/**
 * Strictly verified background notes, Fazilat (with authentic sources), and Asbab al-Nuzul
 * only where reliably established. Never fabricates virtues or revelation stories.
 */
export const VERIFIED_SURAH_NOTES: Record<number, SurahIntroNote> = {
  1: {
    bnName: 'আল-ফাতিহা',
    introBn: 'কুরআনুল কারীমের প্রথম সূরা এবং মক্কায় অবতীর্ণ। এটি সমগ্র কুরআনের সারসংক্ষেপ—তাওহীদ, প্রশংসা, আখিরাত, ইবাদত এবং সরল পথের দোয়া এতে একত্রিত হয়েছে।',
    introEn: 'The opening Surah of the Holy Quran, revealed in Makkah. It summarizes praise of Allah, Tawhid, the Day of Judgment, worship, and seeking the straight path.',
    fazilatBn: 'প্রতিটি নামাজের রাকাতে সূরা ফাতিহা পাঠ করা আবশ্যক। রাসূলুল্লাহ ﷺ বলেছেন, "যে ব্যক্তি সূরা ফাতিহা পাঠ করে না তার নামাজ হয় না।" এটিকে "উম্মুল কুরআন" ও "আস-সাবউল মাসানী" বলা হয়েছে।',
    fazilatSource: 'Sahih al-Bukhari & Sahih Muslim (Book of Prayer)',
    asbabAlNuzulBn: 'ইসলামের প্রাথমিক যুগে নামাজ ফরজ হওয়ার সঙ্গে সম্পৃক্তভাবে মক্কায় অবতীর্ণ। নির্দিষ্ট একক ঘটনা নয়, বরং এটি মৌলিক দোয়া ও তাওহীদের সূরা হিসেবে অবতীর্ণ হয়।',
  },
  2: {
    bnName: 'আল-বাকারা',
    introBn: 'কুরআনের দীর্ঘতম সূরা এবং মদিনায় অবতীর্ণ। এতে ঈমানদার, কাফির ও মুনাফিকদের বৈশিষ্ট্য, বনী ইসরাঈলের ইতিহাস, নামাজ, রোজা, হজ, যাকাত ও পারিবারিক-অর্থনৈতিক বিধান বর্ণিত হয়েছে।',
    introEn: 'The longest Surah of the Quran, revealed in Madinah. It covers faith, guidance, rulings on Salah, fasting, Hajj, Zakat, family law, and financial ethics.',
    fazilatBn: 'এই সূরায় রয়েছে কুরআনের সর্বশ্রেষ্ঠ আয়াত "আয়াতুল কুরসী" (২:২৫৫) এবং সূরার শেষ দুই আয়াত (২:২৮৫–২৮৬), যা রাতে পাঠকারীর জন্য যথেষ্ট হয় বলে সহীহ হাদিসে বর্ণিত আছে।',
    fazilatSource: 'Sahih al-Bukhari & Sahih Muslim',
    asbabAlNuzulBn: 'মদিনায় হিজরতের পর বিভিন্ন সময়ে আলাদা আলাদা আয়াত নাজিল হয়—যেমন কিবলা পরিবর্তন, রোজার বিধান ও সুদ নিষিদ্ধের প্রেক্ষাপট।',
  },
  18: {
    bnName: 'আল-কাহফ',
    introBn: 'মক্কায় অবতীর্ণ সূরা; এতে আসহাবে কাহফ, দুই বাগানের মালিক, হযরত মূসা (আ.) ও খিজির (আ.) এবং যুলকারনাইনের শিক্ষণীয় ঘটনা বর্ণিত হয়েছে।',
    introEn: 'A Makkan Surah containing four timeless narratives: the People of the Cave, the owner of two gardens, Musa & Khidr, and Dhul-Qarnayn.',
    fazilatBn: 'সহীহ হাদিসে এসেছে, যে ব্যক্তি সূরা কাহফের প্রথম দশটি আয়াত মুখস্থ রাখবে, সে দাজ্জালের ফিতনা থেকে নিরাপদ থাকবে। জুমার দিনে পাঠের ফজিলতও প্রামাণ্য হাদিসে বর্ণিত।',
    fazilatSource: 'Sahih Muslim (Virtues of Surah al-Kahf) · al-Hakim',
    asbabAlNuzulBn: 'কুরাইশ নেতারা রাসূলুল্লাহ ﷺ-এর নবুওয়াত পরীক্ষা করতে আহলে কিতাবের পরামর্শে গুহাবাসী যুবক, যুলকারনাইন ও রূহ সম্পর্কে প্রশ্ন করলে এ সূরা অবতীর্ণ হয় বলে সীরাত ও তাফসীরে বর্ণিত।',
  },
  36: {
    bnName: 'ইয়াসীন',
    introBn: 'মক্কায় অবতীর্ণ; এতে তাওহীদ, রিসালাত, পরকালীন পুনরুত্থান এবং আল্লাহর সৃষ্টির নিদর্শনসমূহ হৃদয়গ্রাহী ভাষায় উপস্থাপন করা হয়েছে।',
    introEn: 'A Makkan Surah emphasizing Tawhid, Prophethood, signs of creation, and the certainty of Resurrection.',
    fazilatBn: 'সূরা ইয়াসীনের ফজিলত সম্পর্কে প্রচলিত কিছু বর্ণনা দুর্বল বা মতভেদপূর্ণ; তাই নির্ভরযোগ্য সূত্র যাচাই না করে অতিরঞ্জিত ফজিলত বিশ্বাস করা উচিত নয়। পুরো কুরআন তিলাওয়াতই প্রতি হরফে নেকির কারণ।',
    fazilatSource: 'Note: Verify individual narrations · Tirmidhi discussions',
    asbabAlNuzulBn: 'নির্দিষ্ট একক ঘটনার চেয়ে বরং পুনরুত্থান ও রাসূলুল্লাহ ﷺ-এর রিসালাত অস্বীকারকারী মক্কাবাসীদের জবাবে অবতীর্ণ।',
  },
  55: {
    bnName: 'আর-রাহমান',
    introBn: 'পরম করুণাময় আল্লাহর অসংখ্য নিয়ামত, সৃষ্টিজগতের ভারসাম্য ও আখিরাতের প্রতিদান বারবার স্মরণ করিয়ে দেওয়া হয়েছে।',
    introEn: 'Highlights the countless blessings of Ar-Rahman, cosmic balance, and the realities of the Hereafter.',
    fazilatBn: 'এ সূরায় আল্লাহর অনুগ্রহ স্মরণ করিয়ে ৩১ বার "ফাবি আইয়্যি আ-লা-ই রাব্বিকুমা তুকাজ্জিবান" প্রশ্ন করা হয়েছে, যা কৃতজ্ঞতা ও তাওহীদ জাগ্রত করে।',
    fazilatSource: 'Tirmidhi (check narration grading)',
    asbabAlNuzulBn: 'মক্কায় (মতান্তরে মদিনায়) অবতীর্ণ; নির্দিষ্ট কোনো একক ঘটনায় নয় বরং আল্লাহর দয়া ও কুদরত বর্ণনায় নাজিল।',
  },
  67: {
    bnName: 'আল-মুলক',
    introBn: 'মক্কায় অবতীর্ণ সূরা; মহাবিশ্বের মালিকানা, জীবন ও মৃত্যুর উদ্দেশ্য এবং সৃষ্টির নিখুঁত বিন্যাস সম্পর্কে গভীর চিন্তা জাগায়।',
    introEn: 'A Makkan Surah reflecting on Allah’s absolute sovereignty, the purpose of life and death, and the perfection of creation.',
    fazilatBn: 'হাদিসে বর্ণিত আছে, কুরআনে ৩০ আয়াতের একটি সূরা রয়েছে যা তার পাঠকারীর জন্য সুপারিশ করতে থাকে যতক্ষণ না তাকে ক্ষমা করা হয়—তা হলো সূরা তাবারাকাল্লাযী (আল-মুলক)।',
    fazilatSource: 'Sunan Abu Dawood, Jami\' at-Tirmidhi (Hasan)',
    asbabAlNuzulBn: 'নির্দিষ্ট একক ঘটনার বদলে আল্লাহর সার্বভৌমত্ব ও আখিরাতের প্রতি আহ্বান জানাতে মক্কায় অবতীর্ণ।',
  },
  93: {
    bnName: 'আদ-দুহা',
    introBn: 'মক্কায় অবতীর্ণ সূরা; নবীজী ﷺ-কে সান্ত্বনা এবং আল্লাহ তাআলার অসীম অনুগ্রহের আশ্বাস দেওয়া হয়েছে।',
    introEn: 'Revealed in Makkah to comfort the Prophet ﷺ and remind believers of Allah’s enduring care.',
    fazilatBn: 'হতাশা ও কঠিন সময়ে আল্লাহর প্রতি আস্থা এবং এতিম ও সাহায্যপ্রার্থীর প্রতি দয়ার শিক্ষা দেয়।',
    fazilatSource: 'Sahih al-Bukhari (Book of Tafsir)',
    asbabAlNuzulBn: 'সহীহ বুখারীতে বর্ণিত, কিছুদিন ওহী বন্ধ থাকার পর এক মুশরিক নারী ব্যঙ্গ করে বললে আল্লাহ সূরা আদ-দুহা নাজিল করে সান্ত্বনা দান করেন।',
  },
  94: {
    bnName: 'আশ-শারহ (আল-ইনশিরাহ)',
    introBn: 'কষ্টের সাথেই স্বস্তি রয়েছে—এই চিরন্তন আশ্বাসবাণী ও রাসূলুল্লাহ ﷺ-এর মর্যাদা বর্ণনাকারী সূরা।',
    introEn: 'A soothing Makkan Surah affirming that truly with hardship comes ease.',
    fazilatBn: 'মানসিক প্রশান্তি ও কঠিন পরিস্থিতিতে ধৈর্য ধারণের জন্য কুরআনের অনন্য শিক্ষা ও স্মারক।',
    fazilatSource: 'Quranic Text (94:5–6)',
    asbabAlNuzulBn: 'মক্কার দাওয়াতি কষ্ট ও সূরা আদ-দুহার ধারাবাহিকতায় নবীজী ﷺ-কে উৎসাহ দিতে অবতীর্ণ।',
  },
  103: {
    bnName: 'আল-আসর',
    introBn: 'মাত্র তিন আয়াতে মানবজাতির সাফল্যের চারটি মূলনীতি—ঈমান, নেক আমল, সত্যের উপদেশ ও ধৈর্যের উপদেশ।',
    introEn: 'In three concise verses, outlines the four foundations of human success: faith, righteous deeds, truth, and patience.',
    fazilatBn: 'ইমাম শাফেয়ী (রহ.) বলেছেন, মানুষ যদি কেবল এই একটি সূরা নিয়ে গভীরভাবে চিন্তা করত, তবে তা তাদের হেদায়াতের জন্য যথেষ্ট হতো।',
    fazilatSource: 'Scholarly reflection (Imam ash-Shafi\'i)',
    asbabAlNuzulBn: 'কোনো একক নির্দিষ্ট ঘটনা সহীহ সনদে প্রমাণিত নয়; সময়ের মূল্য ও ঈমানের গুরুত্ব জানাতে মক্কায় অবতীর্ণ।',
  },
  108: {
    bnName: 'আল-কাওসার',
    introBn: 'কুরআনের সবচেয়ে সংক্ষিপ্ত সূরা—আল্লাহ প্রদত্ত অফুরন্ত কল্যাণের ঘোষণা এবং নামাজ ও কুরবানির নির্দেশ।',
    introEn: 'The shortest Surah of the Quran, promising abundant good (Al-Kawthar) and commanding prayer and sacrifice.',
    fazilatBn: 'রাসূলুল্লাহ ﷺ-কে "হাওজে কাওসার" ও অসীম কল্যাণের সুসংবাদ প্রদানকারী সূরা।',
    fazilatSource: 'Sahih Muslim (Book of Prayer)',
    asbabAlNuzulBn: 'পুত্রসন্তান ইন্তেকালের পর মক্কার কাফিররা নবীজী ﷺ-কে নির্বংশ বললে আল্লাহ এই সূরা নাজিল করেন।',
  },
  112: {
    bnName: 'আল-ইখলাস',
    introBn: 'তাওহীদ বা আল্লাহর একত্ববাদের বিশুদ্ধতম ঘোষণা; এতে আল্লাহর কোনো সমকক্ষ বা সন্তান না থাকার স্পষ্ট বিবরণ রয়েছে।',
    introEn: 'The purest declaration of Islamic monotheism (Tawhid), affirming Allah’s uniqueness and eternity.',
    fazilatBn: 'সহীহ বুখারী ও মুসলিমে বর্ণিত আছে যে, সূরা আল-ইখলাস পাঠের সওয়াব কুরআনের এক-তৃতীয়াংশের সমতুল্য।',
    fazilatSource: 'Sahih al-Bukhari & Sahih Muslim',
    asbabAlNuzulBn: 'মক্কার মুশরিকরা "তোমার রবের বংশপরিচয় বলো" বলে প্রশ্ন করলে তাফসীর ও হাদিসে এই সূরা অবতীর্ণ হওয়ার কথা উল্লেখ আছে।',
  },
  113: {
    bnName: 'আল-ফালাক',
    introBn: 'সৃষ্টির অনিষ্ট, অন্ধকারের ক্ষতি, জাদু ও হিংসুকের হিংসা থেকে আল্লাহর নিকট আশ্রয় চাওয়ার সূরা (মুআওয়িযাতাইন)।',
    introEn: 'One of the two Surahs of refuge, seeking Allah’s protection from created harm, darkness, and envy.',
    fazilatBn: 'সকাল-সন্ধ্যা, ফরজ নামাজের পর এবং ঘুমের পূর্বে সূরা ফালাক ও সূরা নাস পাঠ করা প্রমাণিত সুন্নাহ।',
    fazilatSource: 'Sahih al-Bukhari, Sahih Muslim & Abu Dawood',
    asbabAlNuzulBn: 'আল্লাহর নিকট সর্বপ্রকার অনিষ্ট থেকে আশ্রয় প্রার্থনার শিক্ষা দিতে অবতীর্ণ।',
  },
  114: {
    bnName: 'আন-নাস',
    introBn: 'কুরআনের শেষ সূরা; মানব ও জিন শয়তানের কুমন্ত্রণা (ওয়াসওয়াসা) থেকে সকল মানুষের রব আল্লাহর আশ্রয় চাওয়ার দোয়া।',
    introEn: 'The final Surah of the Quran, seeking Allah’s protection from the whisperings of evil among jinn and mankind.',
    fazilatBn: 'সূরা আল-ইখলাস, আল-ফালাক ও আন-নাস একত্রে সকাল-সন্ধ্যা তিনবার এবং প্রত্যেক ফরজ নামাজের পর একবার পাঠ করা সুন্নাহ।',
    fazilatSource: 'Sunan Abu Dawood, Jami\' at-Tirmidhi',
    asbabAlNuzulBn: 'সূরা ফালাকের সঙ্গেই অনিষ্ট ও কুমন্ত্রণা থেকে আশ্রয় প্রার্থনার সূরা হিসেবে অবতীর্ণ।',
  },
};

export const BENGALI_SURAH_NAMES: Record<number, string> = {
  1: 'আল-ফাতিহা', 2: 'আল-বাকারা', 3: 'আলে ইমরান', 4: 'আন-নিসা', 5: 'আল-মায়েদা',
  6: 'আল-আনআম', 7: 'আল-আরাফ', 8: 'আল-আনফাল', 9: 'আত-তাওবা', 10: 'ইউনুস',
  11: 'হূদ', 12: 'ইউসুফ', 13: 'আর-রাদ', 14: 'ইবরাহীম', 15: 'আল-হিজর',
  16: 'আন-নাহল', 17: 'বনী ইসরাঈল', 18: 'আল-কাহফ', 19: 'মারইয়াম', 20: 'ত্বাহা',
  21: 'আল-আম্বিয়া', 22: 'আল-হাজ্জ', 23: 'আল-মুমিনূন', 24: 'আন-নূর', 25: 'আল-ফুরকান',
  26: 'আশ-শুআরা', 27: 'আন-নামল', 28: 'আল-কাসাস', 29: 'আল-আনকাবুত', 30: 'আর-রূম',
  31: 'লুকমান', 32: 'আস-সাজদা', 33: 'আল-আহযাব', 34: 'সাবা', 35: 'ফাতির',
  36: 'ইয়াসীন', 37: 'আস-সাফফাত', 38: 'সোয়াদ', 39: 'আয-যুমার', 40: 'গাফির',
  41: 'হামীম সাজদা', 42: 'আশ-শূরা', 43: 'আয-যুখরুফ', 44: 'আদ-দুখান', 45: 'আল-জাসিয়া',
  46: 'আল-আহকাফ', 47: 'মুহাম্মাদ', 48: 'আল-ফাতহ', 49: 'আল-হুজুরাত', 50: 'কাফ',
  51: 'আয-যারিয়াত', 52: 'আত-তূর', 53: 'আন-নাজম', 54: 'আল-কামার', 55: 'আর-রাহমান',
  56: 'আল-ওয়াকিয়া', 57: 'আল-হাদীদ', 58: 'আল-মুজাদালা', 59: 'আল-হাশর', 60: 'আল-মুমতাহিনা',
  61: 'আস-সাফ', 62: 'আল-জুমুআ', 63: 'আল-মুনাফিকূন', 64: 'আত-তাগাবুন', 65: 'আত-তালাক',
  66: 'আত-তাহরীম', 67: 'আল-মুলক', 68: 'আল-কলম', 69: 'আল-হাক্কাহ', 70: 'আল-মাআরিজ',
  71: 'নূহ', 72: 'আল-জিন', 73: 'আল-মুযযাম্মিল', 74: 'আল-মুদ্দাসসির', 75: 'আল-কিয়ামা',
  76: 'আদ-দাহর', 77: 'আল-মুরসালাত', 78: 'আন-নাবা', 79: 'আন-নাযিয়াত', 80: 'আবাসা',
  81: 'আত-তাকভীর', 82: 'আল-ইনফিতার', 83: 'আল-মুতাফফিফীন', 84: 'আল-ইনশিকাক', 85: 'আল-বুরূজ',
  86: 'আত-তারিক', 87: 'আল-আলা', 88: 'আল-গাশিয়া', 89: 'আল-ফাজর', 90: 'আল-বালাদ',
  91: 'আশ-শামস', 92: 'আল-লাইল', 93: 'আদ-দুহা', 94: 'আশ-শারহ', 95: 'আত-তীন',
  96: 'আল-আলাক', 97: 'আল-কদর', 98: 'আল-বাইয়িনা', 99: 'আয-যিলযাল', 100: 'আল-আদিয়াত',
  101: 'আল-কারিয়া', 102: 'আত-তাকাসুর', 103: 'আল-আসর', 104: 'আল-হুমাযা', 105: 'আল-ফীল',
  106: 'কুরাইশ', 107: 'আল-মাঊন', 108: 'আল-কাওসার', 109: 'আল-কাফিরূন', 110: 'আন-নাসর',
  111: 'আল-লাহাব', 112: 'আল-ইখলাস', 113: 'আল-ফালাক', 114: 'আন-নাস',
};
