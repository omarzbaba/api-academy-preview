/* API Academy scenes: one generative WebGL scene per page, matched to its content.
   streams = a specimen's path through the lab systems; converge = data fibres into the LIS;
   layers = LIS and EHR as two planes exchanging data; gates = validation gates in depth.
   Honours reduced motion (one still frame), pauses off-screen, caps pixel ratio. */
(function(){
'use strict';
if(!window.THREE)return;
var T=THREE;
var STEEL=0x8eb0ca,PALE=0xdbe6ef,BRICK=0xe0666a,DEEP=0x061030;
var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
function glowTex(){var c=document.createElement('canvas');c.width=c.height=64;var g=c.getContext('2d');var r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)}
var TEX=glowTex();
function rnd(a,b){return a+Math.random()*(b-a)}
function line(pts,color,op){var g=new T.BufferGeometry().setFromPoints(pts);return new T.Line(g,new T.LineBasicMaterial({color:color,transparent:true,opacity:op,blending:T.AdditiveBlending,depthWrite:false}))}
function particles(n,size){var g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3),3));
 var m=new T.PointsMaterial({size:size,map:TEX,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,sizeAttenuation:true});return new T.Points(g,m)}
function setCol(p,i,hex){var c=new T.Color(hex);var a=p.geometry.attributes.color.array;a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}
function node(r,color){var g=new T.Group();var m=new T.Mesh(new T.IcosahedronGeometry(r,1),new T.MeshBasicMaterial({color:color||PALE,wireframe:true,transparent:true,opacity:.75}));g.add(m);
 var s=new T.Sprite(new T.SpriteMaterial({map:TEX,color:STEEL,transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false}));s.scale.set(r*5,r*5,1);g.add(s);g.userData={m:m,s:s};return g}
function fibre(a,b,bend){var mid=a.clone().lerp(b,.5);mid.add(new T.Vector3(rnd(-bend,bend),rnd(-bend,bend),rnd(-bend,bend)));return new T.CatmullRomCurve3([a,mid,b])}

var B={};
/* the specimen's path: stations along an S-curve with bundles of data fibres */
B.streams=function(root,ctx){
 var st=[];for(var i=0;i<7;i++)st.push(new T.Vector3(-7+i*14/6,Math.sin(i*.95)*1.2,Math.cos(i*.7)*1.8));
 var main=new T.CatmullRomCurve3(st);var curves=[main];
 root.add(line(main.getPoints(160),PALE,.55));
 var nf=ctx.mobile?18:34;for(var k=0;k<nf;k++){var pts=main.getPoints(40).map(function(p,i){var f=Math.sin(i/40*Math.PI);return p.clone().add(new T.Vector3(rnd(-.9,.9)*f+Math.sin(i*.3+k)*.15,rnd(-1.2,1.2)*f,rnd(-1.8,1.8)*f))});
  var c=new T.CatmullRomCurve3(pts);curves.push(c);root.add(line(c.getPoints(100),STEEL,.16))}
 var nodes=st.map(function(p,i){var n=node(i===4?.55:.34);n.position.copy(p);root.add(n);return n});
 var per=ctx.mobile?14:26,N=curves.length*per,P=particles(N,ctx.mobile?.16:.13);root.add(P);
 var s=[];for(var i2=0;i2<N;i2++){s.push({c:curves[i2%curves.length],t:Math.random(),v:rnd(.03,.09)});setCol(P,i2,i2%13===0?BRICK:(i2%3?PALE:STEEL))}
 ctx.cam.position.set(0,.4,11.5);
 return function(t,dt,sc){for(var i=0;i<N;i++){var q=s[i];q.t=((q.t+q.v*dt)%1+1)%1;var p=q.c.getPoint(q.t),a=P.geometry.attributes.position.array;a[i*3]=p.x;a[i*3+1]=p.y;a[i*3+2]=p.z}
  P.geometry.attributes.position.needsUpdate=true;P.geometry.attributes.color.needsUpdate=true;
  nodes.forEach(function(n,i){n.userData.m.rotation.y=t*.4+i;n.userData.m.rotation.x=t*.25;var pu=1+.12*Math.sin(t*2+i);n.userData.s.scale.setScalar((i===4?.55:.34)*5*pu)})}};

