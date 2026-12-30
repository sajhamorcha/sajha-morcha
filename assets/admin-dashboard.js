import { initializeApp } from "firebase/app";
import { getDataConnect } from "firebase/data-connect";
import {
  getAuth,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  setPersistence,
  browserLocalPersistence
} from "firebase/auth";
import { connectorConfig, listMemberApplications } from "@sajhamorcha/dataconnect";

const app = initializeApp({
  apiKey: "AIzaSyCS7vefeziP8ClNu3PuZC4cbynqNVMBV-E",
  authDomain: "sajha-morcha.firebaseapp.com",
  projectId: "sajha-morcha",
  storageBucket: "sajha-morcha.firebasestorage.app",
  messagingSenderId: "877045345739",
  appId: "1:877045345739:web:187059d601d5568e92da4e"
});

const auth = getAuth(app);
window.adminAuth = auth;
const dataConnect = getDataConnect(connectorConfig);
const elements = Object.fromEntries([
  "search","stateFilter","districtFilter","statusFilter","dateFrom","clearFilters","refreshButton","exportButton",
  "logoutButton","loginScreen","loginForm","loginId","loginPassword","loginError",
  "rows","message","visibleCount","totalCount","weekCount","weekChange","stateCount","completeCount",
  "weeklyChart","districtBreakdown","applicationsSection","applicationsNav","weeklyNav","menuButton","sidebar","reportPeriod"
].map(id => [id, document.getElementById(id)]));

let applications = [];

const text = value => value == null || value === "" ? "-" : String(value);
const escapeHtml = value => text(value).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");

