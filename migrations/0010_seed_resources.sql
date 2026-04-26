-- Migration 0010: Seed verified community resources
-- Requires resources table from 0006_resources_words_tags.sql
DELETE FROM resources;

INSERT INTO resources (title, description, url, category, is_verified) VALUES
('Keyman Tigrinya Keyboard','Free keyboard software to type Tigrinya (Ge''ez script) on Windows, Mac, iOS, and Android. Most widely used Tigrinya input tool in the diaspora.','https://www.keymankeyboards.com/keyboard/tigrinya','language_tools',1),
('Google Translate — Tigrinya','Google Translate supports Tigrinya. Quick translations between Tigrinya and English, Arabic, and other major languages.','https://translate.google.com/?sl=ti&tl=en','language_tools',1),
('Glosbe Tigrinya–English Dictionary','Free online dictionary with thousands of Tigrinya–English word pairs, example sentences, and pronunciation guides.','https://glosbe.com/ti/en','language_tools',1),
('Omniglot — Tigrinya Writing Guide','Illustrated guide to the Ge''ez (Ethiopic) script: all characters, vowel orders, and pronunciation — ideal for beginners.','https://www.omniglot.com/writing/tigrinya.htm','language_tools',1),
('UNHCR — Refugee Support','UN Refugee Agency providing protection, asylum guidance, and emergency assistance for Tigrinya-speaking refugees worldwide.','https://www.unhcr.org/en-us/eritrea.html','legal',1),
('Asylum Access','Free legal aid on asylum rights, refugee status, and immigration for Tigrinya-speaking communities in Africa, the US, and Europe.','https://www.asylum-access.org','legal',1),
('Immigration Advice Service (UK)','OISC-regulated immigration legal advisors supporting refugees and asylum seekers in the UK, including Horn of Africa communities.','https://www.immigrationadvice.org','legal',1),
('MSF — Ethiopia & Tigray','Médecins Sans Frontières emergency medical programmes in Tigray: surgical care, nutrition support, and mental health services.','https://www.msf.org/ethiopia','health',1),
('Refugee Trauma Network','Mental health support for refugees including trauma therapy and wellbeing programmes for Horn of Africa communities.','https://www.refugeetraumanetwork.org','health',1),
('WHO Ethiopia — Health Information','WHO Ethiopia provides health bulletins, outbreak alerts, and vaccination information relevant to Tigray and the region.','https://www.who.int/ethiopia','health',1),
('Khan Academy — Free Education','Free maths, science, and more — used by Tigrinya diaspora youth for academic support. Available in multiple languages.','https://www.khanacademy.org','education',1),
('MIT OpenCourseWare','Free university-level courses from MIT covering engineering, science, economics, and humanities. No registration required.','https://ocw.mit.edu','education',1),
('Coursera — Online Certificates','Courses and certificates from top universities. Financial aid available. Popular with Tigrinya diaspora professionals.','https://www.coursera.org','education',1),
('Tigrai Foundation','US-based non-profit supporting education, health, and development in Tigray. Runs scholarship programmes and emergency relief funds.','https://www.tigraifoundation.org','diaspora_orgs',1),
('Ternafit.org','The organisation behind TigriConnect. Supports Tigrinya diaspora through digital tools, cultural preservation, and community building.','https://www.ternafit.org','diaspora_orgs',1),
('Global Diaspora Coalition','International network connecting diaspora communities with development and advocacy resources.','https://www.globaldiaspora.net','diaspora_orgs',1),
('Tigrai Online','Independent news covering Tigray politics, culture, and diaspora affairs. Long-running Tigrinya-focused platform.','https://tigraionline.com','media',1),
('Asmarino.com','Independent Tigrinya-language news and commentary covering Horn of Africa affairs. Includes cultural content and community forums.','https://asmarino.com','media',1),
('VOA Tigrinya Service','Voice of America Tigrinya-language daily news covering international affairs relevant to the community.','https://www.voanews.com/z/4204','media',1),
('Addis Standard','Award-winning independent Ethiopian news with strong Tigray coverage — politics, human rights, and society.','https://addisstandard.com','media',1),
('Ethiopian Treasures — Cultural Heritage','Guide to Tigrinya cultural heritage: Axumite Empire, Ge''ez script history, traditional music, and festivals.','https://www.ethiopiantreasures.com','culture',1),
('Tigrinya Cultural Resources','Tigrinya proverbs, traditional stories, oral histories, and cultural essays compiled by community scholars.','https://www.africafederation.net/tigrinya','culture',1);
