'use strict'

const DEV=false,slot='starling.bell8.'+(DEV?'test':'student'),ui=$('ui'),modal=$('modal'),names=['Rain Court','Lock Alley','Roll Call','The Extra Meal','Frost Bridge','One More Day','Paper Prison','Beat Nine','Lost Things','The Darkroom','Last Bus','Hold the Line'],villages={1:'River Market',4:'Hill Pharmacy',7:'Temple Fair',10:'Port Station'},species=['Lantern Eye','Bell Bat','Ink Wasp','Knot Shears','Scroll Crab','Seal Warden','Echo Finch','Reply Fox','Clock Mender'],tribes=['Banyan','House','Desk','Stove','Glacier','Clock','Shadow','Drum','Vault','Negative','Rail','Relay'],types=['Words','Translation tiles','Word gap','Pictures','Reading','Grammar gap','Listening','Dialogue','Meaning check'],items=['Rice ball','Star fruit','Hot soup','Hint charm'],cost=[25,45,65,35],desc=['+1 heart','+2 hearts','+3 hearts','English clue'],odd=['Key Eater','Chain Rat','Absence Heron','Empty Bowl','Ice Wolf','Ten Locks','Folded Mantis','Cymbal Cicada','Drawer Spider','Blank Frame','Iron Boar','Broken Line'],buttons=[],keys=new Set()

let S,mode='title',B,film,start,moving=false,typing,progress,advance,lock=false,ctx,muted=false,voice=true,song=-1,note=0,beat=0,fx,press,walkTarget,fast=false,lastMove=0

const F=()=>S.scenes[S.l]??={},L=()=>D.less[S.l],R=()=>D.story[S.l],path=()=>R().paths[F().route??1],mix=a=>{let b=a.slice();for(let i=b.length-1;i>0;i--){let j=Math.random()*(i+1)|0;[b[i],b[j]]=[b[j],b[i]]}return b},esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')

function fresh(){return {v:'Bell1',l:0,room:'lab',x:107,y:110,hp:6,coin:0,bag:[1,0,0,1],scenes:{},record:{},kills:0,spares:0,streak:0,errors:[],seen:{},passed:0,unlocked:[],stats:[0,0,0,0,0,0],steps:0,shield:52,bonds:{},checkpoint:null}}

function save(){try{localStorage.setItem(slot,JSON.stringify(S))}catch{$('status').textContent='Use Export to keep your progress.'}}

function act(label,fn,cls=''){let i=buttons.push(fn)-1;return '<button class="'+cls+'" data-act="'+i+'">'+label+'</button>'}

document.addEventListener('click',e=>{let n=e.target.closest('[data-act]');if(n&&n.isConnected&&!n.disabled)buttons[n.dataset.act]?.()})

function screen(s='',cls=''){$('release').hidden=mode!=='title';hush15();ui.className=cls;ui.innerHTML=s;reading.mark(ui);ui.scrollTop=0;$('stage').className=mode==='fight'?'battle':'';if(mode!=='map')$('hud').innerHTML='';$('where').textContent=mode==='title'||!S?'':S.room==='lab'?'PROLOGUE':String(globalGate(S.l)).padStart(2,'0')+' / '+(villages[S.l]&&S.room==='village'?villages[S.l]:names[S.l]);$('bag').disabled=!['map','fight'].includes(mode)}

function close(){hush15();modal.close();keys.clear()}

function popup(s){keys.clear();modal.innerHTML='<div class=row>'+reading.bar()+act('× Close',close,'right slim')+'</div><br>'+s;reading.mark(modal);reading.sync();if(!modal.open)modal.showModal();modal.scrollTop=0}

function snd(n){if(!muted&&!window.QA){let a=new Audio('sfx/'+n+'.wav');a.volume=.33;a.play().catch(()=>{})}}

function unlock(){if(!window.QA&&window.AudioContext){ctx??=new AudioContext();ctx.resume()}}

document.addEventListener('pointerdown',unlock)

function tone(h,d=.08,vol=.023,type='sine',delay=0){if(!ctx||muted)return;let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;o.type=type;o.frequency.value=h;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+d+.02)}

function music(id){if(id!==song){song=id;note=0;beat=0}}

setInterval(()=>{if(!ctx||muted||song<0||performance.now()<beat)return

 let boss=song>=80,bpm=boss?([132,144,164,150,138,172,158,168,154,146,176,166][song-80]||178):song>=60?153:102+song%17

 beat=performance.now()+30000/bpm

 let n=note++%64,a=n%16,r=146.83*2**((song%7+[0,-3,5,-5][n>>4])/12),scale=[0,2,4,7,9,12,14,16,19],f=r*2**(scale[(a*(song%4+1)+(a>>2)+song+Math.floor(Math.sin(a*song)*2)+9)%9]/12)

 if(a%4===0){tone(r/2,.4,.06,'triangle');tone(71,.13,.07);tone(786,.22,.009)}

 if(a%4===2)tone(131,.09,.035,'triangle')

 if((a+song)%5&& (boss||a%2===0||a===7)){tone(f*2,.24,.019,boss?'sawtooth':'triangle');tone(f*4,.2,.007,'sine',.026)}

 if(boss&&a%2===1)tone(2600,.035,.009,'square')},24)

function say(t){hush15();if(!voice||muted||!t||window.QA)return;let z=(t.match(/[一-鿿，。！？、]+/g)||[]).join('，');if(!z)return

 fx?.pause();window.speechSynthesis?.cancel();if(Market.sound[z]||D.audio?.[z]){fx=new Audio(Market.sound[z]?'market/'+Market.sound[z]+'.wav':'speech/'+D.audio[z]+'.wav');fx.play().catch(()=>{if(B?.q?.listen===t&&$('transcript'))$('transcript').parentElement.open=true});return}if(window.speechSynthesis){let u=new SpeechSynthesisUtterance(z);u.lang='zh-TW';u.rate=.83;speechSynthesis.speak(u)}}

$('audio').onclick=()=>{muted=!muted;$('audio').textContent=muted?'♪ Muted':'♪ Sound';if(muted){window.speechSynthesis?.cancel();fx?.pause()}}

function talk(lines,end=map,image=null){

 clearTimeout(typing);keys.clear();moving=false;walkTarget=null;let prev=mode

 if(image){film=image;start=tick;mode='film'}else if(mode!=='fight'&&mode!=='film')mode='talk'

 function step(){clearTimeout(typing);let l=lines.shift()

 if(!l){advance=null;end();return}

 let [who,t,img]=l;if(img){film=img;start=tick;mode='film'}

 let pos=0;advance=()=>{if(pos<t.length){clearTimeout(typing);pos=t.length;$('words').textContent=t;reading.mark($('words'))}else step()}

 screen('<small>'+esc(who)+'</small><div class=dialog id=words></div><div class=row>'+act('Continue　›',advance,'gold right')+'</div>')

 if(/[一-鿿]/.test(t))say(t)

 function type(){pos=fast||window.QA?t.length:pos+1;$('words').textContent=t.slice(0,pos);reading.mark($('words'));if(pos>=t.length)return;if(pos%3===0&&/[a-z]/i.test(t[pos-1]))tone(who==='Varr'?124:who==='Flint'?490:who==='Luna'?367:270,.03,.013,who==='Flint'?'square':'triangle')

 typing=setTimeout(type,/[.!?]/.test(t[pos-1])?180:t[pos-1]===','?90:27)}

 type()}

 step()}

function title(){selectChapter(false);mode='title';B=null;advance=null;clearTimeout(typing);music(1);let stored;try{stored=localStorage.getItem(slot)}catch{}

 screen('<small>星 語　 ✦　 CHAPTERS I + II</small><h1>Starling</h1><h3>THE 84TH NAME</h3>'+(stored?act('▶　Continue',()=>restore(JSON.parse(stored)),'gold'):'')+act('✦　New journey',()=>{if(stored&&!confirm('Replace the current autosave? Export it first to keep it.'))return;intro()},stored?'':'gold')+act('↥　Import save',()=>$('file').click())+act('Ⅱ　Market start',()=>beginMarket(false),'jade slim'),'cover')}

function intro(){selectChapter(false);S=fresh();music(2)

 talk([['Mom',"Hey, kiddo. Soup’s ready. Come straight home, okay?"],['Luna','Okay. One stop. A really short one.'],['Luna','Mr. Yao said to try it on a real person.'],['Luna','你好！'],['Cook','Hey! You remembered!'],['Neri','Wait. That one’s giving off a signal.'],['Control','Can you get close?'],['Neri','For once, yes.'],['Luna','Hey! My feet!','abduct'],['Cook','Grab my hand!'],['Luna','Mom!']],()=>{music(3);talk([['Luna','Where’s the noodle shop?'],['Neri','Somewhere below us.'],['Luna','How far below us?'],['Neri','You’ll need a telescope.'],['Luna','You kidnapped me.'],['Neri','Yes. I’m sorry. They sent me to find a Mandarin speaker.'],['Neri','We couldn’t get near the others. One lady called her kid in for dinner. We lost an engine.'],['Luna','I only know how to say hello.'],['Neri','How much damage could that do?'],['Luna','你好！'],['Bobo','Internal lock destroyed. Welcome to the Immortal Path Project.'],['Neri','Oh no. I caught Lesson One.'],['Luna','How do I get home?'],['Neri','I can’t get you there. Find Master Yao. Yes, your teacher. Get past the officers and take back all ten pieces of the route.'],['Luna','Then what?'],['Neri','Steal their ship. I’ve wanted to say that for years.']],map,[299,3])},'street')}

function door(i){if(S.unlocked.includes(i))return enter(i)

 const ask=()=>{popup('<h2>Classroom gate　'+globalGate(i)+'</h2><p>Ask Master Yao for this lesson’s code.</p><form id=pass><input id=code placeholder="XXXX-XXXX-XXXX" autocomplete=off maxlength=30><button class=gold>Unlock</button></form><p id=err></p>');$('code').focus()

 $('pass').onsubmit=async e=>{e.preventDefault();let val=$('code').value.toUpperCase().replace(/[-\s]/g,''),id=D.less[i].id,o=D.locks[id],form=$('pass')

 if(!crypto.subtle){$('err').textContent='Open index.html in Chrome or Edge.';return}

 let hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode([id,o.salt,val].join('|'))))].map(n=>n.toString(16).padStart(2,'0')).join('')

 if(!modal.open||form!==$('pass'))return

 if(hash!==o.digest){$('err').textContent='That code does not match lesson '+globalGate(i)+'.';return}

 close();snd('unlock');S.unlocked.push(i);enter(i)}}

 if(!market&&!i&&!S.asked){S.asked=true;S.run=true;S.runAt=tick;talk([['Neri','Wait! You need a code! Ask Master Yao. He knows everything.'],['Luna','Even where you parked?'],['Neri','Almost everything.']],()=>{map();ask()})}else ask()}

function enter(i){if(market)return marketEnter(i);if(i===0&&!S.tutorial){talk([['Neri','See that camera? If I let you walk out, they’ll seal the whole village.'],['Bobo','Hit the beam or cancel it. A correct answer breaks one link. Mistakes cost one heart.'],['Neri','Make it look real. Please.']],()=>fight('demo'),[299,3]);return}

 S.l=i;S.shield=40;S.steps=0;F();travel('road',271,212)

 if(!F().met){F().met=true;let a=[...echoReturn(),['Bobo',S.l?S.scenes[i-1]?.endingShot||names[i]:'Left at the bridge. Look for a little steel guy with a key.'],[R().name,R().intro]]

 if(i===5)a.push(['Girl','You came! Can I open it now?'],['Pip','Seven candles. Make a wish before midnight.']);if(!i)a.push(['Luna','He fixed my bag. Why did he run away when he saw the gate?'])

 if(i===8)a.push(['Luna','Neri signed my name on the transport slip. I’m going to find out why.'],['Neri','The first time I said no, they sent another pilot. I signed the next one. You deserve to know that.'])

 if(i===9)a.push(['Neri','That officer in the picture is Yao. He trained me to read the forms. Then he taught me where to hide a name.'])

 if(i===10)a.push(S.scenes[1]?.alive?['A-Li','Dad! Don’t bend your arms. I’ll hug you.']:['Brother','I brought Dad’s bowl. You still have a place at our table.'])

 if(i>0&&book16().choices[i-1]!=null)a.push(['Bobo',book16().choices[i-1]?'Your map fragment fits. Someone drew our route in advance.':'I packed two rice balls. I seem to have eaten the one with my name on it.'])
 talk(a,map,guardian())}}

function route(){return S.streak>=3?2:!S.kills&&S.spares?0:1}

function guardian(){return [302+Math.floor(S.l/4),S.l%4]}

function travel(room,x=156,y=129){walkers.clear();Object.assign(S,{room,x,y,face:-1,flip:false});safeArrival();map()}

function restore(data){if(data.v!=='Bell1'||!Number.isInteger(data.l)||!D.less[data.l]||!data.scenes||(!DEV&&data.simulated))return alert('Use a Starling Chapters I–II save from this edition.');S=data;selectChapter(S.chapter===2);prepareStats();if(market&&!S.layout23){S.layout23=true;for(let f of Object.values(S.scenes))if(f)for(let k of ['px','py','nx','ny','pway','gway','entry'])delete f[k]}if(market&&S.checkpoint?.[1]==='road'){let [l,r,x,y]=S.checkpoint;if(district[l]?.[14].some(([a,b,w,h])=>x>=a&&x<=a+w&&y>=b&&y<=b+h))S.checkpoint=[l,r,271,212]}
 if(market&&S.room==='dock')return boarding();S.errors=S.errors.filter(e=>!e.card?.follow&&!String(e.v).includes('✦'));S.stats[5]??=0;if(S.hp<=0){S.hp=6;S.shield=40}if(S.finished)return ending();safeArrival();map()}

function map(){clearTimeout(typing);mode='map';B=null;advance=null;moving=false;walkTarget=null;keys.clear();close();screen();music(S.l*4+{veil:6,road:4,tea:5,house:6,hall:7,village:58,lab:3}[S.room]);save();hud()}

function goal(){let f=F();if(S.room==='veil')return secrets15[soul().room][1];return S.room==='lab'?'Open the outer door':S.room==='village'?'Supplies • Next gate':S.room==='hall'?'Review • Milestone • Exit':S.room!=='road'?'Explore • Exit south':f.done?'Enter the north gate':f.guard?'Meet '+R().name:f.route==null?'Inspect the north gate':!f.odd&&S.l!==5?'Find '+odd[S.l]:!f.first?path()[1]:!f.second?path()[2]:'Return to the gate'}

function hud(){$('hud').innerHTML='<span><i class=meter>'+('♥'.repeat(S.hp)+'♡'.repeat(6-S.hp))+'</i>　'+S.coin+' 文</span><span>'+esc(goal())+'</span>';let a=closest();$('status').textContent=a?'E　'+a.title:'Journal • Map & supplies'}

function nodes(){let a=[],f=F(),p=path(),add=(k,x,y,title,goal=false,r=10)=>a.push({k,x,y,title,goal,r})

 if(S.room==='veil'){add('spirit',160,106,secrets15[soul().room][2],true);add('leave',35,151,'Return');return a}
 if(S.room==='lab'){add('alien',S.run?Math.min(223,150+Math.max(0,tick-(S.runAt??=tick))*2):150,85,'Neri');add('exit',260,86,'Outer door',true);return a}

 if(S.room==='road'){

 districtNodes(add,f,p)

 }else if(S.room==='tea'||S.room==='house'){let tea=S.room==='tea';add('side',102,78,tea?R().a[1]:R().b[1]);add('chat',215,96,'Tea guest');add('exit',157,163,'Street');if(tea)add('seat',48,121,'Save a seat');if(market)for(let j of (tea?[6,7]:[8]))if(!S.record[S.l+'w'+j])add('w'+j,j===7?252:65,151,types[j])}

 else{if(S.room==='hall'){add('post25',69,163,F().job25?'Post Office • Replay':'Post Office • +5',false,9);add('gallery21',111,164,'Pictures & Reading');add('milestone',245,149,'Milestone',false,11);add('radio16',195,154,'Radio');if(S.l>=2)add('arch',106,140,'Veil');add('star',67,117,'Star');add('stone',143,105,'Review');if(!market&&!S.l&&!S.sela)add('sela',209,127,'Sela');if(!f.extra&&(market?[2,5,8,11]:[2,5,6,11]).includes(S.l))add('pump',252,85,S.l===5?'Crack':'Signal',true)}

 else{add('store',74,112,'Shop');add('chat',158,96,'Residents');add('star',211,134,'Star')}

 add('back',23,145,'Back');add('next',294,137,'Exit',true)}

 return a}

const dist=(a,b=S)=>Math.hypot(a.x-b.x,a.y-b.y)

function closest(){return nodes().filter(a=>!['tree','police','guard'].includes(a.k)&&dist(a)<Math.max(32,a.r+10)).sort((a,b)=>dist(a)-dist(b))[0]}

function blocked(x,y){if(S.room==='road'&&wall(x,y))return true;if(['hall','village','veil'].includes(S.room)&&y<83)return true; if(x<11||y<32||x>(S.room==='road'?532:309)||y>(S.room==='road'?301:171))return true

 if(market&&['tea','house'].includes(S.room)&&(x<19||x>300))return true;if(['tea','house'].includes(S.room)&&x>119&&x<200&&y>71&&y<113)return true

 if(S.room==='lab'&&x<90&&y>66&&y<114)return true

 return nodes().some(a=>a.k==='milestone'?false:a.r>20?Math.abs(x-a.x)<a.r+3&&y>a.y-37&&y<a.y+5:Math.hypot(x-a.x,y-a.y)<a.r+2)}

function update(){if(mode!=='map'||modal.open||lock)return

 let f=F(),x=+keys.has('d')-keys.has('a'),y=+keys.has('s')-keys.has('w')

 if(walkTarget){let [tx,ty]=clickRoute()||[walkTarget.x,walkTarget.y];x=Math.sign(tx-S.x);y=Math.sign(ty-S.y);if(Math.abs(tx-S.x)<1.1)x=0;if(Math.abs(ty-S.y)<1.1)y=0;if(dist(walkTarget)<(walkTarget.k?Math.max(24,walkTarget.r+7):4)){let a=walkTarget;walkTarget=null;if(a.k)return interact(a);return}}

 moving=false

 if(x||y){let n=2/Math.hypot(x,y);S.face=y;if(x)S.flip=x<0

 if(x&&!blocked(S.x+x*n,S.y)){S.x+=x*n;moving=true}if(y&&!blocked(S.x,S.y+y*n)){S.y+=y*n;moving=true}

 if(moving&&S.room==='road'&&++S.steps%8===0&&--S.shield<=0&&!f.guard){let a=nodes().filter(a=>a.k.match(/^w\d/));S.shield=35+Math.floor(Math.random()*32);if(a.length)return fight(mix(a)[0].k)}

 if(!moving)walkTarget=null}

 if(S.room==='road')for(let a of nodes().filter(a=>a.k==='police'||a.k==='guard')){

 let g=a.k==='guard',n=dist(a),p=g?'g':'p';if(!g&&n>61&&!f.chase)continue

 if(n<16){keys.clear();return talk([[g?(market?marketKeeper():R().name):'Patrol',g?(f.adjust?'Who will bring those people home?':path()[4]):'Stop. Your badge is speaking with somebody else’s voice.'],['Luna',g?path()[5]:'That’s what I came to fix.']],()=>fight(g?'guard':'patrol'),g?guardian():[300,0])}

 if(!g)f.chase=true

 patrolStep(a,f,p)

 escapeNpc(f,a)}

 if(moving&&S.room==='road')arrive()

 if(mode==='map')hud()}

setInterval(update,32)



