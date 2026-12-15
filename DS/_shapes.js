(function(){
const rawSrc = document.currentScript.getAttribute('src').split(urlPrefix).pop();
const src = rawSrc.startsWith('./') ? rawSrc : document.currentScript.getAttribute('src')
window[src] = {
  s_d: {"Shapes": './DS/_shapes.js'},
  
  init: function() {
    var IMPORTS_TO_ADD_d = [];
    IMPORTS_TO_ADD_d = Object.values(this.s_d);
    return IMPORTS_TO_ADD_d;
  },

  intersectRect(abox, bbox){
    return !(
      abox[2] <= bbox[0] || // A left of B
      abox[0] >= bbox[2] || // A right of B
      abox[3] <= bbox[1] || // A above B
      abox[1] >= bbox[3]    // A below B
    );
  },

  unionRect(abox, bbox){
      return [
          Math.min(abox[0], abox[2], bbox[0], bbox[2]),
          Math.min(abox[1], abox[3], bbox[1], bbox[3]),
          Math.max(abox[0], abox[2], bbox[0], bbox[2]),
          Math.max(abox[1], abox[3], bbox[1], bbox[3]),
      ];
  },

  areaRect(abox){
    return Math.abs(abox[2] - abox[0]) * Math.abs(abox[3] - abox[1]);
  },
  /* completely forgot to consider if end point is inclusive or not. woops */
  areaRectInclusive(abox){
    return (Math.abs(abox[2] - abox[0]) + 1) * (Math.abs(abox[3] - abox[1]) + 1);
  },

  Rect: class {
    constructor(x1, y1, x2, y2){
        this.x1 = x1;
        this.y1 = y1;
        this.x2 = x2;
        this.y2 = y2;
    }
    getBbox(){
      return [this.x1, this.y1, this.x2, this.y2]
    }

    /** "I don't want to create a new object."  */
    replace(x1, y1, x2, y2){
      this.x1 = x1;
      this.y1 = y1;
      this.x2 = x2;
      this.y2 = y2;
    }


  },

  Vector: class {
    constructor(){
    }


  }

    /** For: dirty rectangles  */
    /* please standardize which values are min & max */
    // union(a, b){
    //     return Rect(
    //         Math.min(a.x1, a.x2, b.x1, b.x2),
    //         Math.min(a.y1, a.y2, b.y1, b.y2),
    //         Math.max(a.x1, a.x2, b.x1, b.x2),
    //         Math.max(a.y1, a.y2, b.y1, b.y2),
    //     );
    // } 
    /* it could be bigger than the two combined.
    other strategies:
        - tiles (no need union)
        - rect capacity before merge
        - area threshold
    */


};


})();