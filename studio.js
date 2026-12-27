const $=id=>document.getElementById(id)
const letters="ASDFGHJKL;'ZXV", keys=new Map()
const scales=[
 'C D E F G A B','D♭ E♭ F G♭ A♭ B♭ C','D E F♯ G A B C♯',
 'E♭ F G A♭ B♭ C D','E F♯ G♯ A B C♯ D♯','F G A B♭ C D E',
 'F♯ G♯ A♯ B C♯ D♯ E♯','G A B C D E F♯','A♭ B♭ C D♭ E♭ F G',
 'A B C♯ D E F♯ G♯','B♭ C D E♭ F G A','B C♯ D♯ E F♯ G♯ A♯'
].map(row=>row.split(' '))
const natural=[0,2,4,5,7,9,11]
let shift=0, pitches=[], spell=[], chords={}
const transpose=n=>n+shift
const note=n=>spell[n%12],label=n=>note(n)+(Math.floor(n/12)-1)
function renderKeyboard(){
 keys.clear()
 $('keys').replaceChildren()
 const first=pitches[0]-(natural.includes(pitches[0]%12)?0:1)
 const last=pitches.at(-1)+(natural.includes(pitches.at(-1)%12)?0:1)
 const count=Array.from({length:last-first+1},(_,i)=>first+i).filter(n=>natural.includes(n%12)).length
 let whites=0
 for(let n=first;n<=last;n++){
  const k=document.createElement('button'), i=pitches.indexOf(n)
  if(natural.includes(n%12))whites++
  else{
   k.className='black'
   k.style.left='calc(5px + (100% - 10px) * '+(whites/count)+' - 2.25%)'
  }
  k.title=label(n)
  k.setAttribute('aria-label',label(n)+(i>=0?' shortcut '+letters[i]:''))
  k.innerHTML=note(n)+'<kbd>'+(i>=0?letters[i]:'&nbsp;')+'</kbd>'
  keys.set(n,k);bind(k,n);$('keys').append(k)
 }
}
function bind(k,n){k.onpointerdown=e=>{e.preventDefault();hit(n,k)};k.onclick=e=>{if(!e.detail)hit(n,k)}}
function flash(k){k.classList.add('down');clearTimeout(k.t);k.t=setTimeout(()=>k.classList.remove('down'),270)}
function tone(n,t,d,v,out){
 let f=440*2**((n-69)/12)
 for(let [h,a] of [[1,1],[2,.28],[3,.11],[4,.045]]){
 let o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f*h;let gain=g.gain;gain.setValueAtTime(0,t);gain.linearRampToValueAtTime(v*a,t+.009);gain.exponentialRampToValueAtTime(v*a*.25,t+d*.72);gain.exponentialRampToValueAtTime(.00001,t+d+.08);o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.1)}
}
const originalChords={
 A:['Am7',45,60,64,67],F:['Fmaj7',41,60,64,69],C:['Cadd9',48,62,64,67],G:['Gsus4',43,60,62,67],
 D:['Dm7',38,60,65,69],E:['Em7',40,62,67,71],B:['G',43,59,62,67],M:['Cmaj7',48,59,64,67]}
