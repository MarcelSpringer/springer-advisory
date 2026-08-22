/* Springer Advisory — site behaviour. No third-party code, no tracking. */
(function(){
  document.body.classList.add('js');

  var bar=document.querySelector('[data-progress]');
  if(bar){addEventListener('scroll',function(){var h=document.documentElement,
    p=h.scrollTop/(h.scrollHeight-h.clientHeight||1);
    bar.style.transform='scaleX('+p+')';},{passive:true});}

  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){
      if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.12});
    document.querySelectorAll('[data-reveal]').forEach(function(el){io.observe(el);});
  }else{
    document.querySelectorAll('[data-reveal]').forEach(function(el){el.classList.add('in');});
  }

  /* header inverts while it sits over the dark hero */
  var head=document.querySelector('header.top'), hero=document.querySelector('.hero-dark');
  if(head&&hero){
    var syncHead=function(){
      var b=hero.getBoundingClientRect();
      head.classList.toggle('over-hero', b.bottom > head.offsetHeight + 8);
    };
    syncHead(); addEventListener('scroll',syncHead,{passive:true}); addEventListener('resize',syncHead);
  }

  /* hero parallax — a few pixels, pointer only */
  var glow=document.querySelector('.hero-glow'),
      top=document.querySelector('.hero-top');
  if(top&&window.matchMedia('(pointer:fine)').matches&&
     !window.matchMedia('(prefers-reduced-motion:reduce)').matches){
    top.addEventListener('mousemove',function(e){
      var r=top.getBoundingClientRect(),
          x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
      if(glow)glow.style.transform='translate3d('+(x*46)+'px,'+(y*34)+'px,0)';
    });
    top.addEventListener('mouseleave',function(){
      if(glow)glow.style.transform='';
    });
  }

  /* services register */
  var tabs=[].slice.call(document.querySelectorAll('.reg-tab'));
  if(tabs.length){
    var panels=[].slice.call(document.querySelectorAll('.reg-panel'));
    var show=function(i){
      tabs.forEach(function(t,j){t.setAttribute('aria-selected', j===i?'true':'false');});
      panels.forEach(function(p,j){
        if(j===i){p.removeAttribute('hidden');} else {p.setAttribute('hidden','');}
      });
    };
    tabs.forEach(function(t,i){
      t.addEventListener('click',function(){show(i);});
      t.addEventListener('keydown',function(e){
        if(e.key==='ArrowDown'||e.key==='ArrowRight'){e.preventDefault();var n=(i+1)%tabs.length;tabs[n].focus();show(n);}
        if(e.key==='ArrowUp'||e.key==='ArrowLeft'){e.preventDefault();var p=(i-1+tabs.length)%tabs.length;tabs[p].focus();show(p);}
      });
    });
  }

  /* track record: filter + accordion */
  var refs=document.querySelector('[data-refs]');
  if(refs){
    var items=[].slice.call(refs.querySelectorAll('.refitem')),
        rnote=refs.querySelector('[data-refs-note]'),
        rtpl=rnote?rnote.getAttribute('data-tpl'):'';
    var filterRefs=function(f){
      var shown=0;
      items.forEach(function(it){
        var ok = f==='all' || it.getAttribute('data-field')===f;
        if(ok){it.removeAttribute('hidden');shown++;} else {it.setAttribute('hidden','');}
      });
      if(rnote)rnote.textContent=rtpl.replace('{n}',shown);
    };
    refs.querySelectorAll('.chip-d').forEach(function(c){
      c.addEventListener('click',function(){
        refs.querySelectorAll('.chip-d').forEach(function(o){o.setAttribute('aria-pressed', o===c?'true':'false');});
        filterRefs(c.getAttribute('data-filter'));
      });
    });
    items.forEach(function(it){
      var btn=it.querySelector('.refrow'), det=it.querySelector('.refdetail'), mk=it.querySelector('.mk');
      btn.addEventListener('click',function(){
        var open=!det.hasAttribute('hidden');
        if(open){det.setAttribute('hidden','');}else{det.removeAttribute('hidden');}
        mk.textContent=open?'+':'\u2212';
        btn.setAttribute('aria-expanded', open?'false':'true');
      });
    });
    filterRefs('all');
  }
  /* nav scroll-spy */
  var navLinks=[].slice.call(document.querySelectorAll('header.top nav a[href^="#"]'));
  if(navLinks.length){
    var spySecs=navLinks.map(function(a){return document.querySelector(a.getAttribute('href'));});
    var spy=function(){
      var line=innerHeight*.4, cur=-1;
      spySecs.forEach(function(s,i){if(s&&s.getBoundingClientRect().top<=line)cur=i;});
      navLinks.forEach(function(a,i){
        if(i===cur)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});
    };
    spy();addEventListener('scroll',spy,{passive:true});addEventListener('resize',spy);
  }

  /* print: expand tabs, rows and legal details */
  addEventListener('beforeprint',function(){
    [].forEach.call(document.querySelectorAll('details'),function(d){d.setAttribute('open','');});
    [].forEach.call(document.querySelectorAll('.reg-panel[hidden],.tdetail[hidden],.refdetail[hidden],.tr[hidden],.refitem[hidden]'),function(el){el.removeAttribute('hidden');});
  });
})();
