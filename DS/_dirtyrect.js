(function(){
const rawSrc = document.currentScript.getAttribute('src').split(urlPrefix).pop();
const src = rawSrc.startsWith('./') ? rawSrc : document.currentScript.getAttribute('src')
window[src] = {
  s_d: {
    "Shapes": './DS/_shapes.js'
  },

  init: function() { 
    var IMPORTS_TO_ADD_d = [];
    IMPORTS_TO_ADD_d = Object.values(this.s_d);
    return IMPORTS_TO_ADD_d;
  },

  /* no need double buffer */

  /* for every new update of a window... add([old rect, new rect]) 
   merge rectangles that overlap/very close into huge rectangle

   when event is triggered... (yes include initial creation)
    [ get bbox of window or whatever that got updated, before & after ]
    dirtyRects.add(this.getBounds()))

    after all events collected...

    check from bottom to top window...
        -> does bbox intersects current dirty rectangle?
            -> draw the window
  */

  init2: function() {
    // this.Rect = window[window[src].s_d["Shapes"]].Rect; // borrow

  },

  DirtyRectangles: class {
    constructor(tiled=false){ // please do not dynamic my varz i will die 😢
      // this.max_wasted_area = 100;
      this.max_wasted_percent = 0.5; // unknown if this works lololol yet

      // tiled version
      this.tile = {x: 32, y: 32}; 
      // if the user to violently resize the screen over 500 times in a minute
      this.arrSize = 2**15;                         // 32768
      // 8K screen / pixels = 33,177,600 /(32*32) = 32400
      // let's not do actual rectangles because i really don't care 🙃


      this.rects = [];
      this.intersects = window[window[src].s_d["Shapes"]].intersectRect;
      this.union = window[window[src].s_d["Shapes"]].unionRect;
      this.area = window[window[src].s_d["Shapes"]].areaRectInclusive;

      this.tiled = false;
      if (tiled){
        this.initGrid();
        this.tiled = true;
      }
    }
    /** [⭐] Add rectangles.  
     * 
     * 
     * Please ensure input list: top left to bottom right  
    and rectangle area != 0 (i will not validate :D) */
    addRects(pushList){ 
      
      /* uh oh! i didn't check whether (x2, y2) is (exclusive pixel edge) or (last drawn pixel)
      in dirtyRender: for loop x >= x2
      in draw new window: size = abs(x2 - x)
      in element: end x = start pos x + size x
      Ex: mouse x = 2 to 5, size = 3 so end x = 2
      Hence Math.floor((x2 - 1) / this.tile.x) is not necessary 
      (and  Math.floor((y2 - 1) / this.tile.y))
      */
      if (this.tiled == true){          
      for (let i = 0; i < pushList.length; i++) {
        let [x, y, x2, y2] = pushList[i];
        
        /* "later" */
        // if (x2 <= x || y2 <= y) continue;

        // Find the tile(s) corresponding to each rectangle.
        let tx1 = Math.max(0,                   Math.floor(x / this.tile.x)); // assuming all your windows are rectangles...
        let ty1 = Math.max(0,                   Math.floor(y / this.tile.y)); // take constrictive...
        let tx2 = Math.min(this.activeCols - 1, Math.floor(x2 / this.tile.x));
        let ty2 = Math.min(this.activeRows - 1, Math.floor(y2 / this.tile.y));

        // (0, 0) to before (32, 32) is tile row, col = (0, 0)
        // Ex: [5] cols, 4 rows. Tiles start (2, 2), end (4, 3)
        //  x = 50  | 32*(1) + 18 -> ⌊50/32⌋ = 1 = col
        //  y = 50  |                       = 1 = row
        // [5]*(1) + (1) = index 6 in 1D array
        // x2 = 74  | 32*(2) + 10 -> ⌊74/32⌋  = 2 = col
        // y2 = 116 | 32*(3) + 20 -> ⌊116/32⌋ = 3 = row
        // [5]*(3) + (2) = index 17 in 1D array

        // i need a grid data structure next time

        /* for every row, fill 1s (from start col to end col) */
        for (let ty = ty1; ty <= ty2; ty++) {
          let rowOffset = ty * this.activeCols;
          this.grid.fill(1, rowOffset + tx1, rowOffset + tx2 +1); // [x] +1 bcos excludes end
        }
        
      }
      } else {
      for (let i = 0; i < pushList.length; i++) {
        // console.log(pushList, pushList[i]) // array of arrays!
        let [x, y, x2, y2] = pushList[i];
        this.rects.push( new window[window[src].s_d["Shapes"]].Rect(x, y, x2, y2) );
      }}
    }

    clear(){
      if (this.tiled == true){
        /* [x] reset flag from 0 to bottom right */
        this.grid.subarray(0, this.activeCols * this.activeRows).fill(0); // [x] excludes end
      } /* runs after resizing so who cares? */
      this.rects = [];
    }    

    // For normal dirty rectangles:
    mergeRects(){
      if (this.tiled){ this.mergeTiledRects(); return; }

      for (let i = 0; i < this.rects.length; i++) {
        for (let j = i+1; j < this.rects.length; j++) {

          let abox = this.rects[i].getBbox(); // unfortunately i'm dealing with arrays, not a.x1, a.x2 hahahaha
          let bbox = this.rects[j].getBbox();

          let cbox = this.union(abox, bbox); /* [+] can add padding */

          if (
            // true ||
            this.intersects(abox, bbox) 
            && this.should_merge(abox, bbox, cbox) /* [+] can change or remove */
          ){
            console.log('merge!') // not checked 😅
            this.rects[i] = new window[window[src].s_d["Shapes"]].Rect(...cbox); /* replace old with bigger union*/
            // this.rects.pop(j) /* eliminate 2nd rect */
            this.rects.splice(j, 1);
            i = -1; // Restart in case new box overlaps w/ earlier ones
            break;
          }
        }
      }
    }
    /* compare each pair once like bubble sort 
    when to merge? either:
    - once for every update (ex: added 1 rectangle), repeat looping against (old &) new bbox 
    - once before rendering, repeat looping all bbox against every other existing bbox 
    until fully merged
    */

    // union operations to avoid redrawing...
    // scanline vs quad tree 
    // trigger(){
    //   for (let i = 0; i < rects.length; i++) {
    //     for (let j = i + 1; j < rects.length; j++) {
    //       if (rects[i].intersects(rects[j])) {
    //         rects[i] = rects[i].union(rects[j]);
    //         rects.splice(j, 1);
    //         i = -1;
    //         break;
    //       }
    //     }
    //   }
    // }

    /*
          [‾‾]
       w  [ B]  w = big = don't merge
     _____[  ] 
    [__A__|//]

       [‾‾‾B‾‾]  w = small = do merge
    [‾‾|//]___]
    [_A___] w

    */
    should_merge(a, b, merged){
        // if (merged === 0) return false;
        let mergedArea = this.area(merged);
        let wasted_area = mergedArea - (this.area(a) + this.area(b))
        // return wasted_area <= this.max_wasted_area; /* [+] can change */
        let wasted_percent = wasted_area / mergedArea;
        return wasted_percent <= this.max_wasted_percent;

    }
    
    // For tiled dirty rectangles:
    initGrid(){
      this.grid = new Uint8Array(this.arrSize); // [x] it's technically not cheating. [+] (1 byte per tile) vs (bit-packed)
      this.activeCols = 0;
      this.activeRows = 0;
    }

    /** [x] only use cells from 0 to bottom right */
    resize(width, height){
      this.activeCols = Math.ceil(width / this.tile.x);
      this.activeRows = Math.ceil(height / this.tile.y);
      const numCells = this.activeCols * this.activeRows;

      // console.log(this.activeCols, this.activeRows);
      if (numCells > this.grid.length) {
        this.grid = new Uint8Array(Math.max(numCells, this.grid.length * 2)); // just make it bigger
      }
    }
    /* <reminder for future resize display bug here>
    would there be any 1s we need to preserve? probably not, 
    because screen.resizeCanvas already handles preserving old screen data. */
    

    getTile(tx, ty){
      return ty * cols + tx;
    }

  // when you resize, the old data should avoid changing.

    mergeTiledRects(){
      /* Avoid merging: */
      // for (let ty = 0; ty < this.activeRows; ty++) {
      //   let rowOffset = ty * this.activeCols;
      //   for (let tx = 0; tx < this.activeCols; tx++) {
      //     let idx = rowOffset + tx;

      //     if (this.grid[idx] == 1){
      //       this.rects.push( new window[window[src].s_d["Shapes"]].Rect(
      //         tx      * this.tile.x, // scale up
      //         ty      * this.tile.y,
      //         (tx+1)  * this.tile.x,
      //         (ty+1)  * this.tile.y
      //       ));
      //     }
      //   }
      // }
      // return;

      /* Horizontal merging: for each row, merge all in x-direction */
      let tempRects = [];
      for (let ty = 0; ty < this.activeRows; ty++) {
        let rowOffset = ty * this.activeCols;
        
        let rectArr = [];
        for (let tx = 0; tx < this.activeCols; tx++) {
          let idx = rowOffset + tx;
          if (this.grid[idx] == 1){
            // console.log(ty, tx)
            if (rectArr.length == 0){ rectArr.push(tx, ty); /* start x */
              rectArr.push(tx, ty); /* [+] temporary end x */
            }
            else { // otherwise, intermediary or end x column
              rectArr[2] = tx;
            }
            /* [+] i guess you could do the "if first 0, set previous rectArr end to be previous id" */
            // if (tx == this.activeCols-1){ rectArr.push(id, ty); } // close last one
          } 
          // else {
          //   if (rectArr.length == 2){ rectArr.push(idx-1, ty); }
          // }
          /* Push & reset to create new rectangle */
          if (((this.grid[idx] == 0) || (tx == this.activeCols-1)) && (rectArr.length == 4) ){
          // if (rectArr.length == 4){
            // this.rects.push( new window[window[src].s_d["Shapes"]].Rect(
            tempRects.push([
              rectArr[0]      * this.tile.x, // scale up
              rectArr[1]      * this.tile.y,
              (rectArr[2]+1)  * this.tile.x,
              (rectArr[3]+1)  * this.tile.y
            ])
            // );
             
            rectArr = [];
          }
          // this.rects.push([startX, rowOffset, endX, rowOffset+1])
        }
      }

      /* [+] can do Vertical merging: for each, check in y-direction same x */
      /* [!] assumes it is sorted from lowest to highest (please don't willy nilly rects) */
      // if (tempRects.length>0) console.log(tempRects)
      let i = 0;
      while (i < tempRects.length) {
        if (i+1 >= tempRects.length) { break; } // nothing to compare to anymore
        
        if ((tempRects[i][0] == tempRects[i+1][0]) && 
            (tempRects[i][2] == tempRects[i+1][2])){ // same x coordinate range        
          tempRects[i][3] = tempRects[i+1][3];

          tempRects.splice(i+1, 1); // remove 2nd rect, change "end y" 1st rect
        } else { // no match, move to next one
          i += 1;
        }
      }
      /* maybe can do it within the above loop but who cares right now */
      /* [+] if want to swap x & y... uhhh i don't want to deal with finding idx :) */

      /* Add */
      for (let i = 0; i < tempRects.length; i++) {
        this.rects.push( new window[window[src].s_d["Shapes"]].Rect( ...tempRects[i] ));
      }


      /* pass result to dirtyRender */
    }


  }

  

};


})();