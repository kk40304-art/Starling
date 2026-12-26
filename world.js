function decorate(){
 const l=S.l,theme=['#eb6f42','#659d83','#ecc265','#e16a34','#81dded','#ffd960','#f6ece4','#ed5552','#69c6ad','#e29474','#c49053','#89d8e6'][l]
 for(let i=0;i<11;i++){
 let x=16+i*51,y=47+Math.round(14*Math.sin(i*.7));for(let j=0;j<51;j++)box(x+j,47+14*Math.sin(i*.7+j/51*.7),1,1,'#322433');lantern(x,y+6)}
 for(let j=0;j<544;j+=8)for(let y of [137,186]){box(j,y,7,1,'#806b5a');box(j+2,y+2,2,1,theme)}
 for(let x of [177,365]){let y=88;box(x-9,y-25,18,38,'#151e30');box(x-7,y-24,14,36,'#6b3434');box(x-5,y-23,10,34,theme);box(x-12,y-26,24,3,'#c39a68');box(x-11,y+12,22,4,'#ad7442')
 for(let k=0;k<6;k++)box(x-(k%3),y-18+k*5,3+k%3,3,'#602535')}
 for(let x of [205,338]){box(x-2,50,4,41,'#9b5044');box(x-1,55,2,35,'#ffc972');lantern(x,64)}
 for(let x of [33,365]){let y=x===33?154:211;box(x-27,y-12,53,14,'#643536');box(x-28,y-15,56,5,'#ce8750');box(x-26,y-36,2,36,'#8a4633');box(x+22,y-36,2,36,'#8a4633')
 for(let k=0;k<7;k++){box(x-29+k*8,y-38,8,9,k%2?theme:'#412435');box(x-28+k*8,y-29,6,2,'#f3b568');oval(x-22+k*7,y-18,3,4,k%2?'#86553e':theme)}}
 for(let i=0;i<4;i++){let x=i%2?484:65,y=i>1?274:114
 if([0,1,4,8].includes(l)){oval(x,y,39,15,'#23374a');oval(x,y-2,36,12,l===4?'#6bacc7':'#175167')
 for(let k=0;k<8;k++)box(x-20+k*5,y+Math.sin(k*36+tick*.04)*6,5,1,'#81b4ad')}
 if([2,6,9,11].includes(l)){box(x-24,y-21,48,21,'#683729');box(x-22,y-20,44,18,'#211931');for(let j=0;j<4;j++){box(x-19+j*10,y-18,7,12,theme);box(x-17+j*10,y-16,3,6,'#ac493c')}}
 if([3,5,7,10].includes(l)){oval(x,y,17,6,'#141a2c');oval(x,y-12,14,15,'#352034');oval(x,y-12,12,12,theme);oval(x,y-12,9,9,'#94343b');if(l===5){box(x,y-20,1,8,'#ffde84');box(x,y-12,6,1,'#ffdf85')}else lantern(x,y-11)}}
 if(l===10||l===8)for(let y of [222,230]){for(let x=0;x<544;x+=12)box(x,y-3,3,8,'#723d2e');box(0,y,544,2,'#a29b8c')}
 if([0,4,7].includes(l))for(let i=0;i<116;i++)box((i*37-tick*.28+5440)%544,(i*69+tick*(l===0?2:.32))%320,1,l?1:4,l===4?'#def5ff9c':'#8cd9f15c')
}
const $=id=>document.getElementById(id),cx=$('c').getContext('2d'),art={},sprites={},bounds={296:[0,38,85,131,192],299:[0,43,99,148,192],300:[0,51,90,135,192],301:[0,37,78,131,192],302:[0,31,68,116,192],303:[0,39,84,137,192],304:[0,49,89,145,192],305:[0,46,89,139,192],306:[0,42,109,146,192],307:[0,45,88,145,192],308:[0,39,84,151,192],309:[0,30,78,115,148,192]}
let tick=0,camX=0,camY=0,flash=0,anim='',aim=null
for(let i=296;i<=309;i++){art[i]=new Image;art[i].src=atlas[i]||i+'.png'}
function sprite(id,j,x,y,h,flip=false){
 let img=art[id],key=id+'-'+j;if(!img?.naturalWidth)return
 if(!sprites[key]){
 let a=bounds[id],u=a[j]*8,w=(a[j+1]-a[j])*8,c=document.createElement('canvas');c.width=w;c.height=1024
 let g=c.getContext('2d');g.drawImage(img,u,0,w,1024,0,0,w,1024)
 let p=g.getImageData(0,0,w,1024),d=p.data,top=1024,bottom=0
 for(let i=0;i<d.length;i+=4){let row=Math.floor(i/4/w)
 if(d[i]>219&&d[i+1]>191&&d[i+2]>159||row>972||id===302&&j===0&&row<598)d[i+3]=0
 else{top=Math.min(top,row);bottom=Math.max(bottom,row)}}
 g.putImageData(p,0,0);sprites[key]=[c,top,bottom-top+1]}
 let [c,t,l]=sprites[key],w=Math.round(h*c.width/l)
 cx.save();cx.translate(x|0,y|0);if(flip)cx.scale(-1,1)
 cx.drawImage(c,0,t,c.width,l,-(w>>1),-h,w,h);cx.restore()
}
function box(x,y,w,h,color){cx.fillStyle=color;cx.fillRect(x|0,y|0,w|0,h|0)}
function oval(x,y,w,h,col){cx.beginPath();cx.ellipse(x,y,w,h,0,0,7);cx.fillStyle=col;cx.fill()}
function txt(x,y,s,col='#fff4cf',size=7){cx.textAlign='center';cx.font='bold '+size+'px monospace';let w=cx.measureText(s).width;box(x-w/2-3,y-8,w+6,11,'#091224ea');cx.fillStyle=col;cx.fillText(s,x|0,y|0)}
function bg(n,top=0){if(art[n]?.naturalWidth)cx.drawImage(art[n],0,top,320,214)}
function lantern(x,y){oval(x,y,9,9,'#ff90302b');box(x-1,y-8,2,18,'#c5803e');box(x-3,y-5,7,10,'#8c2a2a');box(x-4,y-3,9,6,'#ef6533');box(x-2,y-4,5,8,'#ffac4a');box(x-1,y-3,2,6,'#ffe38f')}
function tree(x,y){oval(x,y,18,6,'#0e2133');box(x-4,y-29,8,29,'#573640');box(x-3,y-21,2,19,'#a25a42')
 for(let j=0;j<9;j++){let a=x+Math.sin(j*8)*12,b=y-20-j*2;oval(a,b,13,9,'#0b2634');oval(a,b-3,12,7,S.l%3===2?'#8d3840':'#195052');oval(a-3,b-6,8,3,S.l%3===2?'#eb7751':'#3a8173')}}