/* many sources converge on the LIS and fan out to the places results go */
B.converge=function(root,ctx){
 var centre=new T.Vector3(0,0,0);var curves=[];var nin=ctx.mobile?14:26,nout=ctx.mobile?10:18;
 for(var i=0;i<nin;i++){var a=new T.Vector3(-9,rnd(-3.6,3.6),rnd(-4,3));var c=fibre(a,centre.clone().add(new T.Vector3(rnd(-.15,.15),rnd(-.15,.15),rnd(-.15,.15))),2);curves.push(c);root.add(line(c.getPoints(90),STEEL,.2))}
 var targets=[];for(var j=0;j<4;j++){var tp=new T.Vector3(8.5,[2.2,.7,-.9,-2.4][j],rnd(-2,2));targets.push(tp);var n=node(.26);n.position.copy(tp);root.add(n)}
 for(var j2=0;j2<nout;j2++){var c2=fibre(centre.clone(),targets[j2%4].clone().add(new T.Vector3(rnd(-.2,.2),rnd(-.2,.2),rnd(-.3,.3))),2);curves.push(c2);root.add(line(c2.getPoints(90),PALE,.22))}
 var core=node(1.0);root.add(core);var ring=new T.Mesh(new T.TorusGeometry(1.6,.012,8,120),new T.MeshBasicMaterial({color:PALE,transparent:true,opacity:.5}));ring.rotation.x=Math.PI/2.4;root.add(ring);
 var per=ctx.mobile?14:24,N=curves.length*per,P=particles(N,ctx.mobile?.16:.13);root.add(P);var s=[];
 for(var k=0;k<N;k++){s.push({c:curves[k%curves.length],t:Math.random(),v:rnd(.05,.12)});setCol(P,k,k%11===0?BRICK:(k%3?PALE:STEEL))}
 ctx.cam.position.set(0,0,12.5);
 return function(t,dt){for(var i=0;i<N;i++){var q=s[i];q.t=((q.t+q.v*dt)%1+1)%1;var p=q.c.getPoint(q.t),a=P.geometry.attributes.position.array;a[i*3]=p.x;a[i*3+1]=p.y;a[i*3+2]=p.z}
  P.geometry.attributes.position.needsUpdate=true;core.userData.m.rotation.y=t*.35;core.userData.m.rotation.z=t*.2;core.userData.s.scale.setScalar(5*(1+.08*Math.sin(t*2)));ring.rotation.z=t*.3}};

