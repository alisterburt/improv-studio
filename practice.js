// All events share an eighth-note clock. A variation is a pure function of the
// exercise number, position, key and current four chords.
function makeExercise(m,step,number,harmony,scale){
 const notes=harmony.map(ch=>ch.slice(2)), bass=harmony.map(ch=>ch[1])
 const events=[], k=Number(number%12n)
 let seed=2166136261
 for(const ch of [m,step,number].join('/'))seed=Math.imul(seed^ch.charCodeAt(0),16777619)
 function pick(list){
  seed=(seed+0x6D2B79F5)|0
  let x=Math.imul(seed^(seed>>>15),seed|1)
  x^=x+Math.imul(x^(x>>>7),x|61)
  return list[((x^(x>>>14))>>>0)%list.length]
 }
 if(m>=5)return advanced(m,step,k,harmony,scale,pick)
 const add=(at,n,len=2,hand='R')=>events.push({at,ns:[n].flat(),len,hand})
 const beat=t=>['1','1 &','2','2 &','3','3 &','4','4 &'][t%8]
 const line=a=>a.map(label).join(' → ')
 const relative=(n,d)=>scale[scale.indexOf(n)+d]
 const anchor=scale[5]
 let task,why,hint
 if(m===0){
  // Both bars use only pitches common to the two chords.
  const pool=scale.slice(5).filter(n=>harmony.slice(0,2).every(row=>row.slice(1).some(x=>x%12===n%12)))
  const a=pool[Number(number%BigInt(pool.length))],b=pick(pool.filter(n=>n!==a)),c=pick(pool.filter(n=>n!==b&&n!==a))
  const start=step===2?1:0
  const times=[start,pick([2,3])+start,pick([4,5])+start]
  const pitches=[a,b,c]
  const last=step===1?pick(notes[1].filter(n=>n!==c&&n!==b)):c
  for(let j=0;j<3;j++){
   if(step===3&&j===1)continue
   const length=j===2?1:Math.min(2,times[j+1]-times[j])
   add(times[j],pitches[j],length)
   add(8+times[j],j===2?last:pitches[j],length)
  }
  task=[
   'Listen for two bars. In bars 3 and 4 copy the notes and rhythm, including the rests. Start on '+label(a)+'.',
   'Listen for the new ending in bar 2. In bars 3 and 4 copy the first five notes, then choose a final chord tone other than '+label(last)+'.',
   'Count “1 and 2 and 3 and 4 and”. Listen for two bars, then echo the phrase twice. Start on the “and” after 1 in both bars.',
   'Listen to the two-note pattern. Copy it twice in bars 3 and 4. Lift your hand between the notes and keep counting through the gap.'
  ][step]
  why=['A repeated rhythm gives a short tune its identity. Listen for the exact moment each note meets the drums.',
       'A familiar beginning makes a small change stand out. Which ending sounds more settled?',
       'Starting between drum hits creates a push against the pulse. Keep counting even as the notes fall between beats.',
       'The rests are part of the rhythm. Listen for the drums coming through between your two notes.'][step]
  hint='Same chords in both halves · '+harmony[0][0]+' → '+harmony[1][0]+' · Bar 1 · '+events.filter(e=>e.at<8).map(e=>label(e.ns[0])+' on '+beat(e.at)).join('   ·   ')
 }else if(m===1){
  const first=Number(number%3n)
  const targets=notes.map((ns,i)=>i?pick(ns):ns[first])
  if(step===1)for(let i=1;i<4;i++){
   const dist=n=>Math.abs(n-targets[i-1])
   targets[i]=notes[i].reduce((a,b)=>dist(a)<=dist(b)?a:b)
  }
  const dir=k%2&&!targets.includes(scale.at(-1))?1:-1
  for(let i=0;i<4;i++){
   const t=i*8,n=targets[i],next=targets[(i+1)%4]
   if(step===0){add(t,n,pick([2,4]));add(t+6,pick(notes[i].filter(x=>x!==n)),pick([1,2]))}
   if(step===1){add(t,n,4);add(t+pick([4,5,6]),n,pick([1,2]))}
   if(step===2){add(t,n,pick([2,4]));add(t+6,relative(next,dir),pick([1,2]))}
   if(step===3){add(t,n,pick([2,4]));add(t+7,next,1)}
  }
  task=[
   'Play the listed chord tone on beat 1 of each bar. On beat 4, play the other note in the score. Make beat 1 the stronger landing.',
   'Start on '+label(targets[0])+'. Repeat each note in the rhythm shown. At each chord change, move to the nearest right-hand chord tone or stay on the same note.',
   'On beat 4 play the scale note just '+(dir===1?'above':'below')+' the next target. Step '+(dir===1?'down':'up')+' to that target on beat 1. Include the return to bar 1.',
   'Play the target on beat 1. On the “and” after 4, play the next bar’s target early. Repeat it on beat 1 as the harmony changes.'
  ][step]
  why=['An accent on beat 1 helps the listener hear the chord change through your melody.',
       'This is voice leading. Listen for the smooth line that emerges when each chord needs only a small movement.',
       'Listen for the pull of the approach note and the release when the new bass arrives.',
       'The early note lets you hear the new harmony before the bass plays it. Notice how its colour changes across the bar line.'][step]
  hint='Beat 1 · '+line(targets)
 }else if(m===2){
  const fixed=scale[[9,7,5,8][k%4]], offset=k%2?1:0
  const off=[1,3,5][k%3]
  for(let i=0;i<4;i++){
   const t=i*8,ns=notes[i]
   add(t,bass[i],pick([1,2]),'L')
   if(step===0){add(t+2,fixed,pick([1,2]));add(t+6,fixed,pick([1,2]))}
   if(step===1)add(t+2+offset*2,ns,pick([2,4]))
   if(step===2)add(t+off,ns,pick([1,2]))
   if(step===3){
    add(t+4,bass[i],pick([1,2]),'L')
    const n=ns[i?pick([0,1,2]):k%3]
    add(t+2,n,pick([1,2]));add(t+6,pick(ns.filter(x=>x!==n)),pick([1,2]))
   }
  }
  task=[
   'Play the bass with your left hand on beat 1. Tap '+label(fixed)+' with your right on beats 2 and 4. Use the score to vary how long you hold each note.',
   'Play the bass on 1 with your left hand. On beat '+(2+offset)+', play all three right-hand chord tones together. Release them at the rest.',
   'Play the bass on beat 1. Count “1 and 2 and 3 and 4 and”. Play the right-hand chord on the “and” after '+Math.ceil(off/2)+'.',
   'Play the bass on 1 and 3 with your left hand. Answer on 2 and 4 with the two right-hand chord tones shown in each bar.'
  ][step]
  why=['A fixed right-hand note lets you focus on keeping time while the bass moves. Listen to how its sound changes over each bass note.',
       'The gap after the bass gives you time to prepare the right-hand shape. Aim for one clean chord attack.',
       'A steady bass makes the offbeat chord easier to feel. Listen for the space before the next kick.',
       'An even bass pulse gives your right hand room to make a melody. Listen for four evenly spaced attacks.'][step]
  hint='Left hand · '+line(bass)
 }else if(m===3){
  const middle=scale[[7,4,8,3,9,6][k%6]]
  const last=pick(scale.slice(2,12).filter(n=>n!==middle))
  add(0,anchor,2);add(pick([2,3,4]),middle,2);add(pick([8,9,10]),last,2)
  task=[
   'Listen for three notes starting on '+label(anchor)+'. Sing them back, then play them in order in bars 3 and 4. Any octave counts.',
   'Listen to the three-note phrase. Sing the final note in the gap, then play all three notes in order. Compare the last pitch with what you sang.',
   'Listen to the two jumps in the three-note phrase. Say “up” or “down” for each one. Start on '+label(anchor)+' and play all three notes by ear.',
   'Play back the three notes you hear. Add a fourth note of your own before the loop restarts. Only the first three are scored.'
  ][step]
  why=['A known first pitch gives you a reference for the next jump. The score checks note order, so you can take your time.',
       'Singing the ending helps you imagine the sound before you search for it on the piano.',
       'Knowing the direction halves the search. If you went the right way, try a smaller or larger jump.',
       'Repeating the opening makes your own ending easier to hear. Try two endings and listen for which feels complete.'][step]
  hint='First note · '+label(anchor)+'　 ·　 Reveal shows the written phrase.'
 }else{
  const times=[[0,3],[1,4],[2,5],[0,5]][k%4]
  notes.forEach((ns,i)=>{
   const a=pick(ns)
   add(8*i+times[0],a,pick([1,2]));add(8*i+times[1],pick(ns.filter(n=>n!==a)),pick([1,2]))
  })
  task='Press Record. Try the two-note rhythm in the score over all four chords. On the next loop, keep the rhythm and invent new pitches. Stop and play back your take.'
  why='A repeating rhythm can tie different chords together. Listen back for the part you can sing, then use it to start a longer phrase.'
  hint='Play on '+times.map(beat).join(' and ')+' in each bar. The & marks a half-beat.'
 }
 events.sort((a,b)=>a.at-b.at)
 return {events,task,why,hint,bars:m===0||m===3?2:4}
}