const degrees='CDEFGAB'
function nashville(name){
 const root=name.match(/^[A-G][♭♯]?/)[0]
 return (scales[$('key').selectedIndex].indexOf(root)+1)+name.slice(root.length)
}
function inKey(text){
 return text.replace(/\b(A3|C4|E4)\b/g,n=>label(transpose({A3:57,C4:60,E4:64}[n])))
 .replace('starting on A.', 'starting on '+note(transpose(57))+'.')
 .replace('ending on A, then C.', 'ending on '+note(transpose(57))+', then '+note(transpose(60))+'.')
 .replace('The C just','The '+note(transpose(60))+' just')
}
function setKey(index){
 const scale=scales[index], oldShift=shift
 shift=index>6?index-12:index
 call=call.map(n=>n-oldShift+shift)
 spell=(scale.some(n=>n.includes('♭'))?'C D♭ D E♭ E F G♭ G A♭ A B♭ B':'C C♯ D D♯ E F F♯ G G♯ A A♯ B').split(' ')
 natural.forEach((pitch,i)=>spell[(pitch+index)%12]=scale[i])
 pitches=[48,50,52,53,55,57,59,60,62,64,65,67,69,71].map(transpose)
 for(const [id,[name,...tones]] of Object.entries(originalChords)){
  chords[id]=[scale[degrees.indexOf(name[0])]+name.slice(1), ...tones.map(transpose)]
 }
 $('reference').textContent=scale[0]+' = 1'
 $('numbersHelp').textContent='Nashville numbers use '+scale[0]+' major as the reference. '+scale.map((n,i)=>n+' = '+(i+1)).join(', ')+'. The chord quality stays the same. '+chords.A[0]+' is 6m7 and '+chords.F[0]+' is 4maj7.'
 $('earStart').textContent=label(transpose(57))
 $('feedback').textContent=''
 renderKeyboard();showChart();showStep()
}
scales.forEach(([major,,,,,minor],index)=>{
 const option=document.createElement('option')
 option.value=index;option.textContent=minor+' minor / '+major+' major'
 $('key').append(option)
})
$('key').onchange=()=>reset(()=>setKey($('key').selectedIndex))
const presets=[['Night Bus','AFCG','AFME','ADFG','AFDG'],['Daybreak','CFAG','CFDA','MFAF','CBFA'],['Undercurrent','DEAF','ADEG','DFAE','EAFG']]
// Each exercise pairs a playing instruction with a listening goal.
const modes=[
 ['Motif','Build a hook',
  ['Copy a two-bar idea','Listen for two bars. When “Your turn” appears, play A3 on 1, C4 halfway between 2 and 3, then E4 on 3. Repeat in the next bar. Leave beat 4 silent.','The C just before beat 3 gives the phrase its bounce. Try to make that timing feel the same both times.'],
  ['Change the ending','Echo the two bars. Keep the rhythm and the first five notes. For the last note, choose a different chord tone from the final chord.','A familiar beginning makes a small change stand out. Listen for which ending sounds most settled.'],
  ['Move the rhythm','Count “1 and 2 and 3 and 4 and”. In both answer bars, play A3 on the “and” after 1, C4 on 3 and E4 on the “and” after 3.','The melody is the same as exercise 1, shifted half a beat later. Notice how it sits against the kick drum.'],
  ['Make space','In each answer bar play A3 on 1 and E4 on 3. Leave out C4. Keep counting through the rests.','Removing a note lets you hear the drums between your notes. Can you still recognise the original idea?']],
 ['Target','Follow the chords',
  ['Find a landing note','Play the lowest chord tone shown for your right hand on beat 1 of each bar. Hold it for four beats. Let the backing play the bass.','Each note belongs to the chord underneath it. Hear how even a repeated note can sound different when the bass moves.'],
  ['Move as little as possible','Start on the chord tone closest to E4. On beat 1 of each new bar, play the nearest chord tone. Keep the same note if it belongs to both chords.','Small steps connect the chords into a smooth melody. This is called voice leading.'],
  ['Create tension, then resolve it','Find the leftmost note of the next right-hand chord. On beat 4, play the next note up in the selected scale. On beat 1, step down to the target.','The first note leads your ear towards the next one. Listen for the release when the chord and your target arrive together.'],
  ['Arrive early','Look one chord ahead. Play its first right-hand note halfway between beat 4 and the next beat 1. Hold it across the chord change.','Playing early creates forward motion. Listen for the backing catching up to your melody.']],
 ['Hands','Play with both hands',
  ['Separate the hands','On your piano, play the chart’s bass note with your left hand on beat 1. Tap E4 with your right hand on 2 and 4. Repeat with the next bass note.','The app leaves out the bass and chord attacks here. Keeping one right-hand note steady lets you focus on moving the left hand in time.'],
  ['Add the chord','Play the bass on beat 1. On beat 2, play the three right-hand notes together. Rest on 3 and 4 while you find the next shape. Open Fingerings for help.','Separating bass and chord gives you time to plan the next hand position. Listen for two clean attacks.'],
  ['Play between beats','Keep the bass on 1. Count “1 and 2 and 3 and 4 and”. Play the right-hand chord on the “and” after 2, then rest.','The left hand marks the pulse while the right hand plays between beats. Listen for a short gap before beat 3.'],
  ['Give each hand a turn','Play the bass on 1 and 3. With your right hand, play one chord tone on 2 and another on 4. Repeat the rhythm as the chord changes.','A reliable left hand gives you room to invent a melody. Aim for an even bass pulse while your right hand changes notes.']],
 ['Ear','Find it by ear',
  ['Match three notes','Listen to three notes starting on A3. Sing them back. At “Your turn”, play them in order, starting on A. Repeat the same phrase until you can match it.','A known first note gives you a reference for the next jump. The score checks pitch in order, in any octave. Timing is up to you.'],
  ['Hear the ending first','During the example, listen for the last note. Sing it during the gap. When it’s your turn, play all three notes and compare the last one with what you sang.','Singing before playing helps you predict a sound before your fingers search for it.'],
  ['Follow the jumps','Listen for whether each jump goes up or down. Say the two directions aloud, then start on A3 and play the three notes without looking at the screen.','Direction narrows the choices. If the direction is right but the note is wrong, try a smaller or larger jump next time.'],
  ['Write an answer','Copy the three notes when it’s your turn. Add one note of your own before the loop restarts. Try ending on A, then C. Only the first three notes are scored.','Keeping the first three notes fixed lets you hear how your own ending changes the character of the phrase.']],
 ['Free','Make a sketch',
  ['Record a short idea','Press Record. Pick two chord tones, make up a rhythm and repeat it over the next chord. Change one note each time around. Stop and play back the take.','Listen for the part you could sing back. Use that as the starting point for your next take.']]]
