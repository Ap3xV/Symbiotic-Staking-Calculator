const $ = (s) => document.querySelector(s);
const fmt = (x, digits=6) => Number(x).toFixed(digits).replace(/\.0+$/,'');
function compoundAmount(P, r, n, t){ return P * Math.pow(1 + r/n, n*t); }
function simpleAmount(P, r, t){ return P * (1 + r*t); }
function durationToYears(value, unit){
  if (unit==='days') return value/365;
  if (unit==='months') return value/12;
  return value;
}

// Elements
const amount=$('#amount'), amountRange=$('#amountRange'),
      duration=$('#duration'), durationUnit=$('#durationUnit'),
      apy=$('#apy'), apyRange=$('#apyRange'), compFreq=$('#compFreq'),
      compoundToggle=$('#compoundToggle'), validation=$('#validation'),
      totalRewards=$('#totalRewards'), finalBalance=$('#finalBalance'),
      percentGain=$('#percentGain'), showApy=$('#showApy'),
      breakdownList=$('#breakdownList'), resetBtn=$('#resetBtn'),
      downloadSummary=$('#downloadSummary'), helpBtn=$('#helpBtn'),
      helpModal=$('#helpModal'), helpClose=$('#helpClose'),
      showChart=$('#showChart'), chartWrap=$('#chartWrap'),
      growthChartCanvas=$('#growthChart');
let chart=null;

// Sync sliders
function bindRangeText(r,t){r.addEventListener('input',()=>{t.value=r.value;compute();});t.addEventListener('input',()=>{r.value=t.value;compute();});}
bindRangeText(amountRange,amount);bindRangeText(apyRange,apy);

// Validate
function validate(){
  validation.textContent='';
  if(amount.value<=0){validation.textContent='Enter positive amount';return false;}
  if(apy.value<0||apy.value>1000){validation.textContent='APY 0–1000%';return false;}
  if(duration.value<=0){validation.textContent='Enter valid duration';return false;}
  return true;
}

// Compute
function compute(){
  if(!validate()){totalRewards.textContent=finalBalance.textContent=percentGain.textContent=showApy.textContent='—';breakdownList.innerHTML='';if(chart)chart.destroy();chartWrap.style.display='none';return;}
  const P=+amount.value, r=+apy.value/100, years=durationToYears(+duration.value,durationUnit.value), n=+compFreq.value, isComp=compoundToggle.checked;
  showApy.textContent=apy.value+' %';
  const A=isComp?compoundAmount(P,r,n,years):simpleAmount(P,r,years);
  const rewards=A-P, pct=(rewards/P)*100, cur=$('#currency').value;
  totalRewards.textContent=`${fmt(rewards)} ${cur}`;
  finalBalance.textContent=`${fmt(A)} ${cur}`;
  percentGain.textContent=`${fmt(pct,2)} %`;

  breakdownList.innerHTML='';
  const pts=Math.min(60,Math.ceil(n*years));
  const labels=[],data=[];
  for(let i=0;i<=pts;i++){
    const t=(i/pts)*years,amt=isComp?compoundAmount(P,r,n,t):simpleAmount(P,r,t);
    labels.push((t*12).toFixed(1)+' mo');data.push(+amt.toFixed(6));
    const div=document.createElement('div');div.className='breakdown-item';div.innerHTML=`<div>${labels[i]}</div><div>${fmt(amt)} ${cur}</div>`;breakdownList.appendChild(div);
  }
  if(showChart.checked){chartWrap.style.display='';if(chart)chart.destroy();chart=new Chart(growthChartCanvas,{type:'line',data:{labels,datasets:[{data,fill:true,tension:.25,pointRadius:0}]},options:{plugins:{legend:{display:false}}}});}else{if(chart)chart.destroy();chartWrap.style.display='none';}
}

// Download summary
function downloadSummaryFn(){
  if(!validate())return;
  const cur=$('#currency').value;
  const txt=`Symbiotic Staking Summary\n\nPrincipal: ${amount.value} ${cur}\nAPY: ${apy.value}%\nDuration: ${duration.value} ${durationUnit.value}\nCompounding: ${compoundToggle.checked}\n\nFinal Balance: ${finalBalance.textContent}\nRewards: ${totalRewards.textContent}\nGain: ${percentGain.textContent}`;
  const blob=new Blob([txt],{type:'text/plain'}),url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='staking_summary.txt';a.click();URL.revokeObjectURL(url);
}

// Reset
function resetAll(){amount.value=1;amountRange.value=1;duration.value=30;durationUnit.value='days';apy.value=12;apyRange.value=12;compFreq.value=12;compoundToggle.checked=true;showChart.checked=true;$('#currency').selectedIndex=0;compute();}

// Events
[amount,duration,durationUnit,apy,compFreq,compoundToggle,$('#currency'),showChart].forEach(el=>{el.addEventListener('input',compute);});
resetBtn.addEventListener('click',resetAll);
downloadSummary.addEventListener('click',downloadSummaryFn);
helpBtn.addEventListener('click',()=>helpModal.setAttribute('aria-hidden','false'));
helpClose.addEventListener('click',()=>helpModal.setAttribute('aria-hidden','true'));
helpModal.addEventListener('click',e=>{if(e.target===helpModal)helpModal.setAttribute('aria-hidden','true');});

// Init
resetAll();
