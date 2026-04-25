-- Migration 0008: Replace scraped PolyglotClub lesson content with
-- 12 properly structured Tigrinya lessons.
-- ──────────────────────────────────────────────────────────────────

-- 1. Remove all previously seeded (scraped) lessons
DELETE FROM lessons;

-- 2. Insert 12 real, structured lessons
-- Content is stored as JSON and rendered by renderGeezLesson() / renderAudioLesson() / renderQuiz()

-- ─── LESSON 1: Ge'ez Script — First Order ───────────────────────
INSERT INTO lessons (title, title_ti, description, description_ti, level, lesson_type, content, order_index, is_published) VALUES (
  'The Ge''ez Script — First Order (ቀዳማይ ወርዲ)',
  'ፊደላት ትግርኛ — ቀዳማይ ወርዲ',
  'Learn the 7 vowel orders of the Ge''ez alphabet, starting with the most fundamental — the first order (''ä'' sound). Each consonant family has 7 forms representing different vowels.',
  'ፊደላት ትግርኛ ምምሃር ካብ ቀዳማይ ወርዲ ንጀምር። ነፍሲ ወከፍ ፊደል ሸውዓተ ቅርጽታት ኣለዎ ናይ ዝተፈላለዩ ሃህታት።',
  'beginner',
  'geez_script',
  '{
    "intro": "The Tigrinya script (Ge''ez / Ethiopic) has 33 consonant families, each with 7 forms for different vowels. This lesson covers the first vowel order — the base form of each character.",
    "characters": [
      {"char": "ሀ", "sound": "hä", "example": "ሀ — hä (as in ''hat'')", "variations": ["ሁ","ሂ","ሃ","ሄ","ህ","ሆ"]},
      {"char": "ለ", "sound": "lä", "example": "ለ — lä (as in ''lamp'')", "variations": ["ሉ","ሊ","ላ","ሌ","ል","ሎ"]},
      {"char": "ሐ", "sound": "ḥä", "example": "ሐ — ḥä (deep h, as in Arabic ''ha'')", "variations": ["ሑ","ሒ","ሓ","ሔ","ሕ","ሖ"]},
      {"char": "መ", "sound": "mä", "example": "መ — mä (as in ''map'')", "variations": ["ሙ","ሚ","ማ","ሜ","ም","ሞ"]},
      {"char": "ሠ", "sound": "śä", "example": "ሠ — śä (as in ''sand'')", "variations": ["ሡ","ሢ","ሣ","ሤ","ሥ","ሦ"]},
      {"char": "ረ", "sound": "rä", "example": "ረ — rä (rolled r)", "variations": ["ሩ","ሪ","ራ","ሬ","ር","ሮ"]},
      {"char": "ሰ", "sound": "sä", "example": "ሰ — sä (as in ''sun'')", "variations": ["ሱ","ሲ","ሳ","ሴ","ስ","ሶ"]},
      {"char": "ቀ", "sound": "qä", "example": "ቀ — qä (deep k from throat)", "variations": ["ቁ","ቂ","ቃ","ቄ","ቅ","ቆ"]},
      {"char": "በ", "sound": "bä", "example": "በ — bä (as in ''book'')", "variations": ["ቡ","ቢ","ባ","ቤ","ብ","ቦ"]},
      {"char": "ተ", "sound": "tä", "example": "ተ — tä (as in ''top'')", "variations": ["ቱ","ቲ","ታ","ቴ","ት","ቶ"]},
      {"char": "ነ", "sound": "nä", "example": "ነ — nä (as in ''name'')", "variations": ["ኑ","ኒ","ና","ኔ","ን","ኖ"]},
      {"char": "አ", "sound": "ä", "example": "አ — ä (glottal stop + vowel)", "variations": ["ኡ","ኢ","ኣ","ኤ","እ","ኦ"]},
      {"char": "ከ", "sound": "kä", "example": "ከ — kä (as in ''key'')", "variations": ["ኩ","ኪ","ካ","ኬ","ክ","ኮ"]},
      {"char": "ወ", "sound": "wä", "example": "ወ — wä (as in ''water'')", "variations": ["ዉ","ዊ","ዋ","ዌ","ው","ዎ"]},
      {"char": "ዐ", "sound": "ʕä", "example": "ዐ — ʕä (voiced pharyngeal)", "variations": ["ዑ","ዒ","ዓ","ዔ","ዕ","ዖ"]},
      {"char": "ዘ", "sound": "zä", "example": "ዘ — zä (as in ''zero'')", "variations": ["ዙ","ዚ","ዛ","ዜ","ዝ","ዞ"]},
      {"char": "የ", "sound": "yä", "example": "የ — yä (as in ''yes'')", "variations": ["ዩ","ዪ","ያ","ዬ","ይ","ዮ"]},
      {"char": "ደ", "sound": "dä", "example": "ደ — dä (as in ''dog'')", "variations": ["ዱ","ዲ","ዳ","ዴ","ድ","ዶ"]},
      {"char": "ጀ", "sound": "jä", "example": "ጀ — jä (as in ''jump'')", "variations": ["ጁ","ጂ","ጃ","ጄ","ጅ","ጆ"]},
      {"char": "ገ", "sound": "gä", "example": "ገ — gä (as in ''go'')", "variations": ["ጉ","ጊ","ጋ","ጌ","ግ","ጎ"]},
      {"char": "ጠ", "sound": "ṭä", "example": "ጠ — ṭä (emphatic t)", "variations": ["ጡ","ጢ","ጣ","ጤ","ጥ","ጦ"]},
      {"char": "ጰ", "sound": "p̣ä", "example": "ጰ — p̣ä (emphatic p)", "variations": ["ጱ","ጲ","ጳ","ጴ","ጵ","ጶ"]},
      {"char": "ፈ", "sound": "fä", "example": "ፈ — fä (as in ''fish'')", "variations": ["ፉ","ፊ","ፋ","ፌ","ፍ","ፎ"]},
      {"char": "ፐ", "sound": "pä", "example": "ፐ — pä (as in ''pen'')", "variations": ["ፑ","ፒ","ፓ","ፔ","ፕ","ፖ"]}
    ],
    "tip": "Remember: reading left to right, each row is one consonant family. The columns always follow the same vowel pattern: ä · u · i · a · e · (neutral) · o"
  }',
  1, 1
);

