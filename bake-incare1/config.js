'use strict';
function deepFreeze(o){Object.getOwnPropertyNames(o).forEach(k=>{const v=o[k];if(v&&typeof v==='object')deepFreeze(v)});return Object.freeze(o)}
const CONFIG=deepFreeze({
  brand:'Bake Incare', handle:'bake_incare', owner:'Bushra Patel',
  instagram:'https://instagram.com/bake_incare',
  whatsapp:'919999999999',          // country code + number, digits only
  upiId:'bakeincare@upi', upiName:'Bake Incare',
  sheetCsvUrl:'https://docs.google.com/spreadsheets/d/e/2PACX-1vSs9Bom4IIcfuXM7OFLbik8xBxYyE6kKc2GvmUiBsPGlcVkfZxSY9RmIqqXx1NWKjPPSLKQm00RdaJs/pub?gid=0&single=true&output=csv',                   // published single-tab Google Sheet CSV URL
  maxItems:60, cartKey:'bake_incare_cart_v1'
});
