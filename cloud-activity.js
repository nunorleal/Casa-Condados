/* Opening the counter is passive; the refresh button uses the normal Cloud queue. */
(function(){
 'use strict';const $=id=>document.getElementById(id),pill=document.createElement('button');pill.id='shelly-activity';pill.className='shelly-activity';pill.type='button';pill.innerHTML='<small>Shelly</small><strong id="cloud-activity-label">—</strong><span class="shelly-activity-track" aria-hidden="true"><i></i></span>';document.body.append(pill);
 const dialog=document.createElement('dialog');dialog.id='cloud-activity-dialog';dialog.className='cloud-activity-popup';dialog.setAttribute('aria-labelledby','cloud-activity-title');dialog.innerHTML='<button class="close" aria-label="Fechar estado Shelly">×</button><button id="cloud-activity-refresh" type="button" aria-label="Atualizar Shelly" title="Atualizar Shelly" disabled><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 0 1 15.36-6.36L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.36 6.36L3 16M8 16H3v5"/></svg></button><span class="eyebrow">COMUNICAÇÃO · SHELLY CLOUD</span><h2 id="cloud-activity-title">Estado dos pedidos</h2><p id="cloud-activity-state" role="status" aria-live="polite"></p><progress id="cloud-activity-progress" aria-label="Equipamentos consultados"></progress><dl class="cloud-activity-metrics"><div><dt>Equipamentos desta consulta</dt><dd id="cloud-activity-devices"></dd></div><div><dt>Pedidos desta atualização</dt><dd id="cloud-activity-cycle"></dd></div><div><dt>Indisponíveis</dt><dd id="cloud-activity-unavailable"></dd></div><div><dt>Dados desatualizados</dt><dd id="cloud-activity-stale"></dd></div><div><dt>Ainda por consultar</dt><dd id="cloud-activity-pending"></dd></div><div><dt>Em espera pelo popup</dt><dd id="cloud-activity-paused"></dd></div><div><dt>Comandos por confirmar</dt><dd id="cloud-activity-confirming"></dd></div><div><dt>Pedidos terminados nesta sessão</dt><dd id="cloud-activity-completed"></dd></div><div><dt>Pedidos falhados nesta sessão</dt><dd id="cloud-activity-failed"></dd></div><div><dt>Pedidos em fila / em curso</dt><dd id="cloud-activity-queued"></dd></div><div><dt>Última consulta dos equipamentos</dt><dd id="cloud-activity-last"></dd></div></dl><p class="settings-explanation">No recetor, a percentagem indica os equipamentos com dados recebidos pelo Supabase; 100% não significa que todos estejam online. O amarelo indica Shelly reportados offline; repouso e leituras por atualizar não alteram a cor. Os detalhes mantêm os avisos de leituras antigas ou sem estado confirmado. No emissor, mostra o progresso da consulta. Consultas gerais: 30 segundos após terminar a anterior, com a app visível. Num popup de dispositivo, a consulta dá prioridade a esse equipamento a cada 15 segundos e conserva as últimas leituras dos restantes. Os comandos têm prioridade e são confirmados apenas nos equipamentos envolvidos, até três verificações para relés e cinco para estores. Dados antigos não significam offline. Os limites da Cloud respeitam o Retry-After e a recuperação progressiva. Os contadores incluem apenas os pedidos desta janela.</p>';document.body.append(dialog);
 const refreshButton=$('cloud-activity-refresh');
 let updating=false;

 function updateRefreshButton(cloud, activity){
  refreshButton.disabled=updating||cloud.isBusy()||
   ['unconfigured','dirty','cooldown'].includes(activity.phase);
  refreshButton.setAttribute('aria-busy',String(updating));
 }

 refreshButton.addEventListener('click',async()=>{
  const cloud=window.CasaCloudRead;
  if(!cloud||refreshButton.disabled)return;
  updating=true;
  draw();
  try{await cloud.refresh()}finally{updating=false;draw()}
 });

 function draw(){const cloud=window.CasaCloudRead,d=cloud?.activitySnapshot();if(!d)return;
  updateRefreshButton(cloud,d);const reception=window.CasaShellyLive?.reception?.(),shared=CasaCloudActivityCore.receptionProgress(d,reception);const percent=d.totalDevices?Math.max(0,Math.min(100,Math.floor(100*d.doneDevices/d.totalDevices))):null;pill.dataset.state=d.tone==='ready'&&percent!==100?'working':d.tone;pill.style.setProperty('--cloud-progress',(percent??0)+'%');$('cloud-activity-label').textContent=percent===null?'—':percent+'%';pill.setAttribute('aria-label','Estado Shelly: '+d.label+'. Abrir contador dos pedidos');pill.title='Ver progresso e pedidos à Shelly Cloud';$('cloud-activity-state').textContent=d.label;dialog.dataset.state=d.tone;
  $('cloud-activity-progress').max=d.totalDevices||1;$('cloud-activity-progress').value=d.doneDevices;$('cloud-activity-progress').hidden=!d.totalDevices;
  $('cloud-activity-devices').textContent=d.doneDevices+' / '+d.totalDevices;$('cloud-activity-cycle').textContent=d.doneRequests+' / '+d.totalRequests;$('cloud-activity-unavailable').textContent=d.unavailable;$('cloud-activity-stale').textContent=d.staleDevices;$('cloud-activity-pending').textContent=d.pendingDevices;$('cloud-activity-paused').textContent=d.pausedDevices;$('cloud-activity-confirming').textContent=d.confirming;$('cloud-activity-completed').textContent=d.session.completed;$('cloud-activity-failed').textContent=d.session.failed;$('cloud-activity-queued').textContent=d.session.queued+' / '+d.session.active;$('cloud-activity-last').textContent=d.lastFetched?new Date(d.lastFetched).toLocaleTimeString('pt-PT'):'Por consultar';
  if(shared){
   pill.dataset.state=shared.tone;pill.style.setProperty('--cloud-progress',shared.percent+'%');
   $('cloud-activity-label').textContent=reception.total?shared.percent+'%':'—';
   pill.title=shared.label+' · Dados recebidos pelo Supabase';pill.setAttribute('aria-label','Shelly: '+shared.label+'. Abrir detalhes');
   $('cloud-activity-state').textContent=shared.label;dialog.dataset.state=shared.tone;
   $('cloud-activity-progress').max=reception.total||1;$('cloud-activity-progress').value=reception.received;$('cloud-activity-progress').hidden=!reception.total;
   $('cloud-activity-devices').textContent=reception.received+' / '+reception.total+' · dados recebidos';
   $('cloud-activity-last').textContent=reception.lastReceived?new Date(reception.lastReceived).toLocaleTimeString('pt-PT'):'A aguardar o emissor';
  }

 }
 pill.addEventListener('click',()=>{draw();dialog.showModal()});dialog.querySelector('.close').addEventListener('click',()=>dialog.close());window.addEventListener('energychange',draw);setInterval(()=>{if(!document.hidden)draw()},1000);draw();
})();
