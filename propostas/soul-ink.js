(()=>{
 const path=document.currentScript.dataset.path
 function mount(id,background,names){
  const host=document.getElementById(id)
  if(!host)return
  const stage=document.createElement('div')
  stage.className='ink-stage'
  stage.setAttribute('aria-hidden','true')
  stage.style.backgroundImage='url('+path+background+'.webp)'
  const petals=host.parentElement.querySelector('.petals')
  if(petals)stage.append(petals)
  for(const name of names){
   const image=new Image()
   image.alt=''
   image.draggable=false
   image.className='ink-'+name
   image.src=path+'ink/'+name+'.webp'+(name==='amiga'?'?v=patrulha':'')
   stage.append(image)
  }
  if(id==='abertura'){
   // Trajetória em dois planos para que os dedos encubram a volta da linha.
   stage.insertAdjacentHTML('afterbegin',`<svg class="ink-lines" viewBox="0 0 1040 585" aria-hidden="true">
    <path fill="#ff344e" d="M-16 514 Q143 462 335 302 Q144 474 -16 543Z"/>
    <path fill="#ffbec2" d="M-16 518 Q153 454 335 302 Q153 460 -16 523Z"/>
    <path fill="#25efff" d="M-15 477 C71 321 198 446 322 283 C217 442 61 344 -15 536Z"/>
    <path fill="white" d="M-15 480 C71 324 198 447 322 283 C205 447 71 331 -15 492Z"/>
   </svg>`)
   stage.insertAdjacentHTML('beforeend',`<svg class="ink-lines" viewBox="0 0 1040 585" aria-hidden="true">
    <path fill="#14faff" d="M216 309 C264 250 398 293 305 404 C369 310 279 271 216 309Z"/>
    <path fill="#fff" d="M216 309 C269 253 392 296 305 404 C383 300 273 260 216 309Z"/>
    <path fill="#96ffff" d="M249 275 Q307 264 332 304 Q297 272 249 275Z"/>
    <path fill="#ff3359" d="M691 434 C786 321 924 408 1060 264 C935 422 794 320 691 434Z"/>
    <path fill="#fff0de" d="M691 434 C786 321 924 408 1060 264 C929 413 792 322 691 434Z"/>
    <path fill="#ff3359" d="M719 581 Q894 468 1050 469 L1050 500 Q921 461 719 581Z"/>
    <path fill="#ffd4ce" d="M719 581 Q894 468 1050 469 L1050 474 Q897 470 719 581Z"/>
    <path fill="#16faff" d="M724 532 Q898 365 1056 443 L1056 464 Q897 372 724 532Z"/>
    <path fill="#fff" d="M724 532 Q898 365 1056 443 L1056 448 Q896 368 724 532Z"/>
   </svg>`)
   const label=document.createElement('span')
   label.textContent='ONLINE'
   stage.append(label)
  }
  host.replaceChildren(stage)
  new IntersectionObserver(([e])=>stage.classList.toggle('in-frame',e.isIntersecting)).observe(host)
  const parent=host.closest('section')
  parent.addEventListener('pointermove',e=>{
   if(e.pointerType!=='mouse')return
   const rect=parent.getBoundingClientRect()
   stage.style.setProperty('--drift',((e.clientX-rect.left)/rect.width-.5)*1.7+'%')
  },{passive:true})
  parent.addEventListener('pointerleave',()=>stage.style.removeProperty('--drift'))
 }
 mount('abertura','telhados',['kael','amiga','torrim','boiote','graofo','logo'])
 mount('patrulha','praca',['fonte','colo','fruta'])
})()