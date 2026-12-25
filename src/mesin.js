// Mesin game: fisika, pijakan, musuh, dan gambar di <canvas>. Tidak bergantung pada React.
// Pengaturan cepat: G = gravitasi, LOMPAT = kekuatan pantulan,
// "acak(60,86+120*d)" = jarak antar pijakan (makin tinggi makin jauh).
import { TOKOH, MISI } from './data.js'

export function buatMesin(cv, opsi) {
  const c = cv.getContext('2d')
  let bunyi = true
  const img = {}
  for (const t of TOKOH) for (const p of ['kepala', 'badan', 'lengan', 'kaki']) {
    const m = new Image()
    m.src = t.gambar[p]
    img[p + t.k] = m
  }

  /* ukuran: 1 satuan = S piksel css, arena lompat selebar FW di tengah */
  let W=0,H=0,S=1,FW=0,OX=0;
  const ukur=()=>{const r=devicePixelRatio||1,w=innerWidth,h=innerHeight;S=Math.min(h/900,w/420);cv.width=w*r;cv.height=h*r;W=w/S;H=h/S;FW=Math.min(W,620);OX=(W-FW)/2;c.setTransform(r*S,0,0,r*S,0,0)};
  ukur();

  let ac;
  const nada=(f,d=.1,t='square',v=.05,ke=f)=>{if(!bunyi)return;try{ac??=new AudioContext;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;o.type=t;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(ke,n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g).connect(ac.destination);o.start();o.stop(n+d)}catch{}};

  const DUNIA=[
   {m:0,nama:'Halaman sekolah',a:'#4fa9e8',b:'#d6f0ff'},
   {m:220,nama:'Atap kota',a:'#ee7d55',b:'#ffd59c'},
   {m:480,nama:'Negeri awan',a:'#8f80ec',b:'#ffd0e8'},
   {m:750,nama:'Luar angkasa',a:'#060a26',b:'#241d66'},
   {m:1100,nama:'Galaksi permen',a:'#22083d',b:'#b83a8a'}];
  const duniaDi=m=>{let i=0;while(i<DUNIA.length-1&&m>=DUNIA[i+1].m)i++;return i};
  const MUSUH=['lebah','burung','burung','ufo','ufo'],NAMA={lebah:'lebah',burung:'burung',ufo:'UFO',meteor:'meteor'};
  const G=2500,LOMPAT=1080,acak=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
  const hash=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};

  let raf,misiRun=[],fase='menu',p,cam,maxY,topY,plat,item,musuh,meteor,serpih,teks,jejak,stat,cd,bonus,aktif,tTukar,tMeteor,duniaNow,selesai,sebab,jam,T=0,sentuh=0;
  const kunci={l:0,r:0},jari=new Map();
  const baru=()=>{p={x:FW/2,y:0,vx:0,vy:0,roket:0,balon:0,tameng:0,magnet:0,layang:0,super:0,kebal:0,sq:0,rot:0};
   cam=-120;maxY=0;topY=0;plat=[{x:-60,y:0,w:FW+120,j:'tanah',dn:0}];item=[];musuh=[];meteor=[];serpih=[];teks=[];jejak=[];
   stat={meter:0,koin:0,injak:0,pegas:0,roket:0,balon:0,kuasa:0,tukar:0,selamat:0};cd=[0,0];bonus=0;aktif=opsi.pilih();misiRun=opsi.misi();tTukar=0;tMeteor=5;duniaNow=0;selesai=[];sebab='';isi()};

  const isi=()=>{while(topY<cam+H+400){
   const d=Math.min(1,topY/14000),m=topY/10,dn=duniaDi(m),gap=acak(60,86+120*d);topY+=gap;
   const w=Math.max(62,acak(88,114)-30*d);let j='biasa';const r=Math.random();
   if(m>40){if(r<.1+.2*d)j='gerak';else if(r<.17+.23*d)j='sekali'}
   const q={x:acak(4,FW-w-4),y:topY,w,j,dn,vx:j==='gerak'?pick([-1,1])*acak(70,100+130*d):0};
   if(j==='biasa'&&m>15&&Math.random()<.09)q.pegas=acak(16,w-16);
   plat.push(q);
   if(m>60&&Math.random()<.16+.24*d){const w2=acak(72,98);plat.push({x:acak(4,FW-w2-4),y:topY-gap*acak(.35,.65),w:w2,j:'rapuh',dn})}
   const k=Math.random(),cx=q.x+q.w/2;
   if(k<.3){const n=3+(Math.random()*3|0);for(let i=0;i<n;i++)item.push({t:'koin',x:Math.min(FW-14,Math.max(14,cx+(i-(n-1)/2)*34)),y:topY+64})}
   else if(k<.4){const x=acak(40,FW-40);for(let i=0;i<5;i++)item.push({t:'koin',x,y:topY+40+i*46})}
   if(m>30&&Math.random()<.07)item.push({t:pick(['roket','balon','tameng','magnet','roket','balon']),x:cx,y:topY+60});
   if(m>120&&Math.random()<.08+.13*d)musuh.push({j:MUSUH[dn],x:acak(40,FW-40),y:topY+gap*.5+24,vx:pick([-1,1])*acak(80,140+120*d),t:Math.random()*6})}};

  const debu=(x,y,w,n=8,kuat=1)=>{for(let k=0;k<n;k++)serpih.push({x,y,vx:acak(-260,260)*kuat,vy:acak(80,380)*kuat,t:acak(.35,.7),w,r:acak(5,11)})};
  const ucap=(s,kecil)=>teks.push({s,kecil,t:1.7});
  let hudLama='';
  const hud=()=>{const d={meter:stat.meter,koin:stat.koin,aktif,cd:Math.ceil(cd[aktif]),p:Math.round(Math.max(0,Math.min(1,1-cd[aktif]/(aktif?10:9)))*40)/40};const t=JSON.stringify(d);if(t!==hudLama){hudLama=t;opsi.saatHud(d)}};

  const kuasa=()=>{if(fase!=='main'||cd[aktif]>0)return;if(p.vy<-500)stat.selamat++;stat.kuasa++;
   if(aktif===0){p.vy=1900;p.super=1.1;p.roket=0;p.balon=0;cd[0]=9;nada(380,.4,'square',.06,1600);ucap('Lompat super!');debu(p.x,p.y,'#fff',14,1.3)}
   else{p.layang=3.2;p.vy=Math.max(p.vy,320);p.super=0;cd[1]=10;nada(700,.45,'triangle',.07,1050);ucap('Payung terbang!')}hud()};
  const tukar=()=>{if(fase!=='main'||tTukar>0)return;aktif=1-aktif;tTukar=.5;stat.tukar++;debu(p.x,p.y+40,'#ffffff',12);nada(520,.12,'triangle',.08,880);hud()};
  const kalah=s=>{if(fase!=='main')return;fase='tamat';sebab=s;p.vy=Math.max(p.vy,500);nada(300,.6,'sawtooth',.06,70);clearTimeout(jam);jam=setTimeout(tamat,1000)};
  const skor=()=>stat.meter+stat.koin*10+bonus;
  const tamat=()=>{if(fase!=='tamat')return;opsi.saatTamat({sebab,meter:stat.meter,koin:stat.koin,injak:stat.injak,skor:skor(),selesai:[...selesai]})};

  const kena=(e,bisaInjak)=>{const dx=Math.abs(p.x-e.x),dy=(p.y+46)-e.y;if(dx>40||Math.abs(dy)>52)return false;
   if(p.roket>0||p.super>0){}else if(bisaInjak&&p.vy<0&&dy>12){p.vy=LOMPAT*1.05;bonus+=50;ucap('Injak! +50',1)}
   else if(p.tameng>0){p.tameng=0;p.kebal=1.2;ucap('Tameng pecah!',1)}else if(p.kebal>0)return false;else{kalah('Ketabrak '+NAMA[e.j]+'!');return false}
   e.mati=1;e.vy=420;stat.injak++;debu(e.x,e.y,'#ffd23f',10);nada(220,.18,'square',.06,880);return true};

  const langkah=dt=>{T+=dt;
   for(const s of serpih){s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy-=1400*dt;s.t-=dt}serpih=serpih.filter(s=>s.t>0);
   for(const t of teks)t.t-=dt;teks=teks.filter(t=>t.t>0);
   if(fase==='menu'){cam=-120+Math.sin(T*.4)*20;return}
   if(fase==='tamat'){p.vy-=G*dt;p.y+=p.vy*dt;p.rot+=dt*7;return}
   if(fase!=='main')return;
   const dir=(kunci.r||sentuh>0?1:0)-(kunci.l||sentuh<0?1:0);
   p.vx+=(dir*560-p.vx)*Math.min(1,dt*(dir?9:6));p.x+=p.vx*dt;
   if(p.x<-26)p.x+=FW+52;if(p.x>FW+26)p.x-=FW+52;
   for(const k of['roket','balon','layang','super','magnet','kebal','sq'])p[k]=Math.max(0,p[k]-dt*(k==='sq'?5:1));
   cd[0]=Math.max(0,cd[0]-dt);cd[1]=Math.max(0,cd[1]-dt);tTukar=Math.max(0,tTukar-dt);
   const py=p.y;
   if(p.roket>0){p.vy=1550;if(Math.random()<.5)serpih.push({x:p.x+acak(-10,10),y:p.y,vx:acak(-60,60),vy:-300,t:.4,w:pick(['#ffd23f','#ff8a2a','#fff']),r:acak(6,12)})}
   else if(p.balon>0)p.vy=620;
   else if(p.layang>0)p.vy=p.vy>320?p.vy-G*dt:320;
   else p.vy-=G*dt;
   p.y+=p.vy*dt;
   for(const q of plat){if(q.vx&&!q.mati){q.x+=q.vx*dt;if(q.x<0||q.x+q.w>FW){q.vx*=-1;q.x=Math.max(0,Math.min(FW-q.w,q.x))}}
    if(q.mati){q.vy=(q.vy||0)-G*dt;q.y+=q.vy*dt;q.a=(q.a??1)-dt*2}if(q.per)q.per=Math.max(0,q.per-dt*3)}
   if(p.vy<0)for(const q of plat){if(q.mati)continue;
    if(py>=q.y-1&&p.y<=q.y&&Math.abs(p.x-(q.x+q.w/2))<q.w/2+18){
     if(q.j==='rapuh'){q.mati=1;debu(q.x+q.w/2,q.y,'#b07a45',10);nada(180,.2,'sawtooth',.05,80);continue}
     p.y=q.y;p.sq=1;
     if(q.pegas!==undefined&&Math.abs(p.x-(q.x+q.pegas))<26){p.vy=1950;q.per=1;stat.pegas++;nada(480,.35,'square',.05,1500);ucap('Boing!',1)}
     else{p.vy=LOMPAT;nada(330,.1,'square',.03,560)}
     if(q.j==='sekali'){q.mati=1;debu(q.x+q.w/2,q.y,'#bff0ff',10)}
     debu(p.x,q.y,'#ffffffcc',4,.6);break}}
   cam=Math.max(cam,p.y-H*.42);maxY=Math.max(maxY,p.y);stat.meter=Math.floor(maxY/10);
   const dn=duniaDi(stat.meter);if(dn>duniaNow){duniaNow=dn;ucap(DUNIA[dn].nama+'!');nada(523,.5,'triangle',.08,1046)}
   isi();
   const mag=p.magnet>0||p.layang>0?250:0;
   for(const it of item){const dx=p.x-it.x,dy=p.y+48-it.y,j=Math.hypot(dx,dy);
    if(it.t==='koin'&&j<mag&&j>1){it.x+=dx/j*950*dt;it.y+=dy/j*950*dt}
    if(j<44){it.ambil=1;
     if(it.t==='koin'){stat.koin++;nada(990,.07,'triangle',.06,1480)}
     else{nada(600,.3,'triangle',.08,1200);debu(it.x,it.y,'#fff',10);
      if(it.t==='roket'){p.roket=3.2;p.balon=0;stat.roket++;ucap('Roket!')}
      else if(it.t==='balon'){p.balon=3.6;stat.balon++;ucap('Balon!')}
      else if(it.t==='tameng'){p.tameng=1;ucap('Tameng!')}
      else{p.magnet=10;ucap('Magnet koin!')}}}}
   for(const e of musuh){e.t+=dt;if(e.mati){e.vy-=G*dt;e.y+=e.vy*dt;continue}
    e.x+=e.vx*dt;if(e.x<26||e.x>FW-26){e.vx*=-1;e.x=Math.max(26,Math.min(FW-26,e.x))}if(e.j==='ufo')e.y+=Math.sin(e.t*2.4)*40*dt;
    kena(e,true);if(fase!=='main')return}
   if(stat.meter>=DUNIA[3].m){tMeteor-=dt;if(tMeteor<=0){meteor.push({j:'meteor',x:acak(30,FW-30),t:1.3,y:null});tMeteor=acak(2.8,5.5)}}
   for(const e of meteor){if(e.y===null){e.t-=dt;if(e.t<=0){e.y=cam+H+80;e.vy=-950}continue}if(e.mati){e.vy-=G*dt;e.y+=e.vy*dt;continue}e.y+=e.vy*dt;kena(e,false);if(fase!=='main')return}
   if(p.y<cam-110){kalah('Jatuh!');return}
   const bawah=cam-200;plat=plat.filter(q=>q.y>bawah&&(q.a??1)>0);item=item.filter(i=>!i.ambil&&i.y>bawah);musuh=musuh.filter(e=>e.y>bawah);meteor=meteor.filter(e=>e.y===null||e.y>bawah);
   jejak.push({x:p.x,y:p.y,vy:p.vy});if(jejak.length>26)jejak.shift();
   for(const id of misiRun){const[t,f,n]=MISI[id];if(!selesai.includes(id)&&f(stat)>=n){selesai.push(id);bonus+=300;opsi.saatMisi(id);ucap('Misi selesai: '+t);nada(660,.6,'triangle',.09,1320)}}
   hud()};

  /* ---------- gambar ---------- */
  const kotak=(x,y,w,h,f,s,t,d=10)=>{c.fillStyle=s;c.beginPath();c.moveTo(x+w,y);c.lineTo(x+w+d,y-d*.6);c.lineTo(x+w+d,y+h-d*.6);c.lineTo(x+w,y+h);c.fill();c.fillStyle=t;c.beginPath();c.moveTo(x,y);c.lineTo(x+d,y-d*.6);c.lineTo(x+w+d,y-d*.6);c.lineTo(x+w,y);c.fill();c.fillStyle=f;c.fillRect(x,y,w,h)};
  const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
  const campur=(a,b,t)=>{a=hex(a);b=hex(b);return`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*t))})`};
  const bulat=(x,y,r,w)=>{c.fillStyle=w;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
  const awan=(x,y,s,a)=>{c.globalAlpha=a;c.fillStyle='#ffffff';c.beginPath();for(const[dx,dy,r]of[[0,0,34],[38,-14,40],[80,0,32],[40,10,34]])c.arc(x+dx*s,y+dy*s,r*s,0,7);c.fill();c.globalAlpha=1};
  const UK=.093;
  const tokoh=(i,x,kaki,o)=>{const k=TOKOH[i].k,g=(n,px,py,w,h,ax,ay,r)=>{const m=img[n+k];if(!m.naturalWidth)return;c.save();c.translate(ax,ay);c.rotate(r);c.drawImage(m,px-ax,py-ay,w,h);c.restore()};
   const s=o.s||1,sq=o.sq||0;c.save();c.translate(x,kaki);c.rotate(o.rot||0);c.scale(UK*s*(1+sq*.14),UK*s*(1-sq*.14));c.translate(-496,-1206);
   const u=o.u,a=o.a||0;
   g('kaki',335,905,205,310,419,945,u>0?.35:-.25+a);c.save();c.translate(154,0);g('kaki',335,905,205,310,419,945,u>0?-.35:.25-a);c.restore();
   g('lengan',180,580,200,370,263,640,u>0?2.6:u<0?1.15:.1);c.save();c.translate(466,0);g('lengan',180,580,200,370,263,640,u>0?-2.6:u<0?-1.15:-.1);c.restore();
   g('badan',335,580,360,380,496,900,0);g('kepala',280,175,480,650,496,620,o.kepala||0);c.restore()};
  const balon=(x,y,w,r=26)=>{c.strokeStyle='#1d2340';c.lineWidth=2;c.beginPath();c.moveTo(x,y+r);c.quadraticCurveTo(x+6,y+r+22,x,y+r+44);c.stroke();c.fillStyle=w;c.beginPath();c.ellipse(x,y,r*.84,r,0,0,7);c.fill();c.fillStyle='#ffffff88';c.beginPath();c.ellipse(x-r*.32,y-r*.35,r*.16,r*.3,.5,0,7);c.fill()};
  const koin=(x,y)=>{const s=Math.abs(Math.cos(T*4+x*.05));c.save();c.translate(x,y);c.scale(.25+.75*s,1);bulat(0,0,16,'#c98a12');bulat(0,-1,13,'#ffd23f');c.fillStyle='#e8a90f';c.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,r=k%2?3.6:8;c.lineTo(Math.cos(a)*r,Math.sin(a)*r-1)}c.fill();c.restore()};
  const roketIkon=(x,y,rot=0)=>{c.save();c.translate(x,y);c.rotate(rot);c.fillStyle='#d7262e';c.beginPath();c.moveTo(-12,14);c.lineTo(-20,26);c.lineTo(-10,22);c.moveTo(12,14);c.lineTo(20,26);c.lineTo(10,22);c.fill();c.fillStyle='#f4f4f4';c.beginPath();c.moveTo(0,-26);c.quadraticCurveTo(15,-10,12,22);c.lineTo(-12,22);c.quadraticCurveTo(-15,-10,0,-26);c.fill();c.fillStyle='#d7262e';c.beginPath();c.moveTo(0,-26);c.quadraticCurveTo(9,-18,11,-10);c.lineTo(-11,-10);c.quadraticCurveTo(-9,-18,0,-26);c.fill();bulat(0,2,6,'#2f86d0');bulat(0,2,3.5,'#9fd8ff');c.restore()};
  const ikon=(it,x,y)=>{if(it.t==='koin')return koin(x,y);const b=Math.sin(T*3+x)*5;y+=b;
   c.globalAlpha=.35;bulat(x,y,30,'#ffffff');c.globalAlpha=1;
   if(it.t==='roket')roketIkon(x,y,.25);else if(it.t==='balon'){balon(x-6,y-6,'#d7262e',16);balon(x+8,y-2,'#ffd23f',13)}
   else if(it.t==='tameng'){c.strokeStyle='#29b6f6';c.lineWidth=5;c.beginPath();c.arc(x,y,20,0,7);c.stroke();c.fillStyle='#29b6f655';c.fill();c.fillStyle='#fff';c.fillRect(x-3,y-11,6,22);c.fillRect(x-11,y-3,22,6)}
   else{c.lineCap='butt';c.strokeStyle='#d7262e';c.lineWidth=11;c.beginPath();c.arc(x,y-2,13,Math.PI,0,true);c.stroke();c.fillStyle='#d7dbe4';c.fillRect(x-18.5,y-4,11,9);c.fillRect(x+7.5,y-4,11,9)}};

  const datar=(q,x,y)=>{const{w}=q;c.globalAlpha=q.a??1;
   if(q.j==='rapuh'){kotak(x,y,w,15,'#b07a45','#7d5228','#d39b62',8);c.strokeStyle='#5b3a1a';c.lineWidth=2.5;c.beginPath();c.moveTo(x+w*.5,y);c.lineTo(x+w*.44,y+5);c.lineTo(x+w*.54,y+9);c.lineTo(x+w*.47,y+15);c.moveTo(x+w*.44,y+5);c.lineTo(x+w*.3,y+8);c.stroke();c.globalAlpha=1;return}
   if(q.j==='sekali'){c.fillStyle='#bff0ffcc';c.beginPath();c.roundRect(x,y-4,w,18,9);c.fill();c.strokeStyle='#fff';c.lineWidth=3;c.stroke();for(let k=0;k<3;k++)bulat(x+w*(.2+k*.3),y+2+Math.sin(T*5+k)*2,2.6,'#fff');c.globalAlpha=1;return}
   const d=q.dn;
   if(d===0){kotak(x,y,w,22,'#9a6a3e','#6e4626','#a7dc62');c.fillStyle='#7cbf3c';c.fillRect(x,y,w,8);c.fillStyle='#5f9a2a';for(let k=6;k<w-4;k+=13)c.fillRect(x+k,y+8,4,4)}
   else if(d===1){kotak(x,y,w,20,'#a9adb8','#7c808c','#d0d3db');c.fillStyle='#ff9e3d';c.fillRect(x,y+12,w,4);if(hash(q.y)<.5){kotak(x+w-34,y-20,24,20,'#e8ebf0','#b9bdc6','#ffffff',6);bulat(x+w-22,y-10,6,'#9aa0ab')}}
   else if(d===2){c.fillStyle='#dfe4f7';c.beginPath();c.roundRect(x,y+2,w,16,8);c.fill();c.fillStyle='#fff';c.beginPath();const n=Math.max(3,w/26|0);for(let k=0;k<n;k++)c.arc(x+(k+.5)*w/n,y+4-(k%2)*4,w/n*.62,0,7);c.fill()}
   else if(d===3){c.fillStyle='#5d6178';c.beginPath();c.moveTo(x+6,y+20);c.lineTo(x,y+6);c.lineTo(x+10,y-2);c.lineTo(x+w-8,y-2);c.lineTo(x+w,y+8);c.lineTo(x+w-8,y+20);c.fill();c.fillStyle='#8a8fa8';c.fillRect(x+8,y-2,w-16,6);bulat(x+w*.3,y+10,4,'#45485a');bulat(x+w*.7,y+12,3,'#45485a')}
   else{kotak(x,y,w,18,'#c86ae6','#8a39b0','#f0b9ff');c.fillStyle='#ffffff99';c.fillRect(x+8,y+4,w*.3,3);c.fillStyle='#ff7ac6';c.fillRect(x,y+13,w,5)}
   if(q.vx){c.fillStyle='#ffffffcc';for(const[s,e]of[[x+6,-1],[x+w-6,1]]){c.beginPath();c.moveTo(s+e*6,y+9);c.lineTo(s-e*2,y+4);c.lineTo(s-e*2,y+14);c.fill()}}
   if(q.pegas!==undefined){const px=x+q.pegas,h=26-(q.per||0)*14;c.strokeStyle='#8f96a3';c.lineWidth=4;c.beginPath();for(let k=0;k<=6;k++)c.lineTo(px+(k%2?-9:9),y-k*h/6);c.stroke();kotak(px-14,y-h-6,28,6,'#d7262e','#8a1218','#ff5a5f',5)}
   c.globalAlpha=1};

  const musuhGbr=(e,x,y)=>{const f=e.vx<0?-1:1;c.save();c.translate(x,y);if(e.mati)c.rotate(T*10);c.scale(f,1);
   if(e.j==='lebah'){c.globalAlpha=.7;bulat(-4,-20+Math.sin(T*40)*3,12,'#e8f6ff');bulat(8,-18-Math.sin(T*40)*3,10,'#e8f6ff');c.globalAlpha=1;c.fillStyle='#ffc61a';c.beginPath();c.ellipse(0,0,26,19,0,0,7);c.fill();c.fillStyle='#1d2340';for(const s of[-10,2])c.fillRect(s,-18,7,36);c.beginPath();c.moveTo(-26,0);c.lineTo(-36,-3);c.lineTo(-26,5);c.fill();bulat(15,-4,5,'#fff');bulat(16,-4,2.6,'#1d2340')}
   else if(e.j==='burung'){bulat(0,0,22,'#3a7bd5');bulat(4,6,13,'#cfe6ff');c.fillStyle='#ff9f1c';c.beginPath();c.moveTo(18,-4);c.lineTo(32,1);c.lineTo(18,6);c.fill();bulat(10,-7,5,'#fff');bulat(11,-7,2.6,'#1d2340');c.fillStyle='#2a5aa8';c.beginPath();c.moveTo(-6,-2);c.lineTo(-30,-14-Math.sin(T*18)*14);c.lineTo(-14,8);c.fill()}
   else{c.fillStyle='#bff7c9';c.beginPath();c.ellipse(0,-10,17,17,0,Math.PI,0);c.fill();bulat(0,-12,7,'#5fcf6f');bulat(2,-14,2.5,'#1d2340');c.fillStyle='#b8c0d0';c.beginPath();c.ellipse(0,0,38,12,0,0,7);c.fill();c.fillStyle='#7f879a';c.fillRect(-38,0,76,4);for(let k=-2;k<=2;k++)bulat(k*14,2,3.5,Math.floor(T*6+k)%2?'#ffd23f':'#ff5a5f')}
   c.restore()};
  const meteorGbr=(e,x,y)=>{c.fillStyle='#ff8a2a66';c.beginPath();c.moveTo(x-16,y);c.lineTo(x,y+90);c.lineTo(x+16,y);c.fill();bulat(x,y,20,'#8b5a3c');bulat(x-5,y-4,6,'#6d4128');bulat(x+7,y+6,4,'#6d4128')};

  const BINTANG=Array.from({length:110},(_,i)=>[hash(i),hash(i+500),hash(i+900)]);
  const latar=m=>{const i=duniaDi(m),n=DUNIA[i+1],t=n?Math.min(1,Math.max(0,(m-(n.m-40))/40)):0,A=n?campur(DUNIA[i].a,n.a,t):DUNIA[i].a,B=n?campur(DUNIA[i].b,n.b,t):DUNIA[i].b;
   const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,A);g.addColorStop(1,B);c.fillStyle=g;c.fillRect(0,0,W,H);
   const bobot=k=>{const a=DUNIA[k].m,b=DUNIA[k+1]?.m??1e9;return Math.max(0,Math.min(1,k?(m-a+40)/40:1,(b-m)/40+ (k===i&&t>0?0:0)))};
   const ruang=Math.max(0,Math.min(1,(m-710)/40));
   if(ruang>0)for(const[a,b,s]of BINTANG){c.globalAlpha=ruang*(.4+.6*Math.abs(Math.sin(T*1.5+s*9)));c.fillStyle='#fff';const z=1+s*2.2;c.fillRect(a*W,((b*H+cam*.03*s)%H),z,z)}c.globalAlpha=1;
   const kota=bobot(1);if(kota>0){c.globalAlpha=kota;for(let k=0;k*70<W+70;k++){const h=110+hash(k+3)*230,x=k*70-10,y=H-h;c.fillStyle=k%2?'#a8566f':'#8f4a6a';c.fillRect(x,y,62,h);c.fillStyle='#ffd59c';for(let r=y+14;r<H-10;r+=26)for(let q=x+10;q<x+56;q+=18)if(hash(r*.7+q)<.55)c.fillRect(q,r,9,13)}c.globalAlpha=1}
   const sky=1-ruang;if(sky>0){const L=.3,o=cam*L,a0=Math.floor(o/280)-1;for(let k=a0;k*280-o<H+300;k++){const y=H-(k*280-o);awan(hash(k)*(W-140),y,.7+hash(k+7)*.7,(.55+bobot(2)*.4)*sky)}}
   if(bobot(2)>0){c.globalAlpha=bobot(2);c.fillStyle='#fff';c.beginPath();for(let x=-40;x<W+60;x+=70)c.arc(x,H+20+Math.sin(x)*14,60,0,7);c.fill();c.globalAlpha=1}
   if(ruang>0){c.globalAlpha=ruang*(1-bobot(4)*.6);const px=W*.8,py=H*.3;bulat(px,py,58,'#ff9a5a');c.fillStyle='#e0713a';c.fillRect(px-58,py-8,116,10);c.strokeStyle='#ffd59c';c.lineWidth=6;c.beginPath();c.ellipse(px,py,96,22,-.3,0,7);c.stroke();bulat(W*.16,H*.16,30,'#e9e6f5');bulat(W*.16-9,H*.16-6,6,'#c9c4dd');c.globalAlpha=1}
   if(bobot(4)>0){c.globalAlpha=bobot(4);const px=W*.24,py=H*.62;bulat(px,py,64,'#ffb3d9');c.save();c.beginPath();c.arc(px,py,64,0,7);c.clip();c.fillStyle='#ff5fa8';for(let k=-4;k<4;k++)c.fillRect(px-70,py+k*22+(T*10%22),140,9);c.restore();bulat(W*.8,H*.22,40,'#7ee0ff');c.globalAlpha=1}};

  const sekolah=()=>{const b=H+.6*cam-140+120*.6;if(b-260>H)return;const cx=W/2,w=Math.min(620,W*.9),x=cx-w/2;
   for(const tx of[x-30,x+w+30]){c.fillStyle='#7a4f2e';c.fillRect(tx-7,b-90,14,90);bulat(tx,b-110,44,'#3f8f3a');bulat(tx-22,b-90,30,'#4fa847');bulat(tx+22,b-96,28,'#4fa847')}
   kotak(x,b-160,w,160,'#f6edd8','#d8c9a8','#fff',26);
   c.fillStyle='#c8432f';c.beginPath();c.moveTo(x-20,b-160);c.lineTo(x+30,b-215);c.lineTo(x+w+26,b-215);c.lineTo(x+w+46,b-160);c.fill();c.fillStyle='#a3321f';c.fillRect(x-20,b-166,w+66,8);
   for(let k=0;k<6;k++){const wx=x+24+k*(w-48)/6;if(k===3)continue;c.fillStyle='#7fb6d8';c.fillRect(wx,b-120,(w-48)/6-22,50);c.fillStyle='#fff';c.fillRect(wx+((w-48)/6-22)/2-2,b-120,4,50)}
   c.fillStyle='#6b3f2a';c.fillRect(cx-26+(w-48)/12,b-80,48,80);
   c.fillStyle='#2f7a45';c.fillRect(cx-70,b-208,140,30);c.fillStyle='#fff';c.font='400 20px "Lilita One",Nunito,sans-serif';c.textAlign='center';c.fillText('SEKOLAH',cx,b-186);
   const fx=x+w*.12;c.fillStyle='#c9cdd6';c.fillRect(fx-3,b-300,6,300);for(let k=0;k<12;k++){const a=Math.sin(T*4+k*.6)*5;c.fillStyle='#e02a2a';c.fillRect(fx+3+k*6,b-298+a,6.5,20);c.fillStyle='#fff';c.fillRect(fx+3+k*6,b-278+a,6.5,20)}};

  const gambar=()=>{const m=Math.max(0,cam/10+H*.42/10);latar(m);sekolah();
   const X=x=>x+OX,Y=y=>H-(y-cam);
   if(OX>0){c.fillStyle='#1d234018';c.fillRect(0,0,OX-4,H);c.fillRect(W-OX+4,0,OX,H)}
   for(const q of plat){if(fase==='menu'&&q.j!=='tanah')continue;if(q.j==='tanah'){const y=Y(0);c.fillStyle='#7cbf3c';c.fillRect(0,y,W,16);c.fillStyle='#a8603f';c.fillRect(0,y+16,W,H);c.fillStyle='#ffffff88';c.fillRect(0,y+34,W,4);continue}datar(q,X(q.x),Y(q.y))}
   if(fase==='menu')return;
   for(const it of item)ikon(it,X(it.x),Y(it.y));
   for(const e of musuh)musuhGbr(e,X(e.x),Y(e.y));
   for(const e of meteor)if(e.y===null){if(Math.floor(T*8)%2){c.fillStyle='#ff3b3b';c.beginPath();c.moveTo(X(e.x),70);c.lineTo(X(e.x)+18,102);c.lineTo(X(e.x)-18,102);c.fill();c.fillStyle='#fff';c.fillRect(X(e.x)-2,78,4,13);c.fillRect(X(e.x)-2,94,4,4)}}else meteorGbr(e,X(e.x),Y(e.y));
   if(fase==='menu')return;
   const ikut=jejak[0];if(ikut&&fase==='main')tokoh(1-aktif,X(ikut.x)-24,Y(ikut.y),{s:.78,u:ikut.vy>150?1:-1,a:Math.sin(T*6)*.2});
   const x=X(p.x),y=Y(p.y);
   if(p.roket>0){c.fillStyle='#9aa3b5';c.fillRect(x-30,y-80,14,40);c.fillRect(x+16,y-80,14,40);for(const s of[-23,23]){c.fillStyle='#ff8a2a';c.beginPath();c.moveTo(s+x-7,y-40);c.lineTo(s+x,y-40+26+Math.random()*16);c.lineTo(s+x+7,y-40);c.fill()}}
   if(p.balon>0){balon(x-20,y-150,'#d7262e');balon(x+4,y-162,'#ffd23f');balon(x+24,y-146,'#2f86d0')}
   if(p.layang>0){c.strokeStyle='#1d2340';c.lineWidth=3;c.beginPath();c.moveTo(x+18,y-60);c.lineTo(x+18,y-136);c.stroke();for(let k=0;k<6;k++){c.fillStyle=k%2?'#2a2830':'#ff7ab0';c.beginPath();c.moveTo(x+18,y-176);c.arc(x+18,y-136,54,Math.PI+k*Math.PI/6,Math.PI+(k+1)*Math.PI/6);c.fill()}}
   if(p.super>0){c.fillStyle='#ffffff99';for(let k=0;k<5;k++)c.fillRect(x-28+k*14,y+6+((T*600+k*37)%60),4,26)}
   if(p.kebal>0&&Math.floor(T*14)%2)c.globalAlpha=.4;
   tokoh(aktif,x,y,{u:p.roket||p.balon||p.layang?1:p.vy>150?1:-1,a:p.vy>0?.15:-.1,sq:p.sq,rot:fase==='tamat'?p.rot:p.vx/2600,kepala:p.vx/4000});c.globalAlpha=1;
   if(p.tameng>0){c.strokeStyle='#29b6f6';c.lineWidth=4;c.fillStyle='#29b6f622';c.beginPath();c.arc(x,y-50,62,0,7);c.fill();c.stroke()}
   if(p.magnet>0){c.strokeStyle='#ffd23f88';c.lineWidth=3;c.setLineDash([8,10]);c.lineDashOffset=T*40;c.beginPath();c.arc(x,y-48,74,0,7);c.stroke();c.setLineDash([])}
   for(const s of serpih){c.fillStyle=s.w;c.globalAlpha=Math.min(1,s.t*3);c.fillRect(X(s.x)-s.r/2,Y(s.y)-s.r/2,s.r,s.r)}c.globalAlpha=1;
   const t=teks[teks.length-1];if(t){c.textAlign='center';c.lineJoin='round';c.font=`400 ${t.kecil?28:36}px "Lilita One",Nunito,sans-serif`;const yy=165-(1.7-t.t)*14,s=t.s.length>26&&W<500?t.s.slice(0,24)+'…':t.s;c.globalAlpha=Math.min(1,t.t*3);c.strokeStyle='#1d2340';c.lineWidth=8;c.strokeText(s,W/2,yy);c.fillStyle='#fff';c.fillText(s,W/2,yy);c.globalAlpha=1}};

  let dulu=0;const putar=n=>{const dt=Math.min(.034,(n-dulu)/1000||0);dulu=n;if(fase!=='jeda'){langkah(dt/2);langkah(dt/2)}gambar();raf=requestAnimationFrame(putar)};

  const arah = e => (e.clientX < innerWidth / 2 ? -1 : 1)
  const segar = () => { sentuh = 0; for (const v of jari.values()) sentuh = v }
  const turun = e => { e.preventDefault(); jari.set(e.pointerId, arah(e)); segar() }
  const geser = e => { if (jari.has(e.pointerId)) { jari.set(e.pointerId, arah(e)); segar() } }
  const angkat = e => { jari.delete(e.pointerId); segar() }
  cv.addEventListener('pointerdown', turun)
  cv.addEventListener('pointermove', geser)
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) cv.addEventListener(n, angkat)
  addEventListener('resize', ukur)
  baru()
  raf = requestAnimationFrame(putar)

  return {
    mulai() { clearTimeout(jam); baru(); fase = 'main'; p.vy = LOMPAT; hudLama = ''; hud(); nada(440, .15, 'triangle', .08, 880) },
    menu() { clearTimeout(jam); baru(); fase = 'menu' },
    jeda() { if (fase === 'main') fase = 'jeda' },
    lanjut() { if (fase === 'jeda') fase = 'main' },
    statistik: () => ({ stat: { ...stat }, selesai: [...selesai] }),
    aturBunyi(v) { bunyi = v },
    arahkan(sisi, v) { kunci[sisi] = v ? 1 : 0 },
    lepasSemua() { kunci.l = kunci.r = 0; jari.clear(); sentuh = 0 },
    kuasa, tukar,
    hancurkan() {
      cancelAnimationFrame(raf); clearTimeout(jam); removeEventListener('resize', ukur)
      cv.removeEventListener('pointerdown', turun); cv.removeEventListener('pointermove', geser)
      for (const n of ['pointerup', 'pointercancel', 'pointerleave']) cv.removeEventListener(n, angkat)
      ac?.close()
    },
  }
}
