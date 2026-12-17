const $=s=>document.querySelector(s)
const isA=document.body.classList.contains('a')
const raiz=document.body.dataset.raiz
// Links antigos da página única, como /#jogo
if(!document.body.classList.contains('interna')){
 const nova={jogo:'jogo',evolucao:'evolucao',filmes:'videos',teste:'teste'}[location.hash.slice(1)]
 if(nova)location.replace(raiz+nova)
}
// As fichas só são carregadas no início e na página de evolução.
const roster=window.SOULDEX||[]
const trio=['rabbito','azulim','azultor'].map(id=>roster.find(m=>m.id===id)).filter(Boolean)
const pic=m=>`<img src="/${m.image}" alt="">`
const card=m=>`<button data-id="${m.id}">${pic(m)}${m.name}</button>`
const stage={bebe:'Bebê',crianca:'Criança',jovem:'Jovem',adulto:'Adulto',especial:'Especial'}
let current=2
const hero=$('.hero')
const motion=$('#motion')
const preference=matchMedia('(prefers-reduced-motion: reduce)')
let paused=preference.matches
// A posição da faixa na tela controla a paisagem e os brilhos em planos opostos.
const vistas=[...document.querySelectorAll('.vista')]
const nativePan=CSS.supports('view-timeline-name: --vista') && CSS.supports('animation-timeline: --vista')
vistas.forEach((band,index)=>{
 const lights=document.createElement('div')
 for(let i=0;i<7;i++){
  const mote=document.createElement('span')
  mote.style.cssText=`--left:${8+i*14}%;--high:${20+(i*37+index*23)%58}%;--delay:-${i*1.24+index*.7}s`
  lights.append(mote)
 }
 band.append(lights)
})
// Navegadores sem linha do tempo de rolagem usam a mesma curva linear.
function updateVistas(){
 if(nativePan||paused)return
 const height=innerHeight
 const travel=Math.min(32,innerWidth*.025+7)
 const positions=vistas.map(v=>v.getBoundingClientRect())
 positions.forEach(({top,bottom},i)=>{
  if(bottom<0||top>height)return
  const offset=(top+bottom-height)/(height+bottom-top)
  vistas[i].style.setProperty('--pan',(offset*travel*(i%2?1:-1)).toFixed(2)+'px')
 })
}
if(!nativePan){
 window.addEventListener('resize',updateVistas)
 window.addEventListener('scroll',updateVistas,{passive:true})
 new ResizeObserver(updateVistas).observe(document.querySelector('main'))
}
function syncMotion(){
 updateVistas()
 document.body.classList.toggle('paused',paused)
 document.body.classList.toggle('play',!paused)
 motion.textContent=paused?'Ativar animações':'Pausar animações'

}
motion.onclick=()=>{paused=!paused;syncMotion();move()}
preference.onchange=()=>{paused=preference.matches;syncMotion();move()}
document.addEventListener('visibilitychange',syncMotion)
let x=0,y=0
function move(){
 if(!hero)return
 hero.style.setProperty('--x',(paused?0:x)+'px')
 hero.style.setProperty('--y',(paused?0:y)+'px')
 hero.style.setProperty('--scroll',(paused?0:Math.min(hero.clientHeight*.14,scrollY*.45))+'px')
}
if(hero){
hero.onpointermove=e=>{
 if(e.pointerType!=='mouse'||paused)return
 x=(e.clientX/innerWidth-.5)*24
 y=((e.clientY+scrollY)/hero.clientHeight-.5)*18
 move()
}
hero.onpointerleave=()=>{x=y=0;move()}
let heroVisible=true
new IntersectionObserver(([entry])=>{
 heroVisible=entry.isIntersecting
 if(heroVisible)move()
}).observe(hero)
window.addEventListener('scroll',()=>{if(heroVisible&&!paused)move()},{passive:true})
}
syncMotion()
function choose(i){
 current=(i+3)%3
 const m=trio[current]
 const featured=$('#featured')
 featured.dataset.id=m.id
 featured.setAttribute('aria-label','Ver ficha de '+m.name)
 featured.innerHTML='<img src="'+['/propostas/rabbito.png','/img/mon-azulim.webp','/propostas/azultor.png'][current]+'" alt="">'
 $('#profile').innerHTML=`<small>Soulmonster　/　Forma ${m.stage==="adulto"?"adulta":stage[m.stage]}</small><h1>${m.name}</h1><p><span>${m.element}</span><span>${current===2?"Voador":m.family}</span></p>`
 document.querySelectorAll('[data-pick]').forEach((b,i)=>b.setAttribute('aria-pressed',i===current))
}
if(isA&&$('#cards')){
 const captions=['O coelho-pipa ágil e curioso.','A pipa-avestruz alegre e companheira.','O grifo-pipa imponente e leal.']
 $('#cards').innerHTML=trio.map((m,i)=>`<button data-id="${m.id}"><span class="arte" aria-hidden="true"></span><span><b>#${String(m.number).padStart(3,'0')}</b><strong>${m.name}</strong>${captions[i]}</span></button>`).join('')
}else if($('#featured')){
 document.querySelectorAll('[data-pick]').forEach((b,i)=>b.insertAdjacentHTML('afterbegin','<span>'+pic(trio[i])+'</span>'))
 choose(2)
 let start, swipeUntil=0
 $('#featured').addEventListener('click',e=>{if(performance.now()<swipeUntil)e.stopPropagation()})
 $('.stage').onpointerdown=e=>{start=e.clientX}
 $('.stage').onpointerup=e=>{
 if(start!=null&&Math.abs(e.clientX-start)>42){
 choose(current+Math.sign(start-e.clientX))
 swipeUntil=performance.now()+250
 }
 start=null
 }
}

