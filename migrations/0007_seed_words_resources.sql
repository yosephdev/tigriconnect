-- Migration 0007: Seed word_of_day and resources tables
-- 35 Tigrinya words · 25 curated resources across 8 categories

-- ============================================================
-- WORD OF DAY SEEDS (35 entries)
-- Columns: tigrinya_word, transliteration, english_meaning,
--          example_sentence (Ge'ez), example_sentence_ti (romanised/EN)
-- ============================================================
INSERT OR IGNORE INTO word_of_day (tigrinya_word, transliteration, english_meaning, example_sentence, example_sentence_ti) VALUES
  ('ሰላም',   'selam',     'Peace / Hello',       'ሰላም፣ ከመይ ኣለኻ?',              'Hello, how are you?'),
  ('ምስጋና',  'misgana',   'Gratitude / Thanks',  'ምስጋና ይኹነልካ።',               'Thank you (to you).'),
  ('ቤተሰብ',  'beteseb',   'Family',              'ቤተሰብ ዓቢ ሃብቲ እዩ።',           'Family is a great treasure.'),
  ('ፍቕሪ',   'fiqri',     'Love',                'ፍቕሪ ዓቢ ሓይሊ እዩ።',            'Love is a great force.'),
  ('ዕዮ',    'eyo',       'Work / Labor',        'ዕዮ ናይ ሰብ ክብሪ እዩ።',          'Work is the dignity of a person.'),
  ('ማይ',    'may',       'Water',               'ማይ ህይወት እዩ።',               'Water is life.'),
  ('ዳቦ',    'dabo',      'Bread',               'ዳቦ ምስ ሽሮ ጽቡቕ እዩ።',          'Bread with shiro is delicious.'),
  ('ሓቂ',    'haqi',      'Truth',               'ሓቂ ኩሉ ጊዜ ትዕወት።',           'Truth always prevails.'),
  ('ሃገር',   'hager',     'Country / Homeland',  'ሃገርና ኤርትራ ጽብቕቲ ሃገር እያ።',   'Our country Eritrea is beautiful.'),
  ('ብርሃን',  'birhan',    'Light',               'ብርሃን ጸሊም የጥፍእ።',            'Light dispels darkness.'),
  ('ሕልሚ',   'hilmi',     'Dream / Aspiration',  'ሕልሚ ዓቢ ነገር እዩ።',            'A dream is a great thing.'),
  ('ጽቡቕ',   'tsbuq',     'Good / Beautiful',    'ዛዕባ ጽቡቕ ሓሳብ ተዘራረብ።',        'Talk about good ideas.'),
  ('ኣምላኽ',  'amlakh',    'God',                 'ኣምላኽ ዝሓለቐ ኣይወድቕን።',         'What God keeps does not fall.'),
  ('ሰብ',    'seb',       'Person / People',     'ሰብ ኩሉ ዝፈልጥ የለን።',           'No person knows everything.'),
  ('ዓይኒ',   'ayni',      'Eye',                 'ዓይኒ ልቢ ምስ ተሰማምዑ።',          'When the eye and heart agree.'),
  ('ኢድ',    'id',        'Hand',                'ኢድ ምስ ኢድ ዝሓሸ ሓይሊ ኣለዎ።',    'Hand with hand has better strength.'),
  ('ሃብቲ',   'habti',     'Wealth / Treasure',   'ጥዕና ዝዓበየ ሃብቲ እዩ።',          'Health is the greatest wealth.'),
  ('ዓወት',   'awet',      'Victory / Success',   'ዓወት ንሓፋሽ!',                 'Victory to the masses!'),
  ('ምድሪ',   'midri',     'Earth / Ground',      'ምድሪ ኣዲኣ ናይ ኩሉ ፍጥረት እያ።',   'The earth is the mother of all creation.'),
  ('ኮኾብ',   'kokob',     'Star',                'ኮኾብ ለይቲ ብርሃን እዩ።',          'The star is the light of the night.'),
  ('ናፍቖት',  'nafiqot',   'Longing / Homesick',  'ናፍቖት ሃገር ይስምዓኒ።',           'I feel homesickness for my country.'),
  ('ሕብረት',  'hibret',    'Unity / Solidarity',  'ሕብረት ሓይሊ እዩ።',              'Unity is strength.'),
  ('ትምህርቲ', 'timhrti',   'Education',           'ትምህርቲ ፍሉይ ሃብቲ እዩ።',         'Education is a special treasure.'),
  ('ጥዕና',   'teqna',     'Health',              'ጥዕና ዝዓበየ ሃብቲ እዩ።',          'Health is the greatest treasure.'),
  ('ሙዚቃ',   'muzika',    'Music',               'ሙዚቃ ትግርኛ ዓሚቕ ትሕዝቶ ኣለዎ።',   'Tigrinya music has deep content.'),
  ('ዛንታ',   'zanta',     'Story / Tale',        'ዛንታ ኣቦታት ብዙሕ ሓቂ ኣለዎ።',     'Ancestral stories contain much truth.'),
  ('ቋንቋ',   'quanqua',   'Language',            'ቋንቋና ክንሕልዎ ኣለና።',           'We must preserve our language.'),
  ('ዕሸል',   'ishel',     'Child / Infant',      'ዕሸል ትካል ናይ ጽባሕ እዩ።',        'A child is the foundation of tomorrow.'),
  ('ሓዳር',   'hadar',     'Marriage / Household','ሓዳር ሰሚሩ ዕዮ ይቐልል።',          'A united household lightens work.'),
  ('ሓደ',    'hade',      'One / Unity',         'ሓደ ኮይኑ ዝሰርሕ ዓሚቕ ይሰርሕ።',    'Working as one achieves more.'),
  ('ቅርሺ',   'qirshi',    'Money / Coin',        'ቅርሺ ዘይኮነ ሰብ ዓቢ እዩ።',        'A person is greater than money.'),
  ('ሰላምታ',  'selamta',   'Greeting / Salute',   'ሰላምታ ምቕባል ጽቡቕ ባህሊ እዩ።',    'Receiving a greeting is good culture.'),
  ('ክብሪ',   'kibri',     'Dignity / Honor',     'ክብሪ ሰብ ኣዚዩ ኣገዳሲ እዩ።',      'Human dignity is very important.'),
  ('ሰላም ዓለም','selam alem','World Peace',        'ሰላም ዓለም ሕልምና እዩ።',          'World peace is our dream.'),
  ('ህዝቢ',   'hizbi',     'People / Nation',     'ህዝቢ ትግርኛ ሃብታም ባህሊ ኣለዎ።',  'The Tigrinya people have a rich culture.');

-- ============================================================
-- RESOURCES SEEDS (25 curated links across 8 categories)
-- Columns: title, description, url, category, country_tags,
--          is_verified, submitted_by
-- ============================================================
INSERT OR IGNORE INTO resources (title, description, url, category, country_tags, is_verified, submitted_by) VALUES
  -- Language Tools
  ('Tigrinya Keyboard (Keyman)',
   'Free keyboard for typing Ge''ez script on Windows, Mac, iOS, and Android.',
   'https://keyman.com/keyboards/gff_tigrigna_eritrea',
   'language_tools', NULL, 1, NULL),

  ('Ge''ez Unicode Chart (PDF)',
   'Official Unicode Ethiopic block reference for all Ge''ez characters.',
   'https://www.unicode.org/charts/PDF/U1200.pdf',
   'language_tools', NULL, 1, NULL),

  ('Eritrean Law Society Dictionary',
   'Comprehensive online Tigrinya-English dictionary with full-text search.',
   'https://tewelde.net/dictionary',
   'language_tools', NULL, 1, NULL),

  ('Tigrinya Phrases (Omniglot)',
   'Useful Tigrinya phrases with audio and romanisation on Omniglot.',
   'https://www.omniglot.com/language/phrases/tigrinya.htm',
   'language_tools', NULL, 1, NULL),

  -- Legal
  ('Eritrean Community Center DC',
   'Legal aid, immigration assistance, and social services for Eritreans in Washington DC.',
   'https://www.eritreancommunity.org',
   'legal', 'US', 1, NULL),

  ('UNHCR — Eritrea',
   'Official UNHCR page on refugee status, asylum, and resettlement for Eritreans.',
   'https://www.unhcr.org/countries/eritrea',
   'legal', NULL, 1, NULL),

  ('Immigration Advocates Network',
   'Free legal-help finder for immigrants in the US, searchable by state.',
   'https://www.immigrationadvocates.org/nonprofit/legaldirectory/',
   'legal', 'US', 1, NULL),

  ('UK Refugee Council',
   'Support and legal information for refugees and asylum seekers in the UK.',
   'https://refugeecouncil.org.uk',
   'legal', 'UK', 1, NULL),

  -- Health
  ('NAMI — Mental Health Support',
   'National Alliance on Mental Illness: crisis lines, community resources, and education.',
   'https://nami.org',
   'health', 'US', 1, NULL),

  ('Médecins Sans Frontières — Horn of Africa',
   'MSF medical programs in Eritrea, Ethiopia, and the wider region.',
   'https://www.msf.org/eritrea',
   'health', NULL, 1, NULL),

  ('MedlinePlus Health Info',
   'NIH trusted health information in plain language; some materials in multiple languages.',
   'https://medlineplus.gov',
   'health', NULL, 1, NULL),

  -- Education
  ('Ternafit.org',
   'Tigrinya digital content and e-learning platform — sister project of TigriConnect.',
   'https://ternafit.org',
   'education', NULL, 1, NULL),

  ('Eritrean Studies Association',
   'Academic resources, journal articles, and research on Eritrea and the Horn.',
   'https://eritreanstudies.net',
   'education', NULL, 1, NULL),

  ('MIT OpenCourseWare',
   'Free university-level courses in STEM and humanities from MIT.',
   'https://ocw.mit.edu',
   'education', NULL, 1, NULL),

  ('Khan Academy',
   'World-class free K-12 education in math, science, computing, and more.',
   'https://khanacademy.org',
   'education', NULL, 1, NULL),

  -- Diaspora Organizations
  ('NCNA — National Council of Eritrean Americans',
   'Advocacy and community organisation serving Eritrean Americans nationwide.',
   'https://eritrean-americans.org',
   'diaspora_orgs', 'US', 1, NULL),

  ('Eritrean Community Association Australia',
   'Support network for Eritreans across Australian cities.',
   'https://eritrean.org.au',
   'diaspora_orgs', 'AU', 0, NULL),

  ('Hidri Trust — UK Eritrean Community',
   'Cultural and social organisation supporting Eritreans in the United Kingdom.',
   'https://eritrean.co.uk',
   'diaspora_orgs', 'UK', 0, NULL),

  ('Eritreans in Canada Network',
   'Community association serving Eritreans across Canadian cities.',
   'https://eritreanscanada.ca',
   'diaspora_orgs', 'CA', 0, NULL),

  -- Media
  ('Asmarino.com',
   'Independent Eritrean news, commentary, and diaspora platform.',
   'https://asmarino.com',
   'media', NULL, 1, NULL),

  ('Awate.com',
   'Independent analysis and news on Eritrea and the Horn of Africa.',
   'https://awate.com',
   'media', NULL, 1, NULL),

  ('Shabait — Eritrea Profile',
   'Official English-language newspaper of Eritrea.',
   'https://shabait.com',
   'media', NULL, 1, NULL),

  -- Culture
  ('Eritrean Cultural Festival DC',
   'Annual festival celebrating Eritrean heritage in the Washington DC metro area.',
   'https://eritreanfestivaldc.org',
   'culture', 'US', 0, NULL),

  ('Eritrean Studies Review (Journal)',
   'Academic journal focused on Eritrean history, culture, and society.',
   'https://eritreanstudies.net/review',
   'culture', NULL, 0, NULL),

  -- Business
  ('Eritrean Chamber of Commerce',
   'Business development and trade resources for Eritrean entrepreneurs globally.',
   'https://eritreanchamber.com',
   'business', NULL, 0, NULL);