function roof(x,y,w,door){box(x-w/2,y-35,w,35,'#622e34');box(x-w/2+4,y-30,w-8,25,'#392235')
 for(let j of [-1,1]){box(x+j*(w/2-10)-5,y-26,10,17,'#ffb458');for(let t=0;t<4;t++)box(x+j*(w/2-10)-5+t*3,y-26,1,17,'#773735');lantern(x+j*w*.46,y-15)}
 box(x-10,y-27,20,27,door?'#101428':'#a04532');box(x-1,y-26,2,26,'#532438');box(x-4,y-14,8,2,'#ffbf65')
 for(let j=0;j<13;j++){let k=w/2+j-6;box(x-k,y-44+j,2*k,2,j%4===0?'#528081':'#1c3b50');if(j===12)box(x-k,y-31,2*k,2,'#cc7944')}
 for(let j of [-1,1])for(let t=0;t<6;t++)box(x+j*(w/2+5+t),y-32-t,2,3,'#ffc471')
 box(x-9,y-34,18,8,'#782632');box(x-6,y-31,12,2,'#ffdb79')}
function drawMap(){
 let outside=S.room==='road',wide=outside?544:320,tall=outside?320:180
 slide15(wide,tall)
 cx.save();cx.translate(-camX,-camY)
 if(outside){
 street()
 }else if(['hall','village','veil'].includes(S.room)){hall15(S.room==='veil',S.room==='village')
 }else{
 let lab=S.room==='lab';box(0,0,320,180,lab?'#192941':'#462e36')
 for(let j=0;j<180;j+=10)for(let i=0;i<320;i+=40)box(i+(j%20),j,39,9,lab?'#243d52':'#65403b')
 box(0,0,320,48,'#132137');for(let x=10;x<320;x+=50){box(x,5,40,35,lab?'#356481':'#a34636');box(x+3,9,34,26,lab?'#86deea':'#ffbd6c');for(let j=0;j<5;j++)box(x+6+j*7,9,2,26,'#342839');box(x,20,40,2,'#382336')}
 box(85,57,150,83,'#eab66b');box(87,59,146,79,lab?'#244761':'#84343b');box(92,63,136,70,'#191f37')
 for(let j of [18,302])lantern(j,51)
 if(lab){box(25,66,61,41,'#92c9d7');box(30,69,18,32,'#ecedf1');box(51,69,33,32,'#638194')}
 else {box(128,75,64,31,'#382337');box(126,72,68,27,'#9a5d3d');for(let j of [139,157,181]){oval(j,86,6,3,'#fff6cf');oval(j,85,4,2,'#a14f30')}}
 }
 let objects=nodes(),near=closest()
 for(let a of objects.concat([{x:S.x,y:S.y,k:'me'}]).sort((a,b)=>a.y-b.y)){
 let {x,y,k}=a;if(['guard','police','friend','alien','me'].includes(k))gait(a);if(x<camX-70||x>camX+390||y<camY-30||y>camY+250)continue
 oval(x,y,10,3,'#071532a8')
 if(k==='me'){walker(a);ward15(x,y);continue}
 if(k==='spirit'){if(soul().room===1)sprite(299,2,x,y+Math.sin(tick*.09)*2,30);else walker({...a,k:soul().room===2?'alien':'friend'});continue}
 if(['arch','back','next','leave'].includes(k)){portal15(x,y);continue}
 if(k==='radio16'){box(x-10,y-13,20,13,'#b36d3f');box(x-8,y-11,16,7,'#142139');for(let i=0;i<6;i++)box(x-7+i*2,y-6,1,-2-Math.sin(tick*.12+i)*2,'#67ffe4');box(x+5,y-19,1,7,'#ffd78b');continue}
 if(k==='milestone'){
 oval(x,y,16,3,'#07132399')
 box(x-12,y-30,24,29,'#111d34');box(x-10,y-29,20,26,'#759da1')
 box(x-8,y-27,16,23,'#173846');box(x-12,y-31,24,3,'#e0bc73')
 box(x-8,y-33,16,2,'#ffe7a4');box(x-3,y-35,6,3,'#7fffe0')
 box(x-13,y-4,26,3,'#95b5af');box(x-15,y-2,30,3,'#39485c')
 cx.save();cx.textAlign='center';cx.font='bold 8px sans-serif';cx.fillStyle='#ffe59b'
 ;[...'里程碑'].forEach((c,i)=>cx.fillText(c,x,y-20+i*8));cx.restore();continue}
 if(k==='stone'){codex15(x,y);continue} if(k==='friend'&&S.l&&tales[S.l][1]==='Neri'){walker({...a,k:'alien'});continue}
 if(['tea','house','gate'].includes(k))roof(x,y,64,k!=='gate'||F().done)
 else if(k==='tree'){tree(x,y);continue}
 else if(k==='memory')relic(x,y)
 else if(k==='star'){let r=6+Math.sin(tick*.15)*2;oval(x,y-11,13,12,'#fff99640');for(let j=-r;j<=r;j++){let w=r/(1+Math.abs(j));box(x-w,y-11+j,w*2+1,1,'#ffe673')}}
 else if(k[0]==='w'&&k.length===2){cx.save();cx.filter='hue-rotate('+(S.l*29)+'deg)';wild15(+k[1],x,y+Math.sin(tick*.16)*2,21);cx.restore();txt(x,y-25,String(+k[1]+1),'#ffe285')}
 else if(['exit','next','back','switch'].includes(k)){box(x-12,y-18,24,18,'#142336');box(x-13,y-19,26,3,'#ffbd67');box(x-2,y-12,4,8,'#efffa2')}
 else if(['loot','one','two','stone','mark','pump','store','clue'].includes(k)){box(x-9,y-11,18,11,'#952e2e');box(x-9,y-12,18,4,'#ffb04d');box(x-2,y-9,4,6,'#fff1b5');if(a.goal)lantern(x,y-23)}
 else walker(a)

 }
 for(let a of objects){if(a.k==='tree'||a.x<camX||a.x>camX+320||a.y<camY||a.y>camY+180)continue
 let focus=near?.k===a.k
 if(focus||a.goal||a.k.length>2||a.k[0]!=='w')txt(a.x,a.y-(['tea','house','gate'].includes(a.k)?48:a.k==='guard'?44:a.k==='milestone'?39:a.goal?38:35),(focus?'E • ':'')+a.title,focus?'#fff1a4':a.k==='milestone'?'#ffda80':a.goal?'#8fffea':'#ffeac3')}
 cx.restore()
 if(outside&&S.l===5){txt(160,31,F().second?'00:00':F().rewind?'23:59  AGAIN':'23:59','#ffcf7c');if(F().rewind&&flash>0)box(0,0,320,180,'#fff5ce55')}
 if(outside){box(0,0,320,180,['#1020470a','#32103b20','#08465419','#ff702016','#7ceaff29','#493a9124'][S.l%6])
 let g=objects.find(a=>a.goal)
 if(g){let dx=g.x-S.x,dy=g.y-S.y,len=Math.hypot(dx,dy);if(len>52){let x=S.x-camX+dx*28/len,y=S.y-camY+dy*28/len;txt(x,y,Math.abs(dx)>Math.abs(dy)?(dx<0?'◀':'▶'):(dy<0?'▲':'▼'),'#73fbd5',10)}}}
}
function drawFight(){
 let x=191+(anim==='hit'?Math.sin(tick*2)*6:0),y=83+Math.sin(tick*.12)*2,h=72
 hall15();box(0,0,320,180,'#080e25ab')
 if(anim==='gone')h=Math.max(1,flash*3)
 if(anim==='rise')y+=flash*3
 cx.save();if(anim==='gone'||anim==='free')cx.globalAlpha=Math.min(1,flash/18)
 if(B.g&&S.l===0&&anim!=='free'&&anim!=='gone')for(let i=0;i<68;i++)box(265-i,y-70+i*.78+Math.sin(i/7+tick*.11)*3,1,2,'#fb4834')
 if(B.w)cx.filter='hue-rotate('+(S.l*29)+'deg)'
 if(B.left||anim||!B.submitted)B.w?wild15(+B.id[1],x,y,h):sprite(...B.art,x,y,h)
 cx.restore()
 sprite(296,anim==='hit'?3:2,83,98+(anim==='hurt'?6:0),51)
 if(B.t)for(let i=0;i<Math.min(8,B.left);i++){for(let j=0;j<40;j++){let u=i%2?1:-1;box(82+u*(12+i*2+Math.sin(j*.16+tick*.08+i)*6),90-j,4,3,j%5?'#ab4541':'#fec57f')}}
 if(['hit','free','gone','heal'].includes(anim))for(let j=0;j<45;j++){let z=(26-flash)*j*.09;box(x+Math.cos(j*3)*z,48+Math.sin(j*3)*z,2,2,anim==='free'||anim==='heal'?'#61ffde':'#ffc471')}
 if(B.mercy!=null){for(let j=0;j<B.total;j++){let w=84/B.total;box(235+j*w,5,Math.max(2,w-1),3,j<B.left?(B.mercy?'#66e1bb':'#ef7a5d'):'#283747')}}
 effects();power15();if(anim==='hurt')box(0,0,320,90,'#fa331846')
}
function frame(){tick++;cx.imageSmoothingEnabled=false;box(0,0,320,180,'#081733')
 if(mode==='title')bg(297,-15)
 else if(mode==='fight')drawFight()
 else if(mode==='film'){
 if(film==='radio16')camera16();else if(film===298)hall15();else if(film===297)bg(film,-12)
 else if(film==='abduct'||film==='street'){
 bg(297,-28);box(0,0,320,180,'#10214262');sprite(300,3,231,121,59);let n=film==='street'?0:Math.min(75,(tick-start)*1.35)
 if(film==='abduct'){oval(151,7,56,18,'#0d172b');oval(151,13,31,6,'#85faff');box(128,16,46,119,'#35dfff85');for(let i=0;i<25;i++)box(129+i*7%43,120-(tick+i*17)%107,1,5,'#adffff')}
 sprite(296,0,151,127-n,51);box(168,122,5,8,'#87edef')
 }else{hall15();box(0,0,320,180,'#101329b5');sprite(296,2,84,136,78);if(Array.isArray(film))sprite(...film,208+Math.max(0,65-(tick-start)*3),128+Math.sin(tick*.1)*2,106)}
 }else{drawMap();scroll15()}
 if(flash>0&&!--flash)anim=''
 if(!window.QA)requestAnimationFrame(frame)}


