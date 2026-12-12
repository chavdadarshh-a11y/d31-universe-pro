/**
 * D31 Method notes (t275u) — real content from Darshan's NotebookLM notebooks (verified 2026-12-12), nothing invented:
 *  • RULES  = the D31 analysis protocol (notebooks 1 "Exercise Visual Knowledge Base and Annotation Protocol", 2 "Muscle Anatomy Visual Reference Index",
 *             3 "Exercise Annotation Style Guide", 6 "Visual Annotation and Technique Analysis Guidelines")
 *  • NOTES  = movement notes from the post notebooks 501 "DRAGON FLAG SKULL CRUSHERS" and 502 "FRONT SQUATS" (post numbers match the app's #501 / #502)
 * Pure data, no imports.
 */
export type L3 = { en: string; hi: string; gu: string }
export const METHOD_RULES: L3[] = [
  { en: 'Observable evidence only: judged from what is visible in your photo or video.', hi: 'सिर्फ़ दिखने वाला सबूत: जो आपकी फ़ोटो या वीडियो में साफ़ दिखता है, उसी से जाँच.', gu: 'ફક્ત દેખાતો પુરાવો: તમારા ફોટો કે વીડિયોમાં જે સ્પષ્ટ દેખાય તેના પરથી જ ચકાસણી.' },
  { en: 'No made-up numbers or references.', hi: 'कोई बनावटी आँकड़े या रेफ़रेंस नहीं.', gu: 'કોઈ બનાવટી આંકડા કે રેફરન્સ નહીં.' },
  { en: 'Your original photo or video is never altered. Marks are drawn on top.', hi: 'आपकी ओरिजिनल फ़ोटो या वीडियो कभी नहीं बदलती. निशान ऊपर से बनते हैं.', gu: 'તમારો અસલ ફોટો કે વીડિયો ક્યારેય બદલાતો નથી. નિશાન ઉપર દોરવામાં આવે છે.' },
  { en: 'Muscle overlays stay see-through: opacity is capped at 70%.', hi: 'मसल ओवरले पारदर्शी रहते हैं: ओपेसिटी अधिकतम 70%.', gu: 'મસલ ઓવરલે પારદર્શક રહે છે: ઓપેસિટી વધુમાં વધુ 70%.' },
  { en: 'Muscles are ranked primary, secondary or stabilizer, with colour-coded form markers (green / yellow / red).', hi: 'मसल्स प्राइमरी, सेकेंडरी या स्टेबलाइज़र में रैंक होते हैं, फ़ॉर्म मार्कर के रंग (हरा / पीला / लाल) के साथ.', gu: 'મસલ્સ પ્રાઇમરી, સેકન્ડરી કે સ્ટેબિલાઇઝર તરીકે ક્રમબદ્ધ થાય છે, ફોર્મ માર્કરના રંગ (લીલો / પીળો / લાલ) સાથે.' },
  { en: 'Every upload is analysed fresh.', hi: 'हर अपलोड का एनालिसिस नए सिरे से होता है.', gu: 'દરેક અપલોડનું એનાલિસિસ નવેસરથી થાય છે.' },
  { en: 'Joint angles are estimates.', hi: 'जोड़ों के एंगल अनुमान होते हैं.', gu: 'સાંધાના એંગલ અંદાજ હોય છે.' },
  { en: 'Text on the picture stays short.', hi: 'तस्वीर पर लिखा टेक्स्ट छोटा रहता है.', gu: 'ચિત્ર પરનું લખાણ ટૂંકું રહે છે.' },
  { en: 'The coaching reply is structured and clear.', hi: 'कोचिंग जवाब सुव्यवस्थित और साफ़ होता है.', gu: 'કોચિંગ જવાબ વ્યવસ્થિત અને સ્પષ્ટ હોય છે.' },
  { en: 'No medical diagnosis.', hi: 'कोई मेडिकल डायग्नोसिस नहीं.', gu: 'કોઈ મેડિકલ નિદાન નહીં.' },
]
export interface MethodNote { post: number; title: L3; summary?: L3; cues: L3[] }
export const METHOD_NOTES: MethodNote[] = [
  {
    post: 501,
    title: { en: 'Dragon Flag Skull Crushers', hi: 'ड्रैगन फ़्लैग स्कल क्रशर्स', gu: 'ડ્રેગન ફ્લેગ સ્કલ ક્રશર્સ' },
    summary: { en: 'A hybrid move: single-leg glute bridge + barbell pullover + an isometric core hold.', hi: 'हाइब्रिड मूव: सिंगल-लेग ग्लूट ब्रिज + बारबेल पुलओवर + आइसोमेट्रिक कोर होल्ड.', gu: 'હાઇબ્રિડ મૂવ: સિંગલ-લેગ ગ્લૂટ બ્રિજ + બારબેલ પુલઓવર + આઇસોમેટ્રિક કોર હોલ્ડ.' },
    cues: [
      { en: 'Front core, obliques and lats resist gravitational shear.', hi: 'फ़्रंट कोर, ऑब्लिक्स और लैट्स गुरुत्वाकर्षण के शियर को रोकते हैं.', gu: 'ફ્રન્ટ કોર, ઓબ્લિક્સ અને લેટ્સ ગુરુત્વાકર્ષણના શિયરનો સામનો કરે છે.' },
    ],
  },
  {
    post: 502,
    title: { en: 'Front Squats', hi: 'फ़्रंट स्क्वॉट्स', gu: 'ફ્રન્ટ સ્ક્વૉટ્સ' },
    cues: [
      { en: 'Set up with the Valsalva maneuver.', hi: 'वाल्साल्वा मैन्युवर के साथ सेटअप करें.', gu: 'વાલ્સાલ્વા મેન્યુવર સાથે સેટઅપ કરો.' },
      { en: 'Bar path stays vertical, over the mid-foot.', hi: 'बार का रास्ता सीधा रहे, पैर के बीच (मिड-फ़ुट) के ऊपर.', gu: 'બારનો માર્ગ સીધો રહે, પગના વચ્ચેના ભાગ (મિડ-ફૂટ) ઉપર.' },
      { en: 'Shin and torso angles match at full depth.', hi: 'पूरी गहराई पर शिन और धड़ के एंगल मिलते हों.', gu: 'પૂરી ઊંડાઈએ શિન અને ધડના એંગલ સરખા રહે.' },
      { en: 'Heels stay down.', hi: 'एड़ियाँ ज़मीन पर रहें.', gu: 'એડીઓ જમીન પર રહે.' },
      { en: 'Drive up explosively and vertically.', hi: 'विस्फोटक ढंग से सीधे ऊपर ड्राइव करें.', gu: 'વિસ્ફોટક રીતે સીધા ઉપર ડ્રાઇવ કરો.' },
      { en: 'Keep upper back, hips and knees aligned in 3D.', hi: 'ऊपरी पीठ, हिप्स और घुटने 3D में एक लाइन में रखें.', gu: 'ઉપરની પીઠ, હિપ્સ અને ઘૂંટણ 3Dમાં એક લાઇનમાં રાખો.' },
    ],
  },
]
