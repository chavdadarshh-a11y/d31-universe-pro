/**
 * D31.UNIVERSE · Aura Signature Workouts (6 formats) — EN / हिं / ગુ + Beginner / Intermediate / Advanced.
 * Source: /workspace/d31-aura-workouts (Multiverse build, generated 2026-12-13). UI: src/screens/Aura.tsx (#/train/aura).
 * - Lang, Level, D31Layer, Pillar, PlanItem, ProgramDay come from ../types (same names as the live app).
 * - Every move id resolves in src/data/exercises.ts: 31 reused existing ids + the 15 isNew moves now added there (scripts/test-aura.ts checks it).
 * - Rx mirrors PlanItem { sets, reps | secs, rest } and adds tempo, rpe, target (all suggestions only).
 * GENERATED from source-data/ — edit the sources, not this file.
 */
import type { D31Layer, Lang, Level, Pillar, PlanItem, ProgramDay } from '../types'

export type L10n<T = string> = Record<Lang, T>
export type MoveText = { name: string; form: string; aura: string }
export type Rx = { sets: number; reps?: number; secs?: number; rest: number; tempo: string; rpe: number; target?: string }
export type MoveLevel = { variant: L10n }
export type AuraMove = {
  id: string
  /** true = not in exercises.ts yet */
  isNew: boolean
  inApp: boolean
  appName: string | null
  layer: D31Layer
  pillar: Pillar
  category: 'strength' | 'calisthenics' | 'mobility' | 'cardio'
  tracking: 'reps' | 'time'
  en: MoveText
  hi: MoveText
  gu: MoveText
  levels: Record<Level, MoveLevel>
}
export type AuraStep = { exId: string; role: string; minute?: number; rx: Record<Level, Rx> }
export type AuraBlock = { id: string; title: L10n; minutes: number; steps: AuraStep[] }
export type AuraLetter = { letter: string; exId: string; unit: L10n; rx: Record<Level, Rx> }
export type AuraTier = { id: string; tier: number; accent: string; colorName: L10n; name: L10n; appLevels: string; suggestedLevel: Level; gate: L10n; stations: { pillar: Pillar; exId: string; rx: Record<Level, Rx> }[] }
export type AuraFormat = {
  id: string; number: number; type: string; accent: string
  name: L10n; aura: L10n; tagline: L10n; summary: L10n
  durationMin: number | null; rounds: number; equipment: string[]; rules: L10n[]
  blocks?: AuraBlock[]; letters?: AuraLetter[]; tiers?: AuraTier[]
}
export type AuraPack = {
  meta: { title: string; version: string; generated: string; languages: Lang[]; levels: Level[]; conventions: string }
  labels: {
    level: Record<Level, L10n>; levelDesc: Record<Level, L10n>
    layer: Record<D31Layer, { name: L10n; sub: L10n }>; pillar: Record<Pillar, L10n>
    role: Record<string, L10n>; notation: L10n; safety: L10n
  }
  moves: AuraMove[]
  formats: AuraFormat[]
}

