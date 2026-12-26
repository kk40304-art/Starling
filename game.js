'use strict'

const DEV=false,slot='starling.bell8.'+(DEV?'test':'student'),ui=$('ui'),modal=$('modal'),names=['Rain Court','Lock Alley','Roll Call','The Extra Meal','Frost Bridge','One More Day','Paper Prison','Beat Nine','Lost Things','The Darkroom','Last Bus','Hold the Line'],villages={1:'River Market',4:'Hill Pharmacy',7:'Temple Fair',10:'Port Station'},species=['Lantern Eye','Bell Bat','Ink Wasp','Knot Shears','Scroll Crab','Seal Warden'],tribes=['Banyan','House','Desk','Stove','Glacier','Clock','Shadow','Drum','Vault','Negative','Rail','Relay'],types=['Words','Translation tiles','Word gap','Pictures','Reading','Grammar gap'],items=['Rice ball','Star fruit','Hot soup','Hint charm'],cost=[25,45,65,35],desc=['+1 heart','+2 hearts','+3 hearts','English clue'],odd=['Key Eater','Chain Rat','Absence Heron','Empty Bowl','Ice Wolf','Ten Locks','Folded Mantis','Cymbal Cicada','Drawer Spider','Blank Frame','Iron Boar','Broken Line'],buttons=[],keys=new Set()

let S,mode='title',B,film,start,moving=false,typing,progress,advance,lock=false,ctx,muted=false,voice=true,song=-1,note=0,beat=0,fx,press,walkTarget,fast=false,lastMove=0

const F=()=>S.scenes[S.l]??={},L=()=>D.less[S.l],R=()=>D.story[S.l],path=()=>R().paths[F().route??1],mix=a=>{let b=a.slice();for(let i=b.length-1;i>0;i--){let j=Math.random()*(i+1)|0;[b[i],b[j]]=[b[j],b[i]]}return b},esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')

function fresh(){return {v:'Bell1',l:0,room:'lab',x:107,y:110,hp:6,coin:0,bag:[1,0,0,1],scenes:{},record:{},kills:0,spares:0,streak:0,errors:[],seen:{},passed:0,unlocked:[],stats:[0,0,0,0,0,0],steps:0,shield:52,bonds:{},checkpoint:null}}

function save(){try{localStorage.setItem(slot,JSON.stringify(S))}catch{$('status').textContent='Use Export to keep your progress.'}}

function act(label,fn,cls=''){let i=buttons.push(fn)-1;return '<button class="'+cls+'" data-act="'+i+'">'+label+'</button>'}

document.addEventListener('click',e=>{let n=e.target.closest('[data-act]');if(n&&n.isConnected&&!n.disabled)buttons[n.dataset.act]?.()})

function screen(s='',cls=''){$('release').hidden=mode!=='title';hush15();ui.className=cls;ui.innerHTML=s;reading.mark(ui);ui.scrollTop=0;$('stage').className=mode==='fight'?'battle':'';if(mode!=='map')$('hud').innerHTML='';$('where').textContent=mode==='title'||!S?'':S.room==='lab'?'PROLOGUE':String(S.l+1).padStart(2,'0')+' / '+(villages[S.l]&&S.room==='village'?villages[S.l]:names[S.l]);$('bag').disabled=!['map','fight'].includes(mode)}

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

 fx?.pause();window.speechSynthesis?.cancel();if(D.audio?.[z]){fx=new Audio('speech/'+D.audio[z]+'.wav');fx.play().catch(()=>{});return}if(window.speechSynthesis){let u=new SpeechSynthesisUtterance(z);u.lang='zh-TW';u.rate=.83;speechSynthesis.speak(u)}}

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

function title(){mode='title';B=null;advance=null;clearTimeout(typing);music(1);let stored;try{stored=localStorage.getItem(slot)}catch{}

 screen('<small>卷 一　 ✦　 BELL GATE VILLAGE</small><h1>Starling</h1><h3>THE 84TH NAME</h3>'+(stored?act('▶　Continue',()=>restore(JSON.parse(stored)),'gold'):'')+act('✦　New journey',()=>{if(stored&&!confirm('Replace the current autosave? Export it first to keep it.'))return;intro()},stored?'':'gold')+act('↥　Import save',()=>$('file').click()),'cover')}

function intro(){S=fresh();music(2)

 talk([['Mom',"Hey, kiddo. Soup’s ready. Come straight home, okay?"],['Luna','Okay. One stop. A really short one.'],['Luna','Mr. Yao said to try it on a real person.'],['Luna','你好！'],['Cook','Hey! You remembered!'],['Neri','Wait. That one’s giving off a signal.'],['Control','Can you get close?'],['Neri','For once, yes.'],['Luna','Hey! My feet!','abduct'],['Cook','Grab my hand!'],['Luna','Mom!']],()=>{music(3);talk([['Luna','Where’s the noodle shop?'],['Neri','Somewhere below us.'],['Luna','How far below us?'],['Neri','You’ll need a telescope.'],['Luna','You kidnapped me.'],['Neri','Yes. I’m sorry. They sent me to find a Mandarin speaker.'],['Neri','We couldn’t get near the others. One lady called her kid in for dinner. We lost an engine.'],['Luna','I only know how to say hello.'],['Neri','How much damage could that do?'],['Luna','你好！'],['Bobo','Internal lock destroyed. Welcome to the Immortal Path Project.'],['Neri','Oh no. I caught Lesson One.'],['Luna','How do I get home?'],['Neri','I can’t get you there. Find Master Yao. Yes, your teacher. Get past the officers and take back all ten pieces of the route.'],['Luna','Then what?'],['Neri','Steal their ship. I’ve wanted to say that for years.']],map,[299,3])},'street')}

