'use strict';
(function(){
  var C=CONFIG,root=document.getElementById('lk');
  function h(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
  document.title=C.brand.name+' | Links';
  var av=h('div','lk-av',C.brand.name.charAt(0));
  root.append(av,h('h1','',C.brand.name),h('p','muted',C.brand.niche+' in '+C.brand.city));
  function link(label,href,ext,primary){
    var a=h('a','btn wide'+(primary?' primary':' ghost'),label);a.href=href;
    if(ext){a.target='_blank';a.rel='noopener noreferrer';}root.append(a);
  }
  link('Browse and order','index.html',false,true);
  link('Chat on WhatsApp','https://wa.me/919773423956'+encodeURIComponent(C.whatsapp)+'?text='+encodeURIComponent(C.concierge.prefill),true);
  link('Instagram',C.instagram,true);
  link('Call the studio','tel:'+C.phone,false);
})();
