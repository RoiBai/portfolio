const portrait=document.querySelector('.profile-portrait');
if(portrait){
 let revealed=false;
 // colour waits until the opening line drawing has finished (portrait-intro.js)
 const reveal=()=>{if(revealed||document.documentElement.classList.contains('rb-intro'))return;revealed=true;portrait.classList.add('is-color');portrait.setAttribute('aria-pressed','true');portrait.setAttribute('aria-label','Portrait revealed in color');};
 for(const type of ['pointerenter','click','focus'])portrait.addEventListener(type,reveal);
 document.addEventListener('rb:intro-done',()=>{if(portrait.matches(':hover'))reveal();});
}

// Project questions are no longer filters: the full list is always visible.
try{sessionStorage.removeItem("portfolio:project-question:v1");}catch{}
