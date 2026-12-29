import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut, setPersistence, browserLocalPersistence } from "firebase/auth";
import { getDataConnect } from "firebase/data-connect";
import { connectorConfig, listMemberApplications } from "@sajhamorcha/dataconnect";

const app = initializeApp({
  apiKey:"AIzaSyCS7vefeziP8ClNu3PuZC4cbynqNVMBV-E",
  authDomain:"sajha-morcha.firebaseapp.com",
  projectId:"sajha-morcha",
  storageBucket:"sajha-morcha.firebasestorage.app",
  messagingSenderId:"877045345739",
  appId:"1:877045345739:web:187059d601d5568e92da4e"
});
const auth=getAuth(app);
const dataConnect=getDataConnect(connectorConfig);
const loginScreen=document.getElementById("loginScreen");
const loginForm=document.getElementById("loginForm");
const loginError=document.getElementById("loginError");
const grid=document.getElementById("applicationGrid");
const emptyMessage=document.getElementById("emptyMessage");
const search=document.getElementById("search");
const stateFilter=document.getElementById("stateFilter");
const districtFilter=document.getElementById("districtFilter");
const statusFilter=document.getElementById("statusFilter");
let applications=[];

const text=value=>value==null||value===""?"-":String(value);
const escapeHtml=value=>text(value).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");

function fillSelect(select,values) {
  const current=select.value;
  const label=select===stateFilter?"All states":select===districtFilter?"All districts":"All statuses";
  select.innerHTML=`<option value="">${label}</option>`+[...new Set(values.filter(Boolean))].sort((a,b)=>String(a).localeCompare(String(b))).map(v=>`<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`).join("");
  if([...select.options].some(option=>option.value===current))select.value=current;
}

function getFiltered(){
  const term=search.value.trim().toLowerCase();
  return applications.filter(a=>(!term||Object.values(a).join(" ").toLowerCase().includes(term))&&(!stateFilter.value||a.state===stateFilter.value)&&(!districtFilter.value||a.district===districtFilter.value)&&(!statusFilter.value||a.status===statusFilter.value));
}

function render(){
  const filtered=getFiltered();
  document.getElementById("applicationCount").textContent=`${filtered.length} of ${applications.length} applications`;
  grid.innerHTML=filtered.map((a,index)=>`
    <article class="application-card" data-index="${applications.indexOf(a)}" style="animation-delay:${Math.min(index*35,350)}ms">
      <div class="card-top"><img class="photo-thumb" src="${text(a.photoDataUrl)}" alt="${escapeHtml(a.fullName)}"><div><div class="member-id">${escapeHtml(a.memberId)}</div><h3 class="card-name">${escapeHtml(a.fullName)}</h3><div style="font-size:12px;color:#738096">${escapeHtml(a.mobile)}</div></div></div>
      <div class="meta"><div><span>District</span>${escapeHtml(a.district)}</div><div><span>Age</span>${escapeHtml(a.age)}</div><div><span>Community</span>${escapeHtml(a.community)}</div><div><span>Occupation</span>${escapeHtml(a.occupation)}</div></div>
      <span class="status">${escapeHtml(a.status)}</span>
    </article>`).join("");
  emptyMessage.style.display=filtered.length?"none":"block";
  document.querySelectorAll(".application-card").forEach(card=>card.addEventListener("click",()=>openDetail(applications[Number(card.dataset.index)])));
}

function openDetail(a){
  document.getElementById("detailMemberId").textContent=a.memberId||"-";
  document.getElementById("detailName").textContent=a.fullName||"-";
  const fields=[
    ["Father / Husband",a.parentName],["Gender",a.gender],["Date of birth",a.dateOfBirth],["Age",a.age],["Mobile",a.mobile],
    ["State",a.state],["District",a.district],["Lok Sabha",a.lokSabha],["Assembly",a.assembly],["Address",a.address],
    ["Community",a.community],["Occupation",a.occupation],["Class",a.className],["Ward",a.wardNumber],["Local body",a.localBody],
    ["Education",a.education],["Aadhaar",a.aadhaar],["Voter ID",a.voterId],["Political affiliation",a.politicalAffiliation],
    ["Social work",a.socialWork],["Place",a.place],["Application date",a.applicationDate],["Status",a.status],["Submitted",a.submittedAt]
  ];
  document.getElementById("detailGrid").innerHTML=fields.map(([label,value])=>`<div class="detail-item"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`).join("");
  const photo=document.getElementById("detailPhoto"),signature=document.getElementById("detailSignature");
  photo.src=text(a.photoDataUrl);signature.src=text(a.signatureDataUrl);photo.onerror=()=>photo.removeAttribute("src");signature.onerror=()=>signature.removeAttribute("src");
  document.getElementById("detailModal").classList.add("open");
}

function openLightbox(image){document.getElementById("lightboxImage").src=image.src;document.getElementById("lightbox").classList.add("open")}
async function loadApplications(){
  try{const result=await listMemberApplications(dataConnect);applications=result.data.memberApplications||[];fillSelect(stateFilter,applications.map(a=>a.state));fillSelect(districtFilter,applications.map(a=>a.district));fillSelect(statusFilter,applications.map(a=>a.status));render()}
  catch(error){console.error(error);emptyMessage.style.display="block";emptyMessage.textContent="Applications load nahi hui."}
}

[search,stateFilter,districtFilter,statusFilter].forEach(element=>element.addEventListener(element===search?"input":"change",render));
document.getElementById("clearFilters").addEventListener("click",()=>{search.value="";stateFilter.value="";districtFilter.value="";statusFilter.value="";render()});
document.getElementById("refreshButton").addEventListener("click",loadApplications);
document.getElementById("closeDetail").addEventListener("click",()=>document.getElementById("detailModal").classList.remove("open"));
document.getElementById("detailModal").addEventListener("click",event=>{if(event.target.id==="detailModal")event.currentTarget.classList.remove("open")});
document.getElementById("detailPhoto").addEventListener("click",event=>openLightbox(event.currentTarget));
document.getElementById("detailSignature").addEventListener("click",event=>openLightbox(event.currentTarget));
document.getElementById("closeLightbox").addEventListener("click",()=>document.getElementById("lightbox").classList.remove("open"));
document.getElementById("lightbox").addEventListener("click",event=>{if(event.target.id==="lightbox")event.currentTarget.classList.remove("open")});
document.getElementById("dashboardNav").addEventListener("click",()=>location.href="./admin");
document.getElementById("weeklyNav").addEventListener("click",()=>location.href="./admin#weekly");
document.getElementById("logoutButton").addEventListener("click",()=>signOut(auth));

loginForm.addEventListener("submit",async event=>{
  event.preventDefault();loginError.textContent="";
  const id=document.getElementById("loginId").value.trim();
  const email=id.includes("@")?id:`${id.toLowerCase()}@sajhamorcha.in`;
  try{await signInWithEmailAndPassword(auth,email,document.getElementById("loginPassword").value);if(auth.currentUser?.email!=="raikaji@sajhamorcha.in")throw new Error("Unauthorized");loginScreen.classList.add("hidden");loadApplications()}
  catch(error){console.error(error);loginError.textContent="Invalid ID or password."}
});
setPersistence(auth,browserLocalPersistence).then(()=>{
  onAuthStateChanged(auth,user=>{
    if(user?.email==="raikaji@sajhamorcha.in"){loginScreen.classList.add("hidden");loadApplications()}else{loginScreen.classList.remove("hidden");applications=[];grid.innerHTML=""}
  });
}).catch(error=>{
  console.error("Auth persistence setup failed:",error);
  loginError.textContent="Login session could not be restored.";
});
