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
  var glow=document.querySelector('.hero-glow'), shot=document.querySelector('.hero-shot'),
      top=document.querySelector('.hero-top');
  if(top&&window.matchMedia('(pointer:fine)').matches&&
     !window.matchMedia('(prefers-reduced-motion:reduce)').matches){
    top.addEventListener('mousemove',function(e){
      var r=top.getBoundingClientRect(),
          x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
      if(glow)glow.style.transform='translate3d('+(x*46)+'px,'+(y*34)+'px,0)';
      if(shot)shot.style.transform='translate3d('+(x*-14)+'px,'+(y*-10)+'px,0)';
    });
    top.addEventListener('mouseleave',function(){
      if(glow)glow.style.transform=''; if(shot)shot.style.transform='';
    });
  }

  /* services register */
  var tabs=[].slice.call(document.querySelectorAll('.reg-tab'));
  if(tabs.length){
    var panels=[].slice.call(document.querySelectorAll('.reg-panel'));
    var show=function(i){
      tabs.forEach(function(t,j){t.setAttribute('aria-selected', j===i?'true':'false');});
      panels.forEach(function(p,j){
        if(j===i){p.removeAttribute('hidden');
          p.querySelectorAll('.mk').forEach(function(m){m.style.animation='none';void m.offsetWidth;m.style.animation='';});
        } else {p.setAttribute('hidden','');}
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

  /* maturity self-test */
  var test=document.querySelector('[data-test]');
  if(test){
    var answers=[null,null,null],
        verdicts=JSON.parse(test.getAttribute('data-verdicts')),
        strings=JSON.parse(test.getAttribute('data-strings')),
        titleEl=test.querySelector('[data-result-title]'),
        nextEl=test.querySelector('[data-result-next]'),
        statusEl=test.querySelector('[data-status]'),
        bars=[].slice.call(test.querySelectorAll('.lvl-bar i')),
        pcts=[].slice.call(test.querySelectorAll('.lvl-top .pct'));
    var render=function(){
      var counts=[0,0,0], answered=0;
      answers.forEach(function(a){if(a!==null){counts[a]++;answered++;}});
      var best=-1, lead=0;
      counts.forEach(function(c,i){if(c>best){best=c;lead=i;}});
      var done=answered===3, tie=counts.filter(function(c){return c===best;}).length>1;
      counts.forEach(function(c,i){
        var pct=answered?Math.round(c/answered*100):0;
        bars[i].style.width=answered?pct+'%':'0%';
        bars[i].classList.toggle('lead', done&&i===lead);
        pcts[i].textContent=answered?pct+' %':'–';
      });
      titleEl.textContent=done?verdicts[lead].title:strings.placeholderTitle;
      nextEl.textContent=done?((tie?strings.tie:'')+verdicts[lead].next):strings.placeholderNext;
      statusEl.textContent=strings.status.replace('{n}',answered);
    };
    test.querySelectorAll('.opt').forEach(function(btn){
      btn.addEventListener('click',function(){
        var q=+btn.getAttribute('data-q'), v=+btn.getAttribute('data-v');
        answers[q]=v;
        test.querySelectorAll('.opt[data-q="'+q+'"]').forEach(function(o){
          o.setAttribute('aria-pressed', o===btn?'true':'false');});
        render();
      });
    });
    var reset=test.querySelector('[data-reset]');
    if(reset)reset.addEventListener('click',function(){
      answers=[null,null,null];
      test.querySelectorAll('.opt').forEach(function(o){o.setAttribute('aria-pressed','false');});
      render();
    });
    render();
  }

  /* artefact: filter + expandable rows */
  var art=document.querySelector('[data-artefact]');
  if(art){
    var rows=[].slice.call(art.querySelectorAll('.tr')),
        note=art.querySelector('[data-rows-note]'),
        noteTpl=note?note.getAttribute('data-tpl'):'';
    var applyFilter=function(f){
      var shown=0;
      rows.forEach(function(r){
        var ok = f==='all' || r.getAttribute('data-flags').indexOf(f)>-1;
        if(ok){r.removeAttribute('hidden');shown++;} else {r.setAttribute('hidden','');}
        r.setAttribute('data-open','false');
        var d=r.querySelector('.tdetail'); if(d)d.setAttribute('hidden','');
        var m=r.querySelector('.mk'); if(m)m.textContent='+';
        var b=r.querySelector('.trow'); if(b)b.setAttribute('aria-expanded','false');
      });
      if(note)note.textContent=noteTpl.replace('{n}',shown).replace('{m}',rows.length);
    };
    art.querySelectorAll('.chip').forEach(function(c){
      c.addEventListener('click',function(){
        art.querySelectorAll('.chip').forEach(function(o){o.setAttribute('aria-pressed', o===c?'true':'false');});
        applyFilter(c.getAttribute('data-filter'));
      });
    });
    rows.forEach(function(r){
      var btn=r.querySelector('.trow'), det=r.querySelector('.tdetail'), mk=r.querySelector('.mk');
      btn.addEventListener('click',function(){
        var open=r.getAttribute('data-open')==='true';
        r.setAttribute('data-open', open?'false':'true');
        if(open){det.setAttribute('hidden','');}else{det.removeAttribute('hidden');}
        mk.textContent=open?'+':'\u2212';
        btn.setAttribute('aria-expanded', open?'false':'true');
      });
    });
    applyFilter('all');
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
})();