let mode=0,seq='AFCG',speed=120,ctx,parts,stream,kit,rec,run=false,id=0,timer,outputs,next,count,bar=0,answer=[],phrase=[],accept=false,steps=modes.map(()=>0)
const sample=fetch('house.wav').then(r=>r.arrayBuffer()).catch(()=>null)
function showChart(){
 $('chart').innerHTML=[...seq].map(c=>{let [name,b,...ns]=chords[c];return '<div class="bar">'+name+' <small class="degree">'+nashville(name)+'</small><span><strong>'+label(b)+'</strong> · '+ns.map(note).join(' ')+'</span><div class="beats">'+('<i></i>'.repeat(4))+'</div></div>'}).join('')
 $('fingerList').innerHTML=[...seq].map(c=>{let [name,b,x,y,z]=chords[c];return '<p><b>'+name+' · '+nashville(name)+'</b>　LH '+label(b)+'<br>RH　'+label(x)+' (1)　'+label(y)+' ('+(y-x<4?2:3)+')　'+label(z)+' (5)</p>'}).join('')
 highlight(0)
}
function highlight(i){
 bar=i;let ns=chords[seq[i]].slice(2)
 keys.forEach((k,n)=>k.classList.toggle('target',mode!==3&&ns.includes(n)))
 $('notes').textContent=mode===3?inKey('Ear training · start on A3'):'RH '+ns.map(label).join(' · ')
 Array.from($('chart').children).forEach((k,j)=>k.classList.toggle('on',j===i))
}
function reset(fn){let playing=run;stop();fn();if(playing)start()}
function change(newSeq){reset(()=>{let [name,...list]=presets[$('mood').selectedIndex];$('song').textContent=name
 let options=list.filter(v=>v!==seq);seq=newSeq?options[Math.floor(Math.random()*options.length)]:list[0];showChart();showStep()})}
$('shuffle').onclick=()=>change(true);$('mood').onchange=()=>change(false)
function choose(i){mode=i;Array.from($('tabs').children).forEach((k,j)=>k.classList.toggle('selected',i===j))
 $('title').textContent=modes[i][1];showStep();$('action').textContent=i===3?'Reveal':'Fingerings';$('feedback').textContent='';highlight(0)}
modes.forEach(([name],i)=>{let k=document.createElement('button');k.innerHTML='<b>0'+(i+1)+'</b>'+name;k.onclick=()=>{if(i!==mode)reset(()=>choose(i))};$('tabs').append(k)})
function showStep(){
 const index=steps[mode], total=modes[mode].length-2
 $('steps').hidden=total<2
 $('position').textContent=(index+1)+' of '+total
 $('prev').disabled=index===0
 $('nextStep').disabled=index===total-1
 $('newCall').hidden=mode!==3
 const [title,task,why]=modes[mode][index+2]
 $('title').textContent=title
 $('instruction').textContent=inKey(task)
 $('why').textContent=inKey(why)
 const targets=[...seq].map(c=>chords[c][2])
 const above=n=>pitches[pitches.indexOf(n)+1]
 const example=mode===1?[
  'This loop · '+targets.map(label).join(' → '),
  'Try starting on '+label(chords[seq[0]].slice(2).reduce((a,b)=>Math.abs(a-transpose(64))<=Math.abs(b-transpose(64))?a:b)),
  'Bars 1 → 2 · '+label(above(targets[1]))+' on 4 → '+label(targets[1])+' on 1',
  'Bars 1 → 2 · play '+label(targets[1])+' on the “and” after 4'
 ][index]:mode===2?'Left hand · '+[...seq].map(c=>label(chords[c][1])).join(' → '):mode===3?'Use Reveal to check the notes. Choose New phrase when ready.':mode===0?'Bars 1–2 · Listen　 /　 Bars 3–4 · Your turn':''
 $('example').textContent=example
 $('example').hidden=!example
}
function move(delta){
 const n=steps[mode]+delta
 if(n<0||n>=modes[mode].length-2)return
 reset(()=>{steps[mode]=n;showStep();$('feedback').textContent=''})
}
$('prev').onclick=()=>move(-1)
$('nextStep').onclick=()=>move(1)
$('newCall').onclick=()=>reset(()=>{call=makeCall(call);$('feedback').textContent='New phrase ready'})

