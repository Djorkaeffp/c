// carrega header/footer simples
function loadInclude(id, path){
  fetch(path).then(r=>r.text()).then(html=>document.getElementById(id).innerHTML = html).catch(e=>console.warn(e));
}
loadInclude('site-header','header.html');
loadInclude('site-footer','footer.html');

// lógica do bilhete de aposta
const betSlip = {
  selections: [], // {eventId, selection, odd}
  add(sel){
    // evita duplicados por event + selection
    if(this.selections.some(s => s.eventId===sel.eventId && s.selection===sel.selection)) return;
    this.selections.push(sel);
    render();
  },
  remove(index){
    this.selections.splice(index,1);
    render();
  },
  totalOdd(){
    return this.selections.reduce((acc,s)=>acc * parseFloat(s.odd), 1);
  },
  potentialReturn(stake){
    return (this.totalOdd() * stake);
  }
};

function render(){
  const list = document.getElementById('bets-list');
  const empty = document.getElementById('bet-empty');
  const summary = document.getElementById('bet-summary');
  const potential = document.getElementById('potential');
  list.innerHTML = '';
  if(betSlip.selections.length===0){
    empty.style.display='block';
    summary.style.display='none';
    return;
  }
  empty.style.display='none';
  summary.style.display='block';
  betSlip.selections.forEach((s,i)=>{
    const li = document.createElement('li');
    li.innerHTML = `<div><strong>${s.selection}</strong><div class="meta" style="color:var(--muted);font-size:0.85rem">${s.eventName || ''}</div></div><div style="text-align:right"><span>${parseFloat(s.odd).toFixed(2)}</span><br><button class="btn ghost small" onclick="removeSelection(${i})">x</button></div>`;
    list.appendChild(li);
  });
  const stake = parseFloat(document.getElementById('stake').value || 0);
  potential.textContent = stake ? betSlip.potentialReturn(stake).toFixed(2) : '0.00';
}

function removeSelection(i){ betSlip.remove(i); }

document.addEventListener('click', (e) => {
  const oddBtn = e.target.closest('.odd');
  if(oddBtn){
    const odd = oddBtn.dataset.odd;
    const eventId = oddBtn.dataset.event;
    const selection = oddBtn.dataset.selection;
    const eventNameEl = oddBtn.closest('.event')?.querySelector('h2,h3');
    const eventName = eventNameEl ? eventNameEl.textContent.trim() : '';
    betSlip.add({eventId: eventId, selection, odd, eventName});
  }
});

document.getElementById('stake')?.addEventListener('input', render);
document.getElementById('place-bet')?.addEventListener('click', ()=> {
  if(betSlip.selections.length===0) return alert('Adicione uma seleção primeiro.');
  const stake = parseFloat(document.getElementById('stake').value || 0);
  if(stake < 1) return alert('Insira um valor de aposta válido.');
  alert(`Aposta enviada (demo)\nSeleções: ${betSlip.selections.map(s=>s.selection).join(', ')}\nStake: R$ ${stake}\nRetorno potencial: R$ ${betSlip.potentialReturn(stake).toFixed(2)}`);
  // limpa demo
  betSlip.selections = [];
  render();
});

// util
function toggleLive(btn){
  btn.classList.toggle('active');
  btn.textContent = btn.classList.contains('active') ? 'Ao vivo ✓' : 'Ao vivo';
}
