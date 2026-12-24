import type { DailyAmalTask, DuaItem, TasbihPreset } from '../types';

export const DUA_CATEGORIES = [
  { id: 'all', labelBn: 'সকল দোয়া', labelEn: 'All Duas' },
  { id: 'morning-evening', labelBn: 'সকাল-সন্ধ্যার যিকির', labelEn: 'Morning & Evening' },
  { id: 'after-salah', labelBn: 'নামাজের পর যিকির', labelEn: 'After Salah' },
  { id: 'sleep-wake', labelBn: 'ঘুম ও জাগ্রত', labelEn: 'Sleep & Wake' },
  { id: 'eating', labelBn: 'খাওয়া ও পান', labelEn: 'Eating & Drinking' },
  { id: 'travel', labelBn: 'সফরের দোয়া', labelEn: 'Travel' },
  { id: 'istighfar', labelBn: 'ইস্তিগফার', labelEn: 'Istighfar' },
  { id: 'darood', labelBn: 'দরূদ শরীফ', labelEn: 'Darood Sharif' },
  { id: 'ramadan', labelBn: 'রমজান বিশেষ', labelEn: 'Ramadan' },
  { id: 'friday', labelBn: 'জুমার আমল', labelEn: 'Friday Amal' },
  { id: 'masnun', labelBn: 'দৈনন্দিন মাসনুন', labelEn: 'Daily Masnun' },
] as const;

