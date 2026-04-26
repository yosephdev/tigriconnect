-- Migration 0011: Replace fake AI-generated stories with accurate Tigray cultural/historical content
-- Removes all AI-generated placeholder stories (IDs 1-15) and fake author accounts (IDs 3-17)
-- Replaces with 10 well-researched articles about Tigray history and culture

-- Remove fake stories
DELETE FROM stories WHERE id BETWEEN 1 AND 15;

-- Remove fake user accounts (all @example.com placeholder accounts)
DELETE FROM users WHERE id BETWEEN 3 AND 17;

-- Add TigriConnect Editorial account for curated cultural content
INSERT INTO users (id, email, password_hash, full_name, bio, is_admin, is_diaspora)
VALUES (
  3,
  'editorial@tigriconnect.com',
  '$2b$10$placeholder_not_loginable_xxxxxxxxxxxxxxxxxxxxxxxxxx',
  'TigriConnect Editorial',
  'Curated historical and cultural content about Tigray, its people, language, and heritage.',
  0,
  0
);

-- 1. Saint Yared
INSERT INTO stories (id, title, title_ti, content, story_type, author_id, image_url, published_at)
VALUES (
  1,
  'Saint Yared: Father of Ethiopian Church Music',
  'ቅዱስ ያሬድ፡ ኣቦ ናይ ኢትዮጵያዊ ቤተ-ክርስቲያን ሙዚቃ',
  'Born around 505 AD in Aksum — the ancient heart of Tigray — Saint Yared (ቅዱስ ያሬድ) is one of the most revered figures in the history of the Ethiopian Orthodox Tewahedo Church and a towering cultural icon of the Tigrinya people.

Yared lost his father at a young age and struggled greatly with his studies under his uncle, the priest Gedewon. According to tradition, he was ready to give up when he observed a caterpillar climbing a tree. It fell seven times but climbed again each time without stopping. This moment of perseverance changed his life.

Inspired by divine grace, Yared developed an entirely new system of musical notation — called Zema (ዜማ) — still used in Ethiopian Orthodox liturgy today, nearly 1,500 years later. He composed three musical modes: Ge''ez (ግዕዝ), the solemn mode used during ordinary days; Ezel (ዕዘል), a reflective mode for fasting seasons; and Araray (ኣራራይ), the joyful mode for festivals. He also invented the tsenasel (ጸናጸል), the sistrum used in church ceremonies.

Legend holds that Emperor Gebre Meskel was so moved by Yared''s singing that he accidentally drove his spear through Yared''s foot — yet Yared, deep in divine ecstasy, did not notice the pain or the blood. The Emperor, overcome with grief, offered Yared any gift he desired. Yared asked only to be allowed to live in solitude and prayer in the mountains of Semien.

Yared''s compositions were transcribed using the ancient Ge''ez script and a system of musical notation he created himself — a remarkable intellectual achievement in the 6th century. His legacy lives on in every church choir in Tigray and Ethiopia, in every Timkat procession and Meskel celebration, wherever Tigrinya and Amharic Christians gather to praise God in the ancient way.',
  'article',
  3,
  '/static/images/saint-yared.png',
  '2025-01-10 09:00:00'
);

-- 2. Ras Alula
INSERT INTO stories (id, title, title_ti, content, story_type, author_id, image_url, published_at)
VALUES (
  2,
  'Ras Alula Aba Nega: The Lion of Tigray',
  'ራስ ኣሉላ ኣባ ነጋ፡ ኣንበሳ ትግራይ',
  'Among all the military heroes of Tigray, none stands taller than Ras Alula Aba Nega (ኣሉላ ኣባ ነጋ). Born around 1847 in Adi Qaseh in the Tembien district of Tigray, Alula rose from humble origins to become the greatest military commander of 19th-century Ethiopia — a man who made European colonial armies tremble.

Alula served under Emperor Yohannes IV, the Tigrayan emperor who unified Ethiopia after decades of instability. A brilliant tactician and fierce patriot, Alula first proved himself in campaigns against Egyptian forces at the battles of Gundet (1875) and Gura (1876), where Ethiopian forces decisively defeated the Egyptian army.

His most celebrated victory came on January 26, 1887, at the Battle of Dogali (ናይ ዶጋሊ ውግእ). An Italian colonial force of 500 soldiers was advancing into Ethiopian territory in what is now Eritrea. Alula''s forces surrounded and annihilated the column, killing nearly all 500 Italian soldiers. This was one of the first major defeats of a European army by African forces in the colonial era — a decade before the more famous Battle of Adwa — and it sent shockwaves through European capitals.

Alula was not only a warrior but an administrator and diplomat. He governed the province of Mereb Mellash (most of present-day Eritrea) and worked to unify the region under Ethiopian sovereignty. He opposed the Treaty of Wuchale (1889), which Italy used to falsely claim a protectorate over Ethiopia.

Ras Alula died in Asmara in 1897. His legacy endures as a symbol of Tigrayan pride, African resistance to colonialism, and the unbreakable courage of the people of Tigray. His name is still spoken with reverence across Tigray and Eritrea — a reminder that the people of the Tigrinya language have always defended their dignity.',
  'article',
  3,
  '/static/images/ras-alula.png',
  '2025-01-15 09:00:00'
);