function door(i){if(S.unlocked.includes(i))return enter(i)

 const ask=()=>{popup('<h2>Classroom gate　'+(i+1)+'</h2><p>Ask Master Yao for this lesson’s code.</p><form id=pass><input id=code placeholder="XXXX-XXXX-XXXX" autocomplete=off maxlength=30><button class=gold>Unlock</button></form><p id=err></p>');$('code').focus()

 $('pass').onsubmit=async e=>{e.preventDefault();let val=$('code').value.toUpperCase().replace(/[-\s]/g,''),id=D.less[i].id,o=D.locks[id],form=$('pass')

 if(!crypto.subtle){$('err').textContent='Open index.html in Chrome or Edge.';return}

 let hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode([id,o.salt,val].join('|'))))].map(n=>n.toString(16).padStart(2,'0')).join('')

 if(!modal.open||form!==$('pass'))return

 if(hash!==o.digest){$('err').textContent='That code does not match lesson '+(i+1)+'.';return}

 close();snd('unlock');S.unlocked.push(i);enter(i)}}

 if(!i&&!S.asked){S.asked=true;S.run=true;S.runAt=tick;talk([['Neri','Wait! You need a code! Ask Master Yao. He knows everything.'],['Luna','Even where you parked?'],['Neri','Almost everything.']],()=>{map();ask()})}else ask()}

function enter(i){if(i===0&&!S.tutorial){talk([['Neri','See that camera? If I let you walk out, they’ll seal the whole village.'],['Bobo','Hit the beam or cancel it. A correct answer breaks one link. Mistakes cost one heart.'],['Neri','Make it look real. Please.']],()=>fight('demo'),[299,3]);return}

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

function restore(data){if(data.v!=='Bell1'||!Number.isInteger(data.l)||!D.less[data.l]||!data.scenes||(!DEV&&data.simulated))return alert('Use a Chapter I save from this edition.');S=data;S.errors=S.errors.filter(e=>!String(e.v).includes('✦'));S.stats[5]??=0;if(S.hp<=0){S.hp=6;S.shield=40}if(S.finished)return ending();safeArrival();map()}

function map(){clearTimeout(typing);mode='map';B=null;advance=null;moving=false;walkTarget=null;keys.clear();close();screen();music(S.l*4+{veil:6,road:4,tea:5,house:6,hall:7,village:58,lab:3}[S.room]);save();hud()}

function goal(){let f=F();if(S.room==='veil')return secrets15[soul().room][1];return S.room==='lab'?'Open the outer door':S.room==='village'?'Supplies • Next gate':S.room==='hall'?'Review • Milestone • Exit':S.room!=='road'?'Explore • Exit south':f.done?'Enter the north gate':f.guard?'Meet '+R().name:f.route==null?'Inspect the north gate':!f.odd&&S.l!==5?'Find '+odd[S.l]:!f.first?path()[1]:!f.second?path()[2]:'Return to the gate'}

function hud(){$('hud').innerHTML='<span><i class=meter>'+('♥'.repeat(S.hp)+'♡'.repeat(6-S.hp))+'</i>　'+S.coin+' 文</span><span>'+esc(goal())+'</span>';let a=closest();$('status').textContent=a?'E　'+a.title:'Journal • Map & supplies'}

function nodes(){let a=[],f=F(),p=path(),add=(k,x,y,title,goal=false,r=10)=>a.push({k,x,y,title,goal,r})

 if(S.room==='veil'){add('spirit',160,106,secrets15[soul().room][2],true);add('leave',35,151,'Return');return a}
 if(S.room==='lab'){add('alien',S.run?Math.min(223,150+Math.max(0,tick-(S.runAt??=tick))*2):150,85,'Neri');add('exit',260,86,'Outer door',true);return a}

 if(S.room==='road'){

 districtNodes(add,f,p)

 }else if(S.room==='tea'||S.room==='house'){let tea=S.room==='tea';add('side',102,78,tea?R().a[1]:R().b[1]);add('chat',215,96,'Tea guest');add('exit',157,163,'Street');if(tea)add('seat',48,121,'Save a seat')}

 else{if(S.room==='hall'){add('milestone',245,149,'Milestone',false,11);add('radio16',195,154,'Radio');if(S.l>=2)add('arch',106,140,'Veil');add('star',67,117,'Star');add('stone',143,105,'Review');if(!S.l&&!S.sela)add('sela',209,127,'Sela');if(!f.extra&&[2,5,6,11].includes(S.l))add('pump',252,85,S.l===5?'Crack':'Signal',true)}

 else{add('store',74,112,'Shop');add('chat',158,96,'Residents');add('star',211,134,'Star')}

 add('back',23,145,'Back');add('next',294,137,'Exit',true)}

 return a}

const dist=(a,b=S)=>Math.hypot(a.x-b.x,a.y-b.y)

function closest(){return nodes().filter(a=>!['tree','police','guard'].includes(a.k)&&dist(a)<Math.max(32,a.r+10)).sort((a,b)=>dist(a)-dist(b))[0]}

function blocked(x,y){if(S.room==='road'&&wall(x,y))return true;if(['hall','village','veil'].includes(S.room)&&y<83)return true; if(x<11||y<32||x>(S.room==='road'?532:309)||y>(S.room==='road'?301:171))return true

 if(['tea','house'].includes(S.room)&&x>119&&x<200&&y>71&&y<113)return true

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

 if(n<16){keys.clear();return talk([[g?R().name:'Patrol',g?(f.adjust?'Who will bring those people home?':path()[4]):'Stop. Your badge is speaking with somebody else’s voice.'],['Luna',g?path()[5]:'That’s what I came to fix.']],()=>fight(g?'guard':'patrol'),g?guardian():[300,0])}

 if(!g)f.chase=true

 patrolStep(a,f,p)

 escapeNpc(f,a)}

 if(moving&&S.room==='road')arrive()

 if(mode==='map')hud()}

setInterval(update,32)



