document.addEventListener("DOMContentLoaded",()=>{

/* =====================
   ELEMENT
===================== */
const app = document.getElementById("app");
const map = document.getElementById("map");
const pinLayer = document.getElementById("pinLayer");
const lineLayer = document.getElementById("lineLayer");

const routePanel = document.getElementById("routePanel");
const fromCity = document.getElementById("fromCity");
const toCity = document.getElementById("toCity");
const searchBtn = document.getElementById("searchBtn");
const routeResult = document.getElementById("routeResult");

const sortFast = document.getElementById("sortFast");
const sortCheap = document.getElementById("sortCheap");

const cityPopup = document.getElementById("cityPopup");
const cityInput = document.getElementById("cityInput");
const saveCityBtn = document.getElementById("saveCityBtn");
const closeCityBtn = document.getElementById("closeCityBtn");

const connectPopup = document.getElementById("connectPopup");
const targetCity = document.getElementById("targetCity");
const distanceInput = document.getElementById("distanceInput");
const transportMode = document.getElementById("transportMode");
const saveConnectBtn = document.getElementById("saveConnectBtn");
const closeConnectBtn = document.getElementById("closeConnectBtn");

/* =====================
   DATA
===================== */
let cities = JSON.parse(localStorage.getItem("cities")) || [];
let links  = JSON.parse(localStorage.getItem("links")) || [];

let clickX = 0;
let clickY = 0;
let sourceCity = "";
let sortMode = "fast";

/* =====================
   DOUBLE CLICK MAP
===================== */
app.addEventListener("dblclick",(e)=>{

if(e.target.id !== "map") return;

const rect = map.getBoundingClientRect();

clickX = e.clientX - rect.left;
clickY = e.clientY - rect.top;

cityPopup.classList.remove("hidden");

let w = cityPopup.offsetWidth;
let h = cityPopup.offsetHeight;

let px = clickX;
let py = clickY;

if(px + w > rect.width) px = rect.width - w - 10;
if(py + h > rect.height) py = rect.height - h - 10;
if(px < 10) px = 10;
if(py < 10) py = 10;

cityPopup.style.left = px + "px";
cityPopup.style.top = py + "px";

});

/* =====================
   CLOSE
===================== */
closeCityBtn.onclick=()=>{
cityPopup.classList.add("hidden");
};

closeConnectBtn.onclick=()=>{
connectPopup.classList.add("hidden");
};

/* =====================
   SAVE CITY
===================== */
saveCityBtn.onclick=()=>{

let name = cityInput.value.trim();
if(name=="") return;

cities.push({
name:name,
x:clickX,
y:clickY
});

cityInput.value="";
cityPopup.classList.add("hidden");

saveData();
render();

};

/* =====================
   OPEN CONNECT
===================== */
function openConnect(name,x,y){

sourceCity = name;

connectPopup.classList.remove("hidden");

targetCity.value = "";
distanceInput.value = "";
transportMode.value = "Pesawat";

const rect = map.getBoundingClientRect();
const w = connectPopup.offsetWidth;
const h = connectPopup.offsetHeight;

let px = x;
let py = y;

if(px + w > rect.width) px = rect.width - w - 10;
if(py + h > rect.height) py = rect.height - h - 10;
if(px < 10) px = 10;
if(py < 10) py = 10;

connectPopup.style.left = px + "px";
connectPopup.style.top = py + "px";

}

/* =====================
   SAVE CONNECT
===================== */
saveConnectBtn.onclick=()=>{

let target = targetCity.value.trim();
let km = parseInt(distanceInput.value);
let mode = transportMode.value;

if(target=="") return;
if(isNaN(km)) return;

links.push({
from:sourceCity,
to:target,
km:km,
mode:mode
});

targetCity.value="";
distanceInput.value="";

connectPopup.classList.add("hidden");

saveData();
render();

};

/* =====================
   DELETE CITY
===================== */
function deleteCity(name){

if(!confirm("Hapus kota "+name+" ?")) return;

cities = cities.filter(c=>c.name!==name);
links = links.filter(l=>l.from!==name && l.to!==name);

saveData();
render();

}

/* =====================
   STORAGE
===================== */
function saveData(){
localStorage.setItem("cities",JSON.stringify(cities));
localStorage.setItem("links",JSON.stringify(links));
}

/* =====================
   DRAW
===================== */
function render(){

pinLayer.innerHTML="";
lineLayer.innerHTML="";

if(cities.length>=2){
routePanel.classList.remove("hidden");
}else{
routePanel.classList.add("hidden");
}

/* PIN */
cities.forEach(c=>{

let pin = document.createElement("div");
pin.className="pin";
pin.style.left=(c.x-13)+"px";
pin.style.top=(c.y-26)+"px";
pinLayer.appendChild(pin);

let box = document.createElement("div");
box.className="labelBox";
box.style.left=(c.x+18)+"px";
box.style.top=(c.y-10)+"px";

box.innerHTML=`
<span>${c.name}</span>
<button class="btnConnect">🔗</button>
<button class="btnDelete">🗑</button>
`;

pinLayer.appendChild(box);

box.querySelector(".btnConnect").onclick=()=>{
openConnect(c.name,c.x+40,c.y+20);
};

box.querySelector(".btnDelete").onclick=()=>{
deleteCity(c.name);
};

});

/* GARIS */
links.forEach(l=>{

let a = cities.find(x=>x.name===l.from);
let b = cities.find(x=>x.name===l.to);

if(!a || !b) return;

let color="black";

if(l.mode=="Kereta") color="green";
if(l.mode=="Bus") color="purple";
if(l.mode=="Pesawat") color="black";

lineLayer.innerHTML += `
<line
x1="${a.x}" y1="${a.y}"
x2="${b.x}" y2="${b.y}"
stroke="${color}"
stroke-width="3"
/>

<text
x="${(a.x+b.x)/2}"
y="${(a.y+b.y)/2}"
font-size="12"
fill="${color}">
${l.km}
</text>
`;

});

}

/* =====================
   SEARCH FINAL + SORT
===================== */
searchBtn.onclick=()=>{

let from = fromCity.value.trim();
let to   = toCity.value.trim();

let data = links.filter(x=>x.from===from && x.to===to);

if(data.length===0){
routeResult.innerHTML="Rute tidak ditemukan";
return;
}

let hasil=[];

data.forEach(r=>{

let speed=0;
let price=0;

if(r.mode==="Pesawat"){
speed=800;
price=1000;
}

if(r.mode==="Kereta"){
speed=120;
price=500;
}

if(r.mode==="Bus"){
speed=80;
price=100;
}

hasil.push({
name:r.from+" - "+r.to,
mode:r.mode,
km:r.km,
time:r.km/speed,
cost:r.km*price
});

});

/* SORTIR */
if(sortMode==="fast"){
hasil.sort((a,b)=>a.time-b.time);
}else{
hasil.sort((a,b)=>a.cost-b.cost);
}

let html="";

hasil.forEach(r=>{

html += `
<div class="routeItem">
<b>${r.name}</b><br>
Transportasi: ${r.mode}<br>
Jarak: ${r.km} km<br>
Durasi: ${r.time.toFixed(1)} jam<br>
Biaya: Rp${r.cost.toLocaleString("id-ID")}
</div>
`;

});

routeResult.innerHTML = html;

};

/* =====================
   SORT BUTTON FINAL
===================== */
sortFast.onclick=()=>{
sortMode="fast";
sortFast.classList.add("active");
sortCheap.classList.remove("active");
searchBtn.click();
};

sortCheap.onclick=()=>{
sortMode="cheap";
sortCheap.classList.add("active");
sortFast.classList.remove("active");
searchBtn.click();
};

/* =====================
   START
===================== */
render();

});