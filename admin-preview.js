const slides=[
{name:"Valentina",image:"assets/petfinder/Valentina/7ef57074-f00c-4287-92e6-49eb1856e02f.jpg",active:true},
{name:"Diego",image:"assets/petfinder/Diego/ab45258d-8dea-4b82-90bd-56320414c1ec.jpg",active:true},
{name:"Harvey",image:"assets/petfinder/Harvey/109bb6e8-1161-4570-bbba-82e72a8d2971.jpg",active:true},
{name:"Melody",image:"assets/petfinder/Melody/5cc35096-fdd1-4de0-bdf3-2b23124f12d6.jpg",active:true},
{name:"Paloma",image:"assets/petfinder/Paloma/062d1347-ef57-4109-af04-04f58406c392.jpg",active:false},
{name:"Claudia",image:"assets/petfinder/Claudia/1a0d0d11-c5b1-4e4f-8589-6fd03948cb2f.jpg",active:false},
{name:"Raymond",image:"assets/petfinder/Raymond/9cadfc13-4334-46ad-b212-a1556aa5e68b.jpg",active:false},
{name:"Wally",image:"assets/petfinder/Wally/b4d8d19d-a485-4fe7-ab13-6205d407c0b7.jpg",active:false},
{name:"Mookii",image:"assets/petfinder/Mookii/76dfe259-94c9-4e1d-b6ca-45a847197db7.jpg",active:false},
{name:"Pandora",image:"assets/petfinder/Pandora/d8ee0dec-d463-4f43-879e-8cc089c98d50.jpg",active:false}
];
let activeIndex=0;
let rotationTimer=null;
const storageKey="nplbAdminCarouselPreview";
const $=s=>document.querySelector(s);
const login=$("#loginScreen"),app=$("#adminApp");
function restorePreviewSettings(){try{const saved=JSON.parse(localStorage.getItem(storageKey)||"null");if(!saved)return;if(Array.isArray(saved.slides)){const byName=new Map(saved.slides.map(s=>[s.name,s]));slides.sort((a,b)=>(saved.slides.findIndex(s=>s.name===a.name))-(saved.slides.findIndex(s=>s.name===b.name)));slides.forEach(s=>{const old=byName.get(s.name);if(old)s.active=!!old.active})}if(saved.interval)$("#slideInterval").value=String(saved.interval);if(saved.style)$("#carouselStyle").value=saved.style}catch(error){console.warn("Could not restore local preview settings",error)}}
function startRotation(){if(rotationTimer)clearInterval(rotationTimer);const delay=(Number($("#slideInterval").value)||4)*1000;rotationTimer=setInterval(()=>{if(!app.hidden&&visible().length>1)showSlide(activeIndex+1)},delay)}
function enter(){login.hidden=true;app.hidden=false;renderSlides();renderMini();showSlide(0);startRotation()}
function leave(){app.hidden=true;login.hidden=false}
$("#previewDashboard").addEventListener("click",enter);
$("#signOutDemo").addEventListener("click",leave);
$("#signInDemo").addEventListener("click",()=>alert("Secure sign-in is not connected in this design preview. Use “Preview the dashboard” to explore."));
function visible(){return slides.filter(s=>s.active)}
function showSlide(i){const list=visible();if(!list.length){$("#previewImage").removeAttribute("src");$("#previewName").textContent="Choose a photo";$("#previewPosition").textContent="0 / 0";return}activeIndex=(i+list.length)%list.length;const s=list[activeIndex];$("#previewImage").src=s.image;$("#previewImage").alt=s.name;$("#previewName").textContent=s.name;$("#previewPosition").textContent=(activeIndex+1)+" / "+list.length}
function renderMini(){const node=$("#miniCarousel");node.innerHTML=visible().slice(0,4).map(s=>'<div class="mini-slide"><img src="'+s.image+'" alt="'+s.name+'"><span>'+s.name+'</span></div>').join("");$("#slideCount").textContent=visible().length}
function renderSlides(){const node=$("#slideList");node.innerHTML=slides.map((s,i)=>'<div class="slide-row"><input type="checkbox" aria-label="Show '+s.name+'" data-active="'+i+'" '+(s.active?'checked':'')+'><img src="'+s.image+'" alt="'+s.name+'"><div><strong>'+s.name+'</strong><small>Petfinder photo · '+(s.active?'On homepage':'Not displayed')+'</small></div><div class="slide-actions"><button type="button" data-up="'+i+'" aria-label="Move '+s.name+' up">↑</button><button type="button" data-down="'+i+'" aria-label="Move '+s.name+' down">↓</button></div></div>').join("");node.querySelectorAll("[data-active]").forEach(el=>el.addEventListener("change",()=>{slides[Number(el.dataset.active)].active=el.checked;activeIndex=0;renderSlides();renderMini();showSlide(0)}));node.querySelectorAll("[data-up]").forEach(el=>el.addEventListener("click",()=>move(Number(el.dataset.up),-1)));node.querySelectorAll("[data-down]").forEach(el=>el.addEventListener("click",()=>move(Number(el.dataset.down),1)))}
function move(i,d){const j=i+d;if(j<0||j>=slides.length)return;[slides[i],slides[j]]=[slides[j],slides[i]];renderSlides();renderMini();showSlide(0)}
$("#prevSlide").addEventListener("click",()=>showSlide(activeIndex-1));
$("#nextSlide").addEventListener("click",()=>showSlide(activeIndex+1));
$("#slideInterval").addEventListener("change",startRotation);
$("#saveSlides").addEventListener("click",()=>{localStorage.setItem(storageKey,JSON.stringify({slides:slides.map(s=>({name:s.name,active:s.active})),interval:$("#slideInterval").value,style:$("#carouselStyle").value}));alert("Your choices are saved in this browser only. They are not shared with other admins or published to the public website yet.")});
$("#catInfoButton").addEventListener("click",()=>alert("Petfinder syncing and cat review tools are planned for the next development stage."));
document.querySelectorAll("[data-placeholder]").forEach(el=>el.addEventListener("click",()=>alert(el.dataset.placeholder+" will be added in the next stage.")));
function changeView(name){document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id==="view-"+name));document.querySelectorAll(".side-link").forEach(b=>b.classList.toggle("active",b.dataset.view===name));const title=name==="photos"?"Photos & Content":name[0].toUpperCase()+name.slice(1);$("#topTitle").textContent=title;document.querySelector(".sidebar").classList.remove("open");window.scrollTo(0,0)}
document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>changeView(b.dataset.view)));
document.querySelectorAll("[data-goto]").forEach(b=>b.addEventListener("click",()=>changeView(b.dataset.goto)));
$("#mobileMenu").addEventListener("click",()=>document.querySelector(".sidebar").classList.toggle("open"));
restorePreviewSettings();