// ABC uses middle C = C and L:1/16. Accidentals come from the key signature.
function writeScore(exercise,harmony,major){
 const both=exercise.events.some(e=>e.hand==='L')
 const ascii=s=>s.replaceAll('♯','#').replaceAll('♭','b')
 function pitch(n){
  const octave=Math.floor(n/12)-5
  return note(n)[0]+(octave>0?"'".repeat(octave):','.repeat(-octave))
 }
 function voice(hand){
  const bars=[]
  for(let i=0;i<exercise.bars;i++){
   let t=i*8,bar=hand==='R'?'"'+ascii(harmony[i%4][0])+'"':''
   function rest(until){
    while(t<until){
     const d=[8,4,2,1,.5].find(x=>t%x===0&&t+x<=until)
     bar+='z'+(d*2)+' ';t+=d
    }
   }
   for(const e of exercise.events.filter(e=>e.hand===hand&&Math.floor(e.at/8)===i)){
    rest(e.at)
    const ns=e.ns.map(pitch)
    bar+=(ns.length===1?ns[0]:'['+ns.join('')+']')+(e.len*2)
    t+=e.len
    if(t%2===0)bar+=' '
   }
   rest(8*(i+1));bars.push(bar)
  }
  return bars.map((bar,i)=>bar+(i===bars.length-1?'|]':i%(window.innerWidth<650?2:4)===(window.innerWidth<650?1:3)?'|\n':'|')).join('')
 }
 const header='X:1\nM:4/4\nL:1/16\n'+(both?'%%score { R L }\nV:R clef=treble\nV:L clef=bass\n':'')+'K:'+ascii(major)+'\n'
 return header+(both?'[V:R] '+voice('R')+'\n[V:L] '+voice('L'):voice('R'))
}
