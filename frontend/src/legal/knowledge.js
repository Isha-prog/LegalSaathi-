// LegalSaathi curated knowledge base.
//
// Every entry is a short, plain-language summary of ONE provision, written from
// the official text on India Code / legislative.gov.in. The bot answers only
// from these passages and shows them as sources.
//
// HOW TO ADD A PASSAGE
//   1. Copy any entry below and give it a new unique `id`.
//   2. Fill `act`, `section`, `title`, `text` (en + hi).
//   3. Put words people actually type or SAY in `keys`: English, Hindi
//      (Devanagari) and Hinglish. Voice input in hi-IN arrives in Devanagari,
//      so Devanagari keywords matter most for the voice bot.
//   4. Run `npm run kb:check` from the repo root to validate the file.
//
// Keep summaries faithful to the section. Never add punishments, deadlines or
// helpline numbers that the provision itself does not state.

export const KB_VERSION = "2026-12-06";

export const ACTS = {
  constitution: { en: "Constitution of India", hi: "भारत का संविधान", url: "https://legislative.gov.in/constitution-of-india/" },
  bns: { en: "Bharatiya Nyaya Sanhita, 2023", hi: "भारतीय न्याय संहिता, 2023", url: "https://www.indiacode.nic.in/" },
  bnss: { en: "Bharatiya Nagarik Suraksha Sanhita, 2023", hi: "भारतीय नागरिक सुरक्षा संहिता, 2023", url: "https://www.indiacode.nic.in/" },
  cpa: { en: "Consumer Protection Act, 2019", hi: "उपभोक्ता संरक्षण अधिनियम, 2019", url: "https://consumeraffairs.nic.in/" },
  rti: { en: "Right to Information Act, 2005", hi: "सूचना का अधिकार अधिनियम, 2005", url: "https://rti.gov.in/" },
  pwdva: { en: "Protection of Women from Domestic Violence Act, 2005", hi: "घरेलू हिंसा से महिलाओं का संरक्षण अधिनियम, 2005", url: "https://www.indiacode.nic.in/" },
  wages: { en: "Code on Wages, 2019", hi: "वेतन संहिता, 2019", url: "https://labour.gov.in/" },
  lsa: { en: "Legal Services Authorities Act, 1987", hi: "विधिक सेवा प्राधिकरण अधिनियम, 1987", url: "https://nalsa.gov.in/" },
  helpline: { en: "Government helplines", hi: "सरकारी हेल्पलाइन", url: "https://nalsa.gov.in/" },
};

export const NALSA = {
  number: "15100",
  url: "https://nalsa.gov.in/",
};

