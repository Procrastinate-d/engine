// (function(){
const rawSrc = document.currentScript.getAttribute('src').split(urlPrefix).pop();
const src = rawSrc.startsWith('./') ? rawSrc : document.currentScript.getAttribute('src')
// window[window.source_v] = {
window[src] = {
  init: function() { 
    return [];
   },
   /** Setup the canvas like a computer screen.
    * 
    * Initialize and resize canvas.
    */
   init2: async function() {

    const styleEl_v = document.getElementsByTagName("style")[0];

    styleEl_v.innerHTML += 
    `/* Remove default browser spacing and prevent scrollbars */
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      overflow: hidden; 
    }
    `;

    },

  Screen: class {
    constructor() {
      let canvas = document.createElement('canvas');
      this.canvas = canvas ;
      document.body.appendChild(canvas);
    
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;

      this.ctx = this.canvas.getContext('2d');
      this.imageData = this.ctx.getImageData(0, 0, canvas.width, canvas.height);
      this.data = this.imageData.data;

      this.lastScreenX = window.screenX; /* because your screen can move locations and resize from the top / left instead of the bottom / right... */
      this.lastScreenY = window.screenY;

      self.triggerRender_v = false;
    }

    latestDim(){
      return [this.canvas.width, this.canvas.height];
    }
        
    resizeCanvas() {
      // console.log('resizing...', this.canvas.height)
      /* Match internal resolution to actual window size */
      let canvas = this.canvas;

      /* Extra: Preserve old image data as much as possible */
      let oldImageData = null;
      if (canvas.width > 0 && canvas.height > 0) {
          oldImageData = this.imageData; /* render() must not call before resizeCanvas() or this will remain pointless, erasing data anyway*/
      }
      // __________________________________________________      
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight; /* clears screen */

      // ~100 pixels it scrolls up, freaky browser behaviour?
      /* Extra */
      if (oldImageData) {
        this.ctx.putImageData(oldImageData, 0, 0); // [x] cheating ill do manual later
      }

      /* [+] you COULD keep the largest... but why would you? we're going to update it anyway w/ dirty rect */

      // TBA: watch out for 0 width/height

      this.imageData = this.ctx.getImageData(0, 0, canvas.width, canvas.height);
      this.data = this.imageData.data;

      
      // return [canvas.width, canvas.height];
    }

    /* Update size whenever you resize the browser window */
    /* [?] include new windows if they ever communicate? */

    setPixel(x, y, r, g, b, a = 255) {
        // [!] disable wrapping behaviour
        if (x < 0 || x >= this.imageData.width || y < 0 || y >= this.imageData.height) { return; }

        const index = (y * this.imageData.width + x) * 4;
        this.data[index] = r;
        this.data[index + 1] = g;
        this.data[index + 2] = b;
        this.data[index + 3] = a;
    }

    clearRect(x1, y1, x2, y2){    /* start point, end point */
      for (let x = x1; x < x2+1; x++){
        for (let y = y1; y < y2+1; y++){
          this.setPixel(x, y, 255, 255, 255, 255)
        }
      }
    }

    
    drawBorders(x1, y1, x2, y2){
      for (let x = x1; x < x2+1; x++){
        this.setPixel(x, y1, 255, 0, 255, 125);
        this.setPixel(x, y2, 255, 0, 255, 125);
      }
      for (let y = y1; y < y2+1; y++){
        this.setPixel(x1, y, 255, 0, 255, 125);
        this.setPixel(x2, y, 255, 0, 255, 125);
      }      
    }

    // draw() {
    //   ctx.fillStyle = '#1e293b';
    //   ctx.fillRect(0, 0, canvas.width, canvas.height);
    //   ctx.fillStyle = '#38bdf8';
    //   ctx.fillRect(50, 50, 150, 150);
    //   // add pixel queue here
    // }
    render(){
      // console.log('putting', this.canvas.height)
      this.ctx.putImageData(this.imageData, 0, 0);
    }
    
    clear(){


    }
    
/*
Render in grids?

*/
  }

};
// })();