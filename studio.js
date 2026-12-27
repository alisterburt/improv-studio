const $=id=>document.getElementById(id), names='CDEFGABCDEFGAB', pitches=[48,50,52,53,55,57,59,60,62,64,65,67,69,71], letters='ASDFGHJKL;\'ZXV', white=[]
for(let i=0;i<14;i++){
 let k=document.createElement('button');k.innerHTML=names[i]+'<kbd>'+letters[i]+'</kbd>';k.title=names[i]+(i<7?3:4);white.push(k);$('keys').append(k)
 bind(k,pitches[i])
 if(pitches[i+1]-pitches[i]==2){let b=document.createElement('button');b.className='black';b.style.left='calc(5px + (100% - 10px) * '+((i+1)/14)+' - 2.25%)';b.setAttribute('aria-label',k.title+' sharp');$('keys').append(b);bind(b,pitches[i]+1)}
}
function bind(k,n){k.onpointerdown=e=>{e.preventDefault();hit(n,k)};k.onclick=e=>{if(!e.detail)hit(n,k)}}
function flash(k){k.classList.add('down');clearTimeout(k.t);k.t=setTimeout(()=>k.classList.remove('down'),270)}
function tone(n,t,d,v,out){
 let f=440*2**((n-69)/12)
 for(let [h,a] of [[1,1],[2,.28],[3,.11],[4,.045]]){
 let o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f*h;let gain=g.gain;gain.setValueAtTime(0,t);gain.linearRampToValueAtTime(v*a,t+.009);gain.exponentialRampToValueAtTime(v*a*.25,t+d*.72);gain.exponentialRampToValueAtTime(.00001,t+d+.08);o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.1)}
}
const note=n=>'C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split(' ')[n%12],label=n=>note(n)+(Math.floor(n/12)-1)
const chords={
 A:['Am7',45,60,64,67],F:['Fmaj7',41,60,64,69],C:['Cadd9',48,62,64,67],G:['Gsus4',43,60,62,67],
 D:['Dm7',38,60,65,69],E:['Em7',40,62,67,71],B:['G',43,59,62,67],M:['Cmaj7',48,59,64,67]}
// Nashville numbers use C as 1, including progressions centred on its relative minor.
const degrees={C:1,D:2,E:3,F:4,G:5,A:6,B:7}
const nashville=name=>degrees[name[0]]+name.slice(1)
const presets=[['Night Bus','AFCG','AFME','ADFG','AFDG'],['Daybreak','CFAG','CFDA','MFAF','CBFA'],['Undercurrent','DEAF','ADEG','DFAE','EAFG']]
const modes=[
 ['Motif','Build a hook','Listen for two bars, then echo the rhythm on A, C and E. Let the last beat breathe.','Keep the rhythm. Change just the final note to a purple key.','Start the same idea half a beat later. Keep the gaps between notes.','Drop the middle note. Let the backing fill the space.'],
 ['Target','Land on the change','On beat 1 of each bar, play the lowest purple key. Listen for notes you can keep.','Choose the nearest purple key as the chord changes. Keep the movement small.','Play one white key above your target on beat 4. Resolve down on beat 1.','Anticipate each new chord by half a beat. Hold the note across the change.'],
 ['Hands','Free up your right hand','Play the bass note with your left hand on beat 1. Tap E with your right on beats 2 and 4.','Keep the bass steady. Play the three chart notes together on beat 2.','Move the right hand to the “and” after beat 2. Leave beat 4 empty.','Play the bass on beats 1 and 3. Answer with a two-note melody in your right hand.'],
 ['Ear','Find it by ear','The phrase starts on A3. Sing it back, then play it in bars 3 and 4. Any octave works.','Sing the last note before you touch a key. Then play all three notes.','Listen for the direction of each jump. Play the phrase without looking down.','Echo the three notes, then make up a fourth to finish the phrase.'],
 ['Free','Make a sketch','Play freely over the loop. Record a take when you find something worth keeping.']]