function interact(a=closest()){if(!a||mode!=='map'||modal.open)return

 let k=a.k,f=F(),r=R(),l=S.l,p=path();keys.clear();walkTarget=null

 if(k==='post25')return board25();if(k==='errand23')return errand23();if(f.traps?.[k])return trap21(k);if(k==='gallery21')return go21();if(/^w\d/.test(k))return fight(k)

 switch(k){

 case 'radio16':return studio16()
 case 'arch':return arch15()
 case 'spirit':return memory15()
 case 'leave':return travel('hall',128,149)
 case 'alien':return talk([['Neri','I can’t break the lock. Your teacher can. Ask Master Yao.']])

 case 'exit':return S.room==='lab'?door(0):travel('road',...(f.entry||[site(district[l][S.room==='tea'?0:1])[0],site(district[l][S.room==='tea'?0:1])[1]+13]))

 case 'tea':case 'house':f.entry=[a.x,a.y+13];return travel(k)

 case 'gate':

 if(f.done)return travel('hall',46,144)

 if(f.guard)return
 if(market)return marketGate()

 if(f.route==null){f.route=route();if(!market&&l===1&&f.route===2&&S.scenes[0]?.alive!==false)f.adjust=true;f.guardianId=r.name;save()

 let lines=!l?[['Pip','Wait! The key! Why do you two always forget the key?'],['Pip','Eighty-three names in the book. One scratched right through. Check that box by the square.']]:[['Bobo',r.intro],['Luna',path()[0]+'.']]

 if(!market&&l===1&&f.route===2&&S.scenes[0]?.alive!==false)f.adjust=true

 return talk(lines,()=>{map();if(!l)popup('<h2>'+path()[0]+'</h2>Follow the jade marker. The Key Eater is southwest of the gate.')})}

 if(f.second){f.gway=[];f.guard=true;f.gx=272;f.gy=72;f.chase=false;save()

 let lines=[[r.name,r.why],['Bobo','The red thread is Varr’s order. It moves their hands.']]

 if(!l)lines=[['Luna','You hid the key yourself. Why?'],['Flint',r.why],['Bobo','Varr changed “walk every child home” to “take every child to the tower.” Flint hid the key to buy one more day.'],['Flint','Left hand. Hold on.']]

 if(f.adjust)lines=[['Nest','The gate camera showed me the street. Who will bring those people home?']]

 return talk(lines,map,l?guardian():298)}

 return talk([['Bobo',goal()+'. Follow the green arrow.']])

 case 'friend':return market?talk([['Bobo',F().done?F().endingShot:R().chat[0]],['Luna',F().done?R().hook:R().chat[1]]]):companion()

 case 'memory':return playSeal()

 case 'mark':return fight('odd')

 case 'one':case 'two':return market?marketPuzzle(k):puzzle(k)

 case 'clue':{

 let h=['Repair Flint’s spring','Collect Neri’s signature','Read the evacuation schedule'][f.route]

 return popup('<h2>'+h+'</h2>'+act(h,()=>{close();f.bonus=true;S.bonds[['repair','forms','bus'][f.route]]=true;save();talk([['Bobo',['Keep the spring tight. One day he may have to move very fast.','Neri signed the transfer slip himself.','Varr sent the children down first. The school wasn’t empty.'][f.route]]])},'gold'))}

 case 'loot':return loot21()

 case 'store':return market?shop():detour16(l)

 case 'chat':return talk([['Tea guest',S.room==='village'?(f.alive?r.name+' came through here and ordered tea. Two cups.':'We left a cup out for '+r.name+'. It’s cold now.'):r.chat[0]],['Luna',r.chat[1]],['Tea guest',['They say Master Yao once sent an entire fleet home with one sentence. I’d settle for getting my teapot back.','That tower records a voice every time somebody answers. Don’t tell it who’s home.','A-Li used to save that seat for the last child off the bus.'][l%3]]])

 case 'seat':S.bonds.seat=true;save();return talk([['Luna','Keep this chair for the last one home.'],['Tea guest','I’ll keep the kettle warm.']])

 case 'side':{let n=S.room==='tea'?'a':'b',s=r[n];if(f[n])return talk([[s[1],s[2]]])

 return talk([[s[1],s[0]],['Bobo',side[l][n==='a'?0:1]]],()=>{map();popup('<h2>'+s[1]+'</h2>'+s[0]+'<p>'+side[l][n==='a'?0:1]+'</p>'+act('Help • 2 cards',()=>{close();fight(n)},'gold'))})}

 case 'star':S.checkpoint=[l,S.room,S.x,S.y];S.hp=6;save();snd('bond');if(!market&&l===5&&dream16())return;return talk([['Bobo','Full hearts. This is where I’ll find you if you fall.']])

 case 'milestone':return milestone()
 case 'stone':return study()

 case 'sela':return talk([['Sela','I’m Sela. From Luojin. They took me off a ship and made me work in the engine room.'],['Luna','How did you get out?'],['Sela','Through a pipe. Don’t recommend it. No tools. No weapon. Teach me what you did with those words?'],['Luna','I started today.'],['Sela','Great. You remember what it’s like to know nothing.']],()=>fight('sela'),[300,1])

 case 'back':return S.room==='hall'?travel('road',272,100):travel('hall',263,141)

 case 'pump':return extra()

 case 'next':if(!f.extra&&(market?[2,5,8,11]:[2,5,6,11]).includes(l))return extra()

 if(S.room==='hall'&&villages[l])return travel('village')

 if(l===11)return ending()

 return door(l+1)

 }}

const side=[['Recover Pip’s name tag.','Three guests. 三個人 means three people. Set out three cups.'],['Fit short chopsticks for Dad.','Find the two patched coats.'],['Deliver the bowl.','Sort breakfast. 牛奶 is milk.'],['Taste the soup.','Compare hot and cold drinks. 熱 means hot.'],['Match the lunch boxes.','Pick a birthday gift. 禮物 means gift.'],['Find today’s birthday card.','Draw a snowman. 手 means hand.'],['Finish the missing smile.','Spot a dancer. 跳舞 means dance.'],['Practice a turn.','Find the sticks. 下面 means underneath.'],['Mend the bag and hand over the full register.','Look left. 左邊 is the left side.'],['Develop the shop photo.','Plan a ride. 校車 means school bus.'],['Tie the wedding flowers.','Dial the station. 請問 is a polite opener.'],['Send a safe message.','Record your introduction.']]

function puzzle(k){let f=F(),p=path(),i=k==='one'?1:2

 let theme=[['Release','Trace','Lift'],['Stamp','Compare','File'],['Reverse','Cut','Ground']][f.route],j=(S.l+i)%3,ans=theme[j]

 let special=S.l===0?(f.route===0?['F L I N T','T N I L F','F I N L T']:f.route===1?['84','83','82']:['3 • 2 • 1','1 • 2 • 3','2 • 1 • 3']):null

 let opts=special||theme,target=special?special[i===1?0:0]:ans

 let clue=special?['Copy his name from the left claw. FLINT.','83 entries, then a blank. Which number is missing?','The leads run 1 • 2 • 3. Reverse them.'][f.route]:'Instruction '+i+' / 2　'+target+' the marked part.'

 let order=special&&i===2?[p[1],p[2],'Gate']:opts

 if(special&&i===2){target=p[2];clue='What comes after '+p[1]+'? Follow the second marker.'}

 if(S.l){

 let set=D.riddles[S.l-1].slice((i-1)*4,i*4)

 clue=set.shift();order=set;target=set[0]

 }

 popup('<h2>'+p[0]+'</h2><p>'+p[1]+' → '+p[2]+'</p><p>'+clue+'</p><div class=row>'+mix(order).map(v=>act(v,()=>{if(v!==target)return trap21(k);close();snd('unlock');f[i===1?'first':'second']=true;f.evidence=p[i];if(S.l===10&&f.route===0&&i===2)S.bonds.consent=true;save();beatScene(i)})).join('')+'</div>')}

function extra(){if(market)return extra2();let l=S.l,f=F()

 if(f.extra)return

 let lines=l===2?[['Varr','Hey! Who are you? Who let you in here?'],['Luna','I came through the front door.'],['Varr','I put THREE guards on that door!'],['Luna','你好。'],['Varr','Don’t say that.'],['Luna','It’s just hello.'],['Varr','Shut up and DIE!']]:l===6?[['Varr','Which door did you use this time?'],['Luna','I drew my own.'],['Mom','Soup’s ready. Come straight home, okay?'],['Varr','One step. That’s all it takes.'],['Luna','What kind of soup?']]:l===5?[['Luna','That’s not the clock.'],['Bobo','Eight arms. Two locks. Ten ways out.'],['Luna','I only need one!']]:[['Radio','Last bus to the harbor. Boarding is voluntary.'],['Varr','Tell me where you live. I’ll take the whole fleet there myself.'],['Luna','You don’t even know how to answer a phone.'],['Varr','I have six hands.'],['Luna','And you still hang up on people.']]

 if(l===2){if(f.route===1)lines.unshift(['Bobo','The false register worked. Varr took the stairs to the roof.']);if(f.route===2)lines.unshift(['Varr','Get the children downstairs. I’ll take the girl with the red scarf.']);let a=S.scenes[0]?.alive;if(a===true&&f.route===0)lines.push(S.bonds.repair?['Flint','I can hold it for one more step.']:['Luna','The spare key! I can block his blade with the school door.']);else if(a===false)lines.push(['Bobo','A recording of a broken claw. It’s still trying to open the door.'])}

 if(l===6&&S.sela==='taught')lines.unshift(['Sela','一起！'],['Luna','You remembered!'])

 if(l===11&&S.scenes[10]?.alive&&f.alive&&S.bonds.flowers)lines.unshift(['Ting','Will you make one more trip? This time I’m asking.'],['Wheel','Ask the passengers first.'])

 if(l!==5&&Object.values(S.record).includes('spared')&&Object.keys(S.record).some(k=>k.includes('w')&&S.record[k]==='spared'))lines.unshift(['Bobo','See that little light on your sleeve? Someone you spared followed us here.'])
 snd('impact');talk(lines,()=>fight(l===5?'tide':'varr'),l===5?[306,1]:[308,l===2?0:l===(market?8:6)?1:2])}

function ending(){if(market)return marketEnding();S.finished=true;S.passed=12;save();mode='film';film=297;start=tick;music(55)

 screen('<small>CHAPTER I　 /　 12 OF 12</small><h2>The first call home</h2><p>'+['The village sings on an open line.','Ten seconds on a real line. Enough to tell Mom you’re safe.','The last shelter goes silent.'][F().route??1]+' One of ten coordinates recovered. Pip holds out a ticket in your name. It was used yesterday.</p><div class=row>'+act('Board for Chapter II',()=>beginMarket(true),'gold')+act('Export save',download)+act('Return to the hall',()=>{S.finished=false;travel('hall')})+act('Title',title)+'</div>')}

function drawCard(id,t){
 const pool=id==='tide'?D.tide.filter(q=>q.type===t):D.Q[S.l].filter(q=>q.pool===id&&(t==null||q.type===t))
 if(!pool.length)throw Error('missing '+id+' '+t)
 const key=S.l+id+(t??'all'),ids=new Set(pool.map(q=>q.id))
 let seen=(S.seen[key]||[]).filter(x=>ids.has(x))
 let trail=S.recent14??=[],fresh=pool.filter(q=>!seen.includes(q.id))
 if(!fresh.length){seen=[];fresh=pool}
 function tags(q){
  const a=q.accepted[0],p=q.prompt||'',scene=(p||q.pic||q.h).replace(/[，。！？＿_ .?!]/g,'')
  return [q.id,scene,q.family||scene,a,q.kind||(q.tile?'build':q.pic?'sign':q.h.split(' ').slice(0,2).join(' ')),q.type]
 }
 function score(q){
  let z=tags(q),cost=Math.random()*3
  trail.forEach((r,i)=>{
   let n=trail.length-i
   if(z[0]===r[0]&&n<8)cost+=300
   if(z[1]===r[1]&&n<16)cost+=110/n
   if(z[2]===r[2]&&n<12)cost+=75/n
   if(z[3]===r[3]&&n<7)cost+=40/n
   if(z[4]===r[4]&&n<5)cost+=12/n
   if(z[5]===r[5]&&n<3)cost+=6/n
  })
  return cost
 }
 let q=fresh.map(v=>[score(v),v]).sort((a,b)=>a[0]-b[0])[0][1]
 S.seen[key]=seen.concat(q.id);S.recent14=trail.concat([tags(q)]).slice(-18)
 return q
}


function fight(id){advance=null;advance=null;

 let l=S.l,w=id.startsWith('w'),g=id==='guard',v=id==='varr',t=id==='tide',s=id==='sela',memory=id.startsWith('memory')?Number(id.slice(6)):null,builder=id==='builder',gallery=builder||id==='gallery'||id==='reader'||id==='focus23',mini=memory!==null||gallery||['a','b','review'].includes(id),r=R()

 let n=gallery?5:w?5:g?(l%3===2?12:10):v?({2:6,6:10,8:10,11:18}[l]):t?10:s||id==='demo'||mini?2:id==='patrol'?7:l===1?6:5

 B={id,w,g,v,t,s,mini,builder,gallery,memory,used16:[],families:[],total:n,left:n,err:[],good:0,turn:0,art:builder?[309,1]:gallery?[309,3]:memory!=null?(S.scenes[memory]?.alive?[302+Math.floor(memory/4),memory%4]:[300,3]):w?[309,+id[1]]:g?guardian():v?[308,l===2?0:l===(market?8:6)?1:2]:t?[306,1]:id==='odd'?[305+Math.floor(l/4),l%4]:s?[300,1]:id==='demo'?[299,3]:mini?[300,3]:[300,0],name:builder?'Translation tiles':gallery?'Picture studio':memory!=null?names[memory]+' • Memory':w?tribes[l]+' '+species[+id[1]]:g?r.name:v?'Varr • '+({2:'Black Iron',6:'Blue Wings',11:'Golden Wheel'}[l]):t?'Ten Locks':s?'Sela':id==='odd'?odd[l]:id==='demo'?'Camera relay':mini?'Practice':'Patrol',deck:mix([0,1,2,3,4,5])}

 if(market){if(v||t)B.name=boss2();if(g)B.name=l===11?'Vault seal':marketKeeper();B.deck=mix([0,1,2,3,4,5,6,7,8])}
 if(id==='focus23')B.name='Word review';if(id==='reader')B.name='Reading room'
 if(market&&w){let a=index21(id);B.name=breeds21[a>=24?a-12:a]+' · '+types[+id[1]]}
 if(market&&id==='patrol')B.name='Rail Centipede'
 if(id==='mimic'){B.name='Vaultjaw • Chest mimic';B.left=B.total=n=3;B.deck=mix([0,2,3])}
 mode='fight';keys.clear();moving=false;walkTarget=null;anim='rise';flash=23;music(g?80+l:v?94+l:t?93:w?60+Number(id[1]):mini?10:73);snd('wild-entry')

 if(t||mini||market&&g&&l===11)return choose(true)

 screen('<small>'+B.name+'　 /　 '+n+' links</small><h2>'+(id==='mimic'?'Break the trap • 3 correct answers':s?'Teach me?':w?types[+id[1]]+' • Choose your approach.':'Choose once for this encounter.')+'</h2>'+lessonRule()+'<div class=row>'+(s?act('Teach',()=>choose(true),'gold')+act('Let her go',()=>{S.sela='free';map()}):act('⚔　Attack',()=>choose(false),'red')+act('✦　Mercy',()=>choose(true),'jade'))+(w?act('Retreat • 50%',()=>{if(Math.random()<.5){S.shield=36;map()}else{S.hp--;if(S.hp<=0)return death();talk([['Bobo','Blocked! You lost one heart.']],()=>fight(id))}}):'')+'</div><p>'+(id==='mimic'?'Both choices disarm the trap. Your route stays the same.':s?'Two cards. No combat.':id==='demo'||(v&&l!==11)?'The target will disengage. No kill recorded.':'Attack kills. Mercy releases. Both require correct answers.')+'</p>')}

function choose(mercy){B.mercy=mercy;ask()}

function ask(){advance=null;advance=null;

 let b=B,j=b.turn++,i=b.id,t=b.deck[j%b.deck.length],q

 if(i==='sela'||i==='demo')q=i==='sela'?[{type:1,h:'Show Sela how to introduce herself as Chen Xinmei.',prompt:'',options:['我叫陳心美','他叫陳心美','陳心美你好'],accepted:['我叫陳心美'],explanation:'Use 我叫 before your own name.'},{type:4,h:'Who is he?',prompt:'我叫陳心美。他叫李大文。',options:['李大文','陳心美','林東明'],accepted:['李大文'],explanation:'他叫 introduces the other person.'}][j]:D.Q[0].find(z=>z.type===(j?4:0)&&z.pool==='field')

 else if(i==='focus23')q=focus23(b);else if(b.gallery||b.memory!=null)q=select16(b,j);else if(b.mini)q=drawCard(i==='review'?'field':'mini',i==='review'?t:null)

 else if(b.t)q=drawCard('tide',j%2?2:4)

 else if(b.w)q=drawCard('field',+i[1])

 else q=drawCard(j%2||!D.Q[S.l].some(q=>q.type===t&&q.pool==='elite')?'field':'elite',t)

 if(challenge(b)){q=lesson16(b,j,q);if(market)q=spiral2(b,j,q)}q=pick21(b,q,j);b.undone=false;Object.assign(b,{q,options:q.panels?q.options.slice():q.picture&&q.options.slice().sort().join('')==='ABC'?['A','B','C']:mix(q.options),tiles:[],hint:false,used:false,submitted:false});rhythm(b);save();question();if(q.listen&&voice&&!muted)play21(q)}


let fold15=-500,voiceRun15=0
function hush15(){voiceRun15++;fx?.pause();window.speechSynthesis?.cancel()}
function voices15(lines){
 hush15();if(!voice||muted||window.QA)return
 const run=voiceRun15
 function next(i){
 if(run!==voiceRun15||muted||!voice||i>=lines.length)return
 const [n,t,id]=lines[i]
 document.querySelectorAll('.spoken15').forEach(e=>e.classList.remove('spoken15'))
 const target=document.getElementById('line'+id);target?.classList.add('spoken15')
 let done=false
 function end(){if(done)return;done=true;target?.classList.remove('spoken15');if(run===voiceRun15)setTimeout(()=>next(i+1),270)}
 fx=new Audio('dialogue/'+id+'.wav');fx.onended=end;fx.play().catch(()=>{if(run!==voiceRun15)return;if(!window.speechSynthesis)return end()
 let u=new SpeechSynthesisUtterance(t);u.lang='zh-TW';u.onend=end;window.speechSynthesis.speak(u)})
 }
 next(0)
}
function promptHTML(q){
 if(q.parts)return reading21(q)
 if(q.panels)return promptHTML({...q,panels:null,picture:false})+panels21(q)+(q.story23?help23(q):'')

 if(q.listen)return '<div class=q>'+guide25(q)+'</div>'+act('♪ Play Mandarin',()=>{muted=false;voice=true;$('audio').textContent='♪ Sound';play21(q)},'jade')+'<details class=transcript23><summary>Show transcript</summary><div class=q '+(B?.q?.id===q.id&&!modal.open?'id=transcript':'')+'>'+esc(q.clips?.join(' ')||q.listen)+'</div></details>'
 
 let text='<div class=row><div>'+guide25(q)+'</div>'+((!q.picture||q.kind==='match')&&!q.tile&&q.prompt&&!q.prompt.includes('_')?act(q.turns?'♪ All':'♪',()=>q.turns?voices15(q.turns):say(q.prompt),'slim'):'')+'</div>'
 if(q.turns)return text+q.turns.map(a=>'<div id="line'+a[2]+'" class="line15 q">'+act('♪ '+(a[0]||'Narrator'),()=>voices15([a]),'slim')+'<span>'+esc(a[1])+'</span></div>').join('')
 return photo16(q)+(q.picture&&!modal.open?'<div class=row>'+act('Zoom',()=>zoom16(q),'slim')+text+'</div>':text)+'<div class=q>'+esc(q.prompt)+'</div>'
}

function question(){let b=B,q=b.q,ts=b.tiles

 let top='<div class=mapbar><small>'+b.name+' • '+types[q.type]+'</small><b>'+ (b.t?'Locks':b.mini||b.s?'Cards':b.mercy?'Resolve':'HP')+' '+b.left+'/'+b.total+'</b><span class=meter>'+('♥'.repeat(S.hp)+'♡'.repeat(6-S.hp))+'</span>'+act('Bag',()=>journal(),'slim')+'</div>'

 screen(top+stance(b)+(b.ally&&b.turn===1?'<small>'+b.ally+' remembers your mercy • +1 shield</small>':'')+move16(b)+promptHTML(q)+(q.tile?'<div class=row><span class=q>'+ts.map((j,k)=>act(esc(b.options[j]),()=>{b.undone=true;ts.splice(k,1);question()},'slim jade')).join(' ')+'＿</span>'+act('Undo',()=>{b.undone=true;ts.pop();question()},'slim')+act('Clear',()=>{b.undone=true;ts.length=0;question()},'slim')+act('♪',()=>say(ts.map(j=>b.options[j]).join('')),'slim')+act('Check',()=>answer(ts.map(j=>b.options[j]).join('')),'gold slim')+'</div>':'')+'<div class=opts>'+b.options.map((v,j)=>ts.includes(j)?'<button disabled>—</button>':act((j+1)+'　'+match231(q,v),()=>q.tile?(ts.push(j),sayTile16(v)):answer(v),q.picture?'pic':'')).join('')+'</div>'+(b.hint?'<p>'+clue()+'</p>':'')+(b.mini?act('Leave practice',map,'slim'):''),b.blur16?'sealed16':'')

}

function answer(v){

 let b=B,q=b.q;if(b.submitted)return;if(ui.querySelector('details.help23[open], details.transcript23[open]')&&!window.QA)b.hint=true;b.submitted=true;record21(b,q,q.accepted.includes(v))

 let ok=q.accepted.includes(v),r=R(),j=b.total-b.left

 let report=rewardHit(b,ok)+grow15(b,ok);report+=watch16(b,ok);if(ok||b.s||b.t||b.gallery||b.memory!=null)b.left--

 if(ok){b.good++;if(!b.hint)S.stats[q.type]++;snd(b.mercy?'correct':'slash');anim=b.mercy?'heal':'hit'}

 else{if(!b.mini&&!b.s&&!b.rh?.block)S.hp--;let e={id:q.id,v,why:q.explanation,card:!q.id?q:null};b.err.unshift(e);S.errors.unshift(e);S.errors=S.errors.slice(0,80);snd('hurt');anim='hurt'}

 flash=23

 let s=()=>{if(market&&b.t&&!b.left&&b.good<7&&S.hp>0){return screen('<h2>'+b.good+' / 10 · The knots held.</h2><p>Seven correct answers unlock midnight. Review the clues, then try again.</p>'+errorLog(b.err)+act('Back to the hall',map,'gold'))}if(S.hp<=0)return death();if(!b.left)return resolve()

 if(market&&ok&&b.v&&S.l===11&&[6,12].includes(b.left)){b.art=[308,b.left===12?1:2];return talk([[boss2(),(loneChild()?['A tooth falls out. A second hand grows in its place.','I remember the day you stole from me.']:F().route===0?['She knows how he takes his soup.','The old kitchen clock starts again.']:['The till spits out a year of false receipts.','One last minute. What would you say?'])[b.left===12?0:1]]],ask)}
 if(!market&&ok&&b.v&&S.l===11&&[6,12].includes(b.left)){b.art=[308,b.left===12?1:2];music(110+b.left);return talk([['Varr',b.left===12?'Cut the line. No more borrowed voices.':'That bowl. The last time we tried to take Earth, they invited us to dinner.']],ask)}

 if(ok&&!b.half&&b.left===Math.floor(b.total/2)&&(b.g||b.v||b.t)){b.half=true;return talk([[b.name,market?(b.g?(loneChild()?'Every stolen minute has a voice.':r.half):b.t?'Midnight is trying to escape.':boss2()+' • The clock is running backwards.') :b.g?r.half:b.t?'It remembers every voice from the last six gates.':S.l===2?'Who taught you that?':S.l===6?'Why would your mother repeat herself?':'Whose voice did you expect?']],ask)}

 ask()}

 let correct=ok?v:q.accepted[0]

 review15(b,v,ok,report,s);advance=()=>{advance=null;s()};if(q.clips)play21(q);else if(q.turns)say(correct);else if(q.tile)say(correct);else if(q.audioAfter)say(q.audioAfter);else if(!q.picture)say(correct)}