-- 3. Axumite Civilization
INSERT INTO stories (id, title, title_ti, content, story_type, author_id, image_url, published_at)
VALUES (
  3,
  'The Axumite Civilization: Light of the Ancient World',
  'ናይ ኣኽሱም ስልጣነ፡ ብርሃን ናይ ዓለም ቀደም',
  'More than two thousand years ago, in the highlands that are today the heart of Tigray, one of the greatest civilizations in human history arose: the Axumite Empire (መንግስቲ ኣኽሱም). Ancient writers ranked it alongside Rome, Persia, and China as one of the four great powers of the world.

The Axumite Empire (roughly 1st–8th century AD) was built upon trade, innovation, and military strength. Its capital, Aksum (ኣኽሱም), commanded the trade routes between the Mediterranean world, the Red Sea, India, and sub-Saharan Africa. Axumite merchants traded in ivory, gold, incense, and enslaved people — and in return imported silk, spices, glass, and metal goods from as far away as Rome and India.

The Axumites were master builders. Their most iconic monuments — the towering obelisks called stelae (ሃውልቲ) — still stand in Aksum today. The largest standing obelisk is 23 meters high (the largest ever erected, at 33 meters, long since fallen). They were carved from solid granite, transported from quarries kilometers away, and raised without modern machinery — a feat of ancient engineering comparable to Egypt''s pyramids.

Around 330 AD, King Ezana (ንጉስ ዕዛና) converted to Christianity — making Axum one of the first Christian kingdoms in the world. The famous Church of Our Lady Mary of Zion (ቤተ-ክርስቲያን ቅድስት ማርያም ጽዮን), built in Aksum, is believed by Ethiopian Orthodox Christians to house the original Ark of the Covenant, brought to Ethiopia by Menelik I — the son of the Queen of Sheba (Makeda) and King Solomon of Israel.

The Axumite Empire also became the first African state to mint its own gold, silver, and bronze coins — a sign of sophisticated economic organization. Their coinage bore royal portraits and Christian symbols, and circulated across the Red Sea trading world.

Though the empire eventually declined due to shifting trade routes and environmental changes, its legacy never died. The language, the church, the script, the music, the identity — all flowed from Aksum into the Tigrinya people and their descendants across the centuries.',
  'article',
  3,
  '/static/images/old-axum.png',
  '2025-01-20 09:00:00'
);

-- 4. Coffee Ceremony
INSERT INTO stories (id, title, title_ti, content, story_type, author_id, image_url, published_at)
VALUES (
  4,
  'The Coffee Ceremony: Sacred Ritual of Tigrinya Culture',
  'ስርዓት ቡን፡ ናይ ትግርኛ ባህሊ ቅዱስ ስርዓት',
  'Ethiopia is the birthplace of coffee. The story begins in the Kaffa region, where a goat herder named Kaldi is said to have noticed his goats dancing with unusual energy after eating red berries from a certain tree. Today, Ethiopia remains one of the world''s most important coffee-producing nations — and for the Tigrinya people, coffee (ቡን) is far more than a drink. It is a sacred ritual, a social bond, and an act of hospitality and blessing.

The coffee ceremony (ስርዓት ቡን) is performed in homes across Tigray, Eritrea, and the diaspora. When a guest arrives — or simply to mark a moment of togetherness — the ceremony begins. It cannot be rushed.

Green coffee beans are first carefully washed and sorted by hand. Then they are roasted over charcoal in a flat iron pan called a menkeshkesh (ምኽሻሕ), stirred constantly so they do not burn. As the beans darken and release their fragrant smoke, the pan is carried around the room so each person can fan the smoke toward themselves — inhaling the blessing of the coffee before a drop is consumed.

The roasted beans are then ground in a wooden mortar and pestle (mukecha and zenezena — ሙቐጫን ዜነዘናን), the rhythmic pounding a familiar sound in any Tigrayan home. The ground coffee is brewed in a clay pot called a jebena (ጀበና), placed directly on the charcoal fire.

Coffee is served in small handleless cups (finjal/ፊንጃል) on a tray with sugar, often alongside popcorn (kollo/ቆሎ) or roasted barley. Three rounds are poured: Abol (ኣቦል — the first, strongest cup), Tona (ቶና — the second), and Bereka (በረካ — meaning "blessing," the third and most diluted round). It is said that to leave before the third cup is disrespectful; to refuse coffee altogether is to refuse friendship.

In the diaspora, the coffee ceremony has become one of the most important ways Tigrinya families maintain their cultural identity — a living connection to the homeland, performed in apartments in Stockholm, Washington, Melbourne, and Frankfurt.',
  'article',
  3,
  '/static/images/coffee-ceremony.png',
  '2025-01-25 09:00:00'
);