-- ─── LESSON 2: Greetings & Basic Phrases ────────────────────────
INSERT INTO lessons (title, title_ti, description, description_ti, level, lesson_type, content, order_index, is_published) VALUES (
  'Greetings & Basic Phrases',
  'ሰላምታን ሓጸርቲ ሓረጋትን',
  'Master essential Tigrinya greetings for every situation — meeting someone for the first time, asking how they are, and saying goodbye.',
  'ኣብ ኩሉ ኩነታት ዘድሊ ሰላምታ ትግርኛ ምምሃር — ንሰብ ናይ ፈላሚ ጊዜ ምርካብ፣ ስለ ጥዕናኦም ምሕታት፣ ሰናይ ጉዕዞ ምምናይ።',
  'beginner',
  'audio_story',
  '{
    "intro": "Tigrinya greetings are central to daily life. They reflect deep respect and warmth. Learn these and you will immediately connect with any Tigrinya speaker.",
    "phrases": [
      {"tigrinya": "ሰላም", "english": "Hello / Peace", "pronunciation": "se-lam"},
      {"tigrinya": "ሰላም ኣለኻ? / ሰላም ኣለኺ?", "english": "Are you well? (m/f)", "pronunciation": "se-lam a-lek-ha / se-lam a-lek-hi"},
      {"tigrinya": "ሰላም ኣለኹ", "english": "I am well", "pronunciation": "se-lam a-le-khu"},
      {"tigrinya": "ከመይ ኣለኻ? / ከመይ ኣለኺ?", "english": "How are you? (m/f)", "pronunciation": "ke-mey a-lek-ha / ke-mey a-lek-hi"},
      {"tigrinya": "ጽቡቕ ኣለኹ፣ ምስጋና!", "english": "I am fine, thank you!", "pronunciation": "ts-buq a-le-khu, mis-ga-na"},
      {"tigrinya": "ስምካ መን ይበሃል? / ስምኪ መን ይበሃል?", "english": "What is your name? (m/f)", "pronunciation": "sim-ka men yi-be-hal / sim-ki men yi-be-hal"},
      {"tigrinya": "ስመይ ... ይበሃል", "english": "My name is ...", "pronunciation": "si-mey ... yi-be-hal"},
      {"tigrinya": "ካበይ ኢኻ? / ካበይ ኢኺ?", "english": "Where are you from? (m/f)", "pronunciation": "ka-bey i-kha / ka-bey i-khi"},
      {"tigrinya": "ካብ ... እየ", "english": "I am from ...", "pronunciation": "kab ... eye"},
      {"tigrinya": "ሕያው ኩን / ሕያዊት ኩኒ", "english": "Goodbye / Stay well (m/f)", "pronunciation": "hi-yaw kun / hi-ya-wit ku-ni"},
      {"tigrinya": "ሓሓ ንራኸብ", "english": "See you later", "pronunciation": "ha-ha ni-ra-kheb"},
      {"tigrinya": "ይቕሬታ", "english": "Sorry / Excuse me", "pronunciation": "yiq-re-ta"},
      {"tigrinya": "በጃኻ / በጃኺ", "english": "Please (m/f)", "pronunciation": "be-ja-kha / be-ja-khi"},
      {"tigrinya": "ኣይተረዳኣኒን", "english": "I do not understand", "pronunciation": "ay-te-re-da-a-nin"},
      {"tigrinya": "ብቋንቋ ትግርኛ ተዛረብ", "english": "Speak Tigrinya (please)", "pronunciation": "bi-quan-qua tig-rig-na te-za-reb"}
    ]
  }',
  2, 1
);

