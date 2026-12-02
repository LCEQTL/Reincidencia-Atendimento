/* =====================================================================
   Situação atual — retrato das demandas abertas agora
   ===================================================================== */
WHO='atual';
const F={reg:'',rg:'',base:'',resp:'',tipo:'',band:''}; let DEF_REG='';
const STK=['PSR','PFP','PCP'].map(k=>({k,l:ST[k].k,c:ST[k].c}));
const BAND={r:{l:'Vermelha',c:'#d64545'},y:{l:'Amarela',c:'#f2c200'}};
const match=i=>(!F.reg||i.regiao===F.reg)&&(!F.rg||i.regional===F.rg)&&(!F.base||i.base===F.base)&&(!F.resp||(i.resp||'')===F.resp)&&(!F.tipo||tipoInfo(i.tipo).k===F.tipo)
  &&(!F.band||(F.band==='any'?!!i.band:F.band==='none'?!i.band:i.band===F.band));
const age=i=>i.criado?daysBetween(i.criado,todayISO()):0;
const pill=k=>`<span class="pill" style="background:${ST[k].c}1a;color:${ST[k].c}">${ST[k].k}</span>`;
const bandDot=b=>b?`<span title="Bandeira ${BAND[b].l.toLowerCase()}" style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${BAND[b].c}"></span>`:'';

function fillFilters(){
  const sel=(id,list,val,lab=x=>x,all='Todas')=>{$(id).innerHTML=`<option value="">${all}</option>`+list.map(v=>`<option value="${esc(v)}" ${v===val?'selected':''}>${esc(lab(v))}</option>`).join('');};
  sel('fReg',CFG.regioes.map(r=>r.id),F.reg,id=>REG(id).nome);
  sel('fRg',regionaisOf(F.reg||null),F.rg,title);
  sel('fBase',basesOf(F.reg||null,{rg:F.rg}),F.base,title);
  sel('fResp',RESPS,F.resp,title,'Todos');
  sel('fTipo',TIPOS.map(t=>t.k),F.tipo,k=>TK(k).g,'Todos');
  $('fBand').value=F.band;
}
const byStatus=list=>({PSR:list.filter(i=>i.status==='PSR').length,PFP:list.filter(i=>i.status==='PFP').length,PCP:list.filter(i=>i.status==='PCP').length});

