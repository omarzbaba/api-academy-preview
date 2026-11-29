/* API Academy K2 prototype. Vanilla JS; state lives only in this browser (localStorage). */
(function(){
'use strict';
var D=window.K2DATA||{sources:{},modules:[],nodes:[],roles:[],index:[],tiers:{}};
var KEY='apiacademy.k2.v1';
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
function el(t,a,h){var e=document.createElement(t);if(a)for(var k in a){if(k==='class')e.className=a[k];else e.setAttribute(k,a[k])}if(h!=null)e.innerHTML=h;return e}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function titleOf(slug){var m=D.modules.filter(function(x){return x.slug===slug})[0];return m?m.title:slug}

/* storage (never throws) */
var mem={role:null,modules:{},kept:[],gaps:[]};
function load(){try{var s=localStorage.getItem(KEY);if(s)mem=Object.assign(mem,JSON.parse(s))}catch(e){}return mem}
function save(){try{localStorage.setItem(KEY,JSON.stringify(mem))}catch(e){}}
function mod(slug){mem.modules[slug]=mem.modules[slug]||{seen:{},answers:{},completed:null,last:null};return mem.modules[slug]}
load();

/* theme */
(function(){var t=null;try{t=localStorage.getItem('apiacademy.theme')}catch(e){}if(t)document.documentElement.setAttribute('data-theme',t);
 var b=$('#theme');if(!b)return;b.addEventListener('click',function(){
  var cur=document.documentElement.getAttribute('data-theme')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');
  var n=cur==='dark'?'light':'dark';document.documentElement.setAttribute('data-theme',n);try{localStorage.setItem('apiacademy.theme',n)}catch(e){}})})();

/* barcode progress with a text equivalent */
function bars(host,n,on){host.innerHTML='';for(var i=0;i<n;i++){var b=document.createElement('i');if(i<on)b.className='on';host.appendChild(b)}}
var PARTS=['case','explainer','questions','evidence'];
function partsDone(slug){var m=mod(slug),meta=D.modules.filter(function(x){return x.slug===slug})[0];if(!meta)return 0;var done=0;
 PARTS.forEach(function(s){if(s==='questions'){if(meta.nq>0&&Object.keys(m.answers).length>=meta.nq)done++}else if(m.seen[s])done++});return done}
function renderBars(){
 $$('[data-bars]').forEach(function(h){var slug=h.getAttribute('data-bars'),n=+(h.getAttribute('data-n')||20),d=partsDone(slug);bars(h,n,Math.round(d/PARTS.length*n));
  h.setAttribute('role','img');h.setAttribute('aria-label',titleOf(slug)+': '+d+' of '+PARTS.length+' parts done')});
 $$('[data-prog]').forEach(function(p){var d=partsDone(p.getAttribute('data-prog'));p.textContent=d+' of '+PARTS.length+' parts done'})}

/* reveal */
(function(){var rv=$$('.rv');if(!('IntersectionObserver' in window)){rv.forEach(function(e){e.classList.add('in')});return}
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});rv.forEach(function(e){io.observe(e)})})();

/* footer bars */
(function(){var h=$('#footbars');if(h)for(var i=0;i<36;i++){var b=document.createElement('i');if(i%5===0||i%7===3)b.className='on';h.appendChild(b)}})();

/* hero path: select on click or Enter only; announcement lives in the note */
(function(){var svg=$('.path-svg');if(!svg)return;var line=$('.path-draw',svg);
 if(line&&line.getTotalLength){line.style.setProperty('--len',Math.ceil(line.getTotalLength()))}
 requestAnimationFrame(function(){document.body.classList.add('path-ready')});
 var note=$('#node-note');
 function show(n){var d=D.nodes.filter(function(x){return x.id===n.getAttribute('data-node')})[0];if(!d)return;
  $$('.node',svg).forEach(function(x){x.setAttribute('aria-pressed',x===n?'true':'false')});
  note.innerHTML='<b>'+esc(d.name)+'</b><p>'+esc(d.text)+'</p>'}
 $$('.node',svg).forEach(function(n){n.setAttribute('tabindex','0');n.setAttribute('role','button');n.setAttribute('aria-pressed','false');
  n.addEventListener('click',function(){show(n)});n.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();show(n)}})});
 var first=$('.node',svg);if(first)show(first)})();