-- ─── LESSON 3: Numbers 1-20 ─────────────────────────────────────
INSERT INTO lessons (title, title_ti, description, description_ti, level, lesson_type, content, order_index, is_published) VALUES (
  'Numbers 1 to 20',
  'ቁጽርታት ካብ 1 ክሳብ 20',
  'Learn to count in Tigrinya from 1 to 20. Numbers are essential for shopping, telling time, and everyday conversation.',
  'ብትግርኛ ካብ 1 ክሳብ 20 ምቝጻር ምምሃር። ቁጽርታት ንዕድጊ፣ ጊዜ ምቝጻርን ዕለታዊ ዝርርብን ኣዚዩ ኣድላዪ እዩ።',
  'beginner',
  'audio_story',
  '{
    "intro": "Tigrinya numbers follow a logical pattern. Once you learn 1-10, the teens (11-20) follow a simple compound structure: ten + unit.",
    "numbers": [
      {"tigrinya": "ሓደ (፩)", "english": "1 — One", "pronunciation": "ha-de"},
      {"tigrinya": "ክልተ (፪)", "english": "2 — Two", "pronunciation": "kil-te"},
      {"tigrinya": "ሰለስተ (፫)", "english": "3 — Three", "pronunciation": "se-les-te"},
      {"tigrinya": "ኣርባዕተ (፬)", "english": "4 — Four", "pronunciation": "ar-ba-ʕ-te"},
      {"tigrinya": "ሓሙሽተ (፭)", "english": "5 — Five", "pronunciation": "ha-mush-te"},
      {"tigrinya": "ሽድሽተ (፮)", "english": "6 — Six", "pronunciation": "shid-ish-te"},
      {"tigrinya": "ሸውዓተ (፯)", "english": "7 — Seven", "pronunciation": "she-wʕa-te"},
      {"tigrinya": "ሸሞንተ (፰)", "english": "8 — Eight", "pronunciation": "she-mon-te"},
      {"tigrinya": "ትሽዓተ (፱)", "english": "9 — Nine", "pronunciation": "tish-ʕa-te"},
      {"tigrinya": "ዓሰርተ (፲)", "english": "10 — Ten", "pronunciation": "ʕa-ser-te"},
      {"tigrinya": "ዓሰርተ ሓደ (፲፩)", "english": "11 — Eleven", "pronunciation": "ʕa-ser-te ha-de"},
      {"tigrinya": "ዓሰርተ ክልተ (፲፪)", "english": "12 — Twelve", "pronunciation": "ʕa-ser-te kil-te"},
      {"tigrinya": "ዓሰርተ ሰለስተ (፲፫)", "english": "13 — Thirteen", "pronunciation": "ʕa-ser-te se-les-te"},
      {"tigrinya": "ዓሰርተ ኣርባዕተ (፲፬)", "english": "14 — Fourteen", "pronunciation": "ʕa-ser-te ar-ba-ʕ-te"},
      {"tigrinya": "ዓሰርተ ሓሙሽተ (፲፭)", "english": "15 — Fifteen", "pronunciation": "ʕa-ser-te ha-mush-te"},
      {"tigrinya": "ዓሰርተ ሽድሽተ (፲፮)", "english": "16 — Sixteen", "pronunciation": "ʕa-ser-te shid-ish-te"},
      {"tigrinya": "ዓሰርተ ሸውዓተ (፲፯)", "english": "17 — Seventeen", "pronunciation": "ʕa-ser-te she-wʕa-te"},
      {"tigrinya": "ዓሰርተ ሸሞንተ (፲፰)", "english": "18 — Eighteen", "pronunciation": "ʕa-ser-te she-mon-te"},
      {"tigrinya": "ዓሰርተ ትሽዓተ (፲፱)", "english": "19 — Nineteen", "pronunciation": "ʕa-ser-te tish-ʕa-te"},
      {"tigrinya": "ዕስራ (፳)", "english": "20 — Twenty", "pronunciation": "ʕis-ra"}
    ],
    "phrases": [
      {"tigrinya": "ክሳብ ሚእቲ ምቝጻር — ዕስራ፣ ሰላሳ፣ ኣርብዓ፣ ሓምሳ፣ ሱሱ፣ ሰብዓ፣ ሰማንያ፣ ትሸዓ፣ ሚእቲ", "english": "20, 30, 40, 50, 60, 70, 80, 90, 100", "pronunciation": "ʕis-ra · se-la-sa · ar-biʕa · ham-sa · si-su · se-biʕa · se-man-ya · tish-ʕa · mi-iti"}
    ]
  }',
  3, 1
);

-- ─── LESSON 4: Quiz — Greetings & Numbers ───────────────────────
INSERT INTO lessons (title, title_ti, description, description_ti, level, lesson_type, content, order_index, is_published) VALUES (
  'Quiz: Greetings & Numbers',
  'ፈተና — ሰላምታን ቁጽርታትን',
  'Test your knowledge of Tigrinya greetings and numbers from Lessons 1-3.',
  'ናይ ትምህርቲ 1-3 ፍልጠትካ ፈትን — ሰላምታን ቁጽርታትን።',
  'beginner',
  'quiz',
  '{
    "questions": [
      {
        "question": "What does ''ሰላም'' mean?",
        "options": ["Goodbye", "Hello / Peace", "Thank you", "Sorry"],
        "correct": 1,
        "explanation": "ሰላም (selam) is the most common Tigrinya greeting. It also means ''peace''."
      },
      {
        "question": "How do you say ''My name is John'' in Tigrinya?",
        "options": ["ስምካ ጆን ይበሃል", "ካብ ጆን እየ", "ስመይ ጆን ይበሃል", "ጆን ሰላም"],
        "correct": 2,
        "explanation": "ስመይ ... ይበሃል (si-mey ... yi-be-hal) means ''My name is...''"
      },
      {
        "question": "Which word means ''Five''?",
        "options": ["ሓደ", "ዓሰርተ", "ሓሙሽተ", "ሸምዓተ"],
        "correct": 2,
        "explanation": "ሓሙሽተ (ha-mush-te) means five. ሓደ = 1, ዓሰርተ = 10."
      },
      {
        "question": "How do you say ''How are you?'' to a woman?",
        "options": ["ከመይ ኣለኻ?", "ከመይ ኣለኺ?", "ሰላም ኣለኻ?", "ካበይ ኢኻ?"],
        "correct": 1,
        "explanation": "Tigrinya has gender-specific second-person forms. ኣለኺ (-khi) is feminine, ኣለኻ (-kha) is masculine."
      },
      {
        "question": "What does ዕስራ mean?",
        "options": ["Ten", "Twelve", "Twenty", "Two"],
        "correct": 2,
        "explanation": "ዕስራ (ʕis-ra) = 20. Ten = ዓሰርተ, Two = ክልተ, Twelve = ዓሰርተ ክልተ."
      },
      {
        "question": "How do you say ''Thank you'' in Tigrinya?",
        "options": ["ይቕሬታ", "ሰላም", "ምስጋና", "በጃኻ"],
        "correct": 2,
        "explanation": "ምስጋና (mis-ga-na) means thank you. ይቕሬታ = sorry, ሰላም = hello, በጃኻ = please."
      }
    ]
  }',
  4, 1
);