function render(){
  fillFilters();
  const live=S.items.filter(i=>!i.del&&!i.arq&&(i.nota||i.municipio)&&match(i));
  const open=live.filter(i=>i.status!=='RES'), waiting=live.filter(i=>i.status==='RES'), t=todayISO();
  const venc=open.filter(i=>i.prazo&&i.prazo<t), med=open.length?open.reduce((a,i)=>a+age(i),0)/open.length:0;
  const k=byStatus(open);
  $('kpis').innerHTML=[
    [open.length,'Abertas agora'],[k.PSR,'Sem retorno','',ST.PSR.c],[k.PFP,'Fora do prazo','',ST.PFP.c],[k.PCP,'Com prazo','',ST.PCP.c],
    [venc.length,'Prazo vencido',venc.length?'alert':''],[open.filter(i=>i.band==='r').length,'Bandeira vermelha','',BAND.r.c],[open.filter(i=>i.band==='y').length,'Bandeira amarela','',BAND.y.c],
    [med.toLocaleString('pt-BR',{maximumFractionDigits:1})+' d','Idade média das abertas'],[waiting.length,'Resolvidas aguardando envio']
  ].map(([v,l,cls,c])=>`<div class="kpi ${cls||''}"><div class="v">${typeof v==='number'?fmtN(v):v}</div><div class="l">${c?`<i style="background:${c}"></i>`:''}${l}</div></div>`).join('');
  // por superintendência (só quando nenhuma está filtrada)
  $('boxSup').style.display=F.reg?'none':'';
  if(!F.reg){ const all=S.items.filter(i=>!i.del&&!i.arq&&i.status!=='RES'&&(i.nota||i.municipio)&&match({...i,regiao:''}));
    $('cSup').innerHTML=`<table class="tb"><tr><th>Superintendência</th><th class="c">Abertas</th><th class="c">Sem retorno</th><th class="c">Fora do prazo</th><th class="c">Com prazo</th><th class="c">Prazo vencido</th><th class="c">Bandeira vermelha</th><th class="c">Idade média</th></tr>${CFG.regioes.map(r=>{const l=all.filter(i=>i.regiao===r.id), s=byStatus(l);
      return `<tr><td><b>${esc(r.nome)}</b></td><td class="c"><b>${l.length}</b></td><td class="c">${s.PSR}</td><td class="c">${s.PFP}</td><td class="c">${s.PCP}</td><td class="c">${l.filter(i=>i.prazo&&i.prazo<t).length}</td><td class="c">${l.filter(i=>i.band==='r').length}</td><td class="c">${l.length?(l.reduce((a,i)=>a+age(i),0)/l.length).toLocaleString('pt-BR',{maximumFractionDigits:1})+' d':'—'}</td></tr>`;}).join('')}</table>`; }
  // gráficos
  const grp=(key,limit)=>{const m={}; open.forEach(i=>{const g=key(i)||'(vazio)'; (m[g]=m[g]||[]).push(i);}); return Object.entries(m).sort((a,b)=>b[1].length-a[1].length).slice(0,limit||99);};
  const stk=(el,rows)=>rows.length?stacked(el,rows,STK):(el.innerHTML='<div class="hint">Nenhuma demanda aberta.</div>');
  stk($('cResp'),grp(i=>i.resp).map(([l,v])=>({l:title(l),parts:byStatus(v)})));
  stk($('cBase'),grp(i=>i.base,12).map(([l,v])=>({l:title(l),parts:byStatus(v)})));
  bars($('cTipo'),TIPOS.map(t=>({l:t.g,v:open.filter(i=>tipoInfo(i.tipo).k===t.k).length,c:t.bg})).filter(r=>r.v).sort((a,b)=>b.v-a.v));
  const bk=[['0 a 2 dias',0,2],['3 a 5 dias',3,5],['6 a 10 dias',6,10],['11 a 20 dias',11,20],['Mais de 20',21,1e9]];
  stk($('cAge'),bk.map(([l,a,b])=>({l,parts:byStatus(open.filter(i=>age(i)>=a&&age(i)<=b))})).filter(r=>r.parts.PSR+r.parts.PFP+r.parts.PCP));
  // prazos
  const amanha=isoDay(Date.now()+864e5), pz=open.filter(i=>i.prazo&&i.prazo<=amanha).sort((a,b)=>a.prazo.localeCompare(b.prazo));
  const quando=p=>p<t?`<span style="color:#b42318;font-weight:600">venceu ${br(p)} (${daysBetween(p,t)} d)</span>`:p===t?'<b>vence hoje</b>':'vence amanhã';
  $('cPrazo').innerHTML=pz.length?`<table class="tb"><tr><th></th><th>Nota</th><th>Município</th><th>Base</th><th>Tipo</th><th>Responsável</th><th>Status</th><th>Prazo</th></tr>${pz.map(i=>`<tr class="${i.band?'f'+i.band:''}"><td class="c">${bandDot(i.band)}</td><td>${esc(i.nota)}</td><td>${esc(title(i.municipio))}</td><td>${esc(title(i.base))}</td><td>${esc(tipoInfo(i.tipo).g)}</td><td>${esc(title(i.resp))}</td><td>${pill(i.status)}</td><td>${quando(i.prazo)}</td></tr>`).join('')}</table>`:'<div class="hint">Nenhum prazo vencido ou vencendo até amanhã.</div>';
  // mais críticas
  const rank=i=>(i.band==='r'?2e6:i.band==='y'?1e6:0)+avisosDados(i)*1e3+age(i);
  const crit=[...open].sort((a,b)=>rank(b)-rank(a)).slice(0,20);
  $('cCrit').innerHTML=crit.length?`<table class="tb"><tr><th></th><th>Nota</th><th>Município</th><th>Base</th>${F.reg?'':'<th>Superint.</th>'}<th>Tipo</th><th>Responsável</th><th>Status</th><th class="c">Dias</th><th class="c">Avisos</th></tr>${crit.map(i=>`<tr class="${i.band?'f'+i.band:''}"><td class="c">${bandDot(i.band)}</td><td>${esc(i.nota)}</td><td>${esc(title(i.municipio))}</td><td>${esc(title(i.base))}</td>${F.reg?'':`<td>${esc((REG(i.regiao)||{}).nome||'')}</td>`}<td>${esc(tipoInfo(i.tipo).g)}</td><td>${esc(title(i.resp))}</td><td>${pill(i.status)}</td><td class="c">${age(i)}</td><td class="c">${avisosDados(i)}</td></tr>`).join('')}</table>`:'<div class="hint">Nenhuma demanda aberta.</div>';
  $('upd').textContent=`Retrato de agora: ${new Date().toLocaleString('pt-BR').slice(0,17)}${SANDBOX?' · modo exemplo':''}`;
}

onData=()=>render();
async function loadAll(){ readonlyUI(); setSync(canRead()?'run':'pend',SANDBOX?'Modo exemplo':canRead()?'Carregando…':'Dados deste navegador'); if(canRead()) await pull(); render(); if(!canRead()) setSync('pend',SANDBOX?'Modo exemplo':'Dados deste navegador'); }
(async function init(){
  await loadCfg(); loadData(); localDemo(); brand(); wireModals();
  DEF_REG=SANDBOX?SANDBOX.reg:(lsGet('regiao','')||''); F.reg=DEF_REG;
  sandboxUI(()=>F.reg||lsGet('regiao',''));
  const bind=(id,k,reset=[])=>$(id).onchange=e=>{F[k]=e.target.value; reset.forEach(x=>F[x]=''); render();};
  bind('fReg','reg',['rg','base']); bind('fRg','rg',['base']); bind('fBase','base'); bind('fResp','resp'); bind('fTipo','tipo'); bind('fBand','band');
  $('fClear').onclick=()=>{Object.assign(F,{reg:DEF_REG,rg:'',base:'',resp:'',tipo:'',band:''}); render();};
  $('btnHelp').onclick=()=>openHelp('atual'); $('syncBtn').onclick=loadAll;
  $('lnkDem').href='../'+(location.hash||''); $('lnkBI').href='../dados/'+(location.hash||'');
  setInterval(()=>{ if(canRead()&&!busy&&document.visibilityState==='visible') pull(true); },90e3);
  if(!SANDBOX&&ghConfigured()&&!(await unlock(kwFromLink()||lsGet('kw','')))){ $('gate').style.display='flex';
    $('kwGo').onclick=async()=>{ if(await unlock($('kw').value)){$('gate').style.display='none'; loadAll();} else $('gErr').textContent='Palavra-chave inválida'; }; return; }
  loadAll();
})();