function submittedDate(application) {
  const value = application.submittedAt;
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function fillSelect(select, values) {
  const current = select.value;
  select.innerHTML = `<option value="">${select === elements.stateFilter ? "All states" : select === elements.districtFilter ? "All districts" : "All statuses"}</option>` +
    values.sort((a,b) => a.localeCompare(b)).map(value => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`).join("");
  if (values.includes(current)) select.value = current;
}

function updateFilterOptions() {
  fillSelect(elements.stateFilter, [...new Set(applications.map(a => text(a.state)).filter(v => v !== "-"))]);
  fillSelect(elements.districtFilter, [...new Set(applications.map(a => text(a.district)).filter(v => v !== "-"))]);
  fillSelect(elements.statusFilter, [...new Set(applications.map(a => text(a.status)).filter(v => v !== "-"))]);
}

function getFiltered() {
  const search = elements.search.value.trim().toLowerCase();
  const state = elements.stateFilter.value;
  const district = elements.districtFilter.value;
  const status = elements.statusFilter.value;
  const dateFrom = elements.dateFrom.value;

  return applications.filter(application => {
    const haystack = Object.values(application).join(" ").toLowerCase();
    const date = submittedDate(application);
    return (!search || haystack.includes(search))
      && (!state || application.state === state)
      && (!district || application.district === district)
      && (!status || application.status === status)
      && (!dateFrom || (date && date >= new Date(`${dateFrom}T00:00:00`)));
  });
}

function startOfWeek(date) {
  const copy = new Date(date);
  const day = copy.getDay();
  copy.setHours(0,0,0,0);
  copy.setDate(copy.getDate() - (day === 0 ? 6 : day - 1));
  return copy;
}

function renderKpis(filtered) {
  elements.totalCount.textContent = applications.length.toLocaleString("en-IN");
  elements.stateCount.textContent = new Set(applications.map(a => a.state).filter(Boolean)).size;
  elements.completeCount.textContent = applications.filter(a => a.photoDataUrl && a.signatureDataUrl && a.aadhaar).length;

  const now = new Date();
  const weekStart = startOfWeek(now);
  const lastWeekStart = new Date(weekStart); lastWeekStart.setDate(lastWeekStart.getDate() - 7);
  const thisWeek = applications.filter(a => { const d = submittedDate(a); return d && d >= weekStart; }).length;
  const lastWeek = applications.filter(a => { const d = submittedDate(a); return d && d >= lastWeekStart && d < weekStart; }).length;
  const change = lastWeek === 0 ? (thisWeek > 0 ? 100 : 0) : Math.round(((thisWeek - lastWeek) / lastWeek) * 100);

  elements.weekCount.textContent = thisWeek.toLocaleString("en-IN");
  elements.weekChange.textContent = `${change >= 0 ? "▲" : "▼"} ${Math.abs(change)}% vs previous week`;
  elements.visibleCount.textContent = `${filtered.length} records`;
}

function renderWeekly(filtered) {
  const now = new Date();
  const currentWeek = startOfWeek(now);
  const buckets = [];
  for (let i = 7; i >= 0; i--) {
    const start = new Date(currentWeek); start.setDate(start.getDate() - i * 7);
    const end = new Date(start); end.setDate(end.getDate() + 7);
    const count = filtered.filter(a => { const d = submittedDate(a); return d && d >= start && d < end; }).length;
    buckets.push({ label:start.toLocaleDateString("en-IN",{day:"2-digit",month:"short"}), count });
  }
  const max = Math.max(...buckets.map(b => b.count), 1);
  elements.weeklyChart.innerHTML = buckets.map((bucket,index) => `
    <div class="bar-group">
      <span class="bar-value">${bucket.count}</span>
      <div class="bar" style="height:${Math.max(3,(bucket.count/max)*150)}px;animation-delay:${index*.04}s"></div>
      <span class="bar-label">${bucket.label}</span>
    </div>
  `).join("");
}

function renderDistricts(filtered) {
  const counts = {};
  filtered.forEach(a => { if (a.district) counts[a.district] = (counts[a.district] || 0) + 1; });
  const top = Object.entries(counts).sort((a,b) => b[1]-a[1]).slice(0,5);
  const max = top[0]?.[1] || 1;
  elements.districtBreakdown.innerHTML = top.length ? top.map(([district,count]) => `
    <div class="breakdown-row"><span>${escapeHtml(district)}</span><div class="track"><i style="width:${(count/max)*100}%"></i></div><strong>${count}</strong></div>
  `).join("") : '<div class="empty" style="padding:20px">No district data</div>';
}

function renderTable(filtered) {
  elements.rows.innerHTML = filtered.map(application => `
    <tr>
      <td><strong>${escapeHtml(application.memberId)}</strong></td>
      <td>${escapeHtml(application.fullName)}</td>
      <td>${escapeHtml(application.mobile)}</td>
      <td>${escapeHtml(application.gender)}</td>
      <td>${escapeHtml(application.age)}</td>
      <td>${escapeHtml(application.state)}</td>
      <td>${escapeHtml(application.district)}</td>
      <td>${escapeHtml(application.address)}</td>
      <td>${escapeHtml(application.community)}</td>
      <td>${escapeHtml(application.occupation)}</td>
      <td>${escapeHtml(application.className)}</td>
      <td>${escapeHtml(application.aadhaar)}</td>
      <td>${escapeHtml(application.voterId)}</td>
      <td>${application.photoDataUrl ? `<img class="photo" src="${text(application.photoDataUrl)}" alt="">` : "-"}</td>
      <td>${application.signatureDataUrl ? `<img class="photo" src="${text(application.signatureDataUrl)}" alt="">` : "-"}</td>
      <td><span class="badge">${escapeHtml(application.status)}</span></td>
      <td>${escapeHtml(application.submittedAt)}</td>
    </tr>
  `).join("");
  elements.message.style.display = filtered.length ? "none" : "block";
  elements.message.textContent = applications.length ? "No matching applications." : "No applications found.";
}

function render() {
  const filtered = getFiltered();
  renderKpis(filtered);
  renderWeekly(filtered);
  renderDistricts(filtered);
  renderTable(filtered);
  elements.reportPeriod.textContent = `${filtered.length} of ${applications.length} applications in current view`;
}

function exportCsv() {
  const filtered = getFiltered();
  const columns = ["memberId","fullName","parentName","gender","dateOfBirth","age","mobile","state","district","lokSabha","assembly","address","community","occupation","className","wardNumber","localBody","education","aadhaar","voterId","politicalAffiliation","socialWork","place","applicationDate","status","submittedAt"];
  const rows = [columns.join(","), ...filtered.map(application => columns.map(column =>
    `"${text(application[column]).replaceAll('"','""')}"`
  ).join(","))];
  const blob = new Blob(["\ufeff" + rows.join("\n")], {type:"text/csv;charset=utf-8"});
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `member-applications-${new Date().toISOString().slice(0,10)}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}

async function loadApplications() {
  elements.message.style.display = "block";
  elements.message.textContent = "Loading applications...";
  try {
    const result = await listMemberApplications(dataConnect);
    applications = result.data.memberApplications || [];
    updateFilterOptions();
    render();
  } catch (error) {
    console.error(error);
    elements.message.textContent = "Data load nahi hua. Firebase deployment aur browser console check karein.";
  }
}

["search","stateFilter","districtFilter","statusFilter","dateFrom"].forEach(id => elements[id].addEventListener(id === "search" ? "input" : "change", render));
elements.clearFilters.addEventListener("click", () => {
  elements.search.value = "";
  elements.stateFilter.value = "";
  elements.districtFilter.value = "";
  elements.statusFilter.value = "";
  elements.dateFrom.value = "";
  render();
});
elements.refreshButton.addEventListener("click", loadApplications);
elements.exportButton.addEventListener("click", exportCsv);
elements.applicationsNav.addEventListener("click", () => {
  window.location.href = "./applications";
});
elements.weeklyNav.addEventListener("click", () => document.querySelector(".analytics").scrollIntoView({behavior:"smooth"}));
elements.menuButton.addEventListener("click", () => elements.sidebar.classList.toggle("open"));

elements.loginForm.addEventListener("submit", async event => {
  event.preventDefault();
  elements.loginError.textContent = "";
  const submitButton = elements.loginForm.querySelector("button");
  submitButton.disabled = true;
  submitButton.textContent = "Verifying...";

  const enteredId = elements.loginId.value.trim();
  const email = enteredId.includes("@")
    ? enteredId
    : `${enteredId.toLowerCase()}@sajhamorcha.in`;

  try {
    await signInWithEmailAndPassword(auth, email, elements.loginPassword.value);
    if (auth.currentUser?.email !== "raikaji@sajhamorcha.in") {
      await signOut(auth);
      throw new Error("Unauthorized administrator");
    }
    elements.loginScreen.classList.add("hidden");
    await loadApplications();
  } catch (error) {
    console.error(error);
    elements.loginError.textContent = "Invalid ID or password.";
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Login securely";
  }
});

elements.logoutButton.addEventListener("click", () => signOut(auth));

setPersistence(auth, browserLocalPersistence).then(() => {
  onAuthStateChanged(auth, user => {
    if (user && user.email === "raikaji@sajhamorcha.in") {
      elements.loginScreen.classList.add("hidden");
      loadApplications();
    } else {
      elements.loginScreen.classList.remove("hidden");
      applications = [];
      elements.rows.innerHTML = "";
    }
  });
}).catch(error => {
  console.error("Auth persistence setup failed:", error);
  elements.loginError.textContent = "Login session could not be restored.";
});
