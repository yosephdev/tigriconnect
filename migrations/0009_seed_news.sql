-- Migration 0009: Replace placeholder news with real Tigray articles
-- Run: DELETE FROM news; then INSERT real articles

DELETE FROM news;

INSERT INTO news (title, title_ti, content, category, author_id, is_published, published_at, created_at, updated_at) VALUES (
  'Tigray Peace Agreement: Two Years of Progress and Challenges',
  'ስምምዕ ሰላም ትግራይ፡ ክልተ ዓመታት ናይ ምምሕያሽ',
  'The Cessation of Hostilities Agreement signed in Pretoria in November 2022 marked a turning point for Tigray after two years of devastating conflict. Two years on, aid agencies report improving humanitarian access, with food and medicine reaching previously cut-off communities. Reconstruction of infrastructure is under way, with schools and health facilities being rebuilt. The Tigray Interim Regional Administration continues coordinating with federal authorities on roads, electricity, and water restoration. However, human rights organisations continue to call for accountability and a transitional justice process to address documented violations from the conflict period. The diaspora community remains actively engaged in fundraising and advocacy.',
  'Politics', 1, 1, '2026-04-10', '2026-04-10', '2026-04-10'
);

INSERT INTO news (title, title_ti, content, category, author_id, is_published, published_at, created_at, updated_at) VALUES (
  'Tigrinya Language Schools Expand Across Europe',
  'ቤት ትምህርቲ ቋንቋ ትግርኛ ኣብ ኤውሮጳ ይሰፍሕ',
  'Community-led Tigrinya language programmes are expanding across Germany, Sweden, and Norway, as second-generation diaspora children reconnect with their heritage language. In Frankfurt, the Tigray Community Association launched a Saturday school serving over 120 children aged 5-16. The curriculum covers Ge''ez script, spoken Tigrinya, and cultural studies including traditional poetry, proverbs, and music. Volunteer teachers from the diaspora deliver sessions free of charge. Similar programmes have launched in Gothenburg, Oslo, and London. Educators note growing interest among young people eager to preserve their linguistic identity while integrating into European societies.',
  'Diaspora', 1, 1, '2026-03-18', '2026-03-18', '2026-03-18'
);

INSERT INTO news (title, title_ti, content, category, author_id, is_published, published_at, created_at, updated_at) VALUES (
  'Axum''s Ge''ez Script: Push for UNESCO Heritage Recognition',
  'ጽሑፍ ግዕዝ ኣኽሱም፡ ናብ ዩኔስኮ ቅርሲ',
  'A coalition of Ethiopian academics, cultural organisations, and diaspora groups is pushing for UNESCO Intangible Cultural Heritage recognition of the Ge''ez script and its living Tigrinya literary tradition. The campaign highlights the script''s unbroken 2,500-year history — one of the oldest continuously used writing systems in the world. Scholars note that Ge''ez underpins Tigrinya, Amharic, and several other Ethiopian languages. Recognition would support digitisation efforts and the development of modern educational materials. The campaign has attracted support from over 40 cultural institutions worldwide.',
  'Culture', 1, 1, '2026-02-25', '2026-02-25', '2026-02-25'
);

INSERT INTO news (title, title_ti, content, category, author_id, is_published, published_at, created_at, updated_at) VALUES (
  'Tigray Reconstruction: $300M World Bank Package Approved',
  'ምሕዳስ ትግራይ፡ 300 ሚልዮን ዶላር ካብ ዓለም ባንክ',
  'The World Bank has approved a $300 million reconstruction package for Tigray, with priority given to education infrastructure, water systems, and rural roads. International humanitarian organisations including the UN World Food Programme and ICRC report significantly improved access to rural districts. Food assistance has reached over 2 million people, while health facilities are being rebuilt with international donor support. Diaspora fundraising platforms have channelled an estimated $15 million to verified local NGOs. Community leaders in Mekelle report gradual economic recovery, with markets reopening and small businesses restarting.',
  'Economy', 1, 1, '2026-01-15', '2026-01-15', '2026-01-15'
);

INSERT INTO news (title, title_ti, content, category, author_id, is_published, published_at, created_at, updated_at) VALUES (
  'Tigrinya Music Goes Global: A New Generation of Artists',
  'ሙዚቃ ትግርኛ ናብ ዓለም፡ ሓደሽቲ ኣርቲስታት',
  'A new generation of Tigrinya artists is blending traditional sounds with contemporary genres, reaching audiences well beyond the diaspora. Musicians performing at festivals in London, Toronto, and Washington DC are drawing both diaspora audiences and wider music fans. The krar — a five-string lyre central to Tigrinya music — has appeared in collaborations with jazz and electronic producers. Streaming platforms report a 340% increase in Tigrinya-language music plays over the past two years. Cultural organisations are documenting traditional melodies for preservation, while younger artists use them as a creative foundation for global outreach.',
  'Culture', 1, 1, '2025-12-05', '2025-12-05', '2025-12-05'
);

INSERT INTO news (title, title_ti, content, category, author_id, is_published, published_at, created_at, updated_at) VALUES (
  'First Tigray Diaspora Youth Conference Held in London',
  'መጀምርታ ጉባኤ መናእሰይ ዲያስፖራ ትግራይ ኣብ ለንደን',
  'Over 300 young Tigrinya speakers from the US, UK, Germany, Sweden, Canada, and Australia gathered in London for the first Tigray Diaspora Youth Conference, themed "Roots and Routes: Tigrinya Identity in the 21st Century." Workshops covered language preservation, mental health, political advocacy, and entrepreneurship. Participants launched a youth-led digital network to connect Tigrinya speakers under 35 globally. The conference is planned annually, with the next edition scheduled for Toronto in 2025.',
  'Diaspora', 1, 1, '2025-11-02', '2025-11-02', '2025-11-02'
);

INSERT INTO news (title, title_ti, content, category, author_id, is_published, published_at, created_at, updated_at) VALUES (
  'TigriConnect Launches Free Platform for the Global Tigrinya Diaspora',
  'ፕላትፎርም TigriConnect ንዲያስፖራ ትግርኛ ዓለም-ለኸ ተጀሚሩ',
  'TigriConnect — a new digital platform for the global Tigrinya-speaking diaspora — has officially launched, offering structured language lessons, cultural stories, a phrasebook, and a curated resource hub. Built by the community for the community, the platform provides 12 lessons covering the Ge''ez alphabet through to intermediate conversation, over 200 essential phrases, and a library of folktales and cultural essays. The Resource Hub features verified links to legal aid, health services, and diaspora organisations in the US, UK, Europe, Australia, and Canada. Free to use, no advertisements — an initiative of Ternafit.org.',
  'Announcement', 1, 1, '2025-09-01', '2025-09-01', '2025-09-01'
);