const modal=$('dialog'),content=$('#content')
function show(title,html){
 $('#film')?.pause()
 $('#heading').textContent=title
 content.innerHTML=html
 if(!modal.open)modal.showModal()
 syncMotion()
 modal.scrollTop=0
 $('#close').focus()
}
function details(id){
 const m=roster.find(m=>m.id===id)
 show('#'+String(m.number).padStart(3,'0')+' · '+m.name,`<img class="portrait" src="/${m.image}" alt="${m.name}"><p>${m.element} · ${stage[m.stage]||m.stage} · Família ${m.family}</p>${m.story?`<p>${m.story}</p>`:''}<div class="profile-links"><a class="cta" data-tree="${m.id}" href="${raiz}evolucao?forma=${m.id}">Ver evoluções →</a></div><h3>Na mesma família</h3><div class="grid">${roster.filter(o=>o.family===m.family&&o!==m).map(card).join('')}</div>`)
}
const actions={
 trailer:()=>show('Trailer','<video controls playsinline autoplay poster="/video/capa-trailer-tech.jpg" src="/video/trailer.mp4"></video>')
}
$('#close').onclick=()=>modal.close()
modal.onclose=()=>{content.replaceChildren();syncMotion()}
document.addEventListener('click',e=>{
 const atalho=e.target.closest('[data-tree]')
 // Na página de evolução, a árvore muda sem recarregar.
 if(atalho&&$('#line')){
  e.preventDefault()
  modal.close()
  evolve(atalho.dataset.tree)
  family.scrollIntoView({block:'center'})
  family.focus({preventScroll:true})
  return
 }
 const b=e.target.closest('button')
 if(!b)return
 const d=b.dataset
 if(d.route){
  evolve(d.route)
  if(matchMedia('(max-width:760px)').matches)$('#line').scrollIntoView()
  $('.focus-mon button').focus({preventScroll:true})
  if(innerWidth<761)$('.focus-mon').scrollIntoView({block:'center'})
 }
 if(d.foto)show(d.nome,`<img class="bigshot" src="${d.foto}" alt="Captura do jogo: ${d.nome}">`)
 if(d.open)actions[d.open]()
 if(d.id)details(d.id)
 if(d.step)choose(current+Number(d.step))
 if(d.pick!==undefined)choose(Number(d.pick))
})
document.addEventListener('keydown',e=>{
 if(!isA&&hero&&!modal.open&&hero.getBoundingClientRect().bottom>0&&!e.target.closest('input,select,video,.chapter')&&['ArrowLeft','ArrowRight'].includes(e.key))choose(current+(e.key==='ArrowRight'?1:-1))
})
function selectButton(group,n){
 group.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',i===n))
}
function switches(group,labels,run){
 labels.forEach((label,i)=>{
  const b=document.createElement('button')
  b.innerHTML=label
  b.onclick=()=>{selectButton(group,i);run(i)}
  group.append(b)
 })
 selectButton(group,0)
 run(0)
}
const families=[...new Set(roster.map(m=>m.family))].sort()
const byId=new Map(roster.map(m=>[m.id,m]))
const family=$('#family')
if(family)families.forEach(f=>family.add(new Option(f,f)))
function evolve(id){
 const m=byId.get(id)
 family.value=m.family
 function branch(title,list){
  if(!list.length)return ''
  return `<div class="branch"><h3>${title}</h3>${list.map(o=>`<button data-route="${o.id}">${pic(o)}<span>${o.name}</span></button>`).join('')}</div>`
 }
 const earlier=m.from.map(k=>byId.get(k)).filter(Boolean)
 const later=roster.filter(o=>o.from.includes(id))
 $('#line').className='line'+(!earlier.length?' first':'')+(!later.length?' last':'')
 $('#line').innerHTML=branch(m.from.length>1?'Formas anteriores':'Forma anterior',earlier)+
 `<div class="focus-mon" aria-live="polite"><button data-id="${m.id}">${pic(m)}<small>${stage[m.stage]||m.stage} · ${m.element}</small><strong>${m.name}</strong><span>Ver ficha ↗</span></button></div>`+
 branch('Próximas formas',later)
}
if(family){
family.onchange=()=>{
 const list=roster.filter(m=>m.family===family.value)
 evolve((list.find(m=>m.stage==='bebe')||list.find(m=>!m.from.length)||list[0]).id)
}
const pedida=new URLSearchParams(location.search).get('forma')
 evolve(byId.has(pedida)?pedida:isA?'azulim':'azultor')
}
const film=$('#film')
if(film){
const films=[['serie/ep2-primeira-manha','Primeira manhã: episódio 2','1:15'],['trailer','Soulmonsters em movimento','0:35'],['shorts/mormaco','Mormaço no lago','0:12'],['shorts/retalho','O rosnado de Retalho','0:05']]
const capa=file=>'/video/'+(file==='trailer'?'capa-trailer-tech.jpg':file+'.webp')
// O episódio tem uma versão leve para telas pequenas.
const leve=file=>file.startsWith('serie/')&&matchMedia('(max-width:800px)').matches?'-720':''
switches($('#playlist'),films.map(([file,name,time],i)=>`<img loading="lazy" alt="" src="${capa(file)}"><span>${name}</span><time>${time}</time>`),i=>{
 const [file,title]=films[i]
 film.setAttribute('aria-label',title)
 film.poster=capa(file)
 film.src='/video/'+file+leve(file)+'.mp4'
})
$('#playlist').addEventListener('click',e=>{if(e.target.closest('button')){
 if(film.getBoundingClientRect().top<0)film.scrollIntoView({block:'center'})
 film.play().catch(()=>{})
 }})
new IntersectionObserver(([e])=>{if(!e.isIntersecting)film.pause()}).observe(film)
}
