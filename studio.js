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
 const compact=window.innerWidth<600&&$('range').value!=='all'
 const start=compact?($('range').value==='low'?0:5):0
 const first=pitches[start]-(natural.includes(pitches[start]%12)?0:1)
 const end=compact?start+8:13
 const last=pitches[end]+(natural.includes(pitches[end]%12)?0:1)
 const count=Array.from({length:last-first+1},(_,i)=>first+i).filter(n=>natural.includes(n%12)).length
 let whites=0
 for(let n=first;n<=last;n++){
  const k=document.createElement('button'), i=pitches.indexOf(n)
  if(natural.includes(n%12))whites++
  else{
   k.className='black';k.style.width=(62/count)+'%'
   k.style.left='calc(5px + (100% - 10px) * '+(whites/count)+' - '+(31/count)+'%)'
  }
  k.title=label(n)
  k.setAttribute('aria-label',label(n)+(i>=0?' shortcut '+letters[i]:''))
  k.innerHTML=note(n)+'<kbd>'+(i>=0?letters[i]:'&nbsp;')+'</kbd>'
  keys.set(n,k);bind(k,n);$('keys').append(k)
 }
}
const touches=new Map()
function bind(k,n){
 k.dataset.pitch=n
 k.onpointerdown=e=>{
  e.preventDefault()
  k.setPointerCapture?.(e.pointerId)
  touches.set(e.pointerId,k)
  hit(n,k)
 }
 k.onpointermove=e=>{
  if(!touches.has(e.pointerId))return
  const over=document.elementFromPoint(e.clientX,e.clientY)?.closest('#keys button')
  if(over&&over!==touches.get(e.pointerId)){
   touches.set(e.pointerId,over)
   hit(Number(over.dataset.pitch),over)
  }
 }
 k.onlostpointercapture=k.onpointerup=k.onpointercancel=e=>touches.delete(e.pointerId)
 k.onclick=e=>{if(!e.detail)hit(n,k)}
}
function flash(k){if(!k)return;k.classList.add('down');clearTimeout(k.t);k.t=setTimeout(()=>k.classList.remove('down'),270)}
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
function setKey(index){
 const scale=scales[index]
 shift=index>6?index-12:index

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
const modes=[
 ['Motif','Copy a two-bar piano phrase','Change the final note of a two-bar phrase','Start a phrase half a beat late','Leave a rest between two notes'],
 ['Target','Land on a chord tone on beat 1','Connect chords with the smallest steps','Resolve a scale neighbour into a chord tone','Anticipate a chord change by half a beat'],
 ['Hands','Play moving bass under a repeated note','Play a right-hand chord after a bass note','Play offbeat chords over a steady bass','Alternate bass notes and melody'],
 ['Ear','Copy three pitches by ear','Sing the last pitch before playing','Identify the direction of two pitch jumps','Answer a three-note phrase with a fourth note'],
 ['Free','Record a two-note rhythm over four chords'],
 ['Voice leading','Connect right-hand chord shapes','Bring out the top melody'],
 ['Syncopation','Place sixteenths before the beat','Anticipate the bass in sixteenths'],
 ['Extensions','Build ninth chords from guide tones','Resolve ninths to thirds'],
 ['Inner voices','Move a middle voice and return','Accent a moving inner voice'],
 ['Independence','Play offbeats over root and fifth','Play four beats over a 3 + 3 + 2 bass'],
 ['Reharmonisation','Repeat a melody over new chords','Adapt a melody to new chords'],
 ['Composition','Develop a hook across 16 bars','Create a 16-bar breakdown and return']
]
let exercise,preview,previewTimer,revealed=false
const positions=new Map()
function identity(){return mode+'-'+steps[mode]}
function position(){return positions.get(identity())??0n}
let mode=0,seq='AFAF',speed=120,ctx,parts,stream,kit,rec,run=false,id=0,timer,outputs,next,count,bar=0,answer=[],phrase=[],accept=false,steps=modes.map(()=>0)
const sample=fetch('house.wav').then(r=>r.arrayBuffer()).catch(()=>null)
function showChart(){
 $('chart').innerHTML=[...seq].map(c=>{let [name,b,...ns]=chords[c];return '<div class="bar">'+name+' <small class="degree">'+nashville(name)+'</small><span><strong>'+label(b)+'</strong> '+ns.map(note).join(' ')+'</span><div class="beats">'+('<i></i>'.repeat(4))+'</div></div>'}).join('')
 $('fingerList').innerHTML=[...seq].map(c=>{let [name,b,x,y,z]=chords[c];return '<p><b>'+name+' · '+nashville(name)+'</b>　LH '+label(b)+'<br>RH　'+label(x)+' (1)　'+label(y)+' ('+(y-x<4?2:3)+')　'+label(z)+' (5)</p>'}).join('')
 highlight(0)
}
function highlight(i){
 bar=i;let ns=chords[seq[i]].slice(2)
 keys.forEach((k,n)=>k.classList.toggle('target',mode!==3&&ns.includes(n)))
 $('notes').textContent=mode===3?'Ear training · start on '+label(transpose(57)):'RH '+ns.map(label).join(' · ')
 Array.from($('chart').children).forEach((k,j)=>k.classList.toggle('on',j===i))
}
function reset(fn){let playing=run;stop();fn();if(playing)start()}
// Keep practice harmony and ear prompts separate from full progressions.
const banks={
 echo:[['AFAF','AMAM','FAFA'],['MAMA','FAFA','AMAM'],['DFDF','FDFD','EMEM']],
 colour:[['AFDM','ADFM'],['MFDA','MDAF'],['DAFM','DFAM']],
 compare:[['AFMD','MDAF'],['FADM','DMFA'],['DAFM','FMDA']]
}
const loops={}
function updateLoop(shuffle=false){
 const mood=$('mood').selectedIndex
 const family=mode===0||mode===3?'echo':mode===7||mode===8?'colour':mode===10?'compare':'full'
 const bucket=family+mood
 const list=family==='full'?presets[mood].slice(1):banks[family][mood]
 const other=list.filter(v=>v!==loops[bucket])
 seq=loops[bucket]=shuffle?other[Math.floor(Math.random()*other.length)]:(loops[bucket]||list[0])
 $('song').textContent=presets[mood][0]
 $('shuffle').textContent=family==='echo'?'↻ New pair':'↻ New chords'
 showChart()
}
function change(shuffle){reset(()=>{updateLoop(shuffle);showStep()})}
$('shuffle').onclick=()=>change(true);$('mood').onchange=()=>change(false)
function choose(i){
 mode=i;$('set').selectedIndex=i;updateLoop();showStep()
}
modes.forEach(([name],i)=>$('set').append(new Option(name,i)))
$('set').onchange=()=>reset(()=>choose($('set').selectedIndex))
$('level').onchange=()=>{endPreview();showStep()}
function showStep(){
 const index=steps[mode], number=position()
 const total=modes[mode].length-1
 $('title').textContent=modes[mode][index+1]
 $('exerciseCount').textContent='Exercise '+(index+1)+' of '+total
 $('prevExercise').disabled=index===0
 $('nextExercise').disabled=index===total-1
 const harmony=[...seq].map(c=>chords[c])
 exercise=makeExercise(mode,index,number,harmony,pitches)
 revealed=mode!==3&&$('level').selectedIndex===0
 $('position').textContent='Variation '+(number+1n)
 $('prev').disabled=number===0n
 $('instruction').textContent=exercise.task
 $('why').textContent=exercise.why
 $('example').textContent=$('level').selectedIndex===0?exercise.hint:''
 if($('level').selectedIndex===2&&mode!==3)$('instruction').textContent='Invent your own version of “'+$('title').textContent+'” over the chart. Record one pass, then compare it with the example.'
 $('feedback').textContent=''
 $('scoreTitle').textContent=exercise.bars===2?'Listen · bars 1–2':'Suggested part · '+exercise.bars+' bars'
 $('action').textContent=revealed?'Fingerings':'Reveal'
 showScore()
}
function showScore(){
 describeGenerator(mode,steps[mode],exercise,[...seq].map(c=>chords[c]),pitches)
 $('sheet').hidden=!revealed
 if(!revealed){$('score').replaceChildren();return}
 const music=writeScore(exercise,[...seq].map(c=>chords[c]),scales[$('key').selectedIndex][0])
 ABCJS.renderAbc('score',music,{responsive:'resize',staffwidth:exercise.bars===2||window.innerWidth<650?500:890,
  paddingtop:4,paddingbottom:4,paddingleft:10,paddingright:10,add_classes:true,
  foregroundColor:'#272336',format:{gchordfont:'Helvetica 15 bold'}})
 $('score').classList.toggle('short',exercise.bars===2)
 $('paper').scrollLeft=0
}
function move(delta){
 const n=position()+delta
 if(n<0n)return
 reset(()=>{positions.set(identity(),n);showStep()})
}
function moveExercise(delta){
 const index=steps[mode]+delta
 if(index<0||index>=modes[mode].length-1)return
 reset(()=>{steps[mode]=index;showStep()})
}
$('prevExercise').onclick=()=>moveExercise(-1)
$('nextExercise').onclick=()=>moveExercise(1)
$('prev').onclick=()=>move(-1n)
$('nextStep').onclick=()=>move(1n)
$('action').onclick=()=>{
 if(mode!==3&&revealed)return $('fingers').showModal()
 revealed=!revealed;showScore()
 $('action').textContent=revealed?(mode===3?'Hide score':'Fingerings'):'Reveal'
 $('feedback').textContent=revealed&&mode===3?'Phrase · '+exercise.events.map(e=>label(e.ns[0])).join(' – '):''
}
function endPreview(){
 clearTimeout(previewTimer)
 if(preview){preview.gain.setTargetAtTime(0,ctx.currentTime,.01);preview=null}
 $('hear').textContent='▶ Hear score'
}
$('hear').onclick=()=>{
 if(preview)return endPreview()
 if(run)stop()
 init();preview=ctx.createGain();preview.connect(parts[3])
 const q=60/speed,t=ctx.currentTime+.06
 $('hear').textContent='■ Stop score'
 for(const e of exercise.events)for(const n of e.ns){
  tone(n,t+e.at*q/2,e.len*q/2*.94,.26/Math.sqrt(e.ns.length),preview)
 }
 previewTimer=setTimeout(endPreview,exercise.bars*4*q*1000+180)
}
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
function schedule(b,t,q){
 if(b<0){tone(b===-4?88:81,t,.08,.38,outputs[4]);later(t,()=>$('cue').textContent='Count in · '+(b+5));return}
 let p=b%16,i=Math.floor(p/4),s=p%4,h=steps[mode]
 let current=mode===3?exercise.events.map(e=>e.ns[0]):[]
 later(t,()=>{
 if(!s)highlight(i)
 if(!p){phrase=current;answer=[];accept=false;if(mode===3&&!revealed)$('feedback').textContent='Listen · first note '+label(transpose(57))}
 if(p===8&&mode===3){accept=true;if(!revealed)$('feedback').textContent='Your turn · play three notes'}
 $('cue').textContent=(mode===3||mode===0?(p<8?'Listen':'Your turn'):'Bar '+(mode===11?Math.floor(b/4)%16+1:i+1))+' · '+(s+1)+'/4'
 document.querySelectorAll('.beats i').forEach((el,j)=>el.classList.toggle('lit',Math.floor(j/4)===i&&j<=p))
 })
 let [name,bass,...notes]=chords[seq[i]],src=ctx.createBufferSource()
 src.buffer=kit;src.playbackRate.value=speed/120;src.connect(outputs[0]);src.start(t,p*.5,.5)
 if(!s){
 if(![2,5,6,7,8,9,10].includes(mode))tone(bass,t+q*.045,q*2.6,.225,outputs[2])
 for(let n of notes)pad(n,t,q)
 }
 if(s===2&&![2,5,6,7,8,9,10].includes(mode))tone(bass,t+q*.5,q*1.24,.17,outputs[2])
 if(![2,5,6,7,8,9,10].includes(mode)&&(s===0||s===2||s===3&&i%2))notes.forEach((n,j)=>tone(n,t+q*(s===0?.02:.5)+j*.008,q*(s?.44:1.55),s?.054:.082,outputs[1]))
 if(mode===0||mode===3){
  for(const e of exercise.events){
   if(Math.floor(e.at/2)!==p)continue
   const when=t+(e.at%2)*q/2,n=e.ns[0]
   tone(n,when,e.len*q/2*.94,mode===3?.39:.29,outputs[3])
   if(mode===0)later(when,()=>flash(keys.get(n)))
  }
 }
}
function tick(){if(next<ctx.currentTime-.2)next=ctx.currentTime+.05;while(next<ctx.currentTime+.12){let q=60/speed;schedule(count++,next,q);next+=q}}
function stop(){endPreview();run=false;id++;clearInterval(timer);finish();outputs?.forEach(g=>g.gain.setTargetAtTime(0,ctx.currentTime,.012));$('play').textContent='▶　Play';$('cue').textContent='Ready · 4 beats in';accept=false;phrase=[];highlight(0);document.querySelectorAll('.lit').forEach(k=>k.classList.remove('lit'))}
async function start(){
 endPreview();init();run=true;let token=++id;$('play').textContent='■　Stop'
 try{if(!kit)kit=await ctx.decodeAudioData((await sample).slice(0));if(token!==id)return
 outputs=parts.map(p=>{let g=ctx.createGain();g.connect(p);return g});count=-4;next=ctx.currentTime+.06;tick();timer=setInterval(tick,25)
 }catch(e){stop();$('cue').textContent='Audio error · reload';console.error(e)}}
$('play').onclick=()=>run?stop():start()
function tempo(step){speed=Math.min(140,Math.max(60,speed+step));$('bpm').textContent=speed+' bpm'}
$('less').onclick=()=>tempo(-2);$('more').onclick=()=>tempo(2)
$('key').selectedIndex=0
setKey(0);choose(0)

function fitKeys(){renderKeyboard();highlight(bar)}
$('range').onchange=fitKeys
window.matchMedia?.('(max-width:599px)').addEventListener?.('change',fitKeys)
window.matchMedia?.('(max-width:649px)').addEventListener?.('change',showScore)
