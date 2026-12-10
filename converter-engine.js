/* Unicode -> DevLys 010 engine adapted from the RajKaj Converter's
   Convert_to_Kritidev_010() mapping and positional corrections. */
function unicodeToDevlys(input) {
  let s = String(input ?? '');
  const from = [
    "‘", "’", "“", "”", "(", ")", "{", "}", "=", "।", "?", "-", "µ", "॰", ",", ".", "् ",
    "०", "१", "२", "३", "४", "५", "६", "७", "८", "९", "x",
    "फ़्", "क़", "ख़", "ग़", "ज़्", "ज़", "ड़", "ढ़", "फ़", "य़", "ऱ", "ऩ",
    "त्त्", "त्त", "क्त", "दृ", "कृ",
    "ह्न", "ह्य", "हृ", "ह्म", "ह्र", "ह्", "द्द", "क्ष्", "क्ष", "त्र्", "त्र", "ज्ञ",
    "छ्य", "ट्य", "ठ्य", "ड्य", "ढ्य", "द्य", "द्व",
    "श्र", "ट्र", "ड्र", "ढ्र", "छ्र", "क्र", "फ्र", "द्र", "प्र", "ग्र", "रु", "रू",
    "्र",
    "ओ", "औ", "आ", "अ", "ई", "इ", "उ", "ऊ", "ऐ", "ए", "ऋ",
    "क्", "क", "क्क", "ख्", "ख", "ग्", "ग", "घ्", "घ", "ङ",
    "चै", "च्", "च", "छ", "ज्", "ज", "झ्", "झ", "ञ",
    "ट्ट", "ट्ठ", "ट", "ठ", "ड्ड", "ड्ढ", "ड", "ढ", "ण्", "ण",
    "त्", "त", "थ्", "थ", "द्ध", "द", "ध्", "ध", "न्", "न",
    "प्", "प", "फ्", "फ", "ब्", "ब", "भ्", "भ", "म्", "म",
    "य्", "य", "र", "ल्", "ल", "ळ", "व्", "व",
    "श्", "श", "ष्", "ष", "स्", "स", "ह",
    "ऑ", "ॉ", "ो", "ौ", "ा", "ी", "ु", "ू", "ृ", "े", "ै",
    "ं", "ँ", "ः", "ॅ", "ऽ", "् ", "्"
  ];
  const to = [
    "^", "*", "Þ", "ß", "¼", "½", "¿", "À", "¾", "A", "\\", "&", "&", "Œ", "]", "-", "~ ",
    "å", "ƒ", "„", "…", "†", "‡", "ˆ", "‰", "Š", "‹", "Û",
    "¶", "d", "[k", "x", "T", "t", "M+", "<+", "Q", ";", "j", "u",
    "Ù", "Ùk", "ä", "–", "—",
    "à", "á", "â", "ã", "ºz", "º", "í", "{", "{k", "«", "=", "K",
    "Nî", "Vî", "Bî", "Mî", "<î", "|", "}",
    "J", "Vª", "Mª", "<ªª", "Nª", "Ø", "Ý", "æ", "ç", "xz", "#", ":",
    "z",
    "vks", "vkS", "vk", "v", "bZ", "b", "m", "Å", ",s", ",", "_",
    "D", "d", "ô", "[", "[k", "X", "x", "?", "?k", "³",
    "pkS", "P", "p", "N", "T", "t", "÷", ">", "¥",
    "ê", "ë", "V", "B", "ì", "ï", "M", "<", ".", ".k",
    "R", "r", "F", "Fk", ")", "n", "/", "/k", "U", "u",
    "I", "i", "¶", "Q", "C", "c", "H", "Hk", "E", "e",
    "¸", ";", "j", "Y", "y", "G", "O", "o",
    "'", "'k", "\"", "\"k", "L", "l", "g",
    "v‚", "‚", "ks", "kS", "k", "h", "q", "w", "`", "s", "S",
    "a", "¡", "%", "W", "·", "~ ", "~"
  ];

  // Normalize common decomposed/nukta spellings to the converter's one-byte forms.
  s = s.replace(/क़/g, "क़").replace(/ख़‌/g, "ख़").replace(/ख़/g, "ख़")
       .replace(/ग़/g, "ग़").replace(/ज़/g, "ज़").replace(/ड़/g, "ड़")
       .replace(/ढ़/g, "ढ़").replace(/ऩ/g, "ऩ").replace(/फ़/g, "फ़")
       .replace(/य़/g, "य़").replace(/ऱ/g, "ऱ");

  // Move the pre-base short-i matra before its consonant cluster.
  let p = s.indexOf("ि");
  while (p !== -1) {
    if (p > 0) {
      const left = s[p - 1];
      s = s.replace(left + "ि", "f" + left);
      p--;
      while (p > 0 && s[p - 1] === "्") {
        const pair = s.slice(p - 2, p);
        s = s.replace(pair + "f", "f" + pair);
        p -= 2;
      }
    }
    p = s.indexOf("ि", Math.max(0, p + 1));
  }

  // Reph: move र् to the end of its consonant+matra cluster as Z.
  const matras = "ािीुूृेैोौं:ँॅ";
  // Keep the original converter's look-ahead convention: the consonant
  // after र् belongs to the reph cluster, followed by any dependent matras.
  s += '  ';
  let guard = 0;
  let halfR = s.indexOf("र्");
  while (halfR > 0 && guard++ < 1000) {
    let probableZ = halfR + 2;
    let right = s.charAt(probableZ + 1);
    while (matras.includes(right)) {
      probableZ++;
      right = s.charAt(probableZ + 1);
    }
    const cluster = s.substr(halfR + 2, probableZ - halfR - 1);
    s = s.replace("र्" + cluster, cluster + "Z");
    halfR = s.indexOf("र्");
  }
  s = s.substr(0, s.length - 2);

  // Longest/earliest legacy mapping order is significant; preserve source order.
  for (let i = 0; i < from.length; i++) {
    if (!from[i]) continue;
    s = s.split(from[i]).join(to[i]);
  }
  return s;
}
