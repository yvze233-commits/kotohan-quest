/**
 * Complete English companion data for all 104 entries in KANA_SCENES
 * (46 Seion + 25 Dakuon/Handakuon + 33 Yoon).
 */

export interface EnUsageLine {
  tag: string;
  en: string;
  vibe: string;
}

export interface EnKanaSceneData {
  whaleTip: string;
  lines: [EnUsageLine, EnUsageLine];
}

export const EN_KANA_SCENES: Record<string, EnKanaSceneData> = {
  // ===== A-row =====
  a: {
    whaleTip: "You'll hear 'arigatou' and 'abunai' in almost every single anime episode!",
    lines: [
      { tag: "Slice of Life", en: "Thank you!", vibe: "Standard friendly thanks; add 'gozaimasu' for polite situations." },
      { tag: "Shonen Action", en: "Watch out! Danger!", vibe: "Classic hero shout when dashing in to save someone." },
    ],
  },
  i: {
    whaleTip: "'Ikuzo!' is the ultimate battle cry before a shonen squad charges in!",
    lines: [
      { tag: "Shonen Action", en: "Let's go! Move out!", vibe: "High-energy rally cry right before a big fight or mission." },
      { tag: "Romance Anime", en: "Wanna walk home together?", vibe: "Golden-hour after-school invite to a crush." },
    ],
  },
  u: {
    whaleTip: "Shout 'umai!' on the first delicious bite, and 'uso!' when totally shocked!",
    lines: [
      { tag: "Food Anime", en: "So good!! Delicious!!", vibe: "Famous hearty food-anime exclamation—punchier than 'oishii'." },
      { tag: "Drama Shock", en: "No way?! You're kidding?!", vibe: "Instant reaction to a wild plot twist." },
    ],
  },
  e: {
    whaleTip: "'Eh?!' is easily the #1 most heard exclamation in all of anime!",
    lines: [
      { tag: "Anime Classic", en: "Huh?! Really?", vibe: "Universal anime reaction to unexpected news." },
      { tag: "Healing Anime", en: "You have a lovely smile.", vibe: "Warm compliment often heard in heartfelt scenes." },
    ],
  },
  o: {
    whaleTip: "Looks close to 'あ'—remember 'お' has an extra dot on top right, like a plum on an onigiri!",
    lines: [
      { tag: "School Life", en: "Good morning!", vibe: "Casual morning greeting to classmates at the school gate." },
      { tag: "Shonen Action", en: "Hey, you're pretty strong!", vibe: "Rival-to-rival respect in anime (avoid using 'omae' with strangers in real life)." },
    ],
  },

  // ===== KA-row =====
  ka: {
    whaleTip: "'Kawaii' (cute) and 'kakkoii' (cool) both kick off with か!",
    lines: [
      { tag: "Daily Must-Hear", en: "So cute~!", vibe: "Heard everywhere in Japan for kittens, desserts, and sweet moments." },
      { tag: "School Life", en: "So cool!", vibe: "Works for both good looks and pulling off something awesome." },
    ],
  },
  ki: {
    whaleTip: "'Kimi' is the most romantic way to say 'you' in anime songs and love stories~",
    lines: [
      { tag: "Romance Anime", en: "What is your name?", vibe: "Iconic Shinkai movie line; 'kimi' feels warmer and closer than 'anata'." },
      { tag: "J-Drama", en: "Take care on your way home.", vibe: "Caring farewell line when parting ways." },
    ],
  },
  ku: {
    whaleTip: "From shonen frustration ('kuso!') to ordering at a ramen shop ('kudasai!'), く covers both!",
    lines: [
      { tag: "Shonen Action", en: "Damn it, I won't lose!", vibe: "Classic fiery comeback line (rough anime tone—just know it for watching)." },
      { tag: "Travel Phrase", en: "This one, please!", vibe: "Lifesaver phrase for pointing at any menu or shop item in Japan." },
    ],
  },
  ke: {
    whaleTip: "You'll often hear 'kekkou desu' in dramas to politely decline or say 'I'm good'.",
    lines: [
      { tag: "Cafe Life", en: "This cake is so sweet!", vibe: "Essential afternoon-tea and dessert-cafe phrase." },
      { tag: "Daily Drama", en: "So, how did it turn out?", vibe: "Super frequent when catching up on gossip or a mystery." },
    ],
  },
  ko: {
    whaleTip: "'Kowai' (scary) and 'koko' (here) show up nonstop in mystery and adventure anime!",
    lines: [
      { tag: "Mystery Anime", en: "Hey, this is kinda scary...", vibe: "Classic test-of-courage or dark-alley line." },
      { tag: "Daily Greeting", en: "Hello!", vibe: "Standard daytime greeting (note the final 'は' is pronounced 'wa')." },
    ],
  },

  // ===== SA-row =====
  sa: {
    whaleTip: "'Saikou' (the best!) and 'saa' (come on!) immediately hype up any scene!",
    lines: [
      { tag: "Hype / Daily", en: "This is the best! Awesome!", vibe: "Ultimate praise after winning a match, eating amazing food, or leaving a live show." },
      { tag: "Adventure", en: "Alright, let's head out!", vibe: "Classic kick-off line for starting a new journey or chapter." },
    ],
  },
  shi: {
    whaleTip: "Remember 'shinjite' (trust me)—a staple in every anime bond scene!",
    lines: [
      { tag: "Team Bond", en: "Trust me! Believe in me!", vibe: "Core line when teammates have each other's backs in a clutch moment." },
      { tag: "School Life", en: "Hmph, I don't know!", vibe: "Go-to tsundere comeback when playing it cool." },
    ],
  },
  su: {
    whaleTip: "'Sugoi!' (amazing), 'suki!' (like/love), and 'sumimasen' (excuse me)—three legendary words!",
    lines: [
      { tag: "Confession", en: "I've always liked you!", vibe: "Peak rooftop/fireworks confession line in romance anime." },
      { tag: "Daily Praise", en: "Whoa, amazing! You're a genius!", vibe: "Super natural way to praise a friend." },
    ],
  },
  se: {
    whaleTip: "School-anime staples 'senpai' and 'sekai' (world) both start with せ!",
    lines: [
      { tag: "School Life", en: "Good work today, Senpai!", vibe: "Standard greeting to upperclassmen in clubs and workplaces." },
      { tag: "Fantasy", en: "I'll protect this world!", vibe: "Iconic protagonist vow in fantasy and isekai anime." },
    ],
  },
  so: {
    whaleTip: "'Sou da ne' (yeah, right) and 'sonna!' (no way!) keep every conversation flowing!",
    lines: [
      { tag: "J-Drama Chat", en: "Yeah, I totally get it.", vibe: "Warm empathetic agreement that instantly builds rapport." },
      { tag: "Plot Twist", en: "No way... you can't be serious!", vibe: "Dramatic shock when everything flips upside down." },
    ],
  },

  // ===== TA-row =====
  ta: {
    whaleTip: "Say 'tadaima!' (I'm home!) at the door—pure Japanese slice-of-life warmth!",
    lines: [
      { tag: "Home Life", en: "I'm home!", vibe: "Always said when stepping inside; family replies 'okaeri' (welcome back)." },
      { tag: "Action Rescue", en: "Help me! Save me!", vibe: "Used both in real danger and dramatically begging friends for homework help." },
    ],
  },
  chi: {
    whaleTip: "'Chotto matte!' (Wait a sec!) shows up at least five times per drama episode!",
    lines: [
      { tag: "Daily Essential", en: "Wait a second!", vibe: "All-purpose phrase to pause someone, catch up, or express surprise." },
      { tag: "Drama Banter", en: "No, that's wrong! It's not like that!", vibe: "First thing you blurt out when misunderstood." },
    ],
  },
  tsu: {
    whaleTip: "'Tsuyoi' (strong) and 'tsukareta' (exhausted)—beloved by fighters and office workers alike!",
    lines: [
      { tag: "Relatable Daily", en: "Ahh, I'm wiped out!", vibe: "The honest sigh when collapsing on the couch after work or exams." },
      { tag: "Sports Anime", en: "We'll win next time!", vibe: "Determined promise after a tough tournament loss." },
    ],
  },
  te: {
    whaleTip: "'Te' (hand) and 'tenki' (weather) are super easy everyday anchors!",
    lines: [
      { tag: "Slice of Life", en: "Lovely weather today, isn't it?", vibe: "Japan's classic friendly small-talk icebreaker." },
      { tag: "Romance", en: "Let's hold hands.", vibe: "Heart-fluttering line at a crowded night festival." },
    ],
  },
  to: {
    whaleTip: "'Tomodachi' (friend) and 'totemo' (very) are among anime's warmest words!",
    lines: [
      { tag: "Friendship", en: "We'll be friends forever!", vibe: "Tear-jerker classic in graduation and slice-of-life episodes." },
      { tag: "Scenic Moment", en: "It's so beautiful.", vibe: "Spoken softly while watching fireworks, the sea, or city lights." },
    ],
  },

  // ===== NA-row =====
  na: {
    whaleTip: "'Nani?!' and 'naruhodo' (I see!)—every anime fan knows these by heart!",
    lines: [
      { tag: "Iconic Meme", en: "What?! (Nani?!)", vibe: "The single most recognizable anime shock line on earth." },
      { tag: "Mystery Anime", en: "I see—so that's how it is!", vibe: "Classic detective 'aha!' moment when solving the case." },
    ],
  },
  ni: {
    whaleTip: "'Nihon' (Japan) and 'nigete!' (Run!) both begin with に!",
    lines: [
      { tag: "Adventure", en: "Hurry, run away!", vibe: "Urgent warning to teammates when facing an overwhelming foe." },
      { tag: "Self-Intro", en: "I love Japanese.", vibe: "Great line to share when making Japanese friends." },
    ],
  },
  nu: {
    whaleTip: "'ぬ' has a cute loop at the tail—don't mix it up with loopless 'め'!",
    lines: [
      { tag: "Arcade Fun", en: "This plushie is so cute!", vibe: "Classic claw-machine outing line in anime." },
      { tag: "Daily Tip", en: "Please take off your shoes.", vibe: "Heard whenever visiting a Japanese home or traditional inn." },
    ],
  },
  ne: {
    whaleTip: "Getting someone's attention with 'nee nee' and softening sentences with '~ne' sounds super natural!",
    lines: [
      { tag: "Friendly Chat", en: "Hey hey, listen to this!", vibe: "How best friends open up fresh news or gossip." },
      { tag: "Cat Lover", en: "The cat is sleeping.", vibe: "Practices both 'neko' (cat) and 'neru' (sleep) in one go!" },
    ],
  },
  no: {
    whaleTip: "'の' works like 'of / 's'—it's right in the middle of 'Kimi no Na wa' (Your Name)!",
    lines: [
      { tag: "Movie Classic", en: "Your Name.", vibe: "Remember 'A の B = A's B' and you can decode half of all anime titles." },
      { tag: "Summer Hangout", en: "I wanna drink something cold!", vibe: "Walking into a convenience store on a hot summer day." },
    ],
  },

  // ===== HA-row =====
  ha: {
    whaleTip: "'Hai' (yes) and 'hayaku!' (hurry!) are super handy right from day one!",
    lines: [
      { tag: "Polite Reply", en: "Yes, understood!", vibe: "Crisp, polite response to teachers, seniors, or staff." },
      { tag: "School Rush", en: "Hurry up! We're gonna be late!", vibe: "Classic toast-in-mouth anime morning sprint." },
    ],
  },
  hi: {
    whaleTip: "'Himitsu' (secret) and 'hitori' (alone) pop up in every drama!",
    lines: [
      { tag: "School Secret", en: "Keep this a secret, okay?", vibe: "Classic finger-to-lips playful promise." },
      { tag: "Emotional Drama", en: "I'll be fine on my own.", vibe: "Said by a hero acting tough right before allies step in." },
    ],
  },
  fu: {
    whaleTip: "Say ふ like gently blowing out a candle—don't bite your lower lip like an English 'f'!",
    lines: [
      { tag: "Romance", en: "Let's go, just the two of us.", vibe: "More intimate than 'issho ni'—subtle date energy!" },
      { tag: "Fantasy", en: "How mysterious...", vibe: "Classic Ghibli-style wonder at something magical." },
    ],
  },
  he: {
    whaleTip: "The chuckle 'hehe' and surprised 'hee~' (oh really!) appear nonstop in shows!",
    lines: [
      { tag: "Chat Reaction", en: "Whoa~ that's awesome!", vibe: "Natural Japanese backchanneling to show you're impressed." },
      { tag: "Travel", en: "Let's head to the beach!", vibe: "Note that 'へ' as a direction particle is read 'e'." },
    ],
  },
  ho: {
    whaleTip: "'Hontou?!' (Really?!) shows up at least ten times in every drama episode!",
    lines: [
      { tag: "J-Drama Staple", en: "Really?! For real?!", vibe: "Works for delight, disbelief, or double-checking (casual: 'honto?')." },
      { tag: "Starry Night", en: "The stars are so pretty.", vibe: "Summer camping or rooftop stargazing romance." },
    ],
  },

  // ===== MA-row =====
  ma: {
    whaleTip: "'Matte!' (Wait!) and 'maji?!' (Seriously?!) are anime essentials!",
    lines: [
      { tag: "Dramatic Chase", en: "Wait! Don't go!", vibe: "Classic train-platform farewell scene." },
      { tag: "Youth Slang", en: "Wait, seriously?!", vibe: "Everyday casual shock, just like 'no way?!' or 'for real?!'." },
    ],
  },
  mi: {
    whaleTip: "'Minna' (everyone) and 'mite!' (look!) bring huge team energy!",
    lines: [
      { tag: "Team Spirit", en: "Thank you, everyone!", vibe: "Spoken after a big victory, concert encore, or finale." },
      { tag: "Daily Joy", en: "Look, look! It's the ocean!", vibe: "Excitedly grabbing a friend when the seaside train reveals the sea." },
    ],
  },
  mu: {
    whaleTip: "'Muri!' (No way / impossible!) is the go-to comedy panic word!",
    lines: [
      { tag: "Comedy Panic", en: "Nope, nope, totally impossible!", vibe: "Waving both hands frantically when pushed onstage or spooked." },
      { tag: "Storytelling", en: "I used to live here long ago.", vibe: "Also opens fairy tales with 'mukashi mukashi' (once upon a time)." },
    ],
  },
  me: {
    whaleTip: "'Mecha' (super) and 'me' (eyes)—remember 'め' has NO loop at the bottom!",
    lines: [
      { tag: "Casual Slang", en: "Super delicious!", vibe: "Young speakers love 'mecha / meccha' for 'crazy / super'." },
      { tag: "Daily Compliment", en: "Those glasses look great on you!", vibe: "Warm, natural way to compliment someone's style." },
    ],
  },
  mo: {
    whaleTip: "'Mou!' (Geez!) and 'moshi moshi' (Hello? on the phone) are drama classics!",
    lines: [
      { tag: "Phone Call", en: "Hello? Where are you right now?", vibe: "Every phone call in Japan begins with 'moshi moshi'." },
      { tag: "Playful Tease", en: "Geez, you dummy!", vibe: "Classic affectionate pout in romance anime." },
    ],
  },

  // ===== YA-row =====
  ya: {
    whaleTip: "'Yabai' (crazy good / oh no!) and 'yatta!' (I did it!) carry half of anime dialogue!",
    lines: [
      { tag: "Anime Slang", en: "Insane! This tastes way too good!", vibe: "'Yabai' means either 'uh oh' or 'amazing' depending on your tone!" },
      { tag: "Victory Cheer", en: "Woohoo! I passed!", vibe: "Fist-pump cheer for winning, clearing a level, or acing a test." },
    ],
  },
  yu: {
    whaleTip: "'Yume' (dream) and 'yukkuri' (slowly) are gentle, memorable favorites~",
    lines: [
      { tag: "Dream Chaser", en: "Never give up on your dreams!", vibe: "Core inspirational anthem in shonen and idol anime." },
      { tag: "Travel Lifesaver", en: "Please speak a little more slowly.", vibe: "Use this in Japan and locals will warmly slow right down for you." },
    ],
  },
  yo: {
    whaleTip: "'Yokatta!' (Thank goodness!) and 'yoroshiku!' (Nice to meet you!) are daily must-knows!",
    lines: [
      { tag: "First Meeting", en: "Nice to meet you / Please take care of me!", vibe: "Essential for new classes, jobs, and team intros." },
      { tag: "Big Relief", en: "Phew~ what a relief!", vibe: "Exhaling happily after good news or a close call." },
    ],
  },

  // ===== RA-row =====
  ra: {
    whaleTip: "Japanese has no English rolled 'r'—tap your tongue lightly once, halfway between 'l' and 'd'!",
    lines: [
      { tag: "Food Anime", en: "Let's go grab some ramen!", vibe: "The ultimate after-school or late-night hangout invite." },
      { tag: "Friendly Bye", en: "See you next week!", vibe: "Heard in weekly anime previews and parting with friends." },
    ],
  },
  ri: {
    whaleTip: "'Ryoukai!' (Roger that!) is nonstop in sci-fi, mystery, and gaming anime~",
    lines: [
      { tag: "Mission Comms", en: "Roger that! Leave it to me!", vibe: "Works in mecha cockpits AND texting friends 'got it!'." },
      { tag: "Daydreaming", en: "I really wanna go on a trip.", vibe: "Casual wish when planning holidays." },
    ],
  },
  ru: {
    whaleTip: "'る' curls into a little loop at the bottom—easy to tell apart from loopless 'ろ'!",
    lines: [
      { tag: "School / Game", en: "Let's play by the rules!", vibe: "Loanword 'ruuru' (rule) pops up everywhere in games and clubs." },
      { tag: "Cozy Home", en: "Thanks for watching the house.", vibe: "Warm line to a pet dog or family when returning home." },
    ],
  },
  re: {
    whaleTip: "'Renshuu' (practice) is the heartbeat of every sports anime!",
    lines: [
      { tag: "Sports Anime", en: "Let's give practice our all today too!", vibe: "Classic Haikyuu / Slam Dunk gym energy." },
      { tag: "Summer Cafe", en: "An iced lemon tea, please!", vibe: "Katakana 'remon' is everywhere on Japanese cafe menus." },
    ],
  },
  ro: {
    whaleTip: "'ろ' looks like the number 3 with no loop—think 'roku' (6) and 'robotto' (robot)!",
    lines: [
      { tag: "Sci-Fi Anime", en: "Whoa, what an awesome robot!", vibe: "Timeless Japanese mecha-anime vocabulary." },
      { tag: "Birthday Party", en: "Blow out the candles!", vibe: "Heartwarming birthday-cake scene with friends." },
    ],
  },

  // ===== WA-row & N =====
  wa: {
    whaleTip: "'Watashi' (I/me) and 'wakatta!' (Got it!) are day-one speaking staples!",
    lines: [
      { tag: "Daily Essential", en: "Got it! I'm heading over now!", vibe: "Natural casual reply when friends text you to hurry up." },
      { tag: "Self-Intro", en: "I am a student.", vibe: "Almost every learner's very first complete Japanese sentence." },
    ],
  },
  wo: {
    whaleTip: "'を' is pronounced 'o' and almost exclusively marks the direct object before a verb!",
    lines: [
      { tag: "Daily Chat", en: "I'm listening to music.", vibe: "Place the object (music) before 'を', and put the verb at the end." },
      { tag: "Restaurant", en: "Water, please.", vibe: "Master '[Noun] + をください' and ordering in Japan becomes effortless." },
    ],
  },
  n: {
    whaleTip: "'ん' never starts a word, yet gives words like 'raamen' and 'panda' their crisp full-beat rhythm!",
    lines: [
      { tag: "Casual Chat", en: "Yeah, sounds good!", vibe: "Friendly 'un' with friends feels much warmer than formal 'hai'." },
      { tag: "Daily Reaction", en: "Oh man, you scared me!", vibe: "Natural relief after a sudden jump scare." },
    ],
  },

  // ===== DAKUON & HANDAKUON (25) =====
  ga: {
    whaleTip: "'Ganbare!' (You got this!)—every single anime fan knows this cheer!",
    lines: [
      { tag: "Hype Cheer", en: "Do your best! I'm rooting for you!", vibe: "Ultimate encouragement before matches, exams, or stage shows." },
      { tag: "School Life", en: "Heading off to school.", vibe: "Everyday campus anime staple." },
    ],
  },
  gi: {
    whaleTip: "Drinking cold 'gyuunyuu' (milk) with a hand on your hip after hot springs is peak J-drama!",
    lines: [
      { tag: "Onsen Trip", en: "Post-bath ice-cold milk!", vibe: "Iconic Japanese bathhouse and hot-spring ritual." },
      { tag: "Band Anime", en: "Whoa, you can play guitar?", vibe: "Classic K-On! / Bocchi the Rock instrument word." },
    ],
  },
  gu: {
    whaleTip: "'Gussuri' (sound asleep) and 'gumi' (gummy candy) both have cute soft sounds~",
    lines: [
      { tag: "Konbini Snack", en: "These gummies are so good!", vibe: "Sharing new Japanese convenience-store fruit gummies." },
      { tag: "Cozy Morning", en: "I slept like a log!", vibe: "Stretching happily after sleeping in on the weekend." },
    ],
  },
  ge: {
    whaleTip: "'Genki?' (How are you?) and 'geemu' (games) both start with げ!",
    lines: [
      { tag: "Reunion", en: "Long time no see! Been doing well?", vibe: "Classic warm greeting when old friends reunite." },
      { tag: "Gamer Life", en: "Let's play games together!", vibe: "Standard after-school or weekend co-op invite." },
    ],
  },
  go: {
    whaleTip: "'Gomen ne' (sorry) and 'gohan' (meal/rice) are heard every single day!",
    lines: [
      { tag: "Casual Sorry", en: "Sorry, I'm running late!", vibe: "Warmer and closer with friends than formal 'sumimasen'." },
      { tag: "Cozy Home", en: "Dinner's ready~!", vibe: "Heartwarming call from the kitchen in slice-of-life shows." },
    ],
  },
  za: {
    whaleTip: "'Zannen!' (Bummer!) is perfect for close losses and missed gacha pulls!",
    lines: [
      { tag: "Daily Sigh", en: "Aww, what a shame!", vibe: "When you barely miss a claw-machine prize or limited dessert." },
      { tag: "Book Cafe", en: "This magazine is pretty fun.", vibe: "Flipping through magazines at a cozy cafe." },
    ],
  },
  ji: {
    whaleTip: "'Jikan' (time) and 'jitsu wa' (actually...) open up every honest heart-to-heart!",
    lines: [
      { tag: "Heart-to-Heart", en: "Actually, I've been meaning to tell you...", vibe: "Classic lead-in before revealing a secret or confession." },
      { tag: "Heads Up", en: "It's time already!", vibe: "Reminding friends when the train or event is starting." },
    ],
  },
  zu: {
    whaleTip: "'Zutto' (always / forever) is the crown jewel of Japanese love songs!",
    lines: [
      { tag: "Romance", en: "Let's stay together forever, okay?", vibe: "Top romantic promise in anime and ballads." },
      { tag: "Playful Tease", en: "Hey, no fair! That's sneaky!", vibe: "Playful pout when a friend snags the best bite first." },
    ],
  },
  ze: {
    whaleTip: "'Zettai' (definitely) and 'zenzen' (not at all) pack tons of emotional punch!",
    lines: [
      { tag: "Hero Vow", en: "I will never give up!", vibe: "Maximum determination adverb when the soundtrack kicks in." },
      { tag: "Warm Reassurance", en: "No problem at all!", vibe: "Generous, kind way to brush off someone's apology." },
    ],
  },
  zo: {
    whaleTip: "Adding '~zo!' at the end ('ikuzo / yaruzo') instantly doubles the hype!",
    lines: [
      { tag: "Fired Up", en: "Alright, let's do this!", vibe: "Pumping yourself up before diving into action." },
      { tag: "Zoo Visit", en: "Look, there's a huge elephant!", vibe: "'Zou-san' is also one of Japan's best-known nursery rhymes." },
    ],
  },
  da: {
    whaleTip: "'Daijoubu' (it's okay), 'dame' (no good), and 'daisuki' (love it!)—three vital words!",
    lines: [
      { tag: "Comfort", en: "It's okay, don't worry.", vibe: "The warmest all-purpose comfort line in healing anime." },
      { tag: "Confession", en: "I love you so much!", vibe: "Stronger, more direct confession than 'suki'." },
    ],
  },
  di: {
    whaleTip: "Sounds just like 'じ' (ji)—only appears in rare compound words where 'ち' voices into 'ぢ'!",
    lines: [
      { tag: "Anime Comedy", en: "Whoa, I got a nosebleed!", vibe: "Classic gag: 'hana' (nose) + 'chi' (blood) voices into 'hanaji' (ぢ)." },
      { tag: "Poetic Drama", en: "Everyday happiness close at hand.", vibe: "'Mi' + 'chika' voices into 'mijika' (みぢか)." },
    ],
  },
  du: {
    whaleTip: "Spot 'つづく' (To be continued...) at the end of an anime episode and you'll never forget づ!",
    lines: [
      { tag: "Episode Cliffhanger", en: "To be continued next episode!", vibe: "The famous corner caption right as the ending theme rolls!" },
      { tag: "Aha Moment", en: "I finally noticed!", vibe: "'Ki' + 'tsuku' voices into 'kizuku' (気づく, to realize)." },
    ],
  },
  de: {
    whaleTip: "'Demo' (but), 'desu' (polite ending), and 'densha' (train)—で is everywhere!",
    lines: [
      { tag: "Turning Point", en: "Still, I want to give it a try!", vibe: "Standing up for a dream despite doubts." },
      { tag: "Travel Phrase", en: "Let's take the train to Kamakura!", vibe: "'[Transport] + で' means traveling by that vehicle." },
    ],
  },
  do: {
    whaleTip: "'Douzo' (please go ahead) and 'doushita no?' (what's wrong?) are everyday gems!",
    lines: [
      { tag: "Caring Friend", en: "What's wrong? You look a bit down.", vibe: "Gentle check-in when you notice a friend has something on their mind." },
      { tag: "Hospitality", en: "Right this way, please!", vibe: "Warm welcome at every Japanese restaurant and hotel." },
    ],
  },
  ba: {
    whaleTip: "'Baka!' (dummy!) and 'baibai' (bye-bye!)—Anime 101!",
    lines: [
      { tag: "Tsundere Classic", en: "Dummy! What are you saying?!", vibe: "Iconic blushing comeback in rom-com anime." },
      { tag: "Casual Bye", en: "See ya, bye-bye!", vibe: "Relaxed, cheerful wave goodbye to friends." },
    ],
  },
  bi: {
    whaleTip: "'Bikkuri shita!' (You startled me!) pops up whenever someone gets surprised!",
    lines: [
      { tag: "Startled", en: "Whoa, you scared me!", vibe: "Instant reaction when someone taps your shoulder from behind." },
      { tag: "After Work", en: "Let's start with beer!", vibe: "The classic Japanese izakaya first-order phrase." },
    ],
  },
  bu: {
    whaleTip: "'Bukatsu' (school clubs) is the beating heart of Japanese youth anime!",
    lines: [
      { tag: "School Youth", en: "Let's head to club after school!", vibe: "Light music, basketball, archery—where every school story begins." },
      { tag: "Safe Arrival", en: "Made it here safe and sound!", vibe: "Messaging family or friends after arriving from a trip." },
    ],
  },
  be: {
    whaleTip: "Tsundere favorite 'betsu ni...' (not really...) + 'benkyou' (study)!",
    lines: [
      { tag: "Tsundere Classic", en: "I-It's not like I was worried about you!", vibe: "Says 'betsu ni' (nothing special), actually cares a ton." },
      { tag: "Study Buddy", en: "Let's study together!", vibe: "Inviting a friend to a library or cafe study session." },
    ],
  },
  bo: {
    whaleTip: "'Boku' is the friendly, gentle 'I' used by upbeat shonen protagonists!",
    lines: [
      { tag: "Shonen Hero", en: "Leave it to me!", vibe: "Softer and politer masculine 'I' compared to rugged 'ore'." },
      { tag: "Beach Trip", en: "That hat looks awesome on you!", vibe: "Complimenting a friend's summer outfit by the sea." },
    ],
  },
  pa: {
    whaleTip: "Add the tiny circle (handakuten) to turn 'ha' into crisp 'pa'—like 'pan' (bread) & 'paatii' (party)!",
    lines: [
      { tag: "Bakery Morning", en: "It's freshly baked bread!", vibe: "Warm Kiki's Delivery Service morning bakery vibes." },
      { tag: "Celebration", en: "Let's throw a party tonight!", vibe: "Victory celebrations, birthdays, and holiday nights." },
    ],
  },
  pi: {
    whaleTip: "'Pittari' (perfect fit) and 'pikapika' (sparkling) are super cute sound words!",
    lines: [
      { tag: "Shopping", en: "The size is a perfect fit!", vibe: "Great word when trying on clothes or picking the ideal gift." },
      { tag: "Music Anime", en: "The piano sounds so lovely.", vibe: "Dreamy after-school music room atmosphere." },
    ],
  },
  pu: {
    whaleTip: "'Purezento' (present) and 'puuru' (pool)—holidays and summer break covered!",
    lines: [
      { tag: "Gift Surprise", en: "Here you go—a present for you!", vibe: "Handing over a birthday gift or travel souvenir." },
      { tag: "Summer Episode", en: "Let's go to the pool over summer break!", vibe: "Essential sunny summer anime episode." },
    ],
  },
  pe: {
    whaleTip: "'Pekopeko' (starving) is Japan's cutest word for a growling stomach!",
    lines: [
      { tag: "Foodie Moment", en: "My stomach is totally starving~!", vibe: "Classic line while clutching a rumbling tummy." },
      { tag: "Classroom", en: "Could I borrow a pen for a sec?", vibe: "Super natural desk-neighbor school Japanese." },
    ],
  },
  po: {
    whaleTip: "'Pokapoka' (warm & cozy) feels like basking in spring sunshine!",
    lines: [
      { tag: "Spring Chill", en: "It's so warm and cozy today.", vibe: "Pure happiness lounging by a sunny window or park lawn." },
      { tag: "Daily Errand", en: "I dropped the letter in the mailbox.", vibe: "Iconic bright-red round Japanese postbox." },
    ],
  },

  // ===== YOON (33) =====
  kya: {
    whaleTip: "Remember: tiny 'ゃ' doesn't get its own beat—blend 'ki' + 'ya' into one crisp 'kya'!",
    lines: [
      { tag: "Camping Anime", en: "Let's go camping this weekend!", vibe: "Outdoor craze word 'kyanpu' (camp), beloved from Laid-Back Camp." },
      { tag: "Fangirl Cheer", en: "Kyaa! So cool!", vibe: "Excited squeal when an idol appears onstage or something thrilling happens." },
    ],
  },
  kyu: {
    whaleTip: "'Kyuu ni' (suddenly) and 'kyuukei' (a break) come up in school and office life alike!",
    lines: [
      { tag: "Study Break", en: "Let's take a quick break!", vibe: "Calling time-out to stretch during study or work." },
      { tag: "Sudden Rain", en: "It suddenly started raining!", vibe: "Classic setup for sharing an umbrella in anime." },
    ],
  },
  kyo: {
    whaleTip: "You'll say 'kyou' (today) literally every single day!",
    lines: [
      { tag: "Morning Pep", en: "Let's make today a great day too!", vibe: "Upbeat morning mantra when throwing open the curtains." },
      { tag: "Japan Travel", en: "I want to take a trip to Kyoto.", vibe: "Both 'Kyouto' and 'Toukyou' feature きょ!" },
    ],
  },
  sha: {
    whaleTip: "'Shashin' (photo) is essential on every trip!",
    lines: [
      { tag: "Travel Snap", en: "Let's take a photo together!", vibe: "Grabbing friends for a group selfie by the Kamakura coast." },
      { tag: "Hangout", en: "Let's chat for a bit!", vibe: "Cozy afternoon cafe catch-up with friends." },
    ],
  },
  shu: {
    whaleTip: "'Shumi' (hobby) is the #1 icebreaker when meeting new friends!",
    lines: [
      { tag: "Self-Intro", en: "My hobby is watching anime.", vibe: "Instant conversation starter with Japanese peers." },
      { tag: "Weekend Plans", en: "What are you up to this weekend?", vibe: "Classic Friday afternoon hangout question." },
    ],
  },
  sho: {
    whaleTip: "'Issho ni' (together) is one of the warmest everyday Japanese words!",
    lines: [
      { tag: "Team Pep", en: "Let's do our best together!", vibe: "Heartwarming encouragement to push forward side by side." },
      { tag: "School Study", en: "I'll be waiting at the library.", vibe: "Classic after-school study date invite." },
    ],
  },
  cha: {
    whaleTip: "'Ocha' (tea), 'chansu' (chance!), and the affectionate suffix '~chan'!",
    lines: [
      { tag: "Sports Clutch", en: "Now's our chance!", vibe: "Electric shout during a match point or counterattack." },
      { tag: "Casual Invite", en: "Wanna grab some tea (or a drink)?", vibe: "Casual way to invite someone to sit and chat—coffee or soda counts too!" },
    ],
  },
  chu: {
    whaleTip: "'Chuu-i' (caution) appears on train announcements and signs everywhere!",
    lines: [
      { tag: "Self-Intro", en: "I'm from China!", vibe: "Handy template: '[Country] + から来ました' = I came from..." },
      { tag: "Daily Alert", en: "Please watch your step.", vibe: "Heard constantly on Japanese train platforms and escalators." },
    ],
  },
  cho: {
    whaleTip: "'Chotto!' (wait / a little) will become your #1 most-used word in week one!",
    lines: [
      { tag: "Daily Essential", en: "Hey wait, hear me out!", vibe: "Stops people, shows surprise, or softens requests." },
      { tag: "Youth Slang", en: "I'm super happy!", vibe: "'Chou~' is young Japanese slang for 'mega / super~'." },
    ],
  },
  nya: {
    whaleTip: "In Japan, cats don't say 'meow'—they say 'nyaa' or 'nyan'!",
    lines: [
      { tag: "Cat Lover", en: "It's meowing 'nyaa'!", vibe: "Japanese cat sound and classic anime cat-ear catchphrase." },
      { tag: "Cute Catchphrase", en: "Nice to meet you, nya!", vibe: "Adding 'nyan' to the end instantly brings anime mascot charm." },
    ],
  },
  nyu: {
    whaleTip: "'Nyuusu' (news) and 'nyuugaku' (school entrance) both use にゅ!",
    lines: [
      { tag: "Morning Chat", en: "Did you catch today's news?", vibe: "Everyday breakfast-table conversation." },
      { tag: "Spring Campus", en: "Congrats on starting school!", vibe: "Classic April cherry-blossom entrance ceremony wish." },
    ],
  },
  nyo: {
    whaleTip: "にょ is rare—anchor it with the adorable sound word 'nyokinyoki' (sprouting right up)!",
    lines: [
      { tag: "Nature Sound", en: "Bamboo shoots are sprouting right up!", vibe: "Vivid Japanese mimetic word for things popping out of the ground." },
      { tag: "Game / Cute", en: "It's wiggling and slithering along.", vibe: "Playful sound word for long wiggly creatures." },
    ],
  },
  hya: {
    whaleTip: "'Hyaku' (100)—you'll hear it nonstop at Japanese 100-yen shops!",
    lines: [
      { tag: "Shopping", en: "Is this only 100 yen?", vibe: "Classic price question at Daiso, markets, and snack stands." },
      { tag: "Exam Win", en: "I scored a perfect 100!", vibe: "Happily waving a top-score test paper." },
    ],
  },
  hyu: {
    whaleTip: "Hear the wind whistle 'hyuu~'—the sound itself paints the picture!",
    lines: [
      { tag: "Wind Sound", en: "The wind is whistling past.", vibe: "Classic manga sound effect for ocean breezes or autumn gusts." },
      { tag: "Playful Whistle", en: "Whew~ looking sharp!", vibe: "Playful whistle teasing a cool friend or cute couple." },
    ],
  },
  hyo: {
    whaleTip: "'Hyoujou' (expression) and 'hyotto shite...' (could it be...?) are drama gold!",
    lines: [
      { tag: "Teasing", en: "Wait... could you be blushing?", vibe: "Classic playful tease when catching someone's secret feelings." },
      { tag: "Warm Moment", en: "That's a really nice expression.", vibe: "Complimenting a genuine, relieved, or confident smile." },
    ],
  },
  mya: {
    whaleTip: "'Myaku' (pulse)—think of a racing heartbeat!",
    lines: [
      { tag: "Doki-Doki", en: "My pulse is racing faster...", vibe: "Classic nervous or heart-pounding romance moment." },
      { tag: "Travel View", en: "You can see the mountain range!", vibe: "'Sanmyaku' (mountain range) when gazing out from a lookout." },
    ],
  },
  myu: {
    whaleTip: "'Myuujikku' (music) and 'myuujiamu' (museum) come straight from English!",
    lines: [
      { tag: "Daily Hobby", en: "Listening to my favorite music.", vibe: "Spotted daily in playlists and music apps." },
      { tag: "Weekend Date", en: "Let's visit the seaside museum!", vibe: "Stylish coastal weekend outing invite." },
    ],
  },
  myo: {
    whaleTip: "'Myouji' (last name)—switching from last name to first name is a HUGE anime milestone!",
    lines: [
      { tag: "Romance Level-Up", en: "Don't call me by my last name—call me by my first name.", vibe: "The ultimate relationship-upgrade line in Japanese anime!" },
      { tag: "Mystery", en: "Something feels strange here...", vibe: "Detective muttering when a clue feels off." },
    ],
  },
  rya: {
    whaleTip: "'Ryakugo' (abbreviation)—Japanese loves shortening words like 'sumaho' (smartphone)!",
    lines: [
      { tag: "Daily Q&A", en: "What is that short for?", vibe: "Super handy question whenever you hear new Japanese slang!" },
      { tag: "Strategy Game", en: "Nice strategy!", vibe: "'Senryaku' (strategy) shows up constantly in games and mind-battle anime." },
    ],
  },
  ryu: {
    whaleTip: "'Ryuugaku' (study abroad) and 'ryuu' (dragon) both sound like りゅう!",
    lines: [
      { tag: "Big Dream", en: "I want to study abroad in Japan!", vibe: "A shining goal for Japanese learners worldwide." },
      { tag: "Fantasy", en: "There's a dragon flying in the sky!", vibe: "Magical Spirited Away dragon imagery." },
    ],
  },
  ryo: {
    whaleTip: "'Ryokou' (travel) and 'ryouri' (cooking)—two of life's greatest joys!",
    lines: [
      { tag: "Vacation Goal", en: "I want to travel to Japan this summer!", vibe: "One of the best motivations for learning Japanese." },
      { tag: "Food Praise", en: "This dish is out of this world!", vibe: "Top compliment for a chef or home-cooked meal." },
    ],
  },
  gya: {
    whaleTip: "'Gyaku' (opposite) and 'gyararii' (gallery) both start with ぎゃ!",
    lines: [
      { tag: "Navigation Oops", en: "Oops, we're going the wrong way!", vibe: "Every traveler's realest moment boarding the wrong train direction." },
      { tag: "Comedy", en: "That pun is way too cold~!", vibe: "Groaning at a friend's dad joke ('gyagu' = gag)." },
    ],
  },
  gyu: {
    whaleTip: "'Gyuudon' (beef bowl) and a tight hug 'gyu!' both use ぎゅ!",
    lines: [
      { tag: "Warm Hug", en: "Gave a big tight hug.", vibe: "'Gyu' is the cozy mimetic word for squeezing or hugging tight." },
      { tag: "Local Eats", en: "One regular beef bowl, please!", vibe: "Order like a local at Yoshinoya or Matsuya." },
    ],
  },
  gyo: {
    whaleTip: "Ramen's ultimate sidekick: 'gyouza' (pan-fried dumplings)!",
    lines: [
      { tag: "Ramen Shop", en: "Ramen and gyoza, please!", vibe: "The undefeated golden combo at Japanese ramen shops." },
      { tag: "Food Line", en: "Whoa, what a massive line!", vibe: "Spotting a huge queue ('gyouretsu') outside a famous shop or con." },
    ],
  },
  ja: {
    whaleTip: "'Jaa ne!' (See ya!) is the #1 most-used goodbye in anime!",
    lines: [
      { tag: "Daily Bye", en: "See ya, catch you tomorrow!", vibe: "What friends say every day after school or hangouts." },
      { tag: "Topic Switch", en: "Well then, shall we head out soon?", vibe: "Starting a sentence with 'jaa' works just like 'Well then...'." },
    ],
  },
  ju: {
    whaleTip: "'Junbi' (ready/prep) and 'juusu' (juice) are super practical!",
    lines: [
      { tag: "Ready Check", en: "Are you all ready?", vibe: "Checking with teammates before a trip, show, or match." },
      { tag: "Summer Drink", en: "An ice-cold orange juice!", vibe: "Everyday vending-machine and convenience-store favorite." },
    ],
  },
  jo: {
    whaleTip: "'Jouzu!' (You're so good!)—get ready to hear this when you speak Japanese in Japan!",
    lines: [
      { tag: "Kind Praise", en: "Your Japanese is so good!", vibe: "The warmest compliment locals give learners—time to practice a humble smile~" },
      { tag: "J-Drama Banter", en: "You're joking, right?", vibe: "'Joudan' (joke) is super common in playful banter." },
    ],
  },
  bya: {
    whaleTip: "Remember 'sanbyaku' (300)—a classic shopping sound shift!",
    lines: [
      { tag: "Shopping", en: "That comes to 300 yen in total.", vibe: "300 shifts to 'sanbyaku' (not sanhyaku)—super useful at checkout!" },
      { tag: "Poetic", en: "It looks like a white-night sky.", vibe: "'Byakuya' (midnight sun / white night) from literary dramas." },
    ],
  },
  byu: {
    whaleTip: "'Debyuu' (debut) and 'ooshan byuu' (ocean view) both feature びゅ!",
    lines: [
      { tag: "Idol Anime", en: "It's finally debut day!", vibe: "The dream milestone in idol and band stories." },
      { tag: "Seaside Hotel", en: "Whoa, it's an ocean-view room!", vibe: "Opening the curtains in Okinawa or Kamakura to pure blue sea." },
    ],
  },
  byo: {
    whaleTip: "'Byouin' (hospital) and 'ato 3 byou' (3 seconds left!) countdown!",
    lines: [
      { tag: "Countdown", en: "3 seconds left! 3, 2, 1!", vibe: "New Year's Eve, fireworks launch, or buzzer-beater tension." },
      { tag: "Caring Tip", en: "You'd better see a doctor soon.", vibe: "Watch the long vowel: 'byouin' (hospital) vs 'biyouin' (hair salon)!" },
    ],
  },
  pya: {
    whaleTip: "'Roppyaku' (600) and 'happyaku' (800)—master these price sound shifts!",
    lines: [
      { tag: "Ramen Price", en: "The ramen is 800 yen.", vibe: "Classic price for a bowl of ramen in Japan: 800 yen = happyaku-en!" },
      { tag: "Checkout", en: "Your total is 600 yen.", vibe: "600 becomes 'roppyaku'—nail this and checkout prices click instantly!" },
    ],
  },
  pyu: {
    whaleTip: "'Konpyuutaa' (computer) and the whoosh sound 'pyuu~'!",
    lines: [
      { tag: "Anime SFX", en: "Dashed off in a flash!", vibe: "Zippy sound word for sprinting fast or gusts of wind." },
      { tag: "Tech Life", en: "I love computers.", vibe: "Japanese katakana reading of 'computer'." },
    ],
  },
  pyo: {
    whaleTip: "Bunnies hop 'pyon-pyon'—the sound itself literally bounces!",
    lines: [
      { tag: "Cute Mimetic", en: "The bunny is hopping pyon-pyon!", vibe: "Bouncy, adorable Japanese sound word that matches its meaning." },
      { tag: "Pure Joy", en: "I'm so happy I could jump for joy!", vibe: "Cute way to express being over the moon about good news." },
    ],
  },
};

export function getEnKanaScene(romaji: string): EnKanaSceneData | undefined {
  return EN_KANA_SCENES[romaji];
}