// Map puppets. Positions stay in world space, independent of camera scroll.
const walkers=new Map()
function gait(a,now=performance.now()){
 let {x,y,k}=a,p=walkers.get(k)
 if(!p||p.owner!==S||p.room!==S.room||p.l!==S.l||Math.hypot(x-p.x,y-p.y)>16){
  p={x,y,owner:S,room:S.room,l:S.l,d:k==='me'?(S.face<0?'u':S.face?'d':S.flip?'l':'r'):'d',last:-Infinity,t:0}
  walkers.set(k,p)
 }
 let dx=x-p.x,dy=y-p.y,n=Math.hypot(dx,dy)
 if(n>.001){
  let vertical=p.d==='u'||p.d==='d'
  if(Math.abs(dy)>Math.abs(dx)*(vertical?.82:1.22))p.d=dy<0?'u':'d'
  else p.d=dx<0?'l':'r'
  if(now-p.last>110)p.t=0
  p.last=now;p.t+=n*Math.PI/(k==='guard'?16:k==='friend'?9:13)
  p.x=x;p.y=y
 }else if(['sela','chat','side','friend','alien'].includes(k)&&now-p.last>500&&Math.hypot(S.x-x,S.y-y)<46){
  p.d=Math.abs(S.x-x)>Math.abs(S.y-y)?S.x<x?'l':'r':S.y<y?'u':'d'
 }
 let stride=Math.max(0,Math.min(1,(105-(now-p.last))/50))
 return {d:p.d,t:p.t,stride}
}
function walker(a,pose=gait(a)){
 let {k,x,y}=a,{d,t,stride}=pose,g=k==='guard'?S.l:-1
 let hero=k==='me',side=d==='r'||d==='l',back=d==='u',robot=g===0,hat=k==='police'||g===1||g===2
 let float=[4,5,6,8,11].includes(g),wheel=g===10,hop=g===1
 const ink='#151327',gold='#ffc46b',ivory='#fff1c2',red='#d74241',glow='#87fffa'
 const cloth={me:['#293558','#49638c','#da3942'],alien:['#47385e','#816f9d','#73e8fb'],friend:['#883734','#ce6346','#f3ac40'],police:['#183b42','#367075','#cb4540'],side:['#702f49','#bc5572','#ffc462'],chat:['#714132','#bf733c','#87c6ae'],sela:['#126164','#3eae9a','#ffae67']}
 const guards=['#966044','#333653','#a78056','#92331d','#7fbada','#b78b4a','#514363','#a7302c','#512539','#34574d','#864835','#b86858']
 let [coat,lit,trim]=g<0?cloth[k]||cloth.chat:[guards[g],g===4?'#ebffff':gold,g%2?red:glow]
 if(hero)[coat,lit,trim]=[['#293558','#49638c','#da3942'],['#962749','#e3527b','#ffbe79'],['#176674','#53d6c9','#a8ffe9'],['#a34924','#faa94a','#ffdf75']][soul().coat];let skin=k==='alien'?'#cdb4eb':k==='sela'?'#97ddd8':g>=0||hat?'#3c2833':'#ffcca0'
 let hair=k==='alien'||k==='sela'?'#68587e':k==='chat'?'#8d8381':'#302337'
 let swing=Math.sin(t)*stride,s=Math.round(3*swing),rise=Math.round(Math.abs(Math.sin(t))*stride*(hop?4:1))
 let drift=Math.sin(tick*.085+x*.01),b=float?3+Math.round(2*drift):wheel?1:rise
 cx.save();cx.translate(Math.round(x),Math.round(y));if(d==='l')cx.scale(-1,1)
 const r=box
 function panel(x,y,w,h,c){r(x-1,y-1,w+2,h+2,ink);r(x,y,w,h,c)}
 function jewel(x,y,c){r(x-1,y,3,1,c);r(x,y-1,1,3,c);r(x,y,1,1,ivory)}
 if(g===3||g===7)cx.scale(1.19,1.19)
 if(g===8){
  for(let i of [-1,1])for(let j=0;j<11;j++)r(i*(6+j),-24-b+Math.round((drift+1)*j*.36),2,12-j,j%4?coat:gold)
 }
 if(wheel){
  for(let j of side?[0]:[-6,6]){
   oval(j,-6,6,6,ink);oval(j,-6,5,5,coat)
   for(let i=0;i<6;i++)for(let h=0;h<5;h++)r(Math.round(j+h*Math.cos(i*Math.PI/3+t*.8)),Math.round(-6+h*Math.sin(i*Math.PI/3+t*.8)),1,1,gold)
  }
 }else if(float){
  for(let i of [-1,0,1])for(let j=0;j<7;j++)r(i*4+Math.round(Math.sin(tick*.13+j*.45+i)*2),-10-b+j,3,1,j===6?trim:coat)
 }else for(let i of [-1,1]){
  let forward=hop?0:i*swing,foot=side?Math.round(forward*5):i*3
  let h=hop?b:Math.round(Math.max(0,-i*Math.cos(t))*3*stride)
  let yy=-h+(side||hop?0:Math.round(forward*(back?-1:1)))
  let knee=side?Math.round(foot/2)+h:foot
  r(knee-2,-10-b,4,6+b,ink);r(knee-1,-9-b,2,5,coat)
  r(foot-2,yy-6,4,6,ink);r(foot-1,yy-5,2,3,'#874438')
  r(foot-2,yy-5,4,1,robot?gold:'#c7875f')
  r(foot-2+(side?2:0),yy-2,5,2,ink);r(foot-1+(side?2:0),yy-2,3,1,back?coat:'#d68958')
 }
 cx.translate(0,-b)
 if(hero||k==='friend'){
  let tail=side?-1:1
  for(let j=0;j<10;j++)r(tail*(4+j),-19+Math.round(j*(stride?.14:.56)+Math.sin(t+j*.53)*stride),1,3,j===8?gold:trim)
 }
 function arm(i){
  let reach=hop?6:Math.round(-i*swing*4),xx=side?reach:i*(robot?8:6),yy=side?Math.abs(reach)>>1:Math.round(i*swing*(back?-2:2))
  panel(side?Math.round(xx/2)-1:xx-1,-17,3,6-yy,coat)
  panel(xx-1,-12-yy,3,3,robot?lit:skin);r(xx-1,-13-yy,3,1,gold)
 }
 if(side)arm(-1)
 let w=side?4:robot||g===7?7:5
 panel(-w,-18,w*2,10,coat);r(-w,-10,w*2,1,lit)
 r(-w+1,-17,1,7,lit);r(-w,-13,2*w,1,ink)
 if(!back&&!side){r(-1,-17,1,8,lit);r(-1,-13,2,1,gold);r(-3,-16,1,2,ivory)}
 if((hero||k==='alien')&&(side||back)){
  let z=side?-7:-4
  panel(z,-17,side?3:8,8,'#394367');r(z,-15,side?3:8,1,'#8091ae');jewel(z+1,-13,gold)
 }
 if([3,5,7].includes(g)&&!back){oval(0,-14,6,6,ink);oval(0,-14,5,5,lit);oval(0,-14,4,4,g===3?red:coat);jewel(0,-14,ivory)}
 if(!side)arm(-1);arm(1)
 r(-w,-20,w*2,3,trim);r(-w,-20,w*2,1,hero?'#ff7750':lit)
 let helm=g>=0||k==='police',cap=helm?coat:hair
 r(-6,-29,12,10,ink);r(-7,-27,14,7,ink);r(-4,-30,8,2,ink)
 r(-6,-27,12,7,cap);r(-5,-28,10,2,cap);r(-4,-29,8,1,cap)
 if(!back){
  r(side?0:-4,-25,side?6:8,6,skin);r(side?1:-3,-19,side?4:6,1,skin)
  for(let i of side?[4]:[-3,2]){
   r(i,-23,helm?2:1,2,helm?trim:ink);if(!helm)r(i,-21,1,1,'#a8534c')
  }
  if(!helm){r(side?-1:-4,-26,side?4:6,2,hair);r(side?0:-2,-24,1,2,hair);r(side?5:3,-25,1,2,hair)}
 }else{r(-5,-21,10,2,cap);r(-4,-20,2,2,cap);r(1,-20,3,2,cap);if(helm)r(-4,-24,8,1,lit)}
 if(!helm){
  r(-4,-28,5,1,'#94718a');r(-5,-27,2,1,'#bd8c91')
  if(hero){jewel(side?-3:back?5:-5,-25,gold);r(-6,-23,2,5,hair)}
  if(k==='alien'||k==='sela')for(let i of [-1,1]){r(6*i-1,-26,3,2,skin);r(8*i,-27,1,2,skin);jewel(4*i,-29,trim)}
  if(k==='friend'||k==='side')panel(-3,-32,6,3,hair)
  if(k==='chat'&&!side&&!back){r(-4,-20,8,2,'#ebdcbb');r(-2,-18,4,3,'#ccc0ac')}
 }else{
  if(hat){for(let i=0;i<5;i++)r(-9+i*2,-26-i,19-i*4,1,i===0?gold:coat);r(-2,-32,5,2,trim);if(!back)r(side?5:-1,-27,2,6,gold)}
  if(g===2){r(-4,-34,9,6,coat);r(-4,-34,9,1,ivory);r(-2,-33,5,2,red)}
  if(robot){panel(-7,-28,14,8,coat);r(-6,-26,12,5,ink);for(let i of back?[-3,-1,1]:side?[4]:[-4,2])r(i,-25,back?1:2,3,back?coat:'#ff7651');r(-1,-32,2,4,gold);panel(-3,-34,6,2,coat)}
  if(g>=3){
   for(let i of [-1,1]){r(i*5-1,-32,3,5,lit);r(i*6,-34,1,3,trim)}
   jewel(0,-29,trim)
   if(g===4)for(let i of [-1,1]){r(i*7,-29,1,16,ivory);r(i*8,-25,1,9,lit)}
   if(g===3){r(-5,-34,10,5,coat);r(-6,-34,12,1,gold);r(-3,-35,2,2,red);r(2,-36,1,2,gold)}
   if(g===11)for(let i of [-1,1]){r(i*8,-29,1,20,ivory);jewel(i*8,-9,gold)}
   if(g===5||g===11)for(let i=-2;i<=2;i++)r(i*3,-35+Math.abs(i),1,6,gold)
   if(g===6)for(let j=0;j<10;j++)r(-6-Math.round(Math.sin(j*.55+drift)*2),-29+j*2,2,3,ink)
   if(g===9&&!back){panel(-5,-28,11,8,coat);oval(side?3:0,-24,4,4,ink);jewel(side?3:0,-24,glow)}
  }
 }
 cx.restore()
}



