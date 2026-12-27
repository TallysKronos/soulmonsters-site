const $=s=>document.querySelector(s)
const family=[
 ['Torrim Furatoca Riscatu Barrancor','Terra · Guarda','Cabeçada, Muralha de Barro e Serra Desabando.'],
 ['Boiote Remisco Bicavela Rebocare','Água · Controle','Jato Certeiro, Maré Mansa e Maremoto.'],
 ['Grãofo Saltisco Girafulo Semevento','Natureza · Apoio','Bicada, Cipó Sugador e Floresta Viva.']
]
const places=[
 ['Bosque','Bosque da Lua Acesa','Siga pela Mata Sussurrante até o reflexo da lua. Aqui você encontra criaturas dos níveis 12 a 16.','bosque'],
 ['Serra','Serra do Primeiro Eco','Atravesse a Planície das Horas e suba a serra. Prepare o parceiro para encontros dos níveis 14 a 19.','serra'],
 ['Ruínas','Ruínas do Riacho','Explore as salas com seu grupo, enfrente o guardião e procure a passagem para o vertedouro secreto.','ruinas'],
 ['Arena','Arena do Vigia','Toque o Sino do Vigia para abrir a arena. A batalha acontece em um espaço reservado ao seu grupo.','arena']
]
const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
function choices(id,labels,run,pics){
 const root=$(id)
 root.replaceChildren()
 labels.forEach((label,i)=>{
  const b=document.createElement('button')
  if(pics)b.innerHTML='<img alt="" src="arte/'+pics[i]+'.webp">'
  b.append(label)
  b.onclick=()=>{
   for(const item of root.children)item.setAttribute('aria-pressed',item===b)
   run(i)
  }
  root.append(b)
 })
 root.firstChild.click()
}
window.models={}
window.pref=matchMedia('(prefers-reduced-motion: reduce)')
window.still=pref.matches
window.action='espera'
choices('#picks',family.map(f=>f[0].split(' ')[0]),i=>{
 const [names,role,skills]=family[i],line=names.split(' ')
 choices('#forms',line,j=>{
  window.mon=slug(line[j])
  $('#portrait').hidden=false
  $('#portrait').src='arte/'+mon+'.webp'
  $('#portrait').alt=line[j]
  $('#name').textContent=line[j]
  $('#role').textContent=role
  $('#skills').textContent=skills
  window.displayMon?.()
 },line.map(slug))
},['torrim','boiote','graofo'])
choices('#moves',['Repouso','Correr','Atacar','Vitória'],i=>{
 window.action=['espera','corrida','ataque','vitoria'][i]
 window.animateMon?.()
})
choices('#places',places.map(x=>x[0]),i=>{
 const [,title,description,img]=places[i]
 $('.land').style.backgroundImage='url(arte/'+img+'.webp)'
 $('.region h3').textContent=title
 $('.region p').textContent=description
},places.map(x=>x[3]))
$('#toggle').onclick=()=>$('#toggle').setAttribute('aria-expanded',$('#menu').classList.toggle('open'))
$('#menu').onclick=()=>{$('#menu').classList.remove('open');$('#toggle').setAttribute('aria-expanded',false)}
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#menu').click()})
for(let i=0;i<16;i++){
 const petal=document.createElement('i')
 petal.style.cssText='--a:'+((i*27)%130)+'%;--d:-'+(i*.56)+'s'
 $('.petals').append(petal)
}
const hero=$('.hero')
function motion(){
 document.body.classList.toggle('paused',still);document.body.classList.toggle('play',!still)
 $('#motion').textContent=still?'Ativar animações':'Pausar animações'
 hero.style.removeProperty('--x')
 hero.style.removeProperty('--y')
}
motion()
$('#motion').onclick=()=>{window.still=!still;motion()}
pref.onchange=()=>{window.still=pref.matches;motion()}
hero.onpointermove=e=>{if(!still&&e.pointerType==='mouse')hero.style.setProperty('--x',((e.clientX/innerWidth-.5)*24)+'px')}
window.addEventListener('scroll',()=>{if(!still)hero.style.setProperty('--y',Math.min(scrollY*.055,16)+'px')},{passive:true})

const highlights=[
 ['O chamado de Aurélia','Explorar mundo','#mundo'],
 ['Seu primeiro parceiro','Ver em 3D','#parceiros'],
 ['Juntos em Aurélia','Convidar amigos','#amigos']
]
choices('#dots',highlights.map(h=>h[0]),i=>{
 const [heading,label,url]=highlights[i]
 $('.feature h2').textContent=heading
 $('.link').textContent=label+' ↗'
 $('.link').href=url
})
for(const dot of $('#dots').children){
 dot.setAttribute('aria-label',dot.textContent)
 dot.textContent=''
}