export const AURA: AuraPack = {
 "meta": {
  "title": "D31.UNIVERSE · Aura Signature Workouts",
  "version": "1.0.0",
  "generated": "2026-12-13T07:12:20.640Z",
  "languages": [
   "en",
   "hi",
   "gu"
  ],
  "levels": [
   "beginner",
   "intermediate",
   "advanced"
  ],
  "conventions": "Lang/Level/D31Layer/Pillar match src/types.ts. Move ids reuse src/data/exercises.ts ids; moves with isNew=true are NOT in exercises.ts yet. Rx fields mirror PlanItem (sets, reps|secs, rest) plus tempo, rpe, target."
 },
 "labels": {
  "level": {
   "beginner": {
    "en": "Beginner",
    "hi": "बिगिनर",
    "gu": "બિગિનર"
   },
   "intermediate": {
    "en": "Intermediate",
    "hi": "इंटरमीडिएट",
    "gu": "ઇન્ટરમીડિયેટ"
   },
   "advanced": {
    "en": "Advanced",
    "hi": "एडवांस्ड",
    "gu": "એડવાન્સ્ડ"
   }
  },
  "levelDesc": {
   "beginner": {
    "en": "New or returning after a long break",
    "hi": "नए हैं या लंबे ब्रेक के बाद लौटे हैं",
    "gu": "નવા છો અથવા લાંબા બ્રેક પછી પાછા આવ્યા છો"
   },
   "intermediate": {
    "en": "6+ months of regular training",
    "hi": "6+ महीने से नियमित ट्रेनिंग",
    "gu": "6+ મહિનાથી નિયમિત ટ્રેનિંગ"
   },
   "advanced": {
    "en": "2+ years, chasing skills or big numbers",
    "hi": "2+ साल, स्किल्स या बड़े नंबर",
    "gu": "2+ વર્ષ, સ્કિલ્સ કે મોટા નંબર"
   }
  },
  "layer": {
   "RANGE": {
    "name": {
     "en": "RANGE",
     "hi": "रेंज",
     "gu": "રેન્જ"
    },
    "sub": {
     "en": "Joint Freedom",
     "hi": "जोड़ों की आज़ादी",
     "gu": "સાંધાની આઝાદી"
    }
   },
   "CONTROL": {
    "name": {
     "en": "CONTROL",
     "hi": "कंट्रोल",
     "gu": "કંટ્રોલ"
    },
    "sub": {
     "en": "Body Mastery",
     "hi": "शरीर पर काबू",
     "gu": "શરીર પર કાબૂ"
    }
   },
   "FORCE": {
    "name": {
     "en": "FORCE",
     "hi": "फ़ोर्स",
     "gu": "ફોર્સ"
    },
    "sub": {
     "en": "Raw Strength",
     "hi": "असली ताक़त",
     "gu": "સાચી તાકાત"
    }
   },
   "EXPRESSION": {
    "name": {
     "en": "EXPRESSION",
     "hi": "एक्सप्रेशन",
     "gu": "એક્સપ્રેશન"
    },
    "sub": {
     "en": "Skill Power",
     "hi": "हुनर की ताक़त",
     "gu": "કૌશલ્યની તાકાત"
    }
   },
   "IDENTITY": {
    "name": {
     "en": "IDENTITY",
     "hi": "आइडेंटिटी",
     "gu": "આઇડેન્ટિટી"
    },
    "sub": {
     "en": "Signature Mastery",
     "hi": "अपनी पहचान",
     "gu": "પોતાની ઓળખ"
    }
   }
  },
  "pillar": {
   "muscles": {
    "en": "Muscles",
    "hi": "मसल्स",
    "gu": "મસલ્સ"
   },
   "powerlifting": {
    "en": "Powerlifting",
    "hi": "पावरलिफ्टिंग",
    "gu": "પાવરલિફ્ટિંગ"
   },
   "calisthenics": {
    "en": "Calisthenics + Balance",
    "hi": "कैलिस्थेनिक्स + बैलेंस",
    "gu": "કેલિસ્થેનિક્સ + બેલેન્સ"
   },
   "mobility": {
    "en": "Mobility",
    "hi": "मोबिलिटी",
    "gu": "મોબિલિટી"
   },
   "conditioning": {
    "en": "Conditioning",
    "hi": "कंडीशनिंग",
    "gu": "કન્ડિશનિંગ"
   },
   "personality": {
    "en": "Personality",
    "hi": "पर्सनैलिटी",
    "gu": "પર્સનાલિટી"
   }
  },
  "role": {
   "force": {
    "en": "Force",
    "hi": "फ़ोर्स",
    "gu": "ફોર્સ"
   },
   "control": {
    "en": "Control",
    "hi": "कंट्रोल",
    "gu": "કંટ્રોલ"
   },
   "mobility": {
    "en": "Mobility / Balance",
    "hi": "मोबिलिटी / बैलेंस",
    "gu": "મોબિલિટી / બેલેન્સ"
   },
   "reset": {
    "en": "Breath & Posture Reset",
    "hi": "साँस और पोश्चर रीसेट",
    "gu": "શ્વાસ અને પોશ્ચર રીસેટ"
   },
   "prime": {
    "en": "Prime",
    "hi": "प्राइम",
    "gu": "પ્રાઇમ"
   },
   "balance": {
    "en": "Balance",
    "hi": "बैलेंस",
    "gu": "બેલેન્સ"
   },
   "range": {
    "en": "Range",
    "hi": "रेंज",
    "gu": "રેન્જ"
   },
   "heavy": {
    "en": "Heavy",
    "hi": "हेवी",
    "gu": "હેવી"
   },
   "air": {
    "en": "Explosive / Air",
    "hi": "एक्सप्लोसिव / एयर",
    "gu": "એક્સ્પ્લોઝિવ / એર"
   },
   "strength": {
    "en": "Strength set",
    "hi": "स्ट्रेंथ सेट",
    "gu": "સ્ટ્રેન્થ સેટ"
   },
   "rest": {
    "en": "During rest",
    "hi": "रेस्ट के दौरान",
    "gu": "રેસ્ટ દરમિયાન"
   },
   "finisher": {
    "en": "Finisher",
    "hi": "फ़िनिशर",
    "gu": "ફિનિશર"
   }
  },
  "notation": {
   "en": "Tempo = lowering-pause-lifting-top (seconds; X = explosive; \"hold\" = static). RPE = effort out of 10 (RPE 7 ≈ 3 reps left in the tank). Rest is in seconds. Every number is a suggestion — the app logger lets you change anything.",
   "hi": "टेम्पो = नीचे-रुकना-ऊपर-टॉप (सेकंड; X = विस्फोटक; \"hold\" = स्थिर). RPE = 10 में से मेहनत (RPE 7 ≈ 3 रेप बाक़ी). रेस्ट सेकंड में. हर नंबर सिर्फ़ सुझाव है — ऐप के लॉगर में सब बदल सकते हैं.",
   "gu": "ટેમ્પો = નીચે-અટકવું-ઉપર-ટોપ (સેકંડ; X = વિસ્ફોટક; \"hold\" = સ્થિર). RPE = 10 માંથી મહેનત (RPE 7 ≈ 3 રેપ બાકી). રેસ્ટ સેકંડમાં. દરેક નંબર ફક્ત સૂચન છે — એપના લૉગરમાં બધું બદલી શકો."
  },
  "safety": {
   "en": "Coaching guide, not medical advice. Stop any move that causes sharp or joint pain. Heavy lifts need a spotter or safety arms. Never force a stretch, split or Jefferson curl.",
   "hi": "यह कोचिंग गाइड है, मेडिकल सलाह नहीं. तेज़ या जोड़ों का दर्द हो तो मूव तुरंत रोकें. भारी लिफ्ट में स्पॉटर या सेफ़्टी आर्म्स रखें. स्ट्रेच, स्प्लिट या जेफ़रसन कर्ल कभी ज़बरदस्ती न करें.",
   "gu": "આ કોચિંગ ગાઇડ છે, મેડિકલ સલાહ નથી. તીવ્ર કે સાંધાનો દુખાવો થાય તો મૂવ તરત અટકાવો. ભારે લિફ્ટમાં સ્પોટર કે સેફ્ટી આર્મ્સ રાખો. સ્ટ્રેચ, સ્પ્લિટ કે જેફરસન કર્લ ક્યારેય જબરદસ્તી ન કરો."
  }
 },
 "moves": [
  {
   "id": "archer-pull-up",
   "isNew": false,
   "inApp": true,
   "appName": "Archer Pull-Up",
   "layer": "FORCE",
   "pillar": "calisthenics",
   "category": "calisthenics",
   "tracking": "reps",
   "en": {
    "name": "Archer Pull-Up",
    "form": "Wide overhand grip; pull toward one hand while the other arm stays straight, chest to the bar, then switch sides.",
    "aura": "One arm leads. The other stays loyal."
   },
   "hi": {
    "name": "आर्चर पुल-अप",
    "form": "चौड़ी ओवरहैंड ग्रिप; एक हाथ की ओर खिंचें, दूसरी बाँह सीधी रखें, छाती बार तक लाएँ, फिर साइड बदलें.",
    "aura": "एक हाथ आगे, दूसरा साथ निभाए."
   },
   "gu": {
    "name": "આર્ચર પુલ-અપ",
    "form": "પહોળી ઓવરહેન્ડ ગ્રિપ; એક હાથ તરફ ખેંચાઓ, બીજો હાથ સીધો રાખો, છાતી બાર સુધી લાવો, પછી સાઇડ બદલો.",
    "aura": "એક હાથ આગળ, બીજો સાથ આપે."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Band-assisted wide pull-up with a small side shift",
      "hi": "बैंड-असिस्टेड चौड़ा पुल-अप, हल्का साइड शिफ्ट",
      "gu": "બેન્ડ-આસિસ્ટેડ પહોળો પુલ-અપ, હળવો સાઇડ શિફ્ટ"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Full archer; the straight arm may bend ~20° to help",
      "hi": "पूरा आर्चर; सीधी बाँह मदद के लिए ~20° मुड़ सकती है",
      "gu": "પૂરું આર્ચર; સીધો હાથ મદદ માટે ~20° વળી શકે"
     }
    },
    "advanced": {
     "variant": {
      "en": "Straight-arm archer, close to a one-arm pull-up",
      "hi": "सीधी बाँह वाला आर्चर, वन-आर्म पुल-अप के क़रीब",
      "gu": "સીધા હાથવાળું આર્ચર, વન-આર્મ પુલ-અપની નજીક"
     }
    }
   }
  },
  {
   "id": "bulgarian-split-squat",
   "isNew": false,
   "inApp": true,
   "appName": "Bulgarian Split Squat",
   "layer": "CONTROL",
   "pillar": "muscles",
   "category": "strength",
   "tracking": "reps",
   "en": {
    "name": "Bulgarian Split Squat",
    "form": "Rear foot on a bench, torso slightly forward, lower straight down until the front thigh is parallel, drive through the front heel.",
    "aura": "Slow down. Balance is the real weight."
   },
   "hi": {
    "name": "बल्गेरियन स्प्लिट स्क्वाट",
    "form": "पीछे का पैर बेंच पर, धड़ थोड़ा आगे, आगे की जाँघ ज़मीन के समानांतर होने तक सीधे नीचे जाएँ, आगे की एड़ी से ऊपर धकेलें.",
    "aura": "धीरे चलें. असली वज़न बैलेंस है."
   },
   "gu": {
    "name": "બલ્ગેરિયન સ્પ્લિટ સ્ક્વોટ",
    "form": "પાછળનો પગ બેન્ચ પર, ધડ થોડું આગળ, આગળની જાંઘ ફ્લોરની સમાંતર થાય ત્યાં સુધી સીધા નીચે જાઓ, આગળની એડીથી ઉપર ધકેલો.",
    "aura": "ધીમા ચાલો. અસલી વજન બેલેન્સ છે."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Bodyweight, hand on a wall for balance",
      "hi": "बॉडीवेट, बैलेंस के लिए दीवार पर हाथ",
      "gu": "બોડીવેટ, બેલેન્સ માટે દીવાલ પર હાથ"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Dumbbells at your sides, 3-second lowering",
      "hi": "दोनों हाथों में डंबल, 3 सेकंड में नीचे जाएँ",
      "gu": "બંને હાથમાં ડંબલ, 3 સેકંડમાં નીચે જાઓ"
     }
    },
    "advanced": {
     "variant": {
      "en": "Barbell on back or heavy dumbbells, 1-second pause at the bottom",
      "hi": "पीठ पर बारबेल या भारी डंबल, नीचे 1 सेकंड रुकें",
      "gu": "પીઠ પર બારબેલ કે ભારે ડંબલ, નીચે 1 સેકંડ રોકાઓ"
     }
    }
   }
  },
  {
   "id": "chest-to-wall-handstand",
   "isNew": false,
   "inApp": true,
   "appName": "Chest-to-Wall Handstand",
   "layer": "CONTROL",
   "pillar": "calisthenics",
   "category": "calisthenics",
   "tracking": "time",
   "en": {
    "name": "Chest-to-Wall Handstand",
    "form": "Walk your feet up the wall until chest touches it, arms locked, ribs pulled in, push the floor away.",
    "aura": "Upside down, still calm."
   },
   "hi": {
    "name": "चेस्ट-टू-वॉल हैंडस्टैंड",
    "form": "पैरों को दीवार पर चढ़ाएँ जब तक छाती दीवार से न लगे, बाहें लॉक, पसलियाँ अंदर, ज़मीन को धकेलें.",
    "aura": "उल्टे होकर भी शांत."
   },
   "gu": {
    "name": "ચેસ્ટ-ટુ-વોલ હેન્ડસ્ટેન્ડ",
    "form": "પગ દીવાલ પર ચડાવો જ્યાં સુધી છાતી દીવાલને ન અડે, હાથ લૉક, પાંસળીઓ અંદર, ફ્લોરને ધકેલો.",
    "aura": "ઊંધા થઈને પણ શાંત."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Pike hold with feet on a low box or wall, 10–20 s",
      "hi": "पाइक होल्ड, पैर नीचे बॉक्स या दीवार पर, 10–20 सेकंड",
      "gu": "પાઇક હોલ્ડ, પગ નીચા બૉક્સ કે દીવાલ પર, 10–20 સેકંડ"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Full chest-to-wall hold, 30–45 s",
      "hi": "पूरा चेस्ट-टू-वॉल होल्ड, 30–45 सेकंड",
      "gu": "પૂરો ચેસ્ટ-ટુ-વોલ હોલ્ડ, 30–45 સેકંડ"
     }
    },
    "advanced": {
     "variant": {
      "en": "Chest-to-wall with alternating single-hand taps or 60 s hold",
      "hi": "चेस्ट-टू-वॉल में बारी-बारी एक हाथ से टैप, या 60 सेकंड होल्ड",
      "gu": "ચેસ્ટ-ટુ-વોલમાં વારાફરતી એક હાથે ટેપ, અથવા 60 સેકંડ હોલ્ડ"
     }
    }
   }
  },
  {
   "id": "deep-squat-hold",
   "isNew": false,
   "inApp": true,
   "appName": "Deep Squat Hold",
   "layer": "RANGE",
   "pillar": "mobility",
   "category": "mobility",
   "tracking": "time",
   "en": {
    "name": "Deep Squat Hold",
    "form": "Feet shoulder-width, toes out, sink until hips are below knees, chest up, push knees out with elbows.",
    "aura": "The floor is a chair. Sit like you own it."
   },
   "hi": {
    "name": "डीप स्क्वाट होल्ड",
    "form": "पैर कंधे जितने चौड़े, पंजे बाहर, कूल्हे घुटनों से नीचे आने तक बैठें, छाती ऊपर, कोहनी से घुटने बाहर धकेलें.",
    "aura": "ज़मीन ही कुर्सी है. मालिक की तरह बैठें."
   },
   "gu": {
    "name": "ડીપ સ્ક્વોટ હોલ્ડ",
    "form": "પગ ખભા જેટલા પહોળા, પંજા બહાર, હિપ્સ ઘૂંટણથી નીચે આવે ત્યાં સુધી બેસો, છાતી ઉપર, કોણીથી ઘૂંટણ બહાર ધકેલો.",
    "aura": "ફ્લોર એ જ ખુરશી છે. માલિકની જેમ બેસો."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Hold a doorframe or TRX for support, 20–30 s",
      "hi": "सपोर्ट के लिए दरवाज़े या TRX को पकड़ें, 20–30 सेकंड",
      "gu": "સપોર્ટ માટે દરવાજો કે TRX પકડો, 20–30 સેકંડ"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Unsupported hold, heels down, 45–60 s",
      "hi": "बिना सहारे, एड़ियाँ नीचे, 45–60 सेकंड",
      "gu": "સપોર્ટ વગર, એડી નીચે, 45–60 સેકંડ"
     }
    },
    "advanced": {
     "variant": {
      "en": "Hold 90–120 s with a slow side-to-side rock and prayer hands",
      "hi": "90–120 सेकंड होल्ड, धीमा साइड-टू-साइड रॉक, हाथ जोड़कर",
      "gu": "90–120 સેકંડ હોલ્ડ, ધીમું સાઇડ-ટુ-સાઇડ રોક, હાથ જોડીને"
     }
    }
   }
  },
  {
   "id": "explosive-push-up",
   "isNew": true,
   "inApp": false,
   "appName": null,
   "layer": "EXPRESSION",
   "pillar": "calisthenics",
   "category": "calisthenics",
   "tracking": "reps",
   "en": {
    "name": "Explosive Push-Up",
    "form": "Lower under control, then press so hard your hands leave the floor; land soft with bent elbows.",
    "aura": "Fast up. Quiet landing."
   },
   "hi": {
    "name": "एक्सप्लोसिव पुश-अप",
    "form": "नियंत्रण से नीचे आएँ, फिर इतनी तेज़ी से धकेलें कि हाथ ज़मीन छोड़ दें; मुड़ी कोहनी के साथ नरमी से उतरें.",
    "aura": "ऊपर तेज़ी से, उतरना बिना आवाज़ के."
   },
   "gu": {
    "name": "એક્સ્પ્લોઝિવ પુશ-અપ",
    "form": "કંટ્રોલથી નીચે આવો, પછી એટલી ઝડપથી ધકેલો કે હાથ ફ્લોર છોડે; વળેલી કોણીથી નરમ ઉતરાણ કરો.",
    "aura": "ઉપર ઝડપથી, ઉતરાણ અવાજ વગર."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Incline push-up on a bench with a fast press, hands stay on it",
      "hi": "बेंच पर इनक्लाइन पुश-अप, तेज़ धक्का, हाथ बेंच पर ही",
      "gu": "બેન્ચ પર ઇન્ક્લાઇન પુશ-અપ, ઝડપી પ્રેસ, હાથ બેન્ચ પર જ"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Floor push-up with hands leaving the floor (hand-lift)",
      "hi": "फ़्लोर पुश-अप, हाथ ज़मीन से उठें (हैंड-लिफ़्ट)",
      "gu": "ફ્લોર પુશ-અપ, હાથ ફ્લોરથી ઊંચકાય (હેન્ડ-લિફ્ટ)"
     }
    },
    "advanced": {
     "variant": {
      "en": "Clap push-up or chest-height plyo push-up",
      "hi": "क्लैप पुश-अप या छाती की ऊँचाई तक प्लायो पुश-अप",
      "gu": "ક્લેપ પુશ-અપ કે છાતીની ઊંચાઈ સુધી પ્લાયો પુશ-અપ"
     }
    }
   }
  },
  {
   "id": "tuck-front-lever",
   "isNew": false,
   "inApp": true,
   "appName": "Tuck Front Lever",
   "layer": "EXPRESSION",
   "pillar": "calisthenics",
   "category": "calisthenics",
   "tracking": "time",
   "en": {
    "name": "Front Lever (Tuck → Full)",
    "form": "Straight arms, shoulders pulled down, hips level with shoulders, back flat; climb the ladder only when it is clean.",
    "aura": "Gravity is negotiating. You decide the terms."
   },
   "hi": {
    "name": "फ्रंट लीवर (टक → फुल)",
    "form": "बाहें सीधी, कंधे नीचे खिंचे, कूल्हे कंधों की लाइन में, पीठ सपाट; लैडर तभी चढ़ें जब होल्ड साफ़ हो.",
    "aura": "ग्रेविटी बातचीत कर रही है. शर्तें आप तय करें."
   },
   "gu": {
    "name": "ફ્રન્ટ લિવર (ટક → ફુલ)",
    "form": "હાથ સીધા, ખભા નીચે ખેંચેલા, હિપ્સ ખભાની લાઇનમાં, પીઠ સપાટ; લેડર ત્યારે જ ચડો જ્યારે હોલ્ડ ચોખ્ખો હોય.",
    "aura": "ગ્રેવિટી વાટાઘાટ કરે છે. શરતો તમે નક્કી કરો."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Dead hang → scapular pull, then 3–5 s tuck hold",
      "hi": "डेड हैंग → स्कैपुलर पुल, फिर 3–5 सेकंड टक होल्ड",
      "gu": "ડેડ હેંગ → સ્કેપ્યુલર પુલ, પછી 3–5 સેકંડ ટક હોલ્ડ"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Advanced tuck hold, 6–10 s",
      "hi": "एडवांस्ड टक होल्ड, 6–10 सेकंड",
      "gu": "એડવાન્સ્ડ ટક હોલ્ડ, 6–10 સેકંડ"
     }
    },
    "advanced": {
     "variant": {
      "en": "Straddle or one-leg front lever, 5–8 s clean",
      "hi": "स्ट्रैडल या वन-लेग फ्रंट लीवर, 5–8 सेकंड साफ़",
      "gu": "સ્ટ્રેડલ કે વન-લેગ ફ્રન્ટ લિવર, 5–8 સેકંડ ચોખ્ખું"
     }
    }
   }
  },
  {
   "id": "goblet-squat",
   "isNew": false,
   "inApp": true,
   "appName": "Goblet Squat",
   "layer": "FORCE",
   "pillar": "muscles",
   "category": "strength",
   "tracking": "reps",
   "en": {
    "name": "Goblet Squat",
    "form": "Hold the weight at your chest, elbows inside knees, sit between your heels, stand by pushing the floor away.",
    "aura": "Chest proud. Depth is honest."
   },
   "hi": {
    "name": "गॉबलेट स्क्वाट",
    "form": "वज़न छाती पर पकड़ें, कोहनी घुटनों के अंदर, एड़ियों के बीच बैठें, ज़मीन को धकेलकर खड़े हों.",
    "aura": "छाती गर्व से ऊँची. गहराई ईमानदार."
   },
   "gu": {
    "name": "ગોબ્લેટ સ્ક્વોટ",
    "form": "વજન છાતી પર પકડો, કોણી ઘૂંટણની અંદર, એડીઓ વચ્ચે બેસો, ફ્લોરને ધકેલીને ઊભા થાઓ.",
    "aura": "છાતી ગર્વથી ઊંચી. ઊંડાઈ પ્રામાણિક."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Light dumbbell (5–10 kg), box behind you for depth",
      "hi": "हल्का डंबल (5–10 किग्रा), गहराई के लिए पीछे बॉक्स",
      "gu": "હળવું ડંબલ (5–10 કિગ્રા), ઊંડાઈ માટે પાછળ બૉક્સ"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Moderate dumbbell/kettlebell (12–24 kg), 3-second lowering",
      "hi": "मध्यम डंबल/केटलबेल (12–24 किग्रा), 3 सेकंड में नीचे",
      "gu": "મધ્યમ ડંબલ/કેટલબેલ (12–24 કિગ્રા), 3 સેકંડમાં નીચે"
     }
    },
    "advanced": {
     "variant": {
      "en": "Heavy kettlebell (28 kg+) with a 2-second bottom pause",
      "hi": "भारी केटलबेल (28 किग्रा+), नीचे 2 सेकंड रुकें",
      "gu": "ભારે કેટલબેલ (28 કિગ્રા+), નીચે 2 સેકંડ રોકાઓ"
     }
    }
   }
  },
  {
   "id": "hollow-hold",
   "isNew": false,
   "inApp": true,
   "appName": "Hollow Body Hold",
   "layer": "CONTROL",
   "pillar": "calisthenics",
   "category": "calisthenics",
   "tracking": "time",
   "en": {
    "name": "Hollow Body Hold",
    "form": "Lower back glued to the floor, arms overhead, legs low and straight, ribs down, shoulders lifted.",
    "aura": "Zero slack. Total tension."
   },
   "hi": {
    "name": "हॉलो बॉडी होल्ड",
    "form": "पीठ का निचला हिस्सा ज़मीन से चिपका, बाहें ऊपर, पैर नीचे सीधे, पसलियाँ अंदर, कंधे उठे.",
    "aura": "ज़रा भी ढील नहीं. पूरा टेंशन."
   },
   "gu": {
    "name": "હોલો બોડી હોલ્ડ",
    "form": "પીઠનો નીચલો ભાગ ફ્લોર પર ચોંટેલો, હાથ ઉપર, પગ નીચા અને સીધા, પાંસળીઓ અંદર, ખભા ઊંચા.",
    "aura": "જરાય ઢીલ નહીં. પૂરો ટેન્શન."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Tucked knees, arms by your sides, 15–20 s",
      "hi": "घुटने मुड़े, बाहें बग़ल में, 15–20 सेकंड",
      "gu": "ઘૂંટણ વળેલા, હાથ બાજુમાં, 15–20 સેકંડ"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Full hollow, arms overhead, 30–40 s",
      "hi": "पूरा हॉलो, बाहें ऊपर, 30–40 सेकंड",
      "gu": "પૂરું હોલો, હાથ ઉપર, 30–40 સેકંડ"
     }
    },
    "advanced": {
     "variant": {
      "en": "Hollow rock (slow) or hold 60 s with ankle weights",
      "hi": "स्लो हॉलो रॉक, या एंकल वेट के साथ 60 सेकंड होल्ड",
      "gu": "ધીમું હોલો રોક, અથવા એન્કલ વેઇટ સાથે 60 સેકંડ હોલ્ડ"
     }
    }
   }
  },
  {
   "id": "inverted-row",
   "isNew": false,
   "inApp": true,
   "appName": "Inverted Row",
   "layer": "CONTROL",
   "pillar": "calisthenics",
   "category": "calisthenics",
   "tracking": "reps",
   "en": {
    "name": "Inverted Row",
    "form": "Body in one straight line under a bar, pull your chest to the bar, squeeze shoulder blades, lower slowly.",
    "aura": "Pull like you mean it."
   },
   "hi": {
    "name": "इनवर्टेड रो",
    "form": "बार के नीचे शरीर एक सीधी लाइन में, छाती बार तक खींचें, कंधे की हड्डियाँ भींचें, धीरे नीचे आएँ.",
    "aura": "खींचिए, पूरे इरादे से."
   },
   "gu": {
    "name": "ઇન્વર્ટેડ રો",
    "form": "બારની નીચે શરીર એક સીધી લાઇનમાં, છાતી બાર સુધી ખેંચો, ખભાના હાડકાં ભીંસો, ધીમે નીચે આવો.",
    "aura": "ખેંચો, પૂરા ઇરાદાથી."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "High bar, knees bent, body more upright",
      "hi": "ऊँचा बार, घुटने मुड़े, शरीर ज़्यादा सीधा",
      "gu": "ઊંચો બાર, ઘૂંટણ વળેલા, શરીર વધુ સીધું"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Waist-height bar, legs straight, heels on the floor",
      "hi": "कमर की ऊँचाई का बार, पैर सीधे, एड़ियाँ ज़मीन पर",
      "gu": "કમરની ઊંચાઈનો બાર, પગ સીધા, એડી ફ્લોર પર"
     }
    },
    "advanced": {
     "variant": {
      "en": "Feet elevated, 2-second hold at the top, or weighted vest",
      "hi": "पैर ऊँचे, ऊपर 2 सेकंड होल्ड, या वेटेड वेस्ट",
      "gu": "પગ ઊંચા, ઉપર 2 સેકંડ હોલ્ડ, અથવા વેઇટેડ વેસ્ટ"
     }
    }
   }
  },
  {
   "id": "jefferson-curl",
   "isNew": true,
   "inApp": false,
   "appName": null,
   "layer": "RANGE",
   "pillar": "mobility",
   "category": "mobility",
   "tracking": "reps",
   "en": {
    "name": "Jefferson Curl",
    "form": "Standing on a low box, roll down one vertebra at a time with a light weight, then reverse up slowly. Never force it.",
    "aura": "Every bone in the spine gets a vote."
   },
   "hi": {
    "name": "जेफ़रसन कर्ल",
    "form": "छोटे बॉक्स पर खड़े होकर हल्के वज़न के साथ रीढ़ को एक-एक हड्डी करके नीचे रोल करें, फिर धीरे उसी तरह ऊपर आएँ. ज़बरदस्ती नहीं.",
    "aura": "रीढ़ की हर हड्डी की अपनी आवाज़ है."
   },
   "gu": {
    "name": "જેફરસન કર્લ",
    "form": "નીચા બૉક્સ પર ઊભા રહી હળવા વજન સાથે કરોડરજ્જુને એક-એક મણકો કરીને નીચે રોલ કરો, પછી ધીમે એ જ રીતે ઉપર આવો. જબરદસ્તી નહીં.",
    "aura": "કરોડરજ્જુના દરેક મણકાનો અવાજ ગણાય."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Bodyweight only, knees soft, stop where hamstrings tighten",
      "hi": "सिर्फ़ बॉडीवेट, घुटने हल्के मुड़े, हैमस्ट्रिंग कसने पर रुकें",
      "gu": "ફક્ત બોડીવેટ, ઘૂંટણ થોડા વળેલા, હેમસ્ટ્રિંગ ખેંચાય ત્યાં અટકો"
     }
    },
    "intermediate": {
     "variant": {
      "en": "2–5 kg plate, 5-second lowering, off a low step",
      "hi": "2–5 किग्रा प्लेट, 5 सेकंड में नीचे, छोटी सीढ़ी से",
      "gu": "2–5 કિગ્રા પ્લેટ, 5 સેકંડમાં નીચે, નાના સ્ટેપ પરથી"
     }
    },
    "advanced": {
     "variant": {
      "en": "Light load (8–15 kg), 6-second lowering, never to pain",
      "hi": "हल्का लोड (8–15 किग्रा), 6 सेकंड में नीचे, दर्द तक कभी नहीं",
      "gu": "હળવો લોડ (8–15 કિગ્રા), 6 સેકંડમાં નીચે, દુખાવા સુધી ક્યારેય નહીં"
     }
    }
   }
  },
  {
   "id": "kettlebell-swing",
   "isNew": true,
   "inApp": false,
   "appName": null,
   "layer": "FORCE",
   "pillar": "conditioning",
   "category": "strength",
   "tracking": "reps",
   "en": {
    "name": "Kettlebell Swing",
    "form": "Hinge back, hike the bell between your thighs, snap the hips forward so the bell floats to chest height; arms are ropes.",
    "aura": "Hips throw it. Arms just hold on."
   },
   "hi": {
    "name": "केटलबेल स्विंग",
    "form": "पीछे हिंज करें, केटलबेल जाँघों के बीच से पीछे ले जाएँ, कूल्हे आगे झटकें ताकि बेल छाती की ऊँचाई तक तैरे; बाहें सिर्फ़ रस्सी हैं.",
    "aura": "कूल्हे उछालें, बाहें बस पकड़े रहें."
   },
   "gu": {
    "name": "કેટલબેલ સ્વિંગ",
    "form": "પાછળ હિન્જ કરો, કેટલબેલ જાંઘ વચ્ચેથી પાછળ લો, હિપ્સ આગળ ઝટકો જેથી બેલ છાતીની ઊંચાઈ સુધી તરે; હાથ ફક્ત દોરડા છે.",
    "aura": "હિપ્સ ફેંકે, હાથ બસ પકડી રાખે."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Light kettlebell (8–12 kg), hip-hinge deadlift to hike, swing to waist height",
      "hi": "हल्की केटलबेल (8–12 किग्रा), हिप-हिंज से, कमर की ऊँचाई तक स्विंग",
      "gu": "હળવી કેટલબેલ (8–12 કિગ્રા), હિપ-હિન્જથી, કમરની ઊંચાઈ સુધી સ્વિંગ"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Two-hand swing 16–24 kg to chest height",
      "hi": "दोनों हाथों से स्विंग 16–24 किग्रा, छाती की ऊँचाई तक",
      "gu": "બંને હાથે સ્વિંગ 16–24 કિગ્રા, છાતીની ઊંચાઈ સુધી"
     }
    },
    "advanced": {
     "variant": {
      "en": "One-arm swing 24 kg+ (alternate), or heavy two-hand 32 kg",
      "hi": "वन-आर्म स्विंग 24 किग्रा+ (बारी-बारी), या भारी दो-हाथ 32 किग्रा",
      "gu": "વન-આર્મ સ્વિંગ 24 કિગ્રા+ (વારાફરતી), અથવા ભારે બે-હાથ 32 કિગ્રા"
     }
    }
   }
  },
  {
   "id": "l-sit",
   "isNew": false,
   "inApp": true,
   "appName": "L-Sit",
   "layer": "CONTROL",
   "pillar": "calisthenics",
   "category": "calisthenics",
   "tracking": "time",
   "en": {
    "name": "L-Sit",
    "form": "Push the floor or parallettes away, arms locked, shoulders down, legs straight and lifted, toes pointed.",
    "aura": "Hold the line. Let it hurt quietly."
   },
   "hi": {
    "name": "एल-सिट",
    "form": "ज़मीन या पैरेलेट्स को धकेलें, बाहें लॉक, कंधे नीचे, पैर सीधे और ऊपर, पंजे पॉइंट.",
    "aura": "लाइन पकड़ें. दर्द चुपचाप सहें."
   },
   "gu": {
    "name": "એલ-સિટ",
    "form": "ફ્લોર કે પેરેલેટ્સને ધકેલો, હાથ લૉક, ખભા નીચે, પગ સીધા અને ઊંચા, પંજા પોઇન્ટ.",
    "aura": "લાઇન પકડો. દુખાવો શાંતિથી સહો."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Tuck L-sit (knees bent), 10–15 s",
      "hi": "टक एल-सिट (घुटने मुड़े), 10–15 सेकंड",
      "gu": "ટક એલ-સિટ (ઘૂંટણ વળેલા), 10–15 સેકંડ"
     }
    },
    "intermediate": {
     "variant": {
      "en": "One-leg extended L-sit or full L-sit, 15–20 s",
      "hi": "एक पैर सीधा या पूरी एल-सिट, 15–20 सेकंड",
      "gu": "એક પગ સીધો કે પૂરી એલ-સિટ, 15–20 સેકંડ"
     }
    },
    "advanced": {
     "variant": {
      "en": "Full L-sit 30 s, or L-sit to V-sit lift",
      "hi": "पूरी एल-सिट 30 सेकंड, या एल-सिट से वी-सिट लिफ़्ट",
      "gu": "પૂરી એલ-સિટ 30 સેકંડ, અથવા એલ-સિટથી વી-સિટ લિફ્ટ"
     }
    }
   }
  },
  {
   "id": "muscle-up",
   "isNew": false,
   "inApp": true,
   "appName": "Bar Muscle-Up",
   "layer": "EXPRESSION",
   "pillar": "calisthenics",
   "category": "calisthenics",
   "tracking": "reps",
   "en": {
    "name": "Muscle-Up",
    "form": "Explosive pull to the lower chest, lean over the bar, transition fast, press out to lock the elbows.",
    "aura": "Pull. Turn. Rise."
   },
   "hi": {
    "name": "मसल-अप",
    "form": "तेज़ खिंचाव से बार निचली छाती तक, बार के ऊपर झुकें, ट्रांज़िशन जल्दी करें, कोहनी लॉक होने तक प्रेस करें.",
    "aura": "खींचो. पलटो. उठो."
   },
   "gu": {
    "name": "મસલ-અપ",
    "form": "ઝડપી ખેંચાણથી બાર નીચલી છાતી સુધી, બારની ઉપર ઝૂકો, ટ્રાન્ઝિશન ઝડપથી કરો, કોણી લૉક થાય ત્યાં સુધી પ્રેસ કરો.",
    "aura": "ખેંચો. પલટો. ઊઠો."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "High pull-ups to the chest plus bar dips (the two halves)",
      "hi": "छाती तक ऊँचे पुल-अप और बार डिप्स (दोनों हिस्से अलग-अलग)",
      "gu": "છાતી સુધી ઊંચા પુલ-અપ અને બાર ડિપ્સ (બંને ભાગ અલગ)"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Band-assisted or low-bar jumping muscle-up",
      "hi": "बैंड-असिस्टेड या नीचे बार पर जंपिंग मसल-अप",
      "gu": "બેન્ડ-આસિસ્ટેડ કે નીચા બાર પર જમ્પિંગ મસલ-અપ"
     }
    },
    "advanced": {
     "variant": {
      "en": "Strict muscle-up, slow transition, no kip",
      "hi": "स्ट्रिक्ट मसल-अप, धीमा ट्रांज़िशन, बिना किप",
      "gu": "સ્ટ્રિક્ટ મસલ-અપ, ધીમું ટ્રાન્ઝિશન, કિપ વગર"
     }
    }
   }
  },
  {
   "id": "nordic-negative",
   "isNew": false,
   "inApp": true,
   "appName": "Nordic Eccentric (Negative)",
   "layer": "CONTROL",
   "pillar": "muscles",
   "category": "calisthenics",
   "tracking": "reps",
   "en": {
    "name": "Nordic Eccentric (Negative)",
    "form": "Knees anchored, body straight from knees to head, hips locked open, lower as slowly as you can, catch with your hands.",
    "aura": "Slow is the flex."
   },
   "hi": {
    "name": "नॉर्डिक नेगेटिव",
    "form": "घुटने टिके हुए, घुटनों से सिर तक शरीर सीधा, कूल्हे खुले रखें, जितना धीरे हो सके नीचे जाएँ, हाथों से रोकें.",
    "aura": "धीमापन ही असली फ्लेक्स है."
   },
   "gu": {
    "name": "નોર્ડિક નેગેટિવ",
    "form": "ઘૂંટણ ટેકવેલા, ઘૂંટણથી માથા સુધી શરીર સીધું, હિપ્સ ખુલ્લા રાખો, બને તેટલા ધીમે નીચે જાઓ, હાથથી રોકો.",
    "aura": "ધીમાપણું જ અસલી ફ્લેક્સ."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Band-assisted, 2–3 s lowering to a half range",
      "hi": "बैंड-असिस्टेड, आधी रेंज तक 2–3 सेकंड में नीचे",
      "gu": "બેન્ડ-આસિસ્ટેડ, અડધી રેન્જ સુધી 2–3 સેકંડમાં નીચે"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Full-range negative, 4–5 s lowering",
      "hi": "पूरी रेंज का नेगेटिव, 4–5 सेकंड में नीचे",
      "gu": "પૂરી રેન્જ નેગેટિવ, 4–5 સેકંડમાં નીચે"
     }
    },
    "advanced": {
     "variant": {
      "en": "6–8 s lowering, push-up back up with minimal hand help",
      "hi": "6–8 सेकंड में नीचे, हाथों की कम मदद से पुश-अप कर वापस",
      "gu": "6–8 સેકંડમાં નીચે, હાથની ઓછી મદદે પુશ-અપ કરી પાછા"
     }
    }
   }
  },
  {
   "id": "overhead-press",
   "isNew": false,
   "inApp": true,
   "appName": "Overhead Press",
   "layer": "FORCE",
   "pillar": "muscles",
   "category": "strength",
   "tracking": "reps",
   "en": {
    "name": "Overhead Press",
    "form": "Glutes and abs tight, bar from the collarbone straight up, head through at the top, ribs down.",
    "aura": "Stack it. Own the lockout."
   },
   "hi": {
    "name": "ओवरहेड प्रेस",
    "form": "ग्लूट्स और एब्स टाइट, बार कॉलरबोन से सीधा ऊपर, ऊपर सिर आगे लाएँ, पसलियाँ नीचे.",
    "aura": "सब कुछ एक लाइन में. लॉकआउट पर अपना हक़ रखें."
   },
   "gu": {
    "name": "ઓવરહેડ પ્રેસ",
    "form": "ગ્લૂટ્સ અને એબ્સ ટાઇટ, બાર કૉલરબોનથી સીધો ઉપર, ઉપર માથું આગળ લાવો, પાંસળીઓ નીચે.",
    "aura": "બધું એક લાઇનમાં. લૉકઆઉટ પર તમારો હક."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Seated dumbbell press, light weight, 3-second lowering",
      "hi": "बैठकर डंबल प्रेस, हल्का वज़न, 3 सेकंड में नीचे",
      "gu": "બેસીને ડંબલ પ્રેસ, હળવું વજન, 3 સેકંડમાં નીચે"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Standing barbell press, about 40–50% of bodyweight",
      "hi": "खड़े होकर बारबेल प्रेस, शरीर के वज़न का लगभग 40–50%",
      "gu": "ઊભા રહીને બારબેલ પ્રેસ, શરીરના વજનના લગભગ 40–50%"
     }
    },
    "advanced": {
     "variant": {
      "en": "Strict press at ~65–75% of bodyweight or push-press negatives",
      "hi": "स्ट्रिक्ट प्रेस, शरीर के वज़न का ~65–75%, या पुश-प्रेस नेगेटिव",
      "gu": "સ્ટ્રિક્ટ પ્રેસ, શરીરના વજનના ~65–75%, અથવા પુશ-પ્રેસ નેગેટિવ"
     }
    }
   }
  },
  {
   "id": "pistol-squat",
   "isNew": false,
   "inApp": true,
   "appName": "Pistol Squat",
   "layer": "CONTROL",
   "pillar": "mobility",
   "category": "calisthenics",
   "tracking": "reps",
   "en": {
    "name": "Pistol Squat",
    "form": "One leg forward, sit back and down on the standing leg, heel flat, chest up, drive up without a bounce.",
    "aura": "One leg. Zero excuses."
   },
   "hi": {
    "name": "पिस्टल स्क्वाट",
    "form": "एक पैर आगे, खड़े पैर पर पीछे और नीचे बैठें, एड़ी ज़मीन पर, छाती ऊपर, बिना उछले ऊपर आएँ.",
    "aura": "एक पैर. कोई बहाना नहीं."
   },
   "gu": {
    "name": "પિસ્ટલ સ્ક્વોટ",
    "form": "એક પગ આગળ, ઊભા પગ પર પાછળ અને નીચે બેસો, એડી ફ્લોર પર, છાતી ઉપર, ઉછાળ્યા વગર ઉપર આવો.",
    "aura": "એક પગ. કોઈ બહાનું નહીં."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Box pistol to a high box, hold a doorframe",
      "hi": "ऊँचे बॉक्स पर बॉक्स पिस्टल, दरवाज़े को पकड़ें",
      "gu": "ઊંચા બૉક્સ પર બૉક્સ પિસ્ટલ, દરવાજો પકડો"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Pistol to a low box, 3-second lowering, counterweight in front",
      "hi": "नीचे बॉक्स पर पिस्टल, 3 सेकंड में नीचे, आगे काउंटरवेट",
      "gu": "નીચા બૉક્સ પર પિસ્ટલ, 3 સેકંડમાં નીચે, આગળ કાઉન્ટરવેઇટ"
     }
    },
    "advanced": {
     "variant": {
      "en": "Full pistol, no support, or hold a 4–8 kg weight",
      "hi": "पूरी पिस्टल, बिना सहारे, या 4–8 किग्रा वज़न के साथ",
      "gu": "પૂરી પિસ્ટલ, સપોર્ટ વગર, અથવા 4–8 કિગ્રા વજન સાથે"
     }
    }
   }
  },
  {
   "id": "couch-stretch",
   "isNew": false,
   "inApp": true,
   "appName": "Standing Quad & Hip Flexor Stretch",
   "layer": "RANGE",
   "pillar": "mobility",
   "category": "mobility",
   "tracking": "time",
   "en": {
    "name": "Quad & Hip Flexor Stretch",
    "form": "Back knee near a wall, front foot forward, tuck your tailbone under, squeeze the glute of the back leg, lift your chest.",
    "aura": "Open the hips, close the ego."
   },
   "hi": {
    "name": "क्वाड और हिप फ्लेक्सर स्ट्रेच",
    "form": "पीछे का घुटना दीवार के पास, आगे का पैर आगे, टेलबोन अंदर दबाएँ, पीछे वाले पैर का ग्लूट भींचें, छाती ऊपर उठाएँ.",
    "aura": "कूल्हे खोलें, अहंकार बंद करें."
   },
   "gu": {
    "name": "ક્વોડ અને હિપ ફ્લેક્સર સ્ટ્રેચ",
    "form": "પાછળનો ઘૂંટણ દીવાલ પાસે, આગળનો પગ આગળ, ટેલબોન અંદર દબાવો, પાછળના પગનો ગ્લૂટ ભીંસો, છાતી ઊંચી કરો.",
    "aura": "હિપ્સ ખોલો, અહંકાર બંધ કરો."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Half-kneeling hip-flexor stretch, 30 s per side",
      "hi": "हाफ़-नीलिंग हिप-फ्लेक्सर स्ट्रेच, हर साइड 30 सेकंड",
      "gu": "હાફ-નીલિંગ હિપ-ફ્લેક્સર સ્ટ્રેચ, દરેક બાજુ 30 સેકંડ"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Back foot on a bench or wall, 45–60 s per side",
      "hi": "पीछे का पैर बेंच या दीवार पर, हर साइड 45–60 सेकंड",
      "gu": "પાછળનો પગ બેન્ચ કે દીવાલ પર, દરેક બાજુ 45–60 સેકંડ"
     }
    },
    "advanced": {
     "variant": {
      "en": "Full couch stretch, 90 s per side with 3 gentle contract-relax pulses",
      "hi": "पूरा काउच स्ट्रेच, हर साइड 90 सेकंड, 3 हल्के कॉन्ट्रैक्ट-रिलैक्स पल्स",
      "gu": "પૂરો કાઉચ સ્ટ્રેચ, દરેક બાજુ 90 સેકંડ, 3 હળવા કૉન્ટ્રૅક્ટ-રિલેક્સ પલ્સ"
     }
    }
   }
  },
  {
   "id": "romanian-deadlift",
   "isNew": false,
   "inApp": true,
   "appName": "Romanian Deadlift",
   "layer": "RANGE",
   "pillar": "powerlifting",
   "category": "strength",
   "tracking": "reps",
   "en": {
    "name": "Romanian Deadlift",
    "form": "Soft knees, push hips back with the bar close to your legs, flat back, stop at the hamstring stretch, squeeze glutes up.",
    "aura": "Hinge like a door, not a bow."
   },
   "hi": {
    "name": "रोमानियन डेडलिफ्ट",
    "form": "घुटने हल्के मुड़े, बार पैरों के पास रखकर कूल्हे पीछे धकेलें, पीठ सपाट, हैमस्ट्रिंग में खिंचाव पर रुकें, ग्लूट भींचकर ऊपर आएँ.",
    "aura": "दरवाज़े की तरह हिंज करें, धनुष की तरह नहीं."
   },
   "gu": {
    "name": "રોમાનિયન ડેડલિફ્ટ",
    "form": "ઘૂંટણ હળવા વળેલા, બાર પગ પાસે રાખી હિપ્સ પાછળ ધકેલો, પીઠ સપાટ, હેમસ્ટ્રિંગમાં ખેંચાણ પર અટકો, ગ્લૂટ ભીંસીને ઉપર આવો.",
    "aura": "દરવાજાની જેમ હિન્જ કરો, ધનુષની જેમ નહીં."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Dumbbell RDL, light weight, 3-second lowering",
      "hi": "डंबल RDL, हल्का वज़न, 3 सेकंड में नीचे",
      "gu": "ડંબલ RDL, હળવું વજન, 3 સેકંડમાં નીચે"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Barbell RDL, 50–70% of bodyweight",
      "hi": "बारबेल RDL, शरीर के वज़न का 50–70%",
      "gu": "બારબેલ RDL, શરીરના વજનના 50–70%"
     }
    },
    "advanced": {
     "variant": {
      "en": "Barbell RDL 80–100% of bodyweight, 4-second lowering",
      "hi": "बारबेल RDL, शरीर के वज़न का 80–100%, 4 सेकंड में नीचे",
      "gu": "બારબેલ RDL, શરીરના વજનના 80–100%, 4 સેકંડમાં નીચે"
     }
    }
   }
  },
  {
   "id": "single-leg-rdl",
   "isNew": false,
   "inApp": true,
   "appName": "Single-Leg RDL",
   "layer": "CONTROL",
   "pillar": "calisthenics",
   "category": "strength",
   "tracking": "reps",
   "en": {
    "name": "Single-Leg RDL",
    "form": "Hinge on one leg, the other reaches back in line with your torso, hips square to the floor, return by squeezing the glute.",
    "aura": "Stand tall on one leg. Calm is power."
   },
   "hi": {
    "name": "सिंगल-लेग RDL",
    "form": "एक पैर पर हिंज करें, दूसरा पैर धड़ की लाइन में पीछे, कूल्हे ज़मीन के समानांतर, ग्लूट भींचकर वापस आएँ.",
    "aura": "एक पैर पर सीधे खड़े रहें. शांति ही शक्ति है."
   },
   "gu": {
    "name": "સિંગલ-લેગ RDL",
    "form": "એક પગ પર હિન્જ કરો, બીજો પગ ધડની લાઇનમાં પાછળ, હિપ્સ ફ્લોરને સમાંતર, ગ્લૂટ ભીંસીને પાછા આવો.",
    "aura": "એક પગ પર સીધા ઊભા રહો. શાંતિ જ શક્તિ."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Bodyweight, fingertips on a wall, kickstand foot touching the floor",
      "hi": "बॉडीवेट, उंगलियाँ दीवार पर, दूसरा पैर हल्का ज़मीन छूता हुआ",
      "gu": "બોડીવેટ, આંગળીઓ દીવાલ પર, બીજો પગ હળવો ફ્લોરને અડતો"
     }
    },
    "intermediate": {
     "variant": {
      "en": "One dumbbell in the opposite hand, 3-second lowering",
      "hi": "उल्टे हाथ में एक डंबल, 3 सेकंड में नीचे",
      "gu": "સામેના હાથમાં એક ડંબલ, 3 સેકંડમાં નીચે"
     }
    },
    "advanced": {
     "variant": {
      "en": "Barbell or two heavier dumbbells, 1-second pause at the bottom",
      "hi": "बारबेल या दो भारी डंबल, नीचे 1 सेकंड रुकें",
      "gu": "બારબેલ કે બે ભારે ડંબલ, નીચે 1 સેકંડ રોકાઓ"
     }
    }
   }
  },
  {
   "id": "toes-to-bar",
   "isNew": false,
   "inApp": true,
   "appName": "Toes-to-Bar",
   "layer": "FORCE",
   "pillar": "calisthenics",
   "category": "calisthenics",
   "tracking": "reps",
   "en": {
    "name": "Toes-to-Bar",
    "form": "Active hang, press the bar down, lift straight legs to the bar without swinging, lower under control.",
    "aura": "Control, not momentum."
   },
   "hi": {
    "name": "टोज़-टू-बार",
    "form": "एक्टिव हैंग, बार को नीचे दबाएँ, सीधे पैर बार तक उठाएँ बिना झूले, नियंत्रण से नीचे.",
    "aura": "नियंत्रण, झटका नहीं."
   },
   "gu": {
    "name": "ટોઝ-ટુ-બાર",
    "form": "એક્ટિવ હેંગ, બારને નીચે દબાવો, સીધા પગ બાર સુધી ઉઠાવો ઝૂલ્યા વગર, કંટ્રોલથી નીચે.",
    "aura": "કંટ્રોલ, ઝટકો નહીં."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Hanging knee raises, knees to the chest",
      "hi": "हैंगिंग नी-रेज़, घुटने छाती तक",
      "gu": "હેંગિંગ ની-રેઝ, ઘૂંટણ છાતી સુધી"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Hanging leg raise to hip height, then to the bar with a small kip",
      "hi": "हिप की ऊँचाई तक हैंगिंग लेग रेज़, फिर हल्के किप से बार तक",
      "gu": "હિપની ઊંચાઈ સુધી હેંગિંગ લેગ રેઝ, પછી હળવા કિપથી બાર સુધી"
     }
    },
    "advanced": {
     "variant": {
      "en": "Strict toes-to-bar with a 1-second touch and slow lowering",
      "hi": "स्ट्रिक्ट टोज़-टू-बार, 1 सेकंड टच, धीमा नीचे",
      "gu": "સ્ટ્રિક્ટ ટોઝ-ટુ-બાર, 1 સેકંડ ટચ, ધીમું નીચે"
     }
    }
   }
  },
  {
   "id": "chin-up",
   "isNew": false,
   "inApp": true,
   "appName": "Chin-Up",
   "layer": "FORCE",
   "pillar": "muscles",
   "category": "calisthenics",
   "tracking": "reps",
   "en": {
    "name": "Underhand Chin-Up",
    "form": "Palms toward you, shoulder-width, pull your chin over the bar with elbows driving down, lower fully.",
    "aura": "Biceps get the credit. Back does the work."
   },
   "hi": {
    "name": "अंडरहैंड चिन-अप",
    "form": "हथेलियाँ अपनी ओर, कंधे जितनी चौड़ाई, कोहनी नीचे चलाते हुए ठुड्डी बार के ऊपर, पूरा नीचे आएँ.",
    "aura": "क्रेडिट बाइसेप्स को, काम पीठ का."
   },
   "gu": {
    "name": "અંડરહેન્ડ ચિન-અપ",
    "form": "હથેળીઓ પોતાની તરફ, ખભા જેટલી પહોળાઈ, કોણી નીચે ચલાવતા દાઢી બારની ઉપર, પૂરા નીચે આવો.",
    "aura": "શ્રેય બાયસેપ્સને, કામ પીઠનું."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Band-assisted, or slow negatives (5 s down)",
      "hi": "बैंड-असिस्टेड, या धीमे नेगेटिव (5 सेकंड नीचे)",
      "gu": "બેન્ડ-આસિસ્ટેડ, અથવા ધીમા નેગેટિવ (5 સેકંડ નીચે)"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Strict bodyweight chin-ups, full range",
      "hi": "स्ट्रिक्ट बॉडीवेट चिन-अप, पूरी रेंज",
      "gu": "સ્ટ્રિક્ટ બોડીવેટ ચિન-અપ, પૂરી રેન્જ"
     }
    },
    "advanced": {
     "variant": {
      "en": "Weighted chin-up (+10–20 kg) or 3-second pause at the top",
      "hi": "वेटेड चिन-अप (+10–20 किग्रा) या ऊपर 3 सेकंड रुकें",
      "gu": "વેઇટેડ ચિન-અપ (+10–20 કિગ્રા) અથવા ઉપર 3 સેકંડ રોકાઓ"
     }
    }
   }
  },
  {
   "id": "v-up",
   "isNew": true,
   "inApp": false,
   "appName": null,
   "layer": "CONTROL",
   "pillar": "calisthenics",
   "category": "calisthenics",
   "tracking": "reps",
   "en": {
    "name": "V-Up",
    "form": "Lie flat, arms overhead, lift straight legs and torso together to touch the toes, lower with control.",
    "aura": "Fold like a blade."
   },
   "hi": {
    "name": "वी-अप",
    "form": "सीधे लेटें, बाहें ऊपर, सीधे पैर और धड़ एक साथ उठाकर पंजे छुएँ, नियंत्रण से नीचे.",
    "aura": "ब्लेड की तरह मुड़ें."
   },
   "gu": {
    "name": "વી-અપ",
    "form": "સીધા સૂઓ, હાથ ઉપર, સીધા પગ અને ધડ સાથે ઉઠાવી પંજા અડો, કંટ્રોલથી નીચે.",
    "aura": "બ્લેડની જેમ વળો."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Knees bent (tuck-up), hands reach toward shins",
      "hi": "घुटने मुड़े (टक-अप), हाथ पिंडलियों की ओर",
      "gu": "ઘૂંટણ વળેલા (ટક-અપ), હાથ પિંડી તરફ"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Straight-leg V-up, fingertips to toes",
      "hi": "सीधे पैरों वाला वी-अप, उंगलियाँ पंजों तक",
      "gu": "સીધા પગવાળું વી-અપ, આંગળીઓ પંજા સુધી"
     }
    },
    "advanced": {
     "variant": {
      "en": "Slow V-up (3 s up, 3 s down) with a 2 kg weight",
      "hi": "धीमा वी-अप (3 सेकंड ऊपर, 3 सेकंड नीचे), 2 किग्रा वज़न के साथ",
      "gu": "ધીમું વી-અપ (3 સેકંડ ઉપર, 3 સેકંડ નીચે), 2 કિગ્રા વજન સાથે"
     }
    }
   }
  },
  {
   "id": "worlds-greatest-stretch",
   "isNew": false,
   "inApp": true,
   "appName": "World’s Greatest Stretch",
   "layer": "RANGE",
   "pillar": "mobility",
   "category": "mobility",
   "tracking": "reps",
   "en": {
    "name": "World’s Greatest Stretch",
    "form": "Deep lunge, same-side hand inside the front foot, rotate the chest to the ceiling, then sit back to stretch the hamstring.",
    "aura": "Open every door in one move."
   },
   "hi": {
    "name": "वर्ल्ड्स ग्रेटेस्ट स्ट्रेच",
    "form": "गहरा लंज, उसी साइड का हाथ आगे वाले पैर के अंदर, छाती छत की ओर घुमाएँ, फिर पीछे बैठकर हैमस्ट्रिंग खींचें.",
    "aura": "एक मूव में हर दरवाज़ा खोलें."
   },
   "gu": {
    "name": "વર્લ્ડ્સ ગ્રેટેસ્ટ સ્ટ્રેચ",
    "form": "ઊંડો લંજ, એ જ બાજુનો હાથ આગળના પગની અંદર, છાતી છત તરફ ફેરવો, પછી પાછળ બેસી હેમસ્ટ્રિંગ ખેંચો.",
    "aura": "એક મૂવમાં દરેક દરવાજો ખોલો."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Short lunge, hand on a bench, 3 reps per side",
      "hi": "छोटा लंज, हाथ बेंच पर, हर साइड 3 रेप",
      "gu": "ટૂંકો લંજ, હાથ બેન્ચ પર, દરેક બાજુ 3 રેપ"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Full lunge, hand on the floor, 5 reps per side",
      "hi": "पूरा लंज, हाथ ज़मीन पर, हर साइड 5 रेप",
      "gu": "પૂરો લંજ, હાથ ફ્લોર પર, દરેક બાજુ 5 રેપ"
     }
    },
    "advanced": {
     "variant": {
      "en": "Add a 3-second hold at each position, back knee lifted",
      "hi": "हर पोज़िशन पर 3 सेकंड होल्ड, पीछे का घुटना उठा हुआ",
      "gu": "દરેક પોઝિશન પર 3 સેકંડ હોલ્ડ, પાછળનો ઘૂંટણ ઊંચો"
     }
    }
   }
  },
  {
   "id": "x-band-pull-apart",
   "isNew": true,
   "inApp": false,
   "appName": null,
   "layer": "CONTROL",
   "pillar": "personality",
   "category": "strength",
   "tracking": "reps",
   "en": {
    "name": "X-Band Pull-Apart",
    "form": "Hold a band at chest height with straight arms, cross it into an X, pull apart by squeezing the shoulder blades, no shrugging.",
    "aura": "Open the chest, own the room."
   },
   "hi": {
    "name": "एक्स-बैंड पुल-अपार्ट",
    "form": "बैंड को छाती की ऊँचाई पर सीधी बाहों से पकड़ें, X बनाकर क्रॉस करें, कंधे की हड्डियाँ भींचते हुए खींचें, कंधे ऊपर न उठाएँ.",
    "aura": "छाती खोलें, कमरे पर राज करें."
   },
   "gu": {
    "name": "એક્સ-બેન્ડ પુલ-અપાર્ટ",
    "form": "બેન્ડને છાતીની ઊંચાઈ પર સીધા હાથે પકડો, X બનાવી ક્રૉસ કરો, ખભાના હાડકાં ભીંસીને ખેંચો, ખભા ઊંચા ન કરો.",
    "aura": "છાતી ખોલો, રૂમ પર રાજ કરો."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Light band, wide grip, 15 reps",
      "hi": "हल्का बैंड, चौड़ी ग्रिप, 15 रेप",
      "gu": "હળવો બેન્ડ, પહોળી ગ્રિપ, 15 રેપ"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Medium band, narrower grip, 2-second squeeze",
      "hi": "मध्यम बैंड, कम चौड़ी ग्रिप, 2 सेकंड भींचें",
      "gu": "મધ્યમ બેન્ડ, ઓછી પહોળી ગ્રિપ, 2 સેકંડ ભીંસો"
     }
    },
    "advanced": {
     "variant": {
      "en": "Heavy band, 3-second squeeze, slow return",
      "hi": "भारी बैंड, 3 सेकंड भींचें, धीमी वापसी",
      "gu": "ભારે બેન્ડ, 3 સેકંડ ભીંસો, ધીમી વાપસી"
     }
    }
   }
  },
  {
   "id": "y-raise",
   "isNew": true,
   "inApp": false,
   "appName": null,
   "layer": "CONTROL",
   "pillar": "personality",
   "category": "strength",
   "tracking": "reps",
   "en": {
    "name": "Y-Raise (Prone)",
    "form": "Lie face down, arms in a Y with thumbs up, lift arms by squeezing the lower traps, neck long, no lower-back arch.",
    "aura": "Lift the posture, not the ego."
   },
   "hi": {
    "name": "वाई-रेज़ (प्रोन)",
    "form": "पेट के बल लेटें, बाहें Y में अंगूठे ऊपर, निचले ट्रैप्स भींचकर बाहें उठाएँ, गर्दन लंबी, कमर न मोड़ें.",
    "aura": "पोश्चर उठाइए, अहंकार नहीं."
   },
   "gu": {
    "name": "વાય-રેઝ (પ્રોન)",
    "form": "પેટ પર સૂઓ, હાથ Y આકારમાં અંગૂઠા ઉપર, નીચલા ટ્રેપ્સ ભીંસીને હાથ ઉઠાવો, ગરદન લાંબી, કમર ન વાળો.",
    "aura": "પોશ્ચર ઉઠાવો, અહંકાર નહીં."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "No weight, hands light on the floor, 10 reps",
      "hi": "बिना वज़न, हाथ हल्के ज़मीन पर, 10 रेप",
      "gu": "વજન વગર, હાથ હળવા ફ્લોર પર, 10 રેપ"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Hands free, 1–2 kg, 2-second hold at the top",
      "hi": "हाथ हवा में, 1–2 किग्रा, ऊपर 2 सेकंड होल्ड",
      "gu": "હાથ હવામાં, 1–2 કિગ્રા, ઉપર 2 સેકંડ હોલ્ડ"
     }
    },
    "advanced": {
     "variant": {
      "en": "2–3 kg on an incline bench, 3-second hold",
      "hi": "इनक्लाइन बेंच पर 2–3 किग्रा, 3 सेकंड होल्ड",
      "gu": "ઇન્ક્લાઇન બેન્ચ પર 2–3 કિગ્રા, 3 સેકંડ હોલ્ડ"
     }
    }
   }
  },
  {
   "id": "zercher-squat",
   "isNew": true,
   "inApp": false,
   "appName": null,
   "layer": "FORCE",
   "pillar": "powerlifting",
   "category": "strength",
   "tracking": "reps",
   "en": {
    "name": "Zercher Squat",
    "form": "Bar in the crook of your elbows, elbows high, brace hard, squat to parallel with an upright torso, drive up.",
    "aura": "Carry the weight in front. Face it."
   },
   "hi": {
    "name": "ज़र्चर स्क्वाट",
    "form": "बार कोहनी के मोड़ में, कोहनी ऊँची, ज़ोर से ब्रेस करें, सीधे धड़ के साथ पैरेलल तक बैठें, ऊपर धकेलें.",
    "aura": "वज़न आगे उठाइए. उसका सामना कीजिए."
   },
   "gu": {
    "name": "ઝર્ચર સ્ક્વોટ",
    "form": "બાર કોણીના વળાંકમાં, કોણી ઊંચી, જોરથી બ્રેસ કરો, સીધા ધડ સાથે પેરેલલ સુધી બેસો, ઉપર ધકેલો.",
    "aura": "વજન આગળ ઉઠાવો. તેનો સામનો કરો."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Goblet-style squat, dumbbell hugged at the chest",
      "hi": "गॉबलेट-स्टाइल स्क्वाट, डंबल छाती से चिपकाकर",
      "gu": "ગોબ્લેટ-સ્ટાઇલ સ્ક્વોટ, ડંબલ છાતીએ ચોંટાડીને"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Zercher with an empty bar or light bar (padded), 5 reps",
      "hi": "ख़ाली या हल्के बार (पैडेड) के साथ ज़र्चर, 5 रेप",
      "gu": "ખાલી કે હળવા બાર (પેડેડ) સાથે ઝર્ચર, 5 રેપ"
     }
    },
    "advanced": {
     "variant": {
      "en": "Zercher at 70–90% of bodyweight, 2-second bottom pause",
      "hi": "शरीर के वज़न का 70–90% ज़र्चर, नीचे 2 सेकंड रुकें",
      "gu": "શરીરના વજનના 70–90% ઝર્ચર, નીચે 2 સેકંડ રોકાઓ"
     }
    }
   }
  },
  {
   "id": "back-squat",
   "isNew": false,
   "inApp": true,
   "appName": "Barbell Back Squat",
   "layer": "FORCE",
   "pillar": "powerlifting",
   "category": "strength",
   "tracking": "reps",
   "en": {
    "name": "Barbell Back Squat",
    "form": "Bar on the upper traps, big breath and brace, hips and knees break together, hit parallel or below, drive up with the bar over mid-foot.",
    "aura": "Brace. Descend. Rise like it is nothing."
   },
   "hi": {
    "name": "बारबेल बैक स्क्वाट",
    "form": "बार ऊपरी ट्रैप्स पर, गहरी साँस लेकर ब्रेस करें, कूल्हे और घुटने साथ मुड़ें, पैरेलल या उससे नीचे जाएँ, बार को मिड-फ़ुट के ऊपर रखते हुए ऊपर धकेलें.",
    "aura": "ब्रेस करें. नीचे जाएँ. ऐसे उठें जैसे कुछ हुआ ही नहीं."
   },
   "gu": {
    "name": "બારબેલ બેક સ્ક્વોટ",
    "form": "બાર ઉપરના ટ્રેપ્સ પર, ઊંડો શ્વાસ લઈ બ્રેસ કરો, હિપ્સ અને ઘૂંટણ સાથે વળે, પેરેલલ કે તેથી નીચે જાઓ, બાર મિડ-ફૂટ ઉપર રાખી ઉપર ધકેલો.",
    "aura": "બ્રેસ કરો. નીચે જાઓ. એવી રીતે ઊઠો જાણે કંઈ થયું જ નથી."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Goblet or box squat, light load, 3-second lowering",
      "hi": "गॉबलेट या बॉक्स स्क्वाट, हल्का लोड, 3 सेकंड में नीचे",
      "gu": "ગોબ્લેટ કે બૉક્સ સ્ક્વોટ, હળવો લોડ, 3 સેકંડમાં નીચે"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Barbell back squat at ~0.75–1.0× bodyweight, 5 reps, RPE 7",
      "hi": "बारबेल बैक स्क्वाट ~0.75–1.0× शरीर का वज़न, 5 रेप, RPE 7",
      "gu": "બારબેલ બેક સ્ક્વોટ ~0.75–1.0× શરીરનું વજન, 5 રેપ, RPE 7"
     }
    },
    "advanced": {
     "variant": {
      "en": "Back squat at 1.25×+ bodyweight with a 1-second bottom pause, RPE 8",
      "hi": "बैक स्क्वाट 1.25×+ शरीर का वज़न, नीचे 1 सेकंड रुकें, RPE 8",
      "gu": "બેક સ્ક્વોટ 1.25×+ શરીરનું વજન, નીચે 1 સેકંડ રોકાઓ, RPE 8"
     }
    }
   }
  },
  {
   "id": "bench-press",
   "isNew": false,
   "inApp": true,
   "appName": "Bench Press",
   "layer": "FORCE",
   "pillar": "powerlifting",
   "category": "strength",
   "tracking": "reps",
   "en": {
    "name": "Bench Press",
    "form": "Shoulder blades pinched, feet planted, bar to the lower chest with elbows ~45°, press up and slightly back.",
    "aura": "Tight upper back. Quiet bar path."
   },
   "hi": {
    "name": "बेंच प्रेस",
    "form": "कंधे की हड्डियाँ भींचकर, पैर ज़मीन में गड़ाकर, कोहनी ~45° पर बार निचली छाती तक लाएँ, ऊपर और थोड़ा पीछे धकेलें.",
    "aura": "ऊपरी पीठ टाइट. बार का रास्ता शांत."
   },
   "gu": {
    "name": "બેન્ચ પ્રેસ",
    "form": "ખભાના હાડકાં ભીંસીને, પગ ફ્લોરમાં ગોઠવીને, કોણી ~45° પર બાર નીચલી છાતી સુધી લાવો, ઉપર અને થોડું પાછળ ધકેલો.",
    "aura": "ઉપરની પીઠ ટાઇટ. બારનો માર્ગ શાંત."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Dumbbell bench press, light weight, 3-second lowering",
      "hi": "डंबल बेंच प्रेस, हल्का वज़न, 3 सेकंड में नीचे",
      "gu": "ડંબલ બેન્ચ પ્રેસ, હળવું વજન, 3 સેકંડમાં નીચે"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Barbell bench ~0.6–0.9× bodyweight, 5 reps, RPE 7",
      "hi": "बारबेल बेंच ~0.6–0.9× शरीर का वज़न, 5 रेप, RPE 7",
      "gu": "બારબેલ બેન્ચ ~0.6–0.9× શરીરનું વજન, 5 રેપ, RPE 7"
     }
    },
    "advanced": {
     "variant": {
      "en": "Bench at 1.25×+ bodyweight with a 1-second chest pause, RPE 8",
      "hi": "बेंच 1.25×+ शरीर का वज़न, छाती पर 1 सेकंड रुकें, RPE 8",
      "gu": "બેન્ચ 1.25×+ શરીરનું વજન, છાતી પર 1 સેકંડ રોકાઓ, RPE 8"
     }
    }
   }
  },
  {
   "id": "deadlift",
   "isNew": false,
   "inApp": true,
   "appName": "Conventional Deadlift",
   "layer": "FORCE",
   "pillar": "powerlifting",
   "category": "strength",
   "tracking": "reps",
   "en": {
    "name": "Conventional Deadlift",
    "form": "Bar over mid-foot, lats tight, spine neutral, push the floor away, lock hips and knees together, lower under control.",
    "aura": "Pull the slack out. Then pull the earth."
   },
   "hi": {
    "name": "डेडलिफ्ट",
    "form": "बार मिड-फ़ुट के ऊपर, लैट्स टाइट, रीढ़ न्यूट्रल, ज़मीन को धकेलें, कूल्हे और घुटने साथ लॉक करें, नियंत्रण से नीचे.",
    "aura": "पहले ढील खींचें. फिर धरती."
   },
   "gu": {
    "name": "ડેડલિફ્ટ",
    "form": "બાર મિડ-ફૂટ ઉપર, લૅટ્સ ટાઇટ, કરોડરજ્જુ ન્યુટ્રલ, ફ્લોરને ધકેલો, હિપ્સ અને ઘૂંટણ સાથે લૉક કરો, કંટ્રોલથી નીચે.",
    "aura": "પહેલાં ઢીલ ખેંચો. પછી ધરતી."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Kettlebell or trap-bar deadlift from raised handles, light",
      "hi": "केटलबेल या ट्रैप-बार डेडलिफ्ट, ऊँचे हैंडल से, हल्का",
      "gu": "કેટલબેલ કે ટ્રૅપ-બાર ડેડલિફ્ટ, ઊંચા હેન્ડલથી, હળવું"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Barbell deadlift ~1.0–1.5× bodyweight, 3–5 reps, RPE 7",
      "hi": "बारबेल डेडलिफ्ट ~1.0–1.5× शरीर का वज़न, 3–5 रेप, RPE 7",
      "gu": "બારબેલ ડેડલિફ્ટ ~1.0–1.5× શરીરનું વજન, 3–5 રેપ, RPE 7"
     }
    },
    "advanced": {
     "variant": {
      "en": "Deadlift 1.75×+ bodyweight, singles or doubles, RPE 8",
      "hi": "डेडलिफ्ट 1.75×+ शरीर का वज़न, सिंगल या डबल, RPE 8",
      "gu": "ડેડલિફ્ટ 1.75×+ શરીરનું વજન, સિંગલ કે ડબલ, RPE 8"
     }
    }
   }
  },
  {
   "id": "pull-up",
   "isNew": false,
   "inApp": true,
   "appName": "Pull-Up",
   "layer": "FORCE",
   "pillar": "calisthenics",
   "category": "calisthenics",
   "tracking": "reps",
   "en": {
    "name": "Pull-Up",
    "form": "Active hang, pull your elbows to your ribs until the chin clears the bar, lower to a full hang.",
    "aura": "Chest to the bar. Every rep honest."
   },
   "hi": {
    "name": "पुल-अप",
    "form": "एक्टिव हैंग से कोहनी को पसलियों की ओर खींचें जब तक ठुड्डी बार के ऊपर न आए, पूरा नीचे आएँ.",
    "aura": "छाती बार तक. हर रेप ईमानदार."
   },
   "gu": {
    "name": "પુલ-અપ",
    "form": "એક્ટિવ હેંગથી કોણીને પાંસળી તરફ ખેંચો જ્યાં સુધી દાઢી બારની ઉપર ન આવે, પૂરા નીચે આવો.",
    "aura": "છાતી બાર સુધી. દરેક રેપ પ્રામાણિક."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Band-assisted pull-up or 5-second negatives",
      "hi": "बैंड-असिस्टेड पुल-अप या 5 सेकंड के नेगेटिव",
      "gu": "બેન્ડ-આસિસ્ટેડ પુલ-અપ કે 5 સેકંડના નેગેટિવ"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Strict bodyweight pull-ups, full range",
      "hi": "स्ट्रिक्ट बॉडीवेट पुल-अप, पूरी रेंज",
      "gu": "સ્ટ્રિક્ટ બોડીવેટ પુલ-અપ, પૂરી રેન્જ"
     }
    },
    "advanced": {
     "variant": {
      "en": "Chest-to-bar pull-ups, or +10 kg with a 1-second top pause",
      "hi": "चेस्ट-टू-बार पुल-अप, या +10 किग्रा के साथ ऊपर 1 सेकंड रुकें",
      "gu": "ચેસ્ટ-ટુ-બાર પુલ-અપ, અથવા +10 કિગ્રા સાથે ઉપર 1 સેકંડ રોકાઓ"
     }
    }
   }
  },
  {
   "id": "weighted-pull-up",
   "isNew": false,
   "inApp": true,
   "appName": "Weighted Pull-Up",
   "layer": "FORCE",
   "pillar": "calisthenics",
   "category": "calisthenics",
   "tracking": "reps",
   "en": {
    "name": "Weighted Pull-Up",
    "form": "Belt or vest load, dead hang to chin over bar, no kipping, controlled 3-second descent.",
    "aura": "Add weight, not drama."
   },
   "hi": {
    "name": "वेटेड पुल-अप",
    "form": "बेल्ट या वेस्ट से वज़न, डेड हैंग से ठुड्डी बार के ऊपर, बिना किप, 3 सेकंड में नियंत्रित उतरना.",
    "aura": "वज़न बढ़ाएँ, ड्रामा नहीं."
   },
   "gu": {
    "name": "વેઇટેડ પુલ-અપ",
    "form": "બેલ્ટ કે વેસ્ટથી વજન, ડેડ હેંગથી દાઢી બારની ઉપર, કિપ વગર, 3 સેકંડમાં કંટ્રોલથી ઉતરવું.",
    "aura": "વજન વધારો, ડ્રામા નહીં."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Strict bodyweight pull-up, 5-second negative",
      "hi": "स्ट्रिक्ट बॉडीवेट पुल-अप, 5 सेकंड का नेगेटिव",
      "gu": "સ્ટ્રિક્ટ બોડીવેટ પુલ-અપ, 5 સેકંડનું નેગેટિવ"
     }
    },
    "intermediate": {
     "variant": {
      "en": "+5 to +10 kg, 3–5 reps",
      "hi": "+5 से +10 किग्रा, 3–5 रेप",
      "gu": "+5 થી +10 કિગ્રા, 3–5 રેપ"
     }
    },
    "advanced": {
     "variant": {
      "en": "+15 to +30 kg (0.2–0.4× bodyweight), 3 reps",
      "hi": "+15 से +30 किग्रा (0.2–0.4× शरीर का वज़न), 3 रेप",
      "gu": "+15 થી +30 કિગ્રા (0.2–0.4× શરીરનું વજન), 3 રેપ"
     }
    }
   }
  },
  {
   "id": "wall-handstand",
   "isNew": false,
   "inApp": true,
   "appName": "Wall Handstand Hold",
   "layer": "CONTROL",
   "pillar": "calisthenics",
   "category": "calisthenics",
   "tracking": "time",
   "en": {
    "name": "Wall Handstand Hold",
    "form": "Belly to the wall, hands a hand-width off it, push tall through the shoulders, ribs in, legs squeezed together.",
    "aura": "Upside down. Perfectly still."
   },
   "hi": {
    "name": "वॉल हैंडस्टैंड",
    "form": "पेट दीवार की ओर, हाथ दीवार से एक हथेली दूर, कंधों से ऊँचा धकेलें, पसलियाँ अंदर, पैर आपस में भींचे.",
    "aura": "उल्टे. पूरी तरह स्थिर."
   },
   "gu": {
    "name": "વોલ હેન્ડસ્ટેન્ડ",
    "form": "પેટ દીવાલ તરફ, હાથ દીવાલથી એક હથેળી દૂર, ખભાથી ઊંચા ધકેલો, પાંસળીઓ અંદર, પગ એકબીજા સાથે ભીંસેલા.",
    "aura": "ઊંધા. સંપૂર્ણ સ્થિર."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Pike hold, feet on a box, 15–20 s",
      "hi": "पाइक होल्ड, पैर बॉक्स पर, 15–20 सेकंड",
      "gu": "પાઇક હોલ્ડ, પગ બૉક્સ પર, 15–20 સેકંડ"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Back-to-wall handstand, 30–45 s",
      "hi": "पीठ दीवार की ओर वाला हैंडस्टैंड, 30–45 सेकंड",
      "gu": "પીઠ દીવાલ તરફ હેન્ડસ્ટેન્ડ, 30–45 સેકંડ"
     }
    },
    "advanced": {
     "variant": {
      "en": "Chest-to-wall, then toe-off the wall for 3–5 s freestanding tries",
      "hi": "चेस्ट-टू-वॉल, फिर 3–5 सेकंड दीवार से पंजे हटाकर फ़्रीस्टैंडिंग कोशिश",
      "gu": "ચેસ્ટ-ટુ-વોલ, પછી 3–5 સેકંડ દીવાલથી પંજા હટાવી ફ્રીસ્ટેન્ડિંગ પ્રયત્ન"
     }
    }
   }
  },
  {
   "id": "jump-squat",
   "isNew": true,
   "inApp": false,
   "appName": null,
   "layer": "EXPRESSION",
   "pillar": "conditioning",
   "category": "strength",
   "tracking": "reps",
   "en": {
    "name": "Jump Squat",
    "form": "Quarter-depth squat, explode through the whole foot into a jump, land softly on the ball of the foot then heel, reset.",
    "aura": "Leave the floor. Return silently."
   },
   "hi": {
    "name": "जंप स्क्वाट",
    "form": "क्वार्टर-डेप्थ स्क्वाट, पूरे पैर से विस्फोटक कूद, पहले पंजे फिर एड़ी पर नरमी से उतरें, रीसेट.",
    "aura": "ज़मीन छोड़ें. चुपचाप लौटें."
   },
   "gu": {
    "name": "જમ્પ સ્ક્વોટ",
    "form": "ક્વાર્ટર-ડેપ્થ સ્ક્વોટ, આખા પગથી વિસ્ફોટક કૂદકો, પહેલાં પંજા પછી એડી પર નરમ ઉતરાણ, રીસેટ.",
    "aura": "ફ્લોર છોડો. શાંતિથી પાછા આવો."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Squat with a heel-raise, no jump",
      "hi": "स्क्वाट के साथ हील-रेज़, बिना कूदे",
      "gu": "સ્ક્વોટ સાથે હીલ-રેઝ, કૂદ્યા વગર"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Bodyweight jump squat, full reset each rep",
      "hi": "बॉडीवेट जंप स्क्वाट, हर रेप पर पूरा रीसेट",
      "gu": "બોડીવેટ જમ્પ સ્ક્વોટ, દરેક રેપ પર પૂરું રીસેટ"
     }
    },
    "advanced": {
     "variant": {
      "en": "Tuck jump or light-dumbbell (5–8 kg) jump squat",
      "hi": "टक जंप या हल्के डंबल (5–8 किग्रा) के साथ जंप स्क्वाट",
      "gu": "ટક જમ્પ કે હળવા ડંબલ (5–8 કિગ્રા) સાથે જમ્પ સ્ક્વોટ"
     }
    }
   }
  },
  {
   "id": "broad-jump",
   "isNew": true,
   "inApp": false,
   "appName": null,
   "layer": "EXPRESSION",
   "pillar": "conditioning",
   "category": "strength",
   "tracking": "reps",
   "en": {
    "name": "Broad Jump",
    "form": "Swing the arms back, hinge, throw the arms and hips forward to jump as far as possible, stick the landing for 2 seconds.",
    "aura": "Stick the landing. That is the signature."
   },
   "hi": {
    "name": "ब्रॉड जंप",
    "form": "बाहें पीछे झुलाएँ, हिंज करें, बाहें और कूल्हे आगे फेंककर जितना दूर हो कूदें, 2 सेकंड लैंडिंग स्थिर रखें.",
    "aura": "लैंडिंग स्थिर रखें. यही दस्तख़त है."
   },
   "gu": {
    "name": "બ્રોડ જમ્પ",
    "form": "હાથ પાછળ ઝુલાવો, હિન્જ કરો, હાથ અને હિપ્સ આગળ ફેંકી બને તેટલું દૂર કૂદો, 2 સેકંડ લૅન્ડિંગ સ્થિર રાખો.",
    "aura": "લૅન્ડિંગ સ્થિર રાખો. એ જ સહી છે."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Short broad jump to a soft landing, 50–70% effort",
      "hi": "50–70% ज़ोर से छोटी ब्रॉड जंप, नरम लैंडिंग",
      "gu": "50–70% જોરથી ટૂંકો બ્રોડ જમ્પ, નરમ લૅન્ડિંગ"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Full-effort broad jump, walk back to reset",
      "hi": "पूरे ज़ोर की ब्रॉड जंप, वापस चलकर रीसेट",
      "gu": "પૂરા જોરનો બ્રોડ જમ્પ, પાછા ચાલી રીસેટ"
     }
    },
    "advanced": {
     "variant": {
      "en": "Broad jump + immediate second jump (double), stick the final one",
      "hi": "ब्रॉड जंप के तुरंत बाद दूसरी जंप (डबल), आख़िरी स्थिर",
      "gu": "બ્રોડ જમ્પ પછી તરત બીજો જમ્પ (ડબલ), છેલ્લો સ્થિર"
     }
    }
   }
  },
  {
   "id": "box-breath-reset",
   "isNew": true,
   "inApp": false,
   "appName": null,
   "layer": "RANGE",
   "pillar": "personality",
   "category": "mobility",
   "tracking": "time",
   "en": {
    "name": "Box Breath + Posture Reset",
    "form": "Stand tall, ribs over hips, inhale through the nose 4 s, hold 4 s, exhale 4 s, hold 4 s; relax the jaw and drop the shoulders.",
    "aura": "Heart rate down. Presence up."
   },
   "hi": {
    "name": "बॉक्स ब्रीद + पोश्चर रीसेट",
    "form": "सीधे खड़े हों, पसलियाँ कूल्हों के ऊपर, नाक से 4 सेकंड साँस लें, 4 सेकंड रोकें, 4 सेकंड छोड़ें, 4 सेकंड रुकें; जबड़ा ढीला, कंधे नीचे.",
    "aura": "धड़कन नीचे. मौजूदगी ऊपर."
   },
   "gu": {
    "name": "બૉક્સ બ્રીદ + પોશ્ચર રીસેટ",
    "form": "સીધા ઊભા રહો, પાંસળીઓ હિપ્સ ઉપર, નાકથી 4 સેકંડ શ્વાસ લો, 4 સેકંડ રોકો, 4 સેકંડ છોડો, 4 સેકંડ અટકો; જડબું ઢીલું, ખભા નીચે.",
    "aura": "ધબકારા નીચે. હાજરી ઉપર."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Sit or lie down, 3-second counts, 4 cycles",
      "hi": "बैठकर या लेटकर, 3 सेकंड की गिनती, 4 चक्र",
      "gu": "બેસીને કે સૂઈને, 3 સેકંડની ગણતરી, 4 ચક્ર"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Standing, 4-second counts, 5 cycles",
      "hi": "खड़े होकर, 4 सेकंड की गिनती, 5 चक्र",
      "gu": "ઊભા રહીને, 4 સેકંડની ગણતરી, 5 ચક્ર"
     }
    },
    "advanced": {
     "variant": {
      "en": "Standing, 5-second counts, 6 cycles, eyes closed for balance",
      "hi": "खड़े होकर, 5 सेकंड की गिनती, 6 चक्र, बैलेंस के लिए आँखें बंद",
      "gu": "ઊભા રહીને, 5 સેકંડની ગણતરી, 6 ચક્ર, બેલેન્સ માટે આંખો બંધ"
     }
    }
   }
  },
  {
   "id": "barbell-row",
   "isNew": false,
   "inApp": true,
   "appName": "Barbell Row",
   "layer": "FORCE",
   "pillar": "muscles",
   "category": "strength",
   "tracking": "reps",
   "en": {
    "name": "Barbell Row",
    "form": "Hinge to about 45°, flat back, row the bar to the lower ribs, elbows close, squeeze, lower with control.",
    "aura": "Pull toward the belly, not the sky."
   },
   "hi": {
    "name": "बारबेल रो",
    "form": "लगभग 45° तक हिंज करें, पीठ सपाट, बार को निचली पसलियों तक खींचें, कोहनी पास, भींचें, नियंत्रण से नीचे.",
    "aura": "पेट की ओर खींचें, आसमान की ओर नहीं."
   },
   "gu": {
    "name": "બારબેલ રો",
    "form": "લગભગ 45° સુધી હિન્જ કરો, પીઠ સપાટ, બારને નીચલી પાંસળી સુધી ખેંચો, કોણી નજીક, ભીંસો, કંટ્રોલથી નીચે.",
    "aura": "પેટ તરફ ખેંચો, આકાશ તરફ નહીં."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Chest-supported dumbbell row, light",
      "hi": "चेस्ट-सपोर्टेड डंबल रो, हल्का",
      "gu": "ચેસ્ટ-સપોર્ટેડ ડંબલ રો, હળવું"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Barbell row at ~0.5–0.75× bodyweight",
      "hi": "बारबेल रो ~0.5–0.75× शरीर का वज़न",
      "gu": "બારબેલ રો ~0.5–0.75× શરીરનું વજન"
     }
    },
    "advanced": {
     "variant": {
      "en": "Pendlay-style row (from the floor), 1-second squeeze at the top",
      "hi": "पेंडले-स्टाइल रो (ज़मीन से), ऊपर 1 सेकंड भींचें",
      "gu": "પેન્ડલે-સ્ટાઇલ રો (ફ્લોરથી), ઉપર 1 સેકંડ ભીંસો"
     }
    }
   }
  },
  {
   "id": "ankle-rocker",
   "isNew": true,
   "inApp": false,
   "appName": null,
   "layer": "RANGE",
   "pillar": "mobility",
   "category": "mobility",
   "tracking": "reps",
   "en": {
    "name": "Wall Ankle Rocker",
    "form": "Toes a few cm from a wall, drive the knee forward over the toes to touch the wall with the heel flat, rock back.",
    "aura": "Free ankles, deeper squats."
   },
   "hi": {
    "name": "वॉल एंकल रॉकर",
    "form": "पंजे दीवार से कुछ सेमी दूर, एड़ी ज़मीन पर रखकर घुटने को पंजे के ऊपर से आगे दीवार तक ले जाएँ, फिर पीछे.",
    "aura": "खुले टखने, गहरे स्क्वाट."
   },
   "gu": {
    "name": "વૉલ એન્કલ રૉકર",
    "form": "પંજા દીવાલથી થોડા સેમી દૂર, એડી ફ્લોર પર રાખી ઘૂંટણને પંજા ઉપરથી આગળ દીવાલ સુધી લઈ જાઓ, પછી પાછળ.",
    "aura": "ખુલ્લા ઘૂંટી, ઊંડા સ્ક્વોટ."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Toes 5 cm from the wall, 8 slow reps per side",
      "hi": "पंजे दीवार से 5 सेमी दूर, हर साइड 8 धीमे रेप",
      "gu": "પંજા દીવાલથી 5 સેમી દૂર, દરેક બાજુ 8 ધીમા રેપ"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Toes 8–10 cm from the wall, 10 reps with a 2-second hold",
      "hi": "पंजे दीवार से 8–10 सेमी दूर, 2 सेकंड होल्ड के साथ 10 रेप",
      "gu": "પંજા દીવાલથી 8–10 સેમી દૂર, 2 સેકંડ હોલ્ડ સાથે 10 રેપ"
     }
    },
    "advanced": {
     "variant": {
      "en": "Toes 10–12 cm from the wall, add a light band pulling the ankle back",
      "hi": "पंजे दीवार से 10–12 सेमी दूर, टखने को पीछे खींचता हल्का बैंड",
      "gu": "પંજા દીવાલથી 10–12 સેમી દૂર, ઘૂંટીને પાછળ ખેંચતો હળવો બેન્ડ"
     }
    }
   }
  },
  {
   "id": "band-pass-through",
   "isNew": true,
   "inApp": false,
   "appName": null,
   "layer": "RANGE",
   "pillar": "mobility",
   "category": "mobility",
   "tracking": "reps",
   "en": {
    "name": "Band Shoulder Pass-Through",
    "form": "Wide grip on a band or stick, arms straight, lift it overhead and behind you, ribs down, return slowly.",
    "aura": "Shoulders that move free lift heavy."
   },
   "hi": {
    "name": "बैंड शोल्डर पास-थ्रू",
    "form": "बैंड या डंडे पर चौड़ी ग्रिप, बाहें सीधी, ऊपर से पीछे की ओर ले जाएँ, पसलियाँ नीचे, धीरे वापस.",
    "aura": "आज़ाद कंधे भारी उठाते हैं."
   },
   "gu": {
    "name": "બેન્ડ શોલ્ડર પાસ-થ્રૂ",
    "form": "બેન્ડ કે લાકડી પર પહોળી ગ્રિપ, હાથ સીધા, ઉપરથી પાછળ લઈ જાઓ, પાંસળીઓ નીચે, ધીમે પાછા.",
    "aura": "આઝાદ ખભા ભારે ઉઠાવે છે."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Very wide grip, stop where it feels tight, 8 reps",
      "hi": "बहुत चौड़ी ग्रिप, जहाँ कसाव लगे वहीं रुकें, 8 रेप",
      "gu": "ખૂબ પહોળી ગ્રિપ, જ્યાં ખેંચાણ લાગે ત્યાં અટકો, 8 રેપ"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Medium-wide grip, full arc, 10 reps",
      "hi": "मध्यम-चौड़ी ग्रिप, पूरा आर्क, 10 रेप",
      "gu": "મધ્યમ-પહોળી ગ્રિપ, પૂરો આર્ક, 10 રેપ"
     }
    },
    "advanced": {
     "variant": {
      "en": "Narrower grip, 3-second pause behind the back, 10 reps",
      "hi": "कम चौड़ी ग्रिप, पीछे 3 सेकंड रुकें, 10 रेप",
      "gu": "ઓછી પહોળી ગ્રિપ, પાછળ 3 સેકંડ રોકાઓ, 10 રેપ"
     }
    }
   }
  },
  {
   "id": "hip-90-90",
   "isNew": true,
   "inApp": false,
   "appName": null,
   "layer": "RANGE",
   "pillar": "mobility",
   "category": "mobility",
   "tracking": "reps",
   "en": {
    "name": "90/90 Hip Switch",
    "form": "Sit with both knees bent at 90°, front shin across, back shin out to the side; rotate both knees to the other side without using your hands.",
    "aura": "Hips rotate. Back stays quiet."
   },
   "hi": {
    "name": "90/90 हिप स्विच",
    "form": "दोनों घुटने 90° पर मोड़कर बैठें, आगे की पिंडली आड़ी, पीछे की साइड में; हाथों के बिना दोनों घुटने दूसरी तरफ़ घुमाएँ.",
    "aura": "कूल्हे घूमें. पीठ शांत रहे."
   },
   "gu": {
    "name": "90/90 હિપ સ્વિચ",
    "form": "બંને ઘૂંટણ 90° વાળીને બેસો, આગળની પિંડી આડી, પાછળની બાજુમાં; હાથ વગર બંને ઘૂંટણ બીજી તરફ ફેરવો.",
    "aura": "હિપ્સ ફરે. પીઠ શાંત રહે."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Hands behind you for support, small range, 6 switches",
      "hi": "पीछे हाथों का सहारा, छोटी रेंज, 6 स्विच",
      "gu": "પાછળ હાથનો સહારો, નાની રેન્જ, 6 સ્વિચ"
     }
    },
    "intermediate": {
     "variant": {
      "en": "No hands, full range, 8 switches",
      "hi": "बिना हाथ, पूरी रेंज, 8 स्विच",
      "gu": "હાથ વગર, પૂરી રેન્જ, 8 સ્વિચ"
     }
    },
    "advanced": {
     "variant": {
      "en": "Lift the back knee off the floor at each switch (hover), 8 switches",
      "hi": "हर स्विच पर पीछे का घुटना हवा में (हॉवर), 8 स्विच",
      "gu": "દરેક સ્વિચ પર પાછળનો ઘૂંટણ હવામાં (હૉવર), 8 સ્વિચ"
     }
    }
   }
  },
  {
   "id": "open-book",
   "isNew": true,
   "inApp": false,
   "appName": null,
   "layer": "RANGE",
   "pillar": "mobility",
   "category": "mobility",
   "tracking": "reps",
   "en": {
    "name": "Open-Book Thoracic Rotation",
    "form": "Lie on your side, knees stacked at 90°, open the top arm like a book toward the floor behind you, follow your hand with your eyes.",
    "aura": "Open the chest, breathe into the back."
   },
   "hi": {
    "name": "ओपन-बुक थोरेसिक रोटेशन",
    "form": "करवट लेटें, घुटने 90° पर एक के ऊपर एक, ऊपर वाली बाँह को किताब की तरह पीछे ज़मीन की ओर खोलें, नज़र हाथ के साथ.",
    "aura": "छाती खोलें, साँस पीठ में भरें."
   },
   "gu": {
    "name": "ઓપન-બુક થોરેસિક રોટેશન",
    "form": "પડખે સૂઓ, ઘૂંટણ 90° પર એક ઉપર એક, ઉપરના હાથને પુસ્તકની જેમ પાછળ ફ્લોર તરફ ખોલો, નજર હાથ સાથે.",
    "aura": "છાતી ખોલો, શ્વાસ પીઠમાં ભરો."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Small range, pillow between the knees, 6 per side",
      "hi": "छोटी रेंज, घुटनों के बीच तकिया, हर साइड 6",
      "gu": "નાની રેન્જ, ઘૂંટણ વચ્ચે ઓશીકું, દરેક બાજુ 6"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Full range, 8 per side, 2-second hold open",
      "hi": "पूरी रेंज, हर साइड 8, खुले में 2 सेकंड होल्ड",
      "gu": "પૂરી રેન્જ, દરેક બાજુ 8, ખુલ્લામાં 2 સેકંડ હોલ્ડ"
     }
    },
    "advanced": {
     "variant": {
      "en": "Half-kneeling rotation with a reach, 8 per side, 3-second hold",
      "hi": "हाफ़-नीलिंग रोटेशन रीच के साथ, हर साइड 8, 3 सेकंड होल्ड",
      "gu": "હાફ-નીલિંગ રોટેશન રીચ સાથે, દરેક બાજુ 8, 3 સેકંડ હોલ્ડ"
     }
    }
   }
  },
  {
   "id": "dead-hang",
   "isNew": false,
   "inApp": true,
   "appName": "Active Dead Hang",
   "layer": "CONTROL",
   "pillar": "calisthenics",
   "category": "calisthenics",
   "tracking": "time",
   "en": {
    "name": "Active Dead Hang",
    "form": "Full grip on the bar, shoulders pulled slightly down and back, ribs in, breathe slowly.",
    "aura": "Hang. Decompress. Breathe."
   },
   "hi": {
    "name": "एक्टिव डेड हैंग",
    "form": "बार पर पूरी ग्रिप, कंधे हल्के नीचे और पीछे, पसलियाँ अंदर, धीरे साँस लें.",
    "aura": "लटकें. रीढ़ को खोलें. साँस लें."
   },
   "gu": {
    "name": "એક્ટિવ ડેડ હેંગ",
    "form": "બાર પર પૂરી ગ્રિપ, ખભા હળવા નીચે અને પાછળ, પાંસળીઓ અંદર, ધીમે શ્વાસ લો.",
    "aura": "લટકો. કરોડરજ્જુ ખોલો. શ્વાસ લો."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Feet lightly on a box, 15–20 s",
      "hi": "पैर हल्के बॉक्स पर, 15–20 सेकंड",
      "gu": "પગ હળવા બૉક્સ પર, 15–20 સેકંડ"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Full hang, 30–45 s",
      "hi": "पूरा हैंग, 30–45 सेकंड",
      "gu": "પૂરો હેંગ, 30–45 સેકંડ"
     }
    },
    "advanced": {
     "variant": {
      "en": "Active hang 60 s, or one-arm assisted 15 s per side",
      "hi": "एक्टिव हैंग 60 सेकंड, या सहारे के साथ वन-आर्म 15 सेकंड हर साइड",
      "gu": "એક્ટિવ હેંગ 60 સેકંડ, અથવા સહારા સાથે વન-આર્મ 15 સેકંડ દરેક બાજુ"
     }
    }
   }
  },
  {
   "id": "front-split",
   "isNew": false,
   "inApp": true,
   "appName": "Front Split Hold",
   "layer": "RANGE",
   "pillar": "mobility",
   "category": "mobility",
   "tracking": "time",
   "en": {
    "name": "Front Split Hold",
    "form": "Front knee over the ankle, back leg straight behind, hips square, slide down only as far as stays pain-free, breathe out.",
    "aura": "Slide, do not force."
   },
   "hi": {
    "name": "फ्रंट स्प्लिट",
    "form": "आगे का घुटना टखने के ऊपर, पीछे का पैर सीधा, कूल्हे सामने, जितना बिना दर्द के हो उतना नीचे सरकें, साँस छोड़ें.",
    "aura": "सरकिए, ज़बरदस्ती नहीं."
   },
   "gu": {
    "name": "ફ્રન્ટ સ્પ્લિટ",
    "form": "આગળનો ઘૂંટણ ઘૂંટી ઉપર, પાછળનો પગ સીધો, હિપ્સ સામે, જેટલું દુખાવા વગર થાય તેટલું નીચે સરકો, શ્વાસ છોડો.",
    "aura": "સરકો, જબરદસ્તી નહીં."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Hands on blocks, hold 30 s per side",
      "hi": "हाथ ब्लॉक्स पर, हर साइड 30 सेकंड",
      "gu": "હાથ બ્લૉક્સ પર, દરેક બાજુ 30 સેકંડ"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Hold 45–60 s per side, hips squared",
      "hi": "हर साइड 45–60 सेकंड, कूल्हे सीधे",
      "gu": "દરેક બાજુ 45–60 સેકંડ, હિપ્સ સીધા"
     }
    },
    "advanced": {
     "variant": {
      "en": "Full split hold 60–90 s with contract-relax pulses",
      "hi": "पूरा स्प्लिट होल्ड 60–90 सेकंड, कॉन्ट्रैक्ट-रिलैक्स पल्स के साथ",
      "gu": "પૂરો સ્પ્લિટ હોલ્ડ 60–90 સેકંડ, કૉન્ટ્રૅક્ટ-રિલેક્સ પલ્સ સાથે"
     }
    }
   }
  },
  {
   "id": "jump-rope",
   "isNew": false,
   "inApp": true,
   "appName": "Jump Rope",
   "layer": "EXPRESSION",
   "pillar": "conditioning",
   "category": "cardio",
   "tracking": "time",
   "en": {
    "name": "Jump Rope",
    "form": "Elbows close, wrists turn the rope, tiny hops on the balls of your feet, eyes forward, tall posture.",
    "aura": "Light feet, loud heart."
   },
   "hi": {
    "name": "रस्सी कूद",
    "form": "कोहनी पास, कलाई से रस्सी घुमाएँ, पंजों पर छोटी कूद, नज़र सामने, सीधा पोश्चर.",
    "aura": "हल्के पैर, तेज़ धड़कन."
   },
   "gu": {
    "name": "દોરડા કૂદ",
    "form": "કોણી નજીક, કાંડાથી દોરડું ફેરવો, પંજા પર નાના કૂદકા, નજર સામે, સીધું પોશ્ચર.",
    "aura": "હળવા પગ, ઝડપી ધબકારા."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Basic bounce, 20 s on / 20 s off, or shadow rope",
      "hi": "बेसिक बाउंस, 20 सेकंड ऑन / 20 ऑफ़, या शैडो रोप",
      "gu": "બેઝિક બાઉન્સ, 20 સેકંડ ઓન / 20 ઓફ, કે શૅડો રોપ"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Steady basic jump, 45–60 s unbroken",
      "hi": "लगातार बेसिक जंप, 45–60 सेकंड बिना रुके",
      "gu": "સતત બેઝિક જમ્પ, 45–60 સેકંડ અટક્યા વગર"
     }
    },
    "advanced": {
     "variant": {
      "en": "Double-unders or high-knee skips, 30–45 s",
      "hi": "डबल-अंडर या हाई-नी स्किप, 30–45 सेकंड",
      "gu": "ડબલ-અંડર કે હાઈ-ની સ્કિપ, 30–45 સેકંડ"
     }
    }
   }
  },
  {
   "id": "burpee",
   "isNew": false,
   "inApp": true,
   "appName": "Burpee",
   "layer": "EXPRESSION",
   "pillar": "conditioning",
   "category": "cardio",
   "tracking": "reps",
   "en": {
    "name": "Burpee",
    "form": "Hands down, jump the feet back, chest to the floor, press up, jump the feet in and leap with arms overhead.",
    "aura": "Fall down. Get up louder."
   },
   "hi": {
    "name": "बर्पी",
    "form": "हाथ ज़मीन पर, पैर पीछे कूदाएँ, छाती ज़मीन तक, ऊपर प्रेस, पैर आगे कूदाकर बाहें ऊपर कर उछलें.",
    "aura": "गिरें. और ज़ोर से उठें."
   },
   "gu": {
    "name": "બર્પી",
    "form": "હાથ ફ્લોર પર, પગ પાછળ કૂદાવો, છાતી ફ્લોર સુધી, ઉપર પ્રેસ, પગ આગળ કૂદાવી હાથ ઉપર કરી ઊછળો.",
    "aura": "પડો. વધુ જોરથી ઊઠો."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Step-back burpee, no push-up, no jump",
      "hi": "स्टेप-बैक बर्पी, बिना पुश-अप, बिना कूद",
      "gu": "સ્ટેપ-બૅક બર્પી, પુશ-અપ વગર, કૂદ્યા વગર"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Standard burpee with a push-up and a jump",
      "hi": "स्टैंडर्ड बर्पी, पुश-अप और जंप के साथ",
      "gu": "સ્ટાન્ડર્ડ બર્પી, પુશ-અપ અને જમ્પ સાથે"
     }
    },
    "advanced": {
     "variant": {
      "en": "Burpee with a tuck jump or a pull-up bar jump",
      "hi": "बर्पी के साथ टक जंप या पुल-अप बार जंप",
      "gu": "બર્પી સાથે ટક જમ્પ કે પુલ-અપ બાર જમ્પ"
     }
    }
   }
  },
  {
   "id": "face-pull",
   "isNew": false,
   "inApp": true,
   "appName": "Face Pull",
   "layer": "CONTROL",
   "pillar": "personality",
   "category": "strength",
   "tracking": "reps",
   "en": {
    "name": "Face Pull",
    "form": "Rope or band at face height, pull toward the forehead with elbows high, rotate the hands out, squeeze the rear delts.",
    "aura": "Shoulders back. Presence forward."
   },
   "hi": {
    "name": "फेस पुल",
    "form": "रस्सी या बैंड चेहरे की ऊँचाई पर, कोहनी ऊँची रखकर माथे की ओर खींचें, हाथ बाहर घुमाएँ, पिछले डेल्ट्स भींचें.",
    "aura": "कंधे पीछे. मौजूदगी आगे."
   },
   "gu": {
    "name": "ફેસ પુલ",
    "form": "દોરડું કે બેન્ડ ચહેરાની ઊંચાઈ પર, કોણી ઊંચી રાખી કપાળ તરફ ખેંચો, હાથ બહાર ફેરવો, પાછલા ડેલ્ટ્સ ભીંસો.",
    "aura": "ખભા પાછળ. હાજરી આગળ."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Light band, 15 reps, 2-second squeeze",
      "hi": "हल्का बैंड, 15 रेप, 2 सेकंड भींचें",
      "gu": "હળવો બેન્ડ, 15 રેપ, 2 સેકંડ ભીંસો"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Cable or medium band, 12–15 reps",
      "hi": "केबल या मध्यम बैंड, 12–15 रेप",
      "gu": "કેબલ કે મધ્યમ બેન્ડ, 12–15 રેપ"
     }
    },
    "advanced": {
     "variant": {
      "en": "Heavier cable, 3-second hold with external rotation",
      "hi": "भारी केबल, एक्सटर्नल रोटेशन के साथ 3 सेकंड होल्ड",
      "gu": "ભારે કેબલ, એક્સ્ટર્નલ રોટેશન સાથે 3 સેકંડ હોલ્ડ"
     }
    }
   }
  },
  {
   "id": "posing-flow",
   "isNew": true,
   "inApp": false,
   "appName": null,
   "layer": "IDENTITY",
   "pillar": "personality",
   "category": "strength",
   "tracking": "time",
   "en": {
    "name": "D31 Posing Flow",
    "form": "Flow through front lat spread, side chest and back double-biceps, 5–10 s each, breathing, abs vacuumed or braced, chin level.",
    "aura": "Stand like the work happened."
   },
   "hi": {
    "name": "D31 पोज़िंग फ़्लो",
    "form": "फ्रंट लैट स्प्रेड, साइड चेस्ट और बैक डबल-बाइसेप्स में बहें, हर पोज़ 5–10 सेकंड, साँस चलती रहे, एब्स ब्रेस, ठुड्डी सीधी.",
    "aura": "ऐसे खड़े हों जैसे मेहनत हो चुकी है."
   },
   "gu": {
    "name": "D31 પોઝિંગ ફ્લો",
    "form": "ફ્રન્ટ લૅટ સ્પ્રેડ, સાઇડ ચેસ્ટ અને બેક ડબલ-બાયસેપ્સમાં વહો, દરેક પોઝ 5–10 સેકંડ, શ્વાસ ચાલુ, એબ્સ બ્રેસ, દાઢી સીધી.",
    "aura": "એવી રીતે ઊભા રહો જાણે મહેનત થઈ ચૂકી છે."
   },
   "levels": {
    "beginner": {
     "variant": {
      "en": "Front pose only, 5 s holds, mirror check",
      "hi": "सिर्फ़ फ्रंट पोज़, 5 सेकंड होल्ड, शीशे में चेक",
      "gu": "ફક્ત ફ્રન્ટ પોઝ, 5 સેકંડ હોલ્ડ, અરીસામાં ચેક"
     }
    },
    "intermediate": {
     "variant": {
      "en": "Three poses, 8 s each, smooth transitions",
      "hi": "तीन पोज़, हर एक 8 सेकंड, स्मूद ट्रांज़िशन",
      "gu": "ત્રણ પોઝ, દરેક 8 સેકંડ, સ્મૂથ ટ્રાન્ઝિશન"
     }
    },
    "advanced": {
     "variant": {
      "en": "Five-pose flow, 10 s each, filmed to check your lines",
      "hi": "पाँच पोज़ का फ़्लो, हर एक 10 सेकंड, अपनी लाइन्स चेक करने के लिए रिकॉर्ड करें",
      "gu": "પાંચ પોઝનો ફ્લો, દરેક 10 સેકંડ, તમારી લાઇન્સ ચેક કરવા રેકોર્ડ કરો"
     }
    }
   }
  }
 ],
 "formats": [
  {
   "id": "iron-sovereign",
   "number": 1,
   "type": "hybrid-emom",
   "accent": "#f7c548",
   "name": {
    "en": "D31 Hybrid EMOM",
    "hi": "D31 हाइब्रिड EMOM",
    "gu": "D31 હાઇબ્રિડ EMOM"
   },
   "aura": {
    "en": "Iron Sovereign",
    "hi": "आयरन सॉवरेन",
    "gu": "આયર્ન સૉવરિન"
   },
   "tagline": {
    "en": "Every minute has a job: lift, control, open, breathe.",
    "hi": "हर मिनट का एक काम: उठाओ, काबू करो, खोलो, साँस लो.",
    "gu": "દરેક મિનિટનું એક કામ: ઉઠાવો, કાબૂ કરો, ખોલો, શ્વાસ લો."
   },
   "summary": {
    "en": "A 4-minute block repeated 6 times (24 min). Minute 1 is a heavy Force lift, minute 2 a Calisthenics Control move, minute 3 Mobility or Balance, minute 4 a Breath & Posture reset. Three different rounds (A, B, C) run twice.",
    "hi": "4 मिनट का ब्लॉक 6 बार (24 मिनट). मिनट 1 हेवी फ़ोर्स लिफ्ट, मिनट 2 कैलिस्थेनिक्स कंट्रोल मूव, मिनट 3 मोबिलिटी या बैलेंस, मिनट 4 साँस और पोश्चर रीसेट. तीन अलग राउंड (A, B, C) दो बार चलते हैं.",
    "gu": "4 મિનિટનો બ્લૉક 6 વાર (24 મિનિટ). મિનિટ 1 હેવી ફોર્સ લિફ્ટ, મિનિટ 2 કેલિસ્થેનિક્સ કંટ્રોલ મૂવ, મિનિટ 3 મોબિલિટી કે બેલેન્સ, મિનિટ 4 શ્વાસ અને પોશ્ચર રીસેટ. ત્રણ અલગ રાઉન્ડ (A, B, C) બે વાર ચાલે છે."
   },
   "durationMin": 24,
   "rounds": 2,
   "equipment": [
    "barbell",
    "bench",
    "bar"
   ],
   "rules": [
    {
     "en": "Start the minute timer; do the work at the top of each minute and rest with whatever time is left.",
     "hi": "हर मिनट की शुरुआत में काम करें और बचे हुए समय में आराम.",
     "gu": "દરેક મિનિટની શરૂઆતમાં કામ કરો અને બચેલા સમયમાં આરામ."
    },
    {
     "en": "If the work takes more than ~40 s, the load is too heavy — drop it next round.",
     "hi": "अगर काम 40 सेकंड से ज़्यादा ले, तो लोड ज़्यादा है — अगले राउंड में घटाएँ.",
     "gu": "કામ 40 સેકંડથી વધુ લે તો લોડ વધારે છે — આગલા રાઉન્ડમાં ઘટાડો."
    },
    {
     "en": "Run A → B → C, then repeat A → B → C once more.",
     "hi": "A → B → C चलाएँ, फिर एक बार और A → B → C.",
     "gu": "A → B → C ચલાવો, પછી ફરી એક વાર A → B → C."
    },
    {
     "en": "Warm-up first: 5 min easy hips and shoulders, plus 2 light ramp-up sets of the Round A lift.",
     "hi": "पहले वार्म-अप: 5 मिनट हल्के हिप्स और कंधे, साथ में राउंड A की लिफ्ट के 2 हल्के रैंप-अप सेट.",
     "gu": "પહેલાં વૉર્મ-અપ: 5 મિનિટ હળવા હિપ્સ અને ખભા, સાથે રાઉન્ડ A ની લિફ્ટના 2 હળવા રૅમ્પ-અપ સેટ."
    }
   ],
   "blocks": [
    {
     "id": "A",
     "title": {
      "en": "Round A · Squat day",
      "hi": "राउंड A · स्क्वाट",
      "gu": "રાઉન્ડ A · સ્ક્વોટ"
     },
     "minutes": 4,
     "steps": [
      {
       "exId": "back-squat",
       "role": "force",
       "minute": 1,
       "rx": {
        "beginner": {
         "sets": 2,
         "reps": 5,
         "rest": 25,
         "tempo": "3-0-1-0",
         "rpe": 6
        },
        "intermediate": {
         "sets": 2,
         "reps": 4,
         "rest": 20,
         "tempo": "3-1-1-0",
         "rpe": 7
        },
        "advanced": {
         "sets": 2,
         "reps": 3,
         "rest": 20,
         "tempo": "3-1-X-0",
         "rpe": 8
        }
       }
      },
      {
       "exId": "pull-up",
       "role": "control",
       "minute": 2,
       "rx": {
        "beginner": {
         "sets": 2,
         "reps": 3,
         "rest": 25,
         "tempo": "2-0-2-0",
         "rpe": 6
        },
        "intermediate": {
         "sets": 2,
         "reps": 5,
         "rest": 20,
         "tempo": "2-0-2-0",
         "rpe": 7
        },
        "advanced": {
         "sets": 2,
         "reps": 6,
         "rest": 15,
         "tempo": "3-0-1-0",
         "rpe": 8
        }
       }
      },
      {
       "exId": "deep-squat-hold",
       "role": "mobility",
       "minute": 3,
       "rx": {
        "beginner": {
         "sets": 2,
         "secs": 30,
         "rest": 30,
         "tempo": "hold",
         "rpe": 5
        },
        "intermediate": {
         "sets": 2,
         "secs": 40,
         "rest": 20,
         "tempo": "hold",
         "rpe": 5
        },
        "advanced": {
         "sets": 2,
         "secs": 45,
         "rest": 15,
         "tempo": "hold",
         "rpe": 6
        }
       }
      },
      {
       "exId": "box-breath-reset",
       "role": "reset",
       "minute": 4,
       "rx": {
        "beginner": {
         "sets": 2,
         "secs": 45,
         "rest": 15,
         "tempo": "3-3-3-3",
         "rpe": 2
        },
        "intermediate": {
         "sets": 2,
         "secs": 50,
         "rest": 10,
         "tempo": "4-4-4-4",
         "rpe": 2
        },
        "advanced": {
         "sets": 2,
         "secs": 60,
         "rest": 0,
         "tempo": "5-5-5-5",
         "rpe": 2
        }
       }
      }
     ]
    },
    {
     "id": "B",
     "title": {
      "en": "Round B · Bench day",
      "hi": "राउंड B · बेंच",
      "gu": "રાઉન્ડ B · બેન્ચ"
     },
     "minutes": 4,
     "steps": [
      {
       "exId": "bench-press",
       "role": "force",
       "minute": 1,
       "rx": {
        "beginner": {
         "sets": 2,
         "reps": 5,
         "rest": 25,
         "tempo": "3-0-1-0",
         "rpe": 6
        },
        "intermediate": {
         "sets": 2,
         "reps": 4,
         "rest": 20,
         "tempo": "3-1-1-0",
         "rpe": 7
        },
        "advanced": {
         "sets": 2,
         "reps": 3,
         "rest": 20,
         "tempo": "3-1-1-0",
         "rpe": 8
        }
       }
      },
      {
       "exId": "l-sit",
       "role": "control",
       "minute": 2,
       "rx": {
        "beginner": {
         "sets": 2,
         "secs": 10,
         "rest": 40,
         "tempo": "hold",
         "rpe": 6
        },
        "intermediate": {
         "sets": 2,
         "secs": 18,
         "rest": 30,
         "tempo": "hold",
         "rpe": 7
        },
        "advanced": {
         "sets": 2,
         "secs": 25,
         "rest": 25,
         "tempo": "hold",
         "rpe": 8
        }
       }
      },
      {
       "exId": "worlds-greatest-stretch",
       "role": "mobility",
       "minute": 3,
       "rx": {
        "beginner": {
         "sets": 2,
         "reps": 3,
         "rest": 30,
         "tempo": "slow",
         "rpe": 4,
         "target": "3 / side"
        },
        "intermediate": {
         "sets": 2,
         "reps": 5,
         "rest": 25,
         "tempo": "slow",
         "rpe": 4,
         "target": "5 / side"
        },
        "advanced": {
         "sets": 2,
         "reps": 6,
         "rest": 20,
         "tempo": "3-3-3-0",
         "rpe": 4,
         "target": "6 / side"
        }
       }
      },
      {
       "exId": "box-breath-reset",
       "role": "reset",
       "minute": 4,
       "rx": {
        "beginner": {
         "sets": 2,
         "secs": 45,
         "rest": 15,
         "tempo": "3-3-3-3",
         "rpe": 2
        },
        "intermediate": {
         "sets": 2,
         "secs": 50,
         "rest": 10,
         "tempo": "4-4-4-4",
         "rpe": 2
        },
        "advanced": {
         "sets": 2,
         "secs": 60,
         "rest": 0,
         "tempo": "5-5-5-5",
         "rpe": 2
        }
       }
      }
     ]
    },
    {
     "id": "C",
     "title": {
      "en": "Round C · Deadlift day",
      "hi": "राउंड C · डेडलिफ्ट",
      "gu": "રાઉન્ડ C · ડેડલિફ્ટ"
     },
     "minutes": 4,
     "steps": [
      {
       "exId": "deadlift",
       "role": "force",
       "minute": 1,
       "rx": {
        "beginner": {
         "sets": 2,
         "reps": 3,
         "rest": 25,
         "tempo": "2-0-1-0",
         "rpe": 6
        },
        "intermediate": {
         "sets": 2,
         "reps": 3,
         "rest": 20,
         "tempo": "2-0-1-0",
         "rpe": 7
        },
        "advanced": {
         "sets": 2,
         "reps": 2,
         "rest": 20,
         "tempo": "2-1-X-0",
         "rpe": 8
        }
       }
      },
      {
       "exId": "wall-handstand",
       "role": "control",
       "minute": 2,
       "rx": {
        "beginner": {
         "sets": 2,
         "secs": 20,
         "rest": 35,
         "tempo": "hold",
         "rpe": 6
        },
        "intermediate": {
         "sets": 2,
         "secs": 35,
         "rest": 20,
         "tempo": "hold",
         "rpe": 7
        },
        "advanced": {
         "sets": 2,
         "secs": 45,
         "rest": 10,
         "tempo": "hold",
         "rpe": 8
        }
       }
      },
      {
       "exId": "single-leg-rdl",
       "role": "mobility",
       "minute": 3,
       "rx": {
        "beginner": {
         "sets": 2,
         "reps": 4,
         "rest": 30,
         "tempo": "3-0-1-0",
         "rpe": 5,
         "target": "4 / leg"
        },
        "intermediate": {
         "sets": 2,
         "reps": 6,
         "rest": 25,
         "tempo": "3-0-1-0",
         "rpe": 6,
         "target": "6 / leg"
        },
        "advanced": {
         "sets": 2,
         "reps": 8,
         "rest": 20,
         "tempo": "3-1-1-0",
         "rpe": 7,
         "target": "8 / leg"
        }
       }
      },
      {
       "exId": "box-breath-reset",
       "role": "reset",
       "minute": 4,
       "rx": {
        "beginner": {
         "sets": 2,
         "secs": 45,
         "rest": 15,
         "tempo": "3-3-3-3",
         "rpe": 2
        },
        "intermediate": {
         "sets": 2,
         "secs": 50,
         "rest": 10,
         "tempo": "4-4-4-4",
         "rpe": 2
        },
        "advanced": {
         "sets": 2,
         "secs": 60,
         "rest": 0,
         "tempo": "5-5-5-5",
         "rpe": 2
        }
       }
      }
     ]
    }
   ]
  },
  {
   "id": "born-on-the-31st",
   "number": 2,
   "type": "signature-31",
   "accent": "#22d3ee",
   "name": {
    "en": "The 31 Protocol",
    "hi": "द 31 प्रोटोकॉल",
    "gu": "ધ 31 પ્રોટોકૉલ"
   },
   "aura": {
    "en": "Born on the 31st",
    "hi": "31 को जन्मा",
    "gu": "31 ના રોજ જન્મેલો"
   },
   "tagline": {
    "en": "31 minutes. 31 reps. 31 seconds. One signature.",
    "hi": "31 मिनट. 31 रेप. 31 सेकंड. एक दस्तख़त.",
    "gu": "31 મિનિટ. 31 રેપ. 31 સેકંડ. એક સહી."
   },
   "summary": {
    "en": "The D31 birthday challenge: a 31-minute session that spreads Force, Control and Range across five stations. Station 2 and 3 are 31 total reps, Station 4 is 31 total seconds per hold. Do it on the 31st of a month or any Sunday.",
    "hi": "D31 बर्थडे चैलेंज: 31 मिनट का सेशन जो पाँच स्टेशन में फ़ोर्स, कंट्रोल और रेंज बाँटता है. स्टेशन 2 और 3 में कुल 31 रेप, स्टेशन 4 में हर होल्ड कुल 31 सेकंड. महीने की 31 तारीख़ या किसी भी रविवार को करें.",
    "gu": "D31 બર્થડે ચૅલેન્જ: 31 મિનિટનું સેશન જે પાંચ સ્ટેશનમાં ફોર્સ, કંટ્રોલ અને રેન્જ વહેંચે છે. સ્ટેશન 2 અને 3 માં કુલ 31 રેપ, સ્ટેશન 4 માં દરેક હોલ્ડ કુલ 31 સેકંડ. મહિનાની 31 તારીખે કે કોઈ પણ રવિવારે કરો."
   },
   "durationMin": 31,
   "rounds": 1,
   "equipment": [
    "barbell",
    "bar"
   ],
   "rules": [
    {
     "en": "Total reps = 31 per station. Split them into any set sizes — the listed splits are a guide.",
     "hi": "हर स्टेशन में कुल रेप = 31. किसी भी सेट साइज़ में बाँटें — दिए हुए स्प्लिट सिर्फ़ गाइड हैं.",
     "gu": "દરેક સ્ટેશનમાં કુલ રેપ = 31. કોઈ પણ સેટ સાઇઝમાં વહેંચો — આપેલા સ્પ્લિટ ફક્ત ગાઇડ છે."
    },
    {
     "en": "Each station has a time cap. When time ends, move on — even if you did not hit 31.",
     "hi": "हर स्टेशन की टाइम लिमिट है. समय ख़त्म तो अगले पर जाएँ — भले 31 पूरे न हुए हों.",
     "gu": "દરેક સ્ટેશનની ટાઇમ લિમિટ છે. સમય પૂરો તો આગળ વધો — ભલે 31 પૂરા ન થયા હોય."
    },
    {
     "en": "Log your result: stations completed and total minutes. Beat it on the next 31st.",
     "hi": "नतीजा लॉग करें: कितने स्टेशन पूरे हुए और कुल मिनट. अगली 31 को इसे हराएँ.",
     "gu": "પરિણામ લૉગ કરો: કેટલા સ્ટેશન પૂરા થયા અને કુલ મિનિટ. આગલી 31 એ તેને હરાવો."
    }
   ],
   "blocks": [
    {
     "id": "S1",
     "title": {
      "en": "Station 1 · Prime (Range) · 3 min",
      "hi": "स्टेशन 1 · प्राइम (रेंज) · 3 मिनट",
      "gu": "સ્ટેશન 1 · પ્રાઇમ (રેન્જ) · 3 મિનિટ"
     },
     "minutes": 3,
     "steps": [
      {
       "exId": "worlds-greatest-stretch",
       "role": "prime",
       "rx": {
        "beginner": {
         "sets": 2,
         "reps": 3,
         "rest": 10,
         "tempo": "slow",
         "rpe": 3,
         "target": "3 / side"
        },
        "intermediate": {
         "sets": 2,
         "reps": 4,
         "rest": 10,
         "tempo": "slow",
         "rpe": 3,
         "target": "4 / side"
        },
        "advanced": {
         "sets": 2,
         "reps": 5,
         "rest": 10,
         "tempo": "3-3-3-0",
         "rpe": 3,
         "target": "5 / side"
        }
       }
      },
      {
       "exId": "deep-squat-hold",
       "role": "prime",
       "rx": {
        "beginner": {
         "sets": 1,
         "secs": 30,
         "rest": 0,
         "tempo": "hold",
         "rpe": 4
        },
        "intermediate": {
         "sets": 1,
         "secs": 45,
         "rest": 0,
         "tempo": "hold",
         "rpe": 4
        },
        "advanced": {
         "sets": 1,
         "secs": 60,
         "rest": 0,
         "tempo": "hold",
         "rpe": 5
        }
       }
      }
     ]
    },
    {
     "id": "S2",
     "title": {
      "en": "Station 2 · Force · 31 reps · 9 min cap",
      "hi": "स्टेशन 2 · फ़ोर्स · 31 रेप · 9 मिनट",
      "gu": "સ્ટેશન 2 · ફોર્સ · 31 રેપ · 9 મિનિટ"
     },
     "minutes": 9,
     "steps": [
      {
       "exId": "back-squat",
       "role": "force",
       "rx": {
        "beginner": {
         "sets": 7,
         "reps": 5,
         "rest": 45,
         "tempo": "3-0-1-0",
         "rpe": 6,
         "target": "5-5-5-5-5-3-3 = 31"
        },
        "intermediate": {
         "sets": 8,
         "reps": 4,
         "rest": 45,
         "tempo": "3-1-1-0",
         "rpe": 7,
         "target": "4-4-4-4-4-4-4-3 = 31"
        },
        "advanced": {
         "sets": 11,
         "reps": 3,
         "rest": 40,
         "tempo": "3-1-1-0",
         "rpe": 8,
         "target": "3 × 10 + 1 = 31"
        }
       }
      }
     ]
    },
    {
     "id": "S3",
     "title": {
      "en": "Station 3 · Control · 31 reps · 9 min cap",
      "hi": "स्टेशन 3 · कंट्रोल · 31 रेप · 9 मिनट",
      "gu": "સ્ટેશન 3 · કંટ્રોલ · 31 રેપ · 9 મિનિટ"
     },
     "minutes": 9,
     "steps": [
      {
       "exId": "pull-up",
       "role": "control",
       "rx": {
        "beginner": {
         "sets": 8,
         "reps": 4,
         "rest": 40,
         "tempo": "2-0-2-0",
         "rpe": 6,
         "target": "4 × 7 + 3 = 31"
        },
        "intermediate": {
         "sets": 7,
         "reps": 5,
         "rest": 40,
         "tempo": "2-0-2-0",
         "rpe": 7,
         "target": "5-5-5-5-4-4-3 = 31"
        },
        "advanced": {
         "sets": 6,
         "reps": 6,
         "rest": 40,
         "tempo": "2-0-1-0",
         "rpe": 8,
         "target": "6-6-6-5-4-4 = 31"
        }
       }
      }
     ]
    },
    {
     "id": "S4",
     "title": {
      "en": "Station 4 · Balance · 31 seconds each · 7 min",
      "hi": "स्टेशन 4 · बैलेंस · हर एक 31 सेकंड · 7 मिनट",
      "gu": "સ્ટેશન 4 · બેલેન્સ · દરેક 31 સેકંડ · 7 મિનિટ"
     },
     "minutes": 7,
     "steps": [
      {
       "exId": "wall-handstand",
       "role": "balance",
       "rx": {
        "beginner": {
         "sets": 4,
         "secs": 8,
         "rest": 30,
         "tempo": "hold",
         "rpe": 6,
         "target": "8-8-8-7 = 31 s"
        },
        "intermediate": {
         "sets": 3,
         "secs": 10,
         "rest": 30,
         "tempo": "hold",
         "rpe": 7,
         "target": "10-10-11 = 31 s"
        },
        "advanced": {
         "sets": 2,
         "secs": 15,
         "rest": 30,
         "tempo": "hold",
         "rpe": 8,
         "target": "15-16 = 31 s"
        }
       }
      },
      {
       "exId": "l-sit",
       "role": "balance",
       "rx": {
        "beginner": {
         "sets": 4,
         "secs": 8,
         "rest": 30,
         "tempo": "hold",
         "rpe": 6,
         "target": "8-8-8-7 = 31 s"
        },
        "intermediate": {
         "sets": 3,
         "secs": 10,
         "rest": 30,
         "tempo": "hold",
         "rpe": 7,
         "target": "10-10-11 = 31 s"
        },
        "advanced": {
         "sets": 2,
         "secs": 15,
         "rest": 30,
         "tempo": "hold",
         "rpe": 8,
         "target": "15-16 = 31 s"
        }
       }
      },
      {
       "exId": "hollow-hold",
       "role": "balance",
       "rx": {
        "beginner": {
         "sets": 4,
         "secs": 8,
         "rest": 20,
         "tempo": "hold",
         "rpe": 6,
         "target": "8-8-8-7 = 31 s"
        },
        "intermediate": {
         "sets": 3,
         "secs": 10,
         "rest": 20,
         "tempo": "hold",
         "rpe": 7,
         "target": "10-10-11 = 31 s"
        },
        "advanced": {
         "sets": 2,
         "secs": 15,
         "rest": 20,
         "tempo": "hold",
         "rpe": 8,
         "target": "15-16 = 31 s"
        }
       }
      }
     ]
    },
    {
     "id": "S5",
     "title": {
      "en": "Station 5 · Range & Reset · 3 min",
      "hi": "स्टेशन 5 · रेंज और रीसेट · 3 मिनट",
      "gu": "સ્ટેશન 5 · રેન્જ અને રીસેટ · 3 મિનિટ"
     },
     "minutes": 3,
     "steps": [
      {
       "exId": "couch-stretch",
       "role": "range",
       "rx": {
        "beginner": {
         "sets": 2,
         "secs": 31,
         "rest": 0,
         "tempo": "hold",
         "rpe": 3,
         "target": "31 s / side"
        },
        "intermediate": {
         "sets": 2,
         "secs": 31,
         "rest": 0,
         "tempo": "hold",
         "rpe": 3,
         "target": "31 s / side"
        },
        "advanced": {
         "sets": 2,
         "secs": 31,
         "rest": 0,
         "tempo": "hold",
         "rpe": 4,
         "target": "31 s / side"
        }
       }
      },
      {
       "exId": "box-breath-reset",
       "role": "reset",
       "rx": {
        "beginner": {
         "sets": 1,
         "secs": 60,
         "rest": 0,
         "tempo": "3-3-3-3",
         "rpe": 2
        },
        "intermediate": {
         "sets": 1,
         "secs": 60,
         "rest": 0,
         "tempo": "4-4-4-4",
         "rpe": 2
        },
        "advanced": {
         "sets": 1,
         "secs": 60,
         "rest": 0,
         "tempo": "5-5-5-5",
         "rpe": 2
        }
       }
      }
     ]
    }
   ]
  },
  {
   "id": "gravity-breaker",
   "number": 3,
   "type": "contrast",
   "accent": "#f472d0",
   "name": {
    "en": "Iron-to-Air Contrast",
    "hi": "आयरन-टू-एयर कॉन्ट्रास्ट",
    "gu": "આયર્ન-ટુ-એર કૉન્ટ્રાસ્ટ"
   },
   "aura": {
    "en": "Gravity Breaker",
    "hi": "ग्रेविटी ब्रेकर",
    "gu": "ગ્રેવિટી બ્રેકર"
   },
   "tagline": {
    "en": "Lift heavy. Then leave the ground.",
    "hi": "भारी उठाओ. फिर ज़मीन छोड़ दो.",
    "gu": "ભારે ઉઠાવો. પછી જમીન છોડો."
   },
   "summary": {
    "en": "Five pairs. In each pair a heavy lift primes your nervous system, then 30 seconds later an explosive or balance move uses that readiness. Take the long rest only after the second move.",
    "hi": "पाँच जोड़ी. हर जोड़ी में भारी लिफ्ट नर्वस सिस्टम को तैयार करती है, 30 सेकंड बाद एक्सप्लोसिव या बैलेंस मूव उस तैयारी का फ़ायदा लेता है. लंबा रेस्ट सिर्फ़ दूसरे मूव के बाद.",
    "gu": "પાંચ જોડી. દરેક જોડીમાં ભારે લિફ્ટ નર્વસ સિસ્ટમને તૈયાર કરે છે, 30 સેકંડ પછી એક્સ્પ્લોઝિવ કે બેલેન્સ મૂવ એ તૈયારીનો લાભ લે છે. લાંબો રેસ્ટ ફક્ત બીજા મૂવ પછી."
   },
   "durationMin": 55,
   "rounds": 1,
   "equipment": [
    "barbell",
    "bench",
    "bar",
    "dumbbell"
   ],
   "rules": [
    {
     "en": "Heavy lift: stop 2 reps before failure. Quality over grind.",
     "hi": "हेवी लिफ्ट: फ़ेल्योर से 2 रेप पहले रुकें. ग्राइंड नहीं, क्वालिटी.",
     "gu": "હેવી લિફ્ટ: ફેલ્યોરથી 2 રેપ પહેલાં અટકો. ગ્રાઇન્ડ નહીં, ક્વૉલિટી."
    },
    {
     "en": "Explosive move: every rep fast and crisp. If speed drops, end the set.",
     "hi": "एक्सप्लोसिव मूव: हर रेप तेज़ और साफ़. स्पीड गिरे तो सेट ख़त्म.",
     "gu": "એક્સ્પ્લોઝિવ મૂવ: દરેક રેપ ઝડપી અને ચોખ્ખો. સ્પીડ ઘટે તો સેટ પૂરો."
    },
    {
     "en": "Land softly on every jump; need a clear floor and a spotter for bench.",
     "hi": "हर कूद पर नरम लैंडिंग; साफ़ फ़र्श और बेंच के लिए स्पॉटर चाहिए.",
     "gu": "દરેક કૂદ પર નરમ લૅન્ડિંગ; સાફ ફ્લોર અને બેન્ચ માટે સ્પોટર જોઈએ."
    }
   ],
   "blocks": [
    {
     "id": "P1",
     "title": {
      "en": "Pair 1 · Legs",
      "hi": "जोड़ी 1 · पैर",
      "gu": "જોડી 1 · પગ"
     },
     "minutes": 11,
     "steps": [
      {
       "exId": "back-squat",
       "role": "heavy",
       "rx": {
        "beginner": {
         "sets": 3,
         "reps": 5,
         "rest": 30,
         "tempo": "3-0-1-0",
         "rpe": 6
        },
        "intermediate": {
         "sets": 4,
         "reps": 3,
         "rest": 30,
         "tempo": "3-1-1-0",
         "rpe": 7
        },
        "advanced": {
         "sets": 5,
         "reps": 2,
         "rest": 30,
         "tempo": "3-1-X-0",
         "rpe": 8
        }
       }
      },
      {
       "exId": "jump-squat",
       "role": "air",
       "rx": {
        "beginner": {
         "sets": 3,
         "reps": 5,
         "rest": 120,
         "tempo": "1-0-X-0",
         "rpe": 6
        },
        "intermediate": {
         "sets": 4,
         "reps": 5,
         "rest": 120,
         "tempo": "1-0-X-0",
         "rpe": 7
        },
        "advanced": {
         "sets": 5,
         "reps": 4,
         "rest": 150,
         "tempo": "1-0-X-0",
         "rpe": 8
        }
       }
      }
     ]
    },
    {
     "id": "P2",
     "title": {
      "en": "Pair 2 · Push",
      "hi": "जोड़ी 2 · पुश",
      "gu": "જોડી 2 · પુશ"
     },
     "minutes": 11,
     "steps": [
      {
       "exId": "bench-press",
       "role": "heavy",
       "rx": {
        "beginner": {
         "sets": 3,
         "reps": 5,
         "rest": 30,
         "tempo": "3-0-1-0",
         "rpe": 6
        },
        "intermediate": {
         "sets": 4,
         "reps": 3,
         "rest": 30,
         "tempo": "3-1-1-0",
         "rpe": 7
        },
        "advanced": {
         "sets": 5,
         "reps": 2,
         "rest": 30,
         "tempo": "3-1-1-0",
         "rpe": 8
        }
       }
      },
      {
       "exId": "explosive-push-up",
       "role": "air",
       "rx": {
        "beginner": {
         "sets": 3,
         "reps": 5,
         "rest": 120,
         "tempo": "2-0-X-0",
         "rpe": 6
        },
        "intermediate": {
         "sets": 4,
         "reps": 5,
         "rest": 120,
         "tempo": "2-0-X-0",
         "rpe": 7
        },
        "advanced": {
         "sets": 5,
         "reps": 5,
         "rest": 150,
         "tempo": "2-0-X-0",
         "rpe": 8
        }
       }
      }
     ]
    },
    {
     "id": "P3",
     "title": {
      "en": "Pair 3 · Pull",
      "hi": "जोड़ी 3 · पुल",
      "gu": "જોડી 3 · પુલ"
     },
     "minutes": 11,
     "steps": [
      {
       "exId": "weighted-pull-up",
       "role": "heavy",
       "rx": {
        "beginner": {
         "sets": 3,
         "reps": 3,
         "rest": 30,
         "tempo": "3-0-1-0",
         "rpe": 6
        },
        "intermediate": {
         "sets": 4,
         "reps": 3,
         "rest": 30,
         "tempo": "3-0-1-0",
         "rpe": 7
        },
        "advanced": {
         "sets": 5,
         "reps": 3,
         "rest": 30,
         "tempo": "3-0-1-0",
         "rpe": 8
        }
       }
      },
      {
       "exId": "tuck-front-lever",
       "role": "air",
       "rx": {
        "beginner": {
         "sets": 3,
         "secs": 5,
         "rest": 120,
         "tempo": "hold",
         "rpe": 6
        },
        "intermediate": {
         "sets": 4,
         "secs": 8,
         "rest": 120,
         "tempo": "hold",
         "rpe": 7
        },
        "advanced": {
         "sets": 5,
         "secs": 8,
         "rest": 150,
         "tempo": "hold",
         "rpe": 8
        }
       }
      }
     ]
    },
    {
     "id": "P4",
     "title": {
      "en": "Pair 4 · Hinge",
      "hi": "जोड़ी 4 · हिंज",
      "gu": "જોડી 4 · હિન્જ"
     },
     "minutes": 11,
     "steps": [
      {
       "exId": "deadlift",
       "role": "heavy",
       "rx": {
        "beginner": {
         "sets": 3,
         "reps": 3,
         "rest": 30,
         "tempo": "2-0-1-0",
         "rpe": 6
        },
        "intermediate": {
         "sets": 4,
         "reps": 3,
         "rest": 30,
         "tempo": "2-0-1-0",
         "rpe": 7
        },
        "advanced": {
         "sets": 4,
         "reps": 2,
         "rest": 30,
         "tempo": "2-1-1-0",
         "rpe": 8
        }
       }
      },
      {
       "exId": "broad-jump",
       "role": "air",
       "rx": {
        "beginner": {
         "sets": 3,
         "reps": 3,
         "rest": 120,
         "tempo": "1-0-X-0",
         "rpe": 6
        },
        "intermediate": {
         "sets": 4,
         "reps": 3,
         "rest": 120,
         "tempo": "1-0-X-0",
         "rpe": 7
        },
        "advanced": {
         "sets": 4,
         "reps": 3,
         "rest": 150,
         "tempo": "1-0-X-0",
         "rpe": 8
        }
       }
      }
     ]
    },
    {
     "id": "P5",
     "title": {
      "en": "Pair 5 · Overhead",
      "hi": "जोड़ी 5 · ओवरहेड",
      "gu": "જોડી 5 · ઓવરહેડ"
     },
     "minutes": 11,
     "steps": [
      {
       "exId": "overhead-press",
       "role": "heavy",
       "rx": {
        "beginner": {
         "sets": 3,
         "reps": 6,
         "rest": 30,
         "tempo": "3-0-1-0",
         "rpe": 6
        },
        "intermediate": {
         "sets": 3,
         "reps": 5,
         "rest": 30,
         "tempo": "3-0-1-0",
         "rpe": 7
        },
        "advanced": {
         "sets": 4,
         "reps": 4,
         "rest": 30,
         "tempo": "3-1-1-0",
         "rpe": 8
        }
       }
      },
      {
       "exId": "wall-handstand",
       "role": "air",
       "rx": {
        "beginner": {
         "sets": 3,
         "secs": 20,
         "rest": 90,
         "tempo": "hold",
         "rpe": 6
        },
        "intermediate": {
         "sets": 3,
         "secs": 30,
         "rest": 90,
         "tempo": "hold",
         "rpe": 7
        },
        "advanced": {
         "sets": 4,
         "secs": 40,
         "rest": 120,
         "tempo": "hold",
         "rpe": 8
        }
       }
      }
     ]
    }
   ]
  },
  {
   "id": "unbreakable-frame",
   "number": 4,
   "type": "active-rest",
   "accent": "#a3e635",
   "name": {
    "en": "Silk & Steel Flow",
    "hi": "सिल्क एंड स्टील फ़्लो",
    "gu": "સિલ્ક એન્ડ સ્ટીલ ફ્લો"
   },
   "aura": {
    "en": "Unbreakable Frame",
    "hi": "अटूट फ़्रेम",
    "gu": "અતૂટ ફ્રેમ"
   },
   "tagline": {
    "en": "No wasted rest. Strength builds the frame, mobility keeps it free.",
    "hi": "कोई रेस्ट बेकार नहीं. स्ट्रेंथ फ़्रेम बनाती है, मोबिलिटी उसे आज़ाद रखती है.",
    "gu": "કોઈ રેસ્ટ બેકાર નહીં. સ્ટ્રેન્થ ફ્રેમ બનાવે છે, મોબિલિટી તેને આઝાદ રાખે છે."
   },
   "summary": {
    "en": "Five strength lifts, each paired with one joint-opening move done in the rest time. Strength and flexibility are trained together — no phone scrolling between sets.",
    "hi": "पाँच स्ट्रेंथ लिफ्ट, हर एक के रेस्ट टाइम में एक जोड़ खोलने वाला मूव. स्ट्रेंथ और फ़्लेक्सिबिलिटी साथ-साथ — सेट के बीच फ़ोन नहीं.",
    "gu": "પાંચ સ્ટ્રેન્થ લિફ્ટ, દરેકના રેસ્ટ ટાઇમમાં એક સાંધા ખોલતો મૂવ. સ્ટ્રેન્થ અને ફ્લેક્સિબિલિટી સાથે — સેટ વચ્ચે ફોન નહીં."
   },
   "durationMin": 50,
   "rounds": 1,
   "equipment": [
    "barbell",
    "bench",
    "bar",
    "none"
   ],
   "rules": [
    {
     "en": "Do the lift, then the mobility move straight away. The mobility move replaces your rest, not your warm-up.",
     "hi": "पहले लिफ्ट, फिर तुरंत मोबिलिटी मूव. मोबिलिटी मूव आपका रेस्ट बदलता है, वार्म-अप नहीं.",
     "gu": "પહેલાં લિફ્ટ, પછી તરત મોબિલિટી મૂવ. મોબિલિટી મૂવ તમારો રેસ્ટ બદલે છે, વૉર્મ-અપ નહીં."
    },
    {
     "en": "Keep mobility smooth and gentle — about 3/10 effort, never a deep stretch before a heavy set.",
     "hi": "मोबिलिटी स्मूद और हल्की — लगभग 3/10 मेहनत, भारी सेट से पहले गहरा स्ट्रेच नहीं.",
     "gu": "મોબિલિટી સ્મૂધ અને હળવી — લગભગ 3/10 મહેનત, ભારે સેટ પહેલાં ઊંડો સ્ટ્રેચ નહીં."
    },
    {
     "en": "Finish with the two long holds. Breathe out slowly and let the range come to you.",
     "hi": "अंत में दो लंबे होल्ड. धीरे साँस छोड़ें और रेंज को आने दें.",
     "gu": "અંતે બે લાંબા હોલ્ડ. ધીમે શ્વાસ છોડો અને રેન્જને આવવા દો."
    }
   ],
   "blocks": [
    {
     "id": "F1",
     "title": {
      "en": "Pair 1 · Squat + Ankles",
      "hi": "जोड़ी 1 · स्क्वाट + टखने",
      "gu": "જોડી 1 · સ્ક્વોટ + ઘૂંટી"
     },
     "minutes": 9,
     "steps": [
      {
       "exId": "back-squat",
       "role": "strength",
       "rx": {
        "beginner": {
         "sets": 3,
         "reps": 8,
         "rest": 45,
         "tempo": "3-0-1-0",
         "rpe": 6
        },
        "intermediate": {
         "sets": 4,
         "reps": 6,
         "rest": 45,
         "tempo": "3-1-1-0",
         "rpe": 7
        },
        "advanced": {
         "sets": 4,
         "reps": 5,
         "rest": 45,
         "tempo": "3-1-1-0",
         "rpe": 8
        }
       }
      },
      {
       "exId": "ankle-rocker",
       "role": "rest",
       "rx": {
        "beginner": {
         "sets": 3,
         "reps": 8,
         "rest": 30,
         "tempo": "3-0-3-0",
         "rpe": 3,
         "target": "8 / side"
        },
        "intermediate": {
         "sets": 4,
         "reps": 10,
         "rest": 30,
         "tempo": "3-2-3-0",
         "rpe": 3,
         "target": "10 / side"
        },
        "advanced": {
         "sets": 4,
         "reps": 10,
         "rest": 30,
         "tempo": "3-2-3-0",
         "rpe": 3,
         "target": "10 / side"
        }
       }
      }
     ]
    },
    {
     "id": "F2",
     "title": {
      "en": "Pair 2 · Bench + Shoulders",
      "hi": "जोड़ी 2 · बेंच + कंधे",
      "gu": "જોડી 2 · બેન્ચ + ખભા"
     },
     "minutes": 9,
     "steps": [
      {
       "exId": "bench-press",
       "role": "strength",
       "rx": {
        "beginner": {
         "sets": 3,
         "reps": 10,
         "rest": 45,
         "tempo": "3-0-1-0",
         "rpe": 6
        },
        "intermediate": {
         "sets": 4,
         "reps": 8,
         "rest": 45,
         "tempo": "3-1-1-0",
         "rpe": 7
        },
        "advanced": {
         "sets": 4,
         "reps": 6,
         "rest": 45,
         "tempo": "3-1-1-0",
         "rpe": 8
        }
       }
      },
      {
       "exId": "band-pass-through",
       "role": "rest",
       "rx": {
        "beginner": {
         "sets": 3,
         "reps": 10,
         "rest": 30,
         "tempo": "3-0-3-0",
         "rpe": 3
        },
        "intermediate": {
         "sets": 4,
         "reps": 10,
         "rest": 30,
         "tempo": "3-0-3-0",
         "rpe": 3
        },
        "advanced": {
         "sets": 4,
         "reps": 10,
         "rest": 30,
         "tempo": "3-3-3-0",
         "rpe": 3
        }
       }
      }
     ]
    },
    {
     "id": "F3",
     "title": {
      "en": "Pair 3 · Hinge + Hips",
      "hi": "जोड़ी 3 · हिंज + हिप्स",
      "gu": "જોડી 3 · હિન્જ + હિપ્સ"
     },
     "minutes": 9,
     "steps": [
      {
       "exId": "romanian-deadlift",
       "role": "strength",
       "rx": {
        "beginner": {
         "sets": 3,
         "reps": 10,
         "rest": 45,
         "tempo": "3-0-1-0",
         "rpe": 6
        },
        "intermediate": {
         "sets": 4,
         "reps": 8,
         "rest": 45,
         "tempo": "3-1-1-0",
         "rpe": 7
        },
        "advanced": {
         "sets": 4,
         "reps": 6,
         "rest": 45,
         "tempo": "4-1-1-0",
         "rpe": 8
        }
       }
      },
      {
       "exId": "hip-90-90",
       "role": "rest",
       "rx": {
        "beginner": {
         "sets": 3,
         "reps": 6,
         "rest": 30,
         "tempo": "3-0-3-0",
         "rpe": 3
        },
        "intermediate": {
         "sets": 4,
         "reps": 8,
         "rest": 30,
         "tempo": "3-0-3-0",
         "rpe": 3
        },
        "advanced": {
         "sets": 4,
         "reps": 8,
         "rest": 30,
         "tempo": "3-0-3-0",
         "rpe": 3
        }
       }
      }
     ]
    },
    {
     "id": "F4",
     "title": {
      "en": "Pair 4 · Row + Thoracic spine",
      "hi": "जोड़ी 4 · रो + थोरेसिक रीढ़",
      "gu": "જોડી 4 · રો + થોરેસિક કરોડરજ્જુ"
     },
     "minutes": 9,
     "steps": [
      {
       "exId": "barbell-row",
       "role": "strength",
       "rx": {
        "beginner": {
         "sets": 3,
         "reps": 10,
         "rest": 45,
         "tempo": "2-0-1-0",
         "rpe": 6
        },
        "intermediate": {
         "sets": 4,
         "reps": 8,
         "rest": 45,
         "tempo": "2-0-1-1",
         "rpe": 7
        },
        "advanced": {
         "sets": 4,
         "reps": 8,
         "rest": 45,
         "tempo": "2-0-1-1",
         "rpe": 8
        }
       }
      },
      {
       "exId": "open-book",
       "role": "rest",
       "rx": {
        "beginner": {
         "sets": 3,
         "reps": 6,
         "rest": 30,
         "tempo": "3-0-3-0",
         "rpe": 3,
         "target": "6 / side"
        },
        "intermediate": {
         "sets": 4,
         "reps": 8,
         "rest": 30,
         "tempo": "3-2-3-0",
         "rpe": 3,
         "target": "8 / side"
        },
        "advanced": {
         "sets": 4,
         "reps": 8,
         "rest": 30,
         "tempo": "3-3-3-0",
         "rpe": 3,
         "target": "8 / side"
        }
       }
      }
     ]
    },
    {
     "id": "F5",
     "title": {
      "en": "Pair 5 · Press + Hang",
      "hi": "जोड़ी 5 · प्रेस + हैंग",
      "gu": "જોડી 5 · પ્રેસ + હેંગ"
     },
     "minutes": 9,
     "steps": [
      {
       "exId": "overhead-press",
       "role": "strength",
       "rx": {
        "beginner": {
         "sets": 3,
         "reps": 8,
         "rest": 45,
         "tempo": "3-0-1-0",
         "rpe": 6
        },
        "intermediate": {
         "sets": 3,
         "reps": 8,
         "rest": 45,
         "tempo": "3-0-1-0",
         "rpe": 7
        },
        "advanced": {
         "sets": 4,
         "reps": 6,
         "rest": 45,
         "tempo": "3-1-1-0",
         "rpe": 8
        }
       }
      },
      {
       "exId": "dead-hang",
       "role": "rest",
       "rx": {
        "beginner": {
         "sets": 3,
         "secs": 20,
         "rest": 30,
         "tempo": "hold",
         "rpe": 4
        },
        "intermediate": {
         "sets": 3,
         "secs": 35,
         "rest": 30,
         "tempo": "hold",
         "rpe": 4
        },
        "advanced": {
         "sets": 4,
         "secs": 45,
         "rest": 30,
         "tempo": "hold",
         "rpe": 5
        }
       }
      }
     ]
    },
    {
     "id": "F6",
     "title": {
      "en": "Finisher · Long holds",
      "hi": "फ़िनिशर · लंबे होल्ड",
      "gu": "ફિનિશર · લાંબા હોલ્ડ"
     },
     "minutes": 5,
     "steps": [
      {
       "exId": "couch-stretch",
       "role": "finisher",
       "rx": {
        "beginner": {
         "sets": 1,
         "secs": 30,
         "rest": 0,
         "tempo": "hold",
         "rpe": 3,
         "target": "30 s / side"
        },
        "intermediate": {
         "sets": 1,
         "secs": 45,
         "rest": 0,
         "tempo": "hold",
         "rpe": 3,
         "target": "45 s / side"
        },
        "advanced": {
         "sets": 1,
         "secs": 60,
         "rest": 0,
         "tempo": "hold",
         "rpe": 3,
         "target": "60 s / side"
        }
       }
      },
      {
       "exId": "front-split",
       "role": "finisher",
       "rx": {
        "beginner": {
         "sets": 1,
         "secs": 30,
         "rest": 0,
         "tempo": "hold",
         "rpe": 3,
         "target": "30 s / side"
        },
        "intermediate": {
         "sets": 1,
         "secs": 45,
         "rest": 0,
         "tempo": "hold",
         "rpe": 3,
         "target": "45 s / side"
        },
        "advanced": {
         "sets": 1,
         "secs": 60,
         "rest": 0,
         "tempo": "hold",
         "rpe": 3,
         "target": "60 s / side"
        }
       }
      }
     ]
    }
   ]
  },
  {
   "id": "aura-alphabet",
   "number": 5,
   "type": "spell-your-name",
   "accent": "#fb923c",
   "name": {
    "en": "Spell Your Name",
    "hi": "अपना नाम स्पेल करें",
    "gu": "તમારું નામ સ્પેલ કરો"
   },
   "aura": {
    "en": "D31 Aura Alphabet",
    "hi": "D31 ऑरा अल्फ़ाबेट",
    "gu": "D31 ઓરા આલ્ફાબેટ"
   },
   "tagline": {
    "en": "Your name becomes your workout.",
    "hi": "आपका नाम ही आपका वर्कआउट.",
    "gu": "તમારું નામ જ તમારું વર્કઆઉટ."
   },
   "summary": {
    "en": "Each letter of your name is one real D31 move, not filler cardio. Type any name and get your own set list. D-A-R-S-H-A-N becomes Deep Squat, Archer Pull-Up, Romanian Deadlift, Single-Leg RDL, Hollow Hold, Archer Pull-Up, Nordic Negative.",
    "hi": "आपके नाम का हर अक्षर एक असली D31 मूव है, फ़ालतू कार्डियो नहीं. कोई भी नाम लिखें और अपनी सेट लिस्ट पाएँ. D-A-R-S-H-A-N = डीप स्क्वाट, आर्चर पुल-अप, रोमानियन डेडलिफ्ट, सिंगल-लेग RDL, हॉलो होल्ड, आर्चर पुल-अप, नॉर्डिक नेगेटिव.",
    "gu": "તમારા નામનો દરેક અક્ષર એક અસલી D31 મૂવ છે, ફાલતુ કાર્ડિયો નહીં. કોઈ પણ નામ લખો અને તમારી સેટ લિસ્ટ મેળવો. D-A-R-S-H-A-N = ડીપ સ્ક્વોટ, આર્ચર પુલ-અપ, રોમાનિયન ડેડલિફ્ટ, સિંગલ-લેગ RDL, હૉલો હોલ્ડ, આર્ચર પુલ-અપ, નૉર્ડિક નેગેટિવ."
   },
   "durationMin": null,
   "rounds": 1,
   "equipment": [
    "barbell",
    "bar",
    "dumbbell",
    "kettlebell",
    "none"
   ],
   "rules": [
    {
     "en": "One set per letter, rest 20–30 s. Repeated letters repeat the move.",
     "hi": "हर अक्षर के लिए एक सेट, रेस्ट 20–30 सेकंड. अक्षर दोहराए तो मूव भी दोहराएँ.",
     "gu": "દરેક અક્ષર માટે એક સેટ, રેસ્ટ 20–30 સેકંડ. અક્ષર ફરે તો મૂવ પણ ફરે."
    },
    {
     "en": "Spaces, numbers and symbols are skipped. Use 3–12 letters for a good session.",
     "hi": "स्पेस, नंबर और सिंबल छोड़ दिए जाते हैं. अच्छे सेशन के लिए 3–12 अक्षर रखें.",
     "gu": "સ્પેસ, નંબર અને સિમ્બોલ છોડી દેવાય છે. સારા સેશન માટે 3–12 અક્ષર રાખો."
    },
    {
     "en": "Hard letters (M, F, P, N) scale down in Beginner — use the level variant shown.",
     "hi": "कठिन अक्षर (M, F, P, N) बिगिनर में आसान वेरिएंट पर होते हैं — दिखाया गया वेरिएंट लें.",
     "gu": "અઘરા અક્ષર (M, F, P, N) બિગિનરમાં સરળ વેરિએન્ટ પર હોય છે — દેખાડેલો વેરિએન્ટ લો."
    }
   ],
   "letters": [
    {
     "letter": "A",
     "exId": "archer-pull-up",
     "unit": {
      "en": "total, alternate sides",
      "hi": "कुल, बारी-बारी साइड",
      "gu": "કુલ, વારાફરતી સાઇડ"
     },
     "rx": {
      "beginner": {
       "sets": 1,
       "reps": 4,
       "rest": 30,
       "tempo": "2-0-2-0",
       "rpe": 6
      },
      "intermediate": {
       "sets": 1,
       "reps": 6,
       "rest": 25,
       "tempo": "3-0-1-0",
       "rpe": 7
      },
      "advanced": {
       "sets": 1,
       "reps": 8,
       "rest": 20,
       "tempo": "3-1-1-0",
       "rpe": 8
      }
     }
    },
    {
     "letter": "B",
     "exId": "bulgarian-split-squat",
     "unit": {
      "en": "per leg",
      "hi": "हर पैर",
      "gu": "દરેક પગ"
     },
     "rx": {
      "beginner": {
       "sets": 1,
       "reps": 6,
       "rest": 30,
       "tempo": "2-0-2-0",
       "rpe": 6
      },
      "intermediate": {
       "sets": 1,
       "reps": 8,
       "rest": 25,
       "tempo": "3-0-1-0",
       "rpe": 7
      },
      "advanced": {
       "sets": 1,
       "reps": 10,
       "rest": 20,
       "tempo": "3-1-1-0",
       "rpe": 8
      }
     }
    },
    {
     "letter": "C",
     "exId": "chest-to-wall-handstand",
     "unit": {
      "en": "seconds",
      "hi": "सेकंड",
      "gu": "સેકંડ"
     },
     "rx": {
      "beginner": {
       "sets": 1,
       "secs": 15,
       "rest": 30,
       "tempo": "hold",
       "rpe": 6
      },
      "intermediate": {
       "sets": 1,
       "secs": 30,
       "rest": 25,
       "tempo": "hold",
       "rpe": 7
      },
      "advanced": {
       "sets": 1,
       "secs": 45,
       "rest": 20,
       "tempo": "hold",
       "rpe": 8
      }
     }
    },
    {
     "letter": "D",
     "exId": "deep-squat-hold",
     "unit": {
      "en": "seconds",
      "hi": "सेकंड",
      "gu": "સેકંડ"
     },
     "rx": {
      "beginner": {
       "sets": 1,
       "secs": 30,
       "rest": 30,
       "tempo": "hold",
       "rpe": 6
      },
      "intermediate": {
       "sets": 1,
       "secs": 45,
       "rest": 25,
       "tempo": "hold",
       "rpe": 7
      },
      "advanced": {
       "sets": 1,
       "secs": 60,
       "rest": 20,
       "tempo": "hold",
       "rpe": 8
      }
     }
    },
    {
     "letter": "E",
     "exId": "explosive-push-up",
     "unit": {
      "en": "reps",
      "hi": "रेप",
      "gu": "રેપ"
     },
     "rx": {
      "beginner": {
       "sets": 1,
       "reps": 5,
       "rest": 30,
       "tempo": "2-0-2-0",
       "rpe": 6
      },
      "intermediate": {
       "sets": 1,
       "reps": 6,
       "rest": 25,
       "tempo": "3-0-1-0",
       "rpe": 7
      },
      "advanced": {
       "sets": 1,
       "reps": 8,
       "rest": 20,
       "tempo": "3-1-1-0",
       "rpe": 8
      }
     }
    },
    {
     "letter": "F",
     "exId": "tuck-front-lever",
     "unit": {
      "en": "seconds",
      "hi": "सेकंड",
      "gu": "સેકંડ"
     },
     "rx": {
      "beginner": {
       "sets": 1,
       "secs": 4,
       "rest": 30,
       "tempo": "hold",
       "rpe": 6
      },
      "intermediate": {
       "sets": 1,
       "secs": 6,
       "rest": 25,
       "tempo": "hold",
       "rpe": 7
      },
      "advanced": {
       "sets": 1,
       "secs": 8,
       "rest": 20,
       "tempo": "hold",
       "rpe": 8
      }
     }
    },
    {
     "letter": "G",
     "exId": "goblet-squat",
     "unit": {
      "en": "reps",
      "hi": "रेप",
      "gu": "રેપ"
     },
     "rx": {
      "beginner": {
       "sets": 1,
       "reps": 8,
       "rest": 30,
       "tempo": "2-0-2-0",
       "rpe": 6
      },
      "intermediate": {
       "sets": 1,
       "reps": 10,
       "rest": 25,
       "tempo": "3-0-1-0",
       "rpe": 7
      },
      "advanced": {
       "sets": 1,
       "reps": 12,
       "rest": 20,
       "tempo": "3-1-1-0",
       "rpe": 8
      }
     }
    },
    {
     "letter": "H",
     "exId": "hollow-hold",
     "unit": {
      "en": "seconds",
      "hi": "सेकंड",
      "gu": "સેકંડ"
     },
     "rx": {
      "beginner": {
       "sets": 1,
       "secs": 20,
       "rest": 30,
       "tempo": "hold",
       "rpe": 6
      },
      "intermediate": {
       "sets": 1,
       "secs": 35,
       "rest": 25,
       "tempo": "hold",
       "rpe": 7
      },
      "advanced": {
       "sets": 1,
       "secs": 50,
       "rest": 20,
       "tempo": "hold",
       "rpe": 8
      }
     }
    },
    {
     "letter": "I",
     "exId": "inverted-row",
     "unit": {
      "en": "reps",
      "hi": "रेप",
      "gu": "રેપ"
     },
     "rx": {
      "beginner": {
       "sets": 1,
       "reps": 8,
       "rest": 30,
       "tempo": "2-0-2-0",
       "rpe": 6
      },
      "intermediate": {
       "sets": 1,
       "reps": 10,
       "rest": 25,
       "tempo": "3-0-1-0",
       "rpe": 7
      },
      "advanced": {
       "sets": 1,
       "reps": 12,
       "rest": 20,
       "tempo": "3-1-1-0",
       "rpe": 8
      }
     }
    },
    {
     "letter": "J",
     "exId": "jefferson-curl",
     "unit": {
      "en": "reps",
      "hi": "रेप",
      "gu": "રેપ"
     },
     "rx": {
      "beginner": {
       "sets": 1,
       "reps": 5,
       "rest": 30,
       "tempo": "2-0-2-0",
       "rpe": 6
      },
      "intermediate": {
       "sets": 1,
       "reps": 6,
       "rest": 25,
       "tempo": "3-0-1-0",
       "rpe": 7
      },
      "advanced": {
       "sets": 1,
       "reps": 8,
       "rest": 20,
       "tempo": "3-1-1-0",
       "rpe": 8
      }
     }
    },
    {
     "letter": "K",
     "exId": "kettlebell-swing",
     "unit": {
      "en": "reps",
      "hi": "रेप",
      "gu": "રેપ"
     },
     "rx": {
      "beginner": {
       "sets": 1,
       "reps": 10,
       "rest": 30,
       "tempo": "2-0-2-0",
       "rpe": 6
      },
      "intermediate": {
       "sets": 1,
       "reps": 15,
       "rest": 25,
       "tempo": "3-0-1-0",
       "rpe": 7
      },
      "advanced": {
       "sets": 1,
       "reps": 20,
       "rest": 20,
       "tempo": "3-1-1-0",
       "rpe": 8
      }
     }
    },
    {
     "letter": "L",
     "exId": "l-sit",
     "unit": {
      "en": "seconds",
      "hi": "सेकंड",
      "gu": "સેકંડ"
     },
     "rx": {
      "beginner": {
       "sets": 1,
       "secs": 10,
       "rest": 30,
       "tempo": "hold",
       "rpe": 6
      },
      "intermediate": {
       "sets": 1,
       "secs": 18,
       "rest": 25,
       "tempo": "hold",
       "rpe": 7
      },
      "advanced": {
       "sets": 1,
       "secs": 25,
       "rest": 20,
       "tempo": "hold",
       "rpe": 8
      }
     }
    },
    {
     "letter": "M",
     "exId": "muscle-up",
     "unit": {
      "en": "reps",
      "hi": "रेप",
      "gu": "રેપ"
     },
     "rx": {
      "beginner": {
       "sets": 1,
       "reps": 3,
       "rest": 30,
       "tempo": "2-0-2-0",
       "rpe": 6
      },
      "intermediate": {
       "sets": 1,
       "reps": 3,
       "rest": 25,
       "tempo": "3-0-1-0",
       "rpe": 7
      },
      "advanced": {
       "sets": 1,
       "reps": 3,
       "rest": 20,
       "tempo": "3-1-1-0",
       "rpe": 8
      }
     }
    },
    {
     "letter": "N",
     "exId": "nordic-negative",
     "unit": {
      "en": "reps",
      "hi": "रेप",
      "gu": "રેપ"
     },
     "rx": {
      "beginner": {
       "sets": 1,
       "reps": 3,
       "rest": 30,
       "tempo": "2-0-2-0",
       "rpe": 6
      },
      "intermediate": {
       "sets": 1,
       "reps": 4,
       "rest": 25,
       "tempo": "3-0-1-0",
       "rpe": 7
      },
      "advanced": {
       "sets": 1,
       "reps": 5,
       "rest": 20,
       "tempo": "3-1-1-0",
       "rpe": 8
      }
     }
    },
    {
     "letter": "O",
     "exId": "overhead-press",
     "unit": {
      "en": "reps",
      "hi": "रेप",
      "gu": "રેપ"
     },
     "rx": {
      "beginner": {
       "sets": 1,
       "reps": 8,
       "rest": 30,
       "tempo": "2-0-2-0",
       "rpe": 6
      },
      "intermediate": {
       "sets": 1,
       "reps": 6,
       "rest": 25,
       "tempo": "3-0-1-0",
       "rpe": 7
      },
      "advanced": {
       "sets": 1,
       "reps": 5,
       "rest": 20,
       "tempo": "3-1-1-0",
       "rpe": 8
      }
     }
    },
    {
     "letter": "P",
     "exId": "pistol-squat",
     "unit": {
      "en": "per leg",
      "hi": "हर पैर",
      "gu": "દરેક પગ"
     },
     "rx": {
      "beginner": {
       "sets": 1,
       "reps": 3,
       "rest": 30,
       "tempo": "2-0-2-0",
       "rpe": 6
      },
      "intermediate": {
       "sets": 1,
       "reps": 4,
       "rest": 25,
       "tempo": "3-0-1-0",
       "rpe": 7
      },
      "advanced": {
       "sets": 1,
       "reps": 5,
       "rest": 20,
       "tempo": "3-1-1-0",
       "rpe": 8
      }
     }
    },
    {
     "letter": "Q",
     "exId": "couch-stretch",
     "unit": {
      "en": "seconds per side",
      "hi": "सेकंड हर साइड",
      "gu": "સેકંડ દરેક બાજુ"
     },
     "rx": {
      "beginner": {
       "sets": 1,
       "secs": 30,
       "rest": 30,
       "tempo": "hold",
       "rpe": 6
      },
      "intermediate": {
       "sets": 1,
       "secs": 45,
       "rest": 25,
       "tempo": "hold",
       "rpe": 7
      },
      "advanced": {
       "sets": 1,
       "secs": 60,
       "rest": 20,
       "tempo": "hold",
       "rpe": 8
      }
     }
    },
    {
     "letter": "R",
     "exId": "romanian-deadlift",
     "unit": {
      "en": "reps",
      "hi": "रेप",
      "gu": "રેપ"
     },
     "rx": {
      "beginner": {
       "sets": 1,
       "reps": 10,
       "rest": 30,
       "tempo": "2-0-2-0",
       "rpe": 6
      },
      "intermediate": {
       "sets": 1,
       "reps": 8,
       "rest": 25,
       "tempo": "3-0-1-0",
       "rpe": 7
      },
      "advanced": {
       "sets": 1,
       "reps": 6,
       "rest": 20,
       "tempo": "3-1-1-0",
       "rpe": 8
      }
     }
    },
    {
     "letter": "S",
     "exId": "single-leg-rdl",
     "unit": {
      "en": "per leg",
      "hi": "हर पैर",
      "gu": "દરેક પગ"
     },
     "rx": {
      "beginner": {
       "sets": 1,
       "reps": 6,
       "rest": 30,
       "tempo": "2-0-2-0",
       "rpe": 6
      },
      "intermediate": {
       "sets": 1,
       "reps": 8,
       "rest": 25,
       "tempo": "3-0-1-0",
       "rpe": 7
      },
      "advanced": {
       "sets": 1,
       "reps": 8,
       "rest": 20,
       "tempo": "3-1-1-0",
       "rpe": 8
      }
     }
    },
    {
     "letter": "T",
     "exId": "toes-to-bar",
     "unit": {
      "en": "reps",
      "hi": "रेप",
      "gu": "રેપ"
     },
     "rx": {
      "beginner": {
       "sets": 1,
       "reps": 5,
       "rest": 30,
       "tempo": "2-0-2-0",
       "rpe": 6
      },
      "intermediate": {
       "sets": 1,
       "reps": 6,
       "rest": 25,
       "tempo": "3-0-1-0",
       "rpe": 7
      },
      "advanced": {
       "sets": 1,
       "reps": 8,
       "rest": 20,
       "tempo": "3-1-1-0",
       "rpe": 8
      }
     }
    },
    {
     "letter": "U",
     "exId": "chin-up",
     "unit": {
      "en": "reps",
      "hi": "रेप",
      "gu": "રેપ"
     },
     "rx": {
      "beginner": {
       "sets": 1,
       "reps": 3,
       "rest": 30,
       "tempo": "2-0-2-0",
       "rpe": 6
      },
      "intermediate": {
       "sets": 1,
       "reps": 5,
       "rest": 25,
       "tempo": "3-0-1-0",
       "rpe": 7
      },
      "advanced": {
       "sets": 1,
       "reps": 6,
       "rest": 20,
       "tempo": "3-1-1-0",
       "rpe": 8
      }
     }
    },
    {
     "letter": "V",
     "exId": "v-up",
     "unit": {
      "en": "reps",
      "hi": "रेप",
      "gu": "રેપ"
     },
     "rx": {
      "beginner": {
       "sets": 1,
       "reps": 8,
       "rest": 30,
       "tempo": "2-0-2-0",
       "rpe": 6
      },
      "intermediate": {
       "sets": 1,
       "reps": 10,
       "rest": 25,
       "tempo": "3-0-1-0",
       "rpe": 7
      },
      "advanced": {
       "sets": 1,
       "reps": 12,
       "rest": 20,
       "tempo": "3-1-1-0",
       "rpe": 8
      }
     }
    },
    {
     "letter": "W",
     "exId": "worlds-greatest-stretch",
     "unit": {
      "en": "per side",
      "hi": "हर साइड",
      "gu": "દરેક બાજુ"
     },
     "rx": {
      "beginner": {
       "sets": 1,
       "reps": 3,
       "rest": 30,
       "tempo": "2-0-2-0",
       "rpe": 6
      },
      "intermediate": {
       "sets": 1,
       "reps": 5,
       "rest": 25,
       "tempo": "3-0-1-0",
       "rpe": 7
      },
      "advanced": {
       "sets": 1,
       "reps": 6,
       "rest": 20,
       "tempo": "3-1-1-0",
       "rpe": 8
      }
     }
    },
    {
     "letter": "X",
     "exId": "x-band-pull-apart",
     "unit": {
      "en": "reps",
      "hi": "रेप",
      "gu": "રેપ"
     },
     "rx": {
      "beginner": {
       "sets": 1,
       "reps": 15,
       "rest": 30,
       "tempo": "2-0-2-0",
       "rpe": 6
      },
      "intermediate": {
       "sets": 1,
       "reps": 15,
       "rest": 25,
       "tempo": "3-0-1-0",
       "rpe": 7
      },
      "advanced": {
       "sets": 1,
       "reps": 20,
       "rest": 20,
       "tempo": "3-1-1-0",
       "rpe": 8
      }
     }
    },
    {
     "letter": "Y",
     "exId": "y-raise",
     "unit": {
      "en": "reps",
      "hi": "रेप",
      "gu": "રેપ"
     },
     "rx": {
      "beginner": {
       "sets": 1,
       "reps": 10,
       "rest": 30,
       "tempo": "2-0-2-0",
       "rpe": 6
      },
      "intermediate": {
       "sets": 1,
       "reps": 12,
       "rest": 25,
       "tempo": "3-0-1-0",
       "rpe": 7
      },
      "advanced": {
       "sets": 1,
       "reps": 12,
       "rest": 20,
       "tempo": "3-1-1-0",
       "rpe": 8
      }
     }
    },
    {
     "letter": "Z",
     "exId": "zercher-squat",
     "unit": {
      "en": "reps",
      "hi": "रेप",
      "gu": "રેપ"
     },
     "rx": {
      "beginner": {
       "sets": 1,
       "reps": 5,
       "rest": 30,
       "tempo": "2-0-2-0",
       "rpe": 6
      },
      "intermediate": {
       "sets": 1,
       "reps": 5,
       "rest": 25,
       "tempo": "3-0-1-0",
       "rpe": 7
      },
      "advanced": {
       "sets": 1,
       "reps": 5,
       "rest": 20,
       "tempo": "3-1-1-0",
       "rpe": 8
      }
     }
    }
   ]
  },
  {
   "id": "ascension-tiers",
   "number": 6,
   "type": "mastery-ladder",
   "accent": "#7c3aed",
   "name": {
    "en": "D31 Mastery Ladder",
    "hi": "D31 मास्टरी लैडर",
    "gu": "D31 માસ્ટરી લૅડર"
   },
   "aura": {
    "en": "Ascension Tiers",
    "hi": "असेंशन टियर्स",
    "gu": "અસેન્શન ટિયર્સ"
   },
   "tagline": {
    "en": "Five colours. Six pillars. Earn every step.",
    "hi": "पाँच रंग. छह पिलर. हर क़दम कमाओ.",
    "gu": "પાંચ રંગ. છ પિલર. દરેક પગલું કમાઓ."
   },
   "summary": {
    "en": "Five colour-coded tiers from Green to Ultra. Every tier is a 6-station session (one move per pillar: Muscles, Powerlifting, Calisthenics + Balance, Mobility, Conditioning, Personality). You move up only by clearing the tier gate — never by calendar.",
    "hi": "हरे से अल्ट्रा तक पाँच रंग वाले टियर. हर टियर 6 स्टेशन का सेशन है (हर पिलर का एक मूव: मसल्स, पावरलिफ्टिंग, कैलिस्थेनिक्स + बैलेंस, मोबिलिटी, कंडीशनिंग, पर्सनैलिटी). ऊपर वही जाता है जो टियर का गेट पार करे — तारीख़ से नहीं.",
    "gu": "લીલાથી અલ્ટ્રા સુધી પાંચ રંગના ટિયર. દરેક ટિયર 6 સ્ટેશનનું સેશન છે (દરેક પિલરનો એક મૂવ: મસલ્સ, પાવરલિફ્ટિંગ, કેલિસ્થેનિક્સ + બેલેન્સ, મોબિલિટી, કન્ડિશનિંગ, પર્સનાલિટી). ઉપર એ જ જાય જે ટિયરનો ગેટ પાર કરે — તારીખથી નહીં."
   },
   "durationMin": 35,
   "rounds": 1,
   "equipment": [
    "barbell",
    "bar",
    "bench",
    "dumbbell",
    "kettlebell",
    "band"
   ],
   "rules": [
    {
     "en": "Start where your level suggests: Beginner → Tier 1–2, Intermediate → Tier 2–4, Advanced → Tier 3–5. Never skip a gate you have not cleared.",
     "hi": "अपने लेवल के हिसाब से शुरू करें: बिगिनर → टियर 1–2, इंटरमीडिएट → टियर 2–4, एडवांस्ड → टियर 3–5. जो गेट पार नहीं किया उसे न छोड़ें.",
     "gu": "તમારા લેવલ પ્રમાણે શરૂ કરો: બિગિનર → ટિયર 1–2, ઇન્ટરમીડિયેટ → ટિયર 2–4, એડવાન્સ્ડ → ટિયર 3–5. જે ગેટ પાર નથી કર્યો તે ન છોડો."
    },
    {
     "en": "Run a tier 2–3 times a week until its gate is cleared, then move up.",
     "hi": "गेट पार होने तक टियर हफ़्ते में 2–3 बार चलाएँ, फिर ऊपर जाएँ.",
     "gu": "ગેટ પાર થાય ત્યાં સુધી ટિયર અઠવાડિયામાં 2–3 વાર ચલાવો, પછી ઉપર જાઓ."
    },
    {
     "en": "Gate numbers match the D31 L1–L6 levels in the app and are coaching standards, not guarantees.",
     "hi": "गेट के नंबर ऐप के D31 L1–L6 लेवल से मेल खाते हैं और ये कोचिंग स्टैंडर्ड हैं, गारंटी नहीं.",
     "gu": "ગેટના નંબર એપના D31 L1–L6 લેવલ સાથે મેળ ખાય છે અને આ કોચિંગ સ્ટાન્ડર્ડ છે, ગૅરંટી નહીં."
    }
   ],
   "tiers": [
    {
     "id": "t1",
     "tier": 1,
     "accent": "#22c55e",
     "colorName": {
      "en": "Green",
      "hi": "हरा",
      "gu": "લીલો"
     },
     "name": {
      "en": "Awakening",
      "hi": "अवेकनिंग",
      "gu": "અવેકનિંગ"
     },
     "appLevels": "L1",
     "suggestedLevel": "beginner",
     "gate": {
      "en": "Unlock Tier 2: finish all 6 stations on two separate days within 10 days at RPE ≤ 7, with clean form and zero pain.",
      "hi": "टियर 2 अनलॉक: 10 दिन में दो अलग दिन सभी 6 स्टेशन RPE ≤ 7 पर, साफ़ फ़ॉर्म और बिना दर्द के पूरे करें.",
      "gu": "ટિયર 2 અનલૉક: 10 દિવસમાં બે અલગ દિવસે બધા 6 સ્ટેશન RPE ≤ 7 પર, ચોખ્ખા ફૉર્મ અને દુખાવા વગર પૂરા કરો."
     },
     "stations": [
      {
       "pillar": "muscles",
       "exId": "goblet-squat",
       "rx": {
        "beginner": {
         "sets": 3,
         "reps": 8,
         "rest": 60,
         "tempo": "2-0-2-0",
         "rpe": 6
        },
        "intermediate": {
         "sets": 3,
         "reps": 10,
         "rest": 60,
         "tempo": "3-0-1-0",
         "rpe": 6
        },
        "advanced": {
         "sets": 3,
         "reps": 12,
         "rest": 45,
         "tempo": "3-1-1-0",
         "rpe": 7
        }
       }
      },
      {
       "pillar": "powerlifting",
       "exId": "romanian-deadlift",
       "rx": {
        "beginner": {
         "sets": 3,
         "reps": 8,
         "rest": 75,
         "tempo": "2-0-2-0",
         "rpe": 6
        },
        "intermediate": {
         "sets": 3,
         "reps": 10,
         "rest": 75,
         "tempo": "3-0-1-0",
         "rpe": 6
        },
        "advanced": {
         "sets": 3,
         "reps": 10,
         "rest": 60,
         "tempo": "3-1-1-0",
         "rpe": 7
        }
       }
      },
      {
       "pillar": "calisthenics",
       "exId": "inverted-row",
       "rx": {
        "beginner": {
         "sets": 3,
         "reps": 8,
         "rest": 60,
         "tempo": "2-0-2-0",
         "rpe": 6
        },
        "intermediate": {
         "sets": 3,
         "reps": 10,
         "rest": 60,
         "tempo": "3-0-1-0",
         "rpe": 6
        },
        "advanced": {
         "sets": 3,
         "reps": 12,
         "rest": 45,
         "tempo": "3-1-1-0",
         "rpe": 7
        }
       }
      },
      {
       "pillar": "mobility",
       "exId": "deep-squat-hold",
       "rx": {
        "beginner": {
         "sets": 2,
         "secs": 20,
         "rest": 30,
         "tempo": "hold",
         "rpe": 4
        },
        "intermediate": {
         "sets": 2,
         "secs": 30,
         "rest": 30,
         "tempo": "hold",
         "rpe": 4
        },
        "advanced": {
         "sets": 2,
         "secs": 45,
         "rest": 30,
         "tempo": "hold",
         "rpe": 5
        }
       }
      },
      {
       "pillar": "conditioning",
       "exId": "jump-rope",
       "rx": {
        "beginner": {
         "sets": 4,
         "secs": 20,
         "rest": 30,
         "tempo": "hold",
         "rpe": 6
        },
        "intermediate": {
         "sets": 4,
         "secs": 30,
         "rest": 30,
         "tempo": "hold",
         "rpe": 6
        },
        "advanced": {
         "sets": 4,
         "secs": 45,
         "rest": 30,
         "tempo": "hold",
         "rpe": 7
        }
       }
      },
      {
       "pillar": "personality",
       "exId": "box-breath-reset",
       "rx": {
        "beginner": {
         "sets": 2,
         "secs": 40,
         "rest": 0,
         "tempo": "hold",
         "rpe": 2
        },
        "intermediate": {
         "sets": 2,
         "secs": 50,
         "rest": 0,
         "tempo": "hold",
         "rpe": 2
        },
        "advanced": {
         "sets": 2,
         "secs": 60,
         "rest": 0,
         "tempo": "hold",
         "rpe": 2
        }
       }
      }
     ]
    },
    {
     "id": "t2",
     "tier": 2,
     "accent": "#eab308",
     "colorName": {
      "en": "Yellow",
      "hi": "पीला",
      "gu": "પીળો"
     },
     "name": {
      "en": "Forging",
      "hi": "फ़ोर्जिंग",
      "gu": "ફોર્જિંગ"
     },
     "appLevels": "L2",
     "suggestedLevel": "beginner",
     "gate": {
      "en": "Unlock Tier 3: 3 strict pull-ups, 60 s deep squat hold, bench press 0.6× bodyweight for 5, deadlift 1.0× bodyweight for 5 (D31 L2 gates).",
      "hi": "टियर 3 अनलॉक: 3 स्ट्रिक्ट पुल-अप, 60 सेकंड डीप स्क्वाट होल्ड, बेंच प्रेस 0.6× शरीर का वज़न 5 रेप, डेडलिफ्ट 1.0× शरीर का वज़न 5 रेप (D31 L2 गेट).",
      "gu": "ટિયર 3 અનલૉક: 3 સ્ટ્રિક્ટ પુલ-અપ, 60 સેકંડ ડીપ સ્ક્વોટ હોલ્ડ, બેન્ચ પ્રેસ 0.6× શરીરનું વજન 5 રેપ, ડેડલિફ્ટ 1.0× શરીરનું વજન 5 રેપ (D31 L2 ગેટ)."
     },
     "stations": [
      {
       "pillar": "muscles",
       "exId": "bulgarian-split-squat",
       "rx": {
        "beginner": {
         "sets": 3,
         "reps": 6,
         "rest": 75,
         "tempo": "2-0-2-0",
         "rpe": 6
        },
        "intermediate": {
         "sets": 3,
         "reps": 8,
         "rest": 75,
         "tempo": "3-0-1-0",
         "rpe": 7
        },
        "advanced": {
         "sets": 3,
         "reps": 10,
         "rest": 60,
         "tempo": "3-1-1-0",
         "rpe": 8
        }
       }
      },
      {
       "pillar": "powerlifting",
       "exId": "bench-press",
       "rx": {
        "beginner": {
         "sets": 3,
         "reps": 5,
         "rest": 120,
         "tempo": "2-0-2-0",
         "rpe": 6
        },
        "intermediate": {
         "sets": 4,
         "reps": 5,
         "rest": 120,
         "tempo": "3-0-1-0",
         "rpe": 7
        },
        "advanced": {
         "sets": 4,
         "reps": 5,
         "rest": 120,
         "tempo": "3-1-1-0",
         "rpe": 8
        }
       }
      },
      {
       "pillar": "calisthenics",
       "exId": "pull-up",
       "rx": {
        "beginner": {
         "sets": 3,
         "reps": 3,
         "rest": 90,
         "tempo": "2-0-2-0",
         "rpe": 6
        },
        "intermediate": {
         "sets": 3,
         "reps": 5,
         "rest": 90,
         "tempo": "3-0-1-0",
         "rpe": 7
        },
        "advanced": {
         "sets": 4,
         "reps": 6,
         "rest": 75,
         "tempo": "3-1-1-0",
         "rpe": 8
        }
       }
      },
      {
       "pillar": "mobility",
       "exId": "couch-stretch",
       "rx": {
        "beginner": {
         "sets": 2,
         "secs": 30,
         "rest": 0,
         "tempo": "hold",
         "rpe": 3
        },
        "intermediate": {
         "sets": 2,
         "secs": 45,
         "rest": 0,
         "tempo": "hold",
         "rpe": 3
        },
        "advanced": {
         "sets": 2,
         "secs": 60,
         "rest": 0,
         "tempo": "hold",
         "rpe": 4
        }
       }
      },
      {
       "pillar": "conditioning",
       "exId": "burpee",
       "rx": {
        "beginner": {
         "sets": 3,
         "reps": 6,
         "rest": 60,
         "tempo": "2-0-2-0",
         "rpe": 6
        },
        "intermediate": {
         "sets": 3,
         "reps": 10,
         "rest": 60,
         "tempo": "3-0-1-0",
         "rpe": 7
        },
        "advanced": {
         "sets": 4,
         "reps": 12,
         "rest": 45,
         "tempo": "3-1-1-0",
         "rpe": 8
        }
       }
      },
      {
       "pillar": "personality",
       "exId": "x-band-pull-apart",
       "rx": {
        "beginner": {
         "sets": 3,
         "reps": 12,
         "rest": 45,
         "tempo": "2-0-2-0",
         "rpe": 4
        },
        "intermediate": {
         "sets": 3,
         "reps": 15,
         "rest": 45,
         "tempo": "3-0-1-0",
         "rpe": 5
        },
        "advanced": {
         "sets": 3,
         "reps": 20,
         "rest": 30,
         "tempo": "3-1-1-0",
         "rpe": 6
        }
       }
      }
     ]
    },
    {
     "id": "t3",
     "tier": 3,
     "accent": "#f97316",
     "colorName": {
      "en": "Orange",
      "hi": "नारंगी",
      "gu": "નારંગી"
     },
     "name": {
      "en": "Steel",
      "hi": "स्टील",
      "gu": "સ્ટીલ"
     },
     "appLevels": "L3",
     "suggestedLevel": "intermediate",
     "gate": {
      "en": "Unlock Tier 4: back squat 1.25× and deadlift 1.5× bodyweight, 8 strict pull-ups, 10 dips, 120 s deep squat hold (D31 L3 gates).",
      "hi": "टियर 4 अनलॉक: बैक स्क्वाट 1.25× और डेडलिफ्ट 1.5× शरीर का वज़न, 8 स्ट्रिक्ट पुल-अप, 10 डिप्स, 120 सेकंड डीप स्क्वाट होल्ड (D31 L3 गेट).",
      "gu": "ટિયર 4 અનલૉક: બેક સ્ક્વોટ 1.25× અને ડેડલિફ્ટ 1.5× શરીરનું વજન, 8 સ્ટ્રિક્ટ પુલ-અપ, 10 ડિપ્સ, 120 સેકંડ ડીપ સ્ક્વોટ હોલ્ડ (D31 L3 ગેટ)."
     },
     "stations": [
      {
       "pillar": "muscles",
       "exId": "overhead-press",
       "rx": {
        "beginner": {
         "sets": 3,
         "reps": 6,
         "rest": 90,
         "tempo": "2-0-2-0",
         "rpe": 6
        },
        "intermediate": {
         "sets": 4,
         "reps": 6,
         "rest": 90,
         "tempo": "3-0-1-0",
         "rpe": 7
        },
        "advanced": {
         "sets": 4,
         "reps": 5,
         "rest": 90,
         "tempo": "3-1-1-0",
         "rpe": 8
        }
       }
      },
      {
       "pillar": "powerlifting",
       "exId": "back-squat",
       "rx": {
        "beginner": {
         "sets": 4,
         "reps": 5,
         "rest": 150,
         "tempo": "2-0-2-0",
         "rpe": 6
        },
        "intermediate": {
         "sets": 4,
         "reps": 5,
         "rest": 150,
         "tempo": "3-0-1-0",
         "rpe": 7
        },
        "advanced": {
         "sets": 5,
         "reps": 3,
         "rest": 180,
         "tempo": "3-1-1-0",
         "rpe": 8
        }
       }
      },
      {
       "pillar": "calisthenics",
       "exId": "l-sit",
       "rx": {
        "beginner": {
         "sets": 4,
         "secs": 8,
         "rest": 60,
         "tempo": "hold",
         "rpe": 6
        },
        "intermediate": {
         "sets": 4,
         "secs": 12,
         "rest": 60,
         "tempo": "hold",
         "rpe": 7
        },
        "advanced": {
         "sets": 4,
         "secs": 18,
         "rest": 60,
         "tempo": "hold",
         "rpe": 8
        }
       }
      },
      {
       "pillar": "mobility",
       "exId": "jefferson-curl",
       "rx": {
        "beginner": {
         "sets": 2,
         "reps": 5,
         "rest": 60,
         "tempo": "2-0-2-0",
         "rpe": 4
        },
        "intermediate": {
         "sets": 3,
         "reps": 6,
         "rest": 60,
         "tempo": "3-0-1-0",
         "rpe": 5
        },
        "advanced": {
         "sets": 3,
         "reps": 8,
         "rest": 60,
         "tempo": "3-1-1-0",
         "rpe": 6
        }
       }
      },
      {
       "pillar": "conditioning",
       "exId": "jump-squat",
       "rx": {
        "beginner": {
         "sets": 3,
         "reps": 5,
         "rest": 60,
         "tempo": "2-0-2-0",
         "rpe": 6
        },
        "intermediate": {
         "sets": 4,
         "reps": 6,
         "rest": 60,
         "tempo": "3-0-1-0",
         "rpe": 7
        },
        "advanced": {
         "sets": 4,
         "reps": 8,
         "rest": 60,
         "tempo": "3-1-1-0",
         "rpe": 8
        }
       }
      },
      {
       "pillar": "personality",
       "exId": "y-raise",
       "rx": {
        "beginner": {
         "sets": 3,
         "reps": 10,
         "rest": 45,
         "tempo": "2-0-2-0",
         "rpe": 4
        },
        "intermediate": {
         "sets": 3,
         "reps": 12,
         "rest": 45,
         "tempo": "3-0-1-0",
         "rpe": 5
        },
        "advanced": {
         "sets": 3,
         "reps": 12,
         "rest": 45,
         "tempo": "3-1-1-0",
         "rpe": 6
        }
       }
      }
     ]
    },
    {
     "id": "t4",
     "tier": 4,
     "accent": "#ef4444",
     "colorName": {
      "en": "Red",
      "hi": "लाल",
      "gu": "લાલ"
     },
     "name": {
      "en": "Sovereign",
      "hi": "सॉवरेन",
      "gu": "સૉવરિન"
     },
     "appLevels": "L4",
     "suggestedLevel": "advanced",
     "gate": {
      "en": "Unlock Ultra: back squat 1.75× and deadlift 2.0× bodyweight, 12 pull-ups, 15 s L-sit, 10 s freestanding handstand, 60 s front split (D31 L4 gates).",
      "hi": "अल्ट्रा अनलॉक: बैक स्क्वाट 1.75× और डेडलिफ्ट 2.0× शरीर का वज़न, 12 पुल-अप, 15 सेकंड एल-सिट, 10 सेकंड फ़्रीस्टैंडिंग हैंडस्टैंड, 60 सेकंड फ्रंट स्प्लिट (D31 L4 गेट).",
      "gu": "અલ્ટ્રા અનલૉક: બેક સ્ક્વોટ 1.75× અને ડેડલિફ્ટ 2.0× શરીરનું વજન, 12 પુલ-અપ, 15 સેકંડ એલ-સિટ, 10 સેકંડ ફ્રીસ્ટેન્ડિંગ હેન્ડસ્ટેન્ડ, 60 સેકંડ ફ્રન્ટ સ્પ્લિટ (D31 L4 ગેટ)."
     },
     "stations": [
      {
       "pillar": "muscles",
       "exId": "barbell-row",
       "rx": {
        "beginner": {
         "sets": 4,
         "reps": 8,
         "rest": 90,
         "tempo": "2-0-2-0",
         "rpe": 6
        },
        "intermediate": {
         "sets": 4,
         "reps": 8,
         "rest": 90,
         "tempo": "3-0-1-0",
         "rpe": 7
        },
        "advanced": {
         "sets": 5,
         "reps": 6,
         "rest": 90,
         "tempo": "3-1-1-0",
         "rpe": 8
        }
       }
      },
      {
       "pillar": "powerlifting",
       "exId": "deadlift",
       "rx": {
        "beginner": {
         "sets": 4,
         "reps": 3,
         "rest": 180,
         "tempo": "2-0-2-0",
         "rpe": 6
        },
        "intermediate": {
         "sets": 4,
         "reps": 3,
         "rest": 180,
         "tempo": "3-0-1-0",
         "rpe": 7
        },
        "advanced": {
         "sets": 5,
         "reps": 2,
         "rest": 210,
         "tempo": "3-1-1-0",
         "rpe": 8
        }
       }
      },
      {
       "pillar": "calisthenics",
       "exId": "chest-to-wall-handstand",
       "rx": {
        "beginner": {
         "sets": 4,
         "secs": 15,
         "rest": 60,
         "tempo": "hold",
         "rpe": 6
        },
        "intermediate": {
         "sets": 4,
         "secs": 30,
         "rest": 60,
         "tempo": "hold",
         "rpe": 7
        },
        "advanced": {
         "sets": 4,
         "secs": 40,
         "rest": 60,
         "tempo": "hold",
         "rpe": 8
        }
       }
      },
      {
       "pillar": "mobility",
       "exId": "front-split",
       "rx": {
        "beginner": {
         "sets": 2,
         "secs": 30,
         "rest": 0,
         "tempo": "hold",
         "rpe": 4
        },
        "intermediate": {
         "sets": 2,
         "secs": 45,
         "rest": 0,
         "tempo": "hold",
         "rpe": 4
        },
        "advanced": {
         "sets": 2,
         "secs": 60,
         "rest": 0,
         "tempo": "hold",
         "rpe": 5
        }
       }
      },
      {
       "pillar": "conditioning",
       "exId": "kettlebell-swing",
       "rx": {
        "beginner": {
         "sets": 4,
         "reps": 10,
         "rest": 45,
         "tempo": "2-0-2-0",
         "rpe": 6
        },
        "intermediate": {
         "sets": 5,
         "reps": 12,
         "rest": 45,
         "tempo": "3-0-1-0",
         "rpe": 7
        },
        "advanced": {
         "sets": 5,
         "reps": 15,
         "rest": 45,
         "tempo": "3-1-1-0",
         "rpe": 8
        }
       }
      },
      {
       "pillar": "personality",
       "exId": "face-pull",
       "rx": {
        "beginner": {
         "sets": 3,
         "reps": 15,
         "rest": 45,
         "tempo": "2-0-2-0",
         "rpe": 5
        },
        "intermediate": {
         "sets": 4,
         "reps": 15,
         "rest": 45,
         "tempo": "3-0-1-0",
         "rpe": 6
        },
        "advanced": {
         "sets": 4,
         "reps": 15,
         "rest": 45,
         "tempo": "3-1-1-0",
         "rpe": 7
        }
       }
      }
     ]
    },
    {
     "id": "t5",
     "tier": 5,
     "accent": "#7c3aed",
     "colorName": {
      "en": "Ultra (violet)",
      "hi": "अल्ट्रा (बैंगनी)",
      "gu": "અલ્ટ્રા (જાંબલી)"
     },
     "name": {
      "en": "Ultra · Darshan Level",
      "hi": "अल्ट्रा · दर्शन लेवल",
      "gu": "અલ્ટ્રા · દર્શન લેવલ"
     },
     "appLevels": "L5–L6",
     "suggestedLevel": "advanced",
     "gate": {
      "en": "No gate — this is the summit. Benchmarks to chase (D31 L5): squat 2.0× and deadlift 2.5× bodyweight, a bar muscle-up, 12 s advanced tuck front lever, 5 pistols per leg. Re-test every 8–12 weeks.",
      "hi": "कोई गेट नहीं — यह शिखर है. पीछा करने के बेंचमार्क (D31 L5): स्क्वाट 2.0× और डेडलिफ्ट 2.5× शरीर का वज़न, एक बार मसल-अप, 12 सेकंड एडवांस्ड टक फ्रंट लीवर, हर पैर 5 पिस्टल. हर 8–12 हफ़्ते में री-टेस्ट.",
      "gu": "કોઈ ગેટ નથી — આ શિખર છે. પીછો કરવાના બેન્ચમાર્ક (D31 L5): સ્ક્વોટ 2.0× અને ડેડલિફ્ટ 2.5× શરીરનું વજન, એક બાર મસલ-અપ, 12 સેકંડ એડવાન્સ્ડ ટક ફ્રન્ટ લિવર, દરેક પગ 5 પિસ્ટલ. દર 8–12 અઠવાડિયે રિ-ટેસ્ટ."
     },
     "stations": [
      {
       "pillar": "muscles",
       "exId": "weighted-pull-up",
       "rx": {
        "beginner": {
         "sets": 4,
         "reps": 3,
         "rest": 150,
         "tempo": "2-0-2-0",
         "rpe": 6
        },
        "intermediate": {
         "sets": 4,
         "reps": 3,
         "rest": 150,
         "tempo": "3-0-1-0",
         "rpe": 7
        },
        "advanced": {
         "sets": 5,
         "reps": 3,
         "rest": 150,
         "tempo": "3-1-1-0",
         "rpe": 8
        }
       }
      },
      {
       "pillar": "powerlifting",
       "exId": "zercher-squat",
       "rx": {
        "beginner": {
         "sets": 4,
         "reps": 3,
         "rest": 180,
         "tempo": "2-0-2-0",
         "rpe": 6
        },
        "intermediate": {
         "sets": 4,
         "reps": 4,
         "rest": 180,
         "tempo": "3-0-1-0",
         "rpe": 7
        },
        "advanced": {
         "sets": 5,
         "reps": 3,
         "rest": 180,
         "tempo": "3-1-1-0",
         "rpe": 8
        }
       }
      },
      {
       "pillar": "calisthenics",
       "exId": "muscle-up",
       "rx": {
        "beginner": {
         "sets": 4,
         "reps": 2,
         "rest": 150,
         "tempo": "2-0-2-0",
         "rpe": 7
        },
        "intermediate": {
         "sets": 4,
         "reps": 3,
         "rest": 150,
         "tempo": "3-0-1-0",
         "rpe": 8
        },
        "advanced": {
         "sets": 5,
         "reps": 3,
         "rest": 150,
         "tempo": "3-1-1-0",
         "rpe": 8
        }
       }
      },
      {
       "pillar": "mobility",
       "exId": "pistol-squat",
       "rx": {
        "beginner": {
         "sets": 3,
         "reps": 3,
         "rest": 90,
         "tempo": "2-0-2-0",
         "rpe": 6
        },
        "intermediate": {
         "sets": 3,
         "reps": 4,
         "rest": 90,
         "tempo": "3-0-1-0",
         "rpe": 7
        },
        "advanced": {
         "sets": 4,
         "reps": 5,
         "rest": 90,
         "tempo": "3-1-1-0",
         "rpe": 8
        }
       }
      },
      {
       "pillar": "conditioning",
       "exId": "broad-jump",
       "rx": {
        "beginner": {
         "sets": 4,
         "reps": 3,
         "rest": 60,
         "tempo": "2-0-2-0",
         "rpe": 6
        },
        "intermediate": {
         "sets": 4,
         "reps": 4,
         "rest": 60,
         "tempo": "3-0-1-0",
         "rpe": 7
        },
        "advanced": {
         "sets": 5,
         "reps": 4,
         "rest": 60,
         "tempo": "3-1-1-0",
         "rpe": 8
        }
       }
      },
      {
       "pillar": "personality",
       "exId": "posing-flow",
       "rx": {
        "beginner": {
         "sets": 2,
         "secs": 30,
         "rest": 60,
         "tempo": "hold",
         "rpe": 3
        },
        "intermediate": {
         "sets": 2,
         "secs": 40,
         "rest": 60,
         "tempo": "hold",
         "rpe": 3
        },
        "advanced": {
         "sets": 3,
         "secs": 50,
         "rest": 60,
         "tempo": "hold",
         "rpe": 3
        }
       }
      }
     ]
    }
   ]
  }
 ]
} as unknown as AuraPack