function resolve(){let b=B,f=F(),l=S.l,id=b.id,r=R(),m=b.mercy

 advance=null

 if(id==='mimic'){delete f.traps[b.source];save();if(b.source==='loot')return give21();return talk([['Bobo','The trap is gone. Try the lock again.']],map)}
 if(id==='focus23'){save();return screen('<h2>Word review • '+b.good+' / 5</h2>'+errorLog(b.err)+act('Continue',map,'gold'))}
 if(id==='reader'){save();return screen('<h2>Reading • '+b.good+' / 5</h2>'+errorLog(b.err)+act('Continue',map,'gold')+act('Try again',()=>fight('reader')))}
 if(b.gallery||b.memory!=null)return finish16(b);if(b.s){S.sela='taught';S.bag[1]+=b.good;if(!b.good){S.hp--;snd('punch')}

 save();return talk([['Sela',['How did you survive this far? Are you kidding me?  −1 ♥','That didn’t help much, but thanks anyway.  +1 fruit','Thank you. You saved me!  +2 fruit'][b.good]]],()=>S.hp>0?map():death())}

 if(b.mini){if(id==='review')return map();if(!f[id]){f[id]=true;if(id==='a'&&l%2===0)S.bag[0]++;if(id==='b'&&l%2)S.bag[3]++;if(id==='a'&&l===8)S.bonds.names=true;if(id==='a'&&l===10)S.bonds.flowers=true}

 save();return talk([[r[id][1],r[id][2]]],map)}

 if(id==='demo'){S.tutorial=true;return talk([['Milo','You look like somebody who missed dinner.'],['Luna','You look like somebody with very big ears.'],['Milo','Good. We both got that out of the way.']],()=>{screen('<h2>Milo offers you half a fruit.</h2>'+act('Take it',()=>meet(true),'gold')+act('Wait',()=>meet(false)))},[300,2])}

 let key=l+id,reward=b.w?10:b.g?25:b.v&&l===11?50:15

 if(!S.record[key]){S.record[key]=m?'spared':'killed';S.coin+=reward

 if(!b.t&&(!b.v||l===11)&&!(market&&b.g&&l===11)){if(m){S.spares++;S.streak=0}else{S.kills++;if(b.w)S.streak++}}else if(!b.t)S.record[key]='retreat'}

 S.shield=35;let a=[]

 if(market)a=after2(b,m);else if(b.g){

 f.done=true;f.alive=m;f.guard=false;f.heard=true;f.endingShot=path()[3]

 if(!l&&!m)f.endingShot='A key falls from Flint’s open claw. A copper hand taps the table.'

 if(!market&&l===1&&f.route===2&&!m)f.endingShot='A school evacuation timetable slides from the coffin.';if(!l&&m&&f.route===2)f.endingShot='Flint sends his own footage to Nest.'

 if(l===2&&f.route===0&&!S.bonds.repair)f.endingShot='The spare key slips under the school door.'

 if(!(market?[2,5,8,11]:[2,5,6,11]).includes(l))S.passed=Math.max(S.passed,l+1)

 a=[[m?r.name:'Luna',m?r.mercy:r.kill],['Luna',r.end]]

 a.push(['Bobo',m?['His hand stopped shaking. Yours too.','He bent his elbows. Somebody tell his little girl.','The class just got its teacher back.','He put out a second bowl. Shall we stay?','The snow has footprints leading out now.','He let the clock run. Listen.','His paper wings are unfolding.','He waited for the last note.','He left the drawer unlocked for you.','The photo is changing. Look at the corner.','He kept a seat by the window.','The receiver is still warm.'][l]:['He held on long enough to open the gate for you.','His daughter is still waiting. What do I say?','There is no one left to call the roll.','I can carry his bowl. I can’t carry what happened.','The footprints stop here.','The clock is running. He isn’t.','That page was his letter home.','The last beat never came.','Leave that drawer open.','Someone is missing from the photo.','The last bus has no driver.','Don’t hang up. Someone should hear this.'][l]])
 if(!(market?[2,5,8,11]:[2,5,6,11]).includes(l))a.push(['Afterimage',f.endingShot])

 }else if(b.v||b.t){f.extra=true;S.passed=Math.max(S.passed,l+1)

 a=[[b.t?'Bobo':l===11&&!m?'Luna':'Varr',b.t?'The last lock is open. Hold on to your bag.':l===2?'That dent is coming out of somebody’s pay.':l===6?'Next time, I won’t need a picture.':m?'I forgot what it felt like to put the armor down.':'His bowl is cracked. The line is still open.'],['Afterimage',f.endingShot]]

 }else if(id==='patrol'){f.patrol=true;f.chase=false}

 else if(id==='odd'){f.odd=true;a=[['Bobo',l===0?'A key! That copper wire belongs to Flint.':l===1?'It dragged the lock here to protect its nest.':path()[0]+'. Find the first marker.']]}

 save();snd(m?'peace':'fall');anim=m?'free':'gone';flash=26

 screen('<small>'+b.name+'</small><h2>'+(b.t?'Unbound':b.v&&l!==11?'Retreated':m?'Released':'Defeated')+'　+'+reward+' 文</h2>'+act('Continue',()=>a.length?talk(a,()=>b.g?travel('hall',46,145):map(),market?'market':b.g&&l===0?298:297):map(),'gold'))

}

function meet(take){S.milo=take?'take':'wait';if(take)S.bag[1]++;talk(take?[['Luna','Hey! This half’s bigger.'],['Milo','Really? Terrible accident. Too late now.']]:[['Milo','I can wait over here.'],['Luna','The last person I met took me off my planet.'],['Milo','I’ll wait a bit farther back.']],()=>enter(0))}

const lookup=Object.fromEntries(D.Q.flat().concat(D.tide,Market.Q.flat()).map(q=>[q.id,q]))

function errorLog(list){return list.filter(e=>!e.card?.follow).map(e=>{let q=e.card||lookup[e.id];if(!q)return '';if((q.type===5||q.revision251)&&e.why&&e.why!==q.explanation)return '<div class=panel>Earlier question • '+esc(e.why)+'</div>';return '<div class=panel>'+promptHTML(q)+'<p class=red>Your answer • '+esc(e.v)+'</p><p class=jade>Answer • '+esc(q.accepted[0])+'</p>'+esc(q.explanation)+' '+act('♪',()=>say(q.audioAfter||q.accepted[0]),'slim')+'</div>'}).join('')||'No missed cards.'}

function death(){snd('fall');mode='talk';B.submitted=true

 screen('<h2>Bobo caught your notes.</h2>Let’s see what caught us.'+errorLog(B.err.filter((e,i,a)=>a.findIndex(x=>x.id===e.id)===i))+act('Return to safety',()=>{S.hp=6;S.shield=45;let f=F();f.chase=false;f.pway=[];f.gway=[];[f.px,f.py]=site(district[S.l][7]);if(f.guard){f.gx=272;f.gy=71}

 if(S.checkpoint){S.l=S.checkpoint[0];travel(...S.checkpoint.slice(1))}else if(S.room==='lab')travel('lab',107,110);else if(f.done)travel('hall',46,145);else travel('road',271,212)},'gold'))}

function clue(){if(B.q.type>=6)return ['Replay the sentence. Listen for the last detail.','Compare who does what in each reply.','Match both details. Check the time, the action and who is involved.'][B.q.type-6];return ['Read the key word before checking each translation.','Find the subject first. Put the action before the object.','Look at the words on both sides. Which part is missing?','Focus on the objects, direction and number.','Find the person mentioned in the question. Follow their words.','Check the word order, question word and measure word.'][B.q.type]}

function shop(info=''){popup('<h2>Jin’s counter　·　'+S.coin+' 文</h2>'+items.map((s,i)=>'<div class="row panel"><b>'+s+'</b>'+desc[i]+act(cost[i]+' 文',()=>{if(S.coin<cost[i])return shop('You need '+(cost[i]-S.coin)+' more coins.');S.coin-=cost[i];S.bag[i]++;save();snd('unlock');shop(s+' added.')},'right')+'</div>').join('')+'<p>'+info+'</p>')}

function study(){if(mode!=='map')return;popup('<h2>'+L().title+'</h2><div class=panel>'+L().patterns.join('　/　')+'</div>'+L().words.map(s=>'<p>'+act('♪ '+s,()=>say(s),'slim')+'　'+esc(D.lex[s]?.[2])+'</p>').join('')+act('Pictures • Tiles • Bobo',studio16,'jade')+act('Practice two cards',()=>{close();fight('review')},'gold'))}

function journal(info=''){if(!S||!['map','fight'].includes(mode)||mode==='fight'&&(!B.q||B.submitted||advance))return

 let f=F();popup('<h2>Luna　 /　'+S.passed+' of 24</h2>'+(mode==='map'?act('Learning report',teacher23,'jade')+act('Post Office',board25,'slim'):'')+(market?'<p>Chapter II · '+nineCount()+' new echoes · Tea room for listening and dialogue, house for repair.</p>':'')+(mode==='map'&&S.room!=='lab'?act('Pictures • Tiles • Bobo',studio16,'gold'):'')+act('Echoes • Gear & Bonds',dressing,'jade')+'<p>A girl from Earth. One greeting put her a galaxy away from home.</p><p class=meter>'+('♥'.repeat(S.hp)+'♡'.repeat(6-S.hp))+'　 <b>'+S.coin+' 文</b></p><small>'+[S.passed>=6?'✦ Unbound':'Next • Unbound (6)',S.passed>=12?'✦ First call • 1/10':'First call (12)'].join('　')+'</small><div class=panel><b>'+goal()+'</b><p>'+esc(f.route!=null?path()[0]+' • '+path()[1]+' → '+path()[2]:'Explore the six tracks before visiting the gate.')+'</p>Tea room ←　 Gate ↑　 House →<br>Field memory • '+tales[S.l][0]+(f.seal?' ✓':' ◇')+'<p>Requests　'+(f.a?'✓':'○')+' Tea room　'+(f.b?'✓':'○')+' House</p>'+(f.odd?'Relic • '+(market||S.l?'Seal':'Brass key'):'')+'</div><div class=row>'+items.map((s,i)=>act(s+' ×'+S.bag[i]+' · '+desc[i],()=>use(i),'slim')).join('')+'</div><p>'+esc(info)+'</p><details><summary>Learning record • '+S.errors.length+' mistakes</summary><p>Unassisted correct answers • '+types.slice(0,market?9:6).map((t,i)=>t+' '+(S.stats[i]||0)).join(' / ')+'</p>'+errorLog(S.errors)+'</details><br><div class=row>'+act(voice?'Voice on':'Voice off',()=>{voice=!voice;journal()})+act(fast?'Instant':'Typewriter',()=>{fast=!fast;journal()})+(mode==='map'?act('Lesson',study)+act('Export',download)+act('Title',()=>{save();close();title()}):'')+'</div>')}

function use(i){if(!S.bag[i])return journal('No stock.')

 if(i===3){if(!B||B.hint)return journal('Use one charm on an unanswered card.');B.hint=true}

 else {if(S.hp===6||B?.used)return journal('Full health or already healed this turn.');S.hp=Math.min(6,S.hp+i+1);if(B)B.used=true}

 S.bag[i]--;snd('bond');save();close();if(B)question();else hud()}

function download(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='Starling-'+globalGate(S.l)+'-save.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}

$('file').onchange=async e=>{try{let f=e.target.files[0];if(f)restore(JSON.parse(await f.text()))}catch{alert('Invalid save.')}e.target.value=''}

function confirmAction(){if(modal.open)return;if(advance)return advance();if(mode==='map')interact();else ui.querySelector('button.gold')?.click()}

const keymap={arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d',keyw:'w',keya:'a',keys:'s',keyd:'d'}

document.addEventListener('keydown',e=>{unlock();if(modal.open)return

 let key=keymap[e.code.toLowerCase()]

 if(key){e.preventDefault();keys.add(key);walkTarget=null;return}

 if(e.repeat)return

 if(e.key==='Escape')journal()

 if(e.code==='KeyE'||e.key==='Enter'||e.code==='Space'){e.preventDefault();confirmAction()}

 if(mode==='fight'&&Number(e.key))ui.querySelectorAll('.opts button')[Number(e.key)-1]?.click()})

document.addEventListener('keyup',e=>keys.delete(keymap[e.code.toLowerCase()]))

window.onblur=()=>{keys.clear();walkTarget=null}

$('bag').onclick=()=>journal();$('interact').onclick=confirmAction

for(let el of document.querySelectorAll('[data-key]')){el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);keys.add(el.dataset.key)};el.onlostpointercapture=()=>keys.delete(el.dataset.key)}

$('c').onclick=e=>{if(advance)return advance();if(mode!=='map')return

 let rect=$('c').getBoundingClientRect(),x=(e.clientX-rect.x)*320/rect.width+camX,y=(e.clientY-rect.y)*180/rect.height+camY

 let a=nodes().filter(a=>!['tree','guard','police'].includes(a.k)&&Math.abs(a.x-x)<Math.max(a.r,16)&&y>=a.y-52&&y<a.y+12).sort((a,b)=>dist(a,{x,y:y+12})-dist(b,{x,y:y+12}))[0]

 if(a?.k==='milestone'||(a&&dist(a)<Math.max(32,a.r+10)))interact(a);else walkTarget=a||{x,y}}

// Render language preferences without altering card values, answers or audio keys.

const reading=(()=>{

 const key=slot+'.reading.v1'

 let pref={simple:false,py:false}

 try{Object.assign(pref,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}

 const dict={...D.lex}

 const missing='天tiān 哥gē 今jīn 弟dì 麼me 常cháng 面miàn 奶nǎi 妹mèi 課kè 下xià 後hòu 一yī 什shén 生shēng 學xué 冬dōng 們men 日rì 裡lǐ 姑gū 片piàn 邊biān 校xiào 車chē 以yǐ 美měi 女nǚ 男nán 同tóng 包bāo 麵miàn 飯fàn 早zǎo 果guǒ 水shuǐ 牛niú 可kě 雪xuě 球qiú 舞wǔ 跳tiào 視shì 電diàn 具jù 玩wán 漫màn 照zhào 右yòu 開kāi 平píng 友yǒu 朋péng 問wèn 請qǐng 心xīn 名míng 二èr 中zhōng 方fāng 位wèi 文wén 字zì 爸bà 媽mā 姊jiě 師shī 還hái 喜xǐ 歡huān 覺jué 得de 起qǐ 左zuǒ 見jiàn 家jiā 東dōng 明míng'

 const glyphs={}

 for(const [k,[cn]] of Object.entries(dict))Array.from(k).forEach((v,i)=>glyphs[v]=cn[i])

 for(const part of missing.split(' '))dict[part[0]]??=[glyphs[part[0]]||part[0],part.slice(1)]

 Object.assign(dict,{'姓名':['姓名','xìngmíng'],'方位':['方位','fāngwèi'],'一點':['一点','yìdiǎn'],'不好':['不好','bù hǎo'],'不':['不','bù'],'音':['音','yīn'],'再':['再','zài'],'謝':['谢','xiè'],'要':['要','yào'],'姐':['姐','jiě']})

 Object.assign(dict,{'露娜':['露娜','Lùnà'],'空':['空','kōng'],'人':['人','rén'],'熱':['热','rè'],'冷':['冷','lěng'],'茶':['茶','chá'],'五':['五','wǔ'],'六':['六','liù'],'四':['四','sì'],'嘴巴':['嘴巴','zuǐba'],'眼睛':['眼睛','yǎnjīng'],'鼻子':['鼻子','bízi'],'低':['低','dī'],'高':['高','gāo'],'洗':['洗','xǐ'],'看':['看','kàn'],'關燈':['关灯','guān dēng'],'車站':['车站','chēzhàn'],'商店':['商店','shāngdiàn'],'我住在':['我住在','wǒ zhù zài'],'再見':['再见','zàijiàn'],'喂':['喂','wéi'],'請問媽媽在嗎':['请问妈妈在吗','qǐngwèn māma zài ma']})

 const keys=Object.keys(dict).sort((a,b)=>b.length-a.length)

 function tokens(s){

  const list=[]

  for(let i=0;i<s.length;){

   let k=keys.find(w=>s.startsWith(w,i))

   if(!k){list.push([s[i],s[i],'']);i++;continue}

   list.push([k,dict[k][0],dict[k][1]]);i+=k.length

  }

  return list

 }

 function paint(el){

  const nodes=[]

  for(const [han,cn,py] of tokens(el.dataset.zh)){

   let word=pref.simple?cn:han

   if(pref.py&&py){

    const ruby=document.createElement('ruby'),rt=document.createElement('rt')

    rt.textContent=py;ruby.append(word,rt);nodes.push(ruby)

   }else nodes.push(word)

  }

  el.lang=pref.simple?'zh-Hans':'zh-Hant'

  el.replaceChildren(...nodes)

 }

 function mark(root){

  if(!root)return

  let walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),n,all=[]

  while(n=walk.nextNode())if(/[一-鿿]/.test(n.data)&&!n.parentElement.closest('[data-zh],.readbar,input,select,rt,script'))all.push(n)

  for(const node of all){

   let parts=node.data.split(/([一-鿿]+)/g)

   node.replaceWith(...parts.map((part,i)=>{

    if(!(i%2))return part

    const el=document.createElement('span');el.dataset.zh=part;paint(el);return el

   }))

  }

 }

 function bar(){

  return '<span class="readbar"><button type="button" data-pref="py" aria-label="Toggle Pinyin"></button><button type="button" data-pref="simple" aria-label="Toggle Simplified or Traditional Chinese"></button></span>'

 }

 function sync(){

  document.querySelectorAll('[data-pref]').forEach(b=>{

   const p=b.dataset.pref;b.setAttribute('aria-pressed',String(!!pref[p]))

   b.textContent=p==='py'?'Pinyin '+(pref.py?'✓':'OFF'):(pref.simple?'简体 ⇄ 繁':'繁體 ⇄ 简')

  })

  document.documentElement.classList.toggle('phonetic',!!pref.py)

 }

 document.addEventListener('click',e=>{

  const b=e.target.closest('[data-pref]');if(!b)return

  let p=b.dataset.pref;pref[p]=!pref[p];if(p==='py'&&pref.py&&B?.rh)B.rh.py=true

  try{localStorage.setItem(key,JSON.stringify(pref))}catch{}

  sync();document.querySelectorAll('[data-zh]').forEach(paint)

 })

 $('audio').insertAdjacentHTML('beforebegin',bar())

 sync()

 return {mark,bar,sync,tokens,py:()=>pref.py}

})()









// District cells and crossings

let district=window.starlingMaps||[

[0,4,6,11,8,16,19,14,13,5,10,15,18,9,[[199,32,22,84],[199,176,22,127],[326,105,22,136]]],

[5,4,8,18,10,3,15,11,7,0,6,14,16,19,[[100,101,196,17],[103,190,21,115],[245,174,178,15],[424,33,22,121]]],

[0,9,7,3,15,8,14,18,6,1,4,5,13,19,[[104,92,19,139],[207,124,18,158],[322,65,20,163],[423,131,20,145]]],

[5,9,11,14,1,19,3,6,17,4,10,8,15,18,[[125,100,301,18],[116,173,110,19],[325,173,104,19],[170,243,205,14]]],

[0,4,13,16,3,5,8,10,18,1,9,11,14,19,[[12,174,115,18],[194,174,251,18],[423,191,22,70],[105,44,20,86]]],

[0,4,6,11,8,16,3,19,7,10,5,15,13,14,[[110,105,106,15],[328,105,105,15],[109,105,18,122],[416,105,17,122],[109,241,111,16],[327,241,106,16]]],

[5,4,7,1,19,6,9,16,10,0,11,15,8,14,[[100,38,20,74],[100,99,121,16],[201,99,20,145],[325,85,19,173],[325,244,116,14],[424,151,17,100]]],

[0,9,13,15,3,14,16,5,11,1,6,8,18,19,[[50,174,156,16],[325,174,165,16],[208,32,19,103],[320,221,18,83]]],

[0,4,11,9,16,1,5,18,14,3,6,8,10,15,[[108,61,16,184],[203,145,16,156],[326,32,16,144],[421,82,16,171]]],

[5,4,8,15,14,3,18,1,6,0,10,11,16,19,[[90,101,306,16],[422,101,17,146],[152,241,273,16],[93,163,20,91],[200,171,128,18]]],

[0,9,6,19,5,18,1,13,3,4,10,11,14,15,[[12,99,194,17],[333,99,199,17],[94,176,315,15],[12,241,197,15],[338,241,194,15]]],

[5,9,7,3,10,18,4,15,8,0,1,11,14,19,[[108,33,18,112],[413,33,18,112],[106,176,123,17],[314,176,122,17],[209,189,18,115],[314,189,18,115]]]]