/* role selector with a real route */
(function(){var host=$('#roles');if(!host)return;var out=$('#route');
 function apply(id){var r=D.roles.filter(function(x){return x.id===id})[0];if(!r)return;mem.role=id;save();
  $$('.role',host).forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-role')===id?'true':'false')});
  var first=r.modules[0],rest=r.modules.slice(1);
  var meta=function(s){return D.modules.filter(function(x){return x.slug===s})[0]};
  out.innerHTML='<p>'+esc(r.route)+'</p><ul class="steps-to">'+r.modules.map(function(s,i){var m=meta(s);return '<li><a href="'+esc(m.href)+'">'+(i?'Then: ':'Start: ')+esc(m.title)+'</a><span class="small">'+esc(m.duration)+'</span></li>'}).join('')+'</ul><a class="btn" href="'+esc(meta(first).href)+'">Start: '+esc(meta(first).title)+'</a>';
  $$('.row[data-slug]').forEach(function(row){var s=row.getAttribute('data-slug'),tag=$('.pick',row),i=r.modules.indexOf(s);
   if(i>=0){tag.hidden=false;tag.textContent=i===0?'Suggested start':'Suggested next'}else{tag.hidden=false;tag.textContent='Later'}})}
 D.roles.forEach(function(r){var b=el('button',{class:'role','data-role':r.id,type:'button','aria-pressed':'false'},esc(r.name));b.addEventListener('click',function(){apply(r.id)});host.appendChild(b)});
 if(mem.role)apply(mem.role)})();

/* source dialog (native) */
var dlg=$('#drawer');
function keepItem(item){if(!mem.kept.some(function(k){return k.id===item.id})){item.added=new Date().toISOString();mem.kept.push(item);save()}}
function isKept(id){return mem.kept.some(function(k){return k.id===id})}
function unkeep(id){mem.kept=mem.kept.filter(function(k){return k.id!==id});save()}
function showInfo(info,trigger,keepKey){if(!dlg)return;
 dlg.innerHTML='<button class="x" type="button" aria-label="Close source panel">&#10005;</button><h2 id="drawer-title">'+esc(info.title)+'</h2><p class="small">'+esc(info.tierLabel||'')+'</p><dl>'
  +(info.excerpt?'<div><dt>Passage used</dt><dd>'+esc(info.excerpt)+'</dd></div>':'')
  +(info.citation?'<div><dt>Citation</dt><dd>'+esc(info.citation)+'</dd></div>':'')
  +(info.supports?'<div><dt>What this source supports here</dt><dd>'+esc(info.supports)+'</dd></div>':'')
  +(info.date?'<div><dt>Date</dt><dd>'+esc(info.date)+'</dd></div>':'')
  +(info.url?'<div><dt>Link</dt><dd><a href="'+esc(info.url)+'" target="_blank" rel="noopener">Open the source in a new tab</a></dd></div>':'')
  +(info.warning?'<div><dt>Caution</dt><dd>'+esc(info.warning)+'</dd></div>':'')+'</dl>'
  +'<p style="margin-top:22px"><button class="btn sm ghost" id="keepsrc" type="button" aria-pressed="false">Keep this source</button></p>';
 var kb=$('#keepsrc',dlg);function paint(){var k=isKept(keepKey);kb.setAttribute('aria-pressed',k?'true':'false');kb.textContent=k?'Kept (select to remove)':'Keep this source'}
 paint();kb.addEventListener('click',function(){if(isKept(keepKey))unkeep(keepKey);else keepItem({id:keepKey,type:'Source',title:info.title,text:info.citation||info.excerpt||'',slug:slug()});paint()});
 $('.x',dlg).addEventListener('click',function(){dlg.close()});
 dlg._trigger=trigger;if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','')}
function openSrc(id,trigger){var s=D.sources[id];if(!s)return;showInfo({title:s.title,tierLabel:D.tiers[s.tier]||'',citation:s.citation||s.title,supports:s.supports,date:s.date,url:s.url,warning:s.warning},trigger,'src:'+id)}
if(dlg){dlg.addEventListener('close',function(){if(dlg._trigger&&dlg._trigger.focus)dlg._trigger.focus()});
 dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()})}
