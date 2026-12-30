const $=s=>document.querySelector(s), app=$('#app'), page=document.body.dataset.page;
const esc=s=>String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const user=load('br_session',null), key='br_projects_'+user;
const projects=()=>load(key,[]);
const put=p=>save(key,[p,...projects().filter(x=>x.id!==p.id)]);

const ITEMS=[
 ['Pages or deliverables',/\b(pages?|home|contact|logo|posters?|screens?|brochure|posts?)\b/i,'Which exact pages or deliverables do you need?'],
 ['Features',/\b(login|sign ?up|payments?|cart|search|forms?|booking|chat|gallery|dashboard|browse|features?)\b/i,'What must a visitor be able to do? What is out of scope?'],
 ['Content',/\b(content|text|photos?|images?|copy|videos?)\b/i,'Who provides the text and images, and by when?'],
 ['Deadline',/\b(deadline|by|before|within|days?|weeks?|months?|asap|soon|quickly|urgent|january|february|march|april|june|july|august|september|october|november|december)\b/i,'What is the exact delivery date?'],
 ['Definition of done',/\b(approv\w*|done|complete\w*|accept\w*|works? on|tested|sign[- ]off)\b/i,'What must be true for you to approve the work?']];
const VAGUE=/\b(quick\w*|soon|asap|urgent|modern|nice|good|simple|clean|professional\w*|attractive|better|some|few|several|etc|maybe|something|user[- ]?friendly)\b/i;