const palette=['122f40 37546a 63e3cd','241e39 473550 ff7957','21293b 505564 ffd46a','38232b 714038 ffa64f','173958 426888 a2f4ff','241937 573550 ffbd58','282232 635361 ffe1aa','311731 743343 ff765d','102e32 305358 6cdab1','1e1226 482230 fb6363','232933 434858 ffbf61','11142d 263357 92cdff'].map(x=>x.split(' ').map(c=>'#'+c))

function site(n){return [[64,160,272,380,480][n%5],[77,147,213,278][Math.floor(n/5)]]}

function wall(x,y){return district[S.l][14].some(([a,b,w,h])=>x>=a&&x<=a+w&&y>=b&&y<=b+h)}

function street(){

 let l=S.l,[ground,path,light]=palette[l],d=district[l],f=F()

 box(0,0,544,320,ground)

 for(let y=0;y<320;y+=8)for(let x=0;x<544;x+=16){

  let n=(x*23+y*31)%47,road=l===5?Math.abs(Math.hypot((x-272)*.65,y-171)-87)<22||Math.abs(x-264)<26:

  l===10?Math.abs(y-144)<25||Math.abs(y-216)<28||x%112<24:

  l===2||l===8?Math.abs((x+5)%108-50)<29||Math.abs(y-210)<23:

  Math.abs(y-[78,145,212,275][Math.min(3,Math.max(0,Math.round((y-78)/67)))])<16||Math.abs(x-264)<26||Math.abs((x+l*12)%105-45)<17

  if(road){box(x+(y%16?6:0),y,15,7,path);if(n<11)box(x+6,y,13,1,'#ffffff15')}

  else if(n<22)box(x+n%9,y+3,2,1,light+'58')

 }

 if([5,7,11].includes(l))for(let j=0;j<60;j++){let a=j*Math.PI/30;box(271+95*Math.sin(a),176-57*Math.cos(a),j%5?2:5,j%5?1:3,light)}

 if([0,4,5,11].includes(l))for(let i=0;i<72;i++)box((i*53+tick*.24)%544,(i*79+tick*(l===0?1.8:.38))%320,l===4?2:1,l===0?5:2,light+'95')

 for(let [x,y,w,h] of d[14]){

  box(x-2,y-2,w+4,h+4,'#0b1123');box(x,y,w,h,path)

  if(l===0||l===4){

   box(x,y,w,h,l===4?'#326191':'#122e50')

   for(let i=0;i<w-6;i+=9)for(let j=0;j<h-3;j+=6)box(x+i+(tick*.12+j)%4,y+j,5,1,(i+j)%4?light+'65':'#416e93')

  }else if(l===10){

   for(let i=0;i<w;i+=8)box(x+i,y,4,h,'#171c27')

   for(let j of [2,h-4])box(x,y+j,w,2,'#a59778')

  }else{

   for(let i=0;i<w-8;i+=12)for(let j=0;j<h-8;j+=12){

    box(x+i+1,y+j+1,10,10,'#20172b')

    if(l===6||l===2){box(x+i+2,y+j,8,8,light);box(x+i+4,y+j+2,4,1,'#964140');box(x+i+4,y+j+4,3,1,'#964140')}

    else if(l===8||l===9){box(x+i+1,y+j+1,9,7,'#795144');box(x+i+4,y+j+3,3,2,light)}

    else{oval(x+i+6,y+j+5,5,5,'#9b3c35');oval(x+i+6,y+j+4,4,3,light)}

   }

  }

  box(x,y-2,w,2,light)

 }

 for(let i=0;i<544;i+=36){if(l%3===0)tree(i,26);else{box(i,5,1,16,light);lantern(i,22)}}

 if([1,3,7].includes(l))for(let i=0;i<544;i+=24){box(i,31,24,2,'#51343b');lantern(i,37+Math.sin(i*.07)*4)}

 if(l===5)for(let i=0;i<7;i++){let x=218+i*18;box(x,42,3,12,'#ffefbd');oval(x+1,39+Math.sin(tick*.16+i),2,4,light)}

}

function relic(x,y){

 let l=S.l,c=palette[l][2],k=tick*.07

 oval(x,y-12,20,18,c+'22');oval(x,y-12,14,14,c+'33')

 if(l===5||l===7){oval(x,y-12,13,13,'#291529');oval(x,y-12,11,11,c);oval(x,y-12,9,9,'#692c3d')

 for(let i=0;i<12;i++)box(x+8*Math.cos(i*Math.PI/6),y-12+8*Math.sin(i*Math.PI/6),1,1,c)

 let a=l===5?(F().second?0:F().rewind?-tick*.07:-.12):k

 for(let j=0;j<8;j++)box(x+j*Math.sin(a),y-12-j*Math.cos(a),2,2,'#fff5de')

 }else{box(x-8,y-24,16,24,'#18182c');box(x-7,y-23,14,20,c);box(x-5,y-21,10,16,'#8a3938')

 for(let j=0;j<5;j++)box(x-3,y-18+j*2,j%2?5:7,1,c);box(x-3,y-28+Math.sin(k)*2,7,1,c);box(x,y-31+Math.sin(k)*2,1,7,c)}

}



// Each seal has a different rule, its own visual state and a permanent story echo.

const tales=[

['Broken claw','Pip','Flint fixed your bag with his last good hand. The other one tried to write your name in the book.','Restore his greeting. The speaker says hello, then gives her own name.',['你好','我叫','露娜','他叫'],[0,1,2],'The claw scratches out your number. Under it is mine.'],

['Night market','Neri','The rat took a pair of shoes. Only the left ones. Somebody is leading the dead away from home.','Follow the missing left shoes. Cross the stalls in reverse order.',['一','二','三','四'],[3,2,1,0],'A little shoe falls from the roof. A-Li has been feeding him.'],

['Class bell','Bobo','Every kid who answered vanished. Listen. One desk is tapping back.','Ring only the empty desks. The roll reads 人, 空, 空, 人, 空.',['1','2','3','4','5'],[1,2,4],'Three empty desks answer in your voice. Varr knows you are here.'],

['Soup kitchen','Pip','The cook says nobody is starving. Count the bowls in the drain.','Serve the child before the officer. The child wants cold milk. The officer wants hot tea.',['熱','冷','茶','牛奶'],[1,3,0,2],'The officer gives his tea to a boy hiding under the stove.'],

['Wolf mirror','Neri','The wolf hunts reflections. I can stand in for one of you. Choose quickly.','Mirror the footprints. Swap left and right, keep the order. 左 右 右 左',['左','右'],[1,0,0,1],'The glass cracks. In every piece I can see Earth.'],

['11:59','Pip','Seven candles again. I have wrapped this box eleven times. I know every fold.','Wind the clock one day past May 3. Enter month, then day.',['三','四','五','六'],[2,1],'The girl opens her present before I hand it to her. She remembers too.'],

['Paper faces','Bobo','Brush painted a face for me. I liked it until it started reporting where we slept.','Peel the portrait from top to bottom. Eyes, nose, mouth.',['嘴巴','眼睛','鼻子'],[1,2,0],'The last sheet is a wanted poster. The face is yours.'],

['Drum circle','Pip','The ninth beat is a signal. My brother is still in the band.','Echo two low beats and a high one three times. Stay silent on beat nine.',['低','高','Rest'],[0,0,1,0,0,1,0,0,2],'For one beat nobody plays. A hundred doors unlock.'],

['Lost locker','Neri','I told you the locker was empty. I lied. My signature is inside.','Search from the bottom left to the top right. Start below, go left, then above, then right.',['右','下','左','上'],[1,2,3,0],'My name is on the order. Yours was in pencil. I hoped it would wash off.'],

['Darkroom','Bobo','Someone scratched the teacher out of the class photograph. Turn the light down.','Develop the film. Turn off the light, wash, then look.',['洗','看','關燈'],[2,0,1],'Yao is holding a camera. Then who took the picture?'],

['Last stop','Neri','The bus has room for one passenger. Paper weighs less than a child.','Route the empty bus from school to the station via the shop.',['車站','學校','商店'],[1,2,0],'Three passengers get off the empty bus. All three look like you.'],

['Switchboard','Bobo','The line is live. Your mother is on the other end. So is Varr.','Connect a safe call. Greet, ask for Mom, then hang up before giving an address.',['我住在','再見','喂','請問媽媽在嗎'],[2,3,1],'She whispers that the soup is still warm. You never told her about the soup.']]

function playSeal(step=0,miss=false){

 let f=F(),[title,who,story,rule,options,seq,after]=tales[S.l]

 if(f.seal)return talk([[who,after]])

 let progress=seq.map((n,i)=>i<step?options[n]:'◇').join('  ')

 popup('<small>FIELD MEMORY • '+(step+1)+' / '+seq.length+'</small><h2>'+title+'</h2><p>'+story+'</p><p>'+rule+'</p><div class="panel q">'+progress+'</div><p>'+(miss?'Try that step again. ':'')+'Complete the seal for a shield and 8 文.</p><div class=row>'+options.map((v,i)=>act(v,()=>{

 if(options[i]!==options[seq[step]])return trap21('memory')

 tone(260+step*52,.16,.03,'triangle')

 if(step+1<seq.length)return playSeal(step+1)

 close();f.seal=true;S.coin+=8;save();snd('bond');talk([[who,after],['Luna','I can feel it. One mistake will be safe in the gate fight.']],map,guardian())

 })).join('')+'</div>')

}

function companion(){

 let f=F(),[,who,line,,, ,after]=tales[S.l]

 if(S.kills>=3&&!f.trust)return talk([[who,'Please put your hand down. Last time you raised it, somebody disappeared.'],['Luna','I was reaching for my bag.'],[who,'I know. Give me a second.']],()=>{f.trust=true;map()})

 let memory=S.scenes[0]?.alive===true?'Flint sent a new buckle. He says the old one squeaked.':S.scenes[0]?.alive===false?'I found the buckle Flint made. I keep expecting him to ask for it.':'That key in his hand used to open the school.'

 let count=f.visits=(f.visits||0)+1

 talk([[who,count%2?f.seal?after:line:memory],['Luna',count%2?'Stay close.':'Do you ever run out of stories?'],[who,count%2?goal()+'.':'I have three left. You keep interrupting the good one.']])

}

function beatScene(i){

 let f=F(),l=S.l

 if(l===5){

  if(i===1){f.rewind=true;S.x=272;S.y=213;safeArrival();walkers.clear();flash=30;snd('unlock')

   return talk([['Clock','11:59 PM  •  Seven candles.'],['Girl','You came! Can I open it now?'],['Pip','Wait. I just gave you that box.'],['Girl','You came! Can I open it now?'],['Luna','The street moved back. The little tear in the paper is still there.']],map)}

  f.rewind=false;return talk([['Clock','12:00 AM  •  Eight candles.'],['Girl','I was going to wish for tomorrow.'],['Frost','Get away from the window. They can see the eighth flame.'],['Bobo','There is a shadow above the roof.']],map,guardian())

 }

 let [,who,line,,,,after]=tales[l]

 if(i===1)return talk([[who,line],['Luna',l===0?'His left hand is waving. The right one is pointing at me.':'I’ll check the next marker. Cover me.']],map)

 if(l===2||l===8||l===11)return talk([[who,f.seal?after:'Someone else has the other half of this record.'],['Luna',l===8?'You knew what would happen to me.':'We need to move. Now.']],map,guardian())

 map()

}

function districtNodes(add,f,p){

 let l=S.l,d=district[l],at=(k,i,t,g=false,r=10)=>add(k,...site(d[i]),t,g,r)

 at('tea',0,'Tea room',false,34);at('house',1,'House',false,34)

 add('gate',272,64,'North gate',f.route==null||f.done||f.second,34)

 for(let i=0;i<5;i++)if(!S.record[l+'w'+i])at('w'+i,9+i,types[i])
 if(!S.record[l+'w5'])add('w5',...(market?site(d[15]):track15(d)),types[5])

 if(market)add('errand23',272,161,f.errandDone&&!f.notice24?'Courier • '+errands23[l][0]:errands23[l][0],false,3);if(!f.loot)at('loot',6,'Chest')

 if(f.route!=null&&!f.done){

 if(!f.odd&&l!==5)at('mark',3,odd[l],true)

 else if(!f.first)at('one',4,p[1],true)

 else if(!f.second)at('two',5,p[2],true)

 if(f.guard)add('guard',f.gx,f.gy,market?marketKeeper():R().name,true)

 }

 let [px,py]=site(d[7]),[nx,ny]=site(d[2])

 if(!f.done&&!f.guard&&!f.patrol)add('police',f.px??px,f.py??py,'Patrol')

 add('friend',f.nx??nx,f.ny??ny,tales[l][1])

 if(!f.seal||l===5)at('memory',8,tales[l][0])

 if(!market&&!f.bonus&&f.route!=null&&l<3&&!S.bonds[['repair','forms','bus'][f.route]]&&!(f.route===0&&S.scenes[0]?.alive===false))add('clue',...site([1,1,10][l]),['Spring','Signatures','Timetable'][f.route])

 if(l>1)add('store',...site(market?d[16]:Array.from({length:20},(_,i)=>i).find(i=>![2,12,...d.slice(0,14),...(l===2?[10]:[])].includes(i))),'Supplies')

}





function challenge(b){return !b.s&&!b.mini&&b.id!=='demo'}

function rhythm(b){

 if(!challenge(b))return

 if(!b.rh){

 let i=S.l

 b.rh={chain:0,shield:b.g&&F().seal?1:0,energy:0,bonus:0,miss:0,focus:false,burst:0,

 style:b.t?(market?'Midnight':'Eight arms'):b.v?['Iron','Echo','Sun'][i===2?0:i===(market?8:6)?1:2]:b.g?['Claw','Hopping seal','Roll call','Embers','Mirror','Frozen hour','Ink','Ninth beat','Shadow','Exposure','Wheels','Signal'][i]:'Pulse',

 every:b.t?2:b.v?3:b.g?[3,2,4,3,2,4,3,3,2,4,3,2][i]:4}

 }

 let r=b.rh

 if(b.v&&b.turn===1&&!book16().helps[S.l]){
 let ally=Object.keys(S.record).find(k=>k.includes('w')&&S.record[k]==='spared')
 if(ally){book16().helps[S.l]=ally;r.shield++;b.ally=species[+ally.slice(-1)]}}
 r.time=performance.now();r.py=reading.py();r.charged=b.turn%r.every===0

 r.limit=1000*(b.q.type===4?Math.max(45,b.q.prompt.length*.72):b.q.tile?26:16)

 r.target=b.g?[0,1,2,3,4,4,3,1,2,3,0,4][S.l]:-1

}

function rewardHit(b,ok){

 if(!b.rh)return ''

 let r=b.rh,bonus='',quick=performance.now()-r.time<=r.limit,clean=!r.py&&!reading.py()&&!b.hint

 r.burst=0;r.block=false

 if(!ok){

 r.chain=0;r.energy=0;r.miss++

 if(S.hp===1&&!r.shield&&warmth()>=2&&!book16().rescued){book16().rescued=true;r.block=true;bonus='Bobo dives in • I still owe you a ride home!'}
 else if(r.shield){r.shield--;r.block=true;bonus='Shield • safe'}

 else if(S.hp===1&&!S.bonds.rescue&&S.spares>=1){S.bonds.rescue=true;r.block=true;bonus='Pip catches the blow • safe'}

 else if(r.miss%2===0)bonus='Bobo: I’m blaming the lighting. Use a charm?'

 return bonus

 }

 r.chain++;r.miss=0

 let arm=soul().weapon;let power=1+([b.q.type===0,[1,5].includes(b.q.type),[2,3].includes(b.q.type),b.q.type===4][arm]?(arm===3?2:1):0)+(clean?1:0)+(b.q.type===r.target?1:0)+(r.charged&&quick?2:0)

 if(b.w&&((b.id==='w0'&&clean)||(b.id==='w1'&&!b.undone)||(b.id==='w5'&&!b.hint))){power++;bonus+='Skill +1 '}
 if(r.chain%3===0){power+=3;r.burst=28;bonus='✦ Triple echo! ';tone(440,.16,.04,'triangle');tone(660,.28,.03,'triangle',.08)}

 if(r.charged&&quick)bonus+='Counter! '

 if(clean)bonus+='Hanzi +1 '

 if(b.g){

 const skill=[

 r.chain%2===0, b.turn%2===0&&quick, b.q.type===1, !b.hint&&r.chain%2===0,

 r.previous===b.q.type, quick&&b.turn%4===0, b.q.tile||b.q.type===3,

 r.chain%3===0, r.previous!=null&&r.previous!==b.q.type, clean&&b.turn%2===0,

 r.focus&&r.chain%2===0, b.q.type===4||b.q.type===2

 ][S.l]

 if(skill){power+=2;bonus+=r.style+' +2 '}

 r.previous=b.q.type

}

if(b.v&&((S.l===2&&r.chain%2===0)||(S.l===(market?8:6)&&b.q.type===r.previous)||(S.l===11&&clean))){power+=2;bonus+='Seal +2 '}

if(b.v)r.previous=b.q.type

r.energy+=power

 while(r.energy>=6){r.energy-=6

 if(r.focus||r.shield>=2){S.coin+=4;r.bonus+=4;bonus+='+4 文'}

 else{r.shield++;bonus+='+1 shield'}

 }

 return bonus

}

function stance(b){

 if(!b.rh)return ''

 let r=b.rh

 return '<div class="pulse"><span>'+r.style+' • '+r.chain+' combo • '+r.energy+'/6 • ◈ '+r.shield+'</span>'+(b.good>=2&&!b.cast?act('Cast ✦',castMenu,'gold slim'):'')+act(r.focus?'Collect coins ⇄':'Build shield ⇄',()=>{if(!b.submitted){r.focus=!r.focus;question()}},'slim')+'</div>'

}

function effects(){

 let r=B?.rh;if(!r)return

 if(r.burst>0){let j=28-r.burst--;for(let i=0;i<22;i++){let a=i*.288;box(191+j*3*Math.cos(a),46+j*1.7*Math.sin(a),4,2,B.mercy?'#76fcdb':'#ffce66')}

 for(let i=-1;i<2;i++)for(let z=0;z<62;z++)box(132+z*2,74-z+i*6,3,2,'#ffefaa')}

 if(B.submitted||!B.q)return

 let t=r.limit-performance.now()+r.time

 if(r.charged&&t>0){box(5,5,101,4,'#142033');box(5,5,101*t/r.limit,4,'#ffa044');txt(58,20,'COUNTER +2 • '+Math.ceil(t/1000)+'s','#ffd979')}

 else if(B.g)txt(59,13,'+1 • '+types[r.target],'#87ffdb')

}

function escapeNpc(f,a){

 let [x,y]=site(district[S.l][2]);x=f.nx??x;y=f.ny??y

 if(Math.hypot(x-a.x,y-a.y)>98)return

 let t=Math.atan2(y-a.y,x-a.x)

 for(let h of [0,1,-1]){

 let u=x+Math.cos(t+h),v=y+Math.sin(t+h)

 if(u>21&&u<523&&v>55&&v<292&&!wall(u,v)&&Math.hypot(S.x-u,S.y-v)>15){f.nx=u;f.ny=v;return}}

}

function arrive(){

 let f=F()

 if(f.greeted||f.guard||f.done||mode!=='map'||S.room!=='road'||S.steps<18)return

 let [x,y]=site(district[S.l][2]);x=f.nx??x;y=f.ny??y

 let n=Math.hypot(S.x-x,S.y-y)

 if(n>92)return

 if(n>29){let u=x+(S.x-x)/n*1.8,v=y+(S.y-y)/n*1.8;if(!wall(u,v)){f.nx=u;f.ny=v}return}

 f.greeted=true

 let [,name,line]=tales[S.l]

 talk([[name,S.kills>=3?'Stay there. I can hear you just fine from here.':line],['Luna',market?'What happened to the missing time?':S.l===5?'Why are you holding two identical presents?':'Show me where it happened.'],[name,'Look for the glowing seal. It can protect you at the gate.']])

}



function lessonRule(){

 if(!B.g&&!B.v&&!B.w&&!B.t)return ''

 let rule=B.g?['Pair correct answers','Beat the clock on even turns','Use grammar','Pair answers without a hint on the second','Repeat a card type','Counter every fourth turn','Solve pictures or word tiles','Hit a triple','Switch card types','Read even turns without pinyin','Collect on a pair','Solve cloze or reading'][S.l]:B.v?S.l===2?'Pair correct answers':S.l===(market?8:6)?'Repeat a card type':'Read without pinyin':''

 return '<p class=pnote>'+(rule?rule+' for +2. ':'')+'3 right in a row triggers Triple Echo. Hanzi alone adds power. Break 6 armor for a shield or 4 coins. Timed counters are optional.</p>'

}





function nextStep(x,y,goal,rad,skip){

 const obstacles=nodes().filter(o=>!['guard','friend','police'].includes(o.k)&&o.k!==skip)

 const valid=(u,v)=>u>11&&v>32&&u<532&&v<301&&!wall(u,v)&&!obstacles.some(o=>o.r>20?Math.abs(u-o.x)<o.r+3&&v>o.y-37&&v<o.y+5:Math.hypot(o.x-u,o.y-v)<o.r+2)

 let queue=[[x,y,null]],seen=new Set()

 for(let i=0;i<queue.length&&i<7100;i++){

  let node=queue[i], [u,v]=node

  if(Math.hypot(goal.x-u,goal.y-v)<rad){

   let route=[]

   while(node[2]){route.push(node.slice(0,2));node=node[2]}

   return route

  }

  for(let [nx,ny] of [[u+5,v],[u-5,v],[u,v+5],[u,v-5]]){

   let key=Math.round(nx)+Math.round(ny)*600

   if(!seen.has(key)&&valid(nx,ny)){seen.add(key);queue.push([nx,ny,node])}

  }

 }

 return []

}