function interact(a=closest()){if(!a||mode!=='map'||modal.open)return

 let k=a.k,f=F(),r=R(),l=S.l,p=path();keys.clear();walkTarget=null

 if(/^w\d/.test(k))return fight(k)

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

 if(f.route==null){f.route=route();if(l===1&&f.route===2&&S.scenes[0]?.alive!==false)f.adjust=true;f.guardianId=r.name;save()

 let lines=!l?[['Pip','Wait! The key! Why do you two always forget the key?'],['Pip','Eighty-three names in the book. One scratched right through. Check that box by the square.']]:[['Bobo',r.intro],['Luna',path()[0]+'.']]

 if(l===1&&f.route===2&&S.scenes[0]?.alive!==false)f.adjust=true

 return talk(lines,()=>{map();if(!l)popup('<h2>'+path()[0]+'</h2>Follow the jade marker. The Key Eater is southwest of the gate.')})}

 if(f.second){f.gway=[];f.guard=true;f.gx=272;f.gy=72;f.chase=false;save()

 let lines=[[r.name,r.why],['Bobo','The red thread is Varr’s order. It moves their hands.']]

 if(!l)lines=[['Luna','You hid the key yourself. Why?'],['Flint',r.why],['Bobo','Varr changed “walk every child home” to “take every child to the tower.” Flint hid the key to buy one more day.'],['Flint','Left hand. Hold on.']]

 if(f.adjust)lines=[['Nest','The gate camera showed me the street. Who will bring those people home?']]

 return talk(lines,map,l?guardian():298)}

 return talk([['Bobo',goal()+'. Follow the green arrow.']])

 case 'friend':return companion()

 case 'memory':return playSeal()

 case 'mark':return fight('odd')

 case 'one':case 'two':return puzzle(k)

 case 'clue':{

 let h=['Repair Flint’s spring','Collect Neri’s signature','Read the evacuation schedule'][f.route]

 return popup('<h2>'+h+'</h2>'+act(h,()=>{close();f.bonus=true;S.bonds[['repair','forms','bus'][f.route]]=true;save();talk([['Bobo',['Keep the spring tight. One day he may have to move very fast.','Neri signed the transfer slip himself.','Varr sent the children down first. The school wasn’t empty.'][f.route]]])},'gold'))}

 case 'loot':f.loot=true;S.bag[1+l%2*2]++;save();snd('unlock');return talk([['Bobo',items[1+l%2*2]+' found. Esc opens your bag.']])

 case 'store':return detour16(l)

 case 'chat':return talk([['Tea guest',S.room==='village'?(f.alive?r.name+' came through here and ordered tea. Two cups.':'We left a cup out for '+r.name+'. It’s cold now.'):r.chat[0]],['Luna',r.chat[1]],['Tea guest',['They say Master Yao once sent an entire fleet home with one sentence. I’d settle for getting my teapot back.','That tower records a voice every time somebody answers. Don’t tell it who’s home.','A-Li used to save that seat for the last child off the bus.'][l%3]]])

 case 'seat':S.bonds.seat=true;save();return talk([['Luna','Keep this chair for the last one home.'],['Tea guest','I’ll keep the kettle warm.']])

 case 'side':{let n=S.room==='tea'?'a':'b',s=r[n];if(f[n])return talk([[s[1],s[2]]])

 return talk([[s[1],s[0]],['Bobo',side[l][n==='a'?0:1]]],()=>{map();popup('<h2>'+s[1]+'</h2>'+s[0]+'<p>'+side[l][n==='a'?0:1]+'</p>'+act('Help • 2 cards',()=>{close();fight(n)},'gold'))})}

 case 'star':S.checkpoint=[l,S.room,S.x,S.y];S.hp=6;save();snd('bond');if(l===5&&dream16())return;return talk([['Bobo','Full hearts. This is where I’ll find you if you fall.']])

 case 'milestone':return milestone()
 case 'stone':return study()

 case 'sela':return talk([['Sela','I’m Sela. From Luojin. They took me off a ship and made me work in the engine room.'],['Luna','How did you get out?'],['Sela','Through a pipe. Don’t recommend it. No tools. No weapon. Teach me what you did with those words?'],['Luna','I started today.'],['Sela','Great. You remember what it’s like to know nothing.']],()=>fight('sela'),[300,1])

 case 'back':return S.room==='hall'?travel('road',272,100):travel('hall',263,141)

 case 'pump':return extra()

 case 'next':if(!f.extra&&[2,5,6,11].includes(l))return extra()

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

 popup('<h2>'+p[0]+'</h2><p>'+p[1]+' → '+p[2]+'</p><p>'+clue+'</p><div class=row>'+mix(order).map(v=>act(v,()=>{if(v!==target){snd('wrong');return}close();snd('unlock');f[i===1?'first':'second']=true;f.evidence=p[i];if(S.l===10&&f.route===0&&i===2)S.bonds.consent=true;save();beatScene(i)})).join('')+'</div>')}

function extra(){let l=S.l,f=F()

 if(f.extra)return

 let lines=l===2?[['Varr','Hey! Who are you? Who let you in here?'],['Luna','I came through the front door.'],['Varr','I put THREE guards on that door!'],['Luna','你好。'],['Varr','Don’t say that.'],['Luna','It’s just hello.'],['Varr','Shut up and DIE!']]:l===6?[['Varr','Which door did you use this time?'],['Luna','I drew my own.'],['Mom','Soup’s ready. Come straight home, okay?'],['Varr','One step. That’s all it takes.'],['Luna','What kind of soup?']]:l===5?[['Luna','That’s not the clock.'],['Bobo','Eight arms. Two locks. Ten ways out.'],['Luna','I only need one!']]:[['Radio','Last bus to the harbor. Boarding is voluntary.'],['Varr','Tell me where you live. I’ll take the whole fleet there myself.'],['Luna','You don’t even know how to answer a phone.'],['Varr','I have six hands.'],['Luna','And you still hang up on people.']]

 if(l===2){if(f.route===1)lines.unshift(['Bobo','The false register worked. Varr took the stairs to the roof.']);if(f.route===2)lines.unshift(['Varr','Get the children downstairs. I’ll take the girl with the red scarf.']);let a=S.scenes[0]?.alive;if(a===true&&f.route===0)lines.push(S.bonds.repair?['Flint','I can hold it for one more step.']:['Luna','The spare key! I can block his blade with the school door.']);else if(a===false)lines.push(['Bobo','A recording of a broken claw. It’s still trying to open the door.'])}

 if(l===6&&S.sela==='taught')lines.unshift(['Sela','一起！'],['Luna','You remembered!'])

 if(l===11&&S.scenes[10]?.alive&&f.alive&&S.bonds.flowers)lines.unshift(['Ting','Will you make one more trip? This time I’m asking.'],['Wheel','Ask the passengers first.'])

 if(l!==5&&Object.values(S.record).includes('spared')&&Object.keys(S.record).some(k=>k.includes('w')&&S.record[k]==='spared'))lines.unshift(['Bobo','See that little light on your sleeve? Someone you spared followed us here.'])
 snd('impact');talk(lines,()=>fight(l===5?'tide':'varr'),l===5?[306,1]:[308,l===2?0:l===6?1:2])}

