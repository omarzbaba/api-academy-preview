/* API Academy topic map. Demo mode keeps assignments in this browser; the Store interface is the seam for the real
   accounts service (see BACKEND_PLAN in the project docs). Nothing is sent anywhere in demo mode. */
(function(){
'use strict';
var T=window.TOPICS||{domains:[],modules:[]};
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
function el(t,a,h){var e=document.createElement(t);if(a)for(var k in a){if(k==='class')e.className=a[k];else e.setAttribute(k,a[k])}if(h!=null)e.innerHTML=h;return e}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var PILLAR={'start':{n:'Start here',c:'#5b6b8f'},'systems':{n:'Laboratory Systems',c:'#001b54'},'data':{n:'Data and Methods',c:'#3f7aa6'},'imaging-ai':{n:'Imaging and AI',c:'#a23b3f'},'governance':{n:'Governance and Leadership',c:'#6b6a60'}};
var LEVEL={introductory:{n:'Introductory',c:'#b9cfe3',pips:1},intermediate:{n:'Intermediate',c:'#5f8fb0',pips:2},advanced:{n:'Advanced',c:'#001b54',pips:3}};
var STATUS={keep:{n:'Existing',c:'#001b54'},extend:{n:'To extend',c:'#3f7aa6'},'new':{n:'New',c:'#a23b3f'},'merge-into':{n:'To merge',c:'#8b8f9c'},'demote-to-elective':{n:'To elective',c:'#8b8f9c'}};
var TYPE={concept:{n:'Concept',c:'#3f7aa6'},skill:{n:'Skill',c:'#001b54'},case_clinic:{n:'Case clinic',c:'#a23b3f'}};
var ROLES={author:'Author',reviewer:'Reviewer',host:'Host expert'};
var BYID={};T.modules.forEach(function(m){BYID[m.id]=m});
var DOM={};T.domains.forEach(function(d){DOM[d.id]=d});
/* ---- store: local demo; replace with the accounts service ---- */
var KEY='apiacademy.dashboard.v2';
var Store={
 state:{user:null,assignments:[]},
 load:function(){try{var s=localStorage.getItem(KEY);if(s)this.state=JSON.parse(s)}catch(e){}},
 save:function(){try{localStorage.setItem(KEY,JSON.stringify(this.state))}catch(e){}},
 signIn:function(name,email){this.state.user={name:name,email:email};this.save()},
 signOut:function(){this.state.user=null;this.save()},
 claim:function(mid,role){var u=this.state.user;if(!u)return false;if(this.state.assignments.some(function(a){return a.mid===mid&&a.email===u.email&&a.role===role}))return true;this.state.assignments.push({mid:mid,name:u.name,email:u.email,role:role,at:new Date().toISOString()});this.save();return true},
 leave:function(mid,role){var u=this.state.user;if(!u)return;this.state.assignments=this.state.assignments.filter(function(a){return !(a.mid===mid&&a.email===u.email&&a.role===role)});this.save()},
 forModule:function(mid){return this.state.assignments.filter(function(a){return a.mid===mid})},
 mine:function(mid){var u=this.state.user;return !!u&&this.state.assignments.some(function(a){return a.mid===mid&&a.email===u.email})}
};
Store.load();
var S={colorBy:'pillar',type:{},level:{},path:{},status:{},open:false,mine:false,q:'',view:'map'};
function initials(n){return String(n).trim().split(/\s+/).slice(0,2).map(function(x){return x[0]}).join('').toUpperCase()||'?'}
function colorOf(m){
 if(S.colorBy==='pillar')return PILLAR[(DOM[m.domain]||{}).pillar||'start'].c;
 if(S.colorBy==='type')return (TYPE[m.type]||{c:'#8b8f9c'}).c;
 if(S.colorBy==='level')return (LEVEL[m.level]||{c:'#8b8f9c'}).c;
 if(S.colorBy==='status')return (STATUS[m.status]||{c:'#8b8f9c'}).c;
 var a=Store.forModule(m.id).length;return a?'#1f6b4a':'#c3c8d2'}
function match(m){
 var ty=Object.keys(S.type).filter(function(k){return S.type[k]});if(ty.length&&ty.indexOf(m.type)<0)return false;var lv=Object.keys(S.level).filter(function(k){return S.level[k]});if(lv.length&&lv.indexOf(m.level)<0)return false;
 var ps=Object.keys(S.path).filter(function(k){return S.path[k]});if(ps.length&&!ps.some(function(p){return (m.paths||[]).indexOf(p)>=0}))return false;
 var st=Object.keys(S.status).filter(function(k){return S.status[k]});if(st.length&&st.indexOf(m.status)<0)return false;
 if(S.open&&Store.forModule(m.id).length)return false;if(S.mine&&!Store.mine(m.id))return false;
 if(S.q){var h=((m.legacy_code||'')+' '+(m.legacy_id||'')+' '+(m.old_title||'')+' '+m.title+' '+m.units.map(function(u){return u.title}).join(' ')+' '+m.job).toLowerCase();if(h.indexOf(S.q.toLowerCase())<0)return false}return true}
/* ---- controls ---- */
function seg(host,items,state,single){host.innerHTML='';items.forEach(function(it){var b=el('button',{type:'button','aria-pressed':single?String(S.colorBy===it.k):String(!!state[it.k]),class:'segbtn'},esc(it.n));
  b.addEventListener('click',function(){if(single){S.colorBy=it.k}else{state[it.k]=!state[it.k]}render()});host.appendChild(b)})}
function controls(){
 seg($('#colorby'),[{k:'pillar',n:'Chapter'},{k:'type',n:'Type'},{k:'level',n:'Level'},{k:'status',n:'Status'},{k:'assign',n:'Owner'}],null,true);
 seg($('#f-type'),Object.keys(TYPE).map(function(k){return {k:k,n:TYPE[k].n}}),S.type);
 seg($('#f-level'),Object.keys(LEVEL).map(function(k){return {k:k,n:LEVEL[k].n}}),S.level);
 seg($('#f-path'),['Core','Specialist','Leader'].map(function(k){return {k:k,n:k}}),S.path);
 seg($('#f-status'),Object.keys(STATUS).map(function(k){return {k:k,n:STATUS[k].n}}),S.status)}
function legend(){var items=[];
 if(S.colorBy==='pillar')items=Object.keys(PILLAR).map(function(k){return [PILLAR[k].c,PILLAR[k].n]});
 else if(S.colorBy==='type')items=Object.keys(TYPE).map(function(k){return [TYPE[k].c,TYPE[k].n]});
 else if(S.colorBy==='level')items=Object.keys(LEVEL).map(function(k){return [LEVEL[k].c,LEVEL[k].n]});
 else if(S.colorBy==='status')items=Object.keys(STATUS).slice(0,3).map(function(k){return [STATUS[k].c,STATUS[k].n]}).concat([['#8b8f9c','To merge or elective']]);
 else items=[['#1f6b4a','Someone has it'],['#c3c8d2','Open']];
 $('#legend').innerHTML=items.map(function(i){return '<span><i class="sw" style="background:'+i[0]+'"></i>'+esc(i[1])+'</span>'}).join('')+'<span class="small">Each tile also shows level as bars and owners as initials.</span>'}
function stats(){var ms=T.modules,owned=ms.filter(function(m){return Store.forModule(m.id).length}).length,people={};Store.state.assignments.forEach(function(a){people[a.email]=1});
 var mins=ms.reduce(function(a,m){return a+(m.minutes||0)},0);
 $('#stats').innerHTML=[[ms.length,'topics'],[owned,'with an owner'],[ms.length-owned,'open'],[Object.keys(people).length,'people'],[Math.round(mins/60),'hours of material planned']].map(function(x){return '<div><b>'+x[0]+'</b><span class="small">'+x[1]+'</span></div>'}).join('')}
function user(){var u=Store.state.user,h=$('#user');
 if(u){h.innerHTML='<p>Signed in as <b>'+esc(u.name)+'</b> ('+esc(u.email)+'). <button class="link-btn" id="so" type="button">Sign out</button></p><p class="small">Demo mode: your choices are saved in this browser only. With the real service, every contributor signs in with their own account and the map updates for everyone as people claim topics.</p>';$('#so').addEventListener('click',function(){Store.signOut();render()})}
 else{h.innerHTML='<form id="su" class="signin"><div><label class="label" for="nm">Your name</label><input id="nm" required autocomplete="name"></div><div><label class="label" for="em">Email</label><input id="em" type="email" required autocomplete="email"></div><button class="btn" type="submit">Sign in to claim topics</button></form><p class="small">Demo mode: nothing is sent anywhere. The real service will use accounts people create themselves.</p>';
  $('#su').addEventListener('submit',function(e){e.preventDefault();Store.signIn($('#nm').value.trim(),$('#em').value.trim().toLowerCase());render()})}}
/* ---- map and list ---- */
function pips(m){var n=(LEVEL[m.level]||{pips:0}).pips;return '<span class="pips" aria-label="'+esc((LEVEL[m.level]||{n:''}).n)+'">'+[1,2,3].map(function(i){return '<i'+(i<=n?' class="on"':'')+'></i>'}).join('')+'</span>'}
function owners(m){var as=Store.forModule(m.id),seen={},out=[];as.forEach(function(a){if(!seen[a.email]){seen[a.email]=1;out.push(a)}});return out}
function tile(m){var c=colorOf(m),os=owners(m);
 var b=el('button',{type:'button',class:'tile'+(os.length?' owned':'')+(Store.mine(m.id)?' mine':'')+(m.prototype?' built':''),'data-id':m.id,'aria-label':m.title+', '+(LEVEL[m.level]||{n:''}).n+', '+(os.length?os.length+' people':'open')});
 b.innerHTML='<span class="tbar" style="background:'+c+'"></span><span class="tid">'+(m.prototype?'<em>built</em>':'&nbsp;')+'</span><span class="tt">'+esc(m.title)+'</span><span class="tmeta">'+pips(m)+'<span class="small">'+(m.minutes?m.minutes+' min':'')+'</span></span><span class="tow">'+(os.length?os.slice(0,4).map(function(a){return '<i class="av" title="'+esc(a.name)+'">'+esc(initials(a.name))+'</i>'}).join('')+(os.length>4?'<i class="av">+'+(os.length-4)+'</i>':''):'<span class="small">Open</span>')+'</span>';
 b.addEventListener('click',function(){openMod(m,b)});return b}
function renderMap(){var host=$('#map');host.innerHTML='';var shown=0;
 T.domains.forEach(function(d){var ms=T.modules.filter(function(m){return m.domain===d.id&&match(m)});if(!ms.length)return;shown+=ms.length;
  var sec=el('section',{class:'chapter','aria-label':d.name});var p=PILLAR[d.pillar];
  sec.innerHTML='<h2 class="ch"><span class="sw" style="background:'+p.c+'"></span>'+esc(d.name)+'<span class="small"> '+ms.length+' of '+d.n+'</span></h2>';
  var g=el('div',{class:'tiles'});ms.forEach(function(m){g.appendChild(tile(m))});sec.appendChild(g);host.appendChild(sec)});
 if(!shown)host.innerHTML='<p class="none">No topics match these filters.</p>'}
function renderList(){var host=$('#list');var ms=T.modules.filter(match);
 host.innerHTML='<div class="tablewrap"><table class="tbl"><thead><tr><th>Topic</th><th>Chapter</th><th>Level</th><th>Status</th><th>Minutes</th><th>Owners</th></tr></thead><tbody>'+ms.map(function(m){var os=owners(m);return '<tr data-id="'+esc(m.id)+'" tabindex="0"><td>'+esc(m.title)+'</td><td>'+esc((DOM[m.domain]||{}).name||'')+'</td><td>'+esc((LEVEL[m.level]||{n:''}).n)+'</td><td>'+esc((STATUS[m.status]||{n:m.status}).n)+'</td><td class="tnum">'+(m.minutes||'')+'</td><td>'+(os.length?os.map(function(a){return esc(a.name)}).join(', '):'<span class="small">Open</span>')+'</td></tr>'}).join('')+'</tbody></table></div>';
 $$('tbody tr',host).forEach(function(tr){function go(){var m=T.modules.filter(function(x){return x.id===tr.getAttribute('data-id')})[0];openMod(m,tr)}tr.addEventListener('click',go);tr.addEventListener('keydown',function(e){if(e.key==='Enter')go()})})}
/* ---- detail ---- */
var dlg=$('#drawer');
function openMod(m,trigger){var os=Store.forModule(m.id),u=Store.state.user;
 var mine=os.filter(function(a){return u&&a.email===u.email}).map(function(a){return a.role});
 dlg.innerHTML='<button class="x" type="button" aria-label="Close">&#10005;</button><h2 id="drawer-title">'+esc(m.title)+'</h2><p class="small">'+esc((DOM[m.domain]||{}).name||'')+' &middot; '+esc((LEVEL[m.level]||{n:''}).n)+' &middot; '+esc((STATUS[m.status]||{n:m.status}).n)+(m.minutes?' &middot; about '+m.minutes+' minutes':'')+'</p>'
  +(m.paths&&m.paths.length?'<p class="small">Paths: '+esc(m.paths.join(', '))+'</p>':'')
  +(m.type?'<p class="small">Type: '+esc((TYPE[m.type]||{n:m.type}).n)+'</p>':'')
  +(m.job?'<h3 class="dh">What the learner will be able to do</h3><p>'+esc(m.job)+'</p>':'')
  +(m.units.length?'<h3 class="dh">Subtopics ('+m.units.length+')</h3><ol class="units">'+m.units.map(function(x){return '<li><b>'+esc(x.title)+'</b><span class="small"> '+esc(x.format)+(x.min?' &middot; '+x.min+' min':'')+'</span></li>'}).join('')+'</ol>':'<p class="small">No subtopics drafted yet. An owner would write them.</p>')
  +(m.prereq&&m.prereq.length?'<h3 class="dh">Do these first</h3><ul class="units">'+m.prereq.map(function(c){return '<li><b>'+esc((BYID[c]||{}).title||'')+'</b> <span class="small">'+esc(((DOM[(BYID[c]||{}).domain]||{}).name)||'')+'</span></li>'}).join('')+'</ul>':'')
  +(m.related&&m.related.length?'<p class="small">Related: '+m.related.map(function(c){return esc((BYID[c]||{}).title||'')}).join('; ')+'</p>':'')
  +(m.case_count?'<p class="small">Case seeds linked to this topic: '+m.case_count+' (kept private until rewritten as learner cases)</p>':'')
  +'<h3 class="dh">Who is on this topic</h3>'+(os.length?'<ul class="people">'+os.map(function(a){return '<li><i class="av">'+esc(initials(a.name))+'</i> '+esc(a.name)+' <span class="small">'+esc(ROLES[a.role]||a.role)+'</span></li>'}).join('')+'</ul>':'<p class="small">Nobody yet.</p>')
  +'<div class="claim">'+(u?Object.keys(ROLES).map(function(r){var on=mine.indexOf(r)>=0;return '<button type="button" class="btn sm '+(on?'':'ghost')+'" data-role="'+r+'" aria-pressed="'+on+'">'+(on?'Leave: ':'Take: ')+esc(ROLES[r])+'</button>'}).join(''):'<p class="small">Sign in at the top of the page to take this topic.</p>')+'</div>'
  +(m.prototype?'<p style="margin-top:18px"><a class="btn sm ghost" href="'+esc(m.prototype)+'">Open the draft module</a></p>':'');
 $('.x',dlg).addEventListener('click',function(){dlg.close()});
 $$('.claim [data-role]',dlg).forEach(function(b){b.addEventListener('click',function(){var r=b.getAttribute('data-role');if(b.getAttribute('aria-pressed')==='true')Store.leave(m.id,r);else Store.claim(m.id,r);render();openMod(m,trigger)})});
 dlg._trigger=trigger;if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','')}
if(dlg){dlg.addEventListener('close',function(){if(dlg._trigger&&dlg._trigger.focus)dlg._trigger.focus()});dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()})}
/* ---- wiring ---- */
$('#q').addEventListener('input',function(){S.q=this.value;render()});
$('#f-open').addEventListener('change',function(){S.open=this.checked;render()});$('#f-mine').addEventListener('change',function(){S.mine=this.checked;render()});
function tab(v){S.view=v;$('#v-map').setAttribute('aria-selected',v==='map');$('#v-list').setAttribute('aria-selected',v==='list');$('#map').hidden=v!=='map';$('#list').hidden=v!=='list';render()}
$('#v-map').addEventListener('click',function(){tab('map')});$('#v-list').addEventListener('click',function(){tab('list')});
function render(){controls();legend();stats();user();if(S.view==='map')renderMap();else renderList()}
document.addEventListener('DOMContentLoaded',function(){});
(function(){var t=null;try{t=localStorage.getItem('apiacademy.theme')}catch(e){}if(t)document.documentElement.setAttribute('data-theme',t);var b=$('#theme');if(b)b.addEventListener('click',function(){var cur=document.documentElement.getAttribute('data-theme')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');var n=cur==='dark'?'light':'dark';document.documentElement.setAttribute('data-theme',n);try{localStorage.setItem('apiacademy.theme',n)}catch(e){}})})();
(function(){var h=$('#footbars');if(h)for(var i=0;i<36;i++){var b=document.createElement('i');if(i%5===0||i%7===3)b.className='on';h.appendChild(b)}})();
render();
})();
