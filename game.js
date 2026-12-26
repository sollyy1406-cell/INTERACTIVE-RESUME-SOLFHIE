const canvas=document.getElementById('game'),ctx=canvas.getContext('2d'),W=1000,H=570;
const $=id=>document.getElementById(id);
const COLS=9,ROWS=5,CELL_W=94,CELL_H=82,GRID_X=70,GRID_Y=105;
let state='start',sun=150,wave=0,selected='sunflower',plants=[],zombies=[],suns=[],projectiles=[],last=0,spawnTimer=0,remaining=0,completed=new Set(),messageTimer=0;
const costs={sunflower:50,shooter:100,blocker:75};
const resume=[
{title:'SOLFHIE MAE L. CARAMBIAS',tag:'01 / INTRODUCTION',html:`<p><strong>Computer Engineering Student</strong></p><p>Phone: 09262177263</p><p>Email: carambiassolfhiemae@gmail.com</p><p>Address: 704M Fountain Breeze, San Isidro, Parañaque City</p>`},
{title:'PROFILE',tag:'02 / ABOUT ME',html:`<p>I am a Bachelor of Science in Computer Engineering student at the Polytechnic University of the Philippines – Parañaque Campus (PUPPQ). I enjoy exploring how computer systems, programming, and everyday technology work, and I love taking on new challenges through hands-on academic projects. As a student, I am hardworking, curious, and always excited to learn new skills and collaborate with others.</p>`},
{title:'EDUCATION',tag:'03 / LEARNING JOURNEY',html:`<p><strong>KiongKog Elementary School</strong><br>Libona, Bukidnon · 2012–2016</p><p><strong>Gonzalo Gatchalian Elementary School</strong><br>Las Piñas City · 2016–2018</p><p><strong>Las Piñas National High School Gatchalian Annex</strong><br>Las Piñas City · 2018–2022</p><p><strong>Holy Rosary Academy of Las Piñas City</strong><br>Las Piñas City · 2022–2024</p><p><strong>Polytechnic University of the Philippines</strong><br>Parañaque City · 2024–Current</p>`},
{title:'SKILLS',tag:'04 / MY TOOLKIT',html:`<ul><li>Basic Programming</li><li>Data and Encoding Management</li><li>Teamwork and Collaboration</li><li>Positive and Strong Listener</li><li>Communication Skills</li></ul>`},
{title:'EXPERIENCE',tag:'05 / WORK IMMERSION',html:`<p><strong>Work Immersion Student (Library Assistant)</strong></p><p>Assisted in library management by encoding digital records (including book inventories) and managing daily circulation desk tasks like sorting books and assisting visitors. This experience improved my digital literacy, organization, and customer service skills.</p>`},
{title:'ACADEMIC PROJECTS',tag:'06 / PROJECTS',html:`<ul><li>The Blind's Eye: Sonar-Based Distance Measurement for Collision Prevention</li><li>Project Arduino Tutorial</li></ul>`},
{title:'SEMINAR / TRAINING / WORKSHOP ATTENDED',tag:'07 / CONTINUOUS LEARNING',html:`<ul><li>Urban Gardening and Hydroponics Training - City's Program Food Always In The Home (F.A.I.T.H.)</li><li>RA 11313 Bawal Bastos Law Safe Space Act Training for Prevention and Response to Sexual Harassment During the Conduct of Job Fair</li><li>CWTS Community Project Colors of Pride Seminars</li></ul>`}
];
const laneY=r=>GRID_Y+r*CELL_H+CELL_H/2;
function reset(){sun=150;wave=0;selected='sunflower';plants=[];zombies=[];suns=[];projectiles=[];completed.clear();$('sunCount').textContent=sun;$('wave').textContent='1 / 7';$('sunCount').textContent=sun;updateCards()}
function updateCards(){document.querySelectorAll('.seed').forEach(b=>b.classList.toggle('selected',b.dataset.plant===selected))}
function drawBackground(){
 const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#ffd7e8');g.addColorStop(1,'#f7a9cd');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 // clouds, hills, garden fence
 for(let i=0;i<5;i++){let x=70+i*220;ctx.fillStyle='#fff0f6';ctx.beginPath();ctx.arc(x,65,22,0,7);ctx.arc(x+25,57,27,0,7);ctx.arc(x+52,67,19,0,7);ctx.fill()}
 ctx.fillStyle='#df91b6';ctx.beginPath();ctx.moveTo(0,400);ctx.quadraticCurveTo(230,330,470,400);ctx.quadraticCurveTo(730,335,1000,400);ctx.lineTo(1000,570);ctx.lineTo(0,570);ctx.fill();
 // grid lawn
 for(let r=0;r<ROWS;r++)for(let col=0;col<COLS;col++){let x=GRID_X+col*CELL_W,y=GRID_Y+r*CELL_H;ctx.fillStyle=(r+col)%2?'#b9dc91':'#c8e6a0';ctx.fillRect(x,y,CELL_W-2,CELL_H-2);ctx.strokeStyle='#f7f1d7';ctx.lineWidth=2;ctx.strokeRect(x,y,CELL_W-2,CELL_H-2)}
 // fence and flower beds
 ctx.fillStyle='#a86b8a';ctx.fillRect(0,GRID_Y-12,1000,8);for(let x=20;x<990;x+=42){ctx.fillStyle='#f7c0d8';ctx.fillRect(x,GRID_Y-31,7,19)}
 ctx.fillStyle='#e7a0bf';ctx.fillRect(0,GRID_Y+ROWS*CELL_H,1000,70);
}
function drawPlant(p){let x=GRID_X+p.col*CELL_W+CELL_W/2,y=laneY(p.row);
 if(p.type==='sunflower'){ctx.fillStyle='#7eb85f';ctx.fillRect(x-4,y+5,8,30);for(let i=0;i<10;i++){let a=i*Math.PI/5;ctx.fillStyle='#ffca52';ctx.beginPath();ctx.ellipse(x+Math.cos(a)*18,y-6+Math.sin(a)*18,8,12,a,0,7);ctx.fill()}ctx.fillStyle='#81512f';ctx.beginPath();ctx.arc(x,y-6,13,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x-5,y-8,3,0,7);ctx.arc(x+5,y-8,3,0,7);ctx.fill();ctx.fillStyle='#543';ctx.fillRect(x-4,y-1,8,2)}
 if(p.type==='shooter'){ctx.fillStyle='#4d9b62';ctx.fillRect(x-5,y+4,10,34);ctx.fillStyle='#64b66e';ctx.beginPath();ctx.arc(x-3,y-7,20,0,7);ctx.fill();ctx.fillStyle='#3e8958';ctx.beginPath();ctx.ellipse(x+13,y-8,16,10,0,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x-9,y-12,4,0,7);ctx.fill();ctx.fillStyle='#263';ctx.beginPath();ctx.arc(x-8,y-12,2,0,7);ctx.fill()}
 if(p.type==='blocker'){ctx.fillStyle='#75a94f';ctx.beginPath();ctx.ellipse(x,y,24,28,0,0,7);ctx.fill();ctx.strokeStyle='#4f8b48';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,y-24);ctx.lineTo(x,y+25);ctx.moveTo(x-15,y);ctx.lineTo(x+15,y);ctx.stroke();ctx.fillStyle='#fff';ctx.fillRect(x-9,y-7,5,5);ctx.fillRect(x+5,y-7,5,5)}
}
function drawZombie(z){let x=z.x,y=laneY(z.row);ctx.save();ctx.translate(x,y);
 // playful cartoon zombie, no gore
 ctx.fillStyle='#6f9567';ctx.beginPath();ctx.arc(0,-15,19,0,7);ctx.fill();ctx.fillStyle='#8ebd7c';ctx.fillRect(-15,-4,30,28);ctx.fillStyle='#b56b9b';ctx.fillRect(-13,18,10,17);ctx.fillRect(4,18,10,17);ctx.fillStyle='#fff';ctx.fillRect(-9,-20,6,7);ctx.fillRect(5,-20,6,7);ctx.fillStyle='#344';ctx.fillRect(-7,-18,3,4);ctx.fillRect(7,-18,3,4);ctx.strokeStyle='#486b4b';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-6,-5);ctx.lineTo(7,-5);ctx.stroke();ctx.fillStyle='#627d61';ctx.fillRect(-23,0,9,20);ctx.fillRect(14,0,9,20);ctx.restore()}