export const MOVES_BY_ID: Record<string, AuraMove> = Object.fromEntries(AURA.moves.map((m) => [m.id, m]))
export const getFormat = (id: string): AuraFormat | undefined => AURA.formats.find((f) => f.id === id)
export const pick = <T,>(v: Record<Lang, T>, lang: Lang): T => v[lang] ?? v.en

const toItem = (exId: string, rx: Rx, note?: string): PlanItem => ({
  exId, sets: rx.sets, ...(rx.reps != null ? { reps: rx.reps } : {}), ...(rx.secs != null ? { secs: rx.secs } : {}),
  rest: rx.rest, ...(rx.target ? { target: rx.target } : {}), ...(note ? { note } : {}),
})

/** Spell Your Name: letters only, A–Z. Returns one PlanItem per letter (repeats allowed). */
export function spellName(name: string, level: Level, maxLetters = 12): PlanItem[] {
  const fmt = getFormat('aura-alphabet')
  const letters = (name.toUpperCase().match(/[A-Z]/g) ?? []).slice(0, maxLetters)
  return letters.flatMap((L) => {
    const row = fmt?.letters?.find((x) => x.letter === L)
    return row ? [toItem(row.exId, row.rx[level], L)] : []
  })
}

/** Convert a format to ProgramDay[] (same shape as programs.ts) for one level. */
export function toProgramDays(formatId: string, level: Level): ProgramDay[] {
  const f = getFormat(formatId)
  if (!f) return []
  if (f.blocks) return [{ name: f.aura.en, items: f.blocks.flatMap((b) => b.steps.map((s) => toItem(s.exId, s.rx[level], b.id))) }]
  if (f.tiers) return f.tiers.map((t) => ({ name: 'Tier ' + t.tier + ' · ' + t.name.en, items: t.stations.map((s) => toItem(s.exId, s.rx[level], s.pillar)) }))
  return []
}