-- ─── LESSON 5: Family Members ────────────────────────────────────
INSERT INTO lessons (title, title_ti, description, description_ti, level, lesson_type, content, order_index, is_published) VALUES (
  'Family Members',
  'ኣባላት ቤተሰብ',
  'Family is at the heart of Tigrinya culture. Learn the vocabulary for family relationships — from parents and siblings to extended family members.',
  'ቤተሰብ ኣብ ባህሊ ትግርኛ ዓቢ ምስጢር ኣለዎ። ናይ ቤተሰብ ዝምድናታት ምምሃር — ካብ ወለዲን ሓሓሕ/ሓሓ ሓዉቦ/ኣሞ ክሳብ ዓቢ ቤተሰብ።',
  'beginner',
  'audio_story',
  '{
    "intro": "Family relationships are central to Tigrinya society. Note that Tigrinya distinguishes paternal and maternal relatives, reflecting deep family structures.",
    "phrases": [
      {"tigrinya": "ኣቦ", "english": "Father", "pronunciation": "a-bo"},
      {"tigrinya": "እዮ", "english": "Mother", "pronunciation": "i-yo"},
      {"tigrinya": "ወዲ / ትኻል", "english": "Son / Daughter", "pronunciation": "we-di / ti-khal"},
      {"tigrinya": "ሓዉ / ሓብቲ", "english": "Brother / Sister", "pronunciation": "ha-wu / ha-bi-ti"},
      {"tigrinya": "ኣቦ ሓዉ (ናይ ኣቦ)", "english": "Uncle (paternal)", "pronunciation": "a-bo ha-wu na-yi a-bo"},
      {"tigrinya": "ኣሞ (ናይ ኣቦ)", "english": "Aunt (paternal)", "pronunciation": "a-mo na-yi a-bo"},
      {"tigrinya": "ሓዉቦ (ናይ ኣደ)", "english": "Uncle (maternal)", "pronunciation": "ha-wu-bo na-yi a-de"},
      {"tigrinya": "ኣሞ (ናይ ኣደ)", "english": "Aunt (maternal)", "pronunciation": "a-mo na-yi a-de"},
      {"tigrinya": "ኣቦ ሓዉ ወዲ / ኣሞ ጓል", "english": "Cousin (m/f)", "pronunciation": "a-bo ha-wu we-di / a-mo gwal"},
      {"tigrinya": "ወላዲ", "english": "Parent", "pronunciation": "we-la-di"},
      {"tigrinya": "ኣቦ ሓዉ ኣቦ / ኣደ ሓዉ ኣደ", "english": "Grandfather / Grandmother", "pronunciation": "a-bo ha-wu a-bo / a-de ha-wu a-de"},
      {"tigrinya": "ሓዳር", "english": "Married / Household", "pronunciation": "ha-dar"},
      {"tigrinya": "ሰበ-ሰይቲ", "english": "Wife", "pronunciation": "se-be-sey-ti"},
      {"tigrinya": "ሰብኣይ", "english": "Husband", "pronunciation": "se-ba-yi"},
      {"tigrinya": "ቤተሰብ", "english": "Family", "pronunciation": "be-te-seb"}
    ]
  }',
  5, 1
);

-- ─── LESSON 6: Colors & Everyday Objects ─────────────────────────
INSERT INTO lessons (title, title_ti, description, description_ti, level, lesson_type, content, order_index, is_published) VALUES (
  'Colors & Everyday Objects',
  'ሕብርታትን ዕለታዊ ነገራትን',
  'Expand your vocabulary with colors and the everyday objects you see around you. A core building block for describing the world.',
  'ሕብርታትን ዕለታዊ ነገራት ዝርዝር ምምሃር ቃላትካ ምምዕባል እዩ። ንዓለምካ ምግላጽ ዘድሊ ቅርስታ ቃላት።',
  'beginner',
  'audio_story',
  '{
    "intro": "Adjectives in Tigrinya follow nouns and agree in gender. Colors are among the most useful adjectives to know.",
    "phrases": [
      {"tigrinya": "ቀይሕ", "english": "Red", "pronunciation": "qe-yih"},
      {"tigrinya": "ሰማያዊ", "english": "Blue", "pronunciation": "se-ma-ya-wi"},
      {"tigrinya": "ቢጫ", "english": "Yellow", "pronunciation": "bi-cha"},
      {"tigrinya": "ቅጫ", "english": "Green", "pronunciation": "qi-cha"},
      {"tigrinya": "ጸሊም", "english": "Black", "pronunciation": "tse-lim"},
      {"tigrinya": "ጻዕዳ", "english": "White", "pronunciation": "tsa-ʕ-da"},
      {"tigrinya": "ቡናዊ", "english": "Brown", "pronunciation": "bu-na-wi"},
      {"tigrinya": "ብርቱካናዊ", "english": "Orange", "pronunciation": "bir-tu-ka-na-wi"},
      {"tigrinya": "ሽጉርቱ", "english": "Purple / Violet", "pronunciation": "shi-gur-tu"},
      {"tigrinya": "————", "english": "— Everyday Objects —", "pronunciation": ""},
      {"tigrinya": "ቤት", "english": "House / Home", "pronunciation": "bet"},
      {"tigrinya": "ወንበር", "english": "Chair", "pronunciation": "wen-ber"},
      {"tigrinya": "ጣውላ", "english": "Table", "pronunciation": "ta-wu-la"},
      {"tigrinya": "መጽሓፍ", "english": "Book", "pronunciation": "mets-haf"},
      {"tigrinya": "ማይ", "english": "Water", "pronunciation": "may"},
      {"tigrinya": "እንጌራ", "english": "Injera (flatbread)", "pronunciation": "in-ge-ra"},
      {"tigrinya": "ሹክሹኻ / ቴሌፎን", "english": "Mobile phone", "pronunciation": "shuk-shu-kha / te-le-fon"},
      {"tigrinya": "ልብሲ", "english": "Clothes", "pronunciation": "lib-si"},
      {"tigrinya": "ሻሂ", "english": "Tea", "pronunciation": "sha-hi"},
      {"tigrinya": "ቡን", "english": "Coffee", "pronunciation": "bun"}
    ]
  }',
  6, 1
);