let mode=0,seq='AFCG',speed=120,ctx,parts,stream,kit,rec,run=false,id=0,timer,outputs,next,count,bar=0,answer=[],phrase=[],accept=false,steps=modes.map(()=>0)
const sample=fetch('house.wav').then(r=>r.arrayBuffer()).catch(()=>null)
function showChart(){
 $('chart').innerHTML=[...seq].map(c=>{let [name,b,...ns]=chords[c];return '<div class="bar">'+name+' <small class="degree">'+nashville(name)+'</small><span><strong>'+label(b)+'</strong> · '+ns.map(note).join(' ')+'</span><div class="beats">'+('<i></i>'.repeat(4))+'</div></div>'}).join('')
 $('fingerList').innerHTML=[...seq].map(c=>{let [name,b,x,y,z]=chords[c];return '<p><b>'+name+' · '+nashville(name)+'</b>　LH '+label(b)+'<br>RH　'+label(x)+' (1)　'+label(y)+' ('+(y-x<4?2:3)+')　'+label(z)+' (5)</p>'}).join('')
 highlight(0)
}
function highlight(i){
 bar=i;let ns=chords[seq[i]].slice(2)
 white.forEach((k,j)=>k.classList.toggle('target',mode!==3&&ns.includes(pitches[j])))
 $('notes').textContent=mode===3?'Ear training · start on A3':'RH '+ns.map(label).join(' · ')
 Array.from($('chart').children).forEach((k,j)=>k.classList.toggle('on',j===i))
}
function reset(fn){let playing=run;stop();fn();if(playing)start()}
function change(newSeq){reset(()=>{let [name,...list]=presets[$('mood').selectedIndex];$('song').textContent=name
 let options=list.filter(v=>v!==seq);seq=newSeq?options[Math.floor(Math.random()*options.length)]:list[0];showChart()})}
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
 $('instruction').textContent=modes[mode][index+2]
}
function move(delta){
 const n=steps[mode]+delta
 if(n<0||n>=modes[mode].length-2)return
 reset(()=>{steps[mode]=n;showStep();$('feedback').textContent=''})
}
$('prev').onclick=()=>move(-1)
$('nextStep').onclick=()=>move(1)
$('newCall').onclick=()=>reset(()=>{call=makeCall(call);$('feedback').textContent='New phrase ready'})
showChart();choose(0)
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
 let i=letters.indexOf(e.key.toUpperCase());if(i>=0)hit(pitches[i],white[i])})
$('midi').onclick=async()=>{
 try{init();if(!navigator.requestMIDIAccess)throw Error()
 let midi=await navigator.requestMIDIAccess()
 function connect(){let inputs=[...midi.inputs.values()]
 $('device').textContent=inputs.length?'MIDI · '+inputs.map(p=>p.name).join(', '):'Waiting for a MIDI keyboard…'
 for(let p of inputs)p.onmidimessage=({data:[status,n,v]})=>{if((status&240)===144&&v)hit(n,white[pitches.indexOf(n)],v/127)}}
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
 for(const middle of [60,62,64,67]){
  for(const last of [57,60,62,64,67]){
   if(last!==middle && (middle!==previous[1]||last!==previous[2]))options.push([57,middle,last])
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
 if(!p){phrase=current;answer=[];accept=false;if(mode===3)$('feedback').textContent='Listen · first note A3'}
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
 let pattern=[[0,57],[1.5,60],[2,64],[4,57],[5.5,60],[6,h===1?chords[seq[1]][3]:64]]
 pattern.forEach(([at,n],j)=>{if(h===2)at+=.5;if(Math.floor(at)!==p||h===3&&j%3===1)return
 let when=t+q*(at-p);tone(n,when,q*.83,.29,outputs[3]);later(when,()=>flash(white[pitches.indexOf(n)]))})}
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