function clickRoute(){

 let a=walkTarget

 if(!a||S.room!=='road')return

 if(!a.routeSteps)a.routeSteps=nextStep(S.x,S.y,a,a.k?Math.max(23,a.r+6):4,a.k)

 let r=a.routeSteps

 while(r.length&&Math.hypot(r[r.length-1][0]-S.x,r[r.length-1][1]-S.y)<3)r.pop()

 if(r.length)return r[r.length-1]

}

function patrolStep(a,f,p){

 let r=f[p+'way']

 if(!r||!r.length||r.length>150||S.steps%22===1&&r[0]&&Math.hypot(r[0][0]-S.x,r[0][1]-S.y)>23){

  r=f[p+'way']=nextStep(a.x,a.y,S,13,null)

 }

 while(r.length&&Math.hypot(r[r.length-1][0]-a.x,r[r.length-1][1]-a.y)<1.8)r.pop()

 let [x,y]=r.length?r[r.length-1]:[S.x,S.y]

 let n=Math.max(1,Math.hypot(x-a.x,y-a.y)),speed=S.l===1&&p==='p'?1.83:1.6

 let nx=a.x+(x-a.x)*speed/n,ny=a.y+(y-a.y)*speed/n

 if(!wall(nx,ny)){f[p+'x']=nx;f[p+'y']=ny}

}

function safeArrival(){
 if(S.room!=='road'||!blocked(S.x,S.y))return
 // Unstick imported saves and transitions. Only adjust occupied coordinates.
 const actors=nodes()
 const clear=(x,y)=>!blocked(x,y)&&!actors.some(a=>Math.hypot(a.x-x,a.y-y)<a.r+8)&&
   [[6,0],[-6,0],[0,6],[0,-6]].every(([dx,dy])=>!blocked(x+dx,y+dy))
 for(const [cx,cy] of [[S.x,S.y],[272,213]]){
  for(let r=0;r<=96;r+=4)for(let i=-r;i<=r;i+=4){
   for(let [x,y] of [[cx+i,cy+r],[cx+i,cy-r],[cx+r,cy+i],[cx-r,cy+i]]){
    if(clear(x,y)){S.x=x;S.y=y;return}
   }
  }
 }
}






const secrets15=[["鐘門村","The Last Desk","Pip","空教室的名牌翻面，露出兩個相同的筆跡。","I kept your seat. Then somebody sat in it yesterday.","I was on Earth yesterday.","She knew which leg wobbles. She folded my spelling test under it.","Keep the test","Look underneath","Don't read the grade. Read the date.","There. She wrote your name before I met you.","我","Pip","一張摺過四次的考卷","票根的日期早於綁架日","The date on the test is the date on my ticket.","I got an A on that test. Keep that part between us.","You spotted the date. Now check the back of the bus ticket."],["鐘門村","A Borrowed Beat","Bobo","水面倒映出另一個鼓手，敲擊比聲音早一拍。","I used to have a partner. I kept the beat. She kept me on it.","Why did you stop playing?","I heard her miss a note. I told them which house it came from.","Play beside him","Let him rest","You missed it too. Good. Now they can't tell us apart.","Thank you. I forgot silence could be a choice.","一起","Bobo","一截斷掉的鼓槌","鼓槌內側印著學校的班次","That beat is coming from the school bus.","I saved your wrong note. It opens the stage door.","I saved you a rest in the ninth bar."],["鐘門村","Seat Zero","Neri","車窗起霧，一張沒有座號的車票浮出。","I traded a seat on the last bus for your flight number.","Who lost the seat?","Me. I was supposed to be going home too.","Share the ticket","Keep the evidence","You take the window. I get sick if I see the stars.","Fair. The signature on the back is mine.","回家","Neri","沒有座號的票根","市集的收據蓋著昨天的日期","The punch mark says yesterday. The market sold us the same day twice.","I kept the aisle seat. Your half of the ticket is still warm.","I gave the inspector a copy. You still have the original."]]
const gearNames=['Reed pen','Jade edge','Moon fan','Star lance'], clothNames=['Night courier','Plum coat','River silk','Sun mantle']
const arts15=['你好','一起','回家','名字'], need15=[0,5,18,35], hues=['#ffd476','#66ffe3','#d6a3ff','#ff974c']
function soul(){
 if(!S.echo15)S.echo15={learned:{},rank:0,weapon:0,coat:0,paths:{},links:{},tokens:[],recall:{}}
 return S.echo15
}
let evolve15=null,cast15=null
function grow15(b,ok){
 if(!ok||b.hint||!b.q.id)return ''
 let z=soul()
 if(z.learned[b.q.id.replace(/^RE-\d+-/,"")])return ''
 z.learned[b.q.id.replace(/^RE-\d+-/,"")]=1
 let n=Object.keys(z.learned).length,r=need15.indexOf(n)
 if(r<=0)return ''
 z.rank=r;z.weapon=r;evolve15={r,start:tick}
 for(let i=0;i<4;i++)tone([330,440,660,880][i],.22,.03,'triangle',.1*i)
 return ' ✦ '+gearNames[r]+' unlocked'
}
function dressing(){
 let z=soul(),n=Object.keys(z.learned).length
 let buttons=(what,items)=>items.map((s,i)=>{
 let open=what==='weapon'?z.rank>=i:!i||z.paths[i]!==undefined||S.history?.paths?.[i]!==undefined
 return open?act((i===z[what]?'✓ ':'')+s,()=>{z[what]=i;save();dressing()},i===z[what]?'jade':'slim'):'<small>'+s+' • '+(what==='weapon'?need15[i]+' cards':'Secret '+i)+'</small>'
 }).join('')
 popup('<h2>Echoes • '+n+' distinct answers</h2><p>Answer new cards without charms. Pinyin is welcome.</p><h3>Weapons</h3><div class=row>'+buttons('weapon',gearNames)+'</div><p>Reed • +1 power on words. Jade • +1 on grammar or tiles. Moon • +1 on pictures or gaps. Star • +2 on reading.</p><h3>Wardrobe</h3><div class=row>'+buttons('coat',clothNames)+'</div><p>Costumes change Luna on the map. Find hidden rooms in the halls after gates 3, 7 and 11.</p><h3>Voice arts</h3><p>Two correct answers charge one cast per encounter. 你好 blocks one hit. 一起 restores a heart. 回家 adds a charm. 名字 grants two shields.</p><div class=panel>'+secrets15.map((a,i)=>a[2]+' • '+(z.links[a[2]]||0)+' / 2　'+(z.paths[i+1]!=null?(a[12]||a[13]):'Find '+a[1])).join('<br>')+'</div>'+act('Journal',()=>journal(),'gold'))
}
function castMenu(){
 let b=B,z=soul()
 if(!b?.rh||b.submitted||b.cast||b.good<2)return
 popup('<h2>Speak a word</h2><p>One cast per encounter. Answer counts stay the same.</p>'+arts15.map((name,i)=>i<=z.rank?act(name+' · '+['Guard','Heal','Charm','Double guard'][i],()=>{
 if(B!==b||b.cast||b.submitted)return
 if(i===1&&S.hp>=6)return
 close();b.cast=true
 if(i===0||i===3)b.rh.shield+=i===3?2:1
 if(i===1)S.hp++
 if(i===2)S.bag[3]++
 cast15={r:i,start:tick};say(name);tone(523,.35,.04,'triangle');save();question()
 },'jade'):'<p>'+name+' • '+need15[i]+' cards</p>').join(' ')+(S.hp===6?'<p>Heal is unavailable at full health.</p>':''))
}
function arch15(){
 let z=soul()
 popup('<h2>Behind the painted screen</h2><p>Follow the sound. Each memory can be claimed once.</p>'+secrets15.map((a,i)=>S.l>=[2,6,10][i]&&(market?nineCount()>=need15[i+1]:z.rank>=i+1)?act(a[1]+(z.paths[i+1]!=null?' ✓':''),()=>{close();z.room=i;fold15=tick;travel('veil',158,144)},'jade'):'<p>Gate '+(market?[15,19,23]:[3,7,11])[i]+' • '+need15[i+1]+' distinct unassisted answers</p>').join(' '))
}
function memory15(){
 let z=soul(),i=z.room,a=secrets15[i],who=a[2],id=i+1
 if(z.paths[id]!=null)return talk([[who,a[9+z.paths[id]]],['Luna',a[15]]])
 talk([[who,a[4]],['Luna',a[5]],[who,a[6]]],()=>{
 map()
 popup('<h2>'+a[1]+'</h2><p>'+a[6]+'</p>'+[0,1].map(j=>act(a[7+j],()=>{
 close();if(z.paths[id]!=null)return
 z.paths[id]=j;z.links[who]=(z.links[who]||0)+2-j;z.tokens.push(a[13]);z.coat=id
 if(j)S.bag[3]++;else S.coin+=8
 save();snd('bond')
 talk([['Luna',a[7+j]+'.'],[who,a[9+j]],['Luna',a[15]],['Bobo',clothNames[id]+' equipped. '+(j?'Charm +1':'8 coins')+' • '+who+' bond +'+(2-j)]])
 },'gold')).join(' '))
 })
}
function echoReturn(){
 let z=soul()
 for(let i=0;i<3;i++){
 let a=secrets15[i],id=i+1
 if(z.paths[id]!=null&&!z.recall[id]&&S.l>=[3,7,11][i]){
 z.recall[id]=true
 return [[a[2],a[16+z.paths[id]]]]
 }}
 return []
}
function hall15(secret=false,village=false){if(market)return hall21(secret,village);
 let l=secret?soul().room:0,c=secret?hues[l+1]:palette[S.l][2],wood=secret?['#694044','#244b60','#56406e'][l]:village?'#784638':'#583239'
 let shift=Math.round((S.x-160)*.12)
 box(0,0,320,180,'#10172c')
 for(let j=0;j<11;j++)box(0,8+j*6,320,6,['#11213b','#192946','#1d3352','#294665','#345776','#426686','#516f8c','#627d92','#779196','#8a979a','#ac9984'][j])
 oval(228-shift,34,16,16,'#ffecac')
 for(let h=0;h<3;h++)for(let x=-70;x<404;x+=3)box(x-shift*h,47+h*8+Math.sin(x*.055+h*4)*6+Math.cos(x*.13)*3,4,36,['#40577a','#273e59','#142942'][h])
 for(let i=-1;i<9;i++){let x=i*48-shift*2
 box(x,51,27,21,'#1e2942');for(let j=0;j<6;j++)box(x-6+2*j,51-j,39-4*j,2,'#182338')
 for(let j=0;j<3;j++)box(x+4+j*8,54,3,6,'#ffb36e')}
 for(let x=0;x<320;x+=8)box(x,65,3,12,wood)
 box(0,63,320,3,'#bb7853');box(0,75,320,105,'#101829')
 for(let y=77;y<180;y+=9)for(let x=-24;x<320;x+=32){let dx=x+(y%2)*16;box(dx,y,31,8,secret?wood:(x+y)%3?'#35405a':'#38465f');box(dx,y,31,1,'#ffffff15')}
 box(0,117,320,31,wood);for(let j of [119,145]){box(0,j,320,1,'#e5b372');for(let i=0;i<320;i+=10)box(i,j===119?121:142,5,1,'#f7c970')}
 for(let x of [8,83,161,236,311]){box(x-5,11,11,66,'#231c31');box(x-4,15,8,60,wood);box(x-3,17,2,56,'#cf8560')
 for(let y of [22,68,73])box(x-6,y,13,2,'#f8c875');box(x-8,76,17,4,'#182238')}
 for(let x=0;x<320;x+=8){box(x,0,7,13,'#354765');box(x,11,7,3,'#688695')}
 box(0,15,320,5,wood);box(0,19,320,1,c)
 for(let x of [44,121,201,277]){box(x,20,1,15,'#fcc484');lantern(x,38+Math.sin(tick*.055+x)*1.5);oval(x,80,18,3,'#ffc27222')}
 if(secret){for(let j=0;j<30;j++){let t=j*13+tick*.012;box(160+Math.sin(t)*78,99+Math.cos(t)*20,2,2,c)}
 for(let x of [75,245]){if(l===0){box(x-14,99,28,20,'#503033');box(x-16,95,32,6,'#d0834a');box(x-6,91,13,5,'#ffefbd')}
 else if(l===1){oval(x,106,19,13,'#853931');oval(x,98,19,9,'#edba73');oval(x,98,15,7,'#fdead2')}
 else{box(x-15,86,30,34,'#321e41');box(x-13,88,25,16,'#85cbcf');box(x-1,88,2,16,'#453155');box(x-14,106,28,8,'#c46946')}}}
 if(village)for(let x of [70,250]){box(x-24,70,48,12,wood);for(let j=0;j<7;j++)box(x-24+7*j,49,7,9,j%2?'#ffd68a':'#a73c37')}
}
function portal15(x,y){
 for(let i=-13;i<=13;i++)box(x+i,y-22-Math.sqrt(170-i*i),1,22+Math.sqrt(170-i*i),'#132239')
 for(let j of [-1,1]){box(x+j*12-1,y-28,3,28,'#d09351');box(x+j*9-1,y-24,3,23,'#8f4237')}
 box(x-16,y-30,33,3,'#f3bd72');box(x-13,y-1,26,2,'#ffd373')
 for(let i=0;i<8;i++)box(x+Math.sin(i*25)*6,y-(tick*.23+7*i)%22,1,2,'#78efdb')
}
function blade15(x,y,r,angle,size){
 cx.save();cx.translate(x,y);cx.rotate(angle);cx.scale(size,size)
 let c=hues[r];box(-1,-19,3,26,'#693c32');box(-2,3,5,2,c)
 if(r===2){for(let j=-4;j<=4;j++){cx.save();cx.rotate(j*.23);box(-2,-19,5,15,j%2?'#a964ba':c);box(-1,-19,1,18,'#fff0b8');cx.restore()}}
 else{let len=[17,22,15,29][r];box(-1,-len,3,len,c);box(0,-len-3,1,len+3,'#fffbe3');box(-4,-2,9,2,'#f4ae52')
 if(r===3)for(let j of [-1,1])box(j*3,-23,2,9,c)
 if(!r)box(-1,-20,3,6,'#242134')}
 cx.restore()
}
function power15(){
 if(mode!=='fight'||!B)return
 let z=soul()
 blade15(98,75,z.weapon,anim==='hit'?1.17:.53,1)
 for(let fx of [cast15,evolve15]){
 if(!fx||tick-fx.start>=88)continue
 let n=tick-fx.start,c=hues[fx.r]
 for(let i=0;i<24;i++){let t=n*.063+i*Math.PI/12;box(151+Math.cos(t)*(16+n*.55),48+Math.sin(t)*(14+n*.28),2,2,c)}
 if(fx===evolve15){blade15(151,65,fx.r,Math.min(1,n/36)*6.28,1.6);txt(151,85,gearNames[fx.r],c,8)}
 else txt(150,45,arts15[fx.r],c,13)
 }
}


function wild15(i,x,y,h){
 let l=S.l,c=['#9deaac','#f6c05f','#adacf8','#ff7243','#adf4ff','#fff48f','#ce9fea','#ff8079','#6ab3e1','#aeedb5','#ef9347','#f9cfef'][l]
 cx.save();cx.translate(x,y);cx.scale(h/60,h/60)
 let dark='#291d37',s=2*Math.sin(tick*.13+i)
 for(let d of [-1,1]){
 cx.save();cx.scale(d,1)
 for(let k=0;k<9;k++){
 let u=k*2+10+i,v=-32+s
 switch(l){
 case 0:box(u,v-k*3,3,14-k,c);box(u+2,v-k*3,4,2,'#407865');break
 case 1:box(u,v+Math.sin(k*.6)*8,3,5,k%2?dark:c);break
 case 2:box(u,v-k*2,6,13,c);box(u,v-k*2+4,4,2,dark);break
 case 3:box(u,v-k*2,3,9+Math.cos(k)*6,k%2?c:'#de4934');break
 case 4:box(u,v-k*3,3,20-k*2,k%2?c:'#53aec1');break
 case 5:case 7:case 9:for(let t=0;t<9;t++){let a=(t+k*9)*.08;box(26*Math.cos(a),-32+26*Math.sin(a),k%2?2:3,l===7?5:2,c)}break
 case 6:box(u,v+Math.cos(k)*4,2,10+k*2,c);break
 case 8:box(u,v-k*2,4,22,c);box(u,v-k*2+4,3,15,dark);break
 case 10:box(u,-19-k*2,6,3,c);box(u,-14-k*2,5,2,dark);break
 case 11:box(u,-52+Math.sin(k)*6,3,4,c);box(u,-25+Math.sin(k)*6,3,4,c)
 }}
 cx.restore()}
 if(i===5){
 for(let d of [-1,1]){cx.save();cx.scale(d,1);box(3,-49,12,34,'#843642');box(6,-51,7,35,'#f5cd83');for(let k=0;k<5;k++)box(7,-46+k*6,4,3,dark);box(8,-21,2,15+s,c);cx.restore()}
 box(-14,-40,28,18,dark);box(-11,-36,22,9,c);box(-4,-36,8,9,dark);box(-2,-36,3,3,'white');box(-18,-52,36,4,c);box(-2,-59,4,7,c)
 }
 cx.restore()
 if(i!==5)sprite(309,i%5,x,y,h);if(market){oval(x,y-h*.53,h*.12,h*.12,"#222438");box(x-1,y-h*.6,2,h*.09,"#ffc169");box(x,y-h*.52,h*.08,1,"#91ffee")}
}
function track15(d){
 // Reserve the gate, arrival plaza, quest clues and supply stand.
 const free=j=>j!==2&&j!==12&&!d.slice(0,14).includes(j)&&!(S.l<2&&j===1||S.l===2&&j===10)
 const shop=S.l>1?Array.from({length:20},(_,j)=>j).find(free):-1
 for(let j of [17,1,3,7,11,13,15,9,5,6,8,16,18,0,4,14,10,19]){
  if(j!==shop&&free(j)&&!wall(...site(j)))return site(j)
 }
 return [272,268]
}
function review15(b,v,ok,report,go){
 const q=b.q,correct=q.accepted[0],shown=ok?v:correct,alt=ok&&v!==correct
 const list=b.options.map((o,i)=>'<span class="'+(!q.tile&&o===correct?'jade':!q.tile&&o===v?'red':'')+'">'+(i+1)+' · '+esc(o)+'</span>').join('')
 let out='<section class="recap15"><div class=mapbar><small class="'+(ok?'jade':'red')+'">'+(ok?'✓ Correct':'× Incorrect')+' • '+esc(report||'')+' '+(!ok&&!b.s&&!b.mini&&!b.rh?.block?' −1 ♥':'')+'</small><small>Ch '+(q.lessonId?.startsWith('B2')?2:1)+' / '+(q.lessonId?.startsWith('B2')?12+Number(q.lessonId.slice(-2)):q.lessonId?Number(q.lessonId.slice(-2)):globalGate(S.l))+' • '+esc(q.id||b.id+'-'+b.turn)+' • '+b.left+' left</small></div>'+promptHTML(q)+'<div class=choices15>'+list+'</div>'
 out+='<div class="answers15"><div class="'+(ok?'jade':'red')+'"><b>Your answer</b>　'+esc(v||'(blank)')+'</div><div class=jade><b>'+(alt?'Also correct':'Correct answer')+'</b>　'+esc(correct)+'</div></div><p>'+(alt?'Your translation works too. ':'')+(q.tile&&q.type===1&&!ok?tileNote16(b,v):'')+esc(q.explanation)+'</p>'
 out+='<div class=row>'+act('♪ Listen',()=>q.turns?voices15(q.turns):say(q.tile?shown:q.audioAfter||correct),'slim')+act('Full view',()=>ui.classList.toggle('full15'),'slim')+act(S.hp<=0?'Review':b.left?'Next　›':'Finish',go,'gold right')+'</div></section>'
 screen(out,'feedback15')
}