function ending(){S.finished=true;S.passed=12;save();mode='film';film=297;start=tick;music(55)

 screen('<small>CHAPTER I　 /　 12 OF 12</small><h2>The first call home</h2><p>'+['The village sings on an open line.','Ten seconds on a real line. Enough to tell Mom you’re safe.','The last shelter goes silent.'][F().route??1]+' One of ten coordinates recovered. Pip holds out a ticket in your name. It was used yesterday.</p><div class=row>'+act('Export for Chapter II',download,'gold')+act('Return to the hall',()=>{S.finished=false;travel('hall')})+act('Title',title)+'</div>')}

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

 let l=S.l,w=id.startsWith('w'),g=id==='guard',v=id==='varr',t=id==='tide',s=id==='sela',memory=id.startsWith('memory')?Number(id.slice(6)):null,builder=id==='builder',gallery=builder||id==='gallery',mini=memory!==null||gallery||['a','b','review'].includes(id),r=R()

 let n=gallery?5:w?5:g?(l%3===2?12:10):v?({2:6,6:10,11:18}[l]):t?10:s||id==='demo'||mini?2:id==='patrol'?7:l===1?6:5

 B={id,w,g,v,t,s,mini,builder,gallery,memory,used16:[],families:[],total:n,left:n,err:[],good:0,turn:0,art:builder?[309,1]:gallery?[309,3]:memory!=null?(S.scenes[memory]?.alive?[302+Math.floor(memory/4),memory%4]:[300,3]):w?[309,+id[1]]:g?guardian():v?[308,l===2?0:l===6?1:2]:t?[306,1]:id==='odd'?[305+Math.floor(l/4),l%4]:s?[300,1]:id==='demo'?[299,3]:mini?[300,3]:[300,0],name:builder?'Translation tiles':gallery?'Picture studio':memory!=null?names[memory]+' • Memory':w?tribes[l]+' '+species[+id[1]]:g?r.name:v?'Varr • '+({2:'Black Iron',6:'Blue Wings',11:'Golden Wheel'}[l]):t?'Ten Locks':s?'Sela':id==='odd'?odd[l]:id==='demo'?'Camera relay':mini?'Practice':'Patrol',deck:mix([0,1,2,3,4,5])}

 mode='fight';keys.clear();moving=false;walkTarget=null;anim='rise';flash=23;music(g?80+l:v?94+l:t?93:w?60+Number(id[1]):mini?10:73);snd('wild-entry')

 if(t||mini)return choose(true)

 screen('<small>'+B.name+'　 /　 '+n+' links</small><h2>'+(s?'Teach me?':w?types[+id[1]]+' • Choose your approach.':'Choose once for this encounter.')+'</h2>'+lessonRule()+'<div class=row>'+(s?act('Teach',()=>choose(true),'gold')+act('Let her go',()=>{S.sela='free';map()}):act('⚔　Attack',()=>choose(false),'red')+act('✦　Mercy',()=>choose(true),'jade'))+(w?act('Retreat • 50%',()=>{if(Math.random()<.5){S.shield=36;map()}else{S.hp--;if(S.hp<=0)return death();talk([['Bobo','Blocked! You lost one heart.']],()=>fight(id))}}):'')+'</div><p>'+(s?'Two cards. No combat.':id==='demo'||(v&&l!==11)?'The target will disengage. No kill recorded.':'Attack kills. Mercy releases. Both require correct answers.')+'</p>')}

function choose(mercy){B.mercy=mercy;ask()}

function ask(){advance=null;advance=null;

 let b=B,j=b.turn++,i=b.id,t=b.deck[j%6],q

 if(i==='sela'||i==='demo')q=i==='sela'?[{type:1,h:'Show Sela how to introduce herself as Chen Xinmei.',prompt:'',options:['我叫陳心美','他叫陳心美','陳心美你好'],accepted:['我叫陳心美'],explanation:'Use 我叫 before your own name.'},{type:4,h:'Who is he?',prompt:'我叫陳心美。他叫李大文。',options:['李大文','陳心美','林東明'],accepted:['李大文'],explanation:'他叫 introduces the other person.'}][j]:D.Q[0].find(z=>z.type===(j?4:0)&&z.pool==='field')

 else if(b.gallery||b.memory!=null)q=select16(b,j);else if(b.mini)q=drawCard(i==='review'?'field':'mini',i==='review'?t:null)

 else if(b.t)q=drawCard('tide',j%2?2:4)

 else if(b.w)q=drawCard('field',+i[1])

 else q=drawCard(j%2||!D.Q[S.l].some(q=>q.type===t&&q.pool==='elite')?'field':'elite',t)

 if(challenge(b))q=lesson16(b,j,q);b.undone=false;Object.assign(b,{q,options:q.picture&&q.options.slice().sort().join('')==='ABC'?['A','B','C']:mix(q.options),tiles:[],hint:false,used:false,submitted:false});rhythm(b);save();question()}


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
 let text='<div class=row><strong>'+esc(q.h)+'</strong>'+((!q.picture||q.kind==='match')&&!q.tile&&q.prompt&&!q.prompt.includes('_')?act(q.turns?'♪ All':'♪',()=>q.turns?voices15(q.turns):say(q.prompt),'slim'):'')+'</div>'
 if(q.turns)return text+q.turns.map(a=>'<div id="line'+a[2]+'" class="line15 q">'+act('♪ '+(a[0]||'Narrator'),()=>voices15([a]),'slim')+'<span>'+esc(a[1])+'</span></div>').join('')
 return photo16(q)+(q.picture&&!modal.open?'<div class=row>'+act('Zoom',()=>zoom16(q),'slim')+text+'</div>':text)+'<div class=q>'+esc(q.prompt)+'</div>'
}