let camRoom15='',panX15=0,panY15=0
function slide15(w,h){
 let room=S.l+S.room,dx=Math.max(0,Math.min(w-320,S.x-160)),dy=Math.max(0,Math.min(h-180,S.y-94))
 let t=camRoom15!==room||Math.hypot(dx-panX15,dy-panY15)>70?1:.17
 camRoom15=room;panX15+=(dx-panX15)*t;panY15+=(dy-panY15)*t;camX=Math.round(panX15);camY=Math.round(panY15)
}
function scroll15(){
 if(S.room==='road'){
 let c=palette[S.l][2]
 for(let n=0;n<17;n++){
 let x=((n*113+tick*.14-camX*1.45)%390+390)%390-30,y=((n*71+tick*.16-camY*1.33)%230+230)%230-26
 box(x,y,3,1,c+'a0');box(x+2,y-1,1,1,c+'b0')}
 for(let i=0;i<3;i++){let x=92+i*161-camX*1.16;box(x,0,1,12,'#b07650');lantern(x,15+Math.sin(tick*.04+i)*2)}
 }
 if(S.room==='veil'&&tick-fold15<37){
 let w=Math.max(0,160-4.6*(tick-fold15))
 for(let i of [0,1]){box(i?320-w:0,0,w,180,'#141426');let x=i?320-w:w;box(x-4,0,8,180,'#ab5934');box(x,0,2,180,'#ffd885')}
 }
}
function codex15(x,y){
 box(x-14,y-6,28,6,'#602f26');box(x-9,y-16,18,11,'#985338')
 for(let j=0;j<12;j++){let u=y-15+Math.abs(j-6)*.38;box(x-12+j*2,u,2,10,'#ffedbb');if(j%2)box(x-12+j*2,u+2,1,5,'#a36a46')}
 box(x,y-15,1,11,'#c25436')
}
function ward15(x,y){
 let z=soul()
 if(z.weapon)blade15(x-8,y-10,z.weapon,-.45,.52)
 if(z.coat===1){box(x+5,y-26,4,3,'#ff6c92');box(x+6,y-27,2,5,'#ffcf76')}
 if(z.coat===2){for(let i of [-1,1])box(x+i*6,y-20,2,9,'#61f0da')}
 if(z.coat===3){for(let i of [-1,0,1])box(x+4*i,y-32+Math.abs(i),2,4,'#ffda78')}
}