const tracks16=[
["You talk to that broken radio a lot.","It has excellent manners. Never interrupts.","Then why did it just say my name?","Listen with him","Check the dial","Hear that little click? That's someone picking up.","There's a scrap of your bus ticket inside."],
["Why did you buy two left shoes?","One for each of my terrible decisions.","One says RETURN. The other says LUNA.","Try one on","Follow the prints","It fits. I forgot what walking home felt like.","They stop outside a classroom. No tracks going in."],
["You knew Varr would come.","I once took attendance for him. Every empty desk cost me a tooth.","You still have all your teeth.","Let him explain","Ask for the list","They're porcelain. Want to hear a very expensive whistle?","Your name's here twice. Different handwriting."],
["You put my bowl by the window.","The steam kept drawing little houses on the glass.","That crooked one is mine.","Draw his house","Open the window","Nobody's ever drawn me a front door.","Look. Your kitchen light just came on."],
["Are you cold?","No. These are tactical shivers.","Your teeth are whistling again.","Share the scarf","Tune the radio","You can have the dry end. Both inches of it.","It's a cooking show. Why is your mother on it?"],
["What would you wish for?","For the clock to reach tomorrow. Just once.","That's a lot to ask of a clock.","Split a candle","Count the chimes","Half a wish each. I'll spend mine on breakfast.","The last chime came from under the floor."],
["You didn't answer when Mom called.","He copies voices. Last time I answered, I gave him my street.","How do I tell it's her?","Sit in silence","Ask about home","She waits for you to finish. Varr never does.","I still remember the number. The street is gone."],
["You missed a beat.","I left a space for my sister. She always came in late.","Could I borrow it?","Tap the table","Wait another bar","She'd have called that worse than late. Again!","That tiny echo? It wasn't me."],
["Did you know who signed my papers?","I knew the ink. I used to deliver it.","I want to be angry with you.","Give him a minute","Ask for proof","That's fair. I'll still walk you home.","Here's the receipt. My thumbprint is under his."],
["You cut yourself out of the picture.","I was wearing the uniform.","I kept the piece.","Tape it back","Turn it over","I look ridiculous. Thank you for keeping my ears.","That's Yao's handwriting. He wrote 'let them choose'."],
["You only bought one ticket.","I was hoping to pass as luggage.","You snore louder than the engine.","Save him a seat","Check the stub","Window, please. I want to see the ocean before it sees me.","It was punched tomorrow. Please don't tell the driver."],
["If I get home, who will you talk to?","This broken radio. It knows all my jokes.","I know them too.","Give him your number","Leave a message","I'll call once. Two clicks means I got home too.","I put your message after the beep. I kept the laugh."]]
function book16(){return S.post16??={choices:{},scores:{},helps:{},trips:{},gifts:{},marks:{}}}
function warmth(){return Object.values(book16().choices).filter(v=>v===0).length}
function radio16(){
 close();let z=book16(),l=S.l,a=tracks16[l],choice=z.choices[l]
 let finish=j=>talk([['Luna',a[3+j]+'.'],['Bobo',a[5+j]],...(l===11&&S.streak>=3?[['Bobo','I spent this whole journey trying to get you home.'],['Bobo',"Now I'm wondering if Earth is safer without you."]]:[]),['Receiver',choice!=null?'Signal replay • Already collected':j?'A map fragment • Hint charm':'A warm signal • Rice ball']],map,'radio16')
 if(choice!=null)return talk([['Luna',a[0]],['Bobo',a[1]],['Luna',a[2]]],()=>finish(choice),'radio16')
 talk([['Luna',a[0]],['Bobo',a[1]],['Luna',a[2]]],()=>{
  screen('<small>BOBO   /   SIGNAL '+globalGate(l)+'</small><h2>'+a[2]+'</h2><div class=row>'+[0,1].map(j=>act(a[j+3],()=>{
   if(z.choices[l]!=null)return
   z.choices[l]=j;S.bag[j?3:0]++;save();snd('bond');finish(j)
  },j?'slim':'jade')).join('')+'</div>')
 },'radio16')
}
function studio16(){
 if(mode!=='map')return
 let z=book16(),l=S.l
 popup('<small>BOBO’S RADIO   /   '+Object.keys(z.choices).length+' of 12 conversations</small><h2>Practice studio</h2><p>Five cards • No hearts lost. Score 4/5 to earn 8 coins once per mode per district. For tiles, translate the English sentence and leave two distractors or any optional words unused.</p><div class=row>'+act('Pictures • Gate '+globalGate(l),()=>{close();fight('gallery')},'gold')+act('Translation tiles • Gate '+globalGate(l),()=>{close();fight('builder')},'jade')+act(z.choices[l]==null?'Talk to Bobo':'Replay signal',radio16,'jade')+'</div><p>Warm signals '+warmth()+' • Two unlock one emergency rescue. Map fragments give hint charms.</p><div class=panel>'+names.map((n,i)=>i<=l?'<div class=row><span>'+globalGate(i)+' • '+n+'　Pictures '+(z.scores[i]??0)+'/5 '+(z.scores[i]>=4?'★':'')+' • Tiles '+(z.tiles?.[i]??0)+'/5 '+(z.tiles?.[i]>=4?'★':'')+'</span>'+(i<l&&S.scenes[i]?.done?act('Return • '+n,()=>return16(i),'slim'):'')+'</div>':'').join('')+'</div><p>Return to a cleared district for a short memory duel. Your current position and story remain intact.</p>')
}
function return16(i){
 close();let role=D.story[i].name,alive=S.scenes[i].alive
 let lines=alive?[[role,!i?'You can read all that now? When we met you could barely say hello.':'Last time you needed the whole street to hold the gate. Try it alone.'],['Luna','Keep the gate open. I know these words.']]:[['Luna','The street is quiet. Even the bell is gone.'],['Bobo','There is still a lesson scratched into the gate.']]
 talk(lines,()=>fight('memory'+i),alive?[302+Math.floor(i/4),i%4]:'radio16')
}
function select16(b,j){
 let l=b.memory??S.l,z=book16()
 let pool=D.Q[l].filter(q=>q.pool==='field'&&(b.builder?q.type===1&&q.tile:(b.gallery||b.id==='w3')?q.picture:q.type===([0,3,1,4,5,2][j%6])))
 let available=pool.filter(q=>!b.used16.includes(q.id))
 if(!available.length)available=pool
 let unseen=available.filter(q=>!z.marks[q.id]);if(b.builder&&j%2===0&&unseen.some(q=>q.chunks))unseen=unseen.filter(q=>q.chunks)
 let q=mix(unseen.length?unseen:available).sort((a,c)=>Number(b.families.includes(a.family))-Number(b.families.includes(c.family)))[0]
 b.used16.push(q.id);b.families.push(q.family);z.marks[q.id]=1
 if(Object.keys(z.marks).length>1000)z.marks={}
 return q
}
function finish16(b){
 let z=book16(),l=b.memory??S.l,score=b.good
 let reward=''
 if(b.gallery){
  let board=b.builder?(z.tiles??={}):z.scores;let old=board[l]||0;board[l]=Math.max(old,score)
  if(old<4&&score>=4){S.coin+=8;reward=b.builder?' • New scroll +8 文':' • New print +8 文';snd('unlock')}
 }else if(!z.trips[l]&&score===b.total){z.trips[l]=true;S.bag[3]++;reward=' • Hint charm +1';snd('bond')}
 save()
 let lines=b.gallery?['You can always retake the pictures.','Look at one detail at a time.','Start with the action, then check who did it.','One more for a print.','I’m hanging this one over the radio.','Five for five! Can I have an autograph?']:[]
 screen('<small>'+names[l]+' • '+(b.builder?'Translation tiles':b.gallery?'Picture studio':'Memory duel')+'</small><h2>'+score+' / '+b.total+reward+'</h2><p>'+ (b.builder?(score>=4?'Bobo: I heard that all the way across the gate.':'Bobo: Try reading it aloud before you check.') :b.gallery?lines[score]:score===b.total?'Luna: I used to need a whole battle. Now I can read the gate in two moves.':'Bobo: It’s still here if you want another go.')+'</p><div class=row>'+act('Continue',map,'gold')+act('Try again',()=>fight(b.id),'slim')+'</div>')
}
function camera16(){
 hall15();box(0,0,320,180,'#050f20ad')
 let n=tick-start,x=207+Math.max(0,70-n*2),y=70+Math.sin(n*.07)*2
 sprite(296,2,68,102,66)
 box(x-31,y-22,62,43,'#342134');box(x-28,y-19,56,37,'#a45630');box(x-25,y-16,49,26,'#193249')
 box(x+10,y-46,2,26,'#efd590');box(x+9,y-48,4,4,'#ffd167')
 for(let k=0;k<18;k++){let h=2+Math.abs(Math.sin(k*.7+n*.12)*8);box(x-23+k*2.6,y-3-h,1,h*2,'#7bf7dc')}
 for(let j=0;j<3;j++)oval(x+9+j*6,y+14,2,2,'#ffcf78')
 for(let k=0;k<3;k++){let a=(n+k*16)%48;box(x+13+a*.48,y-47-a*.22,2,2,'#ffc967')}
 txt(148,21,'SIGNAL  '+String(globalGate(S.l)).padStart(2,'0')+'   /   '+names[S.l],'#ffdb92',8)
}

function lesson16(b,j,q){
 b.echo16=false;b.blur16=false
 if(b.w&&b.id==='w4'&&j===1){
  let hit=S.errors.map(e=>lookup[e.id]).find(x=>x?.type===4&&x.id!==b.q?.id&&D.Q.slice(0,S.l+1).some(qs=>qs.includes(x)))
  if(hit){q=hit;b.echo16=true}
 }
 if(b.v&&j%4===0){
  let ordered=[0,1,2,3,4,5].map(i=>[i,(S.misses16?.[i]||0)/((S.misses16?.[i]||0)+S.stats[i]+2)]).sort((a,c)=>c[1]-a[1])
  if(ordered[0][1]>0){q=drawCard('field',ordered[0][0]);b.echo16=true}
 }
 if(!market&&b.g&&S.l===1&&[1,2].includes(j)&&reading.py())b.blur16=true
 if(b.w&&b.id==='w3'&&j===0)q=select16(b,j)
 if(b.w&&b.id==='w5'&&j%2===0){
  let pool=D.Q[S.l].filter(v=>v.type===5&&v.id.startsWith('C16-')&&!b.used16.includes(v.id))
  if(pool.length){q=mix(pool)[0];b.used16.push(q.id)}
 }
 if((b.w||b.gallery)&&b.id==='w3'&&b.used16.includes(q.id)&&j>0)q=select16(b,j)
 if(!b.used16.includes(q.id))b.used16.push(q.id)
 return q
}
function move16(b){
 if(!b.rh)return ''
 if(b.blur16)return '<small>Seal • Pinyin hidden on this turn. </small>'+act('Reveal',()=>{b.blur16=false;question()},'slim')
 if(b.echo16)return '<small>'+(b.v?B.name+' targets a weak skill':'Mirror • A missed reading returns')+' • Solve for a shield.</small>'
 if(!b.w)return ''
 return '<small>'+['Lantern • Read without pinyin for extra armor damage.','Bell • Finish a translation without Undo for extra power.','Ink • Two correct gaps in a row charge a shield.','Lens • Three correct pictures win a charm once per gate.','Mirror • Your missed readings can return.','Judge • Solve a grammar gap without a hint for extra power.'][+b.id[1]]+'</small>'
}
function watch16(b,ok){
 let q=b.q,z=book16()
 if(!ok){S.misses16??=[0,0,0,0,0,0];S.misses16[q.type]=(S.misses16[q.type]||0)+1;return ''}
 if(b.echo16&&b.rh){b.rh.shield++;return ' • Mirror broken +1 shield'}
 if(b.w&&b.id==='w2'&&b.rh.chain&&b.rh.chain%2===0){b.rh.shield++;return ' • Ink shield'}
 if(b.w&&b.id==='w3'&&b.good===2&&!z.gifts[S.l]){z.gifts[S.l]=1;S.bag[3]++;return ' • Lens charm +1'}
 return ''
}
function photo16(q){
 if(!q.pic)return ''
 return '<div class=paper15>'+q.pic+'</div>'
}
function zoom16(q){popup('<div class="zoom16">'+photo16(q)+'</div><p>'+esc(q.h)+'</p><div class=q>'+esc(q.prompt)+'</div>')}
function detour16(l){
 let z=book16()
 if(l===4&&!z.shop){z.shop=true;S.bag[1]++;save();return talk([['Luna','The shop is empty. His tea is still steaming.'],['Receipt','If they ask, you saw me leave alone. Take the fruit. Hide the seeds.'],['Bobo','There are tiny footprints in the snow. He got the kids out.'],['Ledger','Star fruit +1. Someone turns the sign back to OPEN.']],()=>{map();shop()},'radio16')}
 shop()
}
function dream16(){
 let z=book16()
 if(z.dream)return false
 z.dream=true;save()
 talk([['Luna','I know that sound. The lid on our rice cooker never fit.'],['Mom','Two bowls tonight. Bring your friend.'],['Luna','Mom? You know about Bobo?'],['Radio','Click. Click.'],['Bobo','You were asleep for eleven seconds. Who set this table?']],map,'radio16')
 return true
}


function sayTile16(v){question();say(v)}
 function tileNote16(b,v){
 let q=b.q,words=b.tiles.map(i=>b.options[i])
 if(!v)return 'Build a sentence before checking. '
 let alts=q.accepted
 if(alts.some(a=>a.startsWith(v)))return 'Good start. Your sentence still needs an ending. '
 let bad=words.find(w=>!alts.some(a=>a.includes(w)))
 if(bad){
 let reason=['我','他','她','你','您','我們','你們','他們','哥哥','妹妹','爸爸','媽媽','姊姊','弟弟','李大文','林東明','陳心美'].includes(bad)?'Check who is speaking or acting. ':['喝','吃','走路','騎','打球','唱歌','跳舞','跑步','開車','坐','聽音樂','看電視'].includes(bad)?'Check the action in the English sentence. ':'Check the meaning of this tile. '
 return reason+esc(bad)+' is not needed here. '
 }
 if(alts.some(a=>[...a].sort().join('')===[...v].sort().join('')))return 'The words are there. Check their order. '
 let i=0;while(i<words.length&&alts.some(a=>a.startsWith(words.slice(0,i+1).join(''))))i++
 return 'Check the phrase around tile '+(i+1)+'. '
 }