export const AUTHENTIC_DUAS: DuaItem[] = [
  {
    id: 'ayatul-kursi',
    category: 'after-salah',
    titleBn: 'আয়াতুল কুরসী',
    titleEn: 'Ayatul Kursi (Verse of the Throne)',
    arabic:
      'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ',
    pronunciationBn:
      'আল্লাহু লা ইলাহা ইল্লা হুওয়াল হাইয়্যুল কাইয়্যূম। লা তাখুযুহু সিনাতুওঁ ওয়ালা নাউম। লাহু মা ফিস-সামাওয়াতি ওয়ামা ফিল আরদ...',
    meaningBn:
      'আল্লাহ—তিনি ছাড়া কোনো সত্য উপাস্য নেই; তিনি চিরঞ্জীব, সর্বধারক। তাঁকে তন্দ্রা বা নিদ্রা স্পর্শ করে না। আসমান ও জমিনে যা কিছু আছে সবই তাঁর...',
    meaningEn:
      'Allah — there is no deity except Him, the Ever-Living, the Sustainer of all existence. Neither drowsiness overtakes Him nor sleep...',
    source: 'Al-Quran, Surah al-Baqarah (2:255) · Sahih Muslim · Sunan an-Nasa\'i al-Kubra',
    virtueQuestionAnswerBn:
      'সহীহ হাদিসে বর্ণিত আছে, যে ব্যক্তি প্রত্যেক ফরজ নামাজের পর আয়াতুল কুরসী পাঠ করে, মৃত্যু ছাড়া তার ও জান্নাতের মাঝে কোনো বাধা থাকে না। এছাড়া ঘুমানোর পূর্বে পাঠ করলে সকাল পর্যন্ত আল্লাহর পক্ষ থেকে একজন রক্ষক নিযুক্ত থাকে (সহীহ বুখারী)।',
    virtueEn:
      'Reciting it after every obligatory prayer is cited in authentic reports as removing any barrier between the believer and Paradise except death; reciting before sleep grants Allah’s protection until morning.',
    whenAndHowBn: 'প্রতিটি ফরজ নামাজের পর ১ বার, সকাল-সন্ধ্যা ১ বার এবং ঘুমানোর পূর্বে ১ বার পাঠ করুন।',
    whenAndHowEn: 'Recite once after each obligatory Salah, in morning/evening Azkar, and before sleeping.',
    recommendedCount: 1,
  },
  {
    id: 'sayyidul-istighfar',
    category: 'istighfar',
    titleBn: 'সায়্যিদুল ইস্তিগফার (শ্রেষ্ঠ ক্ষমা প্রার্থনা)',
    titleEn: 'Sayyidul Istighfar (Chief Prayer for Forgiveness)',
    arabic:
      'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
    pronunciationBn:
      'আল্লাহুম্মা আনতা রাব্বী লা ইলাহা ইল্লা আনতা, খালাকতানী ওয়া আনা আবদুকা, ওয়া আনা আলা আহদিকা ওয়া ওয়াদিকা মাস্তাতা’তু, আঊযু বিকা মিন শাররি মা সানা’তু, আবূউ লাকা বি নি’মাতিকা আলাইয়্যা, ওয়া আবূউ বিযাম্বী, ফাগফিরলী ফাইন্নাহু লা ইয়াগফিরুয যুনূবা ইল্লা আনতা।',
    meaningBn:
      'হে আল্লাহ! আপনি আমার রব, আপনি ছাড়া কোনো সত্য উপাস্য নেই। আপনি আমাকে সৃষ্টি করেছেন এবং আমি আপনার বান্দা। আমি আমার সাধ্যমতো আপনার অঙ্গীকার ও প্রতিশ্রুতির ওপর রয়েছি। আমার কৃতকর্মের অনিষ্ট থেকে আপনার আশ্রয় চাই...',
    meaningEn:
      'O Allah, You are my Lord, none has the right to be worshipped except You. You created me and I am Your servant... forgive me, for none forgives sins except You.',
    source: 'Sahih al-Bukhari (Book of Invocations)',
    virtueQuestionAnswerBn:
      'সহীহ বুখারীতে বর্ণিত আছে, যে ব্যক্তি দৃঢ় বিশ্বাস সহকারে দিনে এই দোয়া পাঠ করবে এবং সন্ধ্যার আগেই মারা যাবে, সে জান্নাতিদের অন্তর্ভুক্ত হবে। আর যে রাতে দৃঢ় বিশ্বাসে পাঠ করবে এবং সকালের আগে মারা যাবে, সেও জান্নাতি হবে (আল্লাহর ইচ্ছায়)।',
    virtueEn:
      'Reported in Sahih al-Bukhari: whoever recites it with firm conviction during the day and passes before evening, or at night before morning, enters Paradise by Allah’s mercy.',
    whenAndHowBn: 'সকালে ফজরের পর ও সন্ধ্যায় মাগরিবের পর অর্থ বুঝে ও দৃঢ় ইয়াকীনের সাথে ১ বার পাঠ করুন।',
    whenAndHowEn: 'Recite once every morning and evening with reflection and sincerity.',
    recommendedCount: 1,
  },
  {
    id: 'morning-evening-protection',
    category: 'morning-evening',
    titleBn: 'সকল অনিষ্ট থেকে নিরাপত্তার দোয়া',
    titleEn: 'Morning & Evening Protection Dua',
    arabic:
      'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    pronunciationBn:
      'বিসমিল্লাহিল্লাযী লা ইয়াদুররু মাআসমিহী শাইউন ফিল আরদি ওয়ালা ফিস-সামায়ি ওয়া হুওয়াস সামীউল আলীম।',
    meaningBn:
      'আল্লাহর নামে (শুরু করছি), যাঁর নামের সাথে আসমান ও জমিনের কোনো কিছুই ক্ষতি করতে পারে না। তিনি সর্বশ্রোতা, সর্বজ্ঞ।',
    meaningEn:
      'In the name of Allah with whose name nothing can cause harm on earth nor in the heavens, and He is the All-Hearing, the All-Knowing.',
    source: 'Sunan Abu Dawood · Jami\' at-Tirmidhi (Sahih)',
    virtueQuestionAnswerBn:
      'সহীহ হাদিসে বর্ণিত আছে, যে ব্যক্তি সকাল ও সন্ধ্যায় এই দোয়া তিনবার পাঠ করবে, কোনো কিছুই (আল্লাহর হুকুম ছাড়া) তার ক্ষতি করতে পারবে না। এটি তাকদীরের ওপর ভরসা করে নিরাপত্তার দোয়া।',
    virtueEn:
      'Authentic reports state that reciting this three times every morning and evening seeks Allah’s protection so nothing harms the believer by His permission.',
    whenAndHowBn: 'সকালে ৩ বার এবং সন্ধ্যায় ৩ বার পাঠ করুন।',
    whenAndHowEn: 'Recite 3 times in the morning and 3 times in the evening.',
    recommendedCount: 3,
  },
  {
    id: 'tasbih-fatimi',
    category: 'after-salah',
    titleBn: 'তাসবীহে ফাতেমী (নামাজের পর ও ঘুমের আগে)',
    titleEn: 'After-Salah & Bedtime Tasbih',
    arabic: 'سُبْحَانَ اللَّهِ (٣٣) • الْحَمْدُ لِلَّهِ (٣٣) • اللَّهُ أَكْبَرُ (٣٤)',
    pronunciationBn: 'সুবহানাল্লাহ (৩৩ বার), আলহামদুলিল্লাহ (৩৩ বার), আল্লাহু আকবার (৩৪ বার)।',
    meaningBn: 'আল্লাহ পবিত্র, সকল প্রশংসা আল্লাহর, আল্লাহ সর্বশ্রেষ্ঠ।',
    meaningEn: 'Glory be to Allah (33), All praise is due to Allah (33), Allah is the Greatest (34).',
    source: 'Sahih al-Bukhari & Sahih Muslim',
    virtueQuestionAnswerBn:
      'সহীহ মুসলিমে বর্ণিত আছে, যে ব্যক্তি প্রত্যেক নামাজের পর ৩৩ বার সুবহানাল্লাহ, ৩৩ বার আলহামদুলিল্লাহ, ৩৩ বার আল্লাহু আকবার এবং শেষে ১ বার লা ইলাহা ইল্লাল্লাহু ওয়াহদাহু... পড়ে ১০০ পূর্ণ করবে, তার গুনাহ সমুদ্রের ফেনার সমান হলেও ক্ষমা করে দেওয়া হবে (সগীরা গুনাহ)।',
    virtueEn:
      'Reported in Sahih Muslim that completing these praises after every obligatory Salah brings forgiveness of minor sins by Allah’s grace.',
    whenAndHowBn: 'প্রতিটি ফরজ নামাজের সালাম ফেরানোর পর এবং রাতে ঘুমানোর পূর্বে পড়ুন।',
    whenAndHowEn: 'Recite after every obligatory prayer and before sleep.',
    recommendedCount: 33,
  },
  {
    id: 'darood-ibrahim',
    category: 'darood',
    titleBn: 'দরূদে ইবরাহীম',
    titleEn: 'Darood Ibrahim',
    arabic:
      'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ',
    pronunciationBn:
      'আল্লাহুম্মা সাল্লি আলা মুহাম্মাদিঁউ ওয়া আলা আলি মুহাম্মাদ কামা সাল্লাইতা আলা ইবরাহীমা ওয়া আলা আলি ইবরাহীম ইন্নাকা হামীদুম মাজীদ...',
    meaningBn:
      'হে আল্লাহ! মুহাম্মাদ ﷺ ও তাঁর বংশধরের ওপর রহমত বর্ষণ করুন যেমন আপনি ইবরাহীম (আ.) ও তাঁর বংশধরের ওপর রহমত বর্ষণ করেছিলেন...',
    meaningEn:
      'O Allah, send prayers upon Muhammad and the family of Muhammad, just as You sent prayers upon Ibrahim and the family of Ibrahim...',
    source: 'Sahih al-Bukhari & Sahih Muslim',
    virtueQuestionAnswerBn:
      'রাসূলুল্লাহ ﷺ বলেছেন: "যে ব্যক্তি আমার ওপর একবার দরূদ পাঠ করে, আল্লাহ তার ওপর দশটি রহমত বর্ষণ করেন।" (সহীহ মুসলিম)। বিশেষ করে জুমার দিনে বেশি করে দরূদ পাঠ করা অত্যন্ত ফজিলতপূর্ণ।',
    virtueEn:
      'The Prophet ﷺ said: “Whoever sends blessings upon me once, Allah will send blessings upon him tenfold.” (Sahih Muslim).',
    whenAndHowBn: 'নামাজের শেষ বৈঠকে, দোয়ার শুরু ও শেষে এবং বিশেষ করে শুক্রবারে অধিক পরিমাণে পড়ুন।',
    whenAndHowEn: 'Recite in the final sitting of Salah, during Duas, and abundantly on Fridays.',
  },
  {
    id: 'sleep-dua',
    category: 'sleep-wake',
    titleBn: 'ঘুমানোর পূর্বের দোয়া',
    titleEn: 'Before Going to Sleep',
    arabic: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
    pronunciationBn: 'বিসমিকাল্লাহুম্মা আমূতু ওয়া আহইয়া।',
    meaningBn: 'হে আল্লাহ! আপনার নামেই আমি মৃত্যুবরণ করি (ঘুমাই) এবং আপনার নামেই জীবিত হই (জাগ্রত হই)।',
    meaningEn: 'In Your name, O Allah, I die (sleep) and I live (wake).',
    source: 'Sahih al-Bukhari (Book of Invocations)',
    virtueQuestionAnswerBn:
      'ঘুমকে কুরআনে ক্ষুদ্র মৃত্যুর সাথে তুলনা করা হয়েছে। এই দোয়ার মাধ্যমে বান্দা তার জীবন ও মৃত্যুকে সম্পূর্ণ আল্লাহর ওপর সোপর্দ করে সুন্নাহ অনুসরণ করে।',
    virtueEn:
      'Follows the prophetic Sunnah of entrusting one’s rest and awakening entirely to Allah.',
    whenAndHowBn: 'অজু করে ডান কাতে শুয়ে এই দোয়া পড়ুন এবং তিন কুল পড়ে শরীরে ফুঁ দিন।',
    whenAndHowEn: 'Recite while lying on the right side before sleeping.',
  },
  {
    id: 'wake-dua',
    category: 'sleep-wake',
    titleBn: 'ঘুম থেকে জেগে ওঠার দোয়া',
    titleEn: 'Upon Waking Up',
    arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ',
    pronunciationBn: 'আলহামদুলিল্লাহিল্লাযী আহইয়ানা বা’দা মা আমাতানা ওয়া ইলাইহিন নুশূর।',
    meaningBn: 'সমস্ত প্রশংসা আল্লাহর, যিনি আমাদের মৃত্যু (ঘুম) দেওয়ার পর আবার জীবিত করেছেন এবং তাঁর দিকেই প্রত্যাবর্তন।',
    meaningEn: 'All praise is for Allah who gave us life after having taken it from us, and unto Him is the resurrection.',
    source: 'Sahih al-Bukhari',
    virtueQuestionAnswerBn:
      'নতুন দিনের শুরুতে আল্লাহর শুকরিয়া আদায় এবং পুনরুত্থানের স্মরণে হৃদয়কে জাগ্রত রাখার প্রমাণিত সুন্নাহ।',
    virtueEn: 'Begins the day with gratitude to Allah and remembrance of the resurrection.',
    whenAndHowBn: 'চোখ খোলার পরপরই বসে মুখমণ্ডল মুছে পাঠ করুন।',
    whenAndHowEn: 'Recite immediately upon waking up.',
  },
  {
    id: 'eating-before',
    category: 'eating',
    titleBn: 'খাবার শুরু ও শেষের দোয়া',
    titleEn: 'Before & After Eating',
    arabic: 'بِسْمِ اللَّهِ • الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا وَجَعَلَنَا مُسْلِمِينَ',
    pronunciationBn: 'শুরুতে: বিসমিল্লাহ। ভুলে গেলে: বিসমিল্লাহি আওয়ালাহু ওয়া আখিরাহু।',
    meaningBn: 'আল্লাহর নামে শুরু করছি। খাবার শেষে আল্লাহর প্রশংসা ও কৃতজ্ঞতা।',
    meaningEn: 'Begin with Bismillah. After eating, praise Allah who fed and provided drink.',
    source: 'Sahih al-Bukhari · Sunan Abu Dawood · Jami\' at-Tirmidhi',
    virtueQuestionAnswerBn:
      'সহীহ হাদিস অনুসারে, আল্লাহর নাম নিয়ে খাবার শুরু করলে বরকত আসে এবং শয়তান সেই খাবারে অংশ নিতে পারে না। শেষে প্রশংসা করলে আল্লাহ বান্দার প্রতি সন্তুষ্ট হন।',
    virtueEn:
      'Mentioning Allah’s name prevents Satan from sharing in the meal, and praising Him afterward earns Allah’s pleasure.',
    whenAndHowBn: 'ডান হাতে খাওয়া শুরু করার আগে বিসমিল্লাহ বলুন।',
    whenAndHowEn: 'Say Bismillah before eating with the right hand.',
  },
  {
    id: 'travel-dua',
    category: 'travel',
    titleBn: 'সফরের দোয়া',
    titleEn: 'Dua for Traveling',
    arabic:
      'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَىٰ رَبِّنَا لَمُنقَلِبُونَ',
    pronunciationBn: 'সুবহানাল্লাযী সাখখারা লানা হাযা ওয়ামা কুন্না লাহু মুকরিনীন ওয়া ইন্না ইলা রাব্বিনা লামুনকালিবূন।',
    meaningBn: 'পবিত্র মহান তিনি, যিনি এ বাহনকে আমাদের অধীন করে দিয়েছেন; নতুবা আমরা একে বশ করতে সক্ষম হতাম না। আর আমরা অবশ্যই আমাদের রবের দিকে প্রত্যাবর্তনকারী।',
    meaningEn: 'Glory to Him who has subjected this to us, and we could never have done it by ourselves. Surely to our Lord we shall return.',
    source: 'Al-Quran, Surah az-Zukhruf (43:13–14) · Sahih Muslim',
    virtueQuestionAnswerBn:
      'যানবাহনে আরোহণের সময় আল্লাহর ক্ষমতা ও নিরাপত্তা প্রার্থনা করা রাসূলুল্লাহ ﷺ-এর নিয়মিত সুন্নাহ।',
    virtueEn: 'A Quranic praise taught by the Prophet ﷺ when mounting a vehicle or beginning a journey.',
    whenAndHowBn: 'যানবাহনে বসে তিনবার আল্লাহু আকবার বলে এ দোয়া পাঠ করুন।',
    whenAndHowEn: 'Say Allahu Akbar three times upon boarding and recite this verse.',
  },
  {
    id: 'ramadan-laylatul-qadr',
    category: 'ramadan',
    titleBn: 'লাইলাতুল কদরের দোয়া',
    titleEn: 'Dua for Laylat al-Qadr',
    arabic: 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي',
    pronunciationBn: 'আল্লাহুম্মা ইন্নাকা আফুউয়্যুন তুহিব্বুল আফওয়া ফা’ফু আন্নী।',
    meaningBn: 'হে আল্লাহ! নিশ্চয়ই আপনি ক্ষমাশীল, ক্ষমা করতে ভালোবাসেন; অতএব আমাকে ক্ষমা করে দিন।',
    meaningEn: 'O Allah, You are Pardoning and You love to pardon, so pardon me.',
    source: 'Jami\' at-Tirmidhi · Sunan Ibn Majah (Sahih)',
    virtueQuestionAnswerBn:
      'উম্মুল মুমিনীন হযরত আয়েশা (রা.) নবীজী ﷺ-কে জিজ্ঞেস করেছিলেন, লাইলাতুল কদর পেলে কী দোয়া পড়বেন? তখন তিনি ﷺ এই সংক্ষিপ্ত ও অমূল্য ক্ষমা প্রার্থনার দোয়াটি শিখিয়ে দেন।',
    virtueEn:
      'The exact supplication taught by the Prophet ﷺ to Aisha (RA) for seeking Allah’s pardon during Laylat al-Qadr.',
    whenAndHowBn: 'রমজানের শেষ দশ রাতের বিজোড় রাতগুলোতে বিশেষভাবে বেশি বেশি পড়ুন।',
    whenAndHowEn: 'Recite abundantly during the odd nights of the last ten nights of Ramadan.',
  },
  {
    id: 'friday-salawat',
    category: 'friday',
    titleBn: 'জুমার দিনের বিশেষ আমল ও দরূদ',
    titleEn: 'Friday Recommended Amal',
    arabic: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ',
    pronunciationBn: 'আল্লাহুম্মা সাল্লি ওয়া সাল্লিম আলা নাবিয়্যিনা মুহাম্মাদ।',
    meaningBn: 'হে আল্লাহ! আমাদের নবী মুহাম্মাদ ﷺ-এর ওপর রহমত ও শান্তি বর্ষণ করুন।',
    meaningEn: 'O Allah, send peace and blessings upon our Prophet Muhammad.',
    source: 'Sunan Abu Dawood · Sahih al-Bukhari (Friday Hour)',
    virtueQuestionAnswerBn:
      'জুমার দিনে একটি বিশেষ মুহূর্ত রয়েছে, যে সময়ে কোনো মুসলিম বান্দা আল্লাহর নিকট কল্যাণ চাইলে তিনি তা কবুল করেন (সহীহ বুখারী ও মুসলিম)। এছাড়া সূরা কাহফ পাঠ ও অধিক দরূদ পাঠ উত্তম সুন্নাহ।',
    virtueEn:
      'Fridays contain a blessed hour in which righteous supplications are answered, alongside Surah al-Kahf recitation and abundant Salawat.',
    whenAndHowBn: 'বৃহস্পতিবার সূর্যাস্তের পর থেকে শুক্রবার সূর্যাস্ত পর্যন্ত বেশি করে দরূদ পড়ুন ও সূরা কাহফ তিলাওয়াত করুন।',
    whenAndHowEn: 'From Thursday Maghrib until Friday Maghrib, recite Salawat and Surah al-Kahf.',
  },
  {
    id: 'rabbana-atina',
    category: 'masnun',
    titleBn: 'দুনিয়া ও আখিরাতের কল্যাণের দোয়া',
    titleEn: 'Rabbana Atina (Good in Both Worlds)',
    arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    pronunciationBn: 'রাব্বানা আতিনা ফিদ্দুনইয়া হাসানাহ ওয়া ফিল আখিরাতি হাসানাহ ওয়া কিনা আযাবান্নার।',
    meaningBn: 'হে আমাদের রব! আমাদেরকে দুনিয়াতে কল্যাণ দান করুন এবং আখিরাতেও কল্যাণ দান করুন, আর আমাদেরকে জাহান্নামের আজাব থেকে রক্ষা করুন।',
    meaningEn: 'Our Lord, grant us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.',
    source: 'Al-Quran, Surah al-Baqarah (2:201) · Sahih al-Bukhari',
    virtueQuestionAnswerBn:
      'হযরত আনাস (রা.) বলেন, নবীজী ﷺ সবচেয়ে বেশি এই দোয়াটি পাঠ করতেন। এতে দুনিয়া ও আখিরাতের সকল বৈধ কল্যাণ একত্রিত রয়েছে।',
    virtueEn:
      'Anas (RA) narrated that this was the most frequent supplication of the Prophet ﷺ.',
    whenAndHowBn: 'যে কোনো দোয়া, সিজদা (নফল) ও নামাজের শেষে পড়তে পারেন।',
    whenAndHowEn: 'Suitable at the end of every prayer and personal supplication.',
  },
];

