-- Insert admin user (password: admin123)
-- Note: In production, use proper password hashing (bcrypt)
INSERT OR IGNORE INTO users (id, email, password_hash, full_name, location, bio, is_admin, is_diaspora) VALUES 
  (1, 'admin@tigriconnect.com', '$2a$10$rZ5xHJ8K7jzN8Y4Q2X5C5.xvF7qHZQyYqXp9Z1mZzQvX8Y4Q2X5C5', 'Admin User', 'Mekelle, Tigray', 'TigriConnect Administrator', 1, 0),
  (2, 'user@example.com', '$2a$10$rZ5xHJ8K7jzN8Y4Q2X5C5.xvF7qHZQyYqXp9Z1mZzQvX8Y4Q2X5C5', 'Test User', 'Addis Ababa', 'Community member', 0, 0),
  (3, 'diaspora@example.com', '$2a$10$rZ5xHJ8K7jzN8Y4Q2X5C5.xvF7qHZQyYqXp9Z1mZzQvX8Y4Q2X5C5', 'Diaspora User', 'Washington DC, USA', 'Tigrinya speaker in diaspora', 0, 1);

-- Insert sample Ge'ez script lessons
INSERT OR IGNORE INTO lessons (title, title_ti, description, description_ti, level, lesson_type, content, order_index) VALUES 
  ('Introduction to Ge''ez Script', 'መእተዊ ናብ ፊደል ግእዝ', 'Learn the basics of the Ge''ez alphabet', 'መሰረታዊ ፊደላት ግእዝ ተማሃር', 'beginner', 'geez_script', 
   '{"characters": [{"char": "ሀ", "sound": "ha", "example": "ሀገር (country)"}, {"char": "ለ", "sound": "le", "example": "ለባም (wise)"}, {"char": "ሐ", "sound": "hha", "example": "ሐዊ (spicy)"}]}', 1),
  
  ('Ge''ez Vowel Variations', 'ለውጢ ድምጺ ግእዝ', 'Learn how vowels modify consonants', 'ድምጽታት ከመይ ጌሮም ተወሳኺታት ይቕይሩ ተማሃር', 'beginner', 'geez_script', 
   '{"characters": [{"char": "መ", "sound": "me", "variations": ["ም", "ማ", "ሚ", "ሙ", "ሜ", "ሞ", "ሟ"]}, {"char": "ሰ", "sound": "se", "variations": ["ስ", "ሳ", "ሲ", "ሱ", "ሴ", "ሶ", "ሷ"]}]}', 2),
  
  ('Basic Tigrinya Greetings', 'መሰረታዊ ሰላምታታት', 'Learn common greetings in Tigrinya', 'ልሙዳት ሰላምታታት ብትግርኛ ተማሃር', 'beginner', 'audio', 
   '{"phrases": [{"tigrinya": "ሰላም", "english": "Hello/Peace", "pronunciation": "selam"}, {"tigrinya": "ከመይ ኣሎኻ?", "english": "How are you? (to male)", "pronunciation": "kemey alokha?"}, {"tigrinya": "ከመይ ኣሎኺ?", "english": "How are you? (to female)", "pronunciation": "kemey alokhi?"}]}', 3),
  
  ('Tigrinya Numbers', 'ቁጽርታት ትግርኛ', 'Learn to count in Tigrinya', 'ብትግርኛ ምቑጻር ተማሃር', 'beginner', 'audio', 
   '{"numbers": [{"tigrinya": "ሓደ", "english": "1", "pronunciation": "hade"}, {"tigrinya": "ክልተ", "english": "2", "pronunciation": "kilte"}, {"tigrinya": "ሰለስተ", "english": "3", "pronunciation": "seleste"}, {"tigrinya": "ኣርባዕተ", "english": "4", "pronunciation": "arbate"}, {"tigrinya": "ሓሙሽተ", "english": "5", "pronunciation": "hamushte"}]}', 4),
  
  ('Quiz: Basic Ge''ez', 'ፈተና: መሰረታዊ ግእዝ', 'Test your knowledge of basic Ge''ez characters', 'ፍልጠትካ ኣብ መሰረታዊ ፊደላት ግእዝ ፈትን', 'beginner', 'quiz', 
   '{"questions": [{"question": "What sound does ሀ make?", "options": ["ha", "la", "ma", "sa"], "correct": 0}, {"question": "Which character represents ''le''?", "options": ["ሀ", "ለ", "ሐ", "መ"], "correct": 1}]}', 5);