const milestones=[
["Meeting someone","Greet someone and ask their name.","你好！你叫什麼名字？","Hi! What’s your name?","Introduce yourself.","我叫陳心美。","My name is Chen Xinmei.","Answer with your own name."],
["My family","Ask about family size.","你家有幾個人？","How many people are in your family?","Count people and name family members.","我家有三個人，爸爸、媽媽和我。","There are three people in my family — Dad, Mom and me.","Describe your own family."],
["In the classroom","Ask how many classmates there are.","你們班有幾個同學？","How many students are in your class?","Use 兩 before 個 and 也 to say “also”.","我們班也有兩個女生。","Our class also has two girls.","Say that your class also has six boys."],
["At breakfast","Ask what’s for breakfast.","今天早飯有什麼？","What’s for breakfast today?","Add another item with 還有.","有麵包，還有牛奶。","There’s bread and there’s also milk.","Offer fruit and juice instead."],
["Seasons and feelings","Talk about a season you like.","我喜歡夏天。","I like summer.","Contrast ideas and describe how hot or cold it feels.","可是我覺得今天有一點熱。","But I think it’s a little hot today.","Say you like winter but today is too cold."],
["Birthdays","Ask for a birthday by month and day.","你的生日是幾月幾號？","When is your birthday?","Give a date in month–day order.","我的生日是十一月二十八號。","My birthday is November 28.","Give your own birthday, then ask a friend."],
["Drawing together","Ask what someone can draw.","你會畫雪人嗎？","Can you draw a snowman?","Invite someone to join you.","我們一起畫圖吧！","Let’s draw together!","Invite a friend to draw a big snowman."],
["After class","Ask what happens after class.","你下課以後做什麼？","What do you do after class?","Describe a habit with 常常.","我下課以後常常聽音樂。","I often listen to music after class.","Describe your own after-class routine."],
["Finding things","Ask where something is.","我的玩具在哪裡？","Where are my toys?","Locate several things with 都 and a position word.","你的玩具都在沙發下面。","Your toys are all under the sofa.","Say the toys are all on the table."],
["Family photos","Ask who’s in a photo.","照片裡的人是誰？","Who’s in the photo?","Identify people by position.","左邊是爺爺，右邊是奶奶。","Grandpa is on the left and Grandma is on the right.","Switch their places and describe the photo again."],
["Getting to school","Ask about everyday travel.","你平常怎麼去學校？","How do you usually get to school?","Describe a way of getting somewhere.","我平常騎自行車去學校。","I usually ride my bike to school.","Say you usually walk but want to take the school bus today."],
["Making a phone call","Open a call and ask for someone politely.","喂，您好！請問陳太太在家嗎？","Hello! Is Mrs. Chen home?","Tell the listener your surname and your full name.","我姓李，我叫李大文。","My surname is Li. My name is Li Dawen.","Call a friend, introduce yourself and ask for Mrs. Chen."]
]
function milestone(){
 const m=milestones[S.l]
 const line=i=>'<section class="msCard"><b>'+m[i]+'</b><div class=row><span class="msExample">'+m[i+1]+'</span>'+act('♪ Listen',()=>say(m[i+1]),'slim jade')+'</div>'+m[i+2]+'</section>'
 popup('<small>MILESTONE · '+String(globalGate(S.l)).padStart(2,'0')+(market?' / 24':' / 12')+'</small><h2>里程碑 · '+m[0]+'</h2><strong>Now you can…</strong>'+line(1)+line(4)+'<b class=jade>Your turn</b><p>'+m[7]+'</p>'+act('Review words & grammar',study,'slim'))
}
// The classroom code check remains shared. A new chapter changes content, not mechanics.
let market=false
const bell={...D}, firstLists=[names,tribes,odd,tales,tracks16,secrets15,milestones,side].map(a=>a.slice())
const districts2=Market.story.map(r=>r.district)
const secondLists=[districts2,'Quill Scale Till Ladle Leaf Lantern Pillow Paw Needle Stamp Cage Minute'.split(' '),'Ink Thief|Weight Moth|Voucher Eel|Tray Snail|Rent Crow|Night Jar|Sleep Moth|Collar Rat|Magnet Kite|Post Beetle|Film Fox|Minute Hand'.split('|'),Market.tales,Market.tracks,Market.secrets,Market.ms,Market.story.map((r,i)=>['Read the witness statement. '+Market.ms[i][1]+'.','Recover the second stamp. '+Market.ms[i][4]+'.'])]
const globalGate=i=>i+(market?13:1)
const districtI=district,districtII=streets22.map(a=>a.plan)
function selectChapter(two){district=two?districtII:districtI;
 market=!!two
 const source=market?Market:bell
 for(let k of ['Q','less','story','locks','tide'])D[k]=source[k]
 ;[names,tribes,odd,tales,tracks16,secrets15,milestones,side].forEach((list,i)=>list.splice(0,list.length,...(market?secondLists:firstLists)[i]))
 Object.assign(villages,market?{1:'Copper Wharf',4:'Seed Exchange',7:'Collar Street',10:'Film Arcade'}:{1:'River Market',4:'Hill Pharmacy',7:'Temple Fair',10:'Port Station'})
}
function releaseNotes(){
 let backup;try{backup=localStorage.getItem(slot+'.bellBackup')}catch{}
 popup('<small>STARLING · '+(DEV?'Developer':'Student')+'</small><h2>What’s new in v2.5.1</h2>'+(backup?act('Export pre-transfer backup',()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([backup],{type:'application/json'}));a.download='Starling-before-market.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)},'slim jade'):'')+'<section class=msCard><b>v2.5.1 · Reading and grammar corrections</b><p>471 cards revised. Read for actions and details, compare plans with outcomes, and use context to choose a word. Two breakfast dialogues now use your device voice. Existing saves keep their progress.</p></section><section class=msCard><b>v2.5.0 · Letters from home</b><p>New grammar sets rotate answers at every level. Later questions start in Mandarin with optional English help. Complete a Post Office task in each hall, or open it from the Journal. Your five skill scores travel with you into Chapter II.</p></section><section class=msCard><b>v2.4.0 · The district post</b><p>Read messages, timetables and menus in both chapters. Grammar uses context clues. Review five skill scores in your journal. Return to each Chapter II district contact for a delivery after the first job.</p></section><section class=msCard><b>v2.3.2 · One answer per reading question</b><p>Your choice is scored immediately. Supporting lines appear in the review. Press Next to continue. Vocabulary and gap questions now test everyday words instead of personal names.</p></section><section class=msCard><b>v2.3.1 · Match the speakers</b><p>Each choice names both speakers. After-class plans now specify the time. Review the numbered clues after answering. District objects now use transparent silhouettes.</p></section><section class=msCard><b>v2.3.0 · Read the clues</b><p>Choose the supporting passages and compare illustrated scenes. The reading room adjusts passage length and tracks previous texts. Open Journal → Learning report to review difficult words and export progress.</p></section><section class=msCard><b>v2.2.0 · Bridge districts</b><p>Cross the canals on timber bridges. Walk behind shops, explore the courtyards and look for each district’s landmark. Tea rooms, homes and halls have their own floors and furniture.</p></section><section class=msCard><b>v2.1.0 · Read and explore</b><p>Both chapters now have graded reading, evidence checks and scene choices. Find Pictures &amp; Reading in each hall. Wrong chest answers awaken Vaultjaw. Explore twelve Market districts with new guardians and recorded listening prompts.</p></section><section class=msCard><b>Chapter I · Closer choices</b><p>Compare numbers with numbers, people with people and words with related meanings. Read the clues before you choose.</p></section><section class=msCard><b>Chapter II · The Market of Borrowed Days</b><p>Follow the used ticket through gates 13–24. Try the three new specialists, find the hidden rooms after gates 15, 19 and 23 and recover the second coordinate. Check the Milestone near each exit.</p></section><section class=msCard><b>Your progress</b><p>Continue or import your Chapter I save. Use the last hall exit to board with your gear, bonds and learning history. Starting Chapter II separately gives you a fresh profile. Ask Yao for each gate code.</p></section><details><summary>v1.6.3 · Milestones</summary>Two speaking examples, audio and a personal challenge at every gate. v1.6.2 improved gate arrivals.</details>')
}
function beginMarket(carry){
 let stored;try{stored=localStorage.getItem(slot)}catch{};if(!carry&&stored&&!confirm('Start a fresh Chapter II save? This replaces the active autosave. Export it first to keep it.'))return
 close();let prev=carry?S:null
 if(prev||stored)try{localStorage.setItem(slot+'.bellBackup',prev?JSON.stringify(prev):stored)}catch{}
 S=fresh();S.chapter=2;S.tutorial=true;S.asked=true;S.room='dock';S.passed=12
 if(prev){
  for(const k of ['skills24','log23','decks23','words21','skill21','past21','coin','bag','kills','spares','streak','stats','bonds','errors','echo15','misses16','milo','sela'])if(prev[k]!=null)S[k]=JSON.parse(JSON.stringify(prev[k]))
  S.history={scenes:prev.scenes,record:prev.record,post16:prev.post16,unlocked:prev.unlocked}
  let z=soul();S.history.paths=z.paths;S.history.recall=z.recall;z.paths={};z.recall={};z.room=0
 }
 selectChapter(true);prepareStats();save();B=null;music(2)
 let a=[['Conductor','You again? You used that ticket yesterday.'],['Luna','Yesterday I was trying to call home.'],['Conductor','Your seat was paid for. In full.'],['Luna','With what?'],['Conductor','Tomorrow.']]
 if(prev)a.push(['Luna',prev.scenes[0]?.alive?'Flint hid a spare key in my bag. It fits the ticket punch.':'The punch leaves the shape of a broken metal hand.'])
 a.push(['New kid','You sat beside me yesterday. Look, here we are.'],['Luna','The glue on the back of that photo is still wet.'],['Bobo','Start at the school register. I’ll keep the ticket.'])
 talk(a,boarding,'market')
}
function prepareStats(){for(let i=0;i<9;i++){S.stats[i]??=0;if(S.misses16)S.misses16[i]??=0}}
function boarding(){mode='film';film='market';advance=null;screen('<small>CHAPTER II　 /　 13 – 24</small><h2>The Market of Borrowed Days</h2><p>One ticket. Two passengers. Find the other student at the school.</p>'+act('Gate 13 · New classmates',()=>door(0),'gold')+act('Title',title))}
function marketEnter(i){
 S.l=i;S.shield=40;S.steps=0;S.checkpoint=null;let f=F()
 travel('road',271,212)
 if(f.met)return
 f.met=true
 let r=R(),last=S.scenes[i-1],lines=[...echoReturn()]
 if(last){
  lines.push(['Luna',last.endingShot||r.district],['Bobo',D.story[i-1].hook])
  if(last.a||last.b)lines.push(['Message from '+D.story[i-1][last.a?'a':'b'][1],D.story[i-1][last.a?'a':'b'][2]])
  if(!last.alive)lines.push(['Luna','No one will be there to let us back through.'])
 }
 if(i===11&&route()===2)lines.push(['Abandoned till','The last boat has sailed.'],['Bobo','They got away. Why is that clock still breathing?'])
 else lines.push([r.name,r.intro],['Luna',r.response],[r.name,r.why])
 save();talk(lines,map,'market')
}
function marketGate(){
 let f=F(),r=R()
 if(f.route==null){
  f.route=route();f.guardianId=marketKeeper();save()
  return talk([[marketKeeper(),path()[4]],['Luna',path()[5]],['Bobo',path()[0]+'. Follow the jade arrow.']],map,'market')
 }
 if(!f.second)return talk([['Bobo',goal()+'. Follow the jade arrow.']])
 f.gway=[];f.guard=true;f.gx=272;f.gy=72;f.chase=false;save()
 let lines=[['Luna','Both seals match. '+path()[0]+'.'],[marketKeeper(),r.why]]
 if(S.l===11)lines=f.route===2?[['Hour Child','You came looking for an old man. I’m everything he took.']]:[['Mother','Sit down. Your soup will get cold.'],['Yearbroker','Look! She remembers me. She picked out every bit of green onion.'],['Mother','Young man, I always pick them out for you.'],['Luna','One bead stops moving on the abacus.']]
 return talk(lines,map,'market')
}
function loneChild(){return S.l===11&&F().route===2}
function marketKeeper(){return S.l===11&&F().route===2?'Hour Child':R().name}
function marketPuzzle(k){
 const f=F(),idx=k==='one'?1:2,p=path(),pool=D.Q[S.l].filter(q=>q.type===(idx===1?2:5)&&!q.tile)
 const q=pool[(f.route*17+S.l*5+idx)%pool.length]
 popup('<small>'+p[0]+'</small><h2>'+p[idx]+'</h2>'+promptHTML(q)+'<div class=row>'+mix(q.options).map(v=>act(v,()=>{
 if(v!==q.accepted[0])return trap21(k);
 close();f[idx===1?'first':'second']=true;f.evidence=p[idx];save();snd('unlock')
 talk([['Luna',q.audioAfter],['Bobo',idx===1?'The ink is still warm. Check the '+p[2].toLowerCase()+'.':'Both marks are copies of our ticket. Back to the north gate.']],map)
 })).join('')+'</div><p id=try2></p>')
}
function extra2(){
 if(F().extra)return
 const l=S.l,s=F().route===2
 let lines=l===2?[['Yearbroker','I printed one extra receipt. Which dinner would you take away?'],['Luna','Neither. Show me who paid twice.']]:l===5?[['Nian’s shadow','Six envelopes. Six stolen nights. Ten knots.'],['Bobo','Read the first six gates again. We need seven correct answers.']]:l===8?[['Yearbroker','A compass can find your house. It can’t make somebody wait for you.'],['Luna','Then let me use the phone.']]:s?[['Hour Child','Every six answers I get another year. How many did you take?']]:F().route===0?[['Mother','I don’t remember your birthday. I still know how you like your soup.'],['Luna','Let’s put those memories back where they belong.']]:[['Yearbroker','You can have the years back. Leave me the minute before she forgot.'],['Luna','She gets to decide what to do with that minute.']]
 talk(lines,()=>fight(l===5?'tide':'varr'),'market')
}
function boss2(){return S.l===11?['Mother’s memories','Yearbroker','Hour Child'][F().route??1]:S.l===5?'Midnight knots':'Yearbroker • Projection'}
function after2(b,m){
 let f=F(),l=S.l,r=R(),lines=[]
 if(b.g){
  f.done=true;f.alive=m;f.guard=false;f.heard=true;f.endingShot=path()[3]
  if(![2,5,8,11].includes(l))S.passed=Math.max(S.passed,l+13)
  lines=l===11?[['Luna','The lock on the vault falls open.'],['Bobo','One more signal. Check the light at the end of the hall.']]:[[m?r.name:'Luna',m?r.mercy:r.kill],['Luna',r.end],['Afterimage',f.endingShot]]
 }else if(b.v||b.t){
  f.extra=true;S.passed=Math.max(S.passed,l+13)
  if(l===11){f.resolution=m;f.alive=m
   lines=f.route===2?[['Hour Child','I can hear the harbor now.'],['Luna','The clocks empty into the water.']]:m?[['Yearbroker',r.mercy],['Mother','What’s your name, young man?'],['Luna','He opens every till. The stolen hours run home.']]:[['Luna',r.kill],['Till','Refund complete. No operator present.']]
   lines.push(['Luna',r.end])
  }else lines=[['Luna',f.endingShot],['Bobo',r.hook]]
 }else if(b.id==='odd'){f.odd=true;lines=[['Bobo','The stamp is free. Check the '+path()[1].toLowerCase()+'.']]}
 else if(b.id==='patrol'){f.patrol=true;f.chase=false}
 return lines
}
function marketEnding(){
 S.finished=true;S.passed=24;save();mode='film';film='market';advance=null
 let f=F()
 screen('<small>CHAPTER II　 /　 24 OF 24</small><h2>The unopened harbor</h2><p>'+(f.route===2?'The Hour Child’s last second washes up as a paper boat.':f.resolution?'Every calendar turns to a different tomorrow.':'The last refund arrives at an empty counter.')+' The ticket is real this time. Two coordinates recovered. A distress call is coming from a harbor that has never opened.</p>'+act('Export for Chapter III',download,'gold')+act('Return to the hall',()=>{S.finished=false;travel('hall')})+act('Title',title))
}
function nineCount(){return Object.keys(soul().learned).filter(k=>k.startsWith('B2L')).length}
function spiral2(b,j,q){
 if(b.mini||b.t||b.s||!j||[3,4].includes(q.type))return q
 S.rotation2??=0;const t=q.type,roll=S.rotation2++%10
 let pool=roll===1?S.errors.map(e=>lookup[e.id]).filter(x=>x&&x.type===t):roll===4?bell.Q.flat().filter(x=>x.pool==='field'&&x.type===t):[6,8].includes(roll)?D.Q.slice(0,S.l).flat().filter(x=>x.pool==='field'&&x.type===t):[]
 pool=pool.filter(x=>!b.used16.includes(x.id)&&(!x.listen||(!muted&&voice)))
 if(!pool.length)return q
 let a=mix(pool)[0];b.used16.push(a.id);return a
}
function marketSky(){
 panorama21(0,0,320,180);box(0,0,320,180,'#15112d99')
 const x=236,y=76
 oval(x,y,57,57,'#47243a');oval(x,y,55,55,'#f9c57d');oval(x,y,53,53,'#142c40')
 for(let i=0;i<60;i++){let a=i*Math.PI/30;box(x+49*Math.cos(a),y+49*Math.sin(a),i%5?1:3,i%5?1:3,'#ffdf96')}
 for(let s of [1,6])for(let j=0;j<(s===1?27:42);j++)box(x+j*Math.cos(tick*.004*s),y-j*Math.sin(tick*.004*s),2,2,s===1?'#ffad67':'#73d8cf')
 for(let i=0;i<9;i++){let a=(tick*.45+i*47)%365-25,b=24+i*15;box(a,b,26,12,'#eed8a6');box(a+2,b+3,20,1,'#814944');box(a+3,b+6,11,1,'#814944');box(a+18,b+6,5,4,'#bb4c32')}
 sprite(296,2,82,139,74)
}


$('release').onclick=releaseNotes
$('release').onkeydown=e=>e.stopPropagation()

 const errands23=[
 ['Lost library card','新同學說：「我叫張莉。這本書不是我的，是方友朋的。我只是幫他拿。」','Whose name belongs on the loan card?','方友朋','張莉','李大文','The borrower gets the book back. The card has tomorrow’s date on it.'],
 ['A second pay slip','媽媽以前在銀行工作，現在跟爸爸在電腦公司上班。銀行的信是給以前的同事的。','Where should you deliver Mom’s current pay slip?','電腦公司','銀行','學校','The clerk finds two salaries for the same day. Someone worked that day twice.'],
 ['A missing basket','青菜和米已經買好了。妹妹說家裡沒有魚，可是還有牛肉。媽媽只要我們買家裡沒有的。','What should go into the basket?','魚','青菜','牛肉','The fishmonger crosses out an extra date on your receipt.'],
 ['The wrong tray','哥哥要先喝湯再吃麵。妹妹要漢堡。湯和漢堡都已經送到了。','Which dish still needs to leave the kitchen?','麵','湯','漢堡','A bowl goes to the empty seat. A spoon starts moving.'],
 ['The gardener’s album','春天我拍白花，秋天我拍黃葉。外婆要看秋天的照片，不是春天的。','Which photo should the gardener send?','黃葉','白花','紅花','A dry leaf falls out of the photo. It turns green in your hand.'],
 ['The last envelope','爸爸說：「紅包先給妹妹，再給哥哥。」妹妹的紅包已經拿走了。哥哥還在等。','Who is waiting for the remaining envelope?','哥哥','妹妹','爸爸','Inside the envelope is a minute that never happened.'],
 ['Late checkout','他起床以後洗了臉，也刷了牙。早飯還沒吃，校車已經來了。','What did the guest have no time for?','吃早飯','刷牙','洗臉','The hotel wakes him up again. This time he has time for breakfast.'],
 ['A collar with no name','小狗在院子裡，黑貓在桌子下面。妹妹說白兔才是她的寵物，牠在沙發後面。','Where is the pet that belongs to the little sister?','沙發後面','桌子下面','院子裡','The rabbit has been guarding a little brass key.'],
 ['Compass repair','教室在校門口的北方。足球場在教室的東方。你已經從校門口走到教室了。','Which way now to reach the field?','東方','北方','西方','A second needle on the compass points toward yesterday.'],
 ['A forwarding address','阿姨本來住在紐約，去年搬到法國。下個月才要去臺灣旅行。信要寄到她現在住的地方。','Where should the clerk forward the letter?','法國','紐約','臺灣','The stamp shows a harbour where no ship has arrived yet.'],
 ['Closing time','早上看了猴子，下午看了長頸鹿。妹妹最想看的企鵝今天沒有出來。她說下次一定要先去找牠們。','Which animals should go first on the next visit?','企鵝','猴子','長頸鹿','The keeper tears up a ticket for a day the zoo never opened.'],
 ['One minute left','外婆在電腦上看得到我，卻聽不到我說話。我說可以寫信，可是外婆說她現在就想聽我的聲音。','Which action meets Grandma’s request immediately?','打電話','寫信','傳照片','The clock stops. For one whole minute, nobody asks her to hurry.']
]
function errand23(){
 let f=F(),[name,prompt,h,a,b,c,end]=errands23[S.l]
 if(f.errandDone)return task24()
 popup('<small>District request</small><h2>'+name+'</h2><div class=q>'+esc(prompt)+'</div><p>'+h+'</p><div class=row>'+mix([a,b,c]).map(v=>act(v,()=>{
 if(f.errandDone)return
 close()
 if(v!==a){snd('wrong');return talk([['Bobo','Check the details again. The original plan may have changed.']],map)}
 f.errandDone=true;S.coin+=6;save();snd('unlock');talk([['Bobo',end],['Luna','Request complete • +6 文. Talk to me again for a delivery.']],map)
 })).join('')+'</div>')
}
title();frame()




function trap21(k){
 close();snd('wrong');(F().traps??={})[k]=true;save();fight('mimic');B.source=k
}
function loot21(){
 let f=F();if(f.loot)return
 let q=lookup[f.lock21]||drawCard('field',0);f.lock21=q.id;save()
 popup('<small>LOCKED CHEST • One mistake wakes the mimic</small>'+promptHTML(q)+'<div class=row>'+mix(q.options).map(o=>act(esc(o),()=>{if(o!==q.accepted[0])return trap21('loot');close();give21()})).join('')+'</div>')
}
function give21(){
 let f=F(),j=1+S.l%2*2;if(f.loot)return map()
 f.loot=true;S.bag[j]++;snd('unlock');save();talk([['Bobo',items[j]+' found. Esc opens your bag.']],map)
}
const jobs25=[{"title":"新朋友","loc":"校門口","info":"你好！我叫小文。你叫什麼名字？","goal":"先跟他打招呼，再說自己的名字。","labels":["打招呼","自我介紹"],"options":[["你好","他好","再見"],["我叫小安","他叫小安","你叫小安"]],"why":"你好 → 我叫小安。用「我」介紹自己。","en":"Greet the new student, then introduce yourself."},{"title":"全家福","loc":"照片背面","info":"我有一個哥哥、一個妹妹。媽媽和爸爸都是老師。","goal":"先找比我大的兄弟，再算家裡有幾個人。","labels":["家人","人數"],"options":[["哥哥","弟弟","妹妹"],["五個人","四個人","三個人"]],"why":"爸爸、媽媽、哥哥、妹妹和我，一共五個人。","en":"Pick the older sibling and count everyone including the writer."},{"title":"教室點名","loc":"三班","info":"男生六個／女生五個／今天兩個男生沒來。","goal":"幫老師算今天來了多少人。","labels":["男生","全班到的人"],"options":[["四個","六個","三個"],["九個","十一個","八個"]],"why":"六個男生只來四個，再加五個女生。","en":"Count the boys present, then everyone present."},{"title":"早飯訂單","loc":"早餐店","info":"哥哥要吃麵包、喝牛奶。妹妹和哥哥吃一樣的東西，可是想喝果汁。","goal":"請幫妹妹準備早飯。","labels":["吃的","喝的"],"options":[["麵包","蘋果","蛋"],["果汁","牛奶","水"]],"why":"妹妹跟哥哥吃一樣的麵包，喝的不一樣。","en":"Pack the younger sister’s food and drink."},{"title":"天氣日記","loc":"星期五","info":"昨天很冷。今天比昨天熱一點，可是還是有一點冷。我不想喝冰的。","goal":"選今天的天氣和飲料。","labels":["天氣","飲料"],"options":[["有一點冷","太熱了","很熱"],["熱牛奶","冰牛奶","冰果汁"]],"why":"今天還是有一點冷，說話的人不要冰的。","en":"Match today’s weather and the drink."},{"title":"生日送件","loc":"禮物店","info":"姊姊三月八號生日，弟弟三月十號生日。弟弟要漫畫。","goal":"送給弟弟的禮物要早一天到。","labels":["送到的日子","禮物"],"options":[["三月九號","三月七號","三月十號"],["漫畫","玩具","蛋糕"]],"why":"三月十號的前一天是三月九號。","en":"Deliver the younger brother’s gift a day early."},{"title":"雪人畫室","loc":"老師的話","info":"頭要比身體小，鼻子要很大。眼睛不要畫得太大。","goal":"先選頭，再選鼻子。","labels":["頭","鼻子"],"options":[["小頭","大頭","不畫頭"],["大鼻子","小鼻子","不畫鼻子"]],"why":"頭小、鼻子大，眼睛也不要太大。","en":"Choose the head and the nose for the drawing."},{"title":"放學安排","loc":"活動室","info":"跑步在唱歌以前。跳舞要等唱完歌才開始。","goal":"排好三個活動。","labels":["第一個","第二個","第三個"],"options":[["跑步","唱歌","跳舞"],["唱歌","跑步","跳舞"],["跳舞","唱歌","跑步"]],"why":"先跑步，再唱歌，最後跳舞。","en":"Put the three activities in order."},{"title":"找書","loc":"房間留言","info":"哥哥的書在桌子上。我的書不在桌子上，在沙發下面。看完請放到桌子後面。","goal":"借我的書，再把它放好。","labels":["去哪裡拿","放回哪裡"],"options":[["沙發下面","桌子上面","桌子後面"],["桌子後面","沙發下面","桌子下面"]],"why":"沙發下面拿，桌子後面放。","en":"Find the writer’s book and return it as requested."},{"title":"照片排隊","loc":"照相館","info":"媽媽站在爸爸的左邊，奶奶在爸爸的右邊。只有這三個人。","goal":"從照片左邊排到右邊。","labels":["左邊","中間","右邊"],"options":[["媽媽","奶奶","爸爸"],["爸爸","奶奶","媽媽"],["奶奶","媽媽","爸爸"]],"why":"爸爸在媽媽和奶奶中間。","en":"Arrange the photo from left to right."},{"title":"上學路線","loc":"校車站","info":"今天早上校車不來，爸爸要開車送我。下課以後校車會來接我。","goal":"選今天去學校和回家的方法。","labels":["去學校","回家"],"options":[["坐爸爸的車","坐校車","走路"],["坐校車","走路","坐爸爸的車"]],"why":"只有早上的校車不來。","en":"Plan the morning and return trips."},{"title":"接電話","loc":"家裡的電話","info":"我是王老師。請告訴媽媽，我今天下午不在家。請她晚上打我的手機。","goal":"幫媽媽記下回電話的時間和方法。","labels":["時間","電話"],"options":[["晚上","下午","早上"],["手機","家裡的電話","學校的電話"]],"why":"王老師要媽媽晚上打手機。","en":"Note when and how Mom should call back."},{"title":"社團櫃台","loc":"報名表","info":"星期二有游泳和打球，星期四有畫圖。我要星期二上課，不會游泳，也不想學游泳。","goal":"幫我選好社團，再把上課日寫上去。","labels":["社團","上課日"],"options":[["打球","游泳","畫圖"],["星期二","星期三","星期四"]],"why":"星期二只有兩項活動，去掉游泳就只剩打球。","en":"Choose the club and the day."},{"title":"公司送件","loc":"今天的留言","info":"媽媽上午在銀行，下午在學校。哥哥在電腦公司上班。上午先把書給媽媽，再去找哥哥拿手機。","goal":"按順序去兩個地方。","labels":["送書","拿手機"],"options":[["銀行","學校","電腦公司"],["電腦公司","銀行","學校"]],"why":"上午的媽媽在銀行，哥哥在電腦公司。","en":"Deliver the book in the morning, then collect the phone."},{"title":"市場找錢","loc":"價目表","info":"牛肉六十元／米四十元／青菜十元。客人拿一百元買一包米和兩包青菜。","goal":"算出一共多少錢，還要找多少錢。","labels":["一共","找錢"],"options":[["六十元","五十元","八十元"],["四十元","五十元","二十元"]],"why":"四十加二十是六十。一百減六十是四十。","en":"Choose the total and the change."},{"title":"午餐出菜","loc":"三號桌","info":"我不吃牛肉，不喝果汁。請先給我湯，吃完麵才要吃玉米。","goal":"照客人的話送餐。","labels":["第一樣","第二樣","第三樣"],"options":[["湯","果汁","麵"],["麵","牛肉","玉米"],["玉米","麵","湯"]],"why":"先喝湯，接著吃麵，最後吃玉米。","en":"Serve the three items in the requested order."},{"title":"四季花園","loc":"開放時間","info":"春天看白花，秋天看黃葉。星期三休息，星期四和星期五開放。","goal":"我要畫黃葉，星期五有課不能來。","labels":["季節","日期"],"options":[["秋天","春天","夏天"],["星期四","星期三","星期五"]],"why":"黃葉在秋天，星期三休息，星期五有課。","en":"Pick the season and the only available day."},{"title":"拜年送禮","loc":"新年禮單","info":"外公不要糖果，要年糕。阿姨家已經有年糕了，她想要巧克力。哥哥說要先去阿姨家。","goal":"先選第一站，再選要帶去兩家的東西。","labels":["第一站","第一份","第二份"],"options":[["阿姨家","外公家","哥哥家"],["巧克力","年糕","糖果"],["年糕","糖果","巧克力"]],"why":"先拿巧克力給阿姨，再把年糕送給外公。","en":"Choose the first stop and both gifts in delivery order."},{"title":"晚間提醒","loc":"八點半","info":"我已經洗過澡，剛吃完水果。媽媽說要先刷牙才能看書，九點要關燈。","goal":"把還沒做的事排好。","labels":["第一件","第二件","第三件"],"options":[["刷牙","洗澡","看書"],["看書","刷牙","關燈"],["關燈","洗澡","刷牙"]],"why":"洗澡已經做過了。先刷牙，最後關燈。","en":"Order the three remaining tasks."},{"title":"寵物中心","loc":"領回通知","info":"黑貓在教室，白兔在院子。小狗已經回家了。今天只可以下午來。","goal":"弟弟的動物有兩隻長耳朵，身體是白色的。","labels":["動物","地點","時間"],"options":[["白兔","黑貓","小狗"],["院子","教室","家裡"],["下午","上午","晚上"]],"why":"兩隻長耳朵的白兔在院子裡，下午才可以來。","en":"Identify the pet, location and collection time."},{"title":"校園帶路","loc":"校門口","info":"圖書館在校門口的西邊。足球場在圖書館的北邊，教室在足球場的東邊。","goal":"我在校門口，要先還書，再去打球，最後去教室。","labels":["第一段","第二段","第三段"],"options":[["往西","往東","往北"],["往北","往南","往西"],["往東","往西","往南"]],"why":"從校門口往西還書，往北打球，再往東上課。","en":"Guide the visitor along three legs of the route."},{"title":"機場車票","loc":"車站時刻表","info":"七點十分出發，八點二十分到。八點出發，九點到。八點半出發，九點半到。","goal":"我九點十分要到機場，想搭最晚來得及的車。","labels":["出發","到達"],"options":[["八點","七點十分","八點半"],["九點","八點二十分","九點半"]],"why":"九點半太晚，九點到的車比第一班晚出發。","en":"Pick the latest possible service and its arrival time."},{"title":"動物園路線","loc":"餵食時間","info":"大象十點吃東西。企鵝十一點吃魚。猴子下午兩點才出來。今天熊貓不出來。","goal":"我們九點半到，十二點離開。請按時間選兩個看得到的活動。","labels":["先看","再看"],"options":[["大象","猴子","企鵝"],["企鵝","熊貓","猴子"]],"why":"十點看大象，十一點看企鵝。猴子下午才出來。","en":"Choose two activities you can see before noon, in order."},{"title":"家庭聯絡站","loc":"晚上八點","info":"外婆手機只能接電話，不能看照片。媽媽的手機可以看照片，明天會去外婆家。外婆九點就要睡覺。","goal":"先讓外婆今晚聽到我的聲音，明天再讓她看到照片。","labels":["今晚做什麼","照片給誰","哪天給外婆看"],"options":[["打電話","寄信","傳照片"],["媽媽","外婆","哥哥"],["明天","今天","後天"]],"why":"今晚打給外婆，照片傳給媽媽，請她明天拿給外婆看。","en":"Choose how to talk now and how to get the photo to Grandma."}]
function words25(q){
 if(q.words25)return q.words25
 return []
}
function weight25(q){
 let gaps=0,known=0
 for(let w of words25(q)){
  const row=S.log23?.words?.[w]
  if(row?.run>=2)known++
  else if(row&&(row.wrong||row.help))gaps++
 }
 return Math.min(3,gaps)*2-Math.min(3,known)*.5
}
function choose25(items,queue,skill){
 let list=items.filter(v=>!queue.includes(v.id))
 if(!list.length)list=items
 if(!list.length)throw Error('Empty lesson pool')
 let level=level21(skill)
 let score=v=>{let d=weight25(v);return level===0?Math.abs(d):level===1?Math.abs(d-1):Math.abs(d-3)}
 return mix(list).sort((a,b)=>score(a)-score(b))[0]
}
function guide25(q){
 if(!q.zh25)return esc(q.h)
 let gate=Number(q.lessonId.slice(-2))+(q.lessonId.startsWith('B2')?12:0)
 const primary='<strong lang="zh-Hant">'+esc(q.zh25)+'</strong>'
 if(gate<7)return primary+' <small>'+esc(q.h)+'</small>'
 return primary+'<details class="help23 en25"><summary>English help · assisted</summary>'+esc(q.h)+'</details>'
}
function board25(){
 const id=S.l+(market?12:0),d=jobs25[id],f=F()
 let answers=[],retry=false
 const paint=()=>{
  const j=answers.length,done=j===d.labels.length
  const art=['school','home','town','trip'][Math.floor(id/6)]+'23'
  const col=[3,4,2,0,4,0,0,3,2,5,3,1,2,0,2,0,0,3,5,2,1,0,4,1][id]
  let pic='<span aria-hidden="true" class="stamp25" style="background-image:url(pictures/'+art+'.png);background-position:'+20*col+'% '+20*(id%6)+'%"></span>'
  let note=d.info.split('／').map(s=>'<div>'+esc(s)+'</div>').join('')
  if(id===21)note='<table><thead><tr><th>出發</th><th>到達</th></tr></thead><tbody>'+[['七點十分','八點二十分'],['八點','九點'],['八點半','九點半']].map(t=>'<tr><td>'+t[0]+'</td><td>'+t[1]+'</td></tr>').join('')+'</tbody></table>'
  if(id===14)note='<div class="bill25"><span>牛肉　60 元</span><span>米　40 元</span><span>青菜　10 元</span></div><div>客人拿一百元買一包米和兩包青菜。</div>'
  if(id===20)note='<div class="compass25">↑ 北　　東 →　　↓ 南　　← 西</div>'+note
  let trail=d.labels.map((s,k)=>'<div class="'+(j===k?'active25':'')+'"><small>'+(k+1)+' · '+esc(s)+'</small><br>'+esc(answers[k]||'…')+'</div>').join('')
  let head='<small>POST OFFICE　'+(id+1)+' / 24　·　'+esc(d.loc)+'</small><h2>'+esc(d.title)+'</h2><div class="letter25">'+pic+'<section>'+note+'</section></div><p class="q">'+esc(d.goal)+'</p><details><summary>English instructions</summary>'+esc(d.en)+'</details><div class="trail25">'+trail+'</div>'
  if(done){
   let paid=!f.job25
   if(paid){f.job25=true;S.coin+=5;save();snd('unlock')}
   popup(head+'<p class=jade>'+esc(d.why)+'</p><small>'+(paid?'Delivered · +5 文':'Already delivered · Practice complete')+'</small>'+act('Done',close,'gold right'))
   return
  }
  let buttons25=mix(d.options[j]).map(v=>act(esc(v),()=>{
   if(answers.length!==j)return
   retry=v!==d.options[j][0]
   if(!retry)answers.push(v)
   snd(retry?'wrong':'correct');paint()
  })).join('')
  popup(head+(retry?'<p class=red>Check the note and try this step again. No hearts lost.</p>':'')+'<div class="opts">'+buttons25+'</div>')
 }
 paint()
}
const strands24=['Vocabulary','Grammar','Reading','Listening','Character recognition']
function strand24(q){
 if(q.listen||q.clips||q.type===6)return 3
 if(q.type===4||q.type===7)return 2
 if([1,5,8].includes(q.type))return 1
 if(q.type===3||q.type===0&&q.options.some(x=>/[一-鿿]/.test(x)))return 4
 return 0
}
function level21(k=2){
 let scores=S.skills24?.[k]||[]
 if(scores.length<4)return 1
 let rate=scores.reduce((x,y)=>x+y,0)/scores.length
 return rate>=.8?2:rate<.55?0:1
}
function record24(q,ok,help){
 if(!Number.isInteger(q.type))return
 let d=S.skills24??={},a=d[strand24(q)]??=[]
 a.push(ok?(help?.5:1):0);if(a.length>12)a.shift()
}
function report24(){
 return '<h3>Recent performance</h3><p>Last 12 attempts per skill • independent 1, assisted ½, missed 0. Four attempts set a level. Recent word errors and sentence patterns also guide selection. Character recognition includes picture matching.</p>'+strands24.map((s,k)=>{
 let a=S.skills24?.[k]||[]
 return '<div class="strand24"><b>'+s+'</b><span>'+a.length+' attempts</span><strong>'+(a.length<4?'Collecting examples':Math.round(100*a.reduce((x,y)=>x+y,0)/a.length)+'% · '+['Guided','Standard','Stretch'][level21(k)])+'</strong></div>'
 }).join('')
}
function scale24(q,k,list){
 if(q.level24!=null)return q.level24
 if(!q.id)return 1
 let rows=list.filter(x=>x.type===q.type&&x.pool===q.pool&&x.kind===q.kind&&!!x.tile===!!q.tile)
 if(rows.length<4)return 1
 const size=x=>(x.load25??0)+(x.tile?x.options.length*.4:0)+weight25(x)
 let sizes=rows.map(size).sort((a,b)=>a-b)
 return size(q)<sizes[Math.floor(sizes.length/3)]?0:size(q)>sizes[Math.floor(2*sizes.length/3)]?2:1
}
function task24(){
 const f=F(),q=D.Q[S.l].find(x=>x.sheet)
 if(f.notice24)return talk([['Bobo','The notice is back in place. The courier left a thank-you note.']],map)
 const display=(retry=false)=>popup('<small>COURIER • '+esc(errands23[S.l][0])+'</small><h2>'+esc(q.sheet)+'</h2><div class="sheet24 q">'+q.parts.map(p=>'<p>'+esc(p)+'</p>').join('')+'</div><p>'+esc(q.h)+'</p>'+(retry?'<p class=red>Read both notes again. You can retry without losing a heart.</p>':'')+'<div class="row">'+mix(q.options).map(v=>act(v,()=>{
  if(f.notice24)return
  if(v!==q.accepted[0]){snd('wrong');return display(true)}
  f.notice24=true;S.coin+=5;save();close();snd('unlock');talk([['Bobo',q.explanation],['Luna','Delivered • +5 文']],map)
 })).join('')+'</div>'+act('Leave',close,'slim'))
 display()
}
function pick21(b,q,j){
 if(b.echo16||b.id==='focus23'||b.id==='sela')return q
 if(b.s||b.t||b.memory!=null||b.id==='demo'||b.builder)return q
 let list=D.Q[S.l],rank=q.type===4||b.id==='reader'?(b.rank21??=level21()):level21(strand24(q)),fresh=b.used21??=[]
 let history=(S.decks23??={})[L().id]??=[]
 function book(items){
  if(!items.length)return q
  let key=v=>v.topic||v.id
  let choice=mix(items).sort((a,z)=>history.lastIndexOf(key(a))-history.lastIndexOf(key(z))||Math.abs(weight25(a)-rank)-Math.abs(weight25(z)-rank))[0]
  let tag=key(choice);if(history.includes(tag))history.splice(history.indexOf(tag),1)
  history.push(tag);if(history.length>90)history.shift()
  fresh.push(choice.id);return choice
 }
 if(q.type===5&&q.pool==='field'&&b.id!=='reader'&&list.includes(q)){
  let all=list.filter(v=>v.type===5&&v.pool==='field'&&v.level24===rank)
  if(all.length){
   let key='g25:'+L().id+':'+rank,queue=(S.grammar25??={})[key]??=[]
   if(all.every(v=>queue.includes(v.id)))queue.length=0
   let unseen=all.filter(v=>!queue.includes(v.id))
   let variety=unseen.filter(v=>!fresh.slice(-2).some(id=>lookup[id]?.family===v.family))
   let hit=choose25(variety.length?variety:unseen,queue,1)
   queue.push(hit.id);fresh.push(hit.id);return hit
  }
 }
 if(q.type===4||b.id==='reader'){
  let turn=fresh.filter(id=>lookup[id]?.type===4).length
  let rows=list.filter(v=>v.type===4&&v.pool==='field')
  let profiles=rows.filter(v=>v.kind==='profiles'&&v.rank===rank)
  let special=rows.filter(v=>v.kind==='case'&&v.rank===(rank===2?2:1)||v.kind==='letter'&&rank>0)
  let orders=rows.filter(v=>v.kind==='order'&&(rank>0||v.topic!=='clock'))
  if(turn%5===2){
   let sheet=rows.filter(v=>v.sheet&&!history.slice(-18).includes(v.id)&&(!v.extended||rank===2))
   if(rank===2&&sheet.some(v=>v.extended))sheet=sheet.filter(v=>v.extended)
   if(sheet.length)return book(sheet)
  }
  if(turn%5===4&&market){
   let letters=rows.filter(v=>v.kind==='notes'&&!history.slice(-18).includes(v.id))
   if(letters.length&&(rank<2||!history.slice(-9).some(t=>String(t).startsWith('N21-'))))return book(letters)
  }
  if(turn%5===1&&orders.length&&!orders.every(v=>history.slice(-18).includes(v.topic)))return book(orders.filter(v=>!history.slice(-18).includes(v.topic)))
  if(turn%5===3&&special.some(v=>!history.slice(-18).includes(v.topic||v.id)))return book(special)
  if(turn%5===4&&!market){
   let bank=rows.filter(v=>v.legacy&&!v.tile).sort((a,z)=>a.prompt.length-z.prompt.length)
   let step=Math.ceil(bank.length/3)
   if(bank.length>=9)return book(bank.slice(rank*step,(rank+1)*step))
  }
  return book(profiles)
 }
 if(q.id&&q.pool==='field'&&list.includes(q)&&[0,1,2,5,6,7,8].includes(q.type)&&!b.mini){
  const skill=strand24(q),wanted=level21(skill)
  const rows=list.filter(v=>v.pool===q.pool&&v.type===q.type&&v.kind===q.kind&&!!v.tile===!!q.tile&&strand24(v)===skill&&!fresh.includes(v.id))
  if(rows.length>=3){
   let tier=rows.filter(v=>scale24(v,skill,list)===wanted)
   if(q.type===5&&market||S.skills24?.[skill]?.length>=4)return book(tier.length>=2?tier:rows)
  }
 }
 if(q.type===3){
  let k=fresh.filter(id=>lookup[id]?.type===3).length
  let pics=list.filter(v=>v.type===3&&v.pool==='field')
  if(k%5===1&&market){
   let clip=pics.filter(v=>v.kind==='pairAudio')
   if(clip.length>=4||clip.length&&!clip.every(v=>history.includes(v.id))){
    let graded=clip.slice().sort((x,y)=>x.prompt.length-y.prompt.length),t=level21(3)
    return book(graded.length>=9?graded.slice(Math.floor(t*graded.length/3),Math.floor((t+1)*graded.length/3)):graded)
   }
  }
  if(k%5===2&&(!market||rank===0)){let short=pics.filter(v=>market?v.kind==='illustration':v.picture&&!v.panels);if(short.length>=3)return book(short)}
  return book(pics.filter(v=>v.story23))
 }
 return q
}
function word23(q){
 if(![0,2].includes(q.type))return ''
 let a=q.accepted[0]
 let options=[q.focus,a,q.family,q.prompt]
 return options.find(w=>w&&/^[一-鿿]+$/.test(w)&&D.lex[w])||''
}
function log23(q,ok,hint){
 if(!q.id)return
 let log=S.log23??={words:{},gates:{}}
 let key=q.lessonId||L().id,skill=q.kind==='order'?'Sequence':q.story23?'Scenes':q.clips?'Listening pairs':types[q.type]
 let gate=log.gates[key]??={}
 let hit=row=>{row.n++;if(!ok)row.wrong++;else if(hint)row.help++;else row.clean++}
 let blank=()=>({n:0,wrong:0,help:0,clean:0})
 hit(gate[skill]??=blank())
 let w=word23(q)
 if(!w)return
 let row=log.words[w]??={...blank(),run:0}
 hit(row);row.run=ok&&!hint?row.run+1:0;row.lesson=key
 let words=S.words21??={};delete words[w];words[w]=!!(ok&&!hint)
 if(Object.keys(words).length>80)delete words[Object.keys(words)[0]]
}
function record21(b,q,ok){
 if(b.s)return
 log23(q,ok,b.hint);record24(q,ok,b.hint)
 if(![0,2,3,4,6].includes(q.type))return
 let hist=S.skill21??=[];hist.push(ok?(b.hint?.5:1):0);if(hist.length>12)hist.shift()
}
function teacher23(){
 let log=S.log23||{words:{},gates:{}}
 let rows=Object.entries(log.words).sort(([,a],[,b])=>a.run-b.run||b.wrong-a.wrong)
 let weak=rows.filter(([,r])=>r.run<2&&(r.wrong||r.help))
 let scores=Object.entries(log.gates).flatMap(([l,obj])=>Object.entries(obj).map(([s,r])=>[l,s,r])).sort((a,b)=>a[2].clean/a[2].n-b[2].clean/b[2].n)
 function export23(){
  let data=[['Gate','Word or skill','Attempts','Independent','With help','Misses','Current independent streak'],...rows.map(([w,r])=>[r.lesson,w,r.n,r.clean,r.help,r.wrong,r.run]),...scores.map(([l,s,r])=>[l,s,r.n,r.clean,r.help,r.wrong,''])]
  let link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob(['\ufeff'+data.map(row=>row.map(v=>'"'+String(v).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}))
  link.download='Starling-progress.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
 }
 popup('<small>TEACHER • THIS SAVE ONLY</small><h2>Learning report</h2>'+report24()+'<p>'+rows.length+' words practised · '+weak.length+' for review. Includes answers since v2.3.0. Two consecutive independent answers clear a review flag.</p>'+act('Export CSV',export23,'gold')+(weak.length?act('Practise flagged words',()=>{close();fight('focus23')},'jade'):'')+'<h3>Words to revisit</h3>'+weak.map(([w,r])=>'<div>'+act('♪ '+esc(w),()=>say(w),'slim')+' '+esc(D.lex[w]?.[2])+' · '+r.wrong+' missed · '+r.help+' assisted</div>').join('')+'<h3>Independent answers</h3>'+scores.map(([l,s,r])=>'<div class=panel>'+esc(l)+' · '+esc(s)+'　'+r.clean+' / '+r.n+'　'+r.help+' assisted</div>').join(''))
}
function focus23(b){
 let flags=Object.entries(S.log23.words).filter(([,r])=>r.run<2&&(r.wrong||r.help)).map(([w])=>w)
 let all=bell.Q.concat(market?Market.Q:[]).flat().filter(v=>v.type===0&&flags.includes(word23(v)))
 if(!all.length)all=bell.Q.concat(market?Market.Q:[]).flat().filter(v=>flags.includes(word23(v)))
 let used=b.focusUsed??=[]
 let hit=mix(all).sort((a,z)=>used.lastIndexOf(word23(a))-used.lastIndexOf(word23(z)))[0]
 if(!hit)return drawCard('field',0)
 used.push(word23(hit));return hit
}
function panels21(q){
 return '<div class="choices21 '+(q.story23?'grid23':'')+'">'+q.panels.map((p,i)=>{let v='ABCD'[i],html='<b>'+v+'</b>'+p;return B?.q===q&&!B.submitted&&!modal.open?act(html,()=>answer(v),'scene21'):'<div class="scene21">'+html+'</div>'}).join('')+'</div>'
}
function match231(q,v){
 if(q.kind!=='profiles'||q.rank!==2||!q.targets)return esc(v)
 return v.split('　').map(row=>{let [name,value]=row.split('：');return '<span class="match231"><b>'+esc(name)+'</b>　'+esc(value)+'</span>'}).join('')
}
function line231(q,p){
 let j=p.indexOf('：')
 if(q.kind!=='profiles'||q.rank!==2||!q.targets?.includes(p.slice(0,j)))return esc(p)
 return '<b class="target231">'+esc(p.slice(0,j))+'</b>'+esc(p.slice(j))
}
function reading21(q){
 let tag=q.sheet?'Notice • '+esc(q.sheet):q.kind==='notes'?'Messages':'Reading'
 return '<small>'+tag+' · '+['Guided','Standard','Stretch'][B?.rank21??level21()]+'</small><div class=row><div>'+guide25(q)+'</div>'+act('♪ Device voice',()=>say(q.prompt),'slim')+'</div><div class="q read21 '+(q.sheet?'sheet24':'')+'">'+q.parts.map((p,i)=>'<span><i>'+(i+1)+'</i>'+line231(q,p)+'</span>').join('')+'</div>'+help23(q)
}

function go21(){
 let sample=Object.values(S.words21||{}).slice(-24)
 popup('<small>READING ROOM · '+['Guided','Standard','Stretch'][level21()]+'</small><h2>Practice</h2>'+(sample.length?'<p>Recent vocabulary • '+sample.filter(Boolean).length+' / '+sample.length+' distinct words correct without help.</p>':'')+'<p>Reading and picture practice track your progress separately. Check the district notice during reading practice. Open Word help when you need it.</p>'+act('Read • 5 cards',()=>{close();fight('reader')},'gold')+act('Pictures • 5 cards',()=>{close();fight('gallery')},'jade'))
}
function play21(q){
 if(!q.clips)return say(q.listen)
 hush15();if(!voice||muted||window.QA)return
 let run=voiceRun15
 function next(i){
 if(run!==voiceRun15||muted||!voice||!q.clips[i])return
 let a=fx=new Audio('market/'+Market.sound[q.clips[i]]+'.wav')
 a.onended=()=>{if(fx===a)next(i+1)}
 a.play().catch(()=>{if(run===voiceRun15&&$('transcript'))$('transcript').parentElement.open=true})
 }
 next(0)
}

function help23(q){
 if(!q.gloss?.length)return ''
 return '<details class=help23><summary>Word help • counts as assisted</summary>'+q.gloss.map(([a,b])=>esc(a+' · '+b)).join('　')+'</details>'
}
document.addEventListener('toggle',e=>{
 if(e.target.matches?.('details.help23, details.transcript23')&&e.target.open&&ui.contains(e.target)&&mode==='fight'&&B&&!B.submitted)B.hint=true
},true)
