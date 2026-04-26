-- Migration 0010: Seed verified community resources
DELETE FROM resources;

INSERT INTO resources (url, title, description, category, is_verified, quality_tier) VALUES
('https://www.keymankeyboards.com/keyboard/tigrinya','Keyman Tigrinya Keyboard','Free keyboard software to type Tigrinya (Ge''ez script) on Windows, Mac, iOS, and Android. Most widely used Tigrinya input tool in the diaspora.','language_tools',1,3),
('https://translate.google.com/?sl=ti&tl=en','Google Translate — Tigrinya','Google Translate supports Tigrinya. Quick translations between Tigrinya and English, Arabic, and other major languages.','language_tools',1,3),
('https://glosbe.com/ti/en','Glosbe Tigrinya–English Dictionary','Free online dictionary with thousands of Tigrinya–English word pairs, example sentences, and pronunciation guides.','language_tools',1,3),
('https://www.omniglot.com/writing/tigrinya.htm','Omniglot — Tigrinya Writing Guide','Illustrated guide to the Ge''ez (Ethiopic) script: all characters, vowel orders, and pronunciation — ideal for beginners.','language_tools',1,3),
('https://www.unhcr.org/en-us/eritrea.html','UNHCR — Refugee Support','UN Refugee Agency providing protection, asylum guidance, and emergency assistance for Tigrinya-speaking refugees worldwide.','legal',1,3),
('https://www.asylum-access.org','Asylum Access','Free legal aid on asylum rights, refugee status, and immigration for Tigrinya-speaking communities in Africa, the US, and Europe.','legal',1,3),
('https://www.immigrationadvice.org','Immigration Advice Service (UK)','OISC-regulated immigration legal advisors supporting refugees and asylum seekers in the UK, including Horn of Africa communities.','legal',1,3),
('https://www.msf.org/ethiopia','MSF — Ethiopia & Tigray','Médecins Sans Frontières emergency medical programmes in Tigray: surgical care, nutrition support, and mental health services.','health',1,3),
('https://www.refugeetraumanetwork.org','Refugee Trauma Network','Mental health support for refugees including trauma therapy and wellbeing programmes for Horn of Africa communities.','health',1,3),
('https://www.who.int/ethiopia','WHO Ethiopia — Health Information','WHO Ethiopia provides health bulletins, outbreak alerts, and vaccination information relevant to Tigray and the region.','health',1,3),
('https://www.khanacademy.org','Khan Academy — Free Education','Free maths, science, and more — used by Tigrinya diaspora youth for academic support. Available in multiple languages.','education',1,3),
('https://ocw.mit.edu','MIT OpenCourseWare','Free university-level courses from MIT covering engineering, science, economics, and humanities. No registration required.','education',1,3),
('https://www.coursera.org','Coursera — Online Certificates','Courses and certificates from top universities. Financial aid available. Popular with Tigrinya diaspora professionals.','education',1,3),
('https://www.tigraifoundation.org','Tigrai Foundation','US-based non-profit supporting education, health, and development in Tigray. Runs scholarship programmes and emergency relief funds.','diaspora_orgs',1,3),
('https://www.ternafit.org','Ternafit.org','The organisation behind TigriConnect. Supports Tigrinya diaspora through digital tools, cultural preservation, and community building.','diaspora_orgs',1,3),
('https://www.globaldiaspora.net','Global Diaspora Coalition','International network connecting diaspora communities with development and advocacy resources.','diaspora_orgs',1,3),
('https://tigraionline.com','Tigrai Online','Independent news covering Tigray politics, culture, and diaspora affairs. Long-running Tigrinya-focused platform.','media',1,3),
('https://asmarino.com','Asmarino.com','Independent Tigrinya-language news and commentary covering Horn of Africa affairs. Includes cultural content and community forums.','media',1,3),
('https://www.voanews.com/z/4204','VOA Tigrinya Service','Voice of America Tigrinya-language daily news covering international affairs relevant to the community.','media',1,3),
('https://addisstandard.com','Addis Standard','Award-winning independent Ethiopian news with strong Tigray coverage — politics, human rights, and society.','media',1,3),
('https://www.ethiopiantreasures.com','Ethiopian Treasures — Cultural Heritage','Guide to Tigrinya cultural heritage: Axumite Empire, Ge''ez script history, traditional music, and festivals.','culture',1,3),
('https://www.africafederation.net/tigrinya','Tigrinya Cultural Resources','Tigrinya proverbs, traditional stories, oral histories, and cultural essays compiled by community scholars.','culture',1,3);