-- 5. Emperor Yohannes IV
INSERT INTO stories (id, title, title_ti, content, story_type, author_id, image_url, published_at)
VALUES (
  5,
  'Emperor Yohannes IV: The Defender of Ethiopia',
  'ንጉሰ ነገሥት ዮሓንስ IV፡ ተኸላኻሊ ኢትዮጵያ',
  'Of all the emperors of Ethiopia, none carried a heavier burden — or bore it with more dignity — than Yohannes IV (ዮሓንስ IV), the Tigrayan emperor who ruled from 1872 to 1889. In seventeen years on the throne, he fought off four foreign invasions, unified a fragmented empire, and died in battle defending his country. He was born Kassa Mercha around 1837 in Tsolo, Tigray, into the nobility of the Tembien district.

Yohannes came to power at a moment of profound crisis. The Suez Canal had just opened (1869), transforming the strategic importance of the Red Sea and triggering a scramble for the Horn of Africa. Egypt, the Ottoman Empire, and then Italy all had designs on Ethiopian territory.

He defeated the Egyptian Army at the battles of Gundet (1875) and Gura (1876) — two stunning victories that secured Ethiopia''s northeastern frontier. He negotiated the Treaty of Hewett (1884) with Britain after playing a crucial role in assisting British evacuation from Sudan. He resisted Italian colonial encroachment at every turn.

Yohannes was also a deeply pious Orthodox Christian king. He worked to unify the Ethiopian church, holding a great council at Boru Meda in 1878 that resolved long-standing theological disputes. He required Muslim and pagan subjects in some areas to convert to Christianity — a policy controversial by modern standards, but reflecting his vision of a unified Ethiopian Orthodox state.

On March 10, 1889, Emperor Yohannes IV was killed at the Battle of Metemma (Gallabat), fighting Mahdist Sudanese forces who had been raiding Ethiopian territory. He reportedly continued fighting even after being mortally wounded, and died on the battlefield. His body was taken by the Mahdists, and his head was reportedly sent to Khartoum.

He was 52 years old. His death left Ethiopia temporarily leaderless at a critical moment — paving the way for the rise of Menelik II of Shewa. But in Tigray, Yohannes IV remains the greatest of all emperors: a king who came from their soil, spoke their language, and died defending their nation.',
  'article',
  3,
  '/static/images/emperor-yohannes.png',
  '2025-02-01 09:00:00'
);

-- 6. Tibeb Weaving
INSERT INTO stories (id, title, title_ti, content, story_type, author_id, image_url, published_at)
VALUES (
  6,
  'The Art of Tibeb: Tigray''s Living Textile Tradition',
  'ጥበብ ትቤብ፡ ናይ ትግራይ ሕያዋይ ትውፊት ሽምዓ',
  'Walk into any Tigrayan wedding, church ceremony, or holiday gathering, and you will see it everywhere: the brilliant woven border of colors — gold, green, red, deep blue — running along the hem and neckline of the white Habesha dress. This is tibeb (ትቤብ), one of the most distinctive art forms of Tigrayan and Eritrean culture.

The traditional Tigrayan textile — called Habesha kemis (ሃበሻ ቀሚስ) for women and Habesha libs (ሃበሻ ልብስ) in general — is woven from cotton on a traditional pit-loom (mendef/መንደፍ) that can take up to two weeks to set up before a single thread is woven. The white body of the garment represents purity; the tibeb border is the expression of artistic identity.

Tibeb patterns are extraordinarily complex. Some patterns are associated with specific regions of Tigray — a skilled eye can tell from the colors and geometry of the border where the weaver learned their craft. The patterns are passed from generation to generation, from father to son in the weaving craft guilds (a traditionally male profession in Tigray) and from mother to daughter in the art of embroidery.

The colors in tibeb are not random. Gold and yellow often represent prosperity and divine light — recalling the colors of the Axumite sun-disk coins. Red represents courage and the blood of martyrs. Green is associated with the fertile land of Tigray and with hope. Blue evokes the sky and the waters of the Red Sea.

In the diaspora, Tigrayan weavers and designers are finding new ways to keep tibeb alive — incorporating the traditional border into modern fashion, creating fusion designs that bring Tigrayan textile art to international runways and boutiques. Organizations in Europe and North America support Tigrayan weavers by creating direct-trade connections between artisans in Tigray and buyers in the diaspora.

To wear tibeb is to carry Tigray with you wherever you go.',
  'article',
  3,
  '/static/images/art-of-tibeb.png',
  '2025-02-10 09:00:00'
);

