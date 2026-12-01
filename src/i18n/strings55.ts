/** Owner: give a signed-up user free Platinum for N days, and take it back (Site stats → Who signed in). */
export const en55 = {
  grantDo: 'Give {p}',
  grantDays: '{n} days',
  grantTill: '{p} till {d}',
  grantRemove: 'Remove',
  grantQ: 'Give {e} free {p} for {n} days? It ends by itself on {d}.',
  grantRemoveQ: 'Take back free {p} from {e} now?',
  grantDone: '{p} given till {d}',
  grantRemoved: 'Free {p} removed',
  grantFail: 'Could not save. Check internet and try again.',
}
type K = keyof typeof en55
export const hi55: Record<K, string> = {
  grantDo: '{p} दें',
  grantDays: '{n} दिन',
  grantTill: '{d} तक {p}',
  grantRemove: 'हटाएँ',
  grantQ: '{e} को {n} दिन के लिए मुफ़्त {p} दें? यह {d} को अपने-आप ख़त्म हो जाएगा।',
  grantRemoveQ: '{e} से मुफ़्त {p} अभी वापस लें?',
  grantDone: '{d} तक {p} दिया गया',
  grantRemoved: 'मुफ़्त {p} हटा दिया',
  grantFail: 'सेव नहीं हुआ। इंटरनेट देखकर फिर कोशिश करें।',
}
export const gu55: Record<K, string> = {
  grantDo: '{p} આપો',
  grantDays: '{n} દિવસ',
  grantTill: '{d} સુધી {p}',
  grantRemove: 'હટાવો',
  grantQ: '{e} ને {n} દિવસ માટે મફત {p} આપવું? તે {d} એ આપમેળે પૂરું થશે.',
  grantRemoveQ: '{e} પાસેથી મફત {p} હમણાં પાછું લેવું?',
  grantDone: '{d} સુધી {p} આપ્યું',
  grantRemoved: 'મફત {p} હટાવ્યું',
  grantFail: 'સેવ ન થયું. ઇન્ટરનેટ તપાસીને ફરી પ્રયત્ન કરો.',
}