$('action').onclick=()=>{if(mode!==3)return $('fingers').showModal()
 if(!phrase.length)return $('feedback').textContent='Press Play to hear the first phrase.'
 $('feedback').textContent='Phrase • '+phrase.map(label).join(' – ')}
function hit(n,k,v=.85){
 init();tone(n,ctx.currentTime,.85,.26*v,parts[3]);if(k)flash(k)
 if(mode===3){
 if(!accept||answer.length>=3)return
 answer.push(n)
 let correct=answer.map((a,i)=>a%12===phrase[i]%12)
 $('feedback').textContent=answer.map((a,i)=>label(a)+(correct[i]?' ✓':' ×')).join('　')+(answer.length===3?'　'+correct.filter(Boolean).length+'/3 pitches · '+phrase.map(note).join(' '):'')
 }else{
 let [name,b,...ns]=chords[seq[bar]]
 $('feedback').textContent=label(n)+'　·　'+(n%12===b%12?'Root of ':ns.some(x=>x%12===n%12)?'Chord tone in ':'Colour or passing note over ')+name
 }}
document.addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||document.querySelector('dialog[open]')||['SELECT','INPUT'].includes(e.target.tagName))return
 let i=letters.indexOf(e.key.toUpperCase());if(i>=0)hit(pitches[i],keys.get(pitches[i]))})
$('midi').onclick=async()=>{
 try{init();if(!navigator.requestMIDIAccess)throw Error()
 let midi=await navigator.requestMIDIAccess()
 function connect(){let inputs=[...midi.inputs.values()]
 $('device').textContent=inputs.length?'MIDI · '+inputs.map(p=>p.name).join(', '):'Waiting for a MIDI keyboard…'
 for(let p of inputs)p.onmidimessage=({data:[status,n,v]})=>{if((status&240)===144&&v)hit(n,keys.get(n),v/127)}}
 midi.onstatechange=connect;connect();$('midi').textContent='MIDI enabled'
 }catch{$('device').textContent='MIDI unavailable. Open the site directly in Chrome or Edge and allow MIDI access, or use the on-screen keys.'}}
const volumes=[.58,.52,.65,.84,.33,.48]
;['Drums','Chords','Bass','Your piano','Count-in','Pad'].forEach((name,i)=>{let l=document.createElement('label');l.innerHTML=name+'<input aria-label="'+name+'" type=range min=0 max=100 value='+Math.round(volumes[i]*100)+'>';l.lastChild.oninput=e=>{volumes[i]=e.target.value/100;if(ctx)parts[i].gain.setTargetAtTime(volumes[i],ctx.currentTime,.02)};$('sliders').append(l)})
function init(){
 if(!ctx){ctx=new AudioContext();const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-12;limiter.connect(ctx.destination);stream=ctx.createMediaStreamDestination();limiter.connect(stream);parts=volumes.map(v=>{let g=ctx.createGain();g.gain.value=v;g.connect(limiter);return g})}
 ctx.resume()
}
function pad(n,t,q){
 for(let offset of [-5,5]){let o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.detune.value=offset;o.frequency.value=440*2**((n-69)/12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.045,t+q);g.gain.linearRampToValueAtTime(.028,t+q*3.6);g.gain.linearRampToValueAtTime(0,t+q*4.6);o.connect(g);g.connect(outputs[5]);o.start(t);o.stop(t+q*4.7)}}
let take=0
function finish(){if(rec?.state==='recording')rec.stop();$('record').textContent='● Record';$('record').classList.remove('live')}
$('record').onclick=()=>{
 if(rec?.state==='recording')return finish()
 try{init();let r=rec=new MediaRecorder(stream.stream),chunks=[]
 r.ondataavailable=e=>chunks.push(e.data)
 r.onstop=()=>{let url=URL.createObjectURL(new Blob(chunks,{type:r.mimeType})),el=document.createElement('div');el.innerHTML='<audio controls src="'+url+'"></audio><a href="'+url+'" download="improv-'+(++take)+'.'+(r.mimeType.includes('mp4')?'mp4':r.mimeType.includes('ogg')?'ogg':'webm')+'">Save take '+take+'</a>';$('takes').prepend(el)}
 r.start();$('record').textContent='■ Finish';$('record').classList.add('live');if(!run)start()
 }catch{$('feedback').textContent='This browser cannot record the audio mix.'}}