-- 7. Timkat
INSERT INTO stories (id, title, title_ti, content, story_type, author_id, image_url, published_at)
VALUES (
  7,
  'Timkat: The Most Spectacular Festival in Tigray',
  'ጥምቀት፡ እቲ ዝዓበየ ናይ ትግራይ በዓል',
  'Every year in January, the ancient city of Aksum transforms into something that seems to belong to another world — or perhaps to a very old one. Timkat (ጥምቀት), the Ethiopian Orthodox celebration of Epiphany (the Baptism of Christ), is the most spectacular and deeply felt religious festival in Tigray, and one of the most extraordinary religious celebrations anywhere on Earth.

Timkat is observed on January 19 (or January 20 in leap years), which corresponds to Tir 10-11 in the Ethiopian calendar. The celebrations begin on the eve of Timkat — called Ketera — when the Tabot (ታቦት), the sacred replica of the Ark of the Covenant, is carried from each church in a grand procession. Priests in magnificent robes of red, gold and white carry the Tabot wrapped in colorful cloth on their heads, sheltered under embroidered umbrellas (tilq/ጥልቅ). Thousands of worshippers follow, carrying candles, singing hymns in Ge''ez, and dancing to the rhythms of drums and sistrums.

The procession travels to a body of water — a river, a pool, or a specially constructed basin — where the faithful camp overnight in prayer and song. Before dawn, a priest blesses the water, and at first light, the worshippers rush forward. Some are sprinkled with blessed water (a re-enactment of Christ''s baptism); many wade or plunge in entirely.

In Aksum, Timkat carries extra weight. The Church of Our Lady Mary of Zion (ቅድስት ማርያም ጽዮን ቤተ ክርስቲያን) is believed to house the original Ark of the Covenant. The Tabot that emerges from that church in procession is thus not a replica — it is, in the faith of the community, the Ark itself, carried into the open air for one sacred day each year.

UNESCO recognized Timkat as Intangible Cultural Heritage of Humanity in 2019. In Tigray, even after years of devastating war, communities gathered to observe Timkat — a testament to the indestructible spirit of the Tigrinya people.',
  'article',
  3,
  '/static/images/timkat.png',
  '2025-02-15 09:00:00'
);

-- 8. Krar and Masinko
INSERT INTO stories (id, title, title_ti, content, story_type, author_id, image_url, published_at)
VALUES (
  8,
  'The Krar and Masinko: Heartbeat of Tigrinya Music',
  'ክራርን ማሲንቆን፡ ናይ ትግርኛ ሙዚቃ ልቢ',
  'To understand Tigrinya music is to understand the soul of the people. The music of Tigray and Eritrea carries thousands of years of history, love, grief, pride, and devotion — and at its center are two instruments that have accompanied Tigrinya life since ancient times: the krar (ክራር) and the masinko (ማሲንቆ).

The krar is a six-string bowl lyre, one of the oldest instrument types in human history. Its rounded resonating body is traditionally made from wood or animal skin, and its six strings — once made from gut, now from nylon — are tuned to a pentatonic (five-note) scale that gives Habesha music its distinctive, instantly recognizable sound. The krar is plucked with the fingers and can be used for everything from hypnotic, meditative solo playing to driving rhythms for dancing and celebration.

The masinko is a single-string bowed lute — a simple but extraordinarily expressive instrument. A single horsehair bow drawn across a single string, through the resonating body, can produce sounds of remarkable range and depth. The masinko is the instrument of the azmari (ኣዝማሪ) — the traditional musician-poets of Tigray and the broader Ethiopian-Eritrean cultural world. An azmari performs at weddings, feasts, and celebrations, improvising songs in praise of guests, gently mocking the powerful, and weaving together the social fabric of the community through music and verse.

Tigrinya music is built on pentatonic scales and uses rhythms that differ significantly from Western music. The traditional song forms include hgats (ሃጋት), improvised poetic compositions, and the call-and-response patterns that connect the singer to the community. At weddings, the ululation (ililta/ዒልልታ) of women punctuates the music, a sound of joy that sends chills down the spine of everyone who hears it.

Today, Tigrinya musicians in the diaspora are blending traditional krar and masinko with modern production, keeping the ancient music alive in new forms while reaching audiences across the world.',
  'article',
  3,
  '/static/images/krar-and-masinko.png',
  '2025-02-20 09:00:00'
);

