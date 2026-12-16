(function(){
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  var intro = document.getElementById('intro');

  /* intro: negro + logo -> aparece el video -> el logo viaja al nav -> al terminar el video funde al color de fondo */
  if(root.classList.contains('vi')){
    var vid=document.querySelector('#vbg video'), stage=document.querySelector('#intro .stage');
    var started=false, fin=false, unlocked=false, skipped=false, tmr=[];
    var later=function(f,ms){ var t=setTimeout(f,ms); tmr.push(t); return t; };
    var unlock=function(){ if(unlocked) return; unlocked=true; root.classList.remove('lock'); };
    var finish=function(){ if(fin) return; fin=true; root.classList.add('fin'); later(function(){ root.classList.add('done'); },1900); };
    var place=function(){
      var nl=document.querySelector('.nav .wrap>a:first-child svg'); if(!nl||!stage) return;
      var sr=stage.getBoundingClientRect(), nr=nl.getBoundingClientRect();
      root.style.setProperty('--dx',(nr.left+nr.width/2-(sr.left+sr.width/2)).toFixed(1)+'px');
      root.style.setProperty('--dy',(nr.top+nr.height/2-(sr.top+sr.height/2)).toFixed(1)+'px');
      root.style.setProperty('--s',(nr.width/sr.width).toFixed(4));
    };
    var go=function(){
      if(started) return; started=true; window.scrollTo({top:0,left:0,behavior:'instant'}); place(); root.classList.add('go');
      later(function(){
        root.classList.add('vplay');
        try{ var p=vid.play(); if(p&&p.catch) p.catch(function(){ later(finish,3500); }); }catch(e){ later(finish,3500); }
      },1000);
      later(unlock,4800);
      later(finish,10500);
    };
    /* si el navegador restaura el scroll tarde (recarga), se vuelve arriba hasta que la intro termine */
    var top0=function(){
      if(unlocked){ clearInterval(pin); window.removeEventListener('scroll',top0); return; }
      if((window.pageYOffset||document.documentElement.scrollTop)>0) window.scrollTo({top:0,left:0,behavior:'instant'});
    };
    var pin=setInterval(top0,60);
    window.addEventListener('scroll',top0,{passive:true});
    window.addEventListener('load',top0);
    window.addEventListener('pageshow',top0);
    var skip=function(){
      if(skipped||unlocked) return; skipped=true;
      tmr.forEach(clearTimeout); started=true; fin=true;
      root.classList.add('skip','go','vplay','fin'); try{ vid.pause(); }catch(e){}
      unlock(); setTimeout(function(){ root.classList.add('done'); },80);
    };
    vid.addEventListener('ended',finish);
    var src=vid.querySelector('source'); if(src) src.addEventListener('error',function(){ later(finish,5200); });
    window.addEventListener('pointerdown',skip,{passive:true});
    window.addEventListener('keydown',function(e){ if(e.key==='Escape'||e.key==='Enter'||e.key===' ') skip(); });
    go(); /* el primer segundo es solo el logo sobre negro: no hay que esperar al video */
  }

  /* cómo funciona: las animaciones corren solo a la vista + inclinación suave y luz con el mouse */
  (function(){
    var vz=[].slice.call(document.querySelectorAll('.viz')); if(!vz.length) return;
    root.classList.add('jsv');
    if('IntersectionObserver' in window){
      var io=new IntersectionObserver(function(en){ en.forEach(function(e){ e.target.classList.toggle('on',e.isIntersecting); }); },{threshold:.25});
      vz.forEach(function(v){ io.observe(v); });
    } else vz.forEach(function(v){ v.classList.add('on'); });
    if(RM) return;
    vz.forEach(function(v){
      v.addEventListener('pointermove',function(e){
        var r=v.getBoundingClientRect(), x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
        v.style.setProperty('--ry',((x-.5)*5).toFixed(2)+'deg'); v.style.setProperty('--rx',(-(y-.5)*4).toFixed(2)+'deg');
        v.style.setProperty('--px',(x*100).toFixed(1)+'%'); v.style.setProperty('--py',(y*100).toFixed(1)+'%');
      });
      v.addEventListener('pointerleave',function(){ v.style.setProperty('--rx','0deg'); v.style.setProperty('--ry','0deg'); });
    });
  })();

  /* puntero global, suavizado */
  var P={x:-9999,y:-9999,nx:0,ny:0};
  window.addEventListener('pointermove', function(e){ P.x=e.clientX; P.y=e.clientY; P.nx=e.clientX/innerWidth*2-1; P.ny=e.clientY/innerHeight*2-1; }, {passive:true});

  /* foco de luz: --mx / --my por sección */
  var spots=[].slice.call(document.querySelectorAll('[data-spot]'));
  function updateSpots(){
    spots.forEach(function(s){
      var r=s.getBoundingClientRect();
      if(r.bottom<0||r.top>innerHeight) return;
      s.style.setProperty('--mx',(P.x-r.left)+'px'); s.style.setProperty('--my',(P.y-r.top)+'px');
    });
  }
  /* tarjetas de precios: brillo que sigue al cursor */
  var cards=[].slice.call(document.querySelectorAll('[data-card]'));
  cards.forEach(function(c){ c.addEventListener('pointermove', function(e){ var r=c.getBoundingClientRect(); c.style.setProperty('--mx',(e.clientX-r.left)+'px'); c.style.setProperty('--my',(e.clientY-r.top)+'px'); }); });

  /* paralaje por sección */
  var parEls=[].slice.call(document.querySelectorAll('[data-par]'));
  var cur=new Map();
  function updatePar(){
    parEls.forEach(function(el){
      var host=el.closest('[data-par-root]'); if(!host) return;
      var r=host.getBoundingClientRect(); if(r.bottom<0||r.top>innerHeight) return;
      var d=parseFloat(el.getAttribute('data-par'));
      var tx=(P.nx)*d, ty=((P.y-(r.top+r.height/2))/(r.height/2||1))*d*0.6;
      if(P.x<-9000){tx=0;ty=0;}
      var c=cur.get(el)||{x:0,y:0}; c.x+=(tx-c.x)*0.08; c.y+=(ty-c.y)*0.08; cur.set(el,c);
      el.style.transform='translate3d('+c.x.toFixed(2)+'px,'+c.y.toFixed(2)+'px,0)';
    });
  }
  /* ráfaga de la bengala en el cierre */
  var burst=document.getElementById('burst'), burstHost=document.getElementById('demo'), bAng=0, bTarget=0;
  function updateBurst(){
    var r=burstHost.getBoundingClientRect(); if(r.bottom<0||r.top>innerHeight) return;
    bTarget = P.nx*14 + (r.top<innerHeight? (-r.top/innerHeight)*40:0);
    bAng += (bTarget-bAng)*0.06;
    var s=1+Math.abs(P.ny)*0.04;
    burst.style.transition='none';
    burst.style.transform='translate(450px,450px) rotate('+bAng.toFixed(2)+'deg) scale('+s.toFixed(3)+')';
  }

  /* botones magnéticos */
  var mags=[].slice.call(document.querySelectorAll('[data-mag]'));
  mags.forEach(function(m){ m.style.transition='transform .25s ease-out, background .15s, box-shadow .2s, border-color .15s'; });
  function updateMag(){
    mags.forEach(function(m){
      var r=m.getBoundingClientRect(); var cx=r.left+r.width/2, cy=r.top+r.height/2;
      var dx=P.x-cx, dy=P.y-cy, d=Math.hypot(dx,dy), R=r.width/2+70;
      if(d<R){ m.style.transform='translate('+(dx*0.22).toFixed(1)+'px,'+(dy*0.3).toFixed(1)+'px)'; }
      else if(m.style.transform){ m.style.transform=''; }
    });
  }

  /* inclinación 3D de la tarjeta */
  var tilt=document.getElementById('tilt'), tx=0,ty=0;
  function updateTilt(){
    if(!tilt) return;
    var r=tilt.getBoundingClientRect(); if(r.bottom<0||r.top>innerHeight) return;
    var nx=(P.x-(r.left+r.width/2))/(innerWidth/2), ny=(P.y-(r.top+r.height/2))/(innerHeight/2);
    if(P.x<-9000){nx=0;ny=0;}
    nx=Math.max(-1,Math.min(1,nx)); ny=Math.max(-1,Math.min(1,ny));
    tilt.style.transform='rotateY('+(nx*9).toFixed(2)+'deg) rotateX('+(-ny*7).toFixed(2)+'deg)';
  }

  /* líneas de voz: se calculan en la GPU (WebGL); canvas 2D solo como respaldo */
  function glLines(canvas, N){
    var gl=canvas.getContext('webgl',{premultipliedAlpha:true,antialias:false,depth:false,stencil:false,failIfMajorPerformanceCaveat:true});
    if(!gl) return null;
    var hp=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT); if(!hp||!hp.precision) return null;
    var vs=[
      'precision highp float;',
      'attribute vec3 p;',
      'uniform vec2 size,mouse; uniform float T,N,dpr,on;',
      'varying float vd,vf,va;',
      'vec2 pt(float x,float i){',
      '  float k=i/(N-1.), by=size.y*(.1+.82*k), q=(x-size.x*.72)/(size.x*.34);',
      '  float env=.35+.65*exp(-q*q);',
      '  float a=sin(x*.0042+T*.55+i*.32)*16.+sin(x*.0115-T*.85+i*.17)*9.+sin(x*.027+T*1.3+i*.5)*3.2;',
      '  float y=by+a*env*(.5+.8*sin(k*3.14159265)), f=0.;',
      '  if(on>.5){ vec2 d=vec2(x,y)-mouse; f=exp(-dot(d,d)/57800.); y+=(d.y>=0.?1.:-1.)*f*46.*min(1.,abs(d.y)/60.+.25); }',
      '  return vec2(y,f);',
      '}',
      'void main(){',
      '  vec2 c=pt(p.x,p.y);',
      '  vec2 t=normalize(vec2(24.,pt(p.x+12.,p.y).x-pt(p.x-12.,p.y).x));',
      '  float w=1.8;',
      '  vec2 pos=vec2(p.x,c.x)+vec2(-t.y,t.x)*p.z*w;',
      '  vd=p.z*w*dpr; vf=c.y; va=mod(p.y,6.)<.5?.2:.1;',
      '  gl_Position=vec4(pos.x/size.x*2.-1.,1.-pos.y/size.y*2.,0.,1.);',
      '}'].join('\n');
    var fs=[
      'precision highp float;',
      'uniform float dpr;',
      'varying float vd,vf,va;',
      'void main(){',
      '  float d=abs(vd);',
      '  float a=va*clamp(.5*dpr+.5-d,0.,1.);',
      '  float g=smoothstep(.12,.95,vf);',
      '  float h=g*.8*clamp(mix(.5,.65,g)*dpr+.5-d,0.,1.);',
      '  gl_FragColor=vec4(h+a*(1.-h));',
      '}'].join('\n');
    function sh(type,src){ var s=gl.createShader(type); gl.shaderSource(s,src); gl.compileShader(s); return s; }
    var pr=gl.createProgram();
    gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs)); gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs)); gl.linkProgram(pr);
    if(!gl.getProgramParameter(pr,gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    var U={}; ['size','mouse','T','N','dpr','on'].forEach(function(n){ U[n]=gl.getUniformLocation(pr,n); });
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
    var loc=gl.getAttribLocation(pr,'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc,3,gl.FLOAT,false,0,0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    var count=0;
    return {
      size:function(W,H,dpr){
        var step=Math.max(12,Math.ceil((W+40)*N*2/65000)), cols=Math.ceil((W+40)/step)+1, v=[], ix=[];
        for(var i=0;i<N;i++) for(var c=0;c<cols;c++){
          var b=(i*cols+c)*2; v.push(-20+c*step,i,-1, -20+c*step,i,1);
          if(c<cols-1) ix.push(b,b+1,b+2, b+1,b+3,b+2);
        }
        gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);
        count=ix.length;
        gl.viewport(0,0,canvas.width,canvas.height);
        gl.uniform2f(U.size,W,H); gl.uniform1f(U.N,N); gl.uniform1f(U.dpr,dpr);
      },
      draw:function(T,x,y){
        gl.uniform1f(U.T,T); gl.uniform2f(U.mouse,x,y); gl.uniform1f(U.on,x>-9000?1:0);
        gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0);
      }
    };
  }
  function Field(canvas, N){
    var host=canvas.parentElement, W=0,H=0,dpr=1, ctx=null;
    var gpu=RM?null:glLines(canvas,N);
    if(!gpu) ctx=canvas.getContext('2d');
    var m={x:-9999,y:-9999,sx:-9999,sy:-9999,on:false}, vis=true, raf=0;
    function size(){
      dpr=Math.min(devicePixelRatio||1,2); W=host.clientWidth; H=host.clientHeight; canvas.width=W*dpr; canvas.height=H*dpr;
      if(gpu) gpu.size(W,H,dpr); else if(ctx) ctx.setTransform(dpr,0,0,dpr,0,0);
      if(RM) draw2d(2);
    }
    function draw2d(T){
      if(!ctx) return;
      ctx.clearRect(0,0,W,H);
      var top=H*0.1, span=H*0.82, step=12, R=170;
      for(var i=0;i<N;i++){
        var k=i/(N-1), by=top+span*k, pts=[];
        for(var x=-20;x<=W+20;x+=step){
          var env=0.35+0.65*Math.exp(-Math.pow((x-W*0.72)/(W*0.34),2));
          var a=Math.sin(x*0.0042+T*0.55+i*0.32)*16+Math.sin(x*0.0115-T*0.85+i*0.17)*9+Math.sin(x*0.027+T*1.3+i*0.5)*3.2;
          var y=by+a*env*(0.5+0.8*Math.sin(k*Math.PI));
          var f=0, dx=x-m.sx, dy=y-m.sy;
          if(m.sx>-9000){ f=Math.exp(-(dx*dx+dy*dy)/(2*R*R)); y+=(dy>=0?1:-1)*f*46*Math.min(1,Math.abs(dy)/60+.25); }
          pts.push(x,y,f);
        }
        ctx.beginPath(); for(var j=0;j<pts.length;j+=3){ j? ctx.lineTo(pts[j],pts[j+1]) : ctx.moveTo(pts[j],pts[j+1]); }
        ctx.strokeStyle=(i%6===0)?'rgba(255,255,255,.2)':'rgba(255,255,255,.1)'; ctx.lineWidth=1; ctx.stroke();
        if(m.sx>-9000){
          var lo=-1, hi=-1;
          for(var j2=0;j2<pts.length;j2+=3){ if(pts[j2+2]>0.12){ if(lo<0) lo=j2; hi=j2; } }
          if(hi>lo){
            var x0=pts[lo], x1=pts[hi], gr=ctx.createLinearGradient(x0,0,x1,0);
            ctx.beginPath();
            for(var j3=lo;j3<=hi;j3+=3){
              var u=Math.min(1,Math.max(0,(pts[j3+2]-.12)/.83)); u=u*u*(3-2*u);
              gr.addColorStop((pts[j3]-x0)/(x1-x0),'rgba(255,255,255,'+(u*.8).toFixed(3)+')');
              j3===lo? ctx.moveTo(pts[j3],pts[j3+1]) : ctx.lineTo(pts[j3],pts[j3+1]);
            }
            ctx.strokeStyle=gr; ctx.lineWidth=1.3; ctx.stroke();
          }
        }
      }
    }
    size(); addEventListener('resize', size);
    canvas.addEventListener('webglcontextlost',function(e){ e.preventDefault(); gpu=null; });
    canvas.addEventListener('webglcontextrestored',function(){ gpu=glLines(canvas,N); size(); });
    if(RM) return;
    host.addEventListener('pointermove', function(e){
      var r=host.getBoundingClientRect(); var x=e.clientX-r.left, y=e.clientY-r.top;
      if(!m.on){m.sx=x;m.sy=y;} m.x=x; m.y=y; m.on=true;
    });
    host.addEventListener('pointerleave', function(){ m.on=false; });
    function frame(t){
      if(!vis){ raf=0; return; }
      raf=requestAnimationFrame(frame);
      /* durante la intro las líneas están en opacity 0 */
      if(root.classList.contains('vi')&&!root.classList.contains('fin')) return;
      if(m.on){ m.sx+=(m.x-m.sx)*0.16; m.sy+=(m.y-m.sy)*0.16; } else { m.sx+=(-9999-m.sx)*0.02; }
      if(gpu) gpu.draw(t/1000,m.sx,m.sy); else draw2d(t/1000);
    }
    new IntersectionObserver(function(en){ vis=en[0].isIntersecting; if(vis&&!raf) raf=requestAnimationFrame(frame); }).observe(host);
    raf=requestAnimationFrame(frame);
  }
  Field(document.getElementById('lines'),42);

  /* un solo bucle para el resto */
  if(!RM){
    var until=0, running=false;
    var loop=function(t){
      updateSpots(); updatePar(); updateBurst(); updateMag(); updateTilt();
      if(t<until) requestAnimationFrame(loop); else running=false;
    };
    var wake=function(){ until=performance.now()+1500; if(!running){ running=true; requestAnimationFrame(loop); } };
    ['pointermove','scroll','resize'].forEach(function(ev){ window.addEventListener(ev,wake,{passive:true}); });
    wake();
  }

  /* formulario en dos pasos */
  var form=document.getElementById('demoform'), after=document.getElementById('after'), em=document.getElementById('email'), nm=document.getElementById('nm');
  var st1=document.getElementById('st1'), st2=document.getElementById('st2'), p2=document.getElementById('p2');
  var base=after.innerHTML, dlg=document.getElementById('demoModal');
  function goStep(n){ st1.hidden=n!==1; st2.hidden=n!==2; p2.classList.toggle('on',n===2); if(dlg&&dlg.open){ (n===1?nm:st2.querySelector('input')).focus(); } }
  document.getElementById('next').addEventListener('click', function(){
    if(!nm.value.trim()){ after.textContent='Escribe tu nombre para continuar.'; nm.focus(); return; }
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em.value.trim())){ after.textContent='Escribe un correo de trabajo válido, por ejemplo nombre@banco.com.do.'; em.focus(); return; }
    after.innerHTML=base; goStep(2);
  });
  document.getElementById('back').addEventListener('click', function(){ goStep(1); });
  form.addEventListener('submit', function(e){
    e.preventDefault();
    if(!st1.hidden){ document.getElementById('next').click(); return; }
    var btn=form.querySelector('[type=submit]'); if(btn.disabled) return;
    var data=new FormData(form);
    data.append('_subject','Solicitud de demostración desde bengala.ai');
    btn.disabled=true; after.textContent='Enviando tu solicitud…';
    fetch('https://formspree.io/f/mqpaorpv',{method:'POST',body:data,headers:{Accept:'application/json'}})
      .then(function(r){ if(!r.ok) throw new Error(r.status); form.reset(); goStep(1); after.textContent='Gracias. Recibimos tu solicitud y te escribimos en menos de un día hábil.'; })
      .catch(function(){ after.textContent='No pudimos enviar tu solicitud. Intenta de nuevo o escríbenos a hola@bengala.ai.'; })
      .finally(function(){ btn.disabled=false; });
  });
  /* integraciones: más lento al pasar el mouse */
  (function(){
    var lm=document.querySelector('#integraciones .lmarq'), tr=document.querySelector('#integraciones .ltrack');
    if(!lm||!tr||!tr.getAnimations) return;
    var rate=1,target=1,on=false;
    function tick(){
      var a=tr.getAnimations()[0];
      if(a&&Math.abs(rate-target)>.002){ rate+=(target-rate)*.08; a.playbackRate=rate; requestAnimationFrame(tick); } else on=false;
    }
    function to(v){ target=v; if(!on){ on=true; requestAnimationFrame(tick); } }
    lm.addEventListener('mouseenter',function(){to(.2);});
    lm.addEventListener('mouseleave',function(){to(1);});
  })();
  /* nav: más sólida al hacer scroll */
  (function(){ var nv=document.querySelector('.nav'); if(!nv) return; var hero=document.getElementById('hero'); var f=function(){ var b=hero?hero.getBoundingClientRect().bottom:0; nv.classList.toggle('scrolled',hero?b<=nv.offsetHeight:(window.pageYOffset||0)>24); }; f(); window.addEventListener('scroll',f,{passive:true}); })();
  /* menú de industrias (también al tocar) */
  (function(){
    var dd=document.querySelector('.nav .dd'); if(!dd) return; var bt=dd.querySelector('button');
    bt.addEventListener('click',function(e){ e.stopPropagation(); var o=dd.classList.toggle('open'); bt.setAttribute('aria-expanded',o); });
    document.addEventListener('click',function(){ dd.classList.remove('open'); bt.setAttribute('aria-expanded','false'); });
    document.addEventListener('keydown',function(e){ if(e.key==='Escape'){ dd.classList.remove('open'); bt.setAttribute('aria-expanded','false'); } });
  })();

  /* preguntas: una abierta a la vez, con apertura y cierre animados */
  (function(){
    var items=[].slice.call(document.querySelectorAll('.faq details'));
    var anims=new Map();
    function toggle(d,open){
      var from=d.getBoundingClientRect().height;
      var prev=anims.get(d); if(prev) prev.cancel();
      if(open) d.open=true;
      d.classList.toggle('closing',!open);
      var cs=getComputedStyle(d);
      var closed=d.querySelector('summary').offsetHeight+parseFloat(cs.borderTopWidth)+parseFloat(cs.borderBottomWidth);
      var to=open?d.getBoundingClientRect().height:closed;
      var done=function(){ anims.delete(d); d.open=open; d.classList.remove('closing'); };
      if(RM||!d.animate){ done(); return; }
      var a=d.animate({height:[from+'px',to+'px']},{duration:380,easing:'cubic-bezier(.22,1,.36,1)'});
      anims.set(d,a); a.onfinish=done;
    }
    items.forEach(function(d){
      d.querySelector('summary').addEventListener('click',function(e){
        e.preventDefault();
        var open=!d.open||d.classList.contains('closing');
        if(open) items.forEach(function(o){ if(o!==d&&o.open&&!o.classList.contains('closing')) toggle(o,false); });
        toggle(d,open);
      });
    });
  })();

  /* modal de demo */
  function openDemo(e){ if(e) e.preventDefault(); if(dlg.open) return; goStep(1); after.innerHTML=base; form.reset(); if(dlg.showModal) dlg.showModal(); else dlg.setAttribute('open',''); root.classList.add('mopen'); setTimeout(function(){ nm.focus(); },60); }
  function closeDemo(){ if(dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
  dlg.addEventListener('close', function(){ root.classList.remove('mopen'); });
  dlg.addEventListener('click', function(e){ if(e.target===dlg) closeDemo(); });
  document.getElementById('mclose').addEventListener('click', closeDemo);
  [].slice.call(document.querySelectorAll('a[href="#demo"]')).forEach(function(a){ a.addEventListener('click', openDemo); });
})();
