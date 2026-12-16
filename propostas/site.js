const $=s=>document.querySelector(s)
const isA=document.body.classList.contains('a')
const roster=window.SOULDEX
const trio=['rabbito','azulim','azultor'].map(id=>roster.find(m=>m.id===id))
const pic=m=>`<img src="${m.image}" alt="">`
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
 hero.style.setProperty('--x',(paused?0:x)+'px')
 hero.style.setProperty('--y',(paused?0:y)+'px')
 hero.style.setProperty('--scroll',(paused?0:Math.min(hero.clientHeight*.14,scrollY*.45))+'px')
}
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
syncMotion()
function choose(i){
 current=(i+3)%3
 const m=trio[current]
 const featured=$('#featured')
 featured.dataset.id=m.id
 featured.setAttribute('aria-label','Ver ficha de '+m.name)
 featured.innerHTML='<img src="'+['propostas/rabbito.png','img/mon-azulim.webp','propostas/azultor.png'][current]+'" alt="">'
 $('#profile').innerHTML=`<small>SoulDex　/　Forma ${m.stage==="adulto"?"adulta":stage[m.stage]}</small><h1>${m.name}</h1><p><span>${m.element}</span><span>${current===2?"Voador":m.family}</span></p>`
 document.querySelectorAll('[data-pick]').forEach((b,i)=>b.setAttribute('aria-pressed',i===current))
}
if(isA){
 const captions=['O coelho-pipa ágil e curioso.','A pipa-avestruz alegre e companheira.','O grifo-pipa imponente e leal.']
 $('#cards').innerHTML=trio.map((m,i)=>`<button data-id="${m.id}"><span class="arte" aria-hidden="true"></span><span><b>#${String(m.number).padStart(3,'0')}</b><strong>${m.name}</strong>${captions[i]}</span></button>`).join('')
}else{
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
 $('#film').pause()
 $('#heading').textContent=title
 content.innerHTML=html
 if(!modal.open)modal.showModal()
 syncMotion()
 modal.scrollTop=0
 $('#close').focus()
}
function details(id){
 const m=roster.find(m=>m.id===id)
 show('#'+String(m.number).padStart(3,'0')+' · '+m.name,`<img class="portrait" src="${m.image}" alt="${m.name}"><p>${m.element} · ${stage[m.stage]||m.stage} · Família ${m.family}</p><p>${m.story||''}</p><div class="profile-links"><button class="cta" data-tree="${m.id}">Ver evoluções →</button> <button data-catalog>Ver SoulDex</button></div><h3>Na mesma família</h3><div class="grid">${roster.filter(o=>o.family===m.family&&o!==m).map(card).join('')}</div>`)
}
const actions={
 trailer:()=>show('Trailer','<video controls playsinline autoplay poster="video/capa-trailer-tech.jpg" src="video/trailer.mp4"></video>')
}
$('#close').onclick=()=>modal.close()
modal.onclose=()=>{content.replaceChildren();syncMotion()}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 const d=b.dataset
 if(d.tree||b.hasAttribute('data-catalog')){
  modal.close()
  if(d.tree)evolve(d.tree)
  const section=$(d.tree?'#evolucao':'#dex')
  location.hash=section.id
  section.scrollIntoView()
  section.querySelector('select,input').focus({preventScroll:true})
 }
 if(d.route){
  evolve(d.route)
  if(matchMedia('(max-width:760px)').matches)$('#line').scrollIntoView()
  $('.focus-mon button').focus({preventScroll:true})
  if(innerWidth<761)$('.focus-mon').scrollIntoView({block:'center'})
 }
 if(d.open)actions[d.open]()
 if(d.id)details(d.id)
 if(d.step)choose(current+Number(d.step))
 if(d.pick!==undefined)choose(Number(d.pick))
})
document.addEventListener('keydown',e=>{
 if(!isA&&!modal.open&&hero.getBoundingClientRect().bottom>0&&!e.target.closest('input,select,video,.chapter')&&['ArrowLeft','ArrowRight'].includes(e.key))choose(current+(e.key==='ArrowRight'?1:-1))
})
const activities=[
 ['toque','Carinho','Toca aqui!','Quando seu parceiro levantar a pata, retribua o gesto. Fique de olho nos pedidos dele para descobrir do que gosta.'],
 ['treino','Treino','Um treino de cada vez','Os minijogos trabalham cinco atributos. Experimente treinos diferentes e veja como seu parceiro se sai na arena.'],
 ['horta','Horta','Da terra para a tigela','Cultive a horta da fazenda e separe a comida favorita de cada parceiro.'],
 ['caverna','Batalha','Caverna de Cristal','Observe o teto da caverna. Uma estalactite pode cair sobre o rival. Avise seu parceiro na hora certa.'],
 ['visita','Visitas','Quem chegou?','Receba visitas na fazenda e descubra os presentes que elas trazem.']
]
if(!isA)activities.unshift(activities.splice(3,1)[0])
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
const screenImage=$('#screen img')
switches($('#activities'),activities.map(a=>a[1]),i=>{
 const [file,label,title,text]=activities[i]
 screenImage.src='img/cena-'+file+'.webp'
 screenImage.alt='Soulmonsters Bolso · '+label
 $('#scene-copy').innerHTML=`<h3>${title}</h3><p>${text}</p>`
})
$('#screen').onclick=()=>show(screenImage.alt,`<img class="bigshot" src="${screenImage.src}" alt="${screenImage.alt}">`)
const families=[...new Set(roster.map(m=>m.family))].sort()
const byId=new Map(roster.map(m=>[m.id,m]))
const family=$('#family')
families.forEach(f=>family.add(new Option(f,f)))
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
family.onchange=()=>{
 const list=roster.filter(m=>m.family===family.value)
 evolve((list.find(m=>m.stage==='bebe')||list.find(m=>!m.from.length)||list[0]).id)
}
evolve(isA?'azulim':'azultor')
const search=$('#query'),element=$('#element')
element.add(new Option('Todos os elementos',''))
;[...new Set(roster.map(m=>m.element))].sort().forEach(f=>element.add(new Option(f,f)))
$('#total').textContent=roster.length+' formas · '+families.length+' famílias'
const clean=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const marks={
 Fogo:['#ff683e','M12 2C14 8 21 10 20 16A8 8 0 0 1 4 15Q4 11 8 8L9 13Q13 9 12 2Z'],
 Água:['#098aff','M12 1Q4 11 4 15A8 8 0 0 0 20 15Q20 11 12 1Z'],
 Vento:['#00b8bb','M2 9H13A3 3 0 1 0 10 6M3 13H18A3 3 0 1 0 15 10M6 17H13Q16 20 12 21'],
 Elétrico:['#ffad12','M13 2L4 14H11L9 22L20 9H13Z'],
 Terra:['#c77b32','M2 19L9 6L13 12L16 8L22 19Z'],
 Gelo:['#35baff','M12 2V22M3 7L21 17M3 17L21 7M9 5L12 8L15 5M9 19L12 16L15 19'],
 Natureza:['#46b34c','M4 19Q0 6 20 3Q22 22 4 19M3 21L14 10'],
 Sombra:['#975ef9','M15 3A9 9 0 1 0 21 16A9 9 0 0 1 15 3Z'],
 Luz:['#f8a600','M12 1L15 9L23 12L15 15L12 23L9 15L1 12L9 9Z']
}
function badge(element){
 return `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${marks[element][1]}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
}
const ordered=roster.slice().sort((a,b)=>a.number-b.number)
let page=0
function browse(n){
 const term=clean(search.value.trim()).replace(/^#/,'')
 const results=ordered.filter(m=>(!element.value||m.element===element.value)&&(!term||clean(m.name+' '+m.family).includes(term)||m.number===Number(term)))
 const pages=Math.ceil(results.length/6)
 page=Math.max(0,Math.min(n,pages-1))
 $('#entries').innerHTML=results.slice(page*6,page*6+6).map(m=>`<button style="--tone:${marks[m.element][0]}" data-id="${m.id}"><small>#${String(m.number).padStart(3,'0')}</small>${pic(m)}<strong>${m.name}</strong><span>${badge(m.element)}${m.element}</span></button>`).join('')||
 '<div class="empty">Nenhuma forma encontrada. <button id="reset">Limpar filtros</button></div>'
 if($('#reset'))$('#reset').onclick=()=>{search.value=element.value='';browse(0);search.focus()}
 $('#count').textContent=results.length?'Página '+(page+1)+' de '+pages+' · '+results.length+(results.length===1?' forma':' formas'):'0 formas'
 $('#prev').disabled=page===0
 $('#next').disabled=page+1>=pages
}
search.oninput=element.onchange=()=>browse(0)
function turn(n){
 browse(n)
 if($('#entries').getBoundingClientRect().top<0)$('#dex').scrollIntoView()
}
$('#prev').onclick=()=>turn(page-1)
$('#next').onclick=()=>turn(page+1)
browse(0)
const film=$('#film')
const films=[['trailer','Soulmonsters em movimento','0:35'],['shorts/mormaco','Mormaço no lago','0:12'],['shorts/retalho','O rosnado de Retalho','0:05']]
switches($('#playlist'),films.map(([file,name,time],i)=>`<img loading="lazy" alt="" src="video/${i?file+'.webp':'capa-trailer-tech.jpg'}"><span>${name}</span><time>${time}</time>`),i=>{
 const [file,title]=films[i]
 film.setAttribute('aria-label',title)
 film.poster='video/'+(i?file+'.webp':'capa-trailer-tech.jpg')
 film.src='video/'+file+'.mp4'
})
$('#playlist').addEventListener('click',e=>{if(e.target.closest('button')){
 if(film.getBoundingClientRect().top<0)film.scrollIntoView({block:'center'})
 film.play().catch(()=>{})
 }})
new IntersectionObserver(([e])=>{if(!e.isIntersecting)film.pause()}).observe(film)