function question(){let b=B,q=b.q,ts=b.tiles

 let top='<div class=mapbar><small>'+b.name+' • '+types[q.type]+'</small><b>'+ (b.t?'Locks':b.mini||b.s?'Cards':b.mercy?'Resolve':'HP')+' '+b.left+'/'+b.total+'</b><span class=meter>'+('♥'.repeat(S.hp)+'♡'.repeat(6-S.hp))+'</span>'+act('Bag',()=>journal(),'slim')+'</div>'

 screen(top+stance(b)+(b.ally&&b.turn===1?'<small>'+b.ally+' remembers your mercy • +1 shield</small>':'')+move16(b)+promptHTML(q)+(q.tile?'<div class=row><span class=q>'+ts.map((j,k)=>act(esc(b.options[j]),()=>{b.undone=true;ts.splice(k,1);question()},'slim jade')).join(' ')+'＿</span>'+act('Undo',()=>{b.undone=true;ts.pop();question()},'slim')+act('Clear',()=>{b.undone=true;ts.length=0;question()},'slim')+act('♪',()=>say(ts.map(j=>b.options[j]).join('')),'slim')+act('Check',()=>answer(ts.map(j=>b.options[j]).join('')),'gold slim')+'</div>':'')+'<div class=opts>'+b.options.map((v,j)=>ts.includes(j)?'<button disabled>—</button>':act((j+1)+'　'+esc(v),()=>q.tile?(ts.push(j),sayTile16(v)):answer(v),q.picture?'pic':'')).join('')+'</div>'+(b.hint?'<p>'+clue()+'</p>':'')+(b.mini?act('Leave practice',map,'slim'):''),b.blur16?'sealed16':'')

}

function answer(v){

 let b=B,q=b.q;if(b.submitted)return;b.submitted=true

 let ok=q.accepted.includes(v),r=R(),j=b.total-b.left

 let report=rewardHit(b,ok)+grow15(b,ok);report+=watch16(b,ok);if(ok||b.s||b.t||b.gallery||b.memory!=null)b.left--

 if(ok){b.good++;if(!b.hint)S.stats[q.type]++;snd(b.mercy?'correct':'slash');anim=b.mercy?'heal':'hit'}

 else{if(!b.mini&&!b.s&&!b.rh?.block)S.hp--;let e={id:q.id,v,why:q.explanation,card:q.id?null:q};b.err.unshift(e);S.errors.unshift(e);S.errors=S.errors.slice(0,80);snd('hurt');anim='hurt'}

 flash=23

 let s=()=>{if(S.hp<=0)return death();if(!b.left)return resolve()

 if(ok&&b.v&&S.l===11&&[6,12].includes(b.left)){b.art=[308,b.left===12?1:2];music(110+b.left);return talk([['Varr',b.left===12?'Cut the line. No more borrowed voices.':'That bowl. The last time we tried to take Earth, they invited us to dinner.']],ask)}

 if(ok&&!b.half&&b.left===Math.floor(b.total/2)&&(b.g||b.v||b.t)){b.half=true;return talk([[b.name,b.g?r.half:b.t?'It remembers every voice from the last six gates.':S.l===2?'Who taught you that?':S.l===6?'Why would your mother repeat herself?':'Whose voice did you expect?']],ask)}

 ask()}

 let correct=ok?v:q.accepted[0]

 review15(b,v,ok,report,s);advance=()=>{advance=null;s()};if(q.turns)say(correct);else if(q.tile)say(correct);else if(q.audioAfter)say(q.audioAfter);else if(!q.picture)say(correct)}



function resolve(){let b=B,f=F(),l=S.l,id=b.id,r=R(),m=b.mercy

 advance=null

 if(b.gallery||b.memory!=null)return finish16(b);if(b.s){S.sela='taught';S.bag[1]+=b.good;if(!b.good){S.hp--;snd('punch')}

 save();return talk([['Sela',['How did you survive this far? Are you kidding me?  −1 ♥','That didn’t help much, but thanks anyway.  +1 fruit','Thank you. You saved me!  +2 fruit'][b.good]]],()=>S.hp>0?map():death())}

 if(b.mini){if(id==='review')return map();if(!f[id]){f[id]=true;if(id==='a'&&l%2===0)S.bag[0]++;if(id==='b'&&l%2)S.bag[3]++;if(id==='a'&&l===8)S.bonds.names=true;if(id==='a'&&l===10)S.bonds.flowers=true}

 save();return talk([[r[id][1],r[id][2]]],map)}

 if(id==='demo'){S.tutorial=true;return talk([['Milo','You look like somebody who missed dinner.'],['Luna','You look like somebody with very big ears.'],['Milo','Good. We both got that out of the way.']],()=>{screen('<h2>Milo offers you half a fruit.</h2>'+act('Take it',()=>meet(true),'gold')+act('Wait',()=>meet(false)))},[300,2])}

 let key=l+id,reward=b.w?10:b.g?25:b.v&&l===11?50:15

 if(!S.record[key]){S.record[key]=m?'spared':'killed';S.coin+=reward

 if(!b.t&&(!b.v||l===11)){if(m){S.spares++;S.streak=0}else{S.kills++;if(b.w)S.streak++}}else if(!b.t)S.record[key]='retreat'}

 S.shield=35;let a=[]

 if(b.g){

 f.done=true;f.alive=m;f.guard=false;f.heard=true;f.endingShot=path()[3]

 if(!l&&!m)f.endingShot='A key falls from Flint’s open claw. A copper hand taps the table.'

 if(l===1&&f.route===2&&!m)f.endingShot='A school evacuation timetable slides from the coffin.';if(!l&&m&&f.route===2)f.endingShot='Flint sends his own footage to Nest.'

 if(l===2&&f.route===0&&!S.bonds.repair)f.endingShot='The spare key slips under the school door.'

 if(![2,5,6,11].includes(l))S.passed=Math.max(S.passed,l+1)

 a=[[m?r.name:'Luna',m?r.mercy:r.kill],['Luna',r.end]]

 a.push(['Bobo',m?['His hand stopped shaking. Yours too.','He bent his elbows. Somebody tell his little girl.','The class just got its teacher back.','He put out a second bowl. Shall we stay?','The snow has footprints leading out now.','He let the clock run. Listen.','His paper wings are unfolding.','He waited for the last note.','He left the drawer unlocked for you.','The photo is changing. Look at the corner.','He kept a seat by the window.','The receiver is still warm.'][l]:['He held on long enough to open the gate for you.','His daughter is still waiting. What do I say?','There is no one left to call the roll.','I can carry his bowl. I can’t carry what happened.','The footprints stop here.','The clock is running. He isn’t.','That page was his letter home.','The last beat never came.','Leave that drawer open.','Someone is missing from the photo.','The last bus has no driver.','Don’t hang up. Someone should hear this.'][l]])
 if(![2,5,6,11].includes(l))a.push(['Afterimage',f.endingShot])

 }else if(b.v||b.t){f.extra=true;S.passed=Math.max(S.passed,l+1)

 a=[[b.t?'Bobo':l===11&&!m?'Luna':'Varr',b.t?'The last lock is open. Hold on to your bag.':l===2?'That dent is coming out of somebody’s pay.':l===6?'Next time, I won’t need a picture.':m?'I forgot what it felt like to put the armor down.':'His bowl is cracked. The line is still open.'],['Afterimage',f.endingShot]]

 }else if(id==='patrol'){f.patrol=true;f.chase=false}

 else if(id==='odd'){f.odd=true;a=[['Bobo',l===0?'A key! That copper wire belongs to Flint.':l===1?'It dragged the lock here to protect its nest.':path()[0]+'. Find the first marker.']]}

 save();snd(m?'peace':'fall');anim=m?'free':'gone';flash=26

 screen('<small>'+b.name+'</small><h2>'+(b.t?'Unbound':b.v&&l!==11?'Retreated':m?'Released':'Defeated')+'　+'+reward+' 文</h2>'+act('Continue',()=>a.length?talk(a,()=>b.g?travel('hall',46,145):map(),b.g&&l===0?298:297):map(),'gold'))

}