export const KB = [
  // ───────────────────────── Constitution ─────────────────────────
  {
    id: "const-14", act: "constitution", section: "Article 14",
    title: { en: "Equality before law", hi: "क़ानून के समक्ष समानता" },
    text: {
      en: "The State shall not deny any person equality before the law or the equal protection of the laws within the territory of India. This applies to every person, citizen or not.",
      hi: "राज्य भारत के क्षेत्र में किसी भी व्यक्ति को क़ानून के समक्ष समानता या क़ानूनों के समान संरक्षण से वंचित नहीं करेगा। यह हर व्यक्ति पर लागू है, चाहे वह नागरिक हो या नहीं।",
    },
    keys: "equality equal law treatment unfair discrimination government samanta barabari समानता बराबरी भेदभाव अनुच्छेद 14 article",
  },
  {
    id: "const-15", act: "constitution", section: "Article 15",
    title: { en: "No discrimination on religion, race, caste, sex or place of birth", hi: "धर्म, जाति, लिंग या जन्मस्थान के आधार पर भेदभाव नहीं" },
    text: {
      en: "The State shall not discriminate against any citizen only on grounds of religion, race, caste, sex or place of birth. No citizen can be barred on these grounds from shops, restaurants, hotels, public entertainment, wells, tanks, bathing ghats or roads maintained by the State or meant for public use. The State may make special provisions for women, children, and socially and educationally backward classes, SCs and STs.",
      hi: "राज्य किसी नागरिक के साथ केवल धर्म, मूलवंश, जाति, लिंग या जन्मस्थान के आधार पर भेदभाव नहीं करेगा। इन आधारों पर किसी नागरिक को दुकानों, होटलों, सार्वजनिक मनोरंजन स्थलों, कुओं, तालाबों, घाटों या सार्वजनिक सड़कों के उपयोग से रोका नहीं जा सकता। राज्य महिलाओं, बच्चों और सामाजिक-शैक्षिक रूप से पिछड़े वर्गों, अनुसूचित जातियों और जनजातियों के लिए विशेष प्रावधान कर सकता है।",
    },
    keys: "discrimination caste religion sex gender woman entry denied temple shop hotel jaati dharm bhedbhav जाति धर्म भेदभाव लिंग महिला प्रवेश दुकान होटल अनुच्छेद 15",
  },
  {
    id: "const-17", act: "constitution", section: "Article 17",
    title: { en: "Untouchability abolished", hi: "अस्पृश्यता का अंत" },
    text: {
      en: "Untouchability is abolished and its practice in any form is forbidden. Enforcing any disability arising out of untouchability is an offence punishable by law.",
      hi: "अस्पृश्यता का अंत कर दिया गया है और किसी भी रूप में इसका आचरण निषिद्ध है। अस्पृश्यता से उपजी किसी भी निर्योग्यता को लागू करना क़ानून के अनुसार दंडनीय अपराध है।",
    },
    keys: "untouchability chhuachhut dalit caste insult छुआछूत अस्पृश्यता दलित जाति अपमान अनुच्छेद 17",
  },
  {
    id: "const-19", act: "constitution", section: "Article 19",
    title: { en: "Six basic freedoms", hi: "छह मूल स्वतंत्रताएँ" },
    text: {
      en: "All citizens have the right to freedom of speech and expression; to assemble peaceably without arms; to form associations or unions; to move freely throughout India; to reside and settle in any part of India; and to practise any profession or carry on any occupation, trade or business. The State can impose only reasonable restrictions on these rights, on grounds such as public order, decency, security of the State or defamation.",
      hi: "सभी नागरिकों को बोलने और अभिव्यक्ति की स्वतंत्रता; शांतिपूर्वक बिना हथियार इकट्ठा होने; संगठन या यूनियन बनाने; पूरे भारत में स्वतंत्र रूप से घूमने; भारत के किसी भी भाग में रहने और बसने; और कोई भी पेशा, व्यवसाय या कारोबार करने का अधिकार है। राज्य इन पर केवल उचित प्रतिबंध लगा सकता है, जैसे लोक व्यवस्था, शिष्टाचार, राज्य की सुरक्षा या मानहानि के आधार पर।",
    },
    keys: "freedom speech expression protest union assembly movement business profession bolne azadi aazadi स्वतंत्रता बोलने अभिव्यक्ति आज़ादी आजादी प्रदर्शन यूनियन व्यवसाय अनुच्छेद 19",
  },
  {
    id: "const-21", act: "constitution", section: "Article 21",
    title: { en: "Right to life and personal liberty", hi: "जीवन और व्यक्तिगत स्वतंत्रता का अधिकार" },
    text: {
      en: "No person shall be deprived of his life or personal liberty except according to procedure established by law. Courts have read this to include the right to live with dignity, privacy, a speedy trial, free legal aid, a clean environment and livelihood.",
      hi: "किसी व्यक्ति को उसके जीवन या व्यक्तिगत स्वतंत्रता से क़ानून द्वारा स्थापित प्रक्रिया के अलावा वंचित नहीं किया जाएगा। अदालतों ने इसमें गरिमा से जीने, निजता, त्वरित सुनवाई, निःशुल्क क़ानूनी सहायता, स्वच्छ पर्यावरण और आजीविका के अधिकार को शामिल माना है।",
    },
    keys: "life liberty dignity privacy jeevan azadi detention illegal custody जीवन स्वतंत्रता गरिमा निजता प्राइवेसी अवैध हिरासत अनुच्छेद 21",
  },
  {
    id: "const-21a", act: "constitution", section: "Article 21A",
    title: { en: "Right to education", hi: "शिक्षा का अधिकार" },
    text: {
      en: "The State shall provide free and compulsory education to all children aged six to fourteen years, in the manner the State may by law determine (the Right of Children to Free and Compulsory Education Act, 2009).",
      hi: "राज्य छह से चौदह वर्ष की आयु के सभी बच्चों को निःशुल्क और अनिवार्य शिक्षा देगा, उस तरीके से जो राज्य क़ानून द्वारा तय करे (निःशुल्क और अनिवार्य बाल शिक्षा का अधिकार अधिनियम, 2009)।",
    },
    keys: "education school admission child free rte padhai shiksha शिक्षा स्कूल दाखिला प्रवेश बच्चा मुफ्त पढ़ाई अनुच्छेद 21a",
  },
  {
    id: "const-22", act: "constitution", section: "Article 22",
    title: { en: "Protection on arrest and detention", hi: "गिरफ़्तारी और हिरासत में संरक्षण" },
    text: {
      en: "A person who is arrested must be told the grounds of arrest as soon as possible and has the right to consult and be defended by a lawyer of their choice. Every arrested person must be produced before the nearest magistrate within 24 hours (excluding travel time) and cannot be kept in custody beyond that without the magistrate's order. These safeguards do not apply to enemy aliens or to preventive detention laws, which have their own rules.",
      hi: "गिरफ़्तार व्यक्ति को जल्द से जल्द गिरफ़्तारी का कारण बताया जाना चाहिए और उसे अपनी पसंद के वकील से सलाह लेने और बचाव कराने का अधिकार है। हर गिरफ़्तार व्यक्ति को 24 घंटे के भीतर (यात्रा का समय छोड़कर) निकटतम मजिस्ट्रेट के सामने पेश करना होगा और मजिस्ट्रेट के आदेश के बिना उससे अधिक हिरासत में नहीं रखा जा सकता। ये सुरक्षाएँ शत्रु विदेशियों या निवारक निरोध क़ानूनों पर लागू नहीं होतीं, जिनके अपने नियम हैं।",
    },
    keys: "arrest arrested grounds lawyer magistrate 24 hours custody police giraftar pakad hirasat गिरफ्तार गिरफ़्तार गिरफ्तारी हिरासत वकील मजिस्ट्रेट 24 घंटे पुलिस अनुच्छेद 22",
  },
  {
    id: "const-23-24", act: "constitution", section: "Articles 23 and 24",
    title: { en: "No trafficking, forced labour or child labour in hazardous work", hi: "मानव तस्करी, बेगार और ख़तरनाक बाल श्रम पर रोक" },
    text: {
      en: "Traffic in human beings, begar (forced unpaid labour) and other similar forced labour are prohibited, and any contravention is an offence. No child below fourteen years shall be employed in any factory or mine or in any other hazardous employment.",
      hi: "मनुष्यों का क्रय-विक्रय (तस्करी), बेगार और इसी तरह का अन्य बलात् श्रम निषिद्ध है और इसका उल्लंघन अपराध है। चौदह वर्ष से कम आयु के किसी बच्चे को किसी कारख़ाने, खान या अन्य ख़तरनाक काम में नहीं लगाया जाएगा।",
    },
    keys: "trafficking forced labour bonded begar child labour factory bachcha majdoori तस्करी बेगार बंधुआ मजदूरी बाल श्रम बच्चा कारखाना अनुच्छेद 23 24",
  },
  {
    id: "const-32-226", act: "constitution", section: "Articles 32 and 226",
    title: { en: "Going to the Supreme Court or High Court for your rights", hi: "अधिकारों के लिए सुप्रीम कोर्ट या हाई कोर्ट जाना" },
    text: {
      en: "Article 32 gives every person the right to move the Supreme Court directly to enforce fundamental rights; the Court can issue writs such as habeas corpus, mandamus, prohibition, quo warranto and certiorari. Article 226 lets High Courts issue the same writs to enforce fundamental rights and for any other legal purpose.",
      hi: "अनुच्छेद 32 हर व्यक्ति को मौलिक अधिकार लागू कराने के लिए सीधे सुप्रीम कोर्ट जाने का अधिकार देता है; अदालत बंदी प्रत्यक्षीकरण, परमादेश, प्रतिषेध, अधिकार-पृच्छा और उत्प्रेषण जैसी रिट जारी कर सकती है। अनुच्छेद 226 के तहत हाई कोर्ट मौलिक अधिकारों और किसी अन्य क़ानूनी उद्देश्य के लिए ये रिट जारी कर सकते हैं।",
    },
    keys: "writ petition supreme court high court habeas corpus mandamus fundamental rights violated court case रिट याचिका सुप्रीम कोर्ट हाई कोर्ट उच्च न्यायालय मौलिक अधिकार बंदी प्रत्यक्षीकरण अनुच्छेद 32 226",
  },
  {
    id: "const-39a", act: "constitution", section: "Article 39A",
    title: { en: "Equal justice and free legal aid", hi: "समान न्याय और निःशुल्क क़ानूनी सहायता" },
    text: {
      en: "The State shall ensure that the legal system promotes justice on the basis of equal opportunity, and shall provide free legal aid so that no citizen is denied justice because of economic or other disabilities. The Legal Services Authorities Act, 1987 puts this into practice through NALSA and state, district and taluka legal services authorities.",
      hi: "राज्य यह सुनिश्चित करेगा कि क़ानूनी व्यवस्था समान अवसर के आधार पर न्याय को बढ़ावा दे, और निःशुल्क क़ानूनी सहायता देगा ताकि कोई नागरिक आर्थिक या अन्य कमज़ोरी के कारण न्याय से वंचित न रहे। विधिक सेवा प्राधिकरण अधिनियम, 1987 इसे NALSA और राज्य, ज़िला व तालुका विधिक सेवा प्राधिकरणों के ज़रिए लागू करता है।",
    },
    keys: "free legal aid lawyer cannot afford poor justice muft vakil wakil फ्री मुफ्त निःशुल्क कानूनी सहायता वकील गरीब न्याय अनुच्छेद 39a",
  },

  // ───────────────────────── BNS 2023 ─────────────────────────
  {
    id: "bns-74-75", act: "bns", section: "Sections 74 and 75",
    title: { en: "Assault on a woman's modesty and sexual harassment", hi: "महिला की लज्जा भंग करना और यौन उत्पीड़न" },
    text: {
      en: "Section 74 punishes assault or criminal force on a woman intending to outrage her modesty with imprisonment of one to five years and fine. Section 75 makes sexual harassment an offence: unwelcome physical contact and advances, demanding sexual favours, showing pornography against her will, or making sexually coloured remarks. Depending on the act, punishment goes up to three years, or one year for sexually coloured remarks.",
      hi: "धारा 74 के तहत किसी महिला की लज्जा भंग करने के इरादे से उस पर हमला या आपराधिक बल प्रयोग करने पर एक से पाँच वर्ष की क़ैद और जुर्माना है। धारा 75 यौन उत्पीड़न को अपराध बनाती है: अनचाहा शारीरिक संपर्क और प्रस्ताव, यौन संबंध की माँग, मर्ज़ी के विरुद्ध अश्लील सामग्री दिखाना, या यौन टिप्पणियाँ करना। कृत्य के अनुसार सज़ा तीन वर्ष तक, और यौन टिप्पणी के लिए एक वर्ष तक है।",
    },
    keys: "molestation sexual harassment touch modesty woman eve teasing chhedkhani chhed harassment office छेड़छाड़ छेड़खानी यौन उत्पीड़न लज्जा महिला छूना अश्लील धारा 74 75",
  },
  {
    id: "bns-78-79", act: "bns", section: "Sections 78 and 79",
    title: { en: "Stalking and insulting a woman's modesty", hi: "पीछा करना और महिला की लज्जा का अपमान" },
    text: {
      en: "Section 78: a man who follows a woman or repeatedly tries to contact her despite clear disinterest, or monitors her use of the internet, email or electronic communication, commits stalking. A first conviction can bring up to three years and fine; a repeat conviction up to five years and fine. Section 79 punishes words, gestures, sounds or objects meant to insult a woman's modesty, or intruding on her privacy, with up to three years and fine.",
      hi: "धारा 78: जो पुरुष किसी महिला का पीछा करता है, उसकी स्पष्ट अनिच्छा के बावजूद बार-बार संपर्क करने की कोशिश करता है, या उसके इंटरनेट, ईमेल या इलेक्ट्रॉनिक संचार पर नज़र रखता है, वह पीछा करने का अपराध करता है। पहली बार दोषी होने पर तीन वर्ष तक की सज़ा और जुर्माना; दोबारा दोषी होने पर पाँच वर्ष तक और जुर्माना। धारा 79 में महिला की लज्जा का अपमान करने वाले शब्द, इशारे, आवाज़ें या वस्तुएँ, या उसकी निजता में दख़ल पर तीन वर्ष तक की सज़ा और जुर्माना है।",
    },
    keys: "stalking stalker following follow messages calls online harassment peecha pichha gesture insult पीछा पीछा करना स्टॉकिंग मैसेज कॉल परेशान इशारा अपमान धारा 78 79",
  },
  {
    id: "bns-80", act: "bns", section: "Section 80",
    title: { en: "Dowry death", hi: "दहेज मृत्यु" },
    text: {
      en: "If a woman dies by burns, bodily injury or in unnatural circumstances within seven years of marriage, and it is shown that soon before her death she was subjected to cruelty or harassment by her husband or his relatives in connection with a demand for dowry, it is a dowry death. Punishment is imprisonment of at least seven years, which may extend to life imprisonment.",
      hi: "यदि किसी महिला की शादी के सात वर्ष के भीतर जलने, शारीरिक चोट या असामान्य परिस्थितियों में मृत्यु हो, और यह दिखे कि मृत्यु से कुछ समय पहले दहेज की माँग को लेकर पति या उसके रिश्तेदारों ने उसके साथ क्रूरता या उत्पीड़न किया था, तो यह दहेज मृत्यु है। सज़ा कम से कम सात वर्ष की क़ैद है, जो आजीवन कारावास तक हो सकती है।",
    },
    keys: "dowry death dahej maut died burns unnatural death दहेज मृत्यु मौत जलकर मरी असामान्य धारा 80",
  },
  {
    id: "bns-85-86", act: "bns", section: "Sections 85 and 86",
    title: { en: "Cruelty by husband or his relatives", hi: "पति या उसके रिश्तेदारों द्वारा क्रूरता" },
    text: {
      en: "Section 85: a husband or a relative of the husband who subjects a woman to cruelty is punishable with imprisonment up to three years and fine. Section 86 defines cruelty as wilful conduct likely to drive the woman to suicide or cause grave injury or danger to her life, limb or health (mental or physical), or harassment to force her or her relatives to meet an unlawful demand for property, such as dowry.",
      hi: "धारा 85: जो पति या पति का रिश्तेदार किसी महिला के साथ क्रूरता करता है, उसे तीन वर्ष तक की क़ैद और जुर्माने की सज़ा हो सकती है। धारा 86 क्रूरता को परिभाषित करती है: जानबूझकर ऐसा आचरण जिससे महिला आत्महत्या के लिए मजबूर हो या उसके जीवन, अंग या स्वास्थ्य (मानसिक या शारीरिक) को गंभीर चोट या ख़तरा हो, या उसे या उसके रिश्तेदारों को दहेज जैसी अवैध संपत्ति की माँग पूरी करने के लिए परेशान करना।",
    },
    keys: "cruelty husband in-laws dowry harassment 498a beating maarpeet marpeet pati sasural dahej क्रूरता पति ससुराल दहेज उत्पीड़न मारपीट मारना पीटना 498ए धारा 85 86",
  },
  {
    id: "bns-115", act: "bns", section: "Section 115",
    title: { en: "Voluntarily causing hurt", hi: "स्वेच्छा से चोट पहुँचाना" },
    text: {
      en: "Whoever does any act intending to cause, or knowing it is likely to cause, bodily pain, disease or infirmity to a person, and does so, voluntarily causes hurt. Punishment under Section 115(2) is imprisonment up to one year, or fine up to ten thousand rupees, or both. More serious injuries are 'grievous hurt' under Sections 116 and 117, with higher punishment.",
      hi: "जो कोई किसी व्यक्ति को शारीरिक पीड़ा, रोग या दुर्बलता पहुँचाने के इरादे से, या यह जानते हुए कि ऐसा होना संभावित है, कोई कार्य करता है और चोट पहुँचाता है, वह स्वेच्छा से चोट पहुँचाता है। धारा 115(2) के तहत सज़ा एक वर्ष तक की क़ैद, या दस हज़ार रुपये तक जुर्माना, या दोनों है। गंभीर चोट धारा 116 और 117 के तहत 'घोर उपहति' है, जिसकी सज़ा अधिक है।",
    },
    keys: "hurt injury beat beating assault fight attack maarpeet marpeet chot maara चोट मारपीट मारा पीटा हमला लड़ाई झगड़ा धारा 115",
  },
  {
    id: "bns-303", act: "bns", section: "Section 303",
    title: { en: "Theft", hi: "चोरी" },
    text: {
      en: "Theft is dishonestly taking movable property out of a person's possession without their consent. Under Section 303(2) it is punishable with imprisonment up to three years, or fine, or both; a repeat conviction carries one to five years and fine. For a first theft of property worth less than five thousand rupees, where the property is returned or its value restored, the court may order community service.",
      hi: "किसी व्यक्ति की सहमति के बिना उसके कब्ज़े से चल संपत्ति बेईमानी से ले लेना चोरी है। धारा 303(2) के तहत तीन वर्ष तक की क़ैद, या जुर्माना, या दोनों हो सकते हैं; दोबारा दोषी होने पर एक से पाँच वर्ष और जुर्माना। पाँच हज़ार रुपये से कम मूल्य की पहली चोरी में, यदि संपत्ति लौटा दी जाए या मूल्य चुका दिया जाए, तो अदालत सामुदायिक सेवा का आदेश दे सकती है।",
    },
    keys: "theft stolen steal chori chor phone stolen bike stolen mobile चोरी चोर चुराया मोबाइल फोन बाइक धारा 303",
  },
  {
    id: "bns-316", act: "bns", section: "Section 316",
    title: { en: "Criminal breach of trust", hi: "आपराधिक न्यासभंग" },
    text: {
      en: "A person entrusted with property, or with control over it, who dishonestly misappropriates it, converts it to their own use, or uses or disposes of it against the terms of the trust, commits criminal breach of trust. The basic punishment is imprisonment up to five years, or fine, or both; it is higher for carriers, clerks, employees, public servants, bankers and agents.",
      hi: "जिस व्यक्ति को संपत्ति या उस पर नियंत्रण सौंपा गया हो, वह यदि उसे बेईमानी से हड़प ले, अपने उपयोग में ले ले, या भरोसे की शर्तों के विरुद्ध उपयोग या निपटान करे, तो वह आपराधिक न्यासभंग करता है। मूल सज़ा पाँच वर्ष तक की क़ैद, या जुर्माना, या दोनों है; वाहक, क्लर्क, कर्मचारी, लोक सेवक, बैंकर और एजेंट के लिए सज़ा अधिक है।",
    },
    keys: "breach of trust misappropriation money not returned entrusted employee embezzlement amanat paisa hadap विश्वासघात न्यासभंग अमानत पैसा हड़पना गबन भरोसा धारा 316",
  },
  {
    id: "bns-318", act: "bns", section: "Section 318",
    title: { en: "Cheating (including online fraud)", hi: "छल (ऑनलाइन धोखाधड़ी सहित)" },
    text: {
      en: "Cheating is deceiving a person to fraudulently or dishonestly induce them to deliver property, or to do or omit something they would not otherwise do, causing them harm. Basic cheating is punishable with up to three years, or fine, or both. Cheating that dishonestly induces delivery of property or valuable security (the old IPC 420) is punishable under Section 318(4) with up to seven years and fine. Online and UPI frauds are usually charged under this section along with the Information Technology Act, 2000.",
      hi: "किसी व्यक्ति को धोखा देकर कपटपूर्वक या बेईमानी से उससे संपत्ति दिलवाना, या उससे ऐसा कुछ करवाना या न करवाना जो वह वैसे न करता, और जिससे उसे नुक़सान हो, छल है। साधारण छल पर तीन वर्ष तक की सज़ा, या जुर्माना, या दोनों हैं। बेईमानी से संपत्ति या मूल्यवान प्रतिभूति दिलवाने वाला छल (पुरानी IPC 420) धारा 318(4) के तहत सात वर्ष तक की सज़ा और जुर्माने से दंडनीय है। ऑनलाइन और UPI धोखाधड़ी में आमतौर पर यही धारा सूचना प्रौद्योगिकी अधिनियम, 2000 के साथ लगती है।",
    },
    keys: "cheating fraud scam 420 online upi otp dhokha thagi fake job loan money cheated धोखा धोखाधड़ी ठगी फ्रॉड स्कैम 420 ऑनलाइन यूपीआई ओटीपी पैसे धारा 318",
  },
  {
    id: "bns-351", act: "bns", section: "Section 351",
    title: { en: "Criminal intimidation (threats)", hi: "आपराधिक अभित्रास (धमकी)" },
    text: {
      en: "Threatening a person with injury to their person, reputation or property, or to someone they care about, to cause alarm or to make them do or stop doing something, is criminal intimidation. It is punishable with up to two years, or fine, or both. If the threat is to cause death or grievous hurt, destroy property by fire, or impute unchastity to a woman, punishment can go up to seven years.",
      hi: "किसी व्यक्ति को उसके शरीर, प्रतिष्ठा या संपत्ति को, या उसके किसी प्रियजन को नुक़सान पहुँचाने की धमकी देना, ताकि वह डर जाए या कुछ करे या करना बंद करे, आपराधिक अभित्रास है। इसकी सज़ा दो वर्ष तक, या जुर्माना, या दोनों है। यदि धमकी मौत या घोर उपहति, आग से संपत्ति नष्ट करने, या किसी महिला पर अपवित्रता का आरोप लगाने की हो, तो सज़ा सात वर्ष तक हो सकती है।",
    },
    keys: "threat threatening intimidation kill threat jaan se maarne dhamki dhamkee blackmail धमकी जान से मारने की धमकी डराना ब्लैकमेल अभित्रास धारा 351",
  },
  {
    id: "bns-356", act: "bns", section: "Section 356",
    title: { en: "Defamation", hi: "मानहानि" },
    text: {
      en: "Making or publishing any imputation about a person, by words, signs or visible representations, intending to harm or knowing it will harm their reputation, is defamation, subject to exceptions such as true statements made for the public good and fair comment. It is punishable with simple imprisonment up to two years, or fine, or both, or community service.",
      hi: "किसी व्यक्ति की प्रतिष्ठा को नुक़सान पहुँचाने के इरादे से, या यह जानते हुए कि इससे नुक़सान होगा, शब्दों, संकेतों या दृश्य रूप में उसके बारे में कोई लांछन लगाना या प्रकाशित करना मानहानि है, कुछ अपवादों के साथ जैसे जनहित में कहा गया सच और उचित टिप्पणी। इसकी सज़ा दो वर्ष तक का साधारण कारावास, या जुर्माना, या दोनों, या सामुदायिक सेवा है।",
    },
    keys: "defamation reputation false allegation social media post badnaam maanhani insult image बदनाम बदनामी मानहानि झूठा आरोप सोशल मीडिया पोस्ट इज़्ज़त धारा 356",
  },

  // ───────────────────────── BNSS 2023 ─────────────────────────
  {
    id: "bnss-173", act: "bnss", section: "Section 173",
    title: { en: "FIR: how to report a cognizable offence (incl. Zero FIR and e-FIR)", hi: "FIR: संज्ञेय अपराध की सूचना (ज़ीरो FIR और ई-FIR सहित)" },
    text: {
      en: "Information about a cognizable offence can be given to any police station orally or by electronic means, irrespective of where the offence happened (Zero FIR). Oral information is written down and read over to the informant; electronic information must be signed by the informant within three days. A copy of the FIR must be given to the informant free of cost. If the officer in charge refuses to record it, the person can send the information in writing or by post to the Superintendent of Police, who must investigate or have it investigated.",
      hi: "संज्ञेय अपराध की सूचना किसी भी थाने में मौखिक रूप से या इलेक्ट्रॉनिक माध्यम से दी जा सकती है, चाहे अपराध कहीं भी हुआ हो (ज़ीरो FIR)। मौखिक सूचना लिखी जाती है और सूचनादाता को पढ़कर सुनाई जाती है; इलेक्ट्रॉनिक सूचना पर सूचनादाता को तीन दिन के भीतर हस्ताक्षर करने होते हैं। FIR की प्रति सूचनादाता को मुफ़्त दी जानी चाहिए। यदि थाना प्रभारी दर्ज करने से मना करे, तो व्यक्ति लिखित रूप में या डाक से पुलिस अधीक्षक (SP) को सूचना भेज सकता है, जिन्हें जाँच करनी या करवानी होगी।",
    },
    keys: "fir file fir police refusing complaint report thana police station zero fir e-fir online complaint police not writing likh nahi rahi report likhwana एफआईआर एफ़आईआर पुलिस थाना रिपोर्ट शिकायत दर्ज ज़ीरो जीरो लिख नहीं रही मना एसपी धारा 173",
  },
  {
    id: "bnss-175", act: "bnss", section: "Section 175(3)",
    title: { en: "Asking a Magistrate to order investigation", hi: "मजिस्ट्रेट से जाँच का आदेश माँगना" },
    text: {
      en: "If police do not act on your complaint, a Magistrate empowered to take cognizance may order an investigation under Section 175(3). The application must be supported by an affidavit, and you should first have approached the Superintendent of Police under Section 173(4). The Magistrate may make enquiries and must consider the police officer's submissions before ordering.",
      hi: "यदि पुलिस आपकी शिकायत पर कार्रवाई नहीं करती, तो संज्ञान लेने के लिए सशक्त मजिस्ट्रेट धारा 175(3) के तहत जाँच का आदेश दे सकते हैं। आवेदन के साथ हलफ़नामा होना चाहिए, और आपको पहले धारा 173(4) के तहत पुलिस अधीक्षक के पास जाना चाहिए। मजिस्ट्रेट जाँच-पड़ताल कर सकते हैं और आदेश से पहले पुलिस अधिकारी की बात पर विचार करेंगे।",
    },
    keys: "magistrate order investigation police not acting 156(3) court complaint application affidavit मजिस्ट्रेट जाँच आदेश पुलिस कार्रवाई नहीं अदालत आवेदन हलफनामा 156 धारा 175",
  },
  {
    id: "bnss-35", act: "bnss", section: "Section 35",
    title: { en: "When police can arrest without warrant, and notice of appearance", hi: "बिना वारंट गिरफ़्तारी और हाज़िरी का नोटिस" },
    text: {
      en: "Police may arrest without a warrant only in the situations listed in Section 35, for example when a cognizable offence is committed in their presence, or on credible information with recorded reasons for offences punishable up to seven years. Where arrest is not required, the officer must instead issue a notice asking the person to appear (Section 35(3)); a person who complies with the notice shall not be arrested unless the officer records reasons. For offences punishable with less than three years, arrest of a person who is infirm or above sixty needs prior permission of an officer not below Deputy Superintendent rank.",
      hi: "पुलिस बिना वारंट केवल धारा 35 में बताई स्थितियों में गिरफ़्तार कर सकती है, जैसे उसकी मौजूदगी में संज्ञेय अपराध हो, या सात वर्ष तक की सज़ा वाले अपराधों में विश्वसनीय सूचना पर कारण दर्ज करके। जहाँ गिरफ़्तारी ज़रूरी न हो, वहाँ अधिकारी को व्यक्ति को हाज़िर होने का नोटिस देना होगा (धारा 35(3)); नोटिस का पालन करने वाले व्यक्ति को बिना दर्ज कारण गिरफ़्तार नहीं किया जाएगा। तीन वर्ष से कम सज़ा वाले अपराधों में अशक्त या साठ वर्ष से अधिक आयु के व्यक्ति की गिरफ़्तारी के लिए उपाधीक्षक (DSP) से कम नहीं रैंक के अधिकारी की पूर्व अनुमति चाहिए।",
    },
    keys: "arrest without warrant police arrest notice appearance 41a giraftar warrant senior citizen elderly गिरफ्तार गिरफ़्तारी बिना वारंट नोटिस हाजिरी पुलिस बुजुर्ग 41ए धारा 35",
  },
  {
    id: "bnss-47-48", act: "bnss", section: "Sections 47 and 48",
    title: { en: "Right to know grounds of arrest and to have family informed", hi: "गिरफ़्तारी का कारण जानने और परिवार को सूचना का अधिकार" },
    text: {
      en: "Section 47: the police must immediately tell an arrested person the full particulars of the offence or other grounds for arrest, and, if the offence is bailable, that they are entitled to be released on bail and may arrange sureties. Section 48: the police must inform a relative, friend or any person nominated by the arrested person about the arrest and the place of detention, and record this in a register; the Magistrate must check this was done.",
      hi: "धारा 47: पुलिस को गिरफ़्तार व्यक्ति को तुरंत अपराध का पूरा विवरण या गिरफ़्तारी के अन्य आधार बताने होंगे, और यदि अपराध ज़मानती है, तो यह भी कि वह ज़मानत पर रिहा होने का हक़दार है और ज़मानतदार की व्यवस्था कर सकता है। धारा 48: पुलिस को गिरफ़्तार व्यक्ति के किसी रिश्तेदार, मित्र या उसके द्वारा नामित व्यक्ति को गिरफ़्तारी और हिरासत के स्थान की सूचना देनी होगी और इसे रजिस्टर में दर्ज करना होगा; मजिस्ट्रेट इसकी जाँच करेंगे।",
    },
    keys: "arrest grounds reason family informed relative arrested brother son husband police took giraftar pakad le gayi kyun गिरफ्तार गिरफ़्तारी कारण परिवार सूचना रिश्तेदार भाई बेटा पति पकड़ ले गई धारा 47 48",
  },
  {
    id: "bnss-38", act: "bnss", section: "Section 38",
    title: { en: "Right to meet a lawyer during interrogation", hi: "पूछताछ के दौरान वकील से मिलने का अधिकार" },
    text: {
      en: "When a person is arrested and interrogated by the police, they are entitled to meet an advocate of their choice during interrogation, though not throughout the entire interrogation.",
      hi: "जब किसी व्यक्ति को गिरफ़्तार करके पुलिस पूछताछ करती है, तो वह पूछताछ के दौरान अपनी पसंद के वकील से मिलने का हक़दार है, हालाँकि पूरी पूछताछ के दौरान नहीं।",
    },
    keys: "lawyer interrogation questioning police custody advocate meet vakil wakil वकील पूछताछ पुलिस हिरासत मिलना धारा 38",
  },
  {
    id: "bnss-43", act: "bnss", section: "Section 43(5)",
    title: { en: "Arrest of women after sunset", hi: "सूर्यास्त के बाद महिलाओं की गिरफ़्तारी" },
    text: {
      en: "Save in exceptional circumstances, no woman shall be arrested after sunset and before sunrise. Where such exceptional circumstances exist, a woman police officer must make a written report and obtain the prior permission of the Judicial Magistrate of the first class within whose jurisdiction the offence was committed or the arrest is to be made.",
      hi: "असाधारण परिस्थितियों को छोड़कर, किसी महिला को सूर्यास्त के बाद और सूर्योदय से पहले गिरफ़्तार नहीं किया जाएगा। ऐसी असाधारण परिस्थिति में महिला पुलिस अधिकारी को लिखित रिपोर्ट देकर उस प्रथम श्रेणी न्यायिक मजिस्ट्रेट की पूर्व अनुमति लेनी होगी जिसके क्षेत्र में अपराध हुआ या गिरफ़्तारी होनी है।",
    },
    keys: "woman arrest night sunset lady police female arrested raat mahila गिरफ्तार गिरफ़्तारी महिला औरत रात सूर्यास्त महिला पुलिस धारा 43",
  },
  {
    id: "bnss-58", act: "bnss", section: "Section 58",
    title: { en: "No detention beyond 24 hours without a Magistrate", hi: "मजिस्ट्रेट के बिना 24 घंटे से अधिक हिरासत नहीं" },
    text: {
      en: "A police officer shall not detain a person arrested without warrant for longer than is reasonable, and in no case beyond twenty-four hours (excluding travel time to the Magistrate's court) without a special order of the Magistrate.",
      hi: "पुलिस अधिकारी बिना वारंट गिरफ़्तार व्यक्ति को उचित से अधिक समय तक, और किसी भी हालत में मजिस्ट्रेट के विशेष आदेश के बिना चौबीस घंटे से अधिक (मजिस्ट्रेट की अदालत तक यात्रा का समय छोड़कर) हिरासत में नहीं रखेगा।",
    },
    keys: "24 hours detention custody lockup police station kept overnight magistrate produce hirasat lockup 24 ghante हिरासत लॉकअप 24 घंटे थाने में रखा मजिस्ट्रेट पेश धारा 58",
  },
  {
    id: "bnss-478-480", act: "bnss", section: "Sections 478 and 480",
    title: { en: "Bail in bailable and non-bailable offences", hi: "ज़मानती और ग़ैर-ज़मानती अपराधों में ज़मानत" },
    text: {
      en: "Section 478: a person accused of a bailable offence has a right to be released on bail, and if they are indigent and cannot furnish surety within a week of arrest, they shall be presumed indigent and may be released on a personal bond. Section 480: for non-bailable offences, bail is at the court's discretion; it is generally not granted for offences punishable with death or life imprisonment where there are reasonable grounds to believe guilt, but the court may give special consideration to women, children under sixteen, and sick or infirm persons.",
      hi: "धारा 478: ज़मानती अपराध के अभियुक्त को ज़मानत पर रिहा होने का अधिकार है, और यदि वह गरीब है और गिरफ़्तारी के एक सप्ताह के भीतर ज़मानतदार नहीं दे पाता, तो उसे निर्धन माना जाएगा और निजी मुचलके पर रिहा किया जा सकता है। धारा 480: ग़ैर-ज़मानती अपराधों में ज़मानत अदालत के विवेक पर है; मृत्युदंड या आजीवन कारावास वाले अपराधों में जहाँ दोष मानने के उचित आधार हों, आमतौर पर ज़मानत नहीं मिलती, पर अदालत महिलाओं, सोलह वर्ष से कम आयु के बच्चों और बीमार या अशक्त व्यक्तियों पर विशेष विचार कर सकती है।",
    },
    keys: "bail bailable non-bailable release jail surety bond zamanat jamanat court bail kaise milegi ज़मानत जमानत जमानती गैर जमानती रिहाई जेल मुचलका ज़मानतदार अदालत धारा 478 480",
  },
  {
    id: "bnss-482", act: "bnss", section: "Section 482",
    title: { en: "Anticipatory bail", hi: "अग्रिम ज़मानत" },
    text: {
      en: "A person who has reason to believe they may be arrested for a non-bailable offence can apply to the High Court or the Court of Session for a direction that, if arrested, they shall be released on bail. The court may impose conditions such as making themselves available for interrogation, not threatening witnesses, and not leaving India without permission.",
      hi: "जिस व्यक्ति को ग़ैर-ज़मानती अपराध में गिरफ़्तारी की आशंका हो, वह हाई कोर्ट या सत्र न्यायालय से निर्देश माँग सकता है कि गिरफ़्तार होने पर उसे ज़मानत पर रिहा किया जाए। अदालत शर्तें लगा सकती है, जैसे पूछताछ के लिए उपलब्ध रहना, गवाहों को न धमकाना, और बिना अनुमति भारत न छोड़ना।",
    },
    keys: "anticipatory bail before arrest fear arrest false case 438 agrim zamanat jamanat अग्रिम ज़मानत जमानत गिरफ्तारी का डर झूठा केस 438 धारा 482",
  },
  {
    id: "bnss-479", act: "bnss", section: "Section 479",
    title: { en: "Maximum period an undertrial can be detained", hi: "विचाराधीन क़ैदी की अधिकतम हिरासत अवधि" },
    text: {
      en: "An undertrial prisoner who has been detained for up to one-half of the maximum punishment for the offence (not being an offence punishable with death or life imprisonment) shall be released on bail by the court. A first-time offender shall be released on bond after undergoing one-third of the maximum sentence. The jail superintendent must apply to the court once these periods are completed.",
      hi: "जो विचाराधीन क़ैदी अपराध की अधिकतम सज़ा की आधी अवधि तक हिरासत में रह चुका है (मृत्युदंड या आजीवन कारावास वाले अपराध को छोड़कर), उसे अदालत ज़मानत पर रिहा करेगी। पहली बार के अपराधी को अधिकतम सज़ा का एक-तिहाई भुगतने के बाद मुचलके पर रिहा किया जाएगा। ये अवधि पूरी होने पर जेल अधीक्षक को अदालत में आवेदन करना होगा।",
    },
    keys: "undertrial jail long time no trial detained years release half sentence 436a kaidi jail mein saal विचाराधीन कैदी क़ैदी जेल सालों से रिहाई आधी सज़ा 436ए धारा 479",
  },
  {
    id: "bnss-187", act: "bnss", section: "Section 187",
    title: { en: "Remand and default bail if chargesheet is late", hi: "रिमांड और चार्जशीट में देरी पर डिफ़ॉल्ट ज़मानत" },
    text: {
      en: "If investigation cannot be completed within twenty-four hours, the Magistrate may authorise detention. Total detention during investigation cannot exceed ninety days for offences punishable with death, life imprisonment or imprisonment of ten years or more, and sixty days for other offences. If the chargesheet is not filed within that period, the accused is entitled to be released on bail if they are prepared to furnish bail.",
      hi: "यदि जाँच चौबीस घंटे में पूरी नहीं हो सकती, तो मजिस्ट्रेट हिरासत की अनुमति दे सकते हैं। जाँच के दौरान कुल हिरासत मृत्युदंड, आजीवन कारावास या दस वर्ष या अधिक की सज़ा वाले अपराधों में नब्बे दिन, और अन्य अपराधों में साठ दिन से अधिक नहीं हो सकती। यदि इस अवधि में आरोपपत्र दाखिल नहीं होता, तो अभियुक्त ज़मानत देने को तैयार हो तो ज़मानत पर रिहा होने का हक़दार है।",
    },
    keys: "remand police custody judicial custody chargesheet 60 days 90 days default bail 167 charge sheet late रिमांड पुलिस हिरासत न्यायिक हिरासत चार्जशीट आरोपपत्र 60 दिन 90 दिन डिफॉल्ट ज़मानत धारा 187",
  },
  {
    id: "bnss-341", act: "bnss", section: "Section 341",
    title: { en: "Free lawyer for the accused at State expense", hi: "अभियुक्त को राज्य के ख़र्च पर वकील" },
    text: {
      en: "Where, in a trial before the Court of Session, the accused is not represented by a lawyer and the court finds that the accused does not have sufficient means to engage one, the court shall assign a lawyer for the defence at the expense of the State. State governments may extend this to trials before other courts.",
      hi: "जहाँ सत्र न्यायालय में मुक़दमे में अभियुक्त का कोई वकील नहीं है और अदालत पाती है कि अभियुक्त के पास वकील रखने के पर्याप्त साधन नहीं हैं, वहाँ अदालत राज्य के ख़र्च पर बचाव के लिए वकील नियुक्त करेगी। राज्य सरकारें इसे अन्य अदालतों के मुक़दमों तक बढ़ा सकती हैं।",
    },
    keys: "free lawyer accused cannot afford advocate court appointed legal aid state expense 304 muft vakil मुफ्त वकील अभियुक्त आरोपी वकील नहीं राज्य खर्च धारा 341",
  },
  {
    id: "bnss-144", act: "bnss", section: "Section 144",
    title: { en: "Maintenance for wife, children and parents", hi: "पत्नी, बच्चों और माता-पिता के लिए भरण-पोषण" },
    text: {
      en: "If a person with sufficient means neglects or refuses to maintain their wife who cannot maintain herself, their minor children, an adult child unable to maintain themself due to physical or mental abnormality or injury, or their father or mother who cannot maintain themselves, a Magistrate of the first class may order a monthly allowance. Interim maintenance can be ordered during the proceedings, and the application for it should ordinarily be decided within sixty days of notice.",
      hi: "यदि पर्याप्त साधन वाला व्यक्ति अपनी उस पत्नी का जो अपना भरण-पोषण नहीं कर सकती, अपने नाबालिग बच्चों का, शारीरिक या मानसिक असामान्यता या चोट के कारण अपना भरण-पोषण न कर सकने वाले वयस्क बच्चे का, या अपना भरण-पोषण न कर सकने वाले पिता या माता का भरण-पोषण करने में उपेक्षा या इनकार करे, तो प्रथम श्रेणी मजिस्ट्रेट मासिक भत्ते का आदेश दे सकते हैं। कार्यवाही के दौरान अंतरिम भरण-पोषण का आदेश दिया जा सकता है, और इसका आवेदन सामान्यतः नोटिस के साठ दिन के भीतर निपटाया जाना चाहिए।",
    },
    keys: "maintenance alimony wife husband not paying kharcha guzara children parents 125 monthly allowance bharan poshan भरण पोषण गुज़ारा गुजारा भत्ता खर्चा पत्नी पति बच्चे माता पिता 125 धारा 144",
  },
  {
    id: "bnss-179", act: "bnss", section: "Section 179",
    title: { en: "Women, children and elderly cannot be called to the police station as witnesses", hi: "महिलाओं, बच्चों और बुज़ुर्गों को गवाह के रूप में थाने नहीं बुलाया जा सकता" },
    text: {
      en: "A police officer investigating a case may require a person to attend as a witness by written order. However, a male below fifteen or above sixty years, a woman, or a mentally or physically disabled person, or a person with an acute illness, shall not be required to attend at any place other than where they reside, though they may choose to attend the police station.",
      hi: "जाँच करने वाला पुलिस अधिकारी लिखित आदेश से किसी व्यक्ति को गवाह के रूप में बुला सकता है। लेकिन पंद्रह वर्ष से कम या साठ वर्ष से अधिक आयु के पुरुष, महिला, मानसिक या शारीरिक रूप से दिव्यांग व्यक्ति, या गंभीर बीमारी वाले व्यक्ति को उसके निवास स्थान के अलावा कहीं और आने के लिए बाध्य नहीं किया जाएगा, हालाँकि वह चाहे तो थाने जा सकता है।",
    },
    keys: "police calling woman to police station witness summon elderly child statement 160 thane bulaya mahila गवाह थाने बुलाया महिला बुजुर्ग बच्चा बयान पुलिस बुला रही 160 धारा 179",
  },
  {
    id: "bnss-396", act: "bnss", section: "Section 396",
    title: { en: "Victim compensation scheme", hi: "पीड़ित प्रतिकर योजना" },
    text: {
      en: "Every State Government, with the Central Government, must have a scheme to compensate victims or their dependants who have suffered loss or injury from a crime and need rehabilitation. The District or State Legal Services Authority decides the amount. A victim can apply even if the offender is not traced or identified, and immediate first aid or medical benefits can be ordered free of cost.",
      hi: "हर राज्य सरकार को केंद्र सरकार के साथ मिलकर ऐसी योजना बनानी होगी जिससे अपराध से नुक़सान या चोट झेलने वाले और पुनर्वास की ज़रूरत वाले पीड़ितों या उनके आश्रितों को प्रतिकर मिले। राशि ज़िला या राज्य विधिक सेवा प्राधिकरण तय करता है। अपराधी का पता न चलने या पहचान न होने पर भी पीड़ित आवेदन कर सकता है, और तुरंत प्राथमिक उपचार या चिकित्सा सुविधा मुफ़्त दिलाने का आदेश दिया जा सकता है।",
    },
    keys: "victim compensation crime victim money help rehabilitation acid attack injury muavza मुआवजा मुआवज़ा प्रतिकर पीड़ित अपराध सहायता इलाज एसिड धारा 396",
  },

  // ───────────────────────── Consumer Protection Act 2019 ─────────────────────────
  {
    id: "cpa-2", act: "cpa", section: "Section 2(7), 2(10), 2(11), 2(47)",
    title: { en: "Who is a consumer; defect, deficiency and unfair trade practice", hi: "उपभोक्ता कौन है; दोष, सेवा में कमी और अनुचित व्यापार व्यवहार" },
    text: {
      en: "A consumer is anyone who buys goods or hires a service for consideration, including online purchases, but not for resale or a commercial purpose. A 'defect' is any fault or shortfall in the quality, quantity, potency, purity or standard of goods; a 'deficiency' is any fault or shortfall in a service. 'Unfair trade practice' includes false or misleading claims, not issuing a bill, refusing to take back defective goods or refund within the stated period, and disclosing a consumer's personal information without need.",
      hi: "उपभोक्ता वह है जो पैसे देकर सामान ख़रीदता या सेवा लेता है, ऑनलाइन ख़रीद सहित, पर दोबारा बेचने या व्यावसायिक उद्देश्य के लिए नहीं। 'दोष' सामान की गुणवत्ता, मात्रा, शक्ति, शुद्धता या मानक में कोई कमी है; 'सेवा में कमी' किसी सेवा में कोई कमी है। 'अनुचित व्यापार व्यवहार' में झूठे या भ्रामक दावे, बिल न देना, बताई अवधि में ख़राब सामान वापस न लेना या पैसे वापस न करना, और बिना ज़रूरत उपभोक्ता की निजी जानकारी देना शामिल है।",
    },
    keys: "consumer defective product faulty broken service deficiency refund not given seller shop online order amazon flipkart bill fake claim kharab saman dukandar upbhokta उपभोक्ता खराब सामान दोष सेवा में कमी रिफंड दुकानदार विक्रेता ऑनलाइन ऑर्डर बिल धारा 2",
  },
  {
    id: "cpa-34-35", act: "cpa", section: "Sections 34 and 35",
    title: { en: "Filing a complaint at the District Consumer Commission", hi: "ज़िला उपभोक्ता आयोग में शिकायत दर्ज करना" },
    text: {
      en: "A complaint can be filed at the District Consumer Disputes Redressal Commission where the opposite party resides or works, where the cause of action arose, or where the complainant resides or personally works. Under the 2021 pecuniary jurisdiction rules, District Commissions hear claims where the value paid for goods or services is up to ₹50 lakh; State Commissions up to ₹2 crore; and the National Commission above that. Complaints can be filed online on e-Daakhil (edaakhil.nic.in), and no fee is charged for claims up to ₹5 lakh.",
      hi: "शिकायत उस ज़िला उपभोक्ता विवाद निवारण आयोग में दर्ज की जा सकती है जहाँ विपक्षी पक्ष रहता या काम करता है, जहाँ विवाद का कारण उत्पन्न हुआ, या जहाँ शिकायतकर्ता रहता या स्वयं काम करता है। 2021 के आर्थिक क्षेत्राधिकार नियमों के तहत ज़िला आयोग ₹50 लाख तक के भुगतान वाले मामले सुनते हैं; राज्य आयोग ₹2 करोड़ तक; और उससे ऊपर राष्ट्रीय आयोग। शिकायत ई-दाख़िल (edaakhil.nic.in) पर ऑनलाइन दर्ज की जा सकती है, और ₹5 लाख तक के दावों पर कोई शुल्क नहीं है।",
    },
    keys: "consumer court complaint file district commission forum edaakhil e-daakhil online complaint fee where to file consumer case upbhokta adalat उपभोक्ता अदालत आयोग फोरम शिकायत दर्ज ई-दाखिल ऑनलाइन फीस कहाँ धारा 34 35",
  },
  {
    id: "cpa-38-69", act: "cpa", section: "Sections 38(7) and 69",
    title: { en: "Time limits: 2 years to file, 3 months to decide", hi: "समय सीमा: दर्ज करने के लिए 2 वर्ष, निर्णय के लिए 3 माह" },
    text: {
      en: "Section 69: a consumer complaint must be filed within two years from the date the cause of action arose; a delayed complaint may be admitted if sufficient cause is shown and the reasons are recorded. Section 38(7): the Commission should try to decide a complaint within three months of notice to the opposite party, or five months if the goods need laboratory testing.",
      hi: "धारा 69: उपभोक्ता शिकायत विवाद का कारण उत्पन्न होने की तारीख़ से दो वर्ष के भीतर दर्ज करनी होगी; देरी से आई शिकायत पर्याप्त कारण दिखाने और कारण दर्ज करने पर स्वीकार की जा सकती है। धारा 38(7): आयोग को विपक्षी पक्ष को नोटिस के तीन माह के भीतर, या सामान की प्रयोगशाला जाँच ज़रूरी हो तो पाँच माह के भीतर शिकायत निपटाने का प्रयास करना चाहिए।",
    },
    keys: "consumer complaint time limit deadline two years limitation late how long decide months kitne din samay seema उपभोक्ता शिकायत समय सीमा दो साल देरी कितने दिन फैसला महीने धारा 69 38",
  },
  {
    id: "cpa-39", act: "cpa", section: "Section 39",
    title: { en: "What the Consumer Commission can order", hi: "उपभोक्ता आयोग क्या आदेश दे सकता है" },
    text: {
      en: "If the complaint is proved, the Commission can order the opposite party to remove the defect, replace the goods, refund the price, pay compensation for loss or injury including punitive damages where appropriate, remove deficiency in service, discontinue an unfair trade practice, withdraw hazardous goods, issue corrective advertisement, and pay the costs of the complaint.",
      hi: "शिकायत सिद्ध होने पर आयोग विपक्षी पक्ष को दोष दूर करने, सामान बदलने, क़ीमत लौटाने, नुक़सान या चोट के लिए मुआवज़ा (उचित हो तो दंडात्मक हर्जाना सहित) देने, सेवा की कमी दूर करने, अनुचित व्यापार व्यवहार बंद करने, ख़तरनाक सामान वापस लेने, सुधारात्मक विज्ञापन देने और शिकायत का ख़र्च चुकाने का आदेश दे सकता है।",
    },
    keys: "consumer relief refund replacement compensation damages what can i get money back paisa wapas badalna muavza उपभोक्ता राहत रिफंड पैसा वापस बदलना मुआवजा हर्जाना क्या मिलेगा धारा 39",
  },
  {
    id: "cpa-41", act: "cpa", section: "Section 41",
    title: { en: "Appeal against District Commission order", hi: "ज़िला आयोग के आदेश के विरुद्ध अपील" },
    text: {
      en: "A person aggrieved by a District Commission order may appeal to the State Commission within forty-five days of the order; a later appeal may be allowed for sufficient cause. An opposite party who has been ordered to pay must first deposit fifty percent of the amount ordered before the appeal is entertained.",
      hi: "ज़िला आयोग के आदेश से असंतुष्ट व्यक्ति आदेश के पैंतालीस दिन के भीतर राज्य आयोग में अपील कर सकता है; पर्याप्त कारण होने पर बाद में भी अपील स्वीकार हो सकती है। जिस विपक्षी पक्ष को भुगतान का आदेश मिला है, उसे अपील सुने जाने से पहले आदेशित राशि का पचास प्रतिशत जमा करना होगा।",
    },
    keys: "consumer appeal state commission 45 days order against district commission apeal उपभोक्ता अपील राज्य आयोग 45 दिन आदेश के खिलाफ धारा 41",
  },

  // ───────────────────────── RTI Act 2005 ─────────────────────────
  {
    id: "rti-6", act: "rti", section: "Section 6",
    title: { en: "How to file an RTI request", hi: "RTI आवेदन कैसे करें" },
    text: {
      en: "Any citizen can request information in writing or electronically, in English, Hindi or the official language of the area, to the Public Information Officer (PIO) of the public authority, with the prescribed fee (₹10 for central public authorities; people below the poverty line are exempt). The applicant need not give any reason or personal details except those needed to contact them. If the request concerns another authority, it must be transferred within five days. Central government RTIs can be filed online at rtionline.gov.in.",
      hi: "कोई भी नागरिक लिखित या इलेक्ट्रॉनिक रूप से, अंग्रेज़ी, हिंदी या क्षेत्र की राजभाषा में, निर्धारित शुल्क के साथ (केंद्रीय सार्वजनिक प्राधिकरणों के लिए ₹10; गरीबी रेखा से नीचे के लोगों को छूट) लोक सूचना अधिकारी (PIO) से सूचना माँग सकता है। आवेदक को कोई कारण या संपर्क के लिए ज़रूरी विवरण के अलावा कोई निजी जानकारी नहीं देनी होती। यदि आवेदन किसी अन्य प्राधिकरण से संबंधित है, तो उसे पाँच दिन के भीतर स्थानांतरित करना होगा। केंद्र सरकार के लिए RTI rtionline.gov.in पर ऑनलाइन दर्ज की जा सकती है।",
    },
    keys: "rti file how to apply information government office fee 10 rupees pio online rtionline application soochna suchna jaankari आरटीआई सूचना का अधिकार आवेदन कैसे करें जानकारी सरकारी दफ्तर फीस 10 रुपये ऑनलाइन धारा 6",
  },
  {
    id: "rti-7", act: "rti", section: "Section 7",
    title: { en: "30-day reply deadline (48 hours for life or liberty)", hi: "जवाब की समय सीमा 30 दिन (जीवन या स्वतंत्रता के लिए 48 घंटे)" },
    text: {
      en: "The PIO must provide the information or reject the request with reasons within thirty days of receiving it. Where the information concerns a person's life or liberty, it must be given within forty-eight hours. If the PIO does not decide within the time limit, the request is deemed refused (Section 7(2)). If information is not supplied within the time limit, it must be provided free of charge (Section 7(6)).",
      hi: "PIO को आवेदन मिलने के तीस दिन के भीतर सूचना देनी होगी या कारण सहित अस्वीकार करना होगा। जहाँ सूचना किसी व्यक्ति के जीवन या स्वतंत्रता से जुड़ी हो, वहाँ अड़तालीस घंटे के भीतर देनी होगी। यदि PIO समय सीमा में निर्णय नहीं लेता, तो आवेदन अस्वीकृत माना जाएगा (धारा 7(2))। समय सीमा में सूचना न मिलने पर वह मुफ़्त देनी होगी (धारा 7(6))।",
    },
    keys: "rti reply no reply no response 30 days delay late deadline 48 hours deemed refusal jawab nahi aaya 30 din आरटीआई जवाब नहीं आया 30 दिन देरी समय सीमा 48 घंटे धारा 7",
  },
  {
    id: "rti-8", act: "rti", section: "Section 8",
    title: { en: "Information that can be refused", hi: "कौन सी सूचना देने से मना किया जा सकता है" },
    text: {
      en: "Section 8 exempts certain information, including information that would affect India's sovereignty, security or strategic interests; that a court has forbidden; that would breach the privilege of Parliament or a State Legislature; commercial confidence or trade secrets; information received in confidence from a foreign government; information that would endanger someone's life or safety or impede an investigation; Cabinet papers until a decision is taken; and personal information with no relation to public activity or interest. Information that cannot be denied to Parliament cannot be denied to a citizen.",
      hi: "धारा 8 कुछ सूचनाओं को छूट देती है, जैसे भारत की संप्रभुता, सुरक्षा या रणनीतिक हितों को प्रभावित करने वाली; जिसे अदालत ने प्रकाशित करने से मना किया हो; संसद या विधानमंडल के विशेषाधिकार का उल्लंघन करने वाली; व्यावसायिक गोपनीयता या व्यापार रहस्य; विदेशी सरकार से गोपनीय रूप से मिली सूचना; किसी के जीवन या सुरक्षा को ख़तरे में डालने वाली या जाँच में बाधा डालने वाली; निर्णय होने तक कैबिनेट के काग़ज़; और ऐसी निजी जानकारी जिसका सार्वजनिक गतिविधि या हित से कोई संबंध नहीं। जो सूचना संसद को देने से मना नहीं किया जा सकता, वह नागरिक को भी देने से मना नहीं की जा सकती।",
    },
    keys: "rti rejected refused exemption section 8 denied information personal information third party mana kar diya आरटीआई अस्वीकार मना कर दिया छूट निजी जानकारी धारा 8",
  },
  {
    id: "rti-19", act: "rti", section: "Section 19",
    title: { en: "First and second appeal", hi: "प्रथम और द्वितीय अपील" },
    text: {
      en: "If you get no reply within the time limit or are unhappy with the reply, you can file a first appeal within thirty days to the officer senior to the PIO in the same authority; it should be decided within thirty days, extendable to forty-five days with reasons. Against the first appeal decision, a second appeal lies to the Central or State Information Commission within ninety days.",
      hi: "यदि समय सीमा में जवाब न मिले या जवाब से संतुष्ट न हों, तो आप तीस दिन के भीतर उसी प्राधिकरण में PIO से वरिष्ठ अधिकारी के पास प्रथम अपील कर सकते हैं; इसका निर्णय तीस दिन में, कारण दर्ज करके पैंतालीस दिन तक, होना चाहिए। प्रथम अपील के निर्णय के विरुद्ध नब्बे दिन के भीतर केंद्रीय या राज्य सूचना आयोग में द्वितीय अपील की जा सकती है।",
    },
    keys: "rti appeal first appeal second appeal information commission cic no reply unhappy faa apeal आरटीआई अपील प्रथम अपील दूसरी अपील सूचना आयोग जवाब नहीं संतुष्ट नहीं धारा 19",
  },
  {
    id: "rti-20", act: "rti", section: "Section 20",
    title: { en: "Penalty on the Public Information Officer", hi: "लोक सूचना अधिकारी पर जुर्माना" },
    text: {
      en: "If the Information Commission finds that the PIO, without reasonable cause, refused to receive an application, did not furnish information within the time limit, denied it with mala fide intent, gave incorrect or misleading information, or destroyed information, it shall impose a penalty of ₹250 per day until the information is furnished, up to a maximum of ₹25,000. The PIO must be given a hearing first.",
      hi: "यदि सूचना आयोग पाता है कि PIO ने बिना उचित कारण आवेदन लेने से मना किया, समय सीमा में सूचना नहीं दी, दुर्भावना से इनकार किया, ग़लत या भ्रामक सूचना दी, या सूचना नष्ट की, तो वह सूचना दिए जाने तक ₹250 प्रतिदिन का जुर्माना लगाएगा, अधिकतम ₹25,000 तक। पहले PIO को सुनवाई का अवसर दिया जाएगा।",
    },
    keys: "rti penalty fine pio 250 per day 25000 punishment officer jurmana आरटीआई जुर्माना अधिकारी 250 रुपये प्रतिदिन 25000 सज़ा धारा 20",
  },

  // ───────────────────────── PWDVA 2005 ─────────────────────────
  {
    id: "dv-3", act: "pwdva", section: "Section 3",
    title: { en: "What counts as domestic violence", hi: "घरेलू हिंसा क्या है" },
    text: {
      en: "Domestic violence includes any act that harms or endangers the health, safety, life, limb or wellbeing of the aggrieved woman, and covers physical abuse, sexual abuse, verbal and emotional abuse (insults, ridicule, name-calling, especially about not having a child or a male child, and threats), and economic abuse (denying money or resources she is entitled to, disposing of her assets, or stopping her from using the shared household). Harassment to meet a dowry demand is also domestic violence.",
      hi: "घरेलू हिंसा में ऐसा हर कार्य शामिल है जो पीड़ित महिला के स्वास्थ्य, सुरक्षा, जीवन, अंग या भलाई को नुक़सान या ख़तरा पहुँचाए, जिसमें शारीरिक शोषण, यौन शोषण, मौखिक और भावनात्मक शोषण (अपमान, उपहास, गाली, विशेषकर संतान या बेटा न होने पर, और धमकियाँ), और आर्थिक शोषण (उसके हक़ के पैसे या संसाधन न देना, उसकी संपत्ति बेच देना, या साझा घर के उपयोग से रोकना) आते हैं। दहेज की माँग के लिए उत्पीड़न भी घरेलू हिंसा है।",
    },
    keys: "domestic violence husband beating abuse wife in-laws gaali taunts money not given dowry ghar mein maarpeet ghareloo hinsa pati sasural घरेलू हिंसा पति मारपीट गाली ताने ससुराल दहेज पैसे नहीं देता शोषण धारा 3",
  },
  {
    id: "dv-12-23", act: "pwdva", section: "Sections 12 and 23",
    title: { en: "How to apply to the Magistrate, including urgent orders", hi: "मजिस्ट्रेट को आवेदन कैसे करें, तत्काल आदेश सहित" },
    text: {
      en: "The aggrieved woman, a Protection Officer or any other person on her behalf can apply to the Magistrate for reliefs under the Act. The first hearing should ordinarily be fixed within three days of receiving the application, and the Magistrate should try to dispose of it within sixty days of the first hearing. Under Section 23, the Magistrate can pass interim and ex parte orders immediately if the application shows prima facie domestic violence or a likelihood of it.",
      hi: "पीड़ित महिला, संरक्षण अधिकारी या उसकी ओर से कोई अन्य व्यक्ति इस अधिनियम के तहत राहत के लिए मजिस्ट्रेट को आवेदन कर सकता है। पहली सुनवाई सामान्यतः आवेदन मिलने के तीन दिन के भीतर तय होनी चाहिए, और मजिस्ट्रेट को पहली सुनवाई के साठ दिन के भीतर मामला निपटाने का प्रयास करना चाहिए। धारा 23 के तहत, यदि आवेदन से प्रथम दृष्टया घरेलू हिंसा या उसकी संभावना दिखे, तो मजिस्ट्रेट तुरंत अंतरिम और एकपक्षीय आदेश दे सकते हैं।",
    },
    keys: "domestic violence case file complaint magistrate court application how to apply urgent order protection officer dv case kaise kare घरेलू हिंसा केस शिकायत मजिस्ट्रेट आवेदन कैसे करें तुरंत आदेश संरक्षण अधिकारी धारा 12 23",
  },
  {
    id: "dv-17-19", act: "pwdva", section: "Sections 17 and 19",
    title: { en: "Right to live in the shared household; residence orders", hi: "साझा घर में रहने का अधिकार; निवास आदेश" },
    text: {
      en: "Section 17: every woman in a domestic relationship has the right to reside in the shared household, whether or not she has any right, title or interest in it, and she shall not be evicted except by procedure established by law. Section 19: the Magistrate can order the respondent not to dispossess her, to stay away from the household, not to sell or alienate it, or to arrange alternate accommodation or pay rent for her.",
      hi: "धारा 17: घरेलू संबंध में रहने वाली हर महिला को साझा घर में रहने का अधिकार है, चाहे उस घर में उसका कोई स्वामित्व या हक़ हो या न हो, और उसे क़ानूनी प्रक्रिया के बिना निकाला नहीं जा सकता। धारा 19: मजिस्ट्रेट प्रतिवादी को आदेश दे सकते हैं कि वह उसे घर से बेदख़ल न करे, घर से दूर रहे, घर को बेचे या हस्तांतरित न करे, या उसके लिए वैकल्पिक आवास की व्यवस्था करे या किराया दे।",
    },
    keys: "thrown out of house husband home sasural ghar se nikal diya residence right to live shared household eviction ghar se nikala ससुराल घर से निकाल दिया निकाला रहने का अधिकार साझा घर निवास बेदखल धारा 17 19",
  },
  {
    id: "dv-18-20-22", act: "pwdva", section: "Sections 18, 20, 21 and 22",
    title: { en: "Protection orders, money, custody and compensation", hi: "संरक्षण आदेश, आर्थिक राहत, अभिरक्षा और मुआवज़ा" },
    text: {
      en: "The Magistrate can pass a protection order stopping the respondent from committing violence, entering her workplace, contacting her, or operating joint bank accounts (Section 18); order monetary relief for expenses, loss of earnings, medical costs and maintenance for her and her children (Section 20); grant temporary custody of children (Section 21); and order compensation for injuries including mental torture and emotional distress (Section 22).",
      hi: "मजिस्ट्रेट संरक्षण आदेश दे सकते हैं जिससे प्रतिवादी हिंसा करने, उसके कार्यस्थल में घुसने, उससे संपर्क करने, या संयुक्त बैंक खाते चलाने से रुके (धारा 18); ख़र्च, कमाई के नुक़सान, इलाज के ख़र्च और उसके व बच्चों के भरण-पोषण के लिए आर्थिक राहत का आदेश दे सकते हैं (धारा 20); बच्चों की अस्थायी अभिरक्षा दे सकते हैं (धारा 21); और मानसिक प्रताड़ना व भावनात्मक पीड़ा सहित चोटों के लिए मुआवज़े का आदेश दे सकते हैं (धारा 22)।",
    },
    keys: "protection order domestic violence maintenance kharcha child custody bachche compensation stay away contact husband stop सुरक्षा संरक्षण आदेश खर्चा भरण पोषण बच्चों की कस्टडी मुआवजा पति रोकना धारा 18 20 21 22",
  },
  {
    id: "dv-31", act: "pwdva", section: "Section 31",
    title: { en: "Breaking a protection order is a crime", hi: "संरक्षण आदेश तोड़ना अपराध है" },
    text: {
      en: "Breach of a protection order or interim protection order by the respondent is an offence punishable with imprisonment up to one year, or fine up to twenty thousand rupees, or both. It is cognizable and non-bailable.",
      hi: "प्रतिवादी द्वारा संरक्षण आदेश या अंतरिम संरक्षण आदेश का उल्लंघन एक वर्ष तक की क़ैद, या बीस हज़ार रुपये तक जुर्माना, या दोनों से दंडनीय अपराध है। यह संज्ञेय और ग़ैर-ज़मानती है।",
    },
    keys: "protection order violated breach husband still harassing after court order domestic violence order todna आदेश का उल्लंघन संरक्षण आदेश तोड़ा अदालत के आदेश के बाद भी परेशान धारा 31",
  },

  // ───────────────────────── Code on Wages 2019 ─────────────────────────
  {
    id: "wages-5-9", act: "wages", section: "Sections 5, 6 and 9",
    title: { en: "Minimum wages and the national floor wage", hi: "न्यूनतम वेतन और राष्ट्रीय फ़्लोर वेज" },
    text: {
      en: "No employer shall pay any employee less than the minimum rate of wages notified by the appropriate government (Section 5). Minimum wages are fixed considering skill level (unskilled, semi-skilled, skilled, highly skilled), geography and working conditions, and must be reviewed ordinarily at least every five years (Section 6). The Central Government may fix a national floor wage, and no State may fix a minimum wage below it (Section 9). The Code came into force on 21 November 2025, replacing the Minimum Wages Act, Payment of Wages Act, Payment of Bonus Act and Equal Remuneration Act.",
      hi: "कोई नियोक्ता किसी कर्मचारी को सरकार द्वारा अधिसूचित न्यूनतम वेतन दर से कम भुगतान नहीं करेगा (धारा 5)। न्यूनतम वेतन कौशल स्तर (अकुशल, अर्ध-कुशल, कुशल, अति-कुशल), भौगोलिक क्षेत्र और काम की परिस्थितियों को देखकर तय होता है, और सामान्यतः हर पाँच वर्ष में कम से कम एक बार समीक्षा होनी चाहिए (धारा 6)। केंद्र सरकार राष्ट्रीय फ़्लोर वेज तय कर सकती है, और कोई राज्य उससे कम न्यूनतम वेतन तय नहीं कर सकता (धारा 9)। यह संहिता 21 नवंबर 2025 से लागू है और इसने न्यूनतम वेतन अधिनियम, वेतन भुगतान अधिनियम, बोनस भुगतान अधिनियम और समान पारिश्रमिक अधिनियम की जगह ली है।",
    },
    keys: "minimum wage salary too low less than minimum pay rate labour worker majdoori tankhwah kam paisa nyuntam vetan मजदूरी न्यूनतम वेतन तनख्वाह तनख्वाह कम मजदूर कर्मचारी धारा 5 6 9",
  },
  {
    id: "wages-3", act: "wages", section: "Section 3",
    title: { en: "No gender discrimination in pay or hiring", hi: "वेतन या भर्ती में लिंग के आधार पर भेदभाव नहीं" },
    text: {
      en: "There shall be no discrimination among employees on the ground of gender, including transgender identity, in matters of wages for the same or similar work. No employer shall discriminate on the ground of gender while recruiting for the same work or work of similar nature, or in conditions of employment, except where employment of women is prohibited or restricted by law.",
      hi: "एक जैसे या समान प्रकृति के काम के लिए वेतन के मामले में कर्मचारियों के बीच लिंग (ट्रांसजेंडर पहचान सहित) के आधार पर कोई भेदभाव नहीं होगा। कोई नियोक्ता एक जैसे या समान प्रकृति के काम की भर्ती में, या रोज़गार की शर्तों में, लिंग के आधार पर भेदभाव नहीं करेगा, सिवाय वहाँ जहाँ क़ानून द्वारा महिलाओं का रोज़गार प्रतिबंधित या सीमित हो।",
    },
    keys: "equal pay women less than men ladies paid less gender discrimination salary female male same work samaan vetan aurat mahila समान वेतन महिला कम वेतन लिंग भेदभाव औरत पुरुष एक जैसा काम धारा 3",
  },
  {
    id: "wages-17", act: "wages", section: "Section 17",
    title: { en: "When wages must be paid, including after leaving the job", hi: "वेतन कब देना ज़रूरी है, नौकरी छोड़ने के बाद सहित" },
    text: {
      en: "Wages must be paid: daily, at the end of the shift; weekly, on the last working day of the week; fortnightly, before the end of the second day after the fortnight; and monthly, before the seventh day of the following month. Where an employee is removed, dismissed, retrenched, or resigns, wages due must be paid within two working days.",
      hi: "वेतन का भुगतान होना चाहिए: दैनिक हो तो पाली के अंत में; साप्ताहिक हो तो सप्ताह के अंतिम कार्य दिवस पर; पाक्षिक हो तो पखवाड़े के बाद दूसरे दिन की समाप्ति से पहले; और मासिक हो तो अगले महीने की सात तारीख़ से पहले। यदि कर्मचारी को हटाया, बर्ख़ास्त या छँटनी किया जाए, या वह इस्तीफ़ा दे, तो बकाया वेतन दो कार्य दिवसों के भीतर देना होगा।",
    },
    keys: "salary not paid late salary delayed wages due unpaid last salary after resignation full and final settlement fired terminated tankhwah nahi mili salary nahi di pagar vetan rok liya तनख्वाह नहीं मिली वेतन नहीं दिया सैलरी देरी बकाया इस्तीफा नौकरी छोड़ी निकाल दिया 7 तारीख धारा 17",
  },
  {
    id: "wages-18", act: "wages", section: "Section 18",
    title: { en: "Only authorised deductions, max 50%", hi: "केवल अधिकृत कटौती, अधिकतम 50%" },
    text: {
      en: "An employer can deduct from wages only as permitted by the Code, such as fines imposed under the Code, deductions for absence from duty, damage to or loss of goods entrusted to the employee due to their negligence, housing and amenities provided by the employer, recovery of advances or loans, income tax, and contributions to social security funds. Total deductions in a wage period shall not exceed fifty percent of the wages.",
      hi: "नियोक्ता वेतन से केवल संहिता द्वारा अनुमत कटौती कर सकता है, जैसे संहिता के तहत लगाया गया जुर्माना, ड्यूटी से अनुपस्थिति, कर्मचारी की लापरवाही से सौंपे गए सामान का नुक़सान, नियोक्ता द्वारा दिया गया आवास और सुविधाएँ, अग्रिम या ऋण की वसूली, आयकर, और सामाजिक सुरक्षा निधि में अंशदान। एक वेतन अवधि में कुल कटौती वेतन के पचास प्रतिशत से अधिक नहीं होगी।",
    },
    keys: "salary deduction cut wrongly deducted fine advance recovery 50 percent katauti paisa kaat liya salary kaati वेतन कटौती पैसे काट लिए तनख्वाह काटी जुर्माना एडवांस 50 प्रतिशत धारा 18",
  },
  {
    id: "wages-13-26", act: "wages", section: "Sections 13 and 26",
    title: { en: "Overtime at double rate; annual bonus", hi: "दोगुनी दर पर ओवरटाइम; वार्षिक बोनस" },
    text: {
      en: "Section 13: for work beyond the normal working day, the employee is entitled to overtime wages at a rate of at least twice the normal rate of wages. Section 26: eligible employees who have worked at least thirty days in a year are entitled to an annual bonus of at least 8.33 percent of wages or ₹100, whichever is higher, and up to 20 percent, subject to the wage ceiling notified for bonus.",
      hi: "धारा 13: सामान्य कार्य दिवस से अधिक काम के लिए कर्मचारी कम से कम सामान्य वेतन दर के दोगुने पर ओवरटाइम वेतन का हक़दार है। धारा 26: वर्ष में कम से कम तीस दिन काम करने वाले पात्र कर्मचारी वेतन के कम से कम 8.33 प्रतिशत या ₹100, जो भी अधिक हो, और अधिकतम 20 प्रतिशत तक वार्षिक बोनस के हक़दार हैं, बोनस के लिए अधिसूचित वेतन सीमा के अधीन।",
    },
    keys: "overtime extra hours double pay bonus diwali bonus annual bonus 8.33 percent ot ओवरटाइम ज्यादा घंटे दोगुना बोनस दिवाली बोनस सालाना धारा 13 26",
  },
  {
    id: "wages-45", act: "wages", section: "Section 45",
    title: { en: "How to claim unpaid wages", hi: "बकाया वेतन का दावा कैसे करें" },
    text: {
      en: "Claims for unpaid wages, less payment of minimum wages, bonus, or unauthorised deductions are heard by the authority appointed by the appropriate government (not below the rank of Gazetted Officer). A claim can be filed by the employee, a trade union, or an Inspector-cum-Facilitator, within three years from the date the claim arises; a later claim may be admitted for sufficient cause. The authority can order payment of the amount due along with compensation up to ten times the amount.",
      hi: "बकाया वेतन, न्यूनतम वेतन से कम भुगतान, बोनस, या अनधिकृत कटौती के दावे सरकार द्वारा नियुक्त प्राधिकारी (राजपत्रित अधिकारी से कम रैंक नहीं) सुनता है। दावा कर्मचारी, ट्रेड यूनियन, या निरीक्षक-सह-सुविधाकर्ता द्वारा दावा उत्पन्न होने की तारीख़ से तीन वर्ष के भीतर दर्ज किया जा सकता है; पर्याप्त कारण होने पर बाद का दावा भी स्वीकार हो सकता है। प्राधिकारी बकाया राशि के साथ उसके दस गुना तक मुआवज़े का आदेश दे सकता है।",
    },
    keys: "claim unpaid wages complaint labour office labour commissioner where to complain salary not paid employer 3 years labour court shikayat वेतन दावा श्रम विभाग लेबर ऑफिस शिकायत कहाँ करें तनख्वाह नहीं दी 3 साल धारा 45",
  },

  // ───────────────────────── Legal aid ─────────────────────────
  {
    id: "lsa-12", act: "lsa", section: "Section 12",
    title: { en: "Who is entitled to free legal aid", hi: "निःशुल्क क़ानूनी सहायता का हक़दार कौन है" },
    text: {
      en: "Free legal services are available to: members of Scheduled Castes or Scheduled Tribes; victims of trafficking or begar; women and children; persons with disabilities; victims of mass disaster, ethnic or caste violence, flood, drought or earthquake; industrial workmen; persons in custody, including protective homes and psychiatric hospitals; and persons whose annual income is below the limit set by the State or Central Government. Free legal services include a lawyer, court fees, and drafting of documents. Call NALSA's helpline 15100 or visit your District Legal Services Authority.",
      hi: "निःशुल्क विधिक सेवाएँ इन्हें मिलती हैं: अनुसूचित जाति या जनजाति के सदस्य; मानव तस्करी या बेगार के पीड़ित; महिलाएँ और बच्चे; दिव्यांग व्यक्ति; सामूहिक आपदा, जातीय हिंसा, बाढ़, सूखा या भूकंप के पीड़ित; औद्योगिक कामगार; हिरासत में रहने वाले व्यक्ति, संरक्षण गृह और मनोरोग अस्पताल सहित; और वे व्यक्ति जिनकी वार्षिक आय राज्य या केंद्र सरकार द्वारा तय सीमा से कम है। निःशुल्क सेवाओं में वकील, कोर्ट फ़ीस और दस्तावेज़ तैयार करना शामिल है। NALSA हेल्पलाइन 15100 पर कॉल करें या अपने ज़िला विधिक सेवा प्राधिकरण जाएँ।",
    },
    keys: "free legal aid eligible lawyer free nalsa dlsa poor woman sc st worker who can get free lawyer muft vakil kanooni sahayata मुफ्त वकील निःशुल्क कानूनी सहायता नालसा विधिक सेवा गरीब महिला मजदूर कौन धारा 12 15100",
  },

  // ───────────────────────── Helplines ─────────────────────────
  {
    id: "help-emergency", act: "helpline", section: "112 / 100 / 181 / 1098",
    title: { en: "Emergency, police, women and child helplines", hi: "आपातकाल, पुलिस, महिला और बाल हेल्पलाइन" },
    text: {
      en: "112 is the single emergency number for police, fire and ambulance across India; 100 also reaches the police. Women in distress can call the Women Helpline 181. For a child in danger or needing care, call Childline 1098. All are free.",
      hi: "112 पूरे भारत में पुलिस, अग्निशमन और एम्बुलेंस के लिए एकल आपातकालीन नंबर है; 100 पर भी पुलिस मिलती है। संकट में महिलाएँ महिला हेल्पलाइन 181 पर कॉल कर सकती हैं। ख़तरे में या देखभाल की ज़रूरत वाले बच्चे के लिए चाइल्डलाइन 1098 पर कॉल करें। सभी मुफ़्त हैं।",
    },
    keys: "helpline emergency number police number women helpline child helpline danger help urgent call 112 100 181 1098 khatra bachao हेल्पलाइन आपातकाल इमरजेंसी पुलिस नंबर महिला हेल्पलाइन बच्चा खतरा बचाओ मदद",
  },
  {
    id: "help-cyber", act: "helpline", section: "1930 / cybercrime.gov.in",
    title: { en: "Cyber fraud helpline", hi: "साइबर धोखाधड़ी हेल्पलाइन" },
    text: {
      en: "If money is lost to an online or UPI fraud, call the National Cyber Crime Helpline 1930 as soon as possible, ideally within the first few hours, so the transaction can be flagged to the banks. You can also report at cybercrime.gov.in, which handles all cyber crimes including online harassment.",
      hi: "यदि ऑनलाइन या UPI धोखाधड़ी में पैसे गए हैं, तो जितनी जल्दी हो सके, बेहतर हो पहले कुछ घंटों में, राष्ट्रीय साइबर अपराध हेल्पलाइन 1930 पर कॉल करें, ताकि लेन-देन बैंकों को चिह्नित किया जा सके। आप cybercrime.gov.in पर भी शिकायत कर सकते हैं, जहाँ ऑनलाइन उत्पीड़न सहित सभी साइबर अपराध दर्ज होते हैं।",
    },
    keys: "cyber fraud online fraud upi fraud money lost otp scam bank fraud hacked account cyber crime 1930 paise kat gaye साइबर फ्रॉड ऑनलाइन धोखाधड़ी यूपीआई पैसे कट गए ओटीपी बैंक हैक 1930",
  },
  {
    id: "help-consumer", act: "helpline", section: "1915",
    title: { en: "National Consumer Helpline", hi: "राष्ट्रीय उपभोक्ता हेल्पलाइन" },
    text: {
      en: "The National Consumer Helpline (1915, or 1800-11-4000) and consumerhelpline.gov.in help resolve complaints with companies before you go to the Consumer Commission. A complaint here is free and often settles refund and replacement issues.",
      hi: "राष्ट्रीय उपभोक्ता हेल्पलाइन (1915, या 1800-11-4000) और consumerhelpline.gov.in उपभोक्ता आयोग जाने से पहले कंपनियों से शिकायत सुलझाने में मदद करते हैं। यहाँ शिकायत मुफ़्त है और अक्सर रिफंड व बदलने के मामले सुलझ जाते हैं।",
    },
    keys: "consumer helpline 1915 company complaint refund customer care not responding upbhokta helpline उपभोक्ता हेल्पलाइन 1915 कंपनी शिकायत रिफंड कस्टमर केयर",
  },
  {
    id: "help-nalsa", act: "helpline", section: "15100",
    title: { en: "NALSA free legal aid helpline", hi: "NALSA निःशुल्क क़ानूनी सहायता हेल्पलाइन" },
    text: {
      en: "NALSA's national legal aid helpline 15100 connects you to free legal advice and to your nearest District Legal Services Authority, which can assign a lawyer at no cost if you are eligible. You can also apply online at nalsa.gov.in.",
      hi: "NALSA की राष्ट्रीय क़ानूनी सहायता हेल्पलाइन 15100 आपको मुफ़्त क़ानूनी सलाह और निकटतम ज़िला विधिक सेवा प्राधिकरण से जोड़ती है, जो पात्र होने पर बिना ख़र्च वकील दे सकता है। आप nalsa.gov.in पर ऑनलाइन भी आवेदन कर सकते हैं।",
    },
    keys: "nalsa 15100 legal aid helpline free lawyer advice talk to lawyer vakil se baat नालसा 15100 कानूनी सहायता हेल्पलाइन मुफ्त वकील सलाह वकील से बात",
  },
];