/* LIS and EHR: two planes, data exchanged through ports, documents resting on the record */
B.layers=function(root,ctx){
 function grid(y,color,op){var pts=[],n=26,h=7;for(var i=0;i<=n;i++){var x=-h+i*2*h/n;pts.push(new T.Vector3(x,y,-h),new T.Vector3(x,y,h),new T.Vector3(-h,y,x),new T.Vector3(h,y,x))}
  var g=new T.BufferGeometry().setFromPoints(pts);return new T.LineSegments(g,new T.LineBasicMaterial({color:color,transparent:true,opacity:op,blending:T.AdditiveBlending,depthWrite:false}))}
 root.add(grid(-1.7,STEEL,.28));root.add(grid(1.7,PALE,.22));
 var rows=ctx.mobile?160:320,D=particles(rows,.11);root.add(D);
 for(var i=0;i<rows;i++){var a=D.geometry.attributes.position.array;a[i*3]=-6+(i%20)*.64;a[i*3+1]=-1.7;a[i*3+2]=-5+Math.floor(i/20)*.64;setCol(D,i,i%17===0?BRICK:STEEL)}
 D.geometry.attributes.position.needsUpdate=true;
 var docs=[];for(var d=0;d<(ctx.mobile?8:14);d++){var m=new T.Mesh(new T.PlaneGeometry(.7,.9),new T.MeshBasicMaterial({color:PALE,transparent:true,opacity:.1,side:T.DoubleSide,depthWrite:false}));
  var e=new T.LineSegments(new T.EdgesGeometry(m.geometry),new T.LineBasicMaterial({color:PALE,transparent:true,opacity:.7}));m.add(e);m.rotation.x=-Math.PI/2;m.position.set(rnd(-5.5,5.5),1.7+.02,rnd(-5,5));m.userData={vx:rnd(-.12,.12),vz:rnd(-.12,.12),r:rnd(-.2,.2)};root.add(m);docs.push(m)}
 var ports=[];for(var p=0;p<6;p++)ports.push([-4.5+p*1.8+rnd(-.3,.3),rnd(-3.5,3.5)]);
 var per=ctx.mobile?10:18,N=ports.length*per,P=particles(N,ctx.mobile?.16:.13);root.add(P);var s=[];
 ports.forEach(function(pt,i){var l=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(pt[0],-1.7,pt[1]),new T.Vector3(pt[0],1.7,pt[1])]),new T.LineBasicMaterial({color:PALE,transparent:true,opacity:.3,blending:T.AdditiveBlending,depthWrite:false}));root.add(l)});
 for(var k=0;k<N;k++){s.push({p:ports[k%ports.length],t:Math.random(),v:rnd(.12,.3),dir:k%2?1:-1});setCol(P,k,k%9===0?BRICK:PALE)}
 root.rotation.x=.38;ctx.cam.position.set(0,1.2,13);
 return function(t,dt){for(var i=0;i<N;i++){var q=s[i];q.t=(q.t+q.v*dt)%1;var u=q.dir>0?q.t:1-q.t,a=P.geometry.attributes.position.array;a[i*3]=q.p[0]+Math.sin(t*1.5+i)*.05;a[i*3+1]=-1.7+u*3.4;a[i*3+2]=q.p[1]}
  P.geometry.attributes.position.needsUpdate=true;docs.forEach(function(m){m.position.x+=m.userData.vx*dt;m.position.z+=m.userData.vz*dt;m.rotation.z+=m.userData.r*dt;if(Math.abs(m.position.x)>6)m.userData.vx*=-1;if(Math.abs(m.position.z)>5.5)m.userData.vz*=-1});root.rotation.y=Math.sin(t*.08)*.5}};

/* validation gates receding in depth; some results fail a gate and drop out */
B.gates=function(root,ctx){
 var n=8,gates=[];for(var i=0;i<n;i++){var g=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(5.6,3.4,.08)),new T.LineBasicMaterial({color:i===4?BRICK:(i%2?PALE:STEEL),transparent:true,opacity:i===4?.9:.55,blending:T.AdditiveBlending,depthWrite:false}));g.position.z=-i*3.4;root.add(g);gates.push(g);
  var s=new T.Sprite(new T.SpriteMaterial({map:TEX,color:i===4?BRICK:STEEL,transparent:true,opacity:.35,blending:T.AdditiveBlending,depthWrite:false}));s.scale.set(7,5,1);s.position.copy(g.position);root.add(s)}
 var N=ctx.mobile?260:520,P=particles(N,ctx.mobile?.14:.11);root.add(P);var s2=[];
 for(var k=0;k<N;k++){s2.push({x:rnd(-2.5,2.5),y:rnd(-1.5,1.5),z:rnd(-n*3.4,2),v:rnd(1.6,3.2),fail:Math.random()<.28,fx:0,fy:0,dead:0});setCol(P,k,PALE)}
 var zFail=-4*3.4;
 ctx.cam.position.set(0,.2,7);
 return function(t,dt){var a=P.geometry.attributes.position.array;for(var i=0;i<N;i++){var q=s2[i];q.z-=q.v*dt;
   if(q.fail&&q.z<zFail&&!q.dead){q.dead=1;q.fx=rnd(-1.4,1.4);q.fy=rnd(-2.2,-.8)}
   if(q.dead){q.y+=(q.fy*dt)*1.2;q.x+=q.fx*dt*.4;setCol(P,i,BRICK)}
   if(q.z<-n*3.4-1||q.y<-3.2){q.z=2;q.x=rnd(-2.5,2.5);q.y=rnd(-1.5,1.5);q.dead=0;setCol(P,i,PALE)}
   a[i*3]=q.x;a[i*3+1]=q.y;a[i*3+2]=q.z}
  P.geometry.attributes.position.needsUpdate=true;P.geometry.attributes.color.needsUpdate=true}};