-- ─── LESSON 7: Days, Months & Time ───────────────────────────────
INSERT INTO lessons (title, title_ti, description, description_ti, level, lesson_type, content, order_index, is_published) VALUES (
  'Days, Months & Telling Time',
  'መዓልታት፣ ኣዋርሕን ጊዜ ምሕባርን',
  'Navigate the Tigrinya calendar — both the Gregorian week and the traditional Ethiopian months. Essential for making plans and appointments.',
  'ናይ ትግርኛ ካሌንዳር ምምሃር — ናይ ሰሙን መዓልታትን ናይ ኢትዮጵያ ኣዋርሕን። ቅጥዒ ምግባርን ቆጸራ ምሓዝን ኣዚዩ ኣድላዪ እዩ።',
  'beginner',
  'audio_story',
  '{
    "intro": "Tigrinya speakers use both the Gregorian calendar (for official purposes) and the Ethiopian/Eritrean calendar, which is about 7-8 years behind the Gregorian. The Ethiopian New Year falls around September 11.",
    "phrases": [
      {"tigrinya": "ሰኑይ", "english": "Monday", "pronunciation": "se-nuy"},
      {"tigrinya": "ሰሉስ", "english": "Tuesday", "pronunciation": "se-lus"},
      {"tigrinya": "ሮቡዕ", "english": "Wednesday", "pronunciation": "ro-buʕ"},
      {"tigrinya": "ሓሙስ", "english": "Thursday", "pronunciation": "ha-mus"},
      {"tigrinya": "ዓርቢ", "english": "Friday", "pronunciation": "ʕar-bi"},
      {"tigrinya": "ቀዳም", "english": "Saturday", "pronunciation": "qe-dam"},
      {"tigrinya": "ሰንበት", "english": "Sunday", "pronunciation": "sen-bet"},
      {"tigrinya": "————", "english": "— Ethiopian Calendar Months —", "pronunciation": ""},
      {"tigrinya": "መስከረም", "english": "Month 1 (Sep–Oct)", "pronunciation": "mes-ke-rem"},
      {"tigrinya": "ጥቅምቲ", "english": "Month 2 (Oct–Nov)", "pronunciation": "ti-qim-ti"},
      {"tigrinya": "ሕዳር", "english": "Month 3 (Nov–Dec)", "pronunciation": "hi-dar"},
      {"tigrinya": "ታሕሳስ", "english": "Month 4 (Dec–Jan)", "pronunciation": "tah-sas"},
      {"tigrinya": "ጥሪ", "english": "Month 5 (Jan–Feb)", "pronunciation": "ti-ri"},
      {"tigrinya": "የካቲት", "english": "Month 6 (Feb–Mar)", "pronunciation": "ye-ka-tit"},
      {"tigrinya": "መጋቢት", "english": "Month 7 (Mar–Apr)", "pronunciation": "me-ga-bit"},
      {"tigrinya": "ሚያዝያ", "english": "Month 8 (Apr–May)", "pronunciation": "mi-yaz-ya"},
      {"tigrinya": "ግንቦት", "english": "Month 9 (May–Jun)", "pronunciation": "gin-bot"},
      {"tigrinya": "ሰነ", "english": "Month 10 (Jun–Jul)", "pronunciation": "se-ne"},
      {"tigrinya": "ሓምለ", "english": "Month 11 (Jul–Aug)", "pronunciation": "ham-le"},
      {"tigrinya": "ነሓሰ", "english": "Month 12 (Aug–Sep)", "pronunciation": "ne-ha-se"},
      {"tigrinya": "ጳጉሜ", "english": "Month 13 — 5 or 6 days", "pronunciation": "pa-gu-me"},
      {"tigrinya": "————", "english": "— Telling Time —", "pronunciation": ""},
      {"tigrinya": "ሳዓት ክንደይ እዩ?", "english": "What time is it?", "pronunciation": "sa-ʕat kin-dey eye"},
      {"tigrinya": "ሳዓት ሓደ እዩ", "english": "It is 1 o''clock", "pronunciation": "sa-ʕat ha-de eye"},
      {"tigrinya": "ሎሚ / ትማሊ / ጽባሕ", "english": "Today / Yesterday / Tomorrow", "pronunciation": "lo-mi / ti-ma-li / ts-bah"}
    ]
  }',
  7, 1
);

