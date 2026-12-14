const API = "https://api.github.com";
const form = document.querySelector("#search-form");
const input = document.querySelector("#repo-input");
const button = document.querySelector("#analyze-button");
const statusEl = document.querySelector("#status");
const results = document.querySelector("#results");
const number = value => new Intl.NumberFormat("en", { notation: value >= 10000 ? "compact" : "standard", maximumFractionDigits: 1 }).format(value ?? 0);
const date = value => value ? new Date(value).toLocaleDateString(undefined, {month:"short",day:"numeric",year:"numeric"}) : "Unknown";
const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function parseRepo(value) {
  const cleaned = value.trim().replace(/\.git$/i, "").replace(/\/$/, "");
  const match = cleaned.match(/(?:github\.com\/)?([^/\s]+)\/([^/\s?#]+)/i);
  if (!match) throw new Error("Enter a valid GitHub URL or owner/repo.");
  return {owner:match[1], repo:match[2]};
}
async function api(path) {
  const response = await fetch(API + path, {headers:{Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"}});
  if (!response.ok) {
    if (response.status === 404) throw new Error("Repository not found, or it is private. Try a public repository.");
    if (response.status === 403 || response.status === 429) throw new Error("GitHub API rate limit reached. Wait a little and try again.");
    throw new Error("GitHub returned an error (" + response.status + "). Please try again.");
  }
  return response.json();
}
function renderStats(repo) {
  const items = [["Stars",number(repo.stargazers_count)],["Forks",number(repo.forks_count)],["Open issues",number(repo.open_issues_count)],["Watchers",number(repo.subscribers_count)],["Created",date(repo.created_at)]];
  document.querySelector("#stats").innerHTML = items.map(([label,value])=>'<div class="stat"><div class="stat-label">'+label+'</div><div class="stat-value">'+value+'</div></div>').join("");
}
function renderLanguages(data) {
  const entries = Object.entries(data).sort((a,b)=>b[1]-a[1]);
  const total = entries.reduce((sum,item)=>sum+item[1],0);
  document.querySelector("#languages").innerHTML = entries.length ? entries.slice(0,8).map(([name,bytes])=>{
    const percent = total ? bytes/total*100 : 0;
    return '<div class="language-row"><div class="language-meta"><span>'+escapeHTML(name)+'</span><span>'+percent.toFixed(1)+'%</span></div><div class="bar"><span style="width:'+percent.toFixed(2)+'%"></span></div></div>';
  }).join("") : '<p class="empty">No language data available.</p>';
}
function renderInsights(repo, languages, commits, contributors) {
  const lang = Object.keys(languages).sort((a,b)=>languages[b]-languages[a])[0];
  const days = Math.floor((Date.now()-new Date(repo.created_at).getTime())/86400000);
  const items = [
    lang ? "Primary language by bytes: "+lang+"." : "GitHub has not reported language statistics for this repository.",
    "Repository age: approximately "+number(days)+" days.",
    repo.license?.spdx_id ? "License: "+repo.license.spdx_id+"." : "No recognized open-source license is listed.",
    commits.length ? commits.length+" recent commits were returned by the API." : "No recent commits were returned.",
    contributors.length ? contributors.length+" contributors appear in the first contributor results." : "Contributor data is not available."
  ];
  document.querySelector("#insights").innerHTML = items.map(x=>'<div class="insight-item"><span class="insight-bullet">✦</span><span>'+escapeHTML(x)+'</span></div>').join("");
}
function renderFiles(files) {
  document.querySelector("#file-count").textContent = files.length+" items";
  document.querySelector("#file-list").innerHTML = files.length ? files.slice(0,12).map(file=>{
    const dir = file.type === "dir";
    return '<div class="file-row"><span class="file-symbol">'+(dir?"▰":"▤")+'</span><span class="file-name">'+escapeHTML(file.name)+'</span><span class="file-type">'+(dir?"Folder":(file.name.split(".").pop()||"File"))+'</span></div>';
  }).join("") : '<p class="empty">No file listing available.</p>';
}
function renderCommits(commits) {
  document.querySelector("#commits").innerHTML = commits.length ? commits.slice(0,6).map(c=>{
    const message = c.commit?.message?.split("\n")[0] || "Commit";
    return '<div class="commit-row"><div class="commit-message">'+escapeHTML(message)+'<div class="commit-meta">'+escapeHTML(c.commit?.author?.name||c.author?.login||"Unknown author")+' · '+date(c.commit?.author?.date)+'</div></div><a class="commit-sha" href="'+escapeHTML(c.html_url)+'" target="_blank" rel="noreferrer">'+escapeHTML(c.sha.slice(0,7))+'</a></div>';
  }).join("") : '<p class="empty">No recent commits found.</p>';
}
function renderContributors(contributors) {
  document.querySelector("#contributors").innerHTML = contributors.length ? contributors.slice(0,8).map(c=>'<a class="contributor" href="'+escapeHTML(c.html_url)+'" target="_blank" rel="noreferrer"><img src="'+escapeHTML(c.avatar_url)+'" alt="" loading="lazy"><span>'+escapeHTML(c.login)+'</span></a>').join("") : '<p class="empty">Contributor data is not available.</p>';
}
async function explore(value) {
  let owner, repoName;
  try { ({owner,repo:repoName}=parseRepo(value)); }
  catch(error) { statusEl.textContent=error.message; statusEl.className="status error"; return; }
  button.disabled=true; button.textContent="Loading…"; statusEl.className="status"; statusEl.textContent="Fetching public repository data…"; results.classList.add("hidden");
  try {
    const base="/repos/"+encodeURIComponent(owner)+"/"+encodeURIComponent(repoName);
    const repo=await api(base);
    const [languages,files,commits,contributors]=await Promise.all([
      api(base+"/languages").catch(()=>({})),
      api(base+"/contents").catch(()=>[]),
      api(base+"/commits?per_page=6").catch(()=>[]),
      api(base+"/contributors?per_page=8").catch(()=>[])
    ]);
    document.querySelector("#repo-title").textContent=repo.full_name;
    document.querySelector("#repo-description").textContent=repo.description||"No description has been added to this repository.";
    const link=document.querySelector("#repo-link"); link.href=repo.html_url;
    renderStats(repo); renderLanguages(languages); renderFiles(files); renderCommits(commits); renderContributors(contributors);
    renderInsights(repo,languages,commits,contributors);
    results.classList.remove("hidden"); statusEl.textContent="Analysis ready. Data supplied by GitHub's public API.";
    results.scrollIntoView({behavior:"smooth",block:"start"});
  } catch(error) { statusEl.textContent=error.message; statusEl.className="status error"; }
  finally { button.disabled=false; button.innerHTML='Explore repository <span aria-hidden="true">→</span>'; }
}
form.addEventListener("submit",event=>{event.preventDefault();explore(input.value);});
document.querySelectorAll(".example").forEach(el=>el.addEventListener("click",()=>{input.value=el.dataset.repo;explore(input.value);}));
