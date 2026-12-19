/* Scam message checker: looks for the warning signs of common Indian SMS / WhatsApp / email scams.
   Rule-based and fully on-device: the message is never uploaded or stored.
   Facts behind the advice: I4C advisory (police/CBI/ED do not arrest on video calls), NPCI UPI Safety Shield
   (UPI PIN is never needed to receive money), DoT Sanchar Saathi / Chakshu (report suspected fraud;
   if money is lost call 1930 or use cybercrime.gov.in). */
(function(){
'use strict';
const V=window.VPB||{$:id=>document.getElementById(id),track:()=>{}},$=V.$;
const PAGE='https://visaphotobooth.com/scam-message-checker/';
let L=(document.documentElement.lang||'en').startsWith('hi')?'hi':'en';

// w: 3 = on its own this is how scams work; 2 = strong sign; 1 = adds to other signs
const RULES=[
 {id:'arrest',w:3,re:[/digital\s*arrest|डिजिटल\s*अरेस्ट/,
   /(cbi|\bed\b|enforcement directorate|ncb|narcotics|customs|crime branch|cyber cell|police|trai|सीबीआई|पुलिस|कस्टम|क्राइम ब्रांच).{0,90}(arrest|warrant|\bfir\b|case (is )?(registered|filed)|money laundering|drugs|parcel|गिरफ्तार|वारंट|केस|मनी लॉन्ड्रिंग|ड्रग्स|पार्सल)/,
   /arrest warrant|money laundering case|गिरफ्तारी वारंट/,
   /(aadhaa?r|आधार|your (number|sim|mobile)).{0,50}(misused|used in|involved in|linked to).{0,40}(crime|case|parcel|illegal|laundering)/,
   /video call.{0,50}(statement|verification|investigation|inquiry|जाँच|बयान)/],
  t:{en:'Threat of arrest or a police / CBI case',hi:'गिरफ्तारी या पुलिस / CBI केस की धमकी'},
  d:{en:'Police, CBI, ED, customs and judges do not arrest anyone on a video call, and never ask for money to "close" a case (I4C advisory). This is the "digital arrest" scam.',
     hi:'पुलिस, CBI, ED, कस्टम या जज किसी को वीडियो कॉल पर गिरफ्तार नहीं करते और केस "बंद" करने के लिए पैसे नहीं माँगते (I4C की चेतावनी). यह "डिजिटल अरेस्ट" ठगी है.'}},
 {id:'otp',w:3,neg:true,re:[/(share|send|tell|provide|give|forward|bata|batao|bhejo|bhej do|बताएं|बताइए|बताओ|भेजें|भेजो|शेयर).{0,40}(otp|o\.t\.p|one time password|upi pin|atm pin|\bpin\b|cvv|password|verification code|ओटीपी|पिन)/,
   /(otp|cvv|upi pin|atm pin|ओटीपी|पिन).{0,40}(share|send|tell|bata|bhej|बता|भेज|शेयर)/],
  t:{en:'Asks for an OTP, PIN, CVV or password',hi:'OTP, PIN, CVV या पासवर्ड माँगा गया'},
  d:{en:'No bank, NPCI, government office or real company ever asks for your OTP, PIN or CVV. Anyone who asks is trying to take money from your account.',
     hi:'कोई बैंक, NPCI, सरकारी दफ़्तर या असली कंपनी कभी आपका OTP, PIN या CVV नहीं माँगती. जो माँगे, वह आपके खाते से पैसे निकालना चाहता है.'}},
 {id:'receive',w:3,re:[/(enter|type|put|daal|dalo|डालें|डालो|डाल).{0,30}(upi )?(pin|पिन).{0,50}(receive|get|credit|accept|refund|prize|cashback|पैसे पाने|प्राप्त|मिल)/,
   /(receive|get|accept|claim).{0,40}(money|payment|refund|amount|cashback|पैसे).{0,40}(enter|type|daal|डाल).{0,20}(pin|पिन)/,
   /(scan|स्कैन).{0,30}(qr|क्यूआर).{0,50}(receive|get|refund|cashback|prize|पैसे पाने|प्राप्त|मिलेंगे)/],
  t:{en:'Says to enter your PIN or scan a QR code to receive money',hi:'पैसे पाने के लिए PIN डालने या QR स्कैन करने को कहा'},
  d:{en:'Your UPI PIN is only ever needed to send money, never to receive it (NPCI). Entering the PIN or scanning the code takes money out of your account.',
     hi:'UPI PIN सिर्फ़ पैसे भेजने के लिए लगता है, पैसे पाने के लिए कभी नहीं (NPCI). PIN डालने या QR स्कैन करने से पैसे आपके खाते से कटते हैं.'}},
 {id:'remote',w:3,re:[/\.apk\b|anydesk|teamviewer|quick ?support|rustdesk|airdroid|screen ?shar|स्क्रीन शेयर/],
  t:{en:'Asks you to install an app (APK) or share your screen',hi:'ऐप (APK) इंस्टॉल करने या स्क्रीन शेयर करने को कहा'},
  d:{en:'APK files from a message and screen-sharing apps let the sender read your OTPs and control your phone. Install apps only from the Play Store or App Store, and never at a caller\'s request.',
     hi:'मैसेज से आई APK फ़ाइल और स्क्रीन शेयर करने वाले ऐप से भेजने वाला आपके OTP पढ़ सकता है और फ़ोन चला सकता है. ऐप सिर्फ़ Play Store / App Store से लें, किसी कॉलर के कहने पर नहीं.'}},
 {id:'secret',w:3,re:[/(don'?t|do not|never) (tell|inform|share (this )?with|disclose (this )?to) (anyone|anybody|your family|family|the bank|police)/,
   /keep (this|it) (secret|confidential)|किसी को (भी )?(मत|न) बता|kisi ko (bhi )?(mat|na) bata/],
  t:{en:'Tells you to keep it secret',hi:'किसी को न बताने को कहा'},
  d:{en:'Scammers isolate you so nobody can warn you. A real bank or officer never asks you to hide something from your family.',
     hi:'ठग आपको अकेला रखते हैं ताकि कोई आपको सावधान न कर सके. असली बैंक या अफ़सर कभी परिवार से बात छिपाने को नहीं कहता.'}},
 {id:'task',w:3,re:[/(part[ -]?time|work from home|ghar baithe|घर बैठे|daily (income|earning|payment)|per day|प्रतिदिन|रोज़?ाना).{0,70}(earn|kamaye|kamao|कमाएं|कमाओ|कमाई|income|salary|₹|\brs\.?\s?\d)/,
   /(like|subscribe|rate|review|follow).{0,30}(videos?|youtube|hotels?|products?|google maps?|instagram).{0,50}(earn|paid|pay|₹|\brs\.?\s?\d|commission|कमा)/,
   /prepaid task|merchant task|telegram.{0,40}(task|job|group|hr)|recharge (task|order)/],
  t:{en:'Easy money for simple online tasks',hi:'आसान ऑनलाइन काम के बदले ज़्यादा कमाई का वादा'},
  d:{en:'"Like videos / rate hotels and earn daily" jobs pay small amounts at first, then ask you to "invest" in prepaid tasks and keep the money. Real jobs don\'t ask you to pay to work.',
     hi:'"वीडियो लाइक करो / होटल रेट करो, रोज़ कमाओ" वाले काम पहले थोड़ा पैसा देते हैं, फिर "टास्क" के नाम पर पैसे जमा करवाकर रख लेते हैं. असली नौकरी में काम करने के लिए पैसे नहीं देने पड़ते.'}},
 {id:'invest',w:3,re:[/(guaranteed|assured|fixed|risk[ -]?free|गारंटी|पक्का|पक्की).{0,30}(returns?|profits?|income|मुनाफ़?ा|रिटर्न)/,
   /double (your )?(money|investment|amount)|पैसा डबल|पैसे डबल|paisa double/,
   /\d{1,3}\s?%.{0,25}(daily|per day|weekly|a week|every day|रोज़?|प्रतिदिन)/,
   /(stock|share market|shares|ipo|crypto|bitcoin|trading|forex|f&o).{0,70}(vip|guaranteed|insider|institutional|sure ?shot|100\s?%|tips? group|whatsapp group|telegram)/],
  t:{en:'Promises guaranteed or very high returns',hi:'पक्के या बहुत ज़्यादा मुनाफ़े का वादा'},
  d:{en:'Nobody can guarantee high returns. Fake trading groups and "VIP" stock-tip apps show fake profits, then block withdrawals. Most cyber-fraud money lost in India in 2025 went to fake investment schemes.',
     hi:'कोई भी ज़्यादा मुनाफ़े की गारंटी नहीं दे सकता. नकली ट्रेडिंग ग्रुप और "VIP" स्टॉक-टिप ऐप नकली मुनाफ़ा दिखाते हैं, फिर पैसा निकालने नहीं देते.'}},
 {id:'power',w:3,re:[/(electricity|bijli|बिजली|\bpower\b|\blight\b).{0,70}(disconnect|\bcut\b|kaat|kat jayegi|कट|काट|tonight|aaj raat|आज रात|9[.:]30)/],
  t:{en:'Electricity will be cut off tonight',hi:'आज रात बिजली कटने की धमकी'},
  d:{en:'Power companies don\'t send personal numbers asking you to call an "officer" tonight. Check your bill only in your electricity company\'s official app or website.',
     hi:'बिजली कंपनी किसी "अफ़सर" का निजी नंबर भेजकर आज रात फ़ोन करने को नहीं कहती. बिल सिर्फ़ अपनी बिजली कंपनी के ऑफ़िशियल ऐप या वेबसाइट पर देखें.'}},
 {id:'block',w:2,re:[/(\bkyc\b|\bpan\b|aadhaa?r|account|a\/c|\bsim\b|debit card|credit card|yono|net ?banking|wallet|gas connection|केवाईसी|खाता|खाते|सिम|कार्ड).{0,60}(block|blocked|suspend|deactivat|expire|expired|frozen|closed|band ho|बंद|ब्लॉक|ब्लॉक|update|अपडेट)/],
  t:{en:'Your account, KYC, card or SIM will be blocked',hi:'खाता, KYC, कार्ड या सिम बंद होने की धमकी'},
  d:{en:'"Update KYC or your account will be blocked" is the most common fake message. Banks don\'t block accounts through an SMS link; open your bank\'s own app or visit the branch.',
     hi:'"KYC अपडेट करें वरना खाता बंद हो जाएगा" सबसे आम नकली मैसेज है. बैंक SMS लिंक से खाता बंद नहीं करते; अपने बैंक का ऐप खोलें या ब्रांच जाएँ.'}},
 {id:'prize',w:2,re:[/(lottery|lucky draw|lucky winner|\bkbc\b|kaun banega|jackpot|लॉटरी|इनाम|prize|you (have )?won|winner|you are selected|congratulations|बधाई|जीत).{0,70}(₹|\brs\b|lakh|crore|लाख|करोड़|\bcar\b|iphone|gift|reward|claim|cash)/,
   /reward points?.{0,40}(expir|redeem)|(redeem|claim).{0,20}reward points/],
  t:{en:'You "won" a prize, lottery or reward',hi:'इनाम, लॉटरी या रिवॉर्ड "जीतने" की बात'},
  d:{en:'You can\'t win a lottery you never entered. Prize messages always end with a "tax", "fee" or a link that steals card details.',
     hi:'जिस लॉटरी में आपने हिस्सा नहीं लिया, उसे आप जीत नहीं सकते. इनाम वाले मैसेज के अंत में हमेशा "टैक्स", "फ़ीस" या कार्ड चुराने वाला लिंक होता है.'}},
 {id:'fee',w:2,re:[/(registration|processing|security|verification|insurance|clearance|delivery|file|refundable|activation|approval|joining|रजिस्ट्रेशन|प्रोसेसिंग)\s?(fee|fees|charge|charges|amount|deposit|शुल्क|फ़?ीस)/,
   /(pay|deposit|जमा).{0,20}(₹|\brs\.?)\s?\d+.{0,40}(to (get|receive|release|claim|unlock)|for (your )?(loan|job|visa|prize|refund))/],
  t:{en:'Asks for a fee before you get a job, loan, visa or prize',hi:'नौकरी, लोन, वीज़ा या इनाम से पहले फ़ीस माँगी'},
  d:{en:'Paying first to "release" something is the classic advance-fee scam. Once you pay, there is always one more fee.',
     hi:'कुछ "पाने" से पहले फ़ीस भरवाना पुरानी ठगी है. एक बार पैसे दिए, तो हर बार एक नई फ़ीस आती है.'}},
 {id:'abroad',w:2,re:[/(job|jobs|work|naukri|नौकरी|visa|वीज़?ा|work permit|vacancy|vacancies).{0,70}(abroad|overseas|canada|\buk\b|dubai|europe|poland|russia|thailand|cambodia|laos|myanmar|malaysia|विदेश)/,
   /(guaranteed|100\s?%|पक्का|sure).{0,20}(visa|job|वीज़?ा|नौकरी|pr)|no (ielts|interview) (needed|required)/],
  t:{en:'Job abroad or "guaranteed" visa',hi:'विदेश में नौकरी या "पक्का" वीज़ा'},
  d:{en:'Embassies decide visas, so no agent can guarantee one. Fake "data entry" or "customer support" jobs in South-East Asia have trapped Indians in scam centres. Check the recruiter is registered on the eMigrate portal (emigrate.gov.in).',
     hi:'वीज़ा दूतावास देता है, इसलिए कोई एजेंट उसकी गारंटी नहीं दे सकता. दक्षिण-पूर्व एशिया में नकली "डेटा एंट्री" नौकरियों से कई भारतीय ठगी केंद्रों में फँसे हैं. एजेंट का रजिस्ट्रेशन eMigrate (emigrate.gov.in) पर जाँचें.'}},
 {id:'parcel',w:2,re:[/(parcel|courier|package|shipment|consignment|fedex|dhl|blue ?dart|india ?post|पार्सल|कूरियर).{0,90}(held|seized|drugs|illegal|address (is )?(incomplete|wrong)|undeliver|reschedule|customs|duty|रोका|ड्रग्स|पता)/],
  t:{en:'A parcel is held, seized or can\'t be delivered',hi:'पार्सल रुका, ज़ब्त या डिलीवर नहीं हुआ'},
  d:{en:'Fake courier messages either ask a small "redelivery fee" through a link, or claim drugs were found in "your" parcel to start a digital-arrest call. Track parcels only on the courier\'s own site with your real tracking number.',
     hi:'नकली कूरियर मैसेज या तो लिंक से छोटी "फ़ीस" माँगते हैं, या कहते हैं कि "आपके" पार्सल में ड्रग्स मिले, ताकि डिजिटल अरेस्ट कॉल शुरू हो. पार्सल सिर्फ़ कूरियर की अपनी वेबसाइट पर असली नंबर से ट्रैक करें.'}},
 {id:'family',w:2,re:[/(this is my new number|my new number|new number hai|मेरा नया नंबर|mera naya number|mera number badal)/,
   /(\b(mom|mum|mummy|maa|papa|dad|beta|son|daughter|uncle)\b|बेटा|बेटी|मम्मी|पापा|माँ).{0,70}(accident|hospital|arrested|police|stuck|urgent|emergency|send money|पैसे भेज|अस्पताल|एक्सीडेंट)/],
  t:{en:'A "family member" with a new number or an emergency',hi:'नए नंबर से "रिश्तेदार" या इमरजेंसी'},
  d:{en:'Call the person on the number you already have before sending anything. Scammers copy profile photos and names from social media.',
     hi:'पैसे भेजने से पहले उस व्यक्ति को उसके पुराने नंबर पर फ़ोन करें. ठग सोशल मीडिया से फोटो और नाम कॉपी करते हैं.'}},
 {id:'mistake',w:2,re:[/(sent|transferred|credited|bhej).{0,30}(by mistake|wrongly|galti se|गलती से)|(galti|गलती) (se|से).{0,40}(paise|पैसे|payment|bhej|भेज)/],
  t:{en:'"Money sent to you by mistake, please return it"',hi:'"गलती से पैसे भेज दिए, वापस करें"'},
  d:{en:'Check your bank app, not the SMS: the "credit" message is often fake. If money really arrived, let your bank reverse it.',
     hi:'SMS नहीं, अपना बैंक ऐप देखें: "पैसे आए" वाला मैसेज अक्सर नकली होता है. अगर सच में पैसे आए हैं, तो बैंक से वापस करवाएँ.'}},
 {id:'loan',w:2,re:[/(instant|pre[ -]?approved|bina|without).{0,30}(loan|लोन)|loan.{0,50}(no (cibil|credit check|documents?)|without (cibil|documents?)|बिना (सिबिल|कागज़?)|in (5|10) minutes)/],
  t:{en:'Instant loan with no checks',hi:'बिना जाँच के तुरंत लोन'},
  d:{en:'Loans with no credit check are how fake loan apps get your contacts and photos, then threaten you. Borrow only from RBI-regulated banks and NBFCs.',
     hi:'बिना जाँच वाले लोन ऐप आपके कॉन्टैक्ट और फोटो लेकर बाद में धमकाते हैं. लोन सिर्फ़ RBI से नियंत्रित बैंक या NBFC से लें.'}},
 {id:'refund',w:2,re:[/(income tax|\bitr\b|tax) refund|refund (of|amount|approved|is pending)|cashback.{0,30}(claim|receive|pending)|रिफंड/],
  t:{en:'A refund or cashback is waiting',hi:'रिफंड या कैशबैक इंतज़ार में'},
  d:{en:'Real tax refunds go straight to your bank account; you never click a link or "accept" anything. Check refunds only on incometax.gov.in.',
     hi:'असली टैक्स रिफंड सीधे बैंक खाते में आता है; कोई लिंक दबाने या कुछ "स्वीकार" करने की ज़रूरत नहीं. रिफंड सिर्फ़ incometax.gov.in पर देखें.'}},
 {id:'pay',w:1,re:[/(pay|transfer|send|deposit|जमा|भेज).{0,40}(upi id|personal account|this account|below account|qr code|gift ?card|usdt|bitcoin|crypto wallet)/],
  t:{en:'Asks you to pay a personal account, UPI ID or gift card',hi:'निजी खाते, UPI ID या गिफ़्ट कार्ड में पैसे भेजने को कहा'},
  d:{en:'Government offices and companies don\'t collect money in someone\'s personal UPI ID, gift cards or crypto.',
     hi:'सरकारी दफ़्तर और कंपनियाँ किसी के निजी UPI ID, गिफ़्ट कार्ड या क्रिप्टो में पैसे नहीं लेतीं.'}},
 {id:'urgent',w:1,re:[/(within|in) \d+ ?(hours?|hrs?|minutes?|mins?)|immediately|urgent|last (warning|chance|reminder|date)|today only|act now|aaj hi|turant|jaldi|तुरंत|फ़ौरन|आज ही|\d+ घंटे/],
  t:{en:'Pressure to act right now',hi:'तुरंत कुछ करने का दबाव'},
  d:{en:'Urgency stops you from checking. A real problem can wait the ten minutes it takes to call the official number.',
     hi:'जल्दबाज़ी इसलिए करवाई जाती है ताकि आप जाँच न करें. असली समस्या दस मिनट रुक सकती है, जितने में आप ऑफ़िशियल नंबर पर फ़ोन कर लें.'}},
];

// brand words -> the addresses those organisations really use (anything else using the name is suspicious)
const BRANDS={sbi:['sbi.co.in','onlinesbi.sbi','sbi.bank.in','sbi'],hdfc:['hdfcbank.com','hdfc.bank.in','hdfc.com','hdfclife.com','hdfcergo.com'],
 icici:['icicibank.com','icici.bank.in','icicidirect.com','iciciprulife.com'],axis:['axisbank.com','axis.bank.in','axisbank.co.in'],
 kotak:['kotak.com','kotak.bank.in','kotaksecurities.com'],pnb:['pnbindia.in','pnb.bank.in','pnb.co.in'],paytm:['paytm.com','paytmbank.com','paytm.me'],
 phonepe:['phonepe.com'],amazon:['amazon.in','amazon.com','amzn.in','amzn.to'],flipkart:['flipkart.com','fkrt.it'],
 indiapost:['indiapost.gov.in'],uidai:['uidai.gov.in'],aadhaar:['uidai.gov.in','myaadhaar.uidai.gov.in'],incometax:['incometax.gov.in'],
 epfo:['epfindia.gov.in','epfo.gov.in'],npci:['npci.org.in'],rbi:['rbi.org.in'],fedex:['fedex.com'],dhl:['dhl.com','dhl.co.in'],
 bluedart:['bluedart.com'],vfs:['vfsglobal.com'],irctc:['irctc.co.in'],jio:['jio.com'],airtel:['airtel.in','airtel.com'],
 whatsapp:['whatsapp.com','wa.me'],fastag:['npci.org.in','ihmcl.co.in'],echallan:['echallan.parivahan.gov.in','parivahan.gov.in'],parivahan:['parivahan.gov.in']};
const SHORT=['bit.ly','tinyurl.com','cutt.ly','is.gd','rb.gy','shorturl.at','tiny.cc','ow.ly','s.id','t.ly','rebrand.ly','goo.gl','shorte.st','v.gd','bl.ink','short.gy','surl.li','u.to'];
const CHEAP=/\.(xyz|top|icu|click|shop|live|online|site|cyou|buzz|vip|monster|sbs|cfd|rest|lat|cc|tk|ml|ga|cf|gq|work|support|help|info|in\.net|co\.in\.[a-z]+)$/;

function links(raw){
  const out=[],seen=new Set();
  const re=/((?:https?:\/\/|www\.)[^\s<>"')]+|\b(?:[a-z0-9-]+\.)+(?:com|in|net|org|co|xyz|top|icu|click|shop|live|online|site|cyou|buzz|vip|info|me|ly|gd|at|cc|io|app|link|tk|ml|ga|cf|gq|sbs|cfd|lat|work|support|help)(?:\/[^\s<>"')]*)?)/gi;
  let m;
  while((m=re.exec(raw))){
    let u=m[1].replace(/[.,;:!?]+$/,'');
    let host=u.replace(/^https?:\/\//i,'').split(/[\/?#]/)[0].toLowerCase().replace(/^www\./,'').replace(/:\d+$/,'');
    if(!host||seen.has(host)||/@/.test(host))continue;
    seen.add(host);
    const f=[];let w=0;
    if(/^\d{1,3}(\.\d{1,3}){3}$/.test(host)){f.push('ip');w=Math.max(w,3);}
    if(/(^|\.)xn--/.test(host)){f.push('puny');w=Math.max(w,3);}
    if(SHORT.includes(host)){f.push('short');w=Math.max(w,2);}
    if(host==='wa.me'||host==='t.me'||host==='telegram.me'){f.push('chat');w=Math.max(w,1);}
    for(const b in BRANDS){
      const named=host.split('.').some(lab=>lab.split('-').some(p=>p.startsWith(b)||p.endsWith(b)));
      if(named&&!BRANDS[b].some(d=>host===d||host.endsWith('.'+d))&&!/\.(gov|nic)\.in$|\.bank\.in$/.test(host)){f.push('fake:'+b);w=3;break;}
    }
    if(CHEAP.test(host)){f.push('tld');w=Math.max(w,1);}
    if((host.match(/-/g)||[]).length>=2){f.push('dash');w=Math.max(w,1);}
    if(/^http:\/\//i.test(u)){f.push('http');w=Math.max(w,1);}
    out.push({u,host,f,w});
  }
  return out;
}

function check(raw){
  const t=' '+raw.toLowerCase().replace(/[‘’]/g,"'").replace(/\s+/g,' ')+' ';
  // "never share your OTP" / "OTP 1234, do not share it" are safety lines in real messages, not requests
  const tn=t.replace(/(never|do not|don't|dont|not to|kabhi( bhi)?|कभी( भी)?|किसी (से|को)( भी)?)\s(\S+\s){0,3}?(share|disclose|tell|give|bata\w*|बता\S*|शेयर|दें|दे)/g,' ');
  const tn2=tn.replace(/(share|शेयर|बता\S*|bata\w*)\s(न|ना|मत|mat|na|nahi|नहीं)(\s|$)/g,' ');
  const hits=RULES.filter(r=>r.re.some(x=>x.test(r.neg?tn2:t)));
  const ls=links(raw);
  const intl=(raw.match(/\+(?!91)\d{1,3}[\s-]?\d{3,}/g)||[]).filter(n=>!/^\+1[\s-]?800/.test(n));
  let score=hits.reduce((s,r)=>s+r.w,0)+ls.reduce((s,l)=>s+l.w,0)+(intl.length?2:0);
  const strong=hits.some(r=>r.w===3)||ls.some(l=>l.w===3);
  const level=!raw.trim()?'':strong||score>=4?'high':score>=3?'med':score>=1?'low':'none';
  return {hits,ls,intl,score,level};
}

const T={
 en:{high:'High risk: this looks like a scam',med:'Several warning signs',low:'Some caution needed',none:'No common scam signs found',
  noneNote:'That does not prove the message is safe – new tricks appear every week. If it asks for money, a PIN or a click, verify through the official app or number first.',
  signs:'Why',links:'Links in the message',intl:'International phone number',intlD:'Indian banks and government offices don\'t contact you from foreign numbers. Scam calls often come from +92, +84, +855 and similar codes.',
  lf:{ip:'Link is a bare number address – real companies use their name.',puny:'Uses look-alike letters to copy a real web address.',short:'Short link hides where it really goes.',
   chat:'Opens a chat with a stranger on WhatsApp / Telegram.',tld:'Unusual cheap web ending, rarely used by banks or government.',dash:'Many dashes – a common trick to look official.',http:'Not a secure (https) address.',
   fake:b=>`Uses the name "${b}" but is not one of its real web addresses.`},
  lok:'No obvious problem with the address – it can still be a fake page. Type the official address yourself instead.',
  share:'Warn family on WhatsApp',copy:'Copy warning',copied:'Copied',
  msg:(r)=>`⚠️ Scam alert – please don't fall for this.\nA message going around shows these warning signs:\n${r.map(x=>'• '+x).join('\n')}\n\nNever share OTP/PIN, never pay to "receive" money, don't click unknown links.\nCheck any message free: ${PAGE}`,
  empty:'Paste a message above, then tap Check.',
  todo:['What to do now',"Don't click links, don't pay, and never share an OTP, PIN or CVV.",'Check with the bank or office yourself, using its official app or the number on your card or bill.',
   'Report the message on <a href="https://sancharsaathi.gov.in/sfc/" rel="noopener" target="_blank">Chakshu (Sanchar Saathi)</a>.',
   '<b>Lost money? Call 1930 at once</b> or report on <a href="https://cybercrime.gov.in" rel="noopener" target="_blank">cybercrime.gov.in</a>. The sooner you report, the better the chance of stopping the money.']},
 hi:{high:'ज़्यादा ख़तरा: यह ठगी लगती है',med:'कई चेतावनी के संकेत',low:'थोड़ी सावधानी ज़रूरी',none:'ठगी के आम संकेत नहीं मिले',
  noneNote:'इसका मतलब यह नहीं कि मैसेज सुरक्षित है – हर हफ़्ते नई चालें आती हैं. अगर पैसे, PIN या लिंक दबाने की बात है, तो पहले ऑफ़िशियल ऐप या नंबर से पुष्टि करें.',
  signs:'क्यों',links:'मैसेज में लिंक',intl:'विदेशी फ़ोन नंबर',intlD:'भारतीय बैंक और सरकारी दफ़्तर विदेशी नंबर से संपर्क नहीं करते. ठगी के कॉल अक्सर +92, +84, +855 जैसे कोड से आते हैं.',
  lf:{ip:'लिंक में नाम की जगह सिर्फ़ नंबर हैं – असली कंपनियाँ अपना नाम इस्तेमाल करती हैं.',puny:'असली वेबसाइट जैसे दिखने वाले अक्षर इस्तेमाल किए गए हैं.',short:'छोटा लिंक असली पता छिपाता है.',
   chat:'किसी अनजान से WhatsApp / Telegram चैट खुलती है.',tld:'असामान्य सस्ता वेब पता, बैंक या सरकार शायद ही इस्तेमाल करते हैं.',dash:'कई डैश (-) – असली दिखने की आम चाल.',http:'सुरक्षित (https) पता नहीं है.',
   fake:b=>`"${b}" का नाम इस्तेमाल करता है, लेकिन उसकी असली वेबसाइट नहीं है.`},
  lok:'पते में कोई साफ़ गड़बड़ी नहीं – फिर भी पेज नकली हो सकता है. ऑफ़िशियल पता ख़ुद टाइप करें.',
  share:'परिवार को WhatsApp पर सावधान करें',copy:'चेतावनी कॉपी करें',copied:'कॉपी हो गया',
  msg:(r)=>`⚠️ ठगी से सावधान!\nएक मैसेज घूम रहा है जिसमें ये संकेत हैं:\n${r.map(x=>'• '+x).join('\n')}\n\nकभी OTP/PIN न बताएँ, पैसे "पाने" के लिए PIN न डालें, अनजान लिंक न दबाएँ.\nकोई भी मैसेज मुफ़्त जाँचें: ${PAGE}`,
  empty:'ऊपर मैसेज पेस्ट करें, फिर जाँचें दबाएँ.',
  todo:['अब क्या करें','लिंक न दबाएँ, पैसे न भेजें और कभी OTP, PIN या CVV न बताएँ.','बैंक या दफ़्तर से ख़ुद पुष्टि करें – उनके ऑफ़िशियल ऐप या कार्ड / बिल पर लिखे नंबर से.',
   'मैसेज की शिकायत <a href="https://sancharsaathi.gov.in/sfc/" rel="noopener" target="_blank">चक्षु (संचार साथी)</a> पर करें.',
   '<b>पैसे गए? तुरंत 1930 पर फ़ोन करें</b> या <a href="https://cybercrime.gov.in" rel="noopener" target="_blank">cybercrime.gov.in</a> पर शिकायत करें. जितनी जल्दी शिकायत, पैसे रुकने की उतनी ज़्यादा संभावना.']},
};

const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let last=null;
function todo(){const x=T[L].todo;$('todo').innerHTML=`<p class="mh">${x[0]}</p><ul>`+x.slice(1).map(i=>`<li>${i}</li>`).join('')+'</ul>';}

function render(r){
  const o=$('res'),x=T[L];
  if(!r.level){o.innerHTML=`<p class="note">${x.empty}</p>`;o.className='scamres';return;}
  let h=`<div class="verdict ${r.level}"><b>${x[r.level]}</b>${r.level==='none'?`<span>${x.noneNote}</span>`:''}</div>`;
  const items=r.hits.map(h=>`<li class="${h.w===3?'bad':'warn'}"><b>${esc(h.t[L])}</b><span>${esc(h.d[L])}</span></li>`);
  if(r.intl.length)items.push(`<li class="warn"><b>${x.intl}: ${esc(r.intl.join(', '))}</b><span>${x.intlD}</span></li>`);
  if(items.length)h+=`<h3>${x.signs}</h3><ul class="flags">${items.join('')}</ul>`;
  if(r.ls.length){
    h+=`<h3>${x.links}</h3><ul class="flags">`+r.ls.map(l=>{
      const why=l.f.map(f=>f.startsWith('fake:')?x.lf.fake(f.slice(5)):x.lf[f]);
      return `<li class="${l.w===3?'bad':l.w?'warn':'ok'}"><b class="host">${esc(l.host)}</b><span>${esc(why.length?why.join(' '):x.lok)}</span></li>`;
    }).join('')+'</ul>';
  }
  h+=failedPay($('msg').value);
  o.innerHTML=h;o.className='scamres';
  const fp=o.querySelector('.fpay a');if(fp)fp.addEventListener('click',()=>V.track('vpb-to-cs/scam-'+fp.dataset.r));
  $('acts2').classList.toggle('hide',r.level==='none');
  $('wa').textContent=x.share;$('cp').textContent=x.copy;
}

// A real bank SMS about a failed payment (money debited, not received) is not a scam – the bank may owe ₹100/day.
// Shown to visitors in India only (data-in). The link carries only the problem type, never the message text.
function failedPay(t){
  t=(t||'').toLowerCase();
  if(!/(debited|deducted|withdrawn|काट|डेबिट)/.test(t)||!/(fail|declin|unsuccess|not (been )?(credited|received|dispensed)|pending|revers|विफल|असफल)/.test(t))return '';
  const r=/\batm\b|cash|एटीएम/.test(t)?'y_atm':/(merchant|pos|card|swipe|order|shop)/.test(t)?'y_merchant':'y_upi';
  const x=L==='hi'?['💸 <b>यह फेल हुआ भुगतान लगता है, स्कैम नहीं।</b> अगर पैसा RBI की तय तारीख तक वापस नहीं आया, तो बैंक को आपको ₹100 रोज़ देने होते हैं।','मेरा केस जाँचें और शिकायत पत्र पाएँ →']
    :['💸 <b>This looks like a failed payment, not a scam.</b> If the money isn\'t back by RBI\'s deadline, your bank owes you ₹100 a day.','Check my case and get the complaint letter →'];
  return `<p class="xlink fpay" data-in>${x[0]} <a href="https://rajeshrana641.github.io/claimshield/?reason=${r}#check" target="_blank" rel="noopener" data-r="${r}">${x[1]}</a> <span class="note">(ClaimShield, free)</span></p>`;
}

function reasons(r){
  const x=T[L],a=r.hits.slice().sort((p,q)=>q.w-p.w).map(h=>h.t[L]);
  r.ls.filter(l=>l.w>=2).forEach(l=>a.push(l.f.map(f=>f.startsWith('fake:')?x.lf.fake(f.slice(5)):x.lf[f]).join(' ')));
  return a.slice(0,4);
}

function run(){
  const v=$('msg').value;
  last=check(v);render(last);
  if(last.level){V.track('scam-check-'+last.level);try{$('res').scrollIntoView({behavior:'smooth',block:'nearest'});}catch(e){}}
}

$('go').addEventListener('click',run);
$('msg').addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey))run();});
$('clr').addEventListener('click',()=>{$('msg').value='';$('res').innerHTML='';$('acts2').classList.add('hide');$('msg').focus();});
$('paste').addEventListener('click',async()=>{try{$('msg').value=await navigator.clipboard.readText();run();}catch(e){$('msg').focus();}});
document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>{L=b.dataset.lang;
  document.querySelectorAll('[data-lang]').forEach(c=>c.setAttribute('aria-pressed',c===b));todo();if(last)render(last);}));
document.querySelectorAll('[data-lang]').forEach(c=>c.setAttribute('aria-pressed',c.dataset.lang===L));
const EX={
 kyc:'Dear Customer, your SBI YONO account will be BLOCKED today. Update your PAN KYC immediately: http://sbi-kyc-update.xyz/login',
 arrest:'This is Mumbai Police cyber cell. A parcel in your name with drugs was seized by customs. An arrest warrant is issued. Join the video call for your statement and do not tell anyone.',
 job:'Part time job! Like YouTube videos and earn ₹3000 per day from home. Contact HR on Telegram: t.me/hr_desk_task',
 hi:'प्रिय ग्राहक, आपका बिजली कनेक्शन आज रात 9:30 बजे काट दिया जाएगा. तुरंत बिजली अधिकारी से संपर्क करें 98XXXXXX21',
};
document.querySelectorAll('[data-ex]').forEach(b=>b.addEventListener('click',()=>{$('msg').value=EX[b.dataset.ex];run();V.track('scam-example');}));
$('wa').addEventListener('click',async()=>{
  if(!last)return;const text=T[L].msg(reasons(last));V.track('scam-warn-share');
  if(navigator.share){try{await navigator.share({text});return;}catch(e){if(e&&e.name==='AbortError')return;}}
  window.open('https://wa.me/?text='+encodeURIComponent(text),'_blank','noopener');
});
$('cp').addEventListener('click',async()=>{
  if(!last)return;try{await navigator.clipboard.writeText(T[L].msg(reasons(last)));$('cp').textContent=T[L].copied;V.track('scam-warn-copy');setTimeout(()=>$('cp').textContent=T[L].copy,1800);}catch(e){}
});
// ---- screenshots: read the text on this device with Tesseract (open source, loaded only when needed) ----
const OT={en:{load:'Getting the text reader ready (first time only, about 8 MB)…',read:(i,n,p)=>`Reading screenshot${n>1?` ${i} of ${n}`:''}… ${p}%`,
   none:'No text found in that picture. Try a sharper screenshot, or paste the text.',fail:'Could not read the picture on this device. Please paste the text instead.',
   done:'Text read from your screenshot – check it below, fix any wrong words, and tap Check again if needed.'},
 hi:{load:'टेक्स्ट पढ़ने वाला टूल तैयार हो रहा है (सिर्फ़ पहली बार, लगभग 8 MB)…',read:(i,n,p)=>`स्क्रीनशॉट पढ़ा जा रहा है${n>1?` (${i}/${n})`:''}… ${p}%`,
   none:'फोटो में कोई टेक्स्ट नहीं मिला. साफ़ स्क्रीनशॉट डालें या टेक्स्ट पेस्ट करें.',fail:'इस फ़ोन पर फोटो पढ़ी नहीं जा सकी. कृपया टेक्स्ट पेस्ट करें.',
   done:'स्क्रीनशॉट से टेक्स्ट पढ़ लिया – नीचे देखें, कोई शब्द गलत हो तो ठीक करें और ज़रूरत हो तो फिर जाँचें.'}};
let worker=null,workerP=null,curImg=0,nImg=0;
const ost=$('ost'),base=new URL('vendor/tesseract/',document.baseURI).href;
const say=t=>{if(ost)ost.textContent=t;};
function loadScript(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s);});}
function getWorker(){
  if(workerP)return workerP;
  workerP=(async()=>{
    say(OT[L].load);
    if(!window.Tesseract)await loadScript(base+'tesseract.min.js');
    worker=await window.Tesseract.createWorker(['eng','hin'],1,{workerPath:base+'worker.min.js',corePath:base,langPath:base+'lang',workerBlobURL:false,
      logger:m=>{if(m.status==='recognizing text')say(OT[L].read(curImg,nImg,Math.round(m.progress*100)));}});
    return worker;
  })();
  workerP.catch(()=>{workerP=null;});
  return workerP;
}
// greyscale, white background, dark text; small screenshots are enlarged so letters are big enough
async function prep(file){
  let src;
  if(V.loadImage){src=(await V.loadImage(file,2400)).canvas;}
  else{const bm=await createImageBitmap(file);src=document.createElement('canvas');src.width=bm.width;src.height=bm.height;src.getContext('2d').drawImage(bm,0,0);}
  const k=src.width<1000?2:1,c=document.createElement('canvas');c.width=src.width*k;c.height=src.height*k;
  const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(src,0,0,c.width,c.height);
  const d=g.getImageData(0,0,c.width,c.height),p=d.data;let sum=0;
  for(let i=0;i<p.length;i+=4){const y=0.299*p[i]+0.587*p[i+1]+0.114*p[i+2];p[i]=p[i+1]=p[i+2]=y;sum+=y;}
  if(sum/(p.length/4)<128)for(let i=0;i<p.length;i+=4)p[i]=p[i+1]=p[i+2]=255-p[i]; // dark mode → light
  g.putImageData(d,0,0);return c;
}
// drop the phone's status bar and chat chrome that only add noise
const tidy=t=>t.split('\n').map(l=>l.replace(/\s+/g,' ').trim()).filter(l=>l&&!/^[\d:.\s]+(am|pm)?\s*[✓✔vV]*$/i.test(l)&&!/^(type a message|message|text message|today|yesterday)$/i.test(l)).join('\n');
async function readShots(files){
  files=[...files].filter(f=>f&&(/^image\//.test(f.type)||/\.(heic|heif|jpe?g|png|webp)$/i.test(f.name||'')));
  if(!files.length)return;
  V.track('scam-ocr');$('go').disabled=true;
  try{
    const w=await getWorker(),parts=[];nImg=files.length;
    for(let i=0;i<files.length;i++){
      curImg=i+1;say(OT[L].read(curImg,nImg,0));
      const r=await w.recognize(await prep(files[i]));
      parts.push(tidy(r.data.text||''));
    }
    const text=parts.filter(Boolean).join('\n\n');
    if(!text.trim()){say(OT[L].none);return;}
    const box=$('msg');box.value=(box.value.trim()?box.value.trim()+'\n\n':'')+text;
    say(OT[L].done);run();
  }catch(e){console.error(e);say(OT[L].fail);V.track('scam-ocr-fail');}
  finally{$('go').disabled=false;}
}
$('shot').addEventListener('change',e=>{readShots(e.target.files);e.target.value='';});
const drop=$('drop');
['dragover','dragenter'].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.add('over');}));
['dragleave','drop'].forEach(ev=>drop.addEventListener(ev,()=>drop.classList.remove('over')));
drop.addEventListener('drop',e=>{e.preventDefault();readShots(e.dataTransfer.files);});
window.addEventListener('dragover',e=>e.preventDefault());window.addEventListener('drop',e=>{if(!drop.contains(e.target)){e.preventDefault();readShots(e.dataTransfer.files);}});
document.addEventListener('paste',e=>{const f=[...(e.clipboardData&&e.clipboardData.files||[])];if(f.length){e.preventDefault();readShots(f);}});
// screenshots shared from the gallery / WhatsApp through the Android share sheet
if(V.takeShared)V.takeShared().then(f=>{if(f.length){readShots(f).finally(()=>V.clearShared&&V.clearShared());}});

// text shared from another app (Android share sheet) or a link with #t=
function fromHash(){
  const h=location.hash.match(/[#&]t=([^&]*)/);
  if(h){try{$('msg').value=decodeURIComponent(h[1]);history.replaceState(null,'',location.pathname+location.search);run();V.track('scam-shared-in');}catch(e){}}
}
todo();fromHash();window.addEventListener('hashchange',fromHash);
window.ScamCheck={check};
})();
