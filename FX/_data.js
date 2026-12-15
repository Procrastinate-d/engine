(function(){
const rawSrc = document.currentScript.getAttribute('src').split(urlPrefix).pop();
const src = rawSrc.startsWith('./') ? rawSrc : document.currentScript.getAttribute('src')
window[src] = {
  s_d: {"Data": './FX/_data.js'},
  
  init: function() { 
    var IMPORTS_TO_ADD_d = [];
    IMPORTS_TO_ADD_d = Object.values(this.s_d);
    return IMPORTS_TO_ADD_d;
  },

  map_range(x, x1, x2, y1, y2){
    if (x1 == x2){ return y1; }  // Avoid div by zero
    return y1 + ((x - x1) / (x2 - x1)) * (y2 - y1);
  },

};


})();