function slug(){var a=$('.article');return a?a.getAttribute('data-slug'):''}
document.addEventListener('click',function(e){var c=e.target.closest('.cite[data-src]');if(c){e.preventDefault();openSrc(c.getAttribute('data-src'),c)}});

/* module page: tabs, slide decks, questions */
(function(){var art=$('.article');if(!art)return;var sl=art.getAttribute('data-slug'),m=mod(sl);m.last=new Date().toISOString();save();
 var meta=D.modules.filter(function(x){return x.slug===sl})[0];
 var NEXT={case:'learn',learn:'questions',questions:'evidence'},NEXTLABEL={case:'Continue to the evidence',learn:'Continue to the questions',questions:'See the sources'};
 function maybeDone(){var mm=mod(sl);if(partsDone(sl)>=PARTS.length&&!mm.completed){mm.completed=new Date().toISOString();save()}}
 function seen(k){if(!m.seen[k]){m.seen[k]=true;save();renderBars();maybeDone()}}
 /* tabs */
 var tabs=$$('.tab'),panels=$$('.panel');
 function activate(id,focus,push){var t=document.getElementById('tab-'+id);if(!t)return;
  tabs.forEach(function(x){var on=x===t;x.setAttribute('aria-selected',on?'true':'false');x.tabIndex=on?0:-1});
  panels.forEach(function(p){p.hidden=p.id!==id});
  if(id==='evidence')seen('evidence');
  if(focus)t.focus();
  if(push!==false){try{history.replaceState(null,'','#'+id)}catch(e){}}
  var p=document.getElementById(id);if(p){var d=$('.deck',p);if(d&&d._deck)d._deck.refresh()}
  var top=$('.tabbar').getBoundingClientRect().top+window.scrollY-68;if(window.scrollY>top)window.scrollTo(0,top)}
 tabs.forEach(function(t,i){var id=t.id.replace('tab-','');t.addEventListener('click',function(){activate(id,false)});
  t.addEventListener('keydown',function(e){var k=e.key,n=tabs.length,j=-1;if(k==='ArrowRight')j=(i+1)%n;else if(k==='ArrowLeft')j=(i-1+n)%n;else if(k==='Home')j=0;else if(k==='End')j=n-1;if(j>=0){e.preventDefault();activate(tabs[j].id.replace('tab-',''),true)}})});
 document.addEventListener('click',function(e){var g=e.target.closest('[data-go]');if(g){e.preventDefault();activate(g.getAttribute('data-go'),false)}});
 /* decks */
 $$('.deck').forEach(function(d){var id=d.getAttribute('data-deck'),vp=$('.slides',d),slides=$$('.slide',d),n=slides.length,prev=$('.prev',d),next=$('.next',d),bars=$('.deck-bars',d),count=$('.deck-count',d),cur=0,lock=false;
  bars.innerHTML='';slides.forEach(function(_,i){var b=document.createElement('i');bars.appendChild(b)});
  function width(){return vp.clientWidth}
  function setH(){var s=slides[cur];if(s&&s.offsetHeight)vp.style.height=s.offsetHeight+'px'}
  function paint(){$$('i',bars).forEach(function(b,i){b.className=i<=cur?'on':''});count.textContent='Slide '+(cur+1)+' of '+n;
   slides.forEach(function(s,i){if(i===cur)s.removeAttribute('inert');else s.setAttribute('inert','')});
   prev.disabled=cur===0;
   var last=cur===n-1,nx=NEXT[id];if(last&&nx){next.textContent=NEXTLABEL[id]+' →';next.setAttribute('aria-label',NEXTLABEL[id])}else{next.innerHTML='Next &rarr;';next.setAttribute('aria-label','Next slide')}
   next.disabled=last&&!nx;
   if(last&&(id==='case'||id==='learn'))seen(id==='case'?'case':'explainer');
   var t=$$('.chip-s');if(id==='learn'){var starts=t.map(function(c){return +c.getAttribute('data-slide')});var which=0;starts.forEach(function(s,i){if(cur>=s)which=i});t.forEach(function(c,i){c.setAttribute('aria-current',i===which?'true':'false')})}
   setH()}
  function go(i,smooth){cur=Math.max(0,Math.min(n-1,i));lock=true;vp.scrollTo({left:cur*width(),behavior:smooth===false?'auto':'smooth'});paint();setTimeout(function(){lock=false},450)}
  vp.addEventListener('scroll',function(){if(lock)return;var i=Math.round(vp.scrollLeft/Math.max(1,width()));if(i!==cur){cur=i;paint()}});
  prev.addEventListener('click',function(){go(cur-1)});
  next.addEventListener('click',function(){if(cur===n-1&&NEXT[id]){activate(NEXT[id],false)}else go(cur+1)});
  vp.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();go(cur+1)}else if(e.key==='ArrowLeft'){e.preventDefault();go(cur-1)}});
  if('ResizeObserver' in window){var ro=new ResizeObserver(function(){setH()});slides.forEach(function(s){ro.observe(s)})}
  window.addEventListener('resize',function(){go(cur,false)});
  d._deck={go:go,refresh:function(){go(cur,false)},index:function(){return cur}};
  if(id==='learn'){$$('.chip-s').forEach(function(c){c.addEventListener('click',function(){go(+c.getAttribute('data-slide'))})})}
  paint()});
 /* keep buttons */
 $$('.keepbtn').forEach(function(b){var id=b.getAttribute('data-keep'),lbl=$('span',b);
  function paint(){b.setAttribute('aria-pressed',isKept(id)?'true':'false');lbl.textContent=isKept(id)?'Kept':'Keep'}paint();
  b.addEventListener('click',function(){if(isKept(id))unkeep(id);else keepItem({id:id,type:b.getAttribute('data-type')||'Note',title:b.getAttribute('data-title'),text:b.getAttribute('data-text')||'',slug:sl});paint()})});
 /* questions */
 $$('.q').forEach(function(q){var id=q.getAttribute('data-q'),ans=q.getAttribute('data-answer'),btn=$('.check',q),retry=$('.retry',q),ex=$('.expl',q),vd=$('.verdict',q),radios=$$('input[type=radio]',q);
  var back=q.getAttribute('data-back')||'learn',topic=q.getAttribute('data-topic')||'the explainer';
  if(!$('.back',ex)){ex.appendChild(el('p',null,'<button class="link-btn back" type="button" data-go="learn">Reopen the evidence: '+esc(topic)+'</button>'))}
  function show(choice,focus){radios.forEach(function(r){var o=r.closest('.opt');o.classList.remove('right','wrong');var mk=$('.mark',o);mk.textContent='';
    if(r.value===ans){o.classList.add('right');mk.textContent='Correct answer'}
    if(r.value===choice&&choice!==ans){o.classList.add('wrong');mk.textContent='Your answer'}
    r.disabled=true});
   var ok=choice===ans;vd.className='verdict '+(ok?'ok':'no');vd.textContent=ok?'Correct.':'Not quite. The best answer is '+ans+'.';
   ex.hidden=false;btn.hidden=true;retry.hidden=false;if(focus)ex.focus({preventScroll:true})}
  radios.forEach(function(r){r.addEventListener('change',function(){radios.forEach(function(x){x.closest('.opt').classList.toggle('sel',x.checked)});btn.disabled=false})});
  btn.disabled=true;
  btn.addEventListener('click',function(){var ch=radios.filter(function(r){return r.checked})[0];if(!ch)return;
   if(!m.answers[id])m.answers[id]={choice:ch.value,correct:ch.value===ans};save();show(ch.value,true);renderBars();summary();maybeDone()});
  retry.addEventListener('click',function(){radios.forEach(function(r){r.disabled=false;r.checked=false;var o=r.closest('.opt');o.classList.remove('right','wrong','sel');$('.mark',o).textContent=''});
   vd.textContent='';vd.className='verdict';ex.hidden=true;retry.hidden=true;btn.hidden=false;btn.disabled=true;radios[0].focus()});
  if(m.answers[id]){var r0=radios.filter(function(r){return r.value===m.answers[id].choice})[0];if(r0){r0.checked=true;r0.closest('.opt').classList.add('sel')}show(m.answers[id].choice,false)}});
 function summary(){var box=$('#qsum-text');if(!box||!meta)return;var n=Object.keys(m.answers).length;
  if(n<meta.nq){box.textContent='You have answered '+n+' of '+meta.nq+'. Answer them all to see your results.';return}
  var wrong=$$('.q').filter(function(q){var a=m.answers[q.getAttribute('data-q')];return a&&!a.correct});var right=meta.nq-wrong.length;
  box.innerHTML='You answered <b>'+right+' of '+meta.nq+'</b> correctly on the first try.'+(wrong.length?'<br>Worth reopening:<ul>'+wrong.map(function(q){return '<li><button class="link-btn" type="button" data-go="learn">'+esc(q.getAttribute('data-topic')||'the explainer')+'</button></li>'}).join('')+'</ul>':'<br>Nothing to reopen. Come back in about 90 days and try the questions again.')}
 summary();
 var pb=$('#print');if(pb)pb.addEventListener('click',function(){window.print()});
 var h=(location.hash||'').replace('#','');activate(['case','learn','questions','evidence','host'].indexOf(h)>=0?h:'case',false,false);
 renderBars();
})();

