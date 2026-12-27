const $=id=>document.getElementById(id), names='CDEFGABCDEFGAB', pitches=[48,50,52,53,55,57,59,60,62,64,65,67,69,71], letters='ASDFGHJKL;\'ZXV', white=[]
const lessons=[
['One note','Find the pulse',[5],'Play A with your right thumb. Copy the rhythm, then leave out the last tap. Keep counting through the silence.',[[0,5],[1,5],[2.5,5],[4,5],[6,5]]],
['Two notes','Change the ending',[5,7],'Use your thumb on A and middle finger on C. Repeat the rhythm you hear, but finish on A. Try it again ending on C.',[[0,5],[1.5,7],[2,5],[4,5],[5.5,7],[6,7]]],
['Three notes','Ask a question',[5,7,9],'Play A, C and E with fingers 1, 3 and 5. Hear how the example climbs? Answer by coming back down. Leave a beat of silence.',[[0,5],[1,7],[2,9],[4.5,5],[5,7],[6,9]]],
['Five notes','Make it yours',[5,7,8,9,11],'Pick three of the highlighted notes. Play a short idea, pause, then repeat it with one change. Try landing on A or C.',[[0,7],[.5,8],[1,9],[2.5,11],[4,7],[4.5,8],[5,9],[6,7]]]]
let lesson=0,speed=72,ctx,drums,run=false,generation=0,master,parts=[],timer,beat,next,loading=false
const sample=fetch('pocket.wav').then(r=>r.arrayBuffer()).catch(()=>null)
for(let i=0;i<14;i++){
 let k=document.createElement('button');k.innerHTML=names[i]+'<kbd>'+letters[i]+'</kbd>';k.title=names[i]+(i<7?3:4);white.push(k);$('keys').append(k)
 bind(k,pitches[i])
 if(pitches[i+1]-pitches[i]==2){let b=document.createElement('button');b.className='black';b.style.left='calc(5px + (100% - 10px) * '+((i+1)/14)+' - 2.25%)';b.setAttribute('aria-label',k.title+' sharp');$('keys').append(b);bind(b,pitches[i]+1)}
}
function bind(k,n){k.onpointerdown=e=>{e.preventDefault();hit(n,k)};k.onclick=e=>{if(!e.detail)hit(n,k)}}
function flash(k){k.classList.add('down');clearTimeout(k.t);k.t=setTimeout(()=>k.classList.remove('down'),270)}
function hit(n,k){init();tone(n,ctx.currentTime,.86,.23,parts[3]);flash(k)}
document.addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||document.querySelector('dialog[open]')||e.target.tagName=='SELECT')return
let i=letters.indexOf(e.key.toUpperCase());if(i>=0)hit(pitches[i],white[i]);if(e.code=='Space'&&e.target.tagName!='BUTTON'){e.preventDefault();$('play').click()}})
const volumes=[.64,.72,.75,.85,.35]
;['Drums','Chords','Bass','Piano','Click'].forEach((name,i)=>{let l=document.createElement('label');l.innerHTML=name+'<input aria-label="'+name+'" type=range min=0 max=100 value='+Math.round(volumes[i]*100)+'>';l.lastChild.oninput=e=>{volumes[i]=e.target.value/100;if(ctx)parts[i].gain.setTargetAtTime(volumes[i],ctx.currentTime,.02)};$('sliders').append(l)})
function init(){
 if(!ctx){ctx=new AudioContext();const limiter=ctx.createDynamicsCompressor();limiter.connect(ctx.destination);parts=volumes.map(v=>{let g=ctx.createGain();g.gain.value=v;g.connect(limiter);return g})}
 ctx.resume()
}
function tone(n,t,d,v,out){
 let f=440*2**((n-69)/12)
 for(let [h,a] of [[1,1],[2,.28],[3,.11],[4,.045]]){
 let o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f*h;let gain=g.gain;gain.setValueAtTime(0,t);gain.linearRampToValueAtTime(v*a,t+.009);gain.exponentialRampToValueAtTime(v*a*.25,t+d*.72);gain.exponentialRampToValueAtTime(.00001,t+d+.08);o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.1)}
}
$('chart').innerHTML=['Am7','Fmaj7','Am7','Fmaj7'].map(x=>'<div class=bar>'+x+'<div class=beats><i></i>'.repeat(1)+'<i></i><i></i><i></i></div></div>').join('')
lessons.forEach(([name],i)=>{let b=document.createElement('button');b.innerHTML='<b>0'+(i+1)+'</b>'+name;b.onclick=()=>choose(i);$('tabs').append(b)})
function choose(i){
 lesson=i;let [,title,list,info]=lessons[i];$('title').textContent=title;$('instruction').textContent=$('mode').selectedIndex?['Tap A on beats 1 and 3. Move one tap a little later. Repeat the new rhythm for two bars.','Alternate A and C. Keep the rhythm the same for two bars, then change only the final note.','Climb from A to C to E. Pause, then answer by coming back down.'][i]||info:info
 white.forEach((k,j)=>k.classList.toggle('target',list.includes(j)))
 $('notes').textContent='Try '+list.map(j=>names[j]+(j<7?3:4)).join(' · ')
 Array.from($('tabs').children).forEach((k,j)=>k.classList.toggle('selected',i===j))
 if(run){stop();start()}
}
$('mode').onchange=()=>choose(lesson);choose(0)
function tempo(d){speed=Math.max(48,Math.min(104,speed+d));$('bpm').textContent=speed+' bpm'}
function paint(b){
 let pos=b%16
 $('cue').textContent=b<0?'Count in　'+(b+5):($('mode').selectedIndex?'Play freely':pos<8?'Listen':'Your turn')+'　·　Beat '+(pos%4+1)
 document.querySelectorAll('.bar').forEach((k,j)=>k.classList.toggle('on',b>=0&&j===Math.floor(pos/4)))
 document.querySelectorAll('i').forEach((k,j)=>k.classList.toggle('lit',b>=0&&j<=pos&&Math.floor(j/4)===Math.floor(pos/4)))
}
function later(t,fn){let id=generation;setTimeout(()=>{if(id===generation)fn()},Math.max(0,(t-ctx.currentTime)*1000))}
function schedule(b,t,q){
 later(t,()=>paint(b))
 if(b<0){tone(b===-4?88:81,t,.07,.4,master[4]);return}
 let p=b%16,sub=p%4,f=p%8>=4
 let s=ctx.createBufferSource();s.buffer=drums;s.playbackRate.value=speed/72
 let g=ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+.004);g.gain.setValueAtTime(1,t+q-.009);g.gain.linearRampToValueAtTime(0,t+q);s.connect(g);g.connect(master[0]);s.start(t,(b%12)*60/72,60/72)
 if(!sub||sub===2){
 let off=sub?.5*q:0
 ;(f?[48,52,57,60]:[48,52,55,57]).forEach((n,i)=>tone(n,t+off+i*.009,q*(sub?1.25:2.45),sub?.041:.078,master[1]))
 tone(f?41:45,t,q*(sub?1.1:1.9),.19,master[2])
 }
 if(!$('mode').selectedIndex)for(let [at,i] of lessons[lesson][4])if(Math.floor(at)===p){let time=t+(at-p)*q;tone(pitches[i],time,.86*q,.26,master[3]);later(time,()=>flash(white[i]))}
}
function tick(){if(ctx.currentTime-next>.2)next=ctx.currentTime+.04;while(next<ctx.currentTime+.13){let q=60/speed;schedule(beat++,next,q);next+=q}}
function stop(){run=false;generation++;clearInterval(timer);master.forEach(g=>g.gain.setTargetAtTime(0,ctx.currentTime,.012));$('play').textContent='▶　Play';paint(-1);$('cue').textContent='Ready · 4 beats in'}
async function start(){
 if(loading)return
 loading=true;init()
 try{if(!drums)drums=await ctx.decodeAudioData((await sample).slice(0))
 master=parts.map(p=>{let g=ctx.createGain();g.connect(p);return g});run=true;$('play').textContent='■　Stop';beat=-4;next=ctx.currentTime+.065;tick();timer=setInterval(tick,28)
 }catch(e){$('cue').textContent='Audio unavailable · reload page';console.error(e)}finally{loading=false}
}
$('play').onclick=()=>run?stop():start()
