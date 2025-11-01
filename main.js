// main.js
// Lightweight Devanagari tokenizer + rule engine skeleton

// Unicode constants
const VIRAMA = '\u094D';
const ZWJ = '\u200D';
const ZWNJ = '\u200C';

// codepoint helpers
const cp = s => s.codePointAt(0);

// quick membership helpers (ranges based on Devanagari block)
function isDevanagari(ch){
  const n = cp(ch); return n >= 0x0900 && n <= 0x097F;
}
function isConsonant(ch){
  const n = cp(ch);
  // Bhaat rough consonant range (क..ह)
  return (n >= 0x0915 && n <= 0x0939) || (n >= 0x0958 && n <= 0x095F);
}
function isIndependentVowel(ch){
  const n = cp(ch); return (n >= 0x0904 && n <= 0x0914);
}
function isVowelSign(ch){
  const n = cp(ch); return (n >= 0x093E && n <= 0x094C) || n === 0x0962 || n === 0x0963;
}
function isDiacritic(ch){
  const n = cp(ch); return n === 0x0902 || n === 0x0903 || n === 0x0901 || n === 0x093C;
}
function isPitchMarker(ch){
  const n = cp(ch); return n === 0x0951 || n === 0x0952 || n === 0x0953; // approximate for ◌॑, ◌॓, ◌॒
}

// Tokenize into aksharas (cluster-level) and into "letters" (vowel/sign/consonant)
function tokenizeToAksharas(text){
  const chars = Array.from(text);
  const out = [];
  let i = 0;
  while(i < chars.length){
    const ch = chars[i];
    if(!isDevanagari(ch) || /\s/.test(ch)){
      out.push({type:'other', text:ch}); i++; continue;
    }
    // start cluster
    let cluster = ch; i++;
    if(isConsonant(ch)){
      // absorb any (virama + opt joiner + consonant) sequences (conjunct)
      while(i < chars.length){
        if(chars[i] === VIRAMA){
          cluster += chars[i]; i++;
          if(i < chars.length && (chars[i] === ZWJ || chars[i] === ZWNJ)){
            cluster += chars[i]; i++;
          }
          if(i < chars.length && isConsonant(chars[i])){
            cluster += chars[i]; i++; continue;
          } else {
            break;
          }
        } else break;
      }
      // absorb matras and diacritics
      while(i < chars.length && (isVowelSign(chars[i]) || isDiacritic(chars[i]) || chars[i] === ZWJ || chars[i] === ZWNJ || isPitchMarker(chars[i]))){
        cluster += chars[i]; i++;
      }
    } else {
      // vowel or other
      while(i < chars.length && (isDiacritic(chars[i]) || isVowelSign(chars[i]) || isPitchMarker(chars[i]))){
        cluster += chars[i]; i++;
      }
    }
    out.push({type:'akshara', text:cluster});
  }
  return out;
}

// Produce a sequence of "letters" for rule-application
// Letters = vowels, consonants (with trailing halant if explicitly present), vowel-signs turned into independent vowel marker where required
function lettersForRules(text){
  // We'll produce objects: {kind:'consonant'|'vowel'|'sign', ch, originalIndex}
  const ak = tokenizeToAksharas(text);
  const letters = [];
  for(const a of ak){
    if(a.type !== 'akshara'){ letters.push({kind:'other', ch:a.text}); continue; }
    const s = a.text;
    // We simplify: if akshara starts with consonant => consonant letter (we treat conjuncts as sequence of consonant+virama+consonant)
    // For rule logic we want atomic letters: consonant signs (with implied halant) and vowels.
    // Break cluster into codepoints for fine logic
    const cps = Array.from(s);
    // Walk and push atomic consonants, virama markers, matras, diacritics
    for(let i=0;i<cps.length;i++){
      const c = cps[i];
      if(isConsonant(c)){
        letters.push({kind:'consonant', ch:c});
      } else if(c === VIRAMA){
        letters.push({kind:'virama', ch:c});
      } else if(isVowelSign(c)){
        // treat as vowel-letter (e.g., ◌ा -> आ)
        letters.push({kind:'vowelSign', ch:c});
      } else if(isIndependentVowel(c)){
        letters.push({kind:'vowel', ch:c});
      } else if(isDiacritic(c)){
        letters.push({kind:'diacritic', ch:c});
      } else {
        letters.push({kind:'other', ch:c});
      }
    }
  }
  return letters;
}

// Hook up UI
document.getElementById('runBtn').addEventListener('click', ()=>{
  const text = document.getElementById('input').value;
  const ak = tokenizeToAksharas(text);
  document.getElementById('segOut').textContent = ak.map(a=> a.text).join(' | ');
  const letters = lettersForRules(text);
  document.getElementById('procOut').textContent = letters.map(l=> `${l.kind}:${l.ch}`).join(' ');
  // placeholder: rule application will happen next
  document.getElementById('explainOut').textContent = 'Rule results will appear here';
});
document.getElementById('clearBtn').addEventListener('click', ()=>{
  document.getElementById('input').value=''; document.getElementById('segOut').textContent=''; document.getElementById('procOut').textContent=''; document.getElementById('explainOut').textContent='';
});