-- Insert sample news
INSERT OR IGNORE INTO news (title, title_ti, content, content_ti, author_id, category) VALUES 
  ('Welcome to TigriConnect', 'እንቋዕ ናብ ትግሪኮነክት ብደሓን መፃእኩም', 
   'We are excited to launch TigriConnect, a platform connecting Tigrinya speakers worldwide. Join us in preserving and promoting our beautiful language and culture.', 
   'ትግሪኮነክት፣ ንመላእ ዓለም ዝዛረቡ ትግርኛ ዘራኽብ መድረኽ፣ ኣወፊርና ተሓጒስና ኣሎና። ንቋንቋናን ባህልናን ንምሕላውን ንምምሕያሽን ኣብዚ ተመላለሱና።', 
   1, 'announcement'),
  
  ('Language Learning Program Launch', 'መደብ ትምህርቲ ቋንቋ ተኸፊቱ', 
   'Our interactive Tigrinya language learning program is now available! Start your journey to mastering Ge''ez script and Tigrinya language today.', 
   'ናይ ትምህርቲ ቋንቋ ትግርኛ መደብና ሕጂ ተበጺሑ ኣሎ! ናብ ፊደል ግእዝን ቋንቋ ትግርኛን ዝወስድ መገድኹም ሎምዶ ጀምሩ።', 
   1, 'announcement'),
  
  ('Community Stories Wanted', 'ዛንታታት ሕብረተሰብ ድላዮም ኣሎ', 
   'Share your stories, experiences, and cultural knowledge with the TigriConnect community. We welcome submissions in Tigrinya and English.', 
   'ዛንታታትኩም፣ ተመክሮታትኩምን ባህላዊ ፍልጠትኩምን ምስ ሕብረተሰብ ትግሪኮነክት ኣካፍሉ። ብትግርኛን እንግሊዝኛን ዝቐረቡ ቀፂፈ ነቕበሎም ኢና።', 
   1, 'community');

-- Insert sample cultural stories
INSERT OR IGNORE INTO stories (title, title_ti, content, content_ti, author_id, story_type) VALUES 
  ('The Legend of Queen Yodit', 'መፍትሒ ንግስቲ ዮዲት', 
   'Queen Yodit, also known as Gudit, was a powerful 10th-century queen who ruled over the region. Her story is one of strength, leadership, and determination that continues to inspire generations of Tigrinya people.', 
   'ንግስቲ ዮዲት፣ ብጉዲት እውን ትፍለጥ፣ ኣብ ፈለማይ ዘመን ዓስራይ ክፍለ ዘመን ኣብታ ክልል ዝነገሰት ሓያለት ንግስቲ ነበረት። ዛንታኣ ናይ ሓይሊ፣ መሪሕነትን ቆራጽነትን ኮይኑ ንወለዶታት ህዝቢ ትግርኛ ዘበራብር ኮይኑ ቀጺሉ ኣሎ።', 
   1, 'article'),
  
  ('Traditional Coffee Ceremony', 'ባህላዊ ስነስርዓት ቡን', 
   'The Ethiopian coffee ceremony is an important cultural tradition in Tigray. It represents hospitality, community, and the coming together of people to share stories and strengthen bonds.', 
   'ናይ ኢትዮጵያ ስነስርዓት ቡን ኣብ ትግራይ ኣገዳሲ ባህላዊ ልምዲ እዩ። እዚ ንእንግደኣ፣ ሕብረተሰብን ህዝቢ ዛንታታት ንኽካፈልን ምትእስሳር ንኽድልድልን ዝኣቱ ምዕሩይነት የመልክት።', 
   1, 'article'),
  
  ('Growing Up in Tigray', 'ኣብ ትግራይ ምዕባይ', 
   'Personal stories from community members about their childhood experiences in Tigray, celebrating the rich traditions, family values, and community spirit that shaped their lives.', 
   'ካብ ኣባላት ሕብረተሰብ ዝወሓደ ውልቃዊ ዛንታታት ብዛዕባ ናይ ቆልዓ ተመክሮታቶም ኣብ ትግራይ፣ ንሓያላት ባህልታት፣ ዋጋታት ስድራቤትን መንፈስ ሕብረተሰብን ዘድንቑ።', 
   2, 'community_story');
