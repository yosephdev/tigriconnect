-- Migration 0007: Seed word_of_day and resources tables
-- Words: 35 common Tigrinya words with transliterations, meanings, and example sentences
-- Resources: 25 curated links across 8 categories

-- ============================================================
-- WORD OF DAY SEEDS (35 entries)
-- ============================================================
INSERT OR IGNORE INTO word_of_day (word, word_en, transliteration, meaning, example_sentence, example_sentence_en, category) VALUES
  ('ሰላም', 'Peace / Hello', 'selam', 'The most common Tigrinya greeting, meaning peace or hello', 'ሰላም፣ ከመይ ኣለኻ?', 'Hello, how are you?', 'greetings'),
  ('ምስጋና', 'Gratitude', 'misgana', 'Thanks or gratitude; used to express appreciation', 'ምስጋና ይኹነልካ።', 'Thank you (to you).', 'courtesy'),
  ('ቤተሰብ', 'Family', 'beteseb', 'Family; one of the most cherished values in Tigrinya culture', 'ቤተሰብ ዓቢ ሃብቲ እዩ።', 'Family is a great treasure.', 'society'),
  ('ፍቕሪ', 'Love', 'fiqri', 'Love; deep affection for a person or thing', 'ፍቕሪ ዓቢ ሓይሊ እዩ።', 'Love is a great force.', 'emotions'),
  ('ዕዮ', 'Work', 'ʕeyo', 'Work or labor; diligence is highly valued', 'ዕዮ ናይ ሰብ ክብሪ እዩ።', 'Work is the dignity of a person.', 'daily life'),
  ('ማይ', 'Water', 'may', 'Water; an essential resource', 'ማይ ህይወት እዩ።', 'Water is life.', 'nature'),
  ('ዳቦ', 'Bread', 'dabo', 'Bread; a staple food', 'ዳቦ ምስ ሽሮ ጽቡቕ እዩ።', 'Bread with shiro is delicious.', 'food'),
  ('ሓቂ', 'Truth', 'haqi', 'Truth or reality; telling the truth is a virtue', 'ሓቂ ኩሉ ጊዜ ትዕወት።', 'Truth always prevails.', 'values'),
  ('ሃገር', 'Country', 'hager', 'Country or homeland; deeply tied to identity', 'ሃገርና ኤርትራ ጽብቕቲ ሃገር እያ።', 'Our country Eritrea is a beautiful country.', 'society'),
  ('ብርሃን', 'Light', 'birhan', 'Light; also used as a name meaning brightness', 'ብርሃን ጸሊም የጥፍእ።', 'Light dispels darkness.', 'nature'),
  ('ሕልሚ', 'Dream', 'hilmi', 'Dream; both the sleeping kind and aspirations', 'ሕልሚ ዓቢ ነገር እዩ።', 'A dream is a great thing.', 'emotions'),
  ('ክፉእ', 'Bad / Evil', 'kifuʕ', 'Bad or evil; the opposite of good', 'ክፉእ ነገር ካብ ጽቡቕ ዘይፍለ እዩ።', 'Bad things are not separate from good.', 'values'),
  ('ጽቡቕ', 'Good', 'ts'buq', 'Good or beautiful; a versatile positive word', 'ዛዕባ ጽቡቕ ሓሳብ ተዘራረብ።', 'Talk about good ideas.', 'values'),
  ('ኣምላኽ', 'God', 'amlakh', 'God or the divine; central to Tigrinya cultural life', 'ኣምላኽ ዝሓለቐ ኣይወድቕን።', 'What God keeps does not fall.', 'spirituality'),
  ('ሰብ', 'Person / People', 'seb', 'Person or people; the basic word for human being', 'ሰብ ኩሉ ዝፈልጥ የለን።', 'No person knows everything.', 'society'),
  ('ዓይኒ', 'Eye', 'ʕayni', 'Eye; also used in expressions about perspective', 'ዓይኒ ልቢ ምስ ተሰማምዑ።', 'When the eye and heart agree.', 'body'),
  ('ከብዲ', 'Heart / Stomach', 'kebdi', 'Heart or abdomen; used in emotional expressions', 'ከብዲ ኣይዓሱን።', 'The heart does not lie.', 'body'),
  ('ኢድ', 'Hand', 'id', 'Hand; used in many proverbs about cooperation', 'ኢድ ምስ ኢድ ዝሓሸ ሓይሊ ኣለዎ።', 'Hand with hand has better strength.', 'body'),
  ('ዓቐን', 'Measure / Limit', 'ʕaqen', 'Measure or limit; moderation is valued', 'ዓቐን ናይ ዝኾነ ነገር ዓቐን እዩ።', 'Moderation in everything.', 'values'),
  ('ሃብቲ', 'Wealth / Treasure', 'habti', 'Wealth or treasure; can be material or immaterial', 'ጥዕና ዝዓበየ ሃብቲ እዩ።', 'Health is the greatest wealth.', 'daily life'),
  ('ዓወት', 'Victory / Success', 'ʕawet', 'Victory or success; a word of celebration', 'ዓወት ንሓፋሽ!', 'Victory to the masses!', 'values'),
  ('ምድሪ', 'Earth / Ground', 'midri', 'Earth or ground; the land and soil', 'ምድሪ ኣዲኣ ናይ ኩሉ ፍጥረት እያ።', 'The earth is the mother of all creation.', 'nature'),
  ('ኮኾብ', 'Star', 'kokob', 'Star; used in poetry and names', 'ኮኾብ ለይቲ ብርሃን እዩ።', 'The star is the light of the night.', 'nature'),
  ('ናፍቖት', 'Longing / Homesickness', 'nafiqot', 'Longing or homesickness; deeply felt in the diaspora', 'ናፍቖት ሃገር ይስምዓኒ።', 'I feel homesickness for my country.', 'emotions'),
  ('ሕብረት', 'Unity / Solidarity', 'hibret', 'Unity or solidarity; a core community value', 'ሕብረት ሓይሊ እዩ።', 'Unity is strength.', 'society'),
  ('ትምህርቲ', 'Education', 'timhrti', 'Education or learning; highly prized in the community', 'ትምህርቲ ፍሉይ ሃብቲ እዩ።', 'Education is a special treasure.', 'education'),
  ('ጥዕና', 'Health', 't'eʕna', 'Health or wellbeing; the foundation of a good life', 'ጥዕና ሃለዋ ዝጽልኣ ኣካል ነፊሱ ይጸልእ።', 'A healthy body speaks for itself.', 'health'),
  ('ሙዚቃ', 'Music', 'muzika', 'Music; a loanword now deeply embedded in culture', 'ሙዚቃ ትግርኛ ዓሚቕ ትሕዝቶ ኣለዎ።', 'Tigrinya music has deep content.', 'culture'),
  ('ዛንታ', 'Story / Tale', 'zanta', 'Story or tale; oral tradition is central to Tigrinya heritage', 'ዛንታ ኣቦታት ብዙሕ ሓቂ ኣለዎ።', 'Ancestral stories contain much truth.', 'culture'),
  ('ቋንቋ', 'Language', 'quanqua', 'Language; the vehicle of culture and identity', 'ቋንቋና ክንሕልዎ ኣለና።', 'We must preserve our language.', 'language'),
  ('ዕሸል', 'Child / Infant', 'ʕishel', 'A small child or infant; symbol of hope', 'ዕሸል ትካል ናይ ጽባሕ እዩ።', 'A child is the foundation of tomorrow.', 'family'),
  ('ሓዳር', 'Marriage / Household', 'hadar', 'Marriage or the household; family unit', 'ሓዳር ሰሚሩ ዕዮ ይቐልል።', 'A united household lightens work.', 'family'),
  ('ዓሊ', 'River', 'ʕali', 'River; a natural landmark and source of life', 'ዓሊ ካብ ጽምዋ ናብ ሓይሊ ይቕይር።', 'A river changes from stillness to power.', 'nature'),
  ('ሓደ', 'One / Unity', 'hade', 'One; also symbolising unity and togetherness', 'ሓደ ኮይኑ ዝሰርሕ ዓሚቕ ይሰርሕ።', 'One working together works deeply.', 'values'),
  ('ቅርሺ', 'Money / Coin', 'qirshi', 'Money or a coin; from the word "qirsh" (piaster)', 'ቅርሺ ዘይኮነ ሰብ ዓቢ እዩ።', 'A person is greater than money.', 'daily life');

-- ============================================================
-- RESOURCES SEEDS (25 curated links)
-- ============================================================
INSERT OR IGNORE INTO resources (title, description, url, category, country, is_verified, submitted_by) VALUES
  -- Language Tools
  ('Tigrinya Keyboard (Keyman)', 'Free software keyboard for typing Ge''ez script on Windows, Mac, iOS, and Android', 'https://keyman.com/keyboards/gff_tigrigna_eritrea', 'language_tools', NULL, 1, NULL),
  ('Tigrinya-English Dictionary (Eritrean Law Society)', 'Comprehensive online Tigrinya-English dictionary with search', 'https://tewelde.net/dictionary', 'language_tools', NULL, 1, NULL),
  ('Learn Tigrinya (YouTube Playlist)', 'A community-created YouTube playlist of beginner Tigrinya lessons', 'https://www.youtube.com/results?search_query=learn+tigrinya', 'language_tools', NULL, 0, NULL),
  ('Geez Unicode Chart', 'Official Unicode Ethiopic block chart for Ge''ez script reference', 'https://www.unicode.org/charts/PDF/U1200.pdf', 'language_tools', NULL, 1, NULL),

  -- Legal
  ('Eritrean Community Center (Washington DC)', 'Legal aid, immigration assistance, and social services for Eritreans in the DC area', 'https://www.eritreancommunity.org', 'legal', 'US', 1, NULL),
  ('UNHCR Eritrea Refugee Resources', 'Official UNHCR page with refugee status, asylum, and resettlement information', 'https://www.unhcr.org/countries/eritrea', 'legal', NULL, 1, NULL),
  ('Immigration Advocates Network', 'Free legal help finder for immigrants; searchable by state', 'https://www.immigrationadvocates.org/nonprofit/legaldirectory/', 'legal', 'US', 1, NULL),
  ('UK Refugee Council', 'Support and legal information for refugees and asylum seekers in the UK', 'https://refugeecouncil.org.uk', 'legal', 'UK', 1, NULL),

  -- Health
  ('National Alliance on Mental Illness (NAMI)', 'Mental health support, crisis lines, and community resources', 'https://nami.org', 'health', 'US', 1, NULL),
  ('Doctors Without Borders — Horn of Africa', 'MSF medical programs in Eritrea, Ethiopia, and the region', 'https://www.msf.org/eritrea', 'health', NULL, 1, NULL),
  ('MedlinePlus in Tigrinya', 'NIH health information — some materials available in Tigrinya', 'https://medlineplus.gov', 'health', NULL, 1, NULL),
  ('Eritrean Health Foundation', 'Nonprofit focused on health education for the Eritrean diaspora', 'https://www.eritreanhealthfoundation.org', 'health', NULL, 0, NULL),

  -- Education
  ('Ternafit.org', 'Tigrinya digital content and e-learning platform; sister project of TigriConnect', 'https://ternafit.org', 'education', NULL, 1, NULL),
  ('Eritrean Studies Association', 'Academic resources, journal articles, and research on Eritrea', 'https://eritreanstudies.net', 'education', NULL, 1, NULL),
  ('MIT OpenCourseWare', 'Free university-level courses in STEM and humanities — great for continuing learners', 'https://ocw.mit.edu', 'education', NULL, 1, NULL),
  ('Khan Academy (Free Education)', 'World-class K-12 education in math, science, and more — free for everyone', 'https://khanacademy.org', 'education', NULL, 1, NULL),

  -- Diaspora Organizations
  ('Eritrean Community in Canada', 'Community association serving Eritreans across Canadian cities', 'https://eritreanscanada.ca', 'diaspora_orgs', 'CA', 0, NULL),
  ('Eritrean Community Association — Australia', 'Support network for Eritreans in Australia', 'https://eritrean.org.au', 'diaspora_orgs', 'AU', 0, NULL),
  ('NCNA — National Council of Eritrean Americans', 'Advocacy and community organization for Eritrean Americans', 'https://eritrean-americans.org', 'diaspora_orgs', 'US', 1, NULL),
  ('Hidri Trust — UK Eritrean Community', 'Cultural and social organization supporting Eritreans in the UK', 'https://eritrean.co.uk', 'diaspora_orgs', 'UK', 0, NULL),

  -- Media
  ('Eritrea Profile (Government Newspaper)', 'Official English-language newspaper of Eritrea', 'https://shabait.com', 'media', NULL, 1, NULL),
  ('Asmarino.com', 'Independent Eritrean news and commentary platform', 'https://asmarino.com', 'media', NULL, 1, NULL),
  ('Awate.com', 'Independent analysis and news on Eritrea and the Horn of Africa', 'https://awate.com', 'media', NULL, 1, NULL),

  -- Culture
  ('Eritrean Cultural Festival (DC Metro)', 'Annual cultural festival celebrating Eritrean heritage in the DC area', 'https://eritreanfestivaldc.org', 'culture', 'US', 0, NULL),

  -- Business
  ('Eritrean Chamber of Commerce', 'Business development and trade resources for Eritrean entrepreneurs', 'https://eritreanchamber.com', 'business', NULL, 0, NULL);