export const DEFAULT_TASBIH_PRESETS: TasbihPreset[] = [
  {
    id: 'subhanallah',
    arabic: 'سُبْحَانَ اللَّهِ',
    transliterationBn: 'সুবহানাল্লাহ',
    transliterationEn: 'SubhanAllah',
    meaningBn: 'আল্লাহ পবিত্র ও সকল ত্রুটিমুক্ত',
    meaningEn: 'Glory be to Allah',
    defaultTarget: 33,
    source: 'Sahih al-Bukhari & Muslim',
  },
  {
    id: 'alhamdulillah',
    arabic: 'الْحَمْدُ لِلَّهِ',
    transliterationBn: 'আলহামদুলিল্লাহ',
    transliterationEn: 'Alhamdulillah',
    meaningBn: 'সমস্ত প্রশংসা আল্লাহর জন্য',
    meaningEn: 'All praise is due to Allah',
    defaultTarget: 33,
    source: 'Sahih Muslim',
  },
  {
    id: 'allahuakbar',
    arabic: 'اللَّهُ أَكْبَرُ',
    transliterationBn: 'আল্লাহু আকবার',
    transliterationEn: 'Allahu Akbar',
    meaningBn: 'আল্লাহ সর্বশ্রেষ্ঠ',
    meaningEn: 'Allah is the Greatest',
    defaultTarget: 34,
    source: 'Sahih al-Bukhari & Muslim',
  },
  {
    id: 'astaghfirullah',
    arabic: 'أَسْتَغْفِرُ اللَّهَ',
    transliterationBn: 'আস্তাগফিরুল্লাহ',
    transliterationEn: 'Astaghfirullah',
    meaningBn: 'আমি আল্লাহর নিকট ক্ষমা প্রার্থনা করছি',
    meaningEn: 'I seek forgiveness from Allah',
    defaultTarget: 100,
    source: 'Sahih Muslim (Prophetic Sunnah)',
  },
  {
    id: 'lailahaillallah',
    arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ',
    transliterationBn: 'লা ইলাহা ইল্লাল্লাহ',
    transliterationEn: 'La ilaha illallah',
    meaningBn: 'আল্লাহ ছাড়া কোনো সত্য উপাস্য নেই',
    meaningEn: 'There is no deity worthy of worship except Allah',
    defaultTarget: 100,
    source: 'Jami\' at-Tirmidhi (Best Dhikr)',
  },
  {
    id: 'darood',
    arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ',
    transliterationBn: 'আল্লাহুম্মা সাল্লি আলা মুহাম্মাদ',
    transliterationEn: 'Allahumma Salli Ala Muhammad',
    meaningBn: 'হে আল্লাহ, মুহাম্মাদ ﷺ-এর ওপর রহমত বর্ষণ করুন',
    meaningEn: 'O Allah, send blessings upon Muhammad ﷺ',
    defaultTarget: 100,
    source: 'Sahih Muslim',
  },
];

