'use strict';
const examples=[
 ['743','Wolf','A wolf rests among foliage, partially obscured by shadows.'],
 ['044','Miss Piggy','Miss Piggy dressed in futuristic outfit resembling Leeloo from The Fifth Element.'],
 ['075','Green hair','A digital anime portrait of tatsumaki with green curly hair and green eyes wearing a jacket, featuring intricate details and atmospheric lighting …'],
 ['197','Blue sneaker','Side-view blue-ice sneaker inspired by Spiderman created by Weta FX.'],
 ['090','Polar bear','A white polar bear cub wearing sunglasses sits in a meadow with flowers.'],
 ['185','Purple dress','A lady in a purple dress sitting in a tree - concept art.']
];
const methods=[['baseline','Baseline'],['ours','T♭ · Ours'],['dg','DG'],['fresca','FreSca'],['sag','SAG'],['prompt','Prompt engineering'],['pag','PAG'],['seg','SEG'],['tpg','TPG'],['ssg','SSG'],['fdg','FDG'],['higs','HiGS']];
const $=s=>document.querySelector(s);
const gallery=$('#results-grid');
for(let row=0;row<2;row++){
 const group=document.createElement('div');group.className='result-row';
 const panel=document.createElement('div');panel.className='result-expansion';panel.id=`comparison-row-${row}`;panel.hidden=true;
 examples.slice(row*3,row*3+3).forEach(([id,title,prompt])=>{
  const card=document.createElement('div');card.className='result-card';
  card.innerHTML=`<h4>${title}</h4><p class="result-prompt">“${prompt}”</p><div class="comparison" style="--split:50%"><img src="assets/qual-${id}-baseline.jpg" alt="${title}: baseline" draggable="false"><div class="comparison-after"><img src="assets/qual-${id}-ours.jpg" alt="${title}: Token Flattening" draggable="false"></div><span class="image-label left">Baseline</span><span class="image-label right">T♭ · Ours</span><div class="split-line"></div></div><input class="card-slider" type="range" min="0" max="100" value="50" aria-label="Compare baseline and Token Flattening for ${title}"><button class="compare-others" type="button" aria-expanded="false" aria-controls="${panel.id}">Compare with Others</button>`;
  const comparison=card.querySelector('.comparison'),slider=card.querySelector('input'),button=card.querySelector('button');
  const update=value=>{slider.value=value;comparison.style.setProperty('--split',value+'%')};
  slider.addEventListener('input',()=>update(slider.value));
  let pointer=null;
  const move=e=>{const rect=comparison.getBoundingClientRect();update(Math.max(0,Math.min(100,(e.clientX-rect.left)/rect.width*100)))};
  comparison.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();pointer=e.pointerId;comparison.setPointerCapture(pointer);move(e)});
  comparison.addEventListener('pointermove',e=>{if(pointer===e.pointerId)move(e)});
  const end=()=>{pointer=null};
  comparison.addEventListener('pointerup',end);comparison.addEventListener('pointercancel',end);comparison.addEventListener('lostpointercapture',end);
  comparison.addEventListener('dragstart',e=>e.preventDefault());
  button.addEventListener('click',()=>{
   const close=button.getAttribute('aria-expanded')==='true';
   group.querySelectorAll('.compare-others').forEach(b=>b.setAttribute('aria-expanded','false'));
   panel.hidden=close;if(close)return;
   button.setAttribute('aria-expanded','true');
   panel.innerHTML=`<h4>${title} — Compare with Others</h4><div class="comparison-methods">${methods.map(([m,label])=>`<figure class="${m==='ours'?'ours':''}"><a href="assets/qual-${id}-${m}.jpg" target="_blank" rel="noopener"><img src="assets/qual-${id}-${m}.jpg" alt="${title}: ${label}" loading="lazy"></a><figcaption>${label}</figcaption></figure>`).join('')}</div>`;
  });
  group.append(card);
 });
 group.append(panel);gallery.append(group);
}
const raw=[64,16,4,1,1,.25,.25,.09,.04,.01],sum=raw.reduce((a,b)=>a+b);$('#energy-bars').innerHTML=raw.map(()=>'<i></i>').join('');
function energy(){const t=+$('#flatness').value/100,p=raw.map(v=>(1-t)*v/sum+t/raw.length);document.querySelectorAll('#energy-bars i').forEach((b,i)=>b.style.height=p[i]*220+'px');$('#entropy-number').value=(-p.reduce((a,v)=>a+v*Math.log(v),0)).toFixed(2)}$('#flatness').oninput=energy;
const alphas=['-0.003','base','0.0015','0.003','0.0045'];$('#strength').oninput=e=>{const a=alphas[+e.target.value];$('#strength-img').src=`assets/strength-base-p265/alpha_${a}.jpg`;$('#strength-label').textContent=a==='base'?'α = 0 · Standard generation':`α = ${a}`;$('#strength-img').alt=`Strength control at alpha ${a==='base'?'0':a}`};
function chart(texture){const v=texture?[3.069,3.570,3.862,3.918]:[-.294,-.250,-.177,-.074,0],labels=texture?['Blank','Single','2-mix','4-mix']:['8','4','2','1','0'],low=texture?2.5:-.4,high=texture?4.4:.03,x=i=>80+i*350/(v.length-1),y=a=>155-(a-low)/(high-low)*108,ticks=texture?[2.5,3,3.5,4]:[-.4,-.3,-.2,-.1,0];return `<svg viewBox="0 0 500 215" preserveAspectRatio="xMinYMid meet" role="img" aria-label="${texture?'Mean entropy increases with texture complexity':'Entropy increases from blurry to sharp'}"><text x="45" y="26">${texture?'Mean entropy':'Entropy change ΔH'}</text>${ticks.map(t=>`<line x1="45" x2="470" y1="${y(t)}" y2="${y(t)}" stroke="#849b9a" opacity=".25"/><text x="35" y="${y(t)+5}" text-anchor="end">${t.toFixed(1)}</text>`).join('')}${texture?v.map((a,i)=>{const e=[.220,.261,.222,.155][i];return `<rect class="chart-bar" x="${x(i)-25}" y="${y(a)}" width="50" height="${155-y(a)}" rx="4" fill="#27b9bd"/><path d="M${x(i)} ${y(a-e)}V${y(a+e)}M${x(i)-6} ${y(a-e)}h12M${x(i)-6} ${y(a+e)}h12" stroke="#597679" fill="none"/><text x="${x(i)}" y="${y(a+e)-12}" text-anchor="middle">${a.toFixed(2)}</text>`}).join(''):`<polyline points="${v.map((a,i)=>`${x(i)},${y(a)}`).join(' ')}" fill="none" stroke="#ef7978" stroke-width="4"/>${v.map((a,i)=>`<circle cx="${x(i)}" cy="${y(a)}" r="5" fill="#ef7978"/>`).join('')}`}${labels.map((a,i)=>`<text x="${x(i)}" y="179" text-anchor="middle">${a}</text>`).join('')}<text x="250" y="207" text-anchor="middle">${texture?'More textures →':'Blurry → sharp (blur radius / px)'}</text></svg>`}
const experimentLayout=$('.probe-comparison-layout');
const inputCells=[...experimentLayout.querySelector('.probe-grid').children];
experimentLayout.innerHTML='';
[true,false].forEach((texture,row)=>{
 const band=document.createElement('div');band.className='experiment-row';
 const inputs=document.createElement('div');inputs.className='experiment-input-row';
 inputCells.slice(row*5,row*5+5).forEach(cell=>inputs.append(cell));
 const plot=document.createElement('div');plot.className='experiment-plot';plot.innerHTML=chart(texture);
 band.append(inputs,plot);experimentLayout.append(band);
 const notes=document.createElement('div');notes.className='experiment-notes';
 notes.innerHTML=`<p class="caption">${texture?'Increasing texture complexity.':'Increasing image sharpness.'}</p><p class="caption">${texture?'Error bars show standard deviation.':'Entropy change relative to the sharp image, with matched contrast.'}</p>`;
 experimentLayout.append(notes);
});
energy();

document.querySelectorAll('[data-video]').forEach(button=>{
 button.addEventListener('click',()=>{
  if(button.getAttribute('aria-pressed')==='true')return;
  document.querySelectorAll('[data-video]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  const player=document.getElementById('blog-video');
  player.src=`https://www.youtube.com/embed/${button.dataset.video}`;
  player.title=`Detail Control video — ${button.textContent}`;
 });
});
