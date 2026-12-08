'use strict';
function deepFreeze(o){Object.getOwnPropertyNames(o).forEach(function(k){var v=o[k];if(v&&typeof v==='object')deepFreeze(v);});return Object.freeze(o);}
const CONFIG=deepFreeze({
  theme:'botanical', // atelier | obsidian | botanical | editorial
  brand:{name:'Zyra Atelier',niche:'Artisanal home bakery',city:'Your City'},
  orderPrefix:'ZY',
  whatsapp:'919999999999',            // country code + number, digits only
  upi:{id:'zyra@upi',name:'Zyra Atelier'},
  instagram:'https://instagram.com/yourhandle',
  phone:'+919999999999',
  catalogApiUrl:'',                   // e.g. https://catalog.yourname.workers.dev
  fallbackCatalog:'products.json',
  hero:{chip:'Accepting fresh orders',headline:'Baked slowly, finished by hand.',
    tagline:'Small-batch cakes and bakes from our home studio, delivered the day they come out of the oven.',
    primary:'Shop the collection',secondary:'Plan a custom order'},
  // REPLACE the stats and reviews below with your real numbers and real customer messages before launch.
  steps:[['Choose','Add pieces to your order. Everything is baked to order.'],['Pay by UPI','Scan the QR or copy the UPI ID. Your order reference is in the payment note.'],['Confirm on WhatsApp','One tap sends your order to us. We reply to confirm the time.']],
  stats:{rating:'4.9',ratingNote:'Average from 212 verified buyers',craft:'48 hrs',craftNote:'Slow fermentation in every loaf and crumb'},
  reviews:[
    {name:'Aanya M.',area:'Riverside',stars:5,text:'The saffron cake was the quietest, most elegant thing on our anniversary table.'},
    {name:'Rohan S.',area:'Old Town',stars:5,text:'Arrived warm, packed beautifully, and tasted like it was made for us. Ordering again.'},
    {name:'Meera K.',area:'Lakeview',stars:5,text:'Our 40-box hamper order was handled calmly and delivered exactly on time.'}],
  concierge:{title:'Planning something bigger?',
    text:'Wedding hampers, office gifting, or a cake with a story. Tell us the date and we will shape it with you.',
    cta:'Message the concierge',prefill:'Hi! I would like to enquire about a custom or bulk order.'}
});
document.documentElement.setAttribute('data-theme',CONFIG.theme);
