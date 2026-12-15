(function(){
const rawSrc = document.currentScript.getAttribute('src').split(urlPrefix).pop();
const src = rawSrc.startsWith('./') ? rawSrc : document.currentScript.getAttribute('src')
window[src] = {
  s_d: {
    "Inputs": './UI/_inputs.js',
  },

  
  init: function() { 

    return [];
   },


   init2: function() {
    /** Collect pointerdown, pointerup, pointermove, wheel, keydown and keyup events.
     * 
     * 
     * 
     * attach event listener to canvas or window?
     * store actions into an events array
     * flush method at the end of every frame to clear processed
     */
    

    },
  
  Inputs: class {
    constructor() {
      this.events = [];

      window.addEventListener('resize', e =>{
        this.events.push( ['resize'] );
      });
      
      /* There's a difference between collecting multiple instances (above) and single instance (below) */ 
      // this.keys = new Set(),          // Currently held physical keys (e.g., 'KeyW', 'Space')
      // this.pointers = new Map(),      // Active pointers by pointerId (supports multi-touch + mouse)
      // this.mouseDelta = { x: 0, y: 0 }
      // this.wheelDelta = { x: 0, y: 0 }
      // this.mouseLoc = { x: 0, y: 0 }


    /* [?] aren't these secretly synchronous */
      // e.key
      
    // Keyboard
    window.addEventListener('keydown', e => {
      /* testing how events are stored behaviour */
      // this.events.push( e.code +'_'+ str(Math.random()).slice(2,5) );
      // this.events.sort()
      if (e.repeat) return; // Ignore OS key-repeat events! (press key once only triggers once)

      // input.keys.add(e.code);
      // this.code = e.code

      this.events.push( ['down', e.code] );
    });
    window.addEventListener('keyup', e => {
      if (e.repeat) return; 

      // input.keys.delete(e.code);
      // if (input.keys.has('KeyW')) { ... }
      
      this.events.push( ['up', e.code] );
    });
      
          // Pointer (Mouse, Touchpad, Touchscreen, Stylus)
    window.addEventListener('pointerdown', (e) => {
    // input.pointers.set(e.pointerId, {
    //     type: e.pointerType,
    //     button: e.button,
    //     x: e.clientX,
    //     y: e.clientY
    // });

    this.events.push( ['pdown', e.button, e.pointerId, e.pointerType, e.clientX, e.clientY] );
    });

    window.addEventListener('pointermove', (e) => {
    // // Accumulate relative movement between frames
    // input.mouseDelta.x += e.movementX;
    // input.mouseDelta.y += e.movementY;
    // if (input.pointers.has(e.pointerId)) {
    //     const p = input.pointers.get(e.pointerId);
    //     p.x = e.clientX;
    //     p.y = e.clientY;
    // }
    
    // this.mouseLoc = { x: e.offsetX, y: e.offsetY};
    this.events.push( ['move', e.offsetX, e.offsetY] );
    });

    window.addEventListener('pointerup', (e) => {
      // input.pointers.delete(e.pointerId);
      this.events.push( ['pup', e.button, e.pointerId] );
    });

    // Handle OS interruptions (e.g., Alt+Tab or browser gesture taking over)
    window.addEventListener('pointercancel', (e) => { 
      // input.pointers.delete(e.pointerId);

      this.events.push( ['cancel', e.button, e.pointerId] );
    });

    window.addEventListener('blur', () => {
    // input.keys.clear();
    // input.pointers.clear();

      this.events.push( ['blur'] );
    });

    // Wheel / Touchpad Scroll & Pinch
    window.addEventListener('wheel', (e) => {
    // input.wheelDelta.x += e.deltaX;
    // input.wheelDelta.y += e.deltaY;
    // }, { passive: true 

    this.events.push( ['wheel', e.deltaX, e.deltaY] );

    });

    }

    flush() {
      this.events.length = 0;

        // // Reset per-frame deltas after consuming them
        // input.mouseDelta.x = 0;
        // input.mouseDelta.y = 0;
        // input.wheelDelta.x = 0;
        // input.wheelDelta.y = 0;
    }
  }

    
};

// Performance Throttling: requestAnimationFrame 

})();