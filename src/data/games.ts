import { GameMeta, GameSlug } from '../types';

export const GAMES: GameMeta[] = [
  {
    id: 3,
    slug: 'udrzitelnost',
    name: {
      en: 'Sustainability',
      hi: 'स्थिरता (सस्टेनेबिलिटी)',
      mr: 'शाश्वतता (सस्टेनेबिलिटी)',
    },
    subtitle: {
      en: 'Sort the waste',
      hi: 'कचरा सही डिब्बे में डालें',
      mr: 'कचरा योग्य डब्यात टाका',
    },
    about: {
      en: 'High-adrenaline waste sorting with a robotic arm. For every bin you empty, you’ll earn new eco-friendly features for your factory.',
      hi: 'रोबोटिक आर्म की मदद से बेल्ट से आते कचरे को सही डिब्बे में छांटें। हर भरे डिब्बे से आपकी फैक्ट्री और हरी-भरी होगी!',
      mr: 'रोबोटिक आर्मच्या मदतीने बेल्टवरून येणारा कचरा योग्य डब्यात वेगळा करा. प्रत्येक भरलेल्या डब्यामुळे तुमची फॅक्टरी अधिक हिरवीगार होईल!',
    },
    onepagerLead: {
      en: 'Sustainability in manufacturing starts with proper waste sorting and reducing the environmental footprint of every workstation.',
      hi: 'उत्पादन में स्थिरता सही कचरा छंटाई और हर कार्यस्थल के पर्यावरणीय प्रभाव को कम करने से शुरू होती है।',
      mr: 'उत्पादनातील शाश्वतता योग्य कचरा वर्गीकरण आणि प्रत्येक कार्यस्थळाचा पर्यावरणीय प्रभाव कमी करण्यापासून सुरू होते.',
    },
    onepagerBody: {
      en: [
        'Help the robotic arm sort items off the moving conveyor belt into five color-coded bins: electronics, bio waste, glass, plastic, and paper.',
        'Every emptied bin unlocks new eco-friendly features for your factory — a green roof, trees, bushes, wind turbines, and solar panels.',
        'Build the longest streak possible without mistakes so no recyclable material drops into mixed waste!',
      ],
      hi: [
        'चलती कन्वेयर बेल्ट से आइटम उठाकर 5 रंगीन डिब्बों में डालें: ई-वेस्ट, बायो, कांच, प्लास्टिक और कागज़।',
        'हर डिब्बा पूरा होने पर फैक्ट्री में हरे-भरे पेड़, विंड टरबाइन और सोलर पैनल अनलॉक होते हैं।',
        'बिना गलती के लगातार सही छंटाई करें ताकि कीमती रीसायकल सामग्री बर्बाद न हो!',
      ],
      mr: [
        'फिरत्या कन्व्हेयर बेल्टवरील वस्तू उचलून 5 रंगीत डब्यांत टाका: ई-वेस्ट, बायो, काच, प्लास्टिक आणि कागद.',
        'प्रत्येक डबा भरून रिकामा झाल्यावर फॅक्टरीवर हिरवळ, झाडे, पवनचक्क्या आणि सौर पॅनेल मिळतात.',
        'न चुकता सलग अचूक वर्गीकरण करा जेणेकरून कोणताही पुनर्वापरयोग्य माल वाया जाणार नाही!',
      ],
    },
    onepagerTip: {
      en: 'Tap an item on the belt, then tap the matching bin (or press keys 1–5). Long streaks multiply points!',
      hi: 'बेल्ट पर किसी आइटम पर टैप करें और फिर सही रंग के डिब्बे (या कुंजी 1–5) पर टैप करें!',
      mr: 'बेल्टवरील वस्तूवर टॅप करा आणि नंतर जुळणाऱ्या डब्यावर (किंवा 1–5 की) टॅप करा!',
    },
    methodTitle: {
      en: 'GreenFuture & Sustainability at ŠKODA AUTO',
      hi: 'ŠKODA AUTO में GreenFuture और स्थिरता',
      mr: 'ŠKODA AUTO मधील GreenFuture आणि शाश्वतता',
    },
    methodSummary: {
      en: [
        'The GreenFuture strategy connects ecology with daily shop-floor operations: waste minimization, material recycling, energy savings, and biodiversity.',
        'Sorting accurately right on the line keeps materials in the circular economy and lowers CO₂ emissions.',
      ],
      hi: [
        'GreenFuture रणनीति शॉप-फ्लोर पर कचरा कम करने, रीसाइक्लिंग और ऊर्जा बचत को दैनिक काम से जोड़ती है।',
        'लाइन पर सही छंटाई सामग्री को दोबारा उपयोग में लाती है और CO₂ कम करती है।',
      ],
      mr: [
        'GreenFuture धोरण शॉप-फ्लोरवरील दैनंदिन कामात कचरा कपात, पुनर्वापर आणि ऊर्जा बचत जोडते.',
        'लाईनवर केलेले अचूक वर्गीकरण साहित्य पुन्हा वापरात आणते आणि CO₂ कमी करते.',
      ],
    },
    methodDuration: '2:28',
  },
  {
    id: 50,
    slug: 'ergonomie',
    name: {
      en: 'Ergonomics',
      hi: 'एर्गोनॉमिक्स (कार्य-सुविधा)',
      mr: 'अर्गोनॉमिक्स (कार्य-सोय)',
    },
    subtitle: {
      en: 'Maintain ergonomics',
      hi: 'सही पोश्चर व भार संतुलन',
      mr: 'योग्य स्थिती व भार संतुलन',
    },
    about: {
      en: 'Help two colleagues Vikram and Ananya adjust workstations, balance tray loads, and fix lighting, noise & heat alerts across 3 shifts.',
      hi: '3 शिफ्ट में Vikram और Ananya की मदद करें — सही वजन बांटें, कुर्सी-मॉनिटर सेट करें और कार्यस्थल को सुरक्षित बनाएं।',
      mr: '3 शिफ्टमध्ये Vikram आणि Ananya यांना मदत करा — वजन समतोल करा, खुर्ची-मॉनिटर जुळवा आणि कार्यस्थळ सुरक्षित ठेवा.',
    },
    onepagerLead: {
      en: 'An ergonomic workstation protects health, reduces fatigue, and improves work quality across the entire shift.',
      hi: 'सही एर्गोनॉमिक कार्यस्थल स्वास्थ्य बचाता है, थकान कम करता है और काम की गुणवत्ता बढ़ाता है।',
      mr: 'योग्य अर्गोनॉमिक कार्यस्थळ आरोग्याचे रक्षण करते, थकवा कमी करते आणि कामाची गुणवत्ता वाढवते.',
    },
    onepagerBody: {
      en: [
        'Guide Vikram and Ananya through three shifts along the assembly line and complete tasks across eight workstations.',
        'Balance parts under the 4 kg tray limit, guide the manipulator smoothly, adjust chair and monitor zones, stretch, and clear reach zones.',
        'Respond fast to workplace environment alerts — lighting, noise, and temperature.',
      ],
      hi: [
        'दोनों सहकर्मियों के 8 कार्यस्थलों पर सही पोश्चर, कुर्सी ऊँचाई, मॉनिटर लेवल और ट्रे वजन (< 4 किग्रा) संतुलित करें।',
        'दोनों कार्ड एक साथ संभालें और रोशनी, शोर या तापमान की चेतावनी आते ही तुरंत ठीक करें।',
        'जितनी तेज़ी से सभी 3 शिफ्ट पूरी करेंगे, उतना ज़्यादा स्कोर मिलेगा!',
      ],
      mr: [
        'दोन्ही सहकाऱ्यांच्या 8 स्थानकांवर योग्य स्थिती, खुर्चीची उंची, मॉनिटर पातळी आणि ट्रे वजन (< 4 किलो) संतुलित करा.',
        'दोन्ही बाजूंकडे लक्ष ठेवा आणि प्रकाश, आवाज किंवा तापमानाचा अलर्ट आल्यास त्वरित दुरुस्त करा.',
        'जितक्या लवकर सर्व 3 शिफ्ट पूर्ण कराल तितके अधिक गुण मिळतील!',
      ],
    },
    onepagerTip: {
      en: 'Keep an eye on both Vikram & Ananya panels! Tap flashing environmental alerts at the top right away.',
      hi: 'Vikram और Ananya दोनों पैनल पर ध्यान दें! ऊपर चमकती पर्यावरण चेतावनी पर तुरंत टैप करें।',
      mr: 'Vikram आणि Ananya दोन्ही पॅनेलकडे लक्ष द्या! वर चमकणाऱ्या पर्यावरण अलर्टवर लगेच टॅप करा.',
    },
    methodTitle: {
      en: 'Ergonomics in Production System 2.0',
      hi: 'Production System 2.0 में एर्गोनॉमिक्स',
      mr: 'Production System 2.0 मधील अर्गोनॉमिक्स',
    },
    methodSummary: {
      en: [
        'Ergonomics adapts the workstation to the person—not the other way around, covering weight limits, posture, tools, lighting, and acoustics.',
        'Preventing strain boosts both safety and team well-being.',
      ],
      hi: [
        'एर्गोनॉमिक्स कार्यस्थल को इंसान की सुविधा के अनुसार ढालता है — वजन सीमा, सही बैठने/खड़े होने की स्थिति और आरामदायक रोशनी।',
        'शारीरिक तनाव से बचाव सुरक्षा और टीम की कार्यक्षमता दोनों बढ़ाता है।',
      ],
      mr: [
        'अर्गोनॉमिक्स कार्यस्थळाला कामगाराच्या सोयीप्रमाणे घडवते — वजन मर्यादा, योग्य स्थिती, प्रकाश आणि तापमान.',
        'ताण टाळल्यामुळे सुरक्षितता आणि कामाची कार्यक्षमता दोन्ही वाढतात.',
      ],
    },
    methodDuration: '2:14',
  },
  {
    id: 36,
    slug: 'standardizace',
    name: {
      en: 'Standardized Work',
      hi: 'स्टैंडर्डाइज्ड वर्क (मानकीकृत कार्य)',
      mr: 'स्टँडर्डाईज्ड वर्क (मानकीकृत काम)',
    },
    subtitle: {
      en: 'Keep the rhythm',
      hi: 'सही टैक्ट और लय बनाए रखें',
      mr: 'योग्य टॅक्ट आणि लय राखा',
    },
    about: {
      en: 'Stay in rhythm as operations arrive at the dashed takt line across 1 to 3 assembly belts using taps and directional swipes.',
      hi: 'डैश लाइन पर आने वाले हर टास्क को सही लय (टैक्ट) में पूरा करें — टैप और स्वाइप से 1 से 3 बेल्ट तक संभालें।',
      mr: 'डॅश लाईनवर येणारे प्रत्येक काम अचूक लयीत (टॅक्ट) पूर्ण करा — टॅप आणि स्वाइप करून 1 ते 3 बेल्ट सांभाळा.',
    },
    onepagerLead: {
      en: 'Standardized Work is the foundation of stable quality and a predictable production takt.',
      hi: 'मानकीकृत कार्य स्थिर गुणवत्ता और तय उत्पादन गति (टैक्ट) की नींव है।',
      mr: 'मानकीकृत काम हे स्थिर गुणवत्ता आणि निश्चित उत्पादन वेगाचा (टॅक्ट) पाया आहे.',
    },
    onepagerBody: {
      en: [
        'Execute each operation right as it crosses the dashed takt line: green circle = Tap, purple double circle = Double-tap, arrows = directional swipe.',
        'Start on 1 belt (Station 1) and progress to 2 and 3 parallel stations simultaneously.',
        'Missing an operation costs one of your 3 lives, while hitting accurately builds your combo multiplier.',
      ],
      hi: [
        'जब टाइल नीचे डैश वाली लाइन पर पहुँचे तभी एक्शन लें: हरा गोला = टैप, बैंगनी डबल = दो बार टैप, तीर = उस दिशा में स्वाइप।',
        'स्टेशन 1 से शुरू होकर धीरे-धीरे 2 और 3 बेल्ट एक साथ चलाने का अभ्यास करें।',
        'चूक होने पर जीवन कम होता है, जबकि सटीक टाइमिंग कॉम्बो स्कोर बढ़ाती है!',
      ],
      mr: [
        'जेव्हा टाइल खालच्या डॅश लाईनवर येते तेव्हाच कृती करा: हिरवे वर्तुळ = टॅप, जांभळे डबल = दोनदा टॅप, बाण = त्या दिशेने स्वाइप.',
        'स्टेशन 1 पासून सुरू करून हळूहळू 2 आणि 3 बेल्ट एकाच वेळी सांभाळा.',
        'चूक झाल्यास लाइफ कमी होते, तर अचूक टायमिंगमुळे कॉम्बो गुण वाढतात!',
      ],
    },
    onepagerTip: {
      en: 'Tap/swipe right on the belt, or use Space / Enter / Arrow keys on keyboard!',
      hi: 'स्क्रीन पर सीधे टैप/स्वाइप करें, या कीबोर्ड पर Space / Enter / Arrow कुंजियाँ दबाएं!',
      mr: 'स्क्रीनवर थेट टॅप/स्वाइप करा, किंवा कीबोर्डवरील Space / Enter / Arrow की वापरा!',
    },
    methodTitle: {
      en: 'Takt Time, Work Sequence & Standard WIP',
      hi: 'टैक्ट टाइम, कार्य क्रम और मानक स्टॉक',
      mr: 'टॅक्ट टाइम, कामाचा क्रम आणि मानक साठा',
    },
    methodSummary: {
      en: [
        'Standardized Work defines the best-known method right now: takt time, exact sequence of steps, and standard WIP.',
        'Continuous improvement (Kaizen) is only possible when built upon a stable standard.',
      ],
      hi: [
        'मानकीकृत कार्य अभी तक की सबसे बेहतर प्रक्रिया तय करता है: टैक्ट टाइम, तय कदम और मानक कार्य-प्रवाह।',
        'लगातार सुधार (Kaizen) केवल एक मजबूत मानक पर ही टिकता है।',
      ],
      mr: [
        'मानकीकृत काम सध्याची सर्वोत्तम कार्यपद्धती ठरवते: टॅक्ट टाइम, अचूक पायऱ्या आणि मानक प्रवाह.',
        'सातत्यपूर्ण सुधारणा (Kaizen) फक्त स्थिर मानकावरच उभी राहते.',
      ],
    },
    methodDuration: '1:58',
  },
  {
    id: 15,
    slug: 'tym',
    name: {
      en: 'Team: Evolution',
      hi: 'टीम: विकास यात्रा (1925–2040)',
      mr: 'टीम: उत्क्रांती (1925–2040)',
    },
    subtitle: {
      en: 'Build your team',
      hi: 'अपनी टीम और टूल्स इकट्ठा करें',
      mr: 'तुमची टीम आणि साधने गोळा करा',
    },
    about: {
      en: 'Drive through three eras of Škoda (1925, 2026, 2040). Collect colored tools on the road, watch matching roadside teammates glow in that color, and steer beside them on both sides to deliver tools!',
      hi: 'Škoda के तीन युगों (1925, 2026, 2040) में कार चलाएं — सड़क से रंगीन टूल इकट्ठा करें, किनारे चमकते हुए टीम सदस्यों को पहचानें और उनके पास जाकर टूल डिलीवर करें!',
      mr: 'Škoda च्या तीन युगांतून (1925, 2026, 2040) गाडी चालवा — रस्त्यावरून रंगीत साधने उचला, बाजूला चमकणाऱ्या सहकाऱ्यांना ओळखून त्यांच्याजवळ जाऊन साधन द्या!',
    },
    onepagerLead: {
      en: 'A team’s strength comes from delivering the right tools to every specialist along the line across time.',
      hi: 'एक मजबूत टीम की ताकत हर विशेषज्ञ तक सही समय पर सही औज़ार पहुँचाने और मिलकर आगे बढ़ने में है।',
      mr: 'टीमची ताकद प्रत्येक सहकाऱ्यापर्यंत योग्य वेळी योग्य साधने पोहोचवून एकत्र पुढे जाण्यात असते.',
    },
    onepagerBody: {
      en: [
        'Drive through three eras: 1925 (History), 2026 (Present), and 2040 (Future).',
        'Collect color-coded 3D tools on the highway. Teammates standing on both left and right roadsides ONLY glow in that color when your car is carrying their required tool.',
        'Steer next to glowing roadside workers on the left or right curb to deliver tools until all 5 roles reach 2/2, then launch into the future!',
      ],
      hi: [
        'इतिहास (1925), वर्तमान (2026) और भविष्य (2040) के तीन युग पार करें।',
        'सड़क से रंगीन 3D टूल उठाएं — दोनों किनारों पर खड़े टीम सदस्य केवल तभी चमकेंगे जब आपके पास उनका टूल होगा।',
        'चमकते हुए बाएँ या दाएँ सदस्य के बगल में गाड़ी चलाकर सभी 5 रोल को 2/2 टूल दें और भविष्य की उड़ान भरें!',
      ],
      mr: [
        'इतिहास (1925), वर्तमान (2026) आणि भविष्य (2040) या तीन युगांतून प्रवास करा.',
        'रस्त्यावरून रंगीत 3D साधने गोळा करा — तुमच्याकडे त्यांचे साधन असल्यासच दोन्ही बाजूचे सहकारी त्याच रंगात चमकतील.',
        'चमकणाऱ्या डाव्या किंवा उजव्या सहकाऱ्याजवळ जाऊन सर्व 5 भूमिकांना 2/2 साधने द्या आणि भविष्यात झेप घ्या!',
      ],
    },
    onepagerTip: {
      en: 'Tap left/right side of the road or press Left/Right arrow keys to steer!',
      hi: 'सड़क के बाएँ या दाएँ हिस्से पर टैप करें या कीबोर्ड की Left/Right कुंजी से गाड़ी मोड़ें!',
      mr: 'रस्त्याच्या डाव्या/उजव्या बाजूला टॅप करा किंवा कीबोर्डवरील डावा/उजवा बाण वापरा!',
    },
    methodTitle: {
      en: 'Teamwork & Role Evolution',
      hi: 'टीमवर्क और भूमिकाओं का विकास',
      mr: 'टीमवर्क आणि भूमिकांची उत्क्रांती',
    },
    methodSummary: {
      en: [
        'From classic craftsmanship to modern mechatronics and AI experts, shop-floor success depends on cross-functional teamwork.',
        'Proper onboarding helps every member thrive as technologies evolve.',
      ],
      hi: [
        'पारंपरिक कारीगरी से लेकर आधुनिक रोबोटिक्स और AI विशेषज्ञों तक, हर सफलता टीम वर्क पर निर्भर करती है।',
        'सही ऑनबोर्डिंग और सहयोग से हर सदस्य नई तकनीक के साथ आगे बढ़ता है।',
      ],
      mr: [
        'पारंपरिक कारागिरीपासून आधुनिक रोबोटिक्स आणि AI तज्ञांपर्यंत, यश संपूर्ण टीमच्या एकजुटीवर अवलंबून असते.',
        'योग्य ऑनबोर्डिंगमुळे प्रत्येक सदस्य नवीन तंत्रज्ञानासह प्रगती करतो.',
      ],
    },
    methodDuration: '2:05',
  },
  {
    id: 7,
    slug: 'vizualizace',
    name: {
      en: 'Visualization',
      hi: 'विज़ुअलाइज़ेशन (दृश्य प्रबंधन)',
      mr: 'व्हिज्युअलायझेशन (दृश्य व्यवस्थापन)',
    },
    subtitle: {
      en: 'Guide the supply train',
      hi: 'सप्लाई ट्रेन को सही रास्ता दिखाएं',
      mr: 'सप्लाय ट्रेनला योग्य मार्ग दाखवा',
    },
    about: {
      en: 'Rotate junction arrows and toggle traffic lights to steer the supply train safely, collect 25 stars, and dodge patrolling forklifts.',
      hi: 'जंक्शन तीर घुमाकर और ट्रैफिक लाइट बदलकर लाल सप्लाई ट्रेन को सुरक्षित चलाएं, 25 सितारे बटोरें और फोर्कलिफ्ट से बचें!',
      mr: 'जंक्शन बाण फिरवून आणि सिग्नल बदलून लाल सप्लाय ट्रेन सुरक्षित न्या, 25 तारे गोळा करा आणि फोर्कलिफ्ट टाळा!',
    },
    onepagerLead: {
      en: 'Visual management makes material flow status clear at a single glance without guesswork.',
      hi: 'विज़ुअल मैनेजमेंट एक ही नज़र में दिखा देता है कि मटेरियल फ्लो सही चल रहा है या कहीं रुकावट है।',
      mr: 'व्हिज्युअल मॅनेजमेंट एका नजरेत मटेरियल फ्लोची स्थिती स्पष्टपणे दाखवते.',
    },
    onepagerBody: {
      en: [
        'Tap junction arrows to rotate train direction and tap traffic signals to switch Red/Green.',
        'Collect all 25 green & gold reward stars while avoiding patrolling yellow forklifts.',
        'Unload cargo at the central green depot — the faster you finish, the higher your score!',
      ],
      hi: [
        'ट्रेन की दिशा बदलने के लिए नीले जंक्शन तीरों पर टैप करें और लाल/हरी लाइट स्विच करें।',
        'पीले फोर्कलिफ्ट से बचते हुए सभी 25 हरे और सुनहरे सितारे इकट्ठा करें।',
        'हरे डिपो पर माल उतारें — जितना तेज़ और सुरक्षित पहुँचेंगे, उतना बड़ा स्कोर बनेगा!',
      ],
      mr: [
        'ट्रेनची दिशा बदलण्यासाठी निळ्या जंक्शन बाणांवर टॅप करा आणि लाल/हिरवा सिग्नल बदला.',
        'पिवळ्या फोर्कलिफ्टपासून वाचून सर्व 25 हिरवे व सोनेरी तारे गोळा करा.',
        'मध्यवर्ती हिरव्या डेपोमध्ये माल उतरवा — जितक्या वेगाने पूर्ण कराल तितके अधिक गुण!',
      ],
    },
    onepagerTip: {
      en: 'Prepare track switches first, then tap the pulsing red train at the bottom to start!',
      hi: 'पहले ट्रैक के तीर सेट करें, फिर नीचे चमकती लाल ट्रेन पर टैप करके उसे चलाएं!',
      mr: 'आधी ट्रॅकचे बाण सेट करा, मग खालील चमकणाऱ्या लाल ट्रेनवर टॅप करून सुरू करा!',
    },
    methodTitle: {
      en: 'Visual Management & Milkrun Logistics',
      hi: 'विज़ुअल मैनेजमेंट और मिल्करन लॉजिस्टिक्स',
      mr: 'व्हिज्युअल मॅनेजमेंट आणि मिल्करन लॉजिस्टिक्स',
    },
    methodSummary: {
      en: [
        'Clear floor markings, directional arrows, traffic signals, and zone boundaries prevent collisions in internal logistics.',
        'Anyone on the shop floor can immediately tell whether material flow is normal.',
      ],
      hi: [
        'स्पष्ट फर्श के निशान, दिशा तीर और लाइट सिग्नल फैक्ट्री के भीतर टकराव और देरी रोकते हैं।',
        'कोई भी व्यक्ति एक नज़र में समझ सकता है कि सप्लाई रूट सामान्य है या नहीं।',
      ],
      mr: [
        'स्पष्ट मार्ग खुणा, दिशादर्शक बाण आणि सिग्नल अंतर्गत वाहतुकीतील अपघात व विलंब टाळतात.',
        'शॉप-फ्लोरवरील कोणालाही पुरवठा प्रवाह सुरळीत आहे का ते लगेच कळते.',
      ],
    },
    methodDuration: '2:10',
  },
  {
    id: 42,
    slug: 'plytvani',
    name: {
      en: '9 Types of Waste',
      hi: '9 प्रकार के वेस्ट (अपव्यय)',
      mr: '9 प्रकारचे वेस्ट (अपव्यय)',
    },
    subtitle: {
      en: 'Find the waste',
      hi: 'रडार से फैक्ट्री में वेस्ट खोजें',
      mr: 'रडारने फॅक्टरीतील अपव्यय शोधा',
    },
    about: {
      en: 'Scan the plant map using a green radar scope to locate all 9 Lean wastes (Muda) and fix each highlighted issue!',
      hi: 'हरे रडार से पूरे प्लांट मैप को स्कैन करें, 9 तरह के Lean वेस्ट (Muda) को खोजें और सही बैज दबाकर उन्हें ठीक करें!',
      mr: 'हिरव्या रडारने संपूर्ण प्लांट नकाशा तपासा, 9 प्रकारचे Lean अपव्यय (Muda) शोधा आणि योग्य बॅज टॅप करून सोडवा!',
    },
    onepagerLead: {
      en: 'Spotting waste (Muda) directly on the gemba is the first step toward eliminating it from the process.',
      hi: 'शॉप-फ्लोर पर अपव्यय (Muda) को अपनी आँखों से पहचानना ही उसे खत्म करने का पहला कदम है।',
      mr: 'प्रत्यक्ष कार्यस्थळावर अपव्यय (Muda) ओळखणे ही तो नष्ट करण्याची पहिली पायरी आहे.',
    },
    onepagerBody: {
      en: [
        'Move the green radar scope using arrows, drag, or WASD to track down all 9 Lean wastes on the factory map.',
        'When the radar locks onto the active problem scene, tap it or tap the highlighted bottom waste badge!',
        'Watch out: clicking an off-target badge adds a +5 second penalty!',
      ],
      hi: [
        'तीर के बटन, कीबोर्ड या उँगली से खींचकर रडार को फैक्ट्री मैप पर घुमाएं और चमकती समस्या खोजें।',
        'जब रडार सक्रिय समस्या पर लॉक हो जाए, तो नीचे चमकते वेस्ट बैज (या समस्या के गोले) पर टैप करें।',
        'सावधान: गलत जगह पर बैज दबाने से घड़ी में +5 सेकंड पेनल्टी जुड़ जाएगी!',
      ],
      mr: [
        'बाण बटणे, कीबोर्ड किंवा ड्रॅग करून रडार नकाशावर फिरवा आणि चमकणारी समस्या शोधा.',
        'रडार लक्ष्यावर लॉक होताच खालील हायलाइट केलेला बॅज (किंवा समस्या वर्तुळ) टॅप करा!',
        'सावधान: चुकीच्या ठिकाणी बॅज दाबल्यास +5 सेकंदांचा दंड लागेल!',
      ],
    },
    onepagerTip: {
      en: 'Follow the bright green pulse inside the radar — stronger glow means you are getting closer!',
      hi: 'रडार के भीतर की चमकती हरी तरंग देखें — तेज़ चमक का मतलब है आप लक्ष्य के पास हैं!',
      mr: 'रडारमधील हिरव्या सिग्नलकडे पहा — जास्त चमक म्हणजे तुम्ही लक्ष्याच्या जवळ आहात!',
    },
    methodTitle: {
      en: '9 Types of Waste in Production System 2.0',
      hi: 'Production System 2.0 में 9 प्रकार के वेस्ट',
      mr: 'Production System 2.0 मधील 9 प्रकारचे अपव्यय',
    },
    methodSummary: {
      en: [
        'The 9 wastes: Excess Inventory, Overproduction, Transport, Waiting, Excess Motion, Poor Ergonomics, Over-processing, Unclear Communication, Defects & Rework.',
        'Eliminating non-value-adding steps saves time, cost, and effort.',
      ],
      hi: [
        '9 वेस्ट: अतिरिक्त स्टॉक, ओवरप्रोडक्शन, ट्रांसपोर्ट, प्रतीक्षा, फालतू मूवमेंट, खराब एर्गोनॉमिक्स, अतिरिक्त प्रोसेस, अस्पष्ट संवाद, और त्रुटियाँ।',
        'बिना मूल्य वाले काम हटाने से समय, मेहनत और लागत सब की बचत होती है।',
      ],
      mr: [
        '9 अपव्यय: अतिरिक्त साठा, अतिउत्पादन, वाहतूक, प्रतीक्षा, अनावश्यक हालचाल, चुकीचे अर्गोनॉमिक्स, अतिरिक्त प्रक्रिया, अस्पष्ट संवाद आणि दोष.',
        'मूल्य न देणारी कामे काढल्यामुळे वेळ, खर्च आणि श्रम वाचतात.',
      ],
    },
    methodDuration: '2:35',
  },
  {
    id: 1,
    slug: '5s',
    name: {
      en: '5S',
      hi: '5S कार्यस्थल व्यवस्था',
      mr: '5S कार्यस्थळ व्यवस्थापन',
    },
    subtitle: {
      en: 'Sort the tools',
      hi: 'कचरा हटाएं और औज़ार सजाएं',
      mr: 'पसारा काढा आणि साधने मांडा',
    },
    about: {
      en: 'Master ŠKODA car-line 5S: drag clutter into the shop dustbin, organize automotive tools into shadow cutouts, hand tools fast to the assembly robot, and return them promptly after work!',
      hi: 'ŠKODA कार-लाइन 5S सीखें: बेकार सामान ड्रैग कर डस्टबिन में डालें, ऑटोमोबाइल टूल्स खांचों में रखें, रोबोट को जल्दी टूल दें और काम पूरा होते ही वापस अपनी जगह रखें!',
      mr: 'ŠKODA कार-लाईन 5S शिका: अनावश्यक वस्तू डब्यात टाका, कार टूल्स साच्यांत ठेवा, रोबोटला वेगाने साधन द्या आणि काम झाल्यावर लगेच जागेवर परत ठेवा!',
    },
    onepagerLead: {
      en: 'The 5S method creates a clean, disciplined car-assembly bay where every tool has an exact shadow home.',
      hi: '5S पद्धति एक साफ और अनुशासित कार-असेंबली कार्यस्थल बनाती है जहाँ हर टूल का तय शैडो स्थान होता है।',
      mr: '5S पद्धत स्वच्छ व शिस्तबद्ध कार-असेंबली कार्यस्थळ तयार करते जिथे प्रत्येक साधनाची अचूक जागा ठरलेली असते.',
    },
    onepagerBody: {
      en: [
        '1. Sort (Seiri): Drag all irrelevant personal items off the car-assembly workbench straight into the green dustbin.',
        '2. Set in Order (Seiton): Drag & drop all 10 ŠKODA automotive tools into their color-coded shadow cutouts (Rarely, Sometimes, Often).',
        '3. Sustain the Flow: Drag requested tools fast to the Assembly Robot—and as soon as the robot finishes, hurry and return the tool back to its shadow slot!',
      ],
      hi: [
        '1. छांटें (Sort): मेज़ पर बिखरी 20 बेकार चीज़ों (सैंडविच, जूता, गेंद आदि) पर टैप कर उन्हें कचरा डबबे में भेजें।',
        '2. व्यवस्थित करें (Set in Order): हर औज़ार पर टैप करें और फिर उसकी डॉटेड परछाई वाली जगह पर रख दें।',
        'जब रोबोटिक हाथ कोई टूल मांगे, उस टूल को चुनकर रोबोट कार्ड पर टैप करें!',
      ],
      mr: [
        '1. वर्गीकरण (Sort): टेबलवरील 20 नको असलेल्या वस्तूंवर टॅप करून त्या कचरा डब्यात टाका.',
        '2. सुव्यवस्थित मांडणी (Set in Order): प्रत्येक साधनावर टॅप करा आणि त्याच्या जुळणाऱ्या डॉटेड साच्यात ठेवा.',
        'जेव्हा रोबोटिक हात साधन मागेल तेव्हा ते निवडून रोबोट कार्डवर टॅप करा!',
      ],
    },
    onepagerTip: {
      en: 'Clear clutter items first so buried tools become easy to reach!',
      hi: 'पहले ऊपर पड़ा कचरा साफ करें ताकि नीचे छुपे सभी टूल साफ दिखें!',
      mr: 'आधी वरचा पसारा साफ करा म्हणजे खाली लपलेली साधने सहज दिसतील!',
    },
    methodTitle: {
      en: 'The 5 Pillars of 5S Workplace Organization',
      hi: '5S के 5 स्तंभ (Sort, Set, Shine, Standardize, Sustain)',
      mr: '5S चे 5 स्तंभ (Sort, Set, Shine, Standardize, Sustain)',
    },
    methodSummary: {
      en: [
        '1. Sort · 2. Set in Order · 3. Shine · 4. Standardize · 5. Sustain.',
        'Color-coded shadow boards arranged by usage frequency make missing tools obvious at a glance.',
      ],
      hi: [
        '1. छंटाई (Seiri) · 2. सुव्यवस्था (Seiton) · 3. सफाई (Seiso) · 4. मानकीकरण (Seiketsu) · 5. अनुशासन (Shitsuke)।',
        'रंगीन शैडो बोर्ड देखकर तुरंत पता चल जाता है कि कौन-सा औज़ार गायब है।',
      ],
      mr: [
        '1. वर्गीकरण · 2. सुव्यवस्था · 3. स्वच्छता · 4. मानकीकरण · 5. सातत्य.',
        'रंगीत शॅडो बोर्डमुळे कोणते साधन गायब आहे हे एका नजरेत कळते.',
      ],
    },
    methodDuration: '2:16',
  },
];

export function getGameBySlug(slug: string | undefined): GameMeta | undefined {
  return GAMES.find((g) => g.slug === slug);
}

export function getGameById(id: number): GameMeta | undefined {
  return GAMES.find((g) => g.id === id);
}
