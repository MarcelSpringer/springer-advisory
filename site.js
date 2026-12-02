/* Springer Advisory, site behaviour. No third-party code, no tracking. */
(function(){
  function openTarget(){
    var id=location.hash.slice(1); if(!id) return;
    var el=document.getElementById(id); if(!el) return;
    var d=el.closest('details')||(el.tagName==='DETAILS'?el:null);
    while(d){d.open=true;d=d.parentElement&&d.parentElement.closest('details');}
    if(el.tagName==='DETAILS'){el.scrollIntoView();}
  }
  addEventListener('hashchange',openTarget); openTarget();
})();