function meet(take){S.milo=take?'take':'wait';if(take)S.bag[1]++;talk(take?[['Luna','Hey! This half’s bigger.'],['Milo','Really? Terrible accident. Too late now.']]:[['Milo','I can wait over here.'],['Luna','The last person I met took me off my planet.'],['Milo','I’ll wait a bit farther back.']],()=>enter(0))}

const lookup=Object.fromEntries(D.Q.flat().concat(D.tide).map(q=>[q.id,q]))

function errorLog(list){return list.map(e=>{let q=lookup[e.id]||e.card;if(!q)return '';return '<div class=panel>'+promptHTML(q)+'<p class=red>Your answer • '+esc(e.v)+'</p><p class=jade>Answer • '+esc(q.accepted[0])+'</p>'+esc(q.explanation)+' '+act('♪',()=>say(q.audioAfter||q.accepted[0]),'slim')+'</div>'}).join('')||'No missed cards.'}

function death(){snd('fall');mode='talk';B.submitted=true

 screen('<h2>Bobo caught your notes.</h2>Let’s see what caught us.'+errorLog(B.err.filter((e,i,a)=>a.findIndex(x=>x.id===e.id)===i))+act('Return to safety',()=>{S.hp=6;S.shield=45;let f=F();f.chase=false;f.pway=[];f.gway=[];[f.px,f.py]=site(district[S.l][7]);if(f.guard){f.gx=272;f.gy=71}

 if(S.checkpoint){S.l=S.checkpoint[0];travel(...S.checkpoint.slice(1))}else if(S.room==='lab')travel('lab',107,110);else if(f.done)travel('hall',46,145);else travel('road',271,212)},'gold'))}

function clue(){return ['Read the key word before checking each translation.','Find the subject first. Put the action before the object.','Look at the words on both sides. Which part is missing?','Focus on the objects, direction and number.','Find the person mentioned in the question. Follow their words.','Check the word order, question word and measure word.'][B.q.type]}

function shop(info=''){popup('<h2>Jin’s counter　·　'+S.coin+' 文</h2>'+items.map((s,i)=>'<div class="row panel"><b>'+s+'</b>'+desc[i]+act(cost[i]+' 文',()=>{if(S.coin<cost[i])return shop('You need '+(cost[i]-S.coin)+' more coins.');S.coin-=cost[i];S.bag[i]++;save();snd('unlock');shop(s+' added.')},'right')+'</div>').join('')+'<p>'+info+'</p>')}

function study(){if(mode!=='map')return;popup('<h2>'+L().title+'</h2><div class=panel>'+L().patterns.join('　/　')+'</div>'+L().words.map(s=>'<p>'+act('♪ '+s,()=>say(s),'slim')+'　'+esc(D.lex[s]?.[2])+'</p>').join('')+act('Pictures • Tiles • Bobo',studio16,'jade')+act('Practice two cards',()=>{close();fight('review')},'gold'))}

function journal(info=''){if(!S||!['map','fight'].includes(mode)||mode==='fight'&&(!B.q||B.submitted||advance))return

 let f=F();popup('<h2>Luna　 /　'+S.passed+' of 120</h2>'+(mode==='map'&&S.room!=='lab'?act('Pictures • Tiles • Bobo',studio16,'gold'):'')+act('Echoes • Gear & Bonds',dressing,'jade')+'<p>A girl from Earth. One greeting put her a galaxy away from home.</p><p class=meter>'+('♥'.repeat(S.hp)+'♡'.repeat(6-S.hp))+'　 <b>'+S.coin+' 文</b></p><small>'+[S.passed>=6?'✦ Unbound':'Next • Unbound (6)',S.passed===12?'✦ First call • 1/10':'First call (12)'].join('　')+'</small><div class=panel><b>'+goal()+'</b><p>'+esc(f.route!=null?path()[0]+' • '+path()[1]+' → '+path()[2]:'Explore the six tracks before visiting the gate.')+'</p>Tea room ←　 Gate ↑　 House →<br>Field memory • '+tales[S.l][0]+(f.seal?' ✓':' ◇')+'<p>Requests　'+(f.a?'✓':'○')+' Tea room　'+(f.b?'✓':'○')+' House</p>'+(f.odd?'Relic • '+(S.l?'Seal':'Brass key'):'')+'</div><div class=row>'+items.map((s,i)=>act(s+' ×'+S.bag[i]+' · '+desc[i],()=>use(i),'slim')).join('')+'</div><p>'+esc(info)+'</p><details><summary>Learning record • '+S.errors.length+' mistakes</summary><p>Unassisted correct answers • '+types.map((t,i)=>t+' '+S.stats[i]).join(' / ')+'</p>'+errorLog(S.errors)+'</details><br><div class=row>'+act(voice?'Voice on':'Voice off',()=>{voice=!voice;journal()})+act(fast?'Instant':'Typewriter',()=>{fast=!fast;journal()})+(mode==='map'?act('Lesson',study)+act('Export',download)+act('Title',()=>{save();close();title()}):'')+'</div>')}