// Classification sets (use characters, with halant notion separate)
const stops = new Set(['क','ख','ग','घ','च','छ','ज','झ','ट','ठ','ड','ढ','त','थ','द','ध','न','प','फ','ब','भ','म','ञ','ण']); // include as needed
const spirants = new Set(['श','ष','स']);
const semivowels = new Set(['य','र','ल','व']);
const firstStopsByVarga = {
  'ka': 'क', 'ca': 'च', 'ta': 'त', 'tha': 'थ', 'pa': 'प'
};
// Map each stop to its varga and index (1..5) — simplified structure
const stopVarga = {
  'क':'ka','ख':'ka','ग':'ka','घ':'ka',
  'च':'ca','छ':'ca','ज':'ca','झ':'ca',
  'ट':'ta','ठ':'ta','ड':'ta','ढ':'ta',
  'त':'tha','थ':'tha','द':'tha','ध':'tha',
  'प':'pa','फ':'pa','ब':'pa','भ':'pa'
};
const vargaOrder = ['first','second','third','fourth','fifth'];
// Some special doubling substitutions (2nd->1st+2nd etc.)
const specialDoubling = {
  'ख':'क','घ':'ग','झ':'ज','ध':'द','फ':'प','भ':'ब' // meaning doubling kh -> 'क्' + 'ख्', etc (we will implement)
};


// Apply doubling rules on a filtered sequence of letters
function applyDoublingRules(letters){
  // Build a simplified stream of only letters (ignore pitch markers etc)
  const L = letters.filter(l => l.kind === 'consonant' || l.kind === 'vowel' || l.kind === 'vowelSign' || l.kind === 'diacritic');
  // copy for modifications
  const out = L.map(l=> ({...l}));
  const explanations = [];

  // helper: find previous/next letter index (skipping diacritics/pitch markers if needed)
  const isVowelToken = t => t && (t.kind === 'vowel' || t.kind === 'vowelSign');
  const isConsonantToken = t => t && t.kind === 'consonant';

  // We'll iterate i over original L; when we insert we also update out array
  for(let i=0;i<out.length;i++){
    const cur = out[i];
    if(!isConsonantToken(cur)) continue;
    const prev = out[i-1];
    const next = out[i+1];

    // base TP14.1: vowel before and consonant after -> double cur
    if(isVowelToken(prev) && isConsonantToken(next)){
      // Exception checks come here
      // Example exception: if cur is 'र' and next is spirant and next followed by vowel (14.16) -> do not double
      // For now implement simple TP14.1 double
      // Insert duplication: for a consonant C, we add another consonant token before next
      const doubled = {kind:'consonant', ch: cur.ch};
      // Insert doubled at position i+1 (so sequence becomes ... prev, cur, doubled, next ... )
      out.splice(i+1, 0, doubled);
      explanations.push(`Doubling of ${cur.ch} at index ${i} as per T.P.14.1`);
      i++; // skip the inserted doubled
    }
  }

  return {out, explanations};
}


function applyDoublingRules(letters){
  const L = letters.filter(l => l.kind === 'consonant' || l.kind === 'vowel' || l.kind === 'vowelSign' || l.kind === 'diacritic');
  const out = L.map(l=> ({...l}));
  const explanations = [];

  for(let i=0;i<out.length;i++){
    const cur = out[i];
    if(cur.kind !== 'consonant') continue;
    const prev = out[i-1];
    const next = out[i+1];
    const next2 = out[i+2];

    // only consider doubling if prev vowel and next consonant
    if((prev && (prev.kind==='vowel' || prev.kind==='vowelSign')) && (next && next.kind==='consonant')){
      // exception 14.16: if cur == 'र' and next is spirant and next is followed by vowel => NO doubling
      if(cur.ch === 'र' && spirants.has(next.ch) && next2 && (next2.kind==='vowel' || next2.kind==='vowelSign')){
        explanations.push(`No doubling of ${cur.ch} because TP14.16 (र followed by spirant followed by vowel)`);
        continue;
      }

      // 14.2/3: if cur is ल or व, do not double cur; double next if next is a stop.
      if((cur.ch === 'ल' || cur.ch === 'व') && stops.has(next.ch)){
        // insert doubled next before next
        out.splice(i+1, 0, {kind:'consonant', ch: next.ch});
        explanations.push(`Doubling of ${next.ch} instead of ${cur.ch} as per T.P.14.2/3`);
        i++; continue;
      }

      // Now check same-varga rule (14.22/24)
      const curVarga = stopVarga[cur.ch];
      const nextVarga = stopVarga[next.ch];
      if(curVarga && nextVarga && curVarga === nextVarga){
        // if next is fifth stop, allow doubling, else prevent
        const fifthStops = new Set(['ञ','ण','न','म']);
        if(fifthStops.has(next.ch)){
           // allow doubling (fall through)
        } else {
          explanations.push(`No doubling of ${cur.ch} because both consonants are in same varga (TP14.22/24)`);
          continue;
        }
      }

      // default doubling: double cur (but handle special doubling substitution)
      if(specialDoubling[cur.ch]){
        // insert first-stop + cur (i.e., e.g., ख -> क् ख्)
        const firstChar = specialDoubling[cur.ch];
        out.splice(i+1,0, {kind:'consonant', ch:firstChar}, {kind:'consonant', ch:cur.ch});
        explanations.push(`Special doubling of ${cur.ch} as ${firstChar}${cur.ch} per varga substitution`);
        i += 2; continue;
      } else {
        out.splice(i+1,0, {kind:'consonant', ch:cur.ch});
        explanations.push(`Doubling of ${cur.ch} as per T.P.14.1`);
        i++; continue;
      }
    }
  }

  return {out, explanations};
}
