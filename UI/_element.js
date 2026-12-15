(function(){
const rawSrc = document.currentScript.getAttribute('src').split(urlPrefix).pop();
const src = rawSrc.startsWith('./') ? rawSrc : document.currentScript.getAttribute('src')
window[src] = {
  s_d: {
    "Element": './UI/_element.js',
    "Color": './FX/_color.js',

    "Data": './FX/_data.js', // temp
  },

  init: function() { 
    var IMPORTS_TO_ADD_d = [];
    IMPORTS_TO_ADD_d = Object.values(this.s_d);
    return IMPORTS_TO_ADD_d;
    // return [];
   },

   defaults: { // default settings for all
    "posX":0, "posY":0,      // properties regarding position...
    "sizeX":50, "sizeY":50,
    "fixed_order": false,    // "posZ"

    "enabled":true,          // enable interaction & visualization...
    "triggerable": true,     // interaction (allow input)
    "visible":true,          // visual (allow output)
    "border_visible": false, // (dependent on visible)
    "background_color":'#333333',  // barebones css  (transparency doesnt work rn)
    "border_color":'#ff0000',
    
    "draggable": true,
    "drag_bounds": true, // or [0, 0, ?, ?]
    "drag_clip": "center",
    // "parent":     // tree structure
  },

  /* Code should read setting. If not available, read default. */
  Element: class {
    constructor(new_settings={}, container=false){
      // console.log(this);
      // console.log(self);
      
      /* Create new container if true. Don't if null. Assign container otherwise. */
      if (container == true){
        let tmp_container = new window[window[src].s_d["Element"]].Container();
        tmp_container.addElements([this]);
      } else {
        this.container = container;
      }

      this.settings = {}

      let defaults = window[window[src].s_d["Element"]].defaults;
      /* is it a good idea to store all this instead of calling default when undefined? */
      for (var k in defaults){ /* CLONE, not copy */ 
        this.settings[k] = defaults[k];
      } 

      for (var k in new_settings){ // custom override settings
        if (k in defaults){
          this.settings[k] = new_settings[k];
        } else { 
          console.log('invalid setting in window!', k); 

        }
      }

    }

    getBounds(){
      return [
        this.settings['posX'],
        this.settings['posY'],
        this.settings['posX'] + this.settings['sizeX'],
        this.settings['posY'] + this.settings['sizeY']
      ]
    }

    
    rawRender(screen){
      let [sx, sy, ex, ey] = this.getBounds();
      /* flickering color test */
      // let r = getRandomInt(200, 210);
      // let g = getRandomInt(100, 110);
      // let b = getRandomInt(250, 255);
      // console.log(r, g, b)
      let [r, g, b, a] = window[window[src].s_d["Color"]].hex2RGBA(this.settings['background_color']);

      /* For each pixel in the element, color it. */
      for (let x = sx; x < ex; x++){
        for (let y = sy; y < ey; y++){
          screen.setPixel(x, y, r, g, b, a);
        }
      }
    }

    dirtyRender(screen, rect){ // rect bbox
      let sx = Math.max(this.settings['posX'],                          rect[0] ); // clipping?
      let ex = Math.min(this.settings['posX'] + this.settings['sizeX'], rect[2] ); /* take the most constricting/smallest */
      let sy = Math.max(this.settings['posY'],                          rect[1] );
      let ey = Math.min(this.settings['posY'] + this.settings['sizeY'], rect[3] );
      let [r, g, b, a] = window[window[src].s_d["Color"]].hex2RGBA(this.settings['background_color']);      
      // console.log(sx, sy, ex, ey)

      /* For each pixel within element AND dirty rectangle, color it. */
      for (let x = sx; x <= ex; x++){
        for (let y = sy; y <= ey; y++){
          /* test depth: given start y end y and y, map between 0 to 255 */
          b = window[window[src].s_d["Data"]].map_range(y, this.getBounds()[1], this.getBounds()[3], 0, 255); // (y, sy, ey, 0, 255);
          r = window[window[src].s_d["Data"]].map_range(x, this.getBounds()[0], this.getBounds()[2], 0, 255); // (x, sx, ex, 0, 255);

          screen.setPixel(x, y, r, g, b, a);

          /* test bbox: see effect of different dirty rectangles */
          if (x == sx || y == sy || x == ex || y == ey){ screen.setPixel(x, y, 100, 100, 100, a); }

        }
      }
    }


   },

   Container: class {
    constructor(){
      this.elements = [];
    }
    addElements(elements=[]){
      // should avoid adding redundant in the future...
      this.elements.push(...elements);
      
      /* also overrides the container of each element to this... */
      for (let i = 0; i < elements.length; i++){
        elements[i].container = this;
      }
    }

    

    rawRender(screen){
      for (let i = 0; i < this.elements.length; i++){        
        this.elements[i].rawRender(screen);
      }
    }

    dirtyRender(screen, rect){
      for (let i = 0; i < this.elements.length; i++){        
        this.elements[i].dirtyRender(screen, rect);
      }

    }

   }

   /* Elements
   
   TODO:
   ⟹ slider
   ⟹ scrollbox
   
   Back to front sorting (wallpaper to mouse cursor)
   Alpha Blending (Porter-Duff Compositing) (drawn over existing?)
   Dirty Rectangles (only recalculate areas that changed, within bounding boxes)
   Alpha Masking (store separate grayscale image (mask). 1 = show, 0 = hide. multiplied by corresponding pixel's alpha)
   ⭐😱 Clipping Paths / Scissors (when mask wastes memory? math boundary via vector path, ignore any pixel outside...?) 
   Stencil Buffers 

   Element first.   
   For each, create its own buffer?
   Like if a window class had some elements in front, let the elements determine whatnot
   
   Dirty Flag. Create boxes. Assign elements to each 
    spatial binning -> you can have children elements be outside of parents... which complicates things
   Within each tile
    top to back (opaque stop immediately)
    Irregular Clipping via Scanline Spans (RLE): calculate the pixels or for loops for each row? idk lol
    translucent (back to front?) until first opaque under. blend with bitwise shift instead of floating division?

   When you resize it, does it shrink too?

   1. Interactive Controls
    button/toggle/checkbox/radiobutton
    slider/thumb/splitter (draggable)
    textinput/textarea
    dropdown/select
   2. Container & layouts
    window/panel/modal 
    scrollview/scrollbar (clip content that overflow its bounds. Scrollbar is a composite w/ Track & Thumb)
    stack/grid/flexbox (enforce fixed position order or auto alignment for children)
    tabBar/menuBar (ordered containers. hold sequence of items?)
   3. Display & Informational 
    label/text
    image/icon/canvas
    progressbar/spinner
    divider/spacer

    Elements may be leaves (primitive) or containers (composite)

    Non-Visual / Meta Elements
      hold data nodes
      style/animation/transition nodes
      script/eventlistener nodes
    Virtual & Portal Elements (placeholders?)
      Portal / Overlay Anchors (tooltip, context menu, so they don't get clipped?)
      Fragment / Group Nodes (wrapper?)
      Slot / Outlet Nodes (like custom Window class?)
    Spatial & Viewport Elements
      Camera / Viewport Nodes (projection, zoom level, 3D to 2D rendering)
      Mask / Clipping Region Nodes (defines what not to render underneathe it) 😱

   */
  
};


})();