-- ─── LESSON 8: Food & Eritrean/Ethiopian Cuisine ─────────────────
INSERT INTO lessons (title, title_ti, description, description_ti, level, lesson_type, content, order_index, is_published) VALUES (
  'Food & Traditional Cuisine',
  'መግቢ — ባህላዊ ምግቢ',
  'Food is culture. Learn the vocabulary for traditional Eritrean and Ethiopian dishes, ingredients, and how to talk about meals.',
  'መግቢ ባህሊ እዩ። ናይ ኤርትራን ኢትዮጵያን ባህላዊ ምግብታት፣ ሕምቢሻታት፣ ከምኡ ስለ ምግቢ ምዝርራብ ምምሃር።',
  'beginner',
  'audio_story',
  '{
    "intro": "Tigrinya cuisine is rich with injera, stews, and coffee ceremonies. Food vocabulary will help you at restaurants, markets, and in people''s homes.",
    "phrases": [
      {"tigrinya": "እንጌራ", "english": "Injera — sour flatbread, the staple food", "pronunciation": "in-ge-ra"},
      {"tigrinya": "ሽሮ", "english": "Shiro — spiced chickpea stew", "pronunciation": "shi-ro"},
      {"tigrinya": "ፍሉ", "english": "Ful — spiced fava beans (breakfast)", "pronunciation": "ful"},
      {"tigrinya": "ዝጊ / ዝጊ ዝዓወ", "english": "Zigni — spicy beef/lamb stew", "pronunciation": "zi-gi"},
      {"tigrinya": "ኣሊቻ", "english": "Alicha — mild vegetable stew", "pronunciation": "a-li-cha"},
      {"tigrinya": "ቡን", "english": "Coffee / Buna ceremony", "pronunciation": "bun"},
      {"tigrinya": "ሻሂ", "english": "Tea", "pronunciation": "sha-hi"},
      {"tigrinya": "ማይ", "english": "Water", "pronunciation": "may"},
      {"tigrinya": "ጸባ", "english": "Milk", "pronunciation": "tse-ba"},
      {"tigrinya": "ስጋ", "english": "Meat", "pronunciation": "si-ga"},
      {"tigrinya": "ዓሳ", "english": "Fish", "pronunciation": "ʕa-sa"},
      {"tigrinya": "ኣሕምልቲ", "english": "Vegetables", "pronunciation": "ah-mil-ti"},
      {"tigrinya": "ሓምሊ", "english": "Greens / Herbs", "pronunciation": "ha-mi-li"},
      {"tigrinya": "ቀይሕ ሽንጥሮ", "english": "Berbere — red chilli spice blend", "pronunciation": "qe-yih shin-ti-ro"},
      {"tigrinya": "ስልስ ሕምቢሻ", "english": "Himbasha — Eritrean celebration bread", "pronunciation": "him-bi-sha"},
      {"tigrinya": "ጥዑም እዩ!", "english": "It''s delicious!", "pronunciation": "ti-ʕum eye"},
      {"tigrinya": "ተደሓሙ", "english": "Eat well / Bon appétit", "pronunciation": "te-de-ha-mu"},
      {"tigrinya": "ጽጉዕ ዝበለ / ጸጊቡ", "english": "I am full / satisfied", "pronunciation": "tsi-guʕ zi-be-le"},
      {"tigrinya": "ዝያዳ ደሊ ኢኻ?", "english": "Do you want more?", "pronunciation": "zi-ya-da de-li i-kha"},
      {"tigrinya": "ሓሳብ ይቐርበልካ!", "english": "The bill, please!", "pronunciation": "ha-sab yi-qer-be-li-ka"}
    ]
  }',
  8, 1
);

-- ─── LESSON 9: Common Verbs & Actions ────────────────────────────
INSERT INTO lessons (title, title_ti, description, description_ti, level, lesson_type, content, order_index, is_published) VALUES (
  'Common Verbs & Actions',
  'ልሙዳት ግሲታት',
  'Verbs are the engine of any language. Master the most common Tigrinya verbs to start building real sentences.',
  'ግሲታት ናይ ዝኾነ ቋንቋ ሓይሊ እዩ። ዝበዝሑ ልሙዳት ትግርኛ ግሲታት ምምሃር ሓቀኛ ሓሳብ ምህናጽ ንጀምር።',
  'intermediate',
  'audio_story',
  '{
    "intro": "Tigrinya verbs conjugate for person, gender, and number. Here we start with infinitive/root forms and common present-tense patterns.",
    "phrases": [
      {"tigrinya": "ምምጻእ / ይምጻእ", "english": "To come / He/she comes", "pronunciation": "mim-tsa / yim-tsa"},
      {"tigrinya": "ምኻድ / ይኸይድ", "english": "To go / He goes", "pronunciation": "mi-khad / yi-kheyid"},
      {"tigrinya": "ምብላዕ / ይበልዕ", "english": "To eat / He eats", "pronunciation": "mib-laʕ / yi-belʕ"},
      {"tigrinya": "ምስታይ / ይስቲ", "english": "To drink / He drinks", "pronunciation": "mis-tay / yi-sti"},
      {"tigrinya": "ምዝርራብ / ይዛረብ", "english": "To speak / He speaks", "pronunciation": "miz-rab / yi-za-reb"},
      {"tigrinya": "ምምሃር / ይምሃር", "english": "To learn / He learns", "pronunciation": "mim-har / yim-har"},
      {"tigrinya": "ምስማዕ / ይሰምዕ", "english": "To hear/listen / He listens", "pronunciation": "mis-maʕ / yi-semʕ"},
      {"tigrinya": "ምርኣይ / ይርኢ", "english": "To see / He sees", "pronunciation": "mir-ay / yir-i"},
      {"tigrinya": "ምሓዝ / ይሕዝ", "english": "To hold/take / He takes", "pronunciation": "mi-haz / yi-hiz"},
      {"tigrinya": "ምሃብ / ይህብ", "english": "To give / He gives", "pronunciation": "mi-hab / yi-hib"},
      {"tigrinya": "ምስራሕ / ይሰርሕ", "english": "To work / He works", "pronunciation": "mis-rah / yi-serh"},
      {"tigrinya": "ምኑ / ይኑ", "english": "To sleep / He sleeps", "pronunciation": "mi-nu / yi-nu"},
      {"tigrinya": "ምምላስ / ይምለስ", "english": "To return / He returns", "pronunciation": "mim-las / yim-les"},
      {"tigrinya": "ምሕጋዝ / ይሕግዝ", "english": "To help / He helps", "pronunciation": "mih-gaz / yi-higz"},
      {"tigrinya": "ምፍቃር / ይፈቅር", "english": "To love / He loves", "pronunciation": "mif-qar / yi-feqr"},
      {"tigrinya": "ምኻድ ናብ ... ደሊ ኢኻ?", "english": "Do you want to go to...?", "pronunciation": "mi-khad na-bi ... de-li i-kha"}
    ]
  }',
  9, 1
);