/* ask: Claude answers from the whole library through the local service; keyword search is the fallback */
(function(){var form=$('#ask-form');if(!form)return;var inp=$('#ask-q'),hits=$('#hits');
 var SERVICE=(window.K2_ASK_URL||'http://127.0.0.1:8787')+'/ask';
 var STOP=('a an the of to in on for and or is are was were be been what which who how do does did can could should would with by from at as it this that these those about into than then so if when where why i we our my you your result results lis laboratory laboratories patient patients system systems new report reports test tests data information must need needs').split(' ');
 function tok(s){return (s.toLowerCase().match(/[a-z0-9][a-z0-9\-]+/g)||[]).filter(function(t){return STOP.indexOf(t)<0&&t.length>1}).map(function(t){return t.length>4?t.replace(/(ing|ed|es|s)$/,''):t})}
 var N=D.index.length,df={};D.index.forEach(function(d){d._t=tok(d.text+' '+d.source);var seen={};d._t.forEach(function(t){if(!seen[t]){seen[t]=1;df[t]=(df[t]||0)+1}})});
 var avg=D.index.reduce(function(a,d){return a+d._t.length},0)/Math.max(1,N);
 function score(q,d){var s=0,tf={};d._t.forEach(function(t){tf[t]=(tf[t]||0)+1});q.forEach(function(t){if(!tf[t])return;var idf=Math.log(1+(N-(df[t]||0)+.5)/((df[t]||0)+.5));s+=idf*(tf[t]*2.2)/(tf[t]+1.2*(0.25+0.75*d._t.length/avg))});return s}
 function distinct(q,d){var set={};d._t.forEach(function(t){set[t]=1});return q.filter(function(t){return set[t]}).length}
 function rare(q,d){var set={};d._t.forEach(function(t){set[t]=1});return q.filter(function(t){return set[t]&&(df[t]||0)/N<=0.06}).length}
 function snip(text,q){var w=text.split(/\s+/),best=0,bi=0;for(var i=0;i<Math.max(1,w.length-46);i+=8){var c=0;for(var j=i;j<i+46&&j<w.length;j++){if(q.indexOf(tok(w[j])[0])>=0)c++}if(c>best){best=c;bi=i}}
  var t=w.slice(bi,bi+46).join(' ');var out=esc(t);q.forEach(function(k){if(k.length<4)return;out=out.replace(new RegExp('\\b('+k.replace(/[-\/\\^$*+?.()|[\]{}]/g,'\\$&')+'\\w*)','ig'),'<mark>$1</mark>')});return (bi?'… ':'')+out+(bi+46<w.length?' …':'')}
 function none(text,why){hits.innerHTML='<div class="none"><h2 class="h3">No evidence found</h2><p class="small" style="margin-top:8px">'+esc(why||'The evidence in this prototype does not answer that, so nothing is guessed.')+' Try other words, or save the question to take to the team.</p><p style="margin-top:14px"><button class="btn sm ghost" id="gap" type="button">Save this question on this device</button></p></div>';
  $('#gap').addEventListener('click',function(){mem.gaps=mem.gaps||[];mem.gaps.push({q:text,at:new Date().toISOString()});save();this.textContent='Saved on this device. Export it from My learning to share.';this.disabled=true})}
 function keyword(text,note){hits.innerHTML='';var q=tok(text);if(!q.length){hits.innerHTML='<p class="small">Type a question, or choose an example above.</p>';return}
  var uniq=q.filter(function(t,i){return q.indexOf(t)===i});
  var sc=D.index.map(function(d){return {d:d,s:score(uniq,d),k:distinct(uniq,d),r:rare(uniq,d)}}).sort(function(a,b){return b.s-a.s});var top=sc[0];var need=uniq.length>=4?2:1;
  if(!top||top.s<3||top.k<need||top.r<1||top.k/uniq.length<0.5){none(text);return}
  var shown=sc.filter(function(x){return x.s>=top.s*0.5&&x.k>=need&&x.r>=1}).slice(0,6);
  hits.innerHTML=(note?'<p class="small notice">'+esc(note)+'</p>':'')+'<p class="count">'+shown.length+' passage'+(shown.length>1?'s':'')+' mention your words. They are source text, not answers.</p>';
  shown.forEach(function(x){var d=x.d;var h=el('div',{class:'hit'});h.innerHTML='<div class="src"><i class="t t'+d.tier+'" aria-hidden="true"></i><span>'+esc(D.tiers[d.tier]||'')+'</span></div><h2 class="h3 srcname">'+esc(d.source)+'</h2><p>'+snip(d.text,uniq)+'</p>';hits.appendChild(h)})}
 /* answer rendering */
 function md(text,srcByN){var t=esc(text).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
  t=t.replace(/((?:\[P\d+\])+)/g,function(m){return m.replace(/\[P(\d+)\]/g,function(_,n){var s=srcByN[n];return s?'<button type="button" class="cite" data-ans-src="'+n+'" data-tier="'+s.tier+'" aria-haspopup="dialog"><i class="t" aria-hidden="true"></i><span class="sr">'+esc(s.tier_label)+': </span>'+esc(shortName(s.source))+'</button>':''})});
  var out=[],list=null;t.split(/\n/).forEach(function(line){var m=line.match(/^\s*[-*]\s+(.*)$/);if(m){if(!list){list=[];}list.push('<li>'+m[1]+'</li>')}else{if(list){out.push('<ul>'+list.join('')+'</ul>');list=null}if(line.trim())out.push('<p>'+line+'</p>')}});if(list)out.push('<ul>'+list.join('')+'</ul>');return out.join('')}
 function shortName(s){s=String(s).replace(/^(API deck |API )/,'');var m=s.match(/^([A-Z][A-Za-z'\-]+ et al\. \d{4})/);if(m)return m[1];s=s.split(':')[0];return s.length>34?s.slice(0,32)+'\u2026':s}
 var LAST=null;
 function render(r,text){hits.innerHTML='';
  if(r.status==='no_evidence'||r.status==='empty'){none(text,r.answer);return}
  var byN={};(r.sources||[]).forEach(function(s){byN[s.n]=s});
  var badge={high:'Strong evidence',medium:'Moderate evidence',low:'Weak evidence'}[r.confidence]||'Evidence';
  var h='<div class="answer"><p class="small ahead"><b>'+esc(badge)+'</b>'+(r.status==='partial'?' &middot; partial answer':'')+' &middot; written by Claude from the library in '+esc(r.seconds)+' s</p><div class="aprose">'+md(r.answer,byN)+'</div>';
  if((r.caveats||[]).length)h+='<div class="callout"><b>Cautions.</b><ul>'+r.caveats.map(function(c){return '<li>'+esc(c).replace(/\[P\d+\]/g,'')+'</li>'}).join('')+'</ul></div>';
  if((r.missing||[]).length)h+='<div class="callout"><b>What the sources do not cover.</b><ul>'+r.missing.map(function(c){return '<li>'+esc(c)+'</li>'}).join('')+'</ul></div>';
  if((r.unsupported||[]).length)h+='<div class="callout warn"><b>Checked and not supported.</b> The citation check flagged '+r.unsupported.length+' sentence(s) as not fully supported by their source. Treat these with care: '+r.unsupported.map(function(u){return '&ldquo;'+esc(String(u.sentence).replace(/\[P\d+\]/g,'')).slice(0,140)+'&rdquo;'}).join(' ')+'</div>';
  h+='<h2 class="h3" style="margin-top:28px">Sources used</h2><div class="ev">'+(r.sources||[]).map(function(s){return '<div class="ev-item"><i class="t t'+s.tier+' t-ico" aria-hidden="true"></i><div><b>'+esc(s.source)+'</b><p class="small">'+esc(s.tier_label)+(s.year?' &middot; '+esc(s.year):'')+' &middot; <button type="button" class="link-btn" data-ans-src="'+s.n+'">Read the passage</button></p></div></div>'}).join('')+'</div></div>';
  hits.innerHTML=h;LAST=byN}
 hits.addEventListener('click',function(e){var b=e.target.closest('[data-ans-src]');if(!b||!LAST)return;var s=LAST[b.getAttribute('data-ans-src')];if(!s)return;e.preventDefault();e.stopPropagation();
  showInfo({title:s.source,tierLabel:s.tier_label,excerpt:s.excerpt,date:s.year,url:s.url},b,'ask:'+s.id)});
 function run(text){if(!text.trim()){hits.innerHTML='<p class="small">Type a question, or choose an example above.</p>';return}
  hits.innerHTML='<div class="thinking" role="status"><div class="bars lg" aria-hidden="true"></div><p>Claude is reading the library: planning searches, gathering passages, writing a cited answer, then checking each citation. This takes about a minute.</p></div>';
  var tb=$('.thinking .bars',hits);if(tb){bars(tb,24,0);var k=0;window._tk=setInterval(function(){k=(k+1)%25;bars(tb,24,k)},350)}
  var ctl=new AbortController(),to=setTimeout(function(){ctl.abort()},200000);
  fetch(SERVICE,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:text}),signal:ctl.signal})
   .then(function(r){return r.json()}).then(function(r){clearTimeout(to);clearInterval(window._tk);render(r,text)})
   .catch(function(){clearTimeout(to);clearInterval(window._tk);keyword(text,'The answer service is not running, so this is a simple keyword search of the course sources. Start it with ask_service.py to get written answers.')})}
 form.addEventListener('submit',function(e){e.preventDefault();run(inp.value)});
 $$('.chip').forEach(function(c){c.addEventListener('click',function(){inp.value=c.textContent;run(c.textContent)})})})();

/* my learning */
(function(){var host=$('#mine');if(!host)return;
 function fmt(iso){return new Date(iso).toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'})}
 function plus90(iso){var d=new Date(iso);d.setDate(d.getDate()+90);return d}
 function ics(title,when){var p=function(n){return (n<10?'0':'')+n},d=when,s=d.getFullYear()+p(d.getMonth()+1)+p(d.getDate()),e2=new Date(d);e2.setDate(e2.getDate()+1);var e=e2.getFullYear()+p(e2.getMonth()+1)+p(e2.getDate());
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//API Academy prototype//EN','BEGIN:VEVENT','UID:'+s+'-'+title.replace(/\W+/g,'').slice(0,20)+'@apiacademy.local','DTSTAMP:'+s+'T000000Z','DTSTART;VALUE=DATE:'+s,'DTEND;VALUE=DATE:'+e,'SUMMARY:Retry the API Academy questions: '+title,'DESCRIPTION:Come back and try the questions again from memory.','END:VEVENT','END:VCALENDAR'].join('\r\n')}
 function download(name,text,type){var blob=new Blob([text],{type:type});var a=el('a',{href:URL.createObjectURL(blob),download:name});document.body.appendChild(a);a.click();a.remove()}
 function draw(){host.innerHTML='';
  var last=null;D.modules.forEach(function(m){var s=mod(m.slug);if(s.last&&(!last||s.last>last.at))last={m:m,at:s.last}});
  var c=$('#continue');c.innerHTML='';if(last){var d=partsDone(last.m.slug);if(d<PARTS.length)c.innerHTML='<div class="cont"><p>Continue where you left off: '+esc(last.m.title)+'</p><a class="btn" href="'+esc(last.m.href)+'">Continue</a></div>'}
  D.modules.forEach(function(m){var s=mod(m.slug),d=partsDone(m.slug),row=el('div',{class:'mine-row'});
   var status=s.completed?('Completed '+fmt(s.completed)+'. Come back around '+fmt(plus90(s.completed))+' to retry the questions.'):(d>0?'In progress: '+d+' of '+PARTS.length+' parts done':'Not started');
   row.innerHTML='<div><h3><a href="'+esc(m.href)+'">'+esc(m.title)+'</a></h3><p class="small" style="margin:4px 0 0">'+esc(status)+'</p></div><div class="bars" data-bars="'+esc(m.slug)+'" data-n="24"></div>'+(s.completed?'<div class="actions"><button class="btn sm ghost" type="button">Add to calendar</button></div>':'');
   var cb=$('.actions button',row);if(cb)cb.addEventListener('click',function(){download('retry-'+m.slug+'.ics',ics(m.title,plus90(s.completed)),'text/calendar')});
   host.appendChild(row)});
  renderBars();
  var k=$('#kept');k.innerHTML='';if(!mem.kept.length){k.innerHTML='<p class="small">Nothing kept yet. Use Keep on a section or a source and it appears here.</p>'}
  mem.kept.forEach(function(it){var r=el('div',{class:'kept-item'});r.innerHTML='<div><b style="font:600 1rem var(--sans);color:var(--ink)">'+esc(it.title)+'</b><p>'+esc(it.type)+(it.text?' &middot; '+esc(String(it.text).slice(0,160)):'')+'</p></div><button class="link-btn" type="button" aria-label="Remove '+esc(it.title)+'">Remove</button>';
   $('button',r).addEventListener('click',function(){mem.kept=mem.kept.filter(function(x){return x.id!==it.id});save();draw()});k.appendChild(r)});
  var g=$('#gaps');g.innerHTML='';(mem.gaps||[]).forEach(function(x){g.appendChild(el('li',null,esc(x.q)))});$('#gapwrap').hidden=!(mem.gaps||[]).length}
 draw();
 $('#export').addEventListener('click',function(){download('api-academy-k2-my-learning.json',JSON.stringify(mem,null,2),'application/json')});
 var rs=$('#reset'),msg=$('#resetmsg'),t=null;rs.addEventListener('click',function(){if(rs.getAttribute('data-arm')!=='1'){rs.setAttribute('data-arm','1');rs.textContent='Select again to erase everything on this device';msg.textContent='This cannot be undone. It will disarm in 6 seconds.';
   t=setTimeout(function(){rs.setAttribute('data-arm','0');rs.textContent='Erase my data on this device';msg.textContent=''},6000);return}
  clearTimeout(t);mem={role:null,modules:{},kept:[],gaps:[]};save();rs.setAttribute('data-arm','0');rs.textContent='Erase my data on this device';msg.textContent='Erased.';draw()});
})();

renderBars();
})();
