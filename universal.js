/* First script to load. Contains functions that may be used in main.html and other custom js files... */


// TODO: support for other github urls that use a different prefix, or those that decide to use a relative prefix

function not(...bools){
    return bools.some((b) => !b);
}

function str(string_v){ return string_v.toString(); }
function int(x){ 
    return x | 0; // warning: 32-bit overflow
    // return Math.trunc(x)
}

function getRandomInt(min, max) {
  min = Math.ceil(min);
  max = Math.floor(max);
  return Math.floor(Math.random() * (max - min + 1)) + min;
}


// getRandomInt(1, 6); 1/6 dice



/** [⭐] Get url relative to base url (C:{path}) from target url (C:{path} or .{path})  
 * Allowed to have redundancies: `./../folder1/folder1` -> `./folder1`   
 * Do not end with `/`  
 * ```js
    baseURL_v = 'C:/folder1/folder2'
    targets_d = [
    `C:/folder1/folder2b/duck.js`,
    `./../folder2b/duck.js`,
    `./folder3/../../../folder1/folder2b/duck.js
    `];

    for (let i=0; i<targets_d.length; i++){
        console.log(getRelativeURL_f(baseURL_v, targets_d[i]));
    }
 * ```
 * Returns: `./../folder2b/duck.js`  
 * [❗] needs validation because i don't get it 
*/
function getRelativeURL_f(baseURL_v, targetURL_v){
    /* Assuming baseURL doesn't need to be cleaned, */
    var baseParts_d = baseURL_v.split('/');
    var targetParts_d = targetURL_v.split('/');
    
    var cleanedParts_d = {};
    var relLayer_v = 0;
    
    const start_v = -baseParts_d.length + 1
    if (targetParts_d[0] == "C:"){
        relLayer_v = start_v /* 0: folder you are in? */
    }
    
    /* Get (relative index, folders/files) */
    for (let i=0; i<targetParts_d.length; i++){
        if (targetParts_d[i] == '..'){        
            relLayer_v -= 1; 
            cleanedParts_d[str(relLayer_v)] = null;
        } else {
            cleanedParts_d[str(relLayer_v)] = targetParts_d[i];
            relLayer_v += 1;
        }     
        // console.log(cleanedParts_d)
    }

    /* Get cleaned './' or 'C:/' targets */
    targetParts_d = [];
    let keys_v = Object.keys(cleanedParts_d).sort((a, b) => Number(a) - Number(b)).map(Number)

    targetParts_d.push('.');
    /* Account for outside folder*/
    if ((keys_v[0] <= 0) && (cleanedParts_d['0'] != baseParts_d.at(-1))){
        if (cleanedParts_d[str(0)] != '.' ){
            for (let i=start_v+1; i < 0; i++){
                targetParts_d.push('..')
            } 
            targetParts_d.push( cleanedParts_d[str(0)]);
        }
    } 

    for (let i=1; i< keys_v.at(-1) + 1 ; i++){
        targetParts_d.push( cleanedParts_d[str(i)] );
    }

    return targetParts_d.join('/');
}

function getBaseURL_f(){
    //  window.location.href.split("file:///")
    // return window.location.href.split("://").pop().split('/').slice(0, -1).join('/');
    return window.location.href.substring(0, window.location.href.lastIndexOf('/'));
}