function later(t,fn){let token=id;setTimeout(()=>{if(token===id)fn()},Math.max(0,(t-ctx.currentTime)*1000))}
let call=[]
function makeCall(previous){
 const options=[]
 for(const middle of [60,62,64,67].map(transpose)){
  for(const last of [57,60,62,64,67].map(transpose)){
   if(last!==middle && (middle!==previous[1]||last!==previous[2]))options.push([transpose(57),middle,last])
  }
 }
 return options[Math.floor(Math.random()*options.length)]
}
function schedule(b,t,q){
 if(b<0){tone(b===-4?88:81,t,.08,.38,outputs[4]);later(t,()=>$('cue').textContent='Count in · '+(b+5));return}
 let p=b%16,i=Math.floor(p/4),s=p%4,h=steps[mode]
 if(!p&&mode===3&&!call.length)call=makeCall([])
 let current=call
 later(t,()=>{
 if(!s)highlight(i)
 if(!p){phrase=current;answer=[];accept=false;if(mode===3)$('feedback').textContent=inKey('Listen · first note A3')}
 if(p===8&&mode===3){accept=true;if(!$('feedback').textContent.startsWith('Phrase'))$('feedback').textContent='Your turn · play three notes'}
 $('cue').textContent=(mode===3||mode===0?(p<8?'Listen':'Your turn'):'Bar '+(i+1))+' · '+(s+1)+'/4'
 document.querySelectorAll('.beats i').forEach((el,j)=>el.classList.toggle('lit',Math.floor(j/4)===i&&j<=p))
 })
 let [name,bass,...notes]=chords[seq[i]],src=ctx.createBufferSource()
 src.buffer=kit;src.playbackRate.value=speed/120;src.connect(outputs[0]);src.start(t,p*.5,.5)
 if(!s){
 if(mode!==2)tone(bass,t+q*.045,q*2.6,.225,outputs[2])
 for(let n of notes)pad(n,t,q)
 }
 if(s===2&&mode!==2)tone(bass,t+q*.5,q*1.24,.17,outputs[2])
 if(mode!==2&&(s===0||s===2||s===3&&i%2))notes.forEach((n,j)=>tone(n,t+q*(s===0?.02:.5)+j*.008,q*(s?.44:1.55),s?.054:.082,outputs[1]))
 if(mode===3&&[0,2,4].includes(p))tone(call[p/2],t,q*1.6,.39,outputs[3])
 if(mode===0){
 let pattern=[[0,57],[1.5,60],[2,64],[4,57],[5.5,60],[6,64]].map(([at,n])=>[at,transpose(n)])
 if(h===1)pattern[5][1]=chords[seq[1]][3]
 pattern.forEach(([at,n],j)=>{if(h===2)at+=.5;if(Math.floor(at)!==p||h===3&&j%3===1)return
 let when=t+q*(at-p);tone(n,when,q*.83,.29,outputs[3]);later(when,()=>flash(keys.get(n)))})}
}
function tick(){if(next<ctx.currentTime-.2)next=ctx.currentTime+.05;while(next<ctx.currentTime+.12){let q=60/speed;schedule(count++,next,q);next+=q}}
function stop(){run=false;id++;clearInterval(timer);finish();outputs?.forEach(g=>g.gain.setTargetAtTime(0,ctx.currentTime,.012));$('play').textContent='▶　Play';$('cue').textContent='Ready · 4 beats in';accept=false;phrase=[];highlight(0);document.querySelectorAll('.lit').forEach(k=>k.classList.remove('lit'))}
async function start(){
 init();run=true;let token=++id;$('play').textContent='■　Stop'
 try{if(!kit)kit=await ctx.decodeAudioData((await sample).slice(0));if(token!==id)return
 outputs=parts.map(p=>{let g=ctx.createGain();g.connect(p);return g});count=-4;next=ctx.currentTime+.06;tick();timer=setInterval(tick,25)
 }catch(e){stop();$('cue').textContent='Audio error · reload';console.error(e)}}
$('play').onclick=()=>run?stop():start()
function tempo(step){speed=Math.min(140,Math.max(110,speed+step));$('bpm').textContent=speed+' bpm'}
$('less').onclick=()=>tempo(-2);$('more').onclick=()=>tempo(2)
$('key').selectedIndex=0
setKey(0);choose(0)