-- 9. Ge'ez Script
INSERT INTO stories (id, title, title_ti, content, story_type, author_id, image_url, published_at)
VALUES (
  9,
  'Ge''ez Script: The Ancient Alphabet That Writes Tigrinya',
  'ፊደል ግዕዝ፡ ጥንታዊ ናይ ትግርኛ ፊደላት',
  'When you read or write Tigrinya — ትግርኛ — you are using one of the oldest continuously used writing systems in the world. The Ge''ez script (ፊደል ግዕዝ), also called Ethiopic or Fidel, has been in continuous use for at least 1,700 years and is the only indigenous African writing system still in widespread daily use today.

The Ge''ez alphabet is technically an abugida (ኣቡጊዳ) — a writing system where each character represents a consonant with an inherent vowel, and modifications to the character indicate different vowel sounds. Tigrinya uses 32 basic consonant characters, each with 7 forms (orders) for the different vowels — giving a total of 224+ characters to master, plus punctuation and number symbols.

The script is written and read left-to-right (unlike Arabic or Hebrew). Its origins trace to the ancient South Arabian script that came across the Red Sea to the Horn of Africa more than 2,500 years ago. By the time of the Axumite Empire, a distinctively Ethiopian form had developed — and it was in this script that the Bible was first translated into Ge''ez, making Ethiopia one of the first countries in the world to have a complete Bible translation (4th century AD).

Ge''ez is the classical language of the Ethiopian Orthodox Church — still used in church liturgy, much as Latin was used in the medieval Catholic Church. Tigrinya, Amharic, Tigre, and several other languages of Ethiopia and Eritrea all use variations of this script.

For the Tigrinya diaspora, learning Fidel is one of the most important ways to maintain connection to language and heritage. Many diaspora parents enroll their children in weekend Tigrinya schools specifically so they can read and write in the ancient script. Every character is a link to a 2,000-year-old civilization.',
  'article',
  3,
  '/static/images/geez-script.png',
  '2025-03-01 09:00:00'
);

-- 10. Aksum: The Holy City
INSERT INTO stories (id, title, title_ti, content, story_type, author_id, image_url, published_at)
VALUES (
  10,
  'Aksum: The Holy City at the Heart of Tigray',
  'ኣኽሱም፡ ቅዱስ ከተማ ኣብ ልቢ ትግራይ',
  'There are cities, and then there is Aksum (ኣኽሱም). Of all the sacred places of Tigray — a land thick with ancient churches, rock-hewn monasteries, and holy mountains — Aksum stands apart. It is the oldest continuously inhabited city in sub-Saharan Africa, the capital of one of antiquity''s greatest empires, the seat of Ethiopian Christianity, and, according to the faith of millions, the resting place of the Ark of the Covenant.

Aksum sits at 2,100 meters above sea level in the Tigray highlands, surrounded by mountains and red earth. Its recorded history stretches back more than 3,000 years. At its peak (roughly 1st–6th centuries AD), the Axumite Empire was a major world power — trading in gold, ivory, and incense with Rome, India, Arabia, and Persia.

The stelae field of Aksum — rows of towering stone obelisks — is one of the most extraordinary archaeological sites in Africa. The largest standing obelisk is 23 meters high (the largest ever erected, at 33 meters, long since fallen). They were carved from solid granite, transported from quarries kilometers away, and raised without modern machinery — a feat of ancient engineering comparable to Egypt''s pyramids.

The Church of Our Lady Mary of Zion (ቤተ ክርስቲያን ቅድስት ማርያም ጽዮን) is the most sacred Christian site in Ethiopia. The original church was built in the 4th century AD — Africa''s oldest Christian church. The adjacent Chapel of the Tablet (ጸዋሪ ቤተ ክርስቲያን) is believed by Ethiopian Orthodox Christians to house the original Ark of the Covenant, brought to Ethiopia by Menelik I, son of Queen of Sheba (Makeda) and King Solomon of Israel. Only one guardian monk has access to the chapel; no one else may enter.

Despite the devastating war of 2020–2022, Aksum endures. Its stones have outlasted empires, invasions, and famines. They will outlast this suffering too.',
  'article',
  3,
  '/static/images/axum.png',
  '2025-03-10 09:00:00'
);
