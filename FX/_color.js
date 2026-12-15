(function(){
const rawSrc = document.currentScript.getAttribute('src').split(urlPrefix).pop();
const src = rawSrc.startsWith('./') ? rawSrc : document.currentScript.getAttribute('src')
window[src] = {
  s_d: {
    "Color": './FX/_color.js',
    "Char": './FX/_char.js',
  },
  
  init: function() { 
    var IMPORTS_TO_ADD_d = [];
    IMPORTS_TO_ADD_d = Object.values(this.s_d);
    return IMPORTS_TO_ADD_d;
  },
  init2: function(){
    
    // i'm-probably-going-to-use-this-a-lot
    let assign_ref = window[window[src].s_d["Color"]];
    assign_ref["baseCodec"] = new window[window[src].s_d["Char"]].baseCodec();
    assign_ref["baseEncoder"] = assign_ref["baseCodec"].baseEncoder; 

  },

  hex2RGBA(hex="#00000000"){
    if (hex.length < 8){
        return [ parseInt(hex.slice(1, 3), 16),
            parseInt(hex.slice(3, 5), 16),
            parseInt(hex.slice(5, 7), 16),
            255 ];   // lazy account for opacity
    };
    return [ parseInt(hex.slice(1, 3), 16),
            parseInt(hex.slice(3, 5), 16),
            parseInt(hex.slice(5, 7), 16),
            parseInt(hex.slice(7, 9), 16)];
    },
    

  randomHex(){
    let padStart = window[window[src].s_d["Char"]].padStart; /* don't need the spacer honestly 🤣 */
    let baseEncoder = window[window[src].s_d["Color"]].baseEncoder
    return "#"+padStart(2, baseEncoder(16, getRandomInt(0, 255)), "0")
              +padStart(2, baseEncoder(16, getRandomInt(0, 255)), "0")
              +padStart(2, baseEncoder(16, getRandomInt(0, 255)), "0")
              +"FF";
    // return "#FF"+baseEncoder(8, (sizeX*sizeY - 100)/(10000-100)*255)+"99"+baseEncoder(8, (sizeX*sizeY - 100)/(10000-100)*255)
  }

};


})();