/** [⭐] Load JS scripts, and any of their dependencies.  
 * List of sources (strings) can be absolute or relative file path, or urls.  
 * Avoids loading duplicate files in sources.  
 * 
 * For each local JS script, 
 * ```js 
 * window.[`the file's relative url`].init()
 * ``` 
 * is called to obtain dependencies.
*/
async function loadScripts_f(SCRIPT_SOURCES_d, waitTime=50) {
    
var SCRIPTS_d = [...SCRIPT_SOURCES_d];  
var ALL_SCRIPTS_d = [];
/* Include all imports required until none are left in the list. */

const baseURL_v = getBaseURL_f();

/* Gives current folder. Ex: C:/<chain of folders>/_fromScratch */

while (SCRIPTS_d.length > 0){
    window.source_v = ''; /* shared temporary variable */

    var IS_SCRIPT_LOADED_d = SCRIPTS_d.map(() => false);
    var SCRIPTS_TO_ADD_d = [];

    // var SCRIPT_REFERENCE_d = {};

    for (let i=0; i<SCRIPTS_d.length; i++){
        /* Get script name. Last word between "/" and ".js" */
        let script_source_v = SCRIPTS_d[i].replaceAll('\\', '/'); 
        /* DO NOT make var due to script.onload ending up loading same script twice? 
        
        window.source_v = document.currentScript.getAttribute('src');
        window[window.source_v] = {

        local scope? */
        const script_name_v = script_source_v.split('/').pop().replace(/\.js$/, '');
        /* ---- if not a web url, add to recursively import later */
        if ( script_source_v.indexOf("://") < 0 ){ 
            /* change to the most base version */
            
            // console.log(getRelativeURL_f(baseURL_v, script_source_v))
            script_source_v = getRelativeURL_f(baseURL_v, script_source_v)
            /* using relative instead of absolute because i don't want to get doxxed */

            ALL_SCRIPTS_d.push(script_source_v);
        }

        /* Do not reinitialize scripts. */
        let unique_source_v = true;
        for (let i2=0; i2<ALL_SCRIPTS_d.length - 1; i2++){
            if (script_source_v == ALL_SCRIPTS_d[i2]){ 
                unique_source_v = false; 
                IS_SCRIPT_LOADED_d[i] = true;
                break; }
        }
        if (unique_source_v == false){
            continue;
        }

        var script = document.createElement('script'); 
        script.type = 'text/javascript'; script.src = urlPrefix + script_source_v;        

        /* Start the initializer of each, which may add imports to the list. */ 
        /* ---- upon loading, call function, turn off gate. */
        script.onload = async function() {
            // console.log('load', script_name_v, script_source_v)
            // await new Promise(r => setTimeout(r, 100));
        /* ---- ignore if url */
        if ( script_source_v.indexOf("://") > -1 ){ 
            IS_SCRIPT_LOADED_d[i] = true;
            return; }
        
        if (window[script_source_v] && typeof window[script_source_v].init === 'function') {
            try {
                const TMP_d = window[script_source_v].init();

                /* Ex: _windows.js depends on _element.js

                */
                // SCRIPT_REFERENCE_d[script_source_v] = TMP_d;

                // SCRIPTS_TO_ADD_d = window[script_source_v][script_name_v](); /* [?] can init be be the script name itself? */
                
                /* [?] validation? source isn't malicious or failed to initialize properly? */
                
                if (Array.isArray(TMP_d)){
                    SCRIPTS_TO_ADD_d.push(...TMP_d);
                }
            } catch (error) {
                console.warn('init() failed\n', error);
            }
        }
        // if (typeof window[script_source_v] === 'function') {}
        else { console.warn(`Initializer not found: "${script_name_v}"`); }
        IS_SCRIPT_LOADED_d[i] = true;  
        };
        document.head.appendChild(script);
    }

    /* Wait until all have been loaded. */
    while (true){
        await new Promise(r => setTimeout(r, waitTime));
        var break_out_v = true;
        for (let i=0; i<IS_SCRIPT_LOADED_d.length; i++){
            if (IS_SCRIPT_LOADED_d[i] == false){
                break_out_v = false;
                break;
            }
        }
        if (break_out_v == true){
            break;
        } 
    }
    
    /* Add new imports to initialize. */
    SCRIPTS_d = []; 
    for (let i=0; i<SCRIPTS_TO_ADD_d.length; i++){
        /* Do not reinitialize scripts. */
        /* [?] if for some reason you have two copies of the same script in different folders
         i can't distinguish without ID-ing each "module"
         so assume each has a fixed hierarchical setup... 
        */
        const script_source_v = SCRIPTS_TO_ADD_d[i];
        if (ALL_SCRIPTS_d.indexOf(script_source_v) < 0){
            SCRIPTS_d.push(script_source_v);
        }
    }    
} 
return ALL_SCRIPTS_d;
}

/** [⭐] TODO  
 * Synchronize initializing  
 * For each local JS script,   
 * ```js 
 * window.[`the file's relative url`].init2()
 * ``` 
 * is called which waits for all requirements to be met, then continues to run.
 */ 
async function initScripts_f(ALL_SCRIPTS_d){
    /* Call each function once, each implemented with gates that wait for the other. 
       [?] idk how to do callbacks LOL
    */ 
    let PROMISES_TO_WAIT_FOR_d = [];
    for (let i=0; i<ALL_SCRIPTS_d.length; i++){
        const script_source_v = ALL_SCRIPTS_d[i];

        /* If the source has init2... */
        if (window[script_source_v] && typeof window[script_source_v].init2 === 'function') {
            try {
                const TMP_d = window[script_source_v].init2(); /* [x] promises */
                    
                PROMISES_TO_WAIT_FOR_d.push(TMP_d);

            } catch (error) {
                console.warn('init2() failed\n', error);
            }
        }
    }    

    /* Wait for all to be initialized. */
    // const results = await Promise.all(PROMISES_TO_WAIT_FOR_d);
    const results = await Promise.allSettled(PROMISES_TO_WAIT_FOR_d); 
    /* allow partial failures */
    results.forEach((result) => {
    if (result.status === "fulfilled") {
        // console.log("Success:", result.value);
    } else {
        console.warn("Failed:", result.reason);
    }
    });
}