// A reply must answer its own item (same order as ITEMS)
const RULES=[
 [/\b(home|about|contact|products?|services?|menu|gallery|blog|faq|checkout|cart|pages?|logos?|posters?|screens?|brochures?|posts?)\b/i,'Name the pages or items, e.g. "Home, Products, Contact".'],
 [/\b(log ?in|sign ?up|register|pay\w*|cart|search|forms?|booking|book|chat|gallery|browse|order|filter|upload|download)\b/i,'Say what users can do, e.g. "Browse products and search".'],
 [/^(?=.*\b(client|we|i|our|team|designer|developer|agency)\b)(?=.*\b(content|text|photos?|images?|videos?)\b)/i,'Say who provides what, e.g. "Client sends photos and text".'],
 [/\b\d{1,2}(st|nd|rd|th)? +(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*,? +\d{4}\b|\b\d{1,2}[\/-]\d{1,2}[\/-]\d{4}\b|\b\d{4}-\d{2}-\d{2}\b|\b(within|in) +\d+ +(days?|weeks?|months?)\b/i,'Give a date, e.g. "31 January 2027" or "within 10 days".'],
 [/^(?=(\S+\s+){2,})(?=.*\b(approv\w*|accept\w*|sign[- ]?off|tested|works?|complete\w*|live|published)\b)/i,'Say what must be true, e.g. "All pages work on mobile and client approves".']];
const reliable=(n,t)=>!VAGUE.test(t)&&RULES[n][0].test(t);

function analyse(text,extra){
 const sents=text.match(/[^.!?\n]+[.!?]?/g)||[];
 return ITEMS.map(([name,re,q])=>{
  const hits=sents.filter(s=>re.test(s)).map(s=>s.trim());
  const quote=hits.join(' ');
  let status=!hits.length?'Missing':VAGUE.test(quote)?'Vague':'Clear';
  if(name==='Deadline'&&hits.length&&!/\d/.test(quote))status='Vague';
  const nums=new Set([...quote.matchAll(/(\d+)\s*(pages?|days?|weeks?)/gi)].map(m=>m[1]+m[2][0]));
  if(nums.size>1)status='Conflicting';
  if(name==='Deadline'&&extra.date){status=hits.length&&/\d/.test(quote)?'Conflicting':'Clear';return{name,q,quote,status,answer:status==='Clear'?extra.date:''}}
  return{name,q,quote,status,answer:''};
 });
}
function brief(p){
 const line=i=>`- ${i.name}: ${i.answer||i.quote}`;
 const done=p.items.filter(i=>i.status==='Clear'), open=p.items.filter(i=>i.status!=='Clear');
 const need=open.length?`Before work can start, we still need to settle ${open.map(i=>`${i.name.toLowerCase()} (${i.status.toLowerCase()})`).join(', ')}. Please reply to the questions above so these details can be added to the brief. Nothing listed as open has been assumed or agreed.`:'All five core items are confirmed. Please check the brief and approve it; any new request should be treated as a change to scope.';
 return `PROJECT BRIEF: ${p.title}\nClient: ${p.client}\nType: ${p.type}\nAudience: ${p.audience||'Not given'}\nBudget: ${p.budget||'Not given'}\nStatus: ${p.approved?'Approved by client':'Draft'}\n\nORIGINAL REQUEST\n"${p.request}"\n\nCONFIRMED REQUIREMENTS\n${done.map(line).join('\n')||'- None yet'}\n\nUNCLEAR WORDING AND MISSING DECISIONS\n${open.map(i=>`- ${i.name} [${i.status}] ${i.quote?'"'+i.quote+'"':'not mentioned'}`).join('\n')||'- None'}\n\nQUESTIONS FOR THE CLIENT\n${open.map((i,n)=>`${n+1}. ${i.q}`).join('\n')||'- None'}\n\nDELIVERABLES CHECKLIST\n${p.items.map(i=>`[ ] ${i.name}${i.status==='Clear'?'':' (to confirm)'}`).join('\n')}\n\nWHAT IS STILL NEEDED\n${need}\n`;
}
async function hash(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
function enter(name){save('br_session',name);location.href='dashboard.html'}

const views={
login(){
 app.innerHTML=`<h1>Agree on the work before you build it</h1><p>Paste a vague request. Get a brief, the gaps <mark>marked</mark>, and questions for your client.</p><form class="card"><label>Email<input id="e" type="email" required></label><label>Password (6+ characters)<input id="pw" type="password" minlength="6" required></label><button value="in">Sign in</button><button class="alt" value="up">Create account</button><button type="button" class="alt" id="guest">Try as guest</button><p id="msg" role="alert"></p></form>`;
 $('#guest').onclick=()=>enter('guest');
 $('form').onsubmit=async ev=>{ev.preventDefault();const up=ev.submitter?.value==='up',e=$('#e').value.toLowerCase(),users=load('br_users',{}),h=await hash(e+$('#pw').value);
  if(up&&users[e])return $('#msg').textContent='That account exists. Choose Sign in.';
  if(up){users[e]=h;save('br_users',users)}else if(users[e]!==h)return $('#msg').textContent='Email or password does not match. New here? Choose Create account.';
  enter(e)};
},
dash(){
 app.innerHTML=`<h1>My projects</h1><a class="btn" href="new.html">Create new brief</a><input id="s" placeholder="Search projects" aria-label="Search projects" style="margin-top:12px"><div id="list"></div>`;
 const draw=()=>{$('#list').innerHTML=projects().filter(p=>(p.title+p.client).toLowerCase().includes($('#s').value.toLowerCase())).map(p=>`<div class="card"><b>${esc(p.title)}</b><br>${esc(p.client)}, ${esc(p.date)}. ${p.approved?'Approved':p.items.filter(i=>i.status!=='Clear').length+' open items'}<br><a class="btn" href="review.html?id=${p.id}">Open</a><button class="alt" data-del="${p.id}">Delete</button></div>`).join('')||'<p>No projects to show. Create a brief to start.</p>';};
 $('#s').oninput=draw;draw();
 $('#list').onclick=e=>{const id=e.target.dataset.del;if(id&&confirm('Delete this project?')){save(key,projects().filter(p=>p.id!=id));draw()}};
},
new(){
 const f=(id,l,x='')=>`<label>${l}<input id="${id}" ${x}></label>`;
 app.innerHTML=`<progress max="4" value="1"></progress><form novalidate>
 <section class="card"><h2>Project and client</h2>${f('title','Project title','required')}${f('client','Client name','required')}</section>
 <section class="card" hidden><h2>What are you making?</h2><label>Project type<select id="type"><option>Website<option>Brand identity<option>Social content<option>Print material<option>Mobile app<option>Other</select></label>${f('audience','Audience (optional)')}</section>
 <section class="card" hidden><h2>Paste the client's request</h2><textarea id="request" rows="8" required></textarea><button type="button" class="alt" id="sample">Use a sample</button></section>
 <section class="card" hidden><h2>Schedule and budget (optional)</h2>${f('date','Agreed delivery date','type="date"')}${f('budget','Budget')}</section>
 <button type="button" class="alt" id="back">Back</button><button id="next">Next</button></form>`;
 let n=0;const s=document.querySelectorAll('section');
 const show=()=>{s.forEach((x,i)=>x.hidden=i!==n);$('progress').value=n+1;$('#back').hidden=!n;$('#next').textContent=n===3?'Generate brief':'Next'};show();
 $('#back').onclick=()=>{n--;show()};
 $('#sample').onclick=()=>$('#request').value='Build a modern website quickly. We need a home page and a contact page. We will send photos.';
 $('form').onsubmit=e=>{e.preventDefault();if([...s[n].querySelectorAll('[required]')].some(x=>!x.value.trim()))return alert('Please fill in the fields on this step.');
  if(n<3){n++;return show()}
  const p={id:Date.now(),date:new Date().toLocaleDateString()};['title','client','type','audience','request','date','budget'].forEach(k=>p[k==='date'?'due':k]=$('#'+k).value.trim());
  p.items=analyse(p.request,{date:p.due});put(p);location.href='review.html?id='+p.id};
},
review(){
 const p=projects().find(x=>x.id==new URLSearchParams(location.search).get('id'));
 if(!p)return app.innerHTML='<p>Project not found. <a href="dashboard.html">Go to my projects</a></p>';
 p.items.forEach((i,n)=>{if(i.status==='Clear'&&i.answer&&!reliable(n,i.answer)){i.status='Vague';p.approved=false;delete p.text}});put(p);
 app.innerHTML=`<h1>${esc(p.title)}</h1><p>Check each item. Type the client's reply to close a gap.</p>${p.items.map((i,n)=>`<div class="card ${i.status}" data-n="${n}"><b>${i.name}</b><p>${i.quote?'“'+esc(i.quote)+'”':'Not mentioned in the request'}</p>${i.status==='Clear'?'':'<p>Ask: '+i.q+'</p>'}<label>Client reply or your correction<input value="${esc(i.answer)}"></label><label>Status<select>${['Clear','Vague','Missing','Conflicting'].map(s=>`<option ${s===i.status?'selected':''}>${s}`).join('')}</select></label></div>`).join('')}
 <h2>Your brief (editable)</h2><textarea id="out"></textarea><button id="copy">Copy brief</button><button id="dl">Download .txt</button><button class="alt" id="pdf">Print or save as PDF</button><button class="alt" id="ok">Mark client approved</button><button class="alt" id="redo">Rebuild from items</button><p id="msg" role="status"></p><pre id="pr"></pre>`;
 const out=$('#out'),say=t=>{$('#msg').textContent=t;if(t)alert(t)};out.value=p.text||brief(p);
 out.oninput=()=>{p.text=out.value;put(p)};
 const rebuild=()=>{delete p.text;out.value=brief(p);put(p)};
 app.querySelectorAll('[data-n]').forEach(c=>{const i=p.items[c.dataset.n],inp=c.querySelector('input'),sel=c.querySelector('select');
  const upd=()=>{c.className='card '+i.status;p.approved=false;rebuild()};
  inp.onchange=()=>{i.answer=inp.value.trim();const n=c.dataset.n,ok=reliable(n,i.answer);i.status=ok?'Clear':i.quote||i.answer?'Vague':'Missing';sel.value=i.status;upd();say(ok||!i.answer?'':'Not marked Clear. '+RULES[n][1])};
  sel.onchange=()=>{const n=c.dataset.n;if(sel.value==='Clear'&&!reliable(n,i.answer)){sel.value=i.status;return say(RULES[n][1])}i.status=sel.value;upd()}});
 $('#redo').onclick=rebuild;
 $('#pdf').onclick=()=>{$('#pr').textContent=out.value;print()};
 $('#ok').onclick=()=>{if(p.items.some(i=>i.status!=='Clear'))return say('Close all open items before approval.');p.approved=true;rebuild();say('Approved.')};
 $('#copy').onclick=()=>navigator.clipboard.writeText(out.value).then(()=>say('Copied.'),()=>{out.select();say('Press Ctrl+C to copy.')});
 $('#dl').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([out.value]));a.download='brief.txt';a.click()};
},
guide(){app.innerHTML=`<h1>How to use and run BriefReady</h1><div class="card"><h2>Use it</h2><ol><li>Sign in or try as guest.<li>Create a brief in four steps.<li>Send the questions to your client.<li>Type the replies, then mark approved.<li>Copy or download the brief.</ol></div><div class="card"><h2>Run in VS Code</h2><ol><li>Unzip, then choose File, Open Folder.<li>Install the Live Server extension.<li>Right-click index.html and choose Open with Live Server.</ol></div><div class="card"><h2>Know the limits</h2><p>Accounts and projects stay in this browser only. The checker uses English keyword rules, so review every result.</p></div>`}
};
if(page!=='login'&&!user)location.href='index.html';
else{if(user&&page!=='login'){$('nav').innerHTML='<a href="dashboard.html">My projects</a><a href="new.html">New brief</a><a href="guide.html">Guide</a><a href="#" id="out_">Sign out</a>';$('#out_').onclick=()=>{localStorage.removeItem('br_session');location.href='index.html'}}views[page]()}