function drawSun(s){ctx.fillStyle='#ffe36c';ctx.shadowColor='#ffce3d';ctx.shadowBlur=15;ctx.beginPath();ctx.arc(s.x,s.y,15,0,7);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#fff7bb';ctx.beginPath();ctx.arc(s.x-4,s.y-4,5,0,7);ctx.fill()}
function draw(){ctx.clearRect(0,0,W,H);drawBackground();plants.forEach(drawPlant);zombies.forEach(drawZombie);suns.forEach(drawSun);projectiles.forEach(b=>{ctx.fillStyle='#9ad86c';ctx.beginPath();ctx.arc(b.x,b.y,7,0,7);ctx.fill();ctx.strokeStyle='#4b9b53';ctx.stroke()});
 // fire girl mascot badge at upper left
 ctx.font='24px sans-serif';ctx.fillText('🔥',18,75);
}
function showToast(t){$('toast').textContent=t;messageTimer=2.2}
function placePlant(x,y){if(state!=='playing')return;let col=Math.floor((x-GRID_X)/CELL_W),row=Math.floor((y-GRID_Y)/CELL_H);if(col<0||col>=COLS||row<0||row>=ROWS)return;if(plants.some(p=>p.col===col&&p.row===row)){showToast('That garden tile is already occupied.');return}let cost=costs[selected];if(sun<cost){showToast('Not enough sunshine yet!');return}sun-=cost;plants.push({col,row,type:selected,hp:selected==='blocker'?320:100,cool:0,produce:5});$('sunCount').textContent=sun}
function pointer(e){let rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)*W/rect.width,y=(e.clientY-rect.top)*H/rect.height;let s=suns.findIndex(a=>Math.hypot(a.x-x,a.y-y)<24);if(s>=0){sun+=25;suns.splice(s,1);$('sunCount').textContent=sun;return}placePlant(x,y)}
canvas.addEventListener('pointerdown',pointer);
function spawnZombie(){let row=Math.floor(Math.random()*ROWS);zombies.push({x:1005,row,hp:wave===0?110:110+wave*12,speed:18+wave*1.5,attack:0})}
function nextWave(){wave++;if(wave>resume.length){state='end';$('end').classList.remove('hidden');return}remaining=2+wave;spawnTimer=1.3;$('wave').textContent=Math.min(wave+1,7)+' / 7';$('resumeTag').textContent=resume[wave-1].tag;$('resumeTitle').textContent=resume[wave-1].title;$('resumeBody').innerHTML=resume[wave-1].html;$('resumeModal').classList.remove('hidden');state='paused'}
function beginWave(){ $('resumeModal').classList.add('hidden');if(wave>=resume.length){state='end';$('end').classList.remove('hidden');return}state='playing';showToast('Wave '+(wave+1)+'! Protect your garden!')}
function update(dt){if(state!=='playing')return;if(messageTimer>0){messageTimer-=dt;if(messageTimer<=0)$('toast').textContent='Tap a seed card, then choose a garden tile.'}
 spawnTimer-=dt;if(remaining>0&&spawnTimer<=0){spawnZombie();remaining--;spawnTimer=Math.max(1.2,4-wave*.35)}
 plants.forEach(p=>{p.cool-=dt;if(p.type==='sunflower'&&p.cool<=0){suns.push({x:GRID_X+p.col*CELL_W+47,y:GRID_Y+p.row*CELL_H+15,life:9,drift:0});p.cool=7.5}if(p.type==='shooter'&&p.cool<=0&&zombies.some(z=>z.row===p.row&&z.x>GRID_X+p.col*CELL_W)){projectiles.push({x:GRID_X+p.col*CELL_W+70,y:laneY(p.row),row:p.row,v:260,damage:35});p.cool=1.2}});
 zombies.forEach(z=>{let blocker=plants.find(p=>p.row===z.row&&p.type==='blocker'&&Math.abs((GRID_X+p.col*CELL_W+47)-z.x)<34);if(blocker){blocker.hp-=dt*38;z.x-=0}else{let target=plants.filter(p=>p.row===z.row&&Math.abs((GRID_X+p.col*CELL_W+47)-z.x)<25).sort((a,b)=>a.col-b.col)[0];if(target&&target.type!=='blocker'){target.hp-=dt*24}else z.x-=z.speed*dt}});
 projectiles.forEach(b=>{b.x+=b.v*dt;let z=zombies.find(z=>z.row===b.row&&Math.abs(z.x-b.x)<18);if(z){z.hp-=b.damage;b.dead=true}});
 projectiles=projectiles.filter(b=>!b.dead&&b.x<1020);zombies=zombies.filter(z=>z.hp>0&&z.x>-20);plants=plants.filter(p=>p.hp>0);
 suns.forEach(s=>{s.life-=dt;s.drift+=dt;s.y+=Math.sin(s.drift*2)*.08});suns=suns.filter(s=>s.life>0);
 $('sunCount').textContent=sun;
 if(zombies.some(z=>z.x<25)){state='gameover';showToast('A zombie reached the garden! Refresh or press Play Again.');$('end').classList.remove('hidden');$('end').querySelector('h1').innerHTML='TRY<br><em>AGAIN!</em>';$('end').querySelector('p').textContent='The garden needs more defenders. Try a new strategy!';$('again').textContent='RESTART ↻'}
 if(remaining===0&&zombies.length===0){nextWave()}
}
function loop(t){let dt=Math.min((t-last)/1000||0,.04);last=t;update(dt);draw();requestAnimationFrame(loop)}
document.querySelectorAll('.seed').forEach(b=>b.onclick=()=>{selected=b.dataset.plant;updateCards();showToast('Selected '+b.querySelector('b').textContent+'. Tap an empty tile.')});
$('startBtn').onclick=()=>{$('start').classList.add('hidden');state='playing';wave=0;remaining=2;spawnTimer=2;showToast('Plant Sunflowers to collect more sunshine!')};
$('resumeNext').onclick=beginWave;
$('again').onclick=()=>{$('end').classList.add('hidden');$('end').querySelector('h1').innerHTML='GARDEN<br><em>HERO!</em>';$('end').querySelector('p').textContent='You protected the garden and unlocked the full resume. Great work!';$('again').textContent='PLAY AGAIN ↻';reset();state='start';$('start').classList.remove('hidden')};
reset();requestAnimationFrame(loop);
