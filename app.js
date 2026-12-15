let points = Number(localStorage.getItem('ps_points')||0);
let hashes = JSON.parse(localStorage.getItem('ps_hashes')||'[]');
let missions = JSON.parse(localStorage.getItem('ps_missions')||'[]');

const pages = {
  welcome: 'pages/welcome.html',
  missions: 'pages/missions.html',
  music: 'pages/music.html',
  profile: 'pages/profile.html',
  rewards: 'pages/rewards.html'
};

async function go(page){
  const res = await fetch(pages[page]);
  document.getElementById('page-container').innerHTML = await res.text();
  document.getElementById('totalPoints').innerText = points;
  if(page==='missions') renderMissions();
  if(page==='profile') renderProfile();
}

function save(){ localStorage.setItem('ps_points', points); localStorage.setItem('ps_hashes', JSON.stringify(hashes)); localStorage.setItem('ps_missions', JSON.stringify(missions)); }

// YT Screenshot System - Hash Check
async function checkScreenshot(input){
  const file = input.files[0]; if(!file) return;
  const img = new Image();
  img.src = URL.createObjectURL(file);
  img.onload = async ()=>{
    const canvas = document.createElement('canvas');
    canvas.width=64; canvas.height=64;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img,0,0,64,64);
    const data = ctx.getImageData(0,0,64,64).data;
    let hash = '';
    for(let i=0;i<data.length;i+=16){ hash += Math.floor(data[i]/32); }
    const statusEl = document.getElementById('ssStatus');

    // 1. Exact Same / Copied
    if(hashes.includes(hash)){
      statusEl.innerHTML = `❌ <b>Same Screenshot Detected.</b> Ye screenshot pehle upload ho chuka hai. 0 Points.`;
      return;
    }
    // 2. New Screenshot = Reward
    hashes.push(hash);
    points += 10;
    save();
    document.getElementById('totalPoints').innerText = points;
    statusEl.innerHTML = `✅ <b>New Screenshot Verified!</b> +10 Points added. Total: ${points} Points. Keep Streaming!`;
  }
}

function addMission(){
  const title = document.getElementById('mTitle').value;
  const link = document.getElementById('mLink').value;
  const type = document.getElementById('mType').value;
  if(!title || !link) return alert('Please add Title + YouTube Link');
  missions.unshift({title, link, type, date: new Date().toLocaleDateString()});
  save(); renderMissions();
  document.getElementById('mTitle').value=''; document.getElementById('mLink').value='';
}

function renderMissions(){
  const box = document.getElementById('missionList');
  if(!box) return;
  if(missions.length===0) box.innerHTML = `<p style="color:#888">No missions yet. Tap + to add BTS MV / Video mission.</p>`;
  else box.innerHTML = missions.map(m=>`
    <div class="card mission-row">
      <img src="https://i.ytimg.com/vi/${getYTId(m.link)}/hqdefault.jpg" onerror="this.src='https://via.placeholder.com/72x72/7C3AED/fff?text=BTS'">
      <div style="flex:1"><b>${m.title}</b><br><span class="badge">${m.type}</span> <small>${m.date}</small><br><a href="${m.link}" target="_blank" style="color:#7C3AED;font-weight:700">Watch on YouTube ↗</a></div>
      <button class="btn-ghost" onclick="document.getElementById('ssInput').click()">Upload SS</button>
    </div>`).join('');
}
function getYTId(url){ const m=url.match(/(?:v=|youtu\.be\/|shorts\/)([a-zA-Z0-9_-]{11})/); return m?m[1]:'eKFTSSKCzWA'; }
function renderProfile(){ const el=document.getElementById('profilePoints'); if(el) el.innerText=points; }
go('welcome');