function start(canvas){
 var kind=canvas.getAttribute('data-scene');if(!B[kind])return;
 var host=canvas.parentElement,mobile=innerWidth<700;
 var r;try{r=new T.WebGLRenderer({canvas:canvas,antialias:!mobile,alpha:true,powerPreference:'low-power'})}catch(e){return}
 r.setPixelRatio(Math.min(devicePixelRatio||1,mobile?1.5:2));r.setClearColor(0x000000,0);
 var scene=new T.Scene();scene.fog=new T.FogExp2(DEEP,.035);
 var cam=new T.PerspectiveCamera(46,1,.1,200),root=new T.Group();scene.add(root);
 var tick=B[kind](root,{cam:cam,mobile:mobile});
 var px=0,py=0,tx=0,ty=0,sc=0,vis=true,last=performance.now(),t0=0;
 function size(){var w=host.clientWidth,h=host.clientHeight;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
 function place(){root.position.x=Math.max(0,Math.min(3.4,(cam.aspect-1.1)*2.4))}
 size();place();addEventListener('resize',function(){size();place()});
 host.addEventListener('pointermove',function(e){var b=host.getBoundingClientRect();tx=((e.clientX-b.left)/b.width-.5);ty=((e.clientY-b.top)/b.height-.5)});
 function frame(now){var dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;t0+=dt;
  var b=host.getBoundingClientRect();sc=Math.max(0,Math.min(1,-b.top/Math.max(1,b.height)));
  px+=(tx-px)*.05;py+=(ty-py)*.05;
  var base=kind==='gates'?0:0;
  root.rotation.y=(kind==='layers'?root.rotation.y:0)+0;if(kind!=='layers')root.rotation.y=px*.35+sc*.5+Math.sin(t0*.12)*.08;
  root.rotation.x=(kind==='layers'?.38:0)+py*.18;
  if(kind==='gates'){cam.position.z=7-sc*6;cam.position.x=px*.8;cam.position.y=.2-py*.6}else{cam.position.x+=((px*1.2)-cam.position.x)*.05;cam.position.y+=(((kind==='layers'?1.2:.4)-py*.9)-cam.position.y)*.05}
  cam.lookAt(0,0,kind==='gates'?-8:0);
  tick(t0,reduce?0:dt,sc);r.render(scene,cam)}
 if(reduce){frame(performance.now());tick(2.4,.9,0);r.render(scene,cam);return}
 var raf=0;function loop(now){raf=requestAnimationFrame(loop);frame(now)}
 var io=new IntersectionObserver(function(es){vis=es[0].isIntersecting;if(vis){last=performance.now();if(!raf)raf=requestAnimationFrame(loop)}else{cancelAnimationFrame(raf);raf=0}},{threshold:0});io.observe(host);
 document.addEventListener('visibilitychange',function(){if(document.hidden){cancelAnimationFrame(raf);raf=0}else if(vis&&!raf){last=performance.now();raf=requestAnimationFrame(loop)}});
}
document.querySelectorAll('canvas.scene[data-scene]').forEach(start);
})();