function use(i){if(!S.bag[i])return journal('No stock.')

 if(i===3){if(!B||B.hint)return journal('Use one charm on an unanswered card.');B.hint=true}

 else {if(S.hp===6||B?.used)return journal('Full health or already healed this turn.');S.hp=Math.min(6,S.hp+i+1);if(B)B.used=true}

 S.bag[i]--;snd('bond');save();close();if(B)question();else hud()}

function download(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='Starling-'+(S.l+1)+'-save.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}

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

const district=window.starlingMaps||[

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

 if(i!==seq[step]){snd('wrong');return playSeal(step,true)}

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
 if(!S.record[l+'w5'])add('w5',...track15(d),types[5])

 if(!f.loot)at('loot',6,'Chest')

 if(f.route!=null&&!f.done){

 if(!f.odd&&l!==5)at('mark',3,odd[l],true)

 else if(!f.first)at('one',4,p[1],true)

 else if(!f.second)at('two',5,p[2],true)

 if(f.guard)add('guard',f.gx,f.gy,R().name,true)

 }

 let [px,py]=site(d[7]),[nx,ny]=site(d[2])

 if(!f.done&&!f.guard&&!f.patrol)add('police',f.px??px,f.py??py,'Patrol')

 add('friend',f.nx??nx,f.ny??ny,tales[l][1])

 if(!f.seal||l===5)at('memory',8,tales[l][0])

 if(!f.bonus&&f.route!=null&&l<3&&!S.bonds[['repair','forms','bus'][f.route]]&&!(f.route===0&&S.scenes[0]?.alive===false))add('clue',...site([1,1,10][l]),['Spring','Signatures','Timetable'][f.route])

 if(l>1)add('store',...site(Array.from({length:20},(_,i)=>i).find(i=>![2,12,...d.slice(0,14),...(l===2?[10]:[])].includes(i))),'Supplies')

}





function challenge(b){return !b.s&&!b.mini&&b.id!=='demo'}

function rhythm(b){

 if(!challenge(b))return

 if(!b.rh){

 let i=S.l

 b.rh={chain:0,shield:b.g&&F().seal?1:0,energy:0,bonus:0,miss:0,focus:false,burst:0,

 style:b.t?'Eight arms':b.v?['Iron','Echo','Sun'][i===2?0:i===6?1:2]:b.g?['Claw','Hopping seal','Roll call','Embers','Mirror','Frozen hour','Ink','Ninth beat','Shadow','Exposure','Wheels','Signal'][i]:'Pulse',

 every:b.t?2:b.v?3:b.g?[3,2,4,3,2,4,3,3,2,4,3,2][i]:4}

 }

 let r=b.rh

 if(b.v&&b.turn===1&&!book16().helps[S.l]){
 let ally=Object.keys(S.record).find(k=>k.includes('w')&&S.record[k]==='spared')
 if(ally){book16().helps[S.l]=ally;r.shield++;b.ally=species[+ally.slice(-1)]}}
 r.time=performance.now();r.py=reading.py();r.charged=b.turn%r.every===0

 r.limit=1000*(b.q.type===4?35:b.q.tile?26:16)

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

if(b.v&&((S.l===2&&r.chain%2===0)||(S.l===6&&b.q.type===r.previous)||(S.l===11&&clean))){power+=2;bonus+='Seal +2 '}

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

 talk([[name,S.kills>=3?'Stay there. I can hear you just fine from here.':line],['Luna',S.l===5?'Why are you holding two identical presents?':'Show me where it happened.'],[name,'Look for the glowing seal. It can protect you at the gate.']])

}



function lessonRule(){

 if(!B.g&&!B.v&&!B.w&&!B.t)return ''

 let rule=B.g?['Pair correct answers','Beat the clock on even turns','Use grammar','Pair answers without a hint on the second','Repeat a card type','Counter every fourth turn','Solve pictures or word tiles','Hit a triple','Switch card types','Read even turns without pinyin','Collect on a pair','Solve cloze or reading'][S.l]:B.v?S.l===2?'Pair correct answers':S.l===6?'Repeat a card type':'Read without pinyin':''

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
 let open=what==='weapon'?z.rank>=i:!i||z.paths[i]!==undefined
 return open?act((i===z[what]?'✓ ':'')+s,()=>{z[what]=i;save();dressing()},i===z[what]?'jade':'slim'):'<small>'+s+' • '+(what==='weapon'?need15[i]+' cards':'Secret '+i)+'</small>'
 }).join('')
 popup('<h2>Echoes • '+n+' distinct answers</h2><p>Answer new cards without charms. Pinyin is welcome.</p><h3>Weapons</h3><div class=row>'+buttons('weapon',gearNames)+'</div><p>Reed • +1 power on words. Jade • +1 on grammar or tiles. Moon • +1 on pictures or gaps. Star • +2 on reading.</p><h3>Wardrobe</h3><div class=row>'+buttons('coat',clothNames)+'</div><p>Costumes change Luna on the map. Find hidden rooms in the halls after gates 3, 7 and 11.</p><h3>Voice arts</h3><p>Two correct answers charge one cast per encounter. 你好 blocks one hit. 一起 restores a heart. 回家 adds a charm. 名字 grants two shields.</p><div class=panel>'+secrets15.map((a,i)=>a[2]+' • '+(z.links[a[2]]||0)+' / 2　'+(z.paths[i+1]!=null?a[12]:'Find '+a[1])).join('<br>')+'</div>'+act('Journal',()=>journal(),'gold'))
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
 popup('<h2>Behind the painted screen</h2><p>Follow the sound. Each memory can be claimed once.</p>'+secrets15.map((a,i)=>S.l>=[2,6,10][i]&&z.rank>=i+1?act(a[1]+(z.paths[i+1]!=null?' ✓':''),()=>{close();z.room=i;fold15=tick;travel('veil',158,144)},'jade'):'<p>Gate '+[3,7,11][i]+' • '+need15[i+1]+' distinct unassisted answers</p>').join(' '))
}
function memory15(){
 let z=soul(),i=z.room,a=secrets15[i],who=a[2],id=i+1
 if(z.paths[id]!=null)return talk([[who,a[9+z.paths[id]]],['Luna',a[15]]])
 talk([[who,a[4]],['Luna',a[5]],[who,a[6]]],()=>{
 map()
 popup('<h2>'+a[1]+'</h2><p>'+a[6]+'</p>'+[0,1].map(j=>act(a[7+j],()=>{
 close();if(z.paths[id]!=null)return
 z.paths[id]=j;z.links[who]=2-j;z.tokens.push(a[13]);z.coat=id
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
function hall15(secret=false,village=false){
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
 if(i!==5)sprite(309,i,x,y,h)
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
 let out='<section class="recap15"><div class=mapbar><small class="'+(ok?'jade':'red')+'">'+(ok?'✓ Correct':'× Incorrect')+' • '+esc(report||'')+' '+(!ok&&!b.s&&!b.mini&&!b.rh?.block?' −1 ♥':'')+'</small><small>Ch 1 / '+(S.l+1)+' • '+esc(q.id||b.id+'-'+b.turn)+' • '+b.left+' left</small></div>'+promptHTML(q)+'<div class=choices15>'+list+'</div>'
 out+='<div class="answers15"><div class="'+(ok?'jade':'red')+'"><b>Your answer</b>　'+esc(v||'(blank)')+'</div><div class=jade><b>'+(alt?'Also correct':'Correct answer')+'</b>　'+esc(correct)+'</div></div><p>'+(alt?'Your translation works too. ':'')+(q.tile&&!ok?tileNote16(b,v):'')+esc(q.explanation)+'</p>'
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
  screen('<small>BOBO   /   SIGNAL '+(l+1)+'</small><h2>'+a[2]+'</h2><div class=row>'+[0,1].map(j=>act(a[j+3],()=>{
   if(z.choices[l]!=null)return
   z.choices[l]=j;S.bag[j?3:0]++;save();snd('bond');finish(j)
  },j?'slim':'jade')).join('')+'</div>')
 },'radio16')
}
function studio16(){
 if(mode!=='map')return
 let z=book16(),l=S.l
 popup('<small>BOBO’S RADIO   /   '+Object.keys(z.choices).length+' of 12 conversations</small><h2>Practice studio</h2><p>Five cards • No hearts lost. Score 4/5 to earn 8 coins once per mode per district. For tiles, translate the English sentence and leave two distractors or any optional words unused.</p><div class=row>'+act('Pictures • Gate '+(l+1),()=>{close();fight('gallery')},'gold')+act('Translation tiles • Gate '+(l+1),()=>{close();fight('builder')},'jade')+act(z.choices[l]==null?'Talk to Bobo':'Replay signal',radio16,'jade')+'</div><p>Warm signals '+warmth()+' • Two unlock one emergency rescue. Map fragments give hint charms.</p><div class=panel>'+names.map((n,i)=>i<=l?'<div class=row><span>'+(i+1)+' • '+n+'　Pictures '+(z.scores[i]??0)+'/5 '+(z.scores[i]>=4?'★':'')+' • Tiles '+(z.tiles?.[i]??0)+'/5 '+(z.tiles?.[i]>=4?'★':'')+'</span>'+(i<l&&S.scenes[i]?.done?act('Return • '+n,()=>return16(i),'slim'):'')+'</div>':'').join('')+'</div><p>Return to a cleared district for a short memory duel. Your current position and story remain intact.</p>')
}
function return16(i){
 close();let role=D.story[i].name,alive=S.scenes[i].alive
 let lines=alive?[[role,!i?'You can read all that now? When we met you could barely say hello.':'Last time you needed the whole street to hold the gate. Try it alone.'],['Luna','Keep the gate open. I know these words.']]:[['Luna','The street is quiet. Even the bell is gone.'],['Bobo','There is still a lesson scratched into the gate.']]
 talk(lines,()=>fight('memory'+i),alive?[302+Math.floor(i/4),i%4]:'radio16')
}
function select16(b,j){
 let l=b.memory??S.l,z=book16()
 let pool=D.Q[l].filter(q=>q.pool==='field'&&(b.builder?q.tile:(b.gallery||b.id==='w3')?q.picture:q.type===([0,3,1,4,5,2][j%6])))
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
 txt(148,21,'SIGNAL  '+String(S.l+1).padStart(2,'0')+'   /   '+names[S.l],'#ffdb92',8)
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
 if(b.g&&S.l===1&&[1,2].includes(j)&&reading.py())b.blur16=true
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
 if(b.echo16)return '<small>'+(b.v?'Varr targets a weak skill':'Mirror • A missed reading returns')+' • Solve for a shield.</small>'
 if(!b.w)return ''
 return '<small>'+['Lantern • Read without pinyin for extra armor damage.','Bell • Finish a translation without Undo for extra power.','Ink • Two correct gaps in a row charge a shield.','Lens • Three correct pictures win a charm once per gate.','Mirror • Your missed readings can return.','Judge • Solve a grammar gap without a hint for extra power.'][+b.id[1]]+'</small>'
}
function watch16(b,ok){
 let q=b.q,z=book16()
 if(!ok){S.misses16??=[0,0,0,0,0,0];S.misses16[q.type]++;return ''}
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
 popup('<small>MILESTONE · '+String(S.l+1).padStart(2,'0')+' / 12</small><h2>里程碑 · '+m[0]+'</h2><strong>Now you can…</strong>'+line(1)+line(4)+'<b class=jade>Your turn</b><p>'+m[7]+'</p>'+act('Review words & grammar',study,'slim'))
}
function releaseNotes(){
 popup('<small>STARLING · '+(DEV?'Developer':'Student')+'</small><h2>What’s new in v1.6.3</h2><section class=msCard><b>12 new milestones</b><p>Look for the gold lettering on the stone near each hall exit. Click it or walk up and press E. The original Review book is still there.</p></section><section class=msCard><b>Practise speaking</b><p>Each stone shows two things you can do in Mandarin. Listen to the examples, then try the speaking prompt in your own words. Use Review to revisit vocabulary and grammar.</p></section><section class=msCard><b>Check your edition</b><p>The title screen now shows your version and edition. Click the version to reopen these notes.</p></section><small>PREVIOUS · v1.6.2</small><p>Fixed blocked arrivals at gates and helped players move again after loading a stuck street save.</p>')
}
$('release').onclick=releaseNotes
$('release').onkeydown=e=>e.stopPropagation()

 title();frame()



