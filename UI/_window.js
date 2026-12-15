(function(){
const rawSrc = document.currentScript.getAttribute('src').split(urlPrefix).pop();
const src = rawSrc.startsWith('./') ? rawSrc : document.currentScript.getAttribute('src')
// console.log(rawSrc, src);
window[src] = {
  s_d: { /* how a file references itself and others... (automate next time lol) */
    "Window": './UI/_window.js',
    "Element": './UI/_element.js',
    // "LinkedList": './DS/_linkedlist.js',
    "DirtyRect": './DS/_dirtyrect.js',

    "Color": './FX/_color.js',
  },
  /* Note: Even if javascript is single-threated, try designing all code to consider concurrent & parallel programming, 
   just in case I port the ideas over to a game engine. */

  init: function() { 
    /* Import _element.js in the same folder with reference to source. append name */
    var IMPORTS_TO_ADD_d = [];
    /* [!!!] allow other folders */
    // var ADD_IMPORTS_d = ['/_element'];
    // var prf_v = window.source_v.split('/'); prf_v.pop(); prf_v = prf_v.join('/');
    // for (let i = 0; i < ADD_IMPORTS_d.length; i++){
    //   IMPORTS_TO_ADD_d.push(prf_v + ADD_IMPORTS_d[i] + '.js');
    // }    
    IMPORTS_TO_ADD_d = Object.values(this.s_d);
    return IMPORTS_TO_ADD_d;
   },

  //  init2: funcition(){}


  
  // To consider: 
  // ctrl shift R because laggy updates
  // behaviour gets buggy in an iframe
  // lag when you zoom out and get a really big canvas 
  WindowManager: class {
    constructor(screen, inputs) {
      this.screen = screen;
      this.inputs = inputs;

      this.isUpdating_v = false;
      this.windows = [];
      
      this.renderMode = 0;

      // ____________________
      // this.DR = new window[window[src].s_d["DirtyRect"]].DirtyRectangles(); // Normal DR
      this.DR = new window[window[src].s_d["DirtyRect"]].DirtyRectangles(true); // [+] Tiled DR
      if (this.DR.tiled == true) { this.DR.resize( ...this.screen.latestDim() ) }

      // boolean array? bitmask? what are those? :)

      // ____________________
      this.rectBuffer = [];
      
      this.inputState = {
        'resize_1': false,

      };

      // in the future, if more devices are added, this will be changed to have more indexes hahahahahahaha...
      let device = str(1);
      this.device = device;

      let others = ['mouse_x', 'mouse_y',
        'windowSizeX', 'windowSizeY',
        'windowPosX', 'windowPosY', // your "monitor" is not supposed to move lololol
      ];
      for (let i=0; i < others.length; i++){
        this.inputState[ others[i] + '_' + device ] = null;
      };


      /* <Insert the entire keyboard here> */
      let keys = [...'abcdefghijklmnopqrstuvwxyz'.toUpperCase().split('').map(item => `Key${item}`)
      , ...'0123456789'.split('').map(item => `Digit${item}`)
      , ...[...Array(12)].map((_, i) => `F${i + 1}`)
      , ...['Escape',                                                                                           'Insert', 'Delete', 'PageUp', 'PageDown',
        'Backquote',                                       'Minus', 'Equal',                   'Backspace',  'NumLock', 'NumpadDivide', 'NumpadMultiply', 'NumpadSubtract',
        'Tab',                                                  'BracketLeft', 'BracketRight', 'Backslash',  'Numpad7', 'Numpad8', 'Numpad9', 'NumpadAdd',
        'CapsLock',                                        'Semicolon', 'Quote',                   'Enter',  'Numpad4', 'Numpad5', 'Numpad6',
        'ShiftLeft',                                   'Comma', 'Period', 'Slash', 'ShiftRight', 'ArrowUp',  'Numpad1', 'Numpad2', 'Numpad3', 'NumpadEnter', 
        'ControlLeft', 'MetaLeft', 'AltLeft', 'Space', 'AltRight', 'ControlRight', 'ArrowLeft', 'ArrowDown', 'ArrowRight', 'Numpad0', 'NumpadDecimal',

        'AudioVolumeMute', 'AudioVolumeDown', 'AudioVolumeUp', 'Sleep',
        ]
      ]; // strange MetaLeft w/ ShitLeft or ControlLeft combos...
      for (let i=0; i < keys.length; i++){
        this.inputState[ 'key_' + keys[i] + '_' + device ] = null
      }

      // console.log(this.inputState); /* holding ctrl+r for too long can set it */
    }

    /* note that hit tests can apply to adjacent dirty rectangles.
     ex: when resizing window, available (starting click) area for cursor is outside of window */

    update(){
      /* may be called repeatedly, so it should run only once */
      if (this.isUpdating_v == true){ return; }
      this.isUpdating_v = true; /* [?] im expecting a lot more structures like this hmmm */
      // ____________________

      /* either go through all the inputs, or read the latest one. */

      /* [Temporary Test] To create a new window 
       Let mouse down set initial position of new window (x1, y1)
       And mouse up ends analysis, storing end position (x2, y2)
       
       Each pair of up & down is to be considered,
       including between update()

       (Clicks don't actually store existing position, so a loop can be ran to build up info.)
      */

      // For things that need to run through sequentially:
      for (let i = 0; i < this.inputs.events.length; i++){
        let evt = this.inputs.events[i];
        if (evt[0] == 'move'){
          this.inputState['mouse_x_1'] = evt[1];
          this.inputState['mouse_y_1'] = evt[2];
        } else if (evt[0] == 'down'){
          // console.log(evt[1])
          this.inputState[ 'key_' + evt[1] + '_' + this.device ] = true;
        } else if (evt[0] == 'up'){
          this.inputState[ 'key_' + evt[1] + '_' + this.device ] = false;
        }
        
        else if (evt[0] == 'resize') {
          /* 1. retain old image data as much as possible
             2. if expanding, dirty rect on the entire expanded region. */
          // let [prevX, prevY] = [this.screen.canvas.width, this.screen.canvas.height];
          // this.screen.resizeCanvas();
          // let [newX, newY] = [this.screen.canvas.width, this.screen.canvas.height];
          // this.handleResize(prevX, prevY, newX, newY);
          this.inputState['resize_1'] = true;
        }


        // getting paranoid about inputs & state handling har har har
        // ex: how long do you allow the inputs to last? (so even if two inputs don't coincide exactly, within 0.05 ms, still register)
        // ex: if (window selected) => drag window     otherwise => create window process start

        // ____________________

        // RectBuffer: list of [(start x, y), (end x, y)]
        /* if the latest only has the start point... */
        if ((this.rectBuffer.length > 0) && ( this.rectBuffer[this.rectBuffer.length-1].length == 1 )){
          /* seek closing: pointerup, left mouse button + key c down */
          if (evt[0] == 'pup' && evt[1] == 0 && this.inputState['key_KeyC_' + str(1)] == true){
            this.rectBuffer[this.rectBuffer.length-1].push([
              this.inputState['mouse_x_1'], this.inputState['mouse_y_1']              
            ]);
          }

          /* if cancelled... pop. */
          if (evt[0] == 'cancel'){ 
            console.log(evt[0])
            this.rectBuffer.pop(); 
          }
        /* if the latest doesn't need to be closed */
        } else {
          /* seek opening:  pointerdown, left mouse button */
          if (evt[0] == 'pdown' && evt[1] == 0){ 
            this.rectBuffer.push([
              [this.inputState['mouse_x_1'], this.inputState['mouse_y_1']], 
              // pup should fill the second value          
            ]);
          }
        }
      }

      // For things that need to only update once:
      if (this.inputState['resize_1'] == true){
        
        if (this.renderMode == 0){
          let [prevX, prevY] = [this.screen.canvas.width, this.screen.canvas.height];
          this.screen.resizeCanvas();
          let [newX, newY] = [this.screen.canvas.width, this.screen.canvas.height];
          
          if (this.DR.tiled == true){
            this.DR.resize(...this.screen.latestDim()); 
          }
          
          this.handleResize(prevX, prevY, newX, newY); // if tiled mode i guess we won't care lolololol
         
          
        }

        
        this.inputState['resize_1'] = false;
      }

      // For events that only require the LATEST...?



      // if ((this.rectBuffer.length > 0)){ console.log(this.rectBuffer.length, this.rectBuffer[this.rectBuffer.length-1]) }
      

      // ____________________
      // Process each COMPLETED rectangle

      let w_to_add = [];
      for (let i = 0; i < this.rectBuffer.length; i++){
        if ( this.rectBuffer[this.rectBuffer.length-1].length == 1 ){ break; } /* we know the uncompleted rectangle is always the last one */
        
        let dict = {
          'posX': int(Math.min(this.rectBuffer[i][0][0],   this.rectBuffer[i][1][0])),
          'posY': int(Math.min(this.rectBuffer[i][0][1],   this.rectBuffer[i][1][1])),
          'sizeX': int(Math.abs(this.rectBuffer[i][1][0] - this.rectBuffer[i][0][0])),  // end - start
          'sizeY': int(Math.abs(this.rectBuffer[i][1][1] - this.rectBuffer[i][0][1])),
        
          'background_color': window[window[src].s_d["Color"]].randomHex()
        }

        /* [!] Optionally, prevent creation pf window if the size is too small. */
        if (dict['sizeX'] < 6 || dict['sizeY'] < 6){ continue; }

        // window[s_d["Window"]]
        let w1 = new window[window[src].s_d["Window"]].Window(dict, true);
        // console.log(w1.root.elements[0].settings['background_color'])

        // this.assignWindows([w1]);
        // console.log(w1.root.elements[0].settings)
        w_to_add.push(w1);
      }
      if (w_to_add.length > 0) { this.assignWindows(w_to_add); }

      // ____________________
      /* fully clear.
      but leave the last rectangle alone if it hasn't been COMPLETED (so the next update() can take care of it) */
      if ((this.rectBuffer.length > 0) && ( this.rectBuffer[this.rectBuffer.length-1].length == 1 )){
        this.rectBuffer = [ this.rectBuffer[this.rectBuffer.length-1]  ];
      } else {
        this.rectBuffer = [];
      }

      this.inputs.flush(); /* Remove events */
      // ____________________
      screen.triggerRender_v = true; /* trigger once */
      this.isUpdating_v = false; 
    }

    render(){
      if (screen.triggerRender_v == true){
      if (this.renderMode == 0){ this.DirtyRectRender(); }
      else if (this.renderMode == 1){ this.rawRender(); }
      else if (this.renderMode == 2){ this.plainRender(); }
      screen.triggerRender_v = false; /* turn off */
      }

    }
    /** [⭐] Ignore dirty rectangles and render by z-order.  */
    plainRender(){
      // TBA
    }

    /** [⭐] Ignore order & dirty rectangles and render by list order.  */
    rawRender(){
      for (let i = 0; i < this.windows.length; i++){
        /* for each window... 
        for each container in window...
          render each element managed within... */
        this.windows[i].rawRender(this.screen);
      }
      this.screen.render();
    }

    // ________________________________________________________________
    /** [⭐] Uses dirty rectangles to display elements within rectangles. */
    DirtyRectRender(){ // TBA: get the O(?) of every function (lol)
      this.DR.mergeRects(); /* [+] can disable, clean up */

      this.rects = this.DR.rects
      // console.log(this.rects.length)

      for (let i = 0; i < this.rects.length; i++){
        const rect = this.rects[i]; // [x1, y1, x2, y2]
        // console.log(rect)
        let bbox2 = rect.getBbox();

        // this.screen.clearRect(bbox2[0], bbox2[1], bbox2[2], bbox2[3]); // is this really necessary

        // Redraw back-to-front if they touch rect
        for (let w = 0; w < this.windows.length; w++) {
          let bbox1 = this.windows[w].getBbox();
          if (this.DR.intersects(bbox1, bbox2)) {

            this.windows[w].dirtyRender(this.screen, bbox2);

          }
        }
      }

      // How to handle inputs?

      // Task: Create new window
      // Start: 
      // (focused on background) && (Ctrl + N)
      // 

      // /* test dirty rectangles */
      // for (let i = 0; i < this.rects.length; i++){
      //   const bbox = this.rects[i].getBbox();
      //   this.screen.drawBorders(bbox[0], bbox[1], bbox[2], bbox[3]);
      // }
      this.screen.render();
      this.DR.clear();
    }
    handleResize(prevX, prevY, newX, newY){
      if (newX > prevX){ // add rectangle on the right
        this.DR.addRects([[ prevX, 0, newX, newY]]);
      }
      if (newY > prevY){ // add rectangle on the bottom
        this.DR.addRects([[0, prevY, newX, newY]]);

      }
    }

    // ________________________________________________________________
    assignWindows(windowList=[]){

      // this is something you should definitely mutex if you had multicore coding
      this.windows.push(...windowList);

      // there's no old bounds hehehe

      let pushList = []
      for (let i = 0; i < windowList.length; i++){
        pushList.push( windowList[i].getBbox() );
      }
      this.DR.addRects(pushList);
      // [+] let's calculate which rect it belongs to in tiled *later*
    }


  },

  /*
  a "Window" is a group of Containers.
    They are to be displayed using a WindowManager. 
    Its root should contain the largest area possible.

    Inputs given to one window are normally isolated from other windows.

  a "Container" is a group of Elements. 
    It can have only one element.

  For the sake of getting something done...
  assume that elements have more freedom than windows:
  - containers can have elements outside of the designated bbox
  - containers can have rotated elements
  - containers can zoomed in every element

  
  TODO:
  [ACTIONS]
  ⟹ Create/Launch Window 
    ⟹ Inside container (root) to register internal inputs, display basic bbox
    ⟹ Optional Insertion order
  ⟹ Resize & Reposition
    ⟹ Maximize (all variations: drag title to top, cycle through maximize button, win up arrow...)
    ⟹ Draggable bar container (title) VS Draggable root container (root)
    ⟹ Snapping & Tiling according to layout
    ⟹ Collapse (only bar container (title) visible)
  ⟹ Minimize (visibile = false, optionally disable feeding inputs or pause some processing)
    ⟹ hide animation (shrink, warp etc...)
  ⟹ Reorder / Focus (Alt Tab)
    ⟹ Optional slider menu to reorder ALL windows
  ⟹ Close/Terminate Window // is it necessary to always collapse the list, or can you set a delete-5-first threshold?
  

  Consider:
  [LAYOUTS]
  ⟹ Overlap Floating
  ⟹ Tiled
    ⟹ auto reflow (placement? resize too fill the screen)
    ⟹ coupled boundary (has shared borders)
    ⟹ grid algo?
  ⟹ Cascading (file cabinet)   nobody uses these lmao
  ⟹ Tabbed (browsers, file explorers, terminals, code editors)
  ⟹ Split-screen / Panes (overlapping but tiled bro)

  [CONTROLS?]
  ⟹ main application
  ⟹ child window (when main closes, child usually closes)
  ⟹ modal dialogie (Save Changes? prompt)
  ⟹ modeless dialogue/palette (Find & Replace simultaneous interaction w/ main?)
  ⟹ Pop-up/tooltip (when you hover, getting preview on text or a browser tab)

  ???
  doubly linked list
  a quadtree (or spatial hash)
  flat typed arrays
   windows array from bottom to top
   each window has its own screen with stored pixels? (how is that efficient? will that not destroy my memory?)
   */

  /** Creates default element. Add elements when desired.
   * 
   */
  Window: class {
    constructor(new_settings={}, containers=null){
      // console.log(this); // "Window" class
      // console.log(self); // window workspace root

      /* no proper logic yet */

      // _____________
      /* <insert custom settings unique to windows (not elements) here> */


      // _____________
      /* Create new base element/container if true. Don't if null. Assign container otherwise. */
      if (containers == true){
        let el = new window[window[src].s_d["Element"]].Element(new_settings, true);
        this.root = el.container;
        this.containers = [el.container];
      } else if (containers == null){
        
      } else {
        /* takes the first container as the root */
        this.root = containers[0];
        this.containers = containers;
      }
      // location
      // borrows element
    }

    getBbox(){
      let rootEl = this.root.elements[0].settings;
      return [ rootEl['posX'], rootEl['posY'], rootEl['posX'] + rootEl['sizeX'], rootEl['posY'] + rootEl['sizeY'] ] ;
    }

    // assignRoot()
    rawRender(screen){
      for (let i = 0; i < this.containers.length; i++){
        this.containers[i].rawRender(screen);
      }
    }

    // Windows can incorporate their own display manager to decide the order...
    // Containers can also do this... ughhhh
    
    dirtyRender(screen, rect){
      for (let i = 0; i < this.containers.length; i++){
        // this.containers[i].rawRender(screen); 
        /* would update pixels (inside element BUT) outside of bbox which is a no-no. 
        also use it to check that old windows still exist after resizing (not supported as of typing this) */
        this.containers[i].dirtyRender(screen, rect);
        // console.log('hey') // Worst case scenario (number of calls) as you draw more windows: 1 3 6 10 15 21 28 (should be less)

      }

    }

}

};



// list of things they don't tell you about:
// double buffer: to process a list while simultaneously updating it. ex: capture input events but avoid registering them twice or miss processing inputs
// mutex/gate: only one function call can manage some resource at a time. ex: multiple process wants to add & remove windows but they should be handled in sequence
// (do i need to force each function at the start to demand permission & end to release locks or something or is there an easier way to do all these?)


// window[src].Window = class {

})(); // call