export const DAILY_AMAL_TASKS: DailyAmalTask[] = [
  { id: 'fajr-prayer', titleBn: 'ফজরের নামাজ সময়মতো আদায়', titleEn: 'Pray Fajr on time', timeWindowBn: 'ভোর', timeWindowEn: 'Dawn' },
  { id: 'morning-azkar', titleBn: 'সকালের মাসনুন যিকির ও দোয়া', titleEn: 'Morning Azkar & Duas', timeWindowBn: 'ফজরের পর', timeWindowEn: 'After Fajr' },
  { id: 'quran-tilawat', titleBn: 'কুরআন তিলাওয়াত ও অর্থ পড়া', titleEn: 'Read Quran with meaning', timeWindowBn: 'যেকোনো সময়', timeWindowEn: 'Anytime' },
  { id: 'five-salah', titleBn: 'পাঁচ ওয়াক্ত ফরজ নামাজ সম্পন্ন', titleEn: 'Complete 5 daily Salah', timeWindowBn: 'দিনব্যাপী', timeWindowEn: 'All day' },
  { id: 'evening-azkar', titleBn: 'সন্ধ্যার যিকির ও ইস্তিগফার', titleEn: 'Evening Azkar & Istighfar', timeWindowBn: 'আসর/মাগরিব', timeWindowEn: 'Evening' },
  { id: 'daily-tasbih', titleBn: 'তাসবীহে ফাতেমী / ১০০ তাসবিহ', titleEn: 'Complete 100 daily Tasbih', timeWindowBn: 'দিনব্যাপী', timeWindowEn: 'All day' },
  { id: 'sadaqah-kindness', titleBn: 'সদকা বা কোনো ভালো কাজ / উত্তম আচরণ', titleEn: 'Charity or an act of kindness', timeWindowBn: 'দিনব্যাপী', timeWindowEn: 'All day' },
  { id: 'sleep-sunnah', titleBn: 'ঘুমানোর পূর্বে সূরা মুলক ও মাসনুন দোয়া', titleEn: 'Surah al-Mulk & sleep Dua', timeWindowBn: 'রাতে', timeWindowEn: 'Night' },
];
