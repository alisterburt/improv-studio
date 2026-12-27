// Times are in eighth notes, including half units for sixteenth-note pickups.
function advanced(m,step,k,harmony,scale,pick){
 const events=[], bars=m===11?16:4
 const put=(at,n,len,hand='R')=>events.push({at,ns:[n].flat(),len,hand})
 const bass=(t,n,d=8)=>put(t,n,d,'L')
 const tones=harmony.map(row=>row.slice(2))
 const root=harmony.map(row=>row[1])
 const hold=()=>pick([1,2])
 const relative=(n,d)=>scale[scale.indexOf(n)+d]
 const line=ns=>ns.map(label).join(' → ')
 let task,why,hint
 if(m===5){
  // Rotate each three-note upper structure, retaining the bass.
  const shapes=tones.map(([x,y,z])=>[[x,y,z],[z-12,x,y],[y-12,z-12,x]].filter(ns=>ns.every(n=>scale.includes(n))))
  let previous=shapes[0][k%shapes[0].length]
  const tops=[]
  shapes.forEach((choices,i)=>{
   const cost=ns=>ns.reduce((sum,n,j)=>sum+Math.abs(n-previous[j])*(step&&j===2?4:1),0)
   const voicing=i?choices.reduce((a,b)=>cost(a)<=cost(b)?a:b):previous
   bass(8*i,root[i])
   if(step){put(8*i,voicing.slice(0,2),hold());put(8*i+2,voicing[2],pick([2,4,6]))}
   else put(8*i,voicing,pick([4,6,8]))
   tops.push(voicing[2]);previous=voicing
  })
  task=step?'Play the two lower right-hand notes on 1, then sing and play the highest note on 2. Keep the bass held. Repeat with the top note brought forward.':'Play the written right-hand shapes over the bass. Keep shared notes under the same fingers where possible. Compare the movement with the chart shapes.'
  why=step?'Bringing out the top note turns the chord progression into a melody. Listen for small steps between the high notes.':'Reordering chord tones lets you connect the harmony without moving your entire hand. The bass still defines the root.'
  hint='Top line · '+line(tops)
 }else if(m===6){
  const offsets=step?[0,2.5,5,7.5]:[0,1.5,4,5.5]
  tones.forEach((ns,i)=>{
   bass(8*i,root[i],2);bass(8*i+4,root[i],2)
   const rotation=pick([0,1,2])
   offsets.forEach((x,j)=>put(8*i+x,step&&j===3?tones[(i+1)%4][k%3]:ns[(k+j+(i?rotation:0))%3],x%1?.5:1))
  })
  task=step?'Keep the bass on 1 and 3. Play right-hand notes on 1, the “e” of 2, the “and” of 3 and the “a” of 4. The last note anticipates the next chord.':'Count “1 e and a, 2 e and a” twice. Tap the bass on 1 and 3. Play the melody on 1, the “a” of 1, 3 and the “a” of 3.'
  why=step?'The melody crosses the pulse while the left hand marks it. Listen for the final sixteenth pulling into the next bass note.':'The last sixteenth before a beat gives the melody a lift. Keep that note short so you can hear the space after it.'
  hint='Count four equal syllables per beat · 1 e & a'
 }else if(m===7){
  const colours=[]
  tones.forEach((ns,i)=>{
   const third=scale.find(n=>n>=scale[5]&&[3,4].includes((n-root[i]+12)%12)&&ns.some(x=>x%12===n%12))
   const ninth=scale.find(n=>n>=scale[5]&&(n-root[i]+12)%12===2)
   const seventh=ns.find(n=>[10,11].includes((n-root[i]+12)%12))
   const pair=[third,seventh].sort((a,b)=>a-b)
   bass(i*8,root[i])
   put(i*8,pair,hold())
   put(i*8+(k%2?3:2),step?ninth:[...pair,ninth].sort((a,b)=>a-b),hold())
   if(step)put(i*8+6,third,2)
   colours.push(ninth)
  })
  task=step?'Play the third and seventh over a held bass. Release the right hand, play the ninth alone, then resolve to the third on beat 4.':'Hold the bass. Play the third and seventh, then repeat the shape with the ninth added. Roll the chord from low to high if the stretch feels large.'
  why=step?'Moving from the ninth to the third gives the extension a destination. Compare the effect over major and minor chords.':'The third and seventh establish the chord quality. Listen for the brighter sound when the ninth joins them.'
  hint='Ninths · '+line(colours)
 }else if(m===8){
  tones.forEach(([lo,mid,hi],i)=>{
   bass(8*i,root[i])
   const replacement=relative(mid,mid-lo>2&&hi-mid>2?(k%2?1:-1):hi-mid>2?1:-1)
   const figures=step?[mid,replacement,mid,replacement]:[mid,replacement,mid]
   figures.forEach((n,j)=>put(i*8+2*j,[lo,n,hi],!step&&j===2?4:hold()))
  })
  task=step?'Repeat a three-note chord on each beat. Alternate the middle note between two pitches. Play the middle finger louder than the outer notes.':'Play a chord on 1, move only its middle note on 2 and return on 3. Keep the outside notes quiet and in place.'
  why='The outside pitches give your ear a stable frame. Listen for a small melody moving inside the chord, including the temporary tension.'
  hint='Follow the middle noteheads on the treble staff.'
 }else if(m===9){
  tones.forEach((ns,i)=>{
   const t=i*8
   if(step){
    for(const x of [0,3,6])bass(t+x,root[i],2)
    for(const x of [0,2,4,6])put(t+x,ns[(k+x/2)%3],hold())
   }else{
    for(let j=0;j<4;j++)bass(t+j*2,root[i]+(j%2?7:0),2)
    for(const x of [1,3,5])put(t+x,ns[(k+x)%3],hold())
   }
  })
  task=step?'Group eight eighth notes as 3 + 3 + 2. Tap the bass at each group start. Keep four even right-hand notes above it.':'Alternate root and fifth on every beat with your left hand. Place short right-hand notes on the “and” after 1, 2 and 3.'
  why=step?'The bass accents shift against a regular melody. Notice how both hands meet again on beat 4.':'The steady left hand lets you place notes between beats without rushing the pulse.'
  hint=step?'Bass · 1, “and” of 2, 4':'Start with the left hand alone.'
 }else if(m===10){
  for(let i=0;i<2;i++){
   const shared=scale.filter(n=>n>=scale[5]&&[i,i+2].every(j=>harmony[j].slice(1).some(x=>x%12===n%12)))
   const a=shared[(k+i)%shared.length],b=pick(shared.filter(n=>n!==a))
   const attack=pick([2,3])
   for(const j of [i,i+2]){
    bass(8*j,root[j])
    put(8*j,a,2);put(8*j+attack,b,1)
    put(8*j+4,step&&j>=2?pick(tones[j].filter(n=>n!==a)):a,4)
   }
  }
  task=step?'Play the two-bar idea over the first pair of chords. In bars 3 and 4 keep the rhythm but change the note on beat 3 to fit the new chord.':'Play the exact same two-bar melody twice. Change the left-hand bass as shown. Listen for how the same pitches feel over the second pair of chords.'
  why='The same note can be a root over one chord and an extension over another. Compare its role rather than judging the pitch on its own.'
  hint='Compare bar 1 with 3 and bar 2 with 4.'
 }else{
  const pattern=tones.map(ns=>[ns[k%3],pick(ns.filter(n=>n!==ns[k%3])),pick([2,3])])
  for(let i=0;i<16;i++){
   const section=Math.floor(i/4),t=i*8,[a,b,attack]=pattern[i%4]
   if(step&&section===2){put(t+4,b,4);continue}
   put(t,a,2)
   if(section!==2)put(t+attack,b,1)
   if(section===1||section===3)put(t+4,section===3&&i===15?a:b,4)
  }
  task=step?'Record four passes. State a hook, fill the gaps, reduce to one late note per bar, then bring the full hook back. Use the score as a starting point.':'Record four passes of the loop. Introduce two notes per bar, add a third attack, strip back to the first note, then repeat the fuller idea with a new ending.'
  why='Contrast makes a repeated idea memorable. Listen for whether the return in bars 13–16 feels earned.'
  hint='Bars 1–4 · State　5–8 · Build　9–12 · Reduce　13–16 · Return'
 }
 events.sort((a,b)=>a.at-b.at)
 return {events,task,why,hint,bars}
}

