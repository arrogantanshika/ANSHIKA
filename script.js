script.js
const state = { profile:{}, sessions:[] };

function show(view){
  document.querySelectorAll('section').forEach(s=>s.classList.add('hidden'));
  document.getElementById(view).classList.remove('hidden');
}
document.querySelectorAll('.nav-btn').forEach(btn=>{
  btn.addEventListener('click',()=>show(btn.dataset.view));
});

document.getElementById('saveProfile').addEventListener('click',()=>{
  state.profile.name=document.getElementById('name').value;
  state.profile.grade=document.getElementById('grade').value;
  state.profile.daysToExam=document.getElementById('daysToExam').value;
  show('dashboard'); refresh();
});

document.getElementById('addSession').addEventListener('click',()=>{
  const subject=document.getElementById('subject').value;
  const minutes=+document.getElementById('minutesInput').value;
  const stress=+document.getElementById('stressInput').value;
  const points=Math.floor(minutes/10);
  const date=new Date().toISOString().slice(0,10);
  state.sessions.push({subject,minutes,stress,points,date});
  document.getElementById('lastAdded').textContent=`Added ${minutes} min in ${subject}, stress ${stress}, +${points} points.`;
  updatePraise(points); refresh();
  show('dashboard');
});

function refresh(){
  const totalMinutes=state.sessions.reduce((s,x)=>s+x.minutes,0);
  const totalPoints=state.sessions.reduce((s,x)=>s+x.points,0);
  document.getElementById('minutes').textContent=totalMinutes;
  document.getElementById('points').textContent=totalPoints;
  document.getElementById('countdown').textContent=state.profile.daysToExam||'—';
  document.getElementById('streak').textContent=calcStreak();
  updateCharts();
}

function calcStreak(){
  const dates=[...new Set(state.sessions.map(s=>s.date))].sort();
  let streak=dates.length?1:0;
  for(let i=dates.length-1;i>0;i--){
    const d1=new Date(dates[i]), d0=new Date(dates[i-1]);
    if((d1-d0)/(1000*60*60*24)===1){ streak++; } else break;
  }
  return streak;
}

function updatePraise(points){
  const msgs=[
    "Amazing work — keep it up!",
    "Consistency is your superpower!",
    "Progress over perfection!",
    "Your future self is proud!"
  ];
  const facts=[
    "Short breaks improve memory.",
    "Active recall beats rereading.",
    "Sleep boosts exam performance."
  ];
  const msg=Math.random()<0.5?msgs[Math.floor(Math.random()*msgs.length)]
    :`+${points} points! ${facts[Math.floor(Math.random()*facts.length)]}`;
  document.getElementById('praise').textContent=msg;
}

// Charts
let lineChart,pieChart,stressChart;
function updateCharts(){
  const byDate={}, bySubject={}, stressByDate={};
  state.sessions.forEach(s=>{
    byDate[s.date]=(byDate[s.date]||0)+s.points;
    bySubject[s.subject]=(bySubject[s.subject]||0)+s.minutes;
    stressByDate[s.date]=(stressByDate[s.date]||[]); stressByDate[s.date].push(s.stress);
  });

  const lineLabels=Object.keys(byDate).sort();
  const lineData=lineLabels.map(d=>byDate[d]);
  if(lineChart) lineChart.destroy();
  lineChart=new Chart(document.getElementById('lineChart'),{
    type:'line',
    data:{labels:lineLabels,datasets:[{label:'Points/day',data:lineData,borderColor:'#6C7BFF',backgroundColor:'rgba(108,123,255,0.2)'}]}
  });

  const subjects=Object.keys(bySubject);
  const subjectData=subjects.map(k=>bySubject[k]);
  if(pieChart) pieChart.destroy();
  pieChart=new Chart(document.getElementById('pieChart'),{
    type:'pie',
    data:{labels:subjects,datasets:[{data:subjectData,backgroundColor:['#6C7BFF','#FF8A8A','#7BD389','#C9D6FF','#FFD66B']}]}
  });

  const stressLabels=Object.keys(stressByDate).sort();
  const stressData=stressLabels.map(d=>{
    const arr=stressByDate[d]; return Math.round(arr.reduce((a,b)=>a+b,0)/arr.length);
  });
  if(stressChart) stressChart.destroy();
  stressChart=new Chart(document.getElementById('stressChart'),{
    type:'bar',
    data:{labels:stressLabels,datasets:[{label:'Avg stress',data:stressData,backgroundColor:'#FF8A8A'}]},
    options:{scales:{y:{min:0,max:5}}}
  });
}

