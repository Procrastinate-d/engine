(function(){
const rawSrc = document.currentScript.getAttribute('src').split(urlPrefix).pop();
const src = rawSrc.startsWith('./') ? rawSrc : document.currentScript.getAttribute('src')
window[src] = {
  s_d: {
    "Char": './FX/_char.js',

  },
  
  init: function() { 
    var IMPORTS_TO_ADD_d = [];
    IMPORTS_TO_ADD_d = Object.values(this.s_d);
    return IMPORTS_TO_ADD_d;
    // return [];
  },

  padStart: function(by, str, spacer=""){ // [*] cheating
    return str.padStart(by, spacer);
  },

  baseCodec: class {
    constructor(new_char_dict="0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+/", first_char="0"){
      this.new_char_dict = new_char_dict;
      this.first_char = first_char;

      // "this" becomes undefined???
      this.baseDecoder = this.baseDecoder.bind(this);
      this.baseEncoder = this.baseEncoder.bind(this);
    }

    baseDecoder(base, myString){
        var total = 0, offset = 1;
        for (let i = 0; i < myString.length-offset; i++){
            if (myString[i+offset] != 0){
                let char = 0+this.new_char_dict.indexOf(myString.substring(i+offset, i+offset +1))-offset 
                total += (char)*(base**(myString.length - i - 1))
            }}
        return total;
    }

    baseEncoder(base, myNumber){
        var myString = ""
        var dvd = myNumber;
        if (dvd < 1){ myString = this.first_char; } 
        while (dvd >= 1){ 
            let rmdr = (dvd % base)
            dvd = Math.floor(dvd / base)
            myString = this.new_char_dict.substring(rmdr+1, rmdr+1 +1) + myString
        }
        return myString;
    }

  },


};


})();