-- ─── LESSON 10: Pronouns & Simple Sentences ──────────────────────
INSERT INTO lessons (title, title_ti, description, description_ti, level, lesson_type, content, order_index, is_published) VALUES (
  'Pronouns & Building Simple Sentences',
  'ተቛዶሳት ምስ ቀሊሉ ሓሳብ',
  'Learn Tigrinya personal pronouns and how to build your first complete sentences with subject-verb-object structure.',
  'ናይ ትግርኛ ህዝባዊ ተቛዶሳት ምምሃርን ቀዳምይ ምሉእ ሓሳብ ምህናጽ — subject-verb-object ቅርጺ።',
  'intermediate',
  'audio_story',
  '{
    "intro": "Tigrinya is a Subject-Verb-Object (SVO) language but verbs often come at the end in complex sentences. Pronouns change form based on gender and context.",
    "phrases": [
      {"tigrinya": "————", "english": "— Personal Pronouns —", "pronunciation": ""},
      {"tigrinya": "ኣነ", "english": "I (1st person singular)", "pronunciation": "a-ne"},
      {"tigrinya": "ንሕና", "english": "We (1st person plural)", "pronunciation": "nih-na"},
      {"tigrinya": "ንስኻ / ንስኺ", "english": "You (2nd person m/f)", "pronunciation": "nis-kha / nis-khi"},
      {"tigrinya": "ንስኻትኩም / ንስኻትክን", "english": "You all (m/f plural)", "pronunciation": "nis-kha-ti-kum / nis-kha-ti-kin"},
      {"tigrinya": "ንሱ / ንሳ", "english": "He / She", "pronunciation": "ni-su / ni-sa"},
      {"tigrinya": "ንሳቶም / ንሳተን", "english": "They (m/f)", "pronunciation": "ni-sa-tom / ni-sa-ten"},
      {"tigrinya": "————", "english": "— Simple Sentence Patterns —", "pronunciation": ""},
      {"tigrinya": "ኣነ ትምህርቲ ቤት ይኸይድ", "english": "I go to school", "pronunciation": "a-ne tim-hir-ti bet yi-kheyid"},
      {"tigrinya": "ንሱ ዳቦ ይበልዕ", "english": "He eats bread", "pronunciation": "ni-su da-bo yi-belʕ"},
      {"tigrinya": "ንሳ ሻሂ ትሰቲ", "english": "She drinks tea", "pronunciation": "ni-sa sha-hi ti-sti"},
      {"tigrinya": "ንሕና ትግርኛ ንምሃር", "english": "We learn Tigrinya", "pronunciation": "nih-na tig-rig-na nim-har"},
      {"tigrinya": "ንስኻ ካበይ ትመጽእ?", "english": "Where do you come from?", "pronunciation": "nis-kha ka-bey ti-mets"},
      {"tigrinya": "ኣነ ካብ ኤርትራ እየ", "english": "I am from Eritrea", "pronunciation": "a-ne kab er-ti-ra eye"},
      {"tigrinya": "ንሱ ሕሙም እዩ", "english": "He is sick", "pronunciation": "ni-su him-mum eye"},
      {"tigrinya": "ቤት ዓቢ እዩ", "english": "The house is big", "pronunciation": "bet ʕa-bi eye"},
      {"tigrinya": "ትምህርቲ ጽቡቕ እዩ", "english": "Education is good", "pronunciation": "tim-hir-ti ts-buq eye"}
    ]
  }',
  10, 1
);

-- ─── LESSON 11: Travel & Asking Directions ───────────────────────
INSERT INTO lessons (title, title_ti, description, description_ti, level, lesson_type, content, order_index, is_published) VALUES (
  'Travel & Asking Directions',
  'ጉዕዞን ኣቕጣጫ ምሕታትን',
  'Navigate Eritrean and Ethiopian cities with confidence. Learn travel vocabulary, transportation, and how to ask for directions in Tigrinya.',
  'ኣብ ከተማታት ኤርትራን ኢትዮጵያን ምምሕዳር ምምሃር። ናይ ጉዕዞ ቃላት፣ መጓዓዝያ፣ ኣቕጣጫ ምሕታት።',
  'intermediate',
  'audio_story',
  '{
    "intro": "Traveling in Tigrinya-speaking regions is far more enjoyable when you can ask for help and understand directions. Asmara and Mekelle are major cities where these phrases are invaluable.",
    "phrases": [
      {"tigrinya": "... ናበይ እዩ?", "english": "Where is ...?", "pronunciation": "... na-bey eye"},
      {"tigrinya": "ቀጥ ኢልካ ኺድ", "english": "Go straight ahead", "pronunciation": "qet il-ka khid"},
      {"tigrinya": "የማን ተቐብለ", "english": "Turn right", "pronunciation": "ye-man te-qeb-le"},
      {"tigrinya": "ጸጋም ተቐብለ", "english": "Turn left", "pronunciation": "tse-gam te-qeb-le"},
      {"tigrinya": "ቀሪቡ / ርሑቕ እዩ", "english": "It is near / far", "pronunciation": "qe-ri-bu / ri-huq eye"},
      {"tigrinya": "ሆስፒታል ናበይ እዩ?", "english": "Where is the hospital?", "pronunciation": "hos-pi-tal na-bey eye"},
      {"tigrinya": "ፖሊስ ምርፍ ናበይ እዩ?", "english": "Where is the police station?", "pronunciation": "po-lis mir-fi na-bey eye"},
      {"tigrinya": "ባቡር ምዓት ይምጻእ?", "english": "When does the bus/train come?", "pronunciation": "ba-bur mu-ʕat yim-tsa"},
      {"tigrinya": "ታክሲ ደሊ ኢኻ?", "english": "Do you need a taxi?", "pronunciation": "tak-si de-li i-kha"},
      {"tigrinya": "ሽዱሽ ሰዓት ዘሎ ዲና?", "english": "Is it 6 o''clock already?", "pronunciation": "shi-dush se-ʕat ze-lo di-na"},
      {"tigrinya": "ፓስፖርት / ቪዛ", "english": "Passport / Visa", "pronunciation": "pas-port / vi-za"},
      {"tigrinya": "ዕዳጋ ናበይ እዩ?", "english": "Where is the market?", "pronunciation": "ʕi-da-ga na-bey eye"},
      {"tigrinya": "ዋጋ ክንደይ እዩ?", "english": "How much does it cost?", "pronunciation": "wa-ga kin-dey eye"},
      {"tigrinya": "ሓደ ቲኬት ናብ ኣስመራ", "english": "One ticket to Asmara", "pronunciation": "ha-de ti-ket na-bi as-me-ra"},
      {"tigrinya": "ሆቴል / ኣቕርቦ", "english": "Hotel / Guesthouse", "pronunciation": "ho-tel / aq-ri-bo"}
    ]
  }',
  11, 1
);

-- ─── LESSON 12: Intermediate Conversation & Culture ──────────────
INSERT INTO lessons (title, title_ti, description, description_ti, level, lesson_type, content, order_index, is_published) VALUES (
  'Intermediate Conversation & Cultural Expressions',
  'ማእከላይ ደረጃ ዝርርብን ባህላዊ ሓረጋትን',
  'Move beyond basics with expressions used in natural conversation, proverbs, and cultural contexts. This is where the language comes alive.',
  'ካብ መሰረት ሓሊፍካ — ኣብ ሓቀኛ ዝርርብ ዝውዕሉ ሓሳባት፣ ምስሊ-ቃላት፣ ባህላዊ ኩነታት ምምሃር። ኣብዚ ቋንቋ ሂወት ይረክብ።',
  'intermediate',
  'audio_story',
  '{
    "intro": "These expressions will help you sound more natural in conversation. Tigrinya is rich with proverbs (ምሳሌ) that reveal deep cultural wisdom.",
    "phrases": [
      {"tigrinya": "————", "english": "— Conversation Connectors —", "pronunciation": ""},
      {"tigrinya": "ብርግጽ / ፍጹም", "english": "Certainly / Absolutely", "pronunciation": "bir-gits / fit-sum"},
      {"tigrinya": "ኮይኑ ግን...", "english": "However... / But...", "pronunciation": "ko-yi-nu gin"},
      {"tigrinya": "ከምኡ ድዩ?", "english": "Is that so? / Really?", "pronunciation": "ke-mi-su di-yu"},
      {"tigrinya": "ሓቂ እዩ", "english": "That is true", "pronunciation": "ha-qi eye"},
      {"tigrinya": "ኣይፋልን!", "english": "No! (emphatic)", "pronunciation": "ay-fa-lin"},
      {"tigrinya": "ወይ ጉድ!", "english": "Oh my! / Good heavens!", "pronunciation": "wey-gud"},
      {"tigrinya": "ዓወት ንሓፋሽ!", "english": "Victory to the masses! (traditional phrase)", "pronunciation": "ʕa-wet ni-ha-fash"},
      {"tigrinya": "————", "english": "— Cultural Expressions & Proverbs —", "pronunciation": ""},
      {"tigrinya": "ሕብረት ሓይሊ እዩ", "english": "Unity is strength (proverb)", "pronunciation": "hib-ret hay-li eye"},
      {"tigrinya": "ቀስ ኢልካ ቀስ ቀስ", "english": "Slowly, slowly — take it easy (idiom)", "pronunciation": "qes il-ka qes qes"},
      {"tigrinya": "ዘርኢ ዘርኢ ኣብ ዕዳጋ", "english": "Seed by seed fills the market (perseverance proverb)", "pronunciation": "ze-ri ze-ri ab ʕi-da-ga"},
      {"tigrinya": "ናፍቖት", "english": "Deep longing / Homesickness — a feeling every diaspora member knows", "pronunciation": "na-fi-qot"},
      {"tigrinya": "ኣነ ትግርኛ ይምሃር ኣለኹ", "english": "I am learning Tigrinya (present continuous)", "pronunciation": "a-ne tig-rig-na yim-har a-le-khu"},
      {"tigrinya": "ቋንቋና ክንሕልዎ ኣለና", "english": "We must preserve our language", "pronunciation": "quan-qua-na kin-hil-wo a-le-na"},
      {"tigrinya": "————", "english": "— Health & Wellbeing —", "pronunciation": ""},
      {"tigrinya": "ሕሙም ኢኻ ዶ?", "english": "Are you sick?", "pronunciation": "him-mum i-kha do"},
      {"tigrinya": "ሓኪም ወስደ", "english": "Take me to a doctor", "pronunciation": "ha-kim wes-de"},
      {"tigrinya": "ምሕዳስ / ዕረፍቲ", "english": "Recovery / Rest", "pronunciation": "mih-das / ʕi-ref-ti"},
      {"tigrinya": "ጥዕና ሃሉካ", "english": "Good health to you (blessing)", "pronunciation": "ti-ʕna ha-lu-ka"}
    ]
  }',
  12, 1
);