function describeGenerator(m,step,ex,harmony,scale){
 const unique=ns=>[...new Set(ns.map(note))].join(' · ')
 const pitchesUsed=unique(ex.events.filter(e=>e.hand==='R').flatMap(e=>e.ns))
 const common=(a,b)=>unique(scale.filter(n=>[a,b].every(i=>harmony[i].slice(1).some(x=>x%12===n%12))))
 const source=[
  ()=>harmony[0][0]+' and '+harmony[1][0]+' share '+common(0,1)+'. I pick the motif from those shared chord tones, so you can repeat it over either chord. Bars 3 and 4 repeat the same harmony as bars 1 and 2. '+[
    'I vary the starting pitch, note order and eighth-note timing, then repeat the first bar.',
    'The last note of bar 2 comes from the second chord. It can be outside the shared set.',
    'The first attack moves an eighth note past beat 1. The same rhythm repeats in bar 2.',
    'I remove the middle attack from a three-note idea to leave a longer rest.'
  ][step],
  ()=>['I pick two different right-hand chord tones per bar. The first lands on beat 1 and the second on beat 4.',
  'I choose a starting chord tone, then look for the closest pitch in each next right-hand shape, including the same pitch.',
  'I choose a target from each right-hand shape. The note on beat 4 is one scale step from the next target and may fall outside the current chord.',
  'I choose a target for every bar, then play it an eighth note before the bass changes and again on beat 1.'][step],
  ()=>['The bass follows each root. I keep one scale note in the right hand across all four bars, even when it becomes a non-chord tone.',
  'I take the right-hand notes from the chart and vary the delay after the bass and the note lengths.',
  'I move the right-hand chord to an eighth-note offbeat while the root stays on beat 1.',
  'I alternate the bass with two different notes from each right-hand shape.'][step],
  ()=>'I start on '+label(scale[5])+', then choose two other attacks from the selected scale. The middle note can jump up or down and the last must differ from it. These are scale notes, so some can create tension against the chords.',
  ()=>'I pick two different notes from each right-hand shape. The same pair of rhythmic positions repeats across all four bars.',
  ()=>'I try different octave placements of the same three right-hand notes. For each change I choose the shape with the smallest total movement from the last one. '+(step?'The top voice counts four times as much as either lower voice.':'Each voice counts equally.'),
  ()=>'The pitches come from the chart shapes. The rhythm divides each beat into four sixteenths. '+(step?'The final sixteenth borrows a tone from the next chord.':'The last sixteenth of beats 1 and 3 pushes into the next beat.'),
  ()=>'I keep the root in the bass, find the third and seventh, and add the note a whole step above the root in a higher octave. That is the ninth. I leave out the fifth.',
  ()=>'I keep the outer two notes of each shape fixed and move the middle note by one scale step. The passing harmony is deliberate.',
  ()=>step?'I group the eight eighth notes into 3 + 3 + 2 for the bass. The right hand cycles through chord tones on the four beats.':'I alternate bass roots and fifths. The right hand uses three chord tones on the eighth-note offbeats.',
  ()=>'Bars 1 and 3 share '+common(0,2)+'. Bars 2 and 4 share '+common(1,3)+'. Each pair supplies the pitches for the matching bars. '+(step?'On beat 3 of the second pass I substitute a different tone of the new chord.':'The melody stays the same as the bass changes.'),
  ()=>'I pick two different right-hand chord tones per bar and reuse them for four passes. Each pass changes the number or placement of attacks, so the same four chords support a 16-bar idea.'
 ][m]()
 $('theory').textContent='Scale · '+unique(scale.slice(5,12))+' (natural minor). '+source
 $('used').textContent=m===3&&!revealed?'Reveal the score to see the answer.':'Right-hand notes in this example · '+pitchesUsed
}
