(function(){
 'use strict';
 const C=window.CasaBackupCore,$=id=>document.getElementById(id);let pending=null,readGeneration=0,busy=false;
 const names={presenceRules:'Automatizações de presença',presenceHistory:'Horas em casa das três pessoas',supabaseCredentials:'Acesso Supabase encriptado',sensorHistory:'Histórico de temperatura e humidade',unifiCredentials:'Configuração e chave UniFi encriptadas',christmasTree:'Posição e visibilidade da árvore de Natal',electricityTariffs:'Energia e Tarifários',dailyEnergy:"Histórico diário de consumo registado",timerPresets:'Tempos predefinidos dos dispositivos',shellyCredentials:'Chave Shelly Cloud incluida (valor oculto)',showCats:'Vasco e Zeca na planta',fanLayout:'Posição da ventoinha da garagem',studioBulbMoved:'Transferência da Shelly Bulb para o estúdio',balconyAppliancesAssociated:'Associações iniciais dos aparelhos da varanda',dishwasherAssociated:'Associação inicial da máquina de lavar loiça',dehumidifierAssociated:'Associação inicial do desumidificador',dehumidifierLayout:'Localização do desumidificador',showDehumidifier:'Visibilidade do desumidificador',heaterAssociated:'Associação inicial do termoventilador',heaterLayout:'Localização do termoventilador',showHeater:'Visibilidade do termoventilador',roomNames:'Nomes personalizados das divisões',tvAssociated:'Associação inicial da TV da sala',tvLayout:'Posição do banner da TV',showBlindBars:'Barras discretas dos estores',bannerScale:'Tamanho de todos os banners',evLayout:'Posição do banner do carregador',environment:'Cidade e ambiente',showRoomLabels:'Visibilidade das legendas',showSensorReadings:'Temperatura e humidade na planta',showVelux:'Visibilidade das Velux',showBathroomFixtures:'Visibilidade das loiças das casas de banho',showBlindBanners:'Percentagens dos estores',showEnergyBanner:'Barra do contador geral',showEVBanner:'Consumo do carro',meterAssociated:'Associação inicial do contador',evAssociated:'Associação inicial do carregador',windowContactsAssociated:'Associação inicial dos contactos das janelas',windowDemo:'Janelas em demonstração',bulbsAssociated:'Associação inicial das três Shelly Bulb',alarmAssociated:'Associação inicial do alarme',firstBlindsAssociated:'Associação inicial dos quatro estores',gateAssociated:'Associação inicial do sensor do portão',entranceAssociated:'Associação inicial da porta principal',meteoTemperatureAssociated:'Associação inicial do sensor MeteoNL',garageTemperatureAssociated:'Associação inicial do sensor da garagem',roomTemperatureAssociated:'Associações iniciais dos sensores da sala e suite',homeDemo:'Demonstração de luzes e estores',shellySetup:'Associações Shelly (sem chave Cloud)',screensaver:'Protetor de ecrã',blindBannerScale:'Tamanho dos banners dos estores',sensorBannerScale:'Tamanho dos banners de temperatura',alarmLayout:'Posição do alarme da garagem',sensorLayout:'Posições dos banners de temperatura',labelLayout:'Posições das legendas',meteo:'Preferências da MeteoNL'};
 function status(text,error=false){$('backup-status').textContent=text;$('backup-status').classList.toggle('error',error)}
 function clearPasswords(){window.CasaBackupSupabase?.clear();for(const id of ['backup-password','backup-password-confirm','backup-import-password'])$(id).value=''}
 function setBusy(value){busy=value;for(const id of ['export-data','import-data','backup-include-cloud-key','backup-restore-cloud-key'])$(id).disabled=value;$('confirm-import').disabled=value||!pending}
 function syncEncryption(){$('backup-encryption-fields').hidden=!$('backup-include-cloud-key').checked;if(!$('backup-include-cloud-key').checked){$('backup-password').value='';$('backup-password-confirm').value=''}}
 function syncDecryption(){$('backup-decryption-fields').hidden=!$('backup-restore-cloud-key').checked||!(pending?.data.shellyCredentials?.encrypted||pending?.data.unifiCredentials||pending?.data.supabaseCredentials);if($('backup-decryption-fields').hidden)$('backup-import-password').value=''}
 $('backup-include-cloud-key').addEventListener('change',syncEncryption);$('backup-restore-cloud-key').addEventListener('change',syncDecryption);$('settings-dialog').addEventListener('close',clearPasswords);syncEncryption();syncDecryption();setBusy(false);
 function cancel(){readGeneration++;pending=null;clearPasswords();syncDecryption();setBusy(busy);$('backup-preview').hidden=true;$('backup-file').value='';$('backup-restore-cloud-key').checked=false;$('backup-restore-cloud-key-row').hidden=true}
 $('export-data').addEventListener('click',async()=>{
  if(busy)return;const includeKey=$('backup-include-cloud-key').checked,generation=readGeneration;setBusy(true);
  try{
   if(window.CasaShellySetup?.isDirty())throw Error('Guarde a configuração Shelly antes de exportar.');
   const state=window.CasaEnvironment.getState(),raw=localStorage.getItem(C.KEYS.meteo);
   await window.CasaHistorySyncAccess?.refresh();await window.CasaPresenceHistory?.sync(true);if(generation!==readGeneration)return;
   window.CasaDailyEnergy?.flush();const value={presenceRules:window.CasaPresenceRules.snapshot(),presenceHistory:window.CasaPresenceHistory.snapshot(),sensorHistory:window.CasaSensorHistory.snapshot(),christmasTree:window.CasaChristmasTree.snapshot(),electricityTariffs:window.CasaEnergyCost.backupSnapshot(),dailyEnergy:window.CasaDailyEnergy.backupSnapshot(),timerPresets:window.CasaApplianceTimerStore.presetSettings(JSON.parse(localStorage.getItem(C.KEYS.timerPresets)||'{}')),fanLayout:window.CasaFanLayout.snapshot(),studioBulbMoved:localStorage.getItem(C.KEYS.studioBulbMoved)==='true',balconyAppliancesAssociated:localStorage.getItem(C.KEYS.balconyAppliancesAssociated)==='true',dishwasherAssociated:localStorage.getItem(C.KEYS.dishwasherAssociated)==='true',dehumidifierAssociated:localStorage.getItem(C.KEYS.dehumidifierAssociated)==='true',dehumidifierLayout:window.CasaDehumidifier.snapshot(),showDehumidifier:$('show-dehumidifier').checked,heaterAssociated:localStorage.getItem(C.KEYS.heaterAssociated)==='true',heaterLayout:window.CasaHeater.snapshot(),showHeater:$('show-heater').checked,roomNames:window.CasaRoomNames.snapshot(),tvAssociated:localStorage.getItem(C.KEYS.tvAssociated)==='true',showBlindBars:$('show-blind-bars').checked,environment:{city:state.city,mode:state.mode},showRoomLabels:$('show-room-labels').checked,showSensorReadings:$('show-sensor-readings').checked,showVelux:window.CasaAddons.veluxVisible(),showBlindBanners:$('show-blind-banners').checked,showEnergyBanner:$('show-energy-banner').checked,showEVBanner:$('show-ev-banner').checked,meterAssociated:localStorage.getItem(C.KEYS.meterAssociated)==='true',evAssociated:localStorage.getItem(C.KEYS.evAssociated)==='true',alarmAssociated:localStorage.getItem(C.KEYS.alarmAssociated)==='true',firstBlindsAssociated:localStorage.getItem(C.KEYS.firstBlindsAssociated)==='true',gateAssociated:localStorage.getItem(C.KEYS.gateAssociated)==='true',entranceAssociated:localStorage.getItem(C.KEYS.entranceAssociated)==='true',meteoTemperatureAssociated:localStorage.getItem(C.KEYS.meteoTemperatureAssociated)==='true',garageTemperatureAssociated:localStorage.getItem(C.KEYS.garageTemperatureAssociated)==='true',roomTemperatureAssociated:localStorage.getItem(C.KEYS.roomTemperatureAssociated)==='true',windowContactsAssociated:localStorage.getItem(C.KEYS.windowContactsAssociated)==='true',windowDemo:window.CasaWindows.snapshot(),bulbsAssociated:localStorage.getItem(C.KEYS.bulbsAssociated)==='true',homeDemo:window.CasaHome.snapshot(),shellySetup:window.CasaShellySetup.snapshot(),showBathroomFixtures:window.CasaAddons.bathroomFixturesVisible(),screensaver:{seconds:Number($('screensaver-delay').value)},bannerScale:window.CasaBannerSize.value(),evLayout:window.CasaEVRead.layout.snapshot(),alarmLayout:window.CasaAlarmLayout.snapshot(),sensorLayout:window.CasaSensorLayout.snapshot(),labelLayout:window.CasaLabelLayout.snapshot(),meteo:raw===null?{}:JSON.parse(raw)};
   if(includeKey){
    const password=$('backup-password').value;if(password!==$('backup-password-confirm').value)throw Error('As palavras-passe do backup nao coincidem.');
    const shellyKey=$('cloud-key').value.trim(),unifi=window.CasaPresence?.backupConfig?.();
    const unifiCredentials=window.CasaBackupCrypto.unifiForExport(unifi);
    const supabase=await window.CasaBackupSupabase.credentials(password);
    if(!shellyKey&&!unifiCredentials&&!supabase)throw Error('Não há chaves guardadas neste dispositivo para incluir.');
    status('A encriptar as chaves localmente…');
    if(shellyKey){
     const plain=C.create({...value,shellyCredentials:{server:value.shellySetup.server,authKey:shellyKey}},window.CasaPlans).data.shellyCredentials;
     value.shellyCredentials=await window.CasaBackupCrypto.encrypt(plain,password);
    }
    if(supabase)value.supabaseCredentials=await window.CasaBackupCrypto.encryptSupabase(supabase,password);
    if(unifiCredentials)value.unifiCredentials=await window.CasaBackupCrypto.encryptUnifi(unifiCredentials,password);
    if(JSON.stringify(window.CasaPresence?.backupConfig?.())!==JSON.stringify(unifi))throw Error('A configuração UniFi mudou durante a exportação. Exporte novamente.');
    if(window.CasaShellySetup.isDirty()||JSON.stringify(window.CasaShellySetup.snapshot())!==JSON.stringify(value.shellySetup))throw Error('A configuracao mudou durante a exportacao. Exporte novamente.');
   }
   if(generation!==readGeneration)return;
   const backup=C.create(value,window.CasaPlans),blob=new Blob([JSON.stringify(backup,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
   a.href=url;const dateParts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Lisbon',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(new Date(backup.exportedAt)).map(part=>[part.type,part.value]));a.download=`Condados-NL-${dateParts.year}-${dateParts.month}-${dateParts.day}_${dateParts.hour}-${dateParts.minute}-${dateParts.second}.json`;document.body.append(a);a.click();a.remove();window.CasaBackupSupabase.remember?.(backup.data.supabaseCredentials);setTimeout(()=>URL.revokeObjectURL(url),30000);
   status((includeKey?'Cópia JSON preparada com as chaves disponíveis encriptadas (Shelly Cloud, UniFi e Supabase).':'Cópia JSON preparada sem chaves Shelly Cloud, UniFi ou acesso Supabase.'));
  }catch(e){window.CasaDailyEnergy?.resume();window.CasaSensorHistory?.resume();window.CasaPresenceHistory?.resume();status('Não foi possível exportar os dados. '+e.message,true)}finally{clearPasswords();setBusy(false)}
 });
 $('import-data').addEventListener('click',()=>{cancel();$('backup-file').click()});
 $('backup-file').addEventListener('change',async e=>{
  const file=e.target.files[0];if(!file)return;const generation=++readGeneration;pending=null;$('backup-preview').hidden=true;
  if(file.size>8*1024*1024){status('O ficheiro excede o limite de 8 MB.',true);$('backup-file').value='';return}
  try{
   const text=await file.text();if(generation!==readGeneration)return;
   const clean=C.validate(JSON.parse(text),window.CasaPlans);pending=clean;$('backup-restore-cloud-key-row').hidden=! (clean.data.shellyCredentials||clean.data.unifiCredentials||clean.data.supabaseCredentials);$('backup-restore-cloud-key').checked=!!(clean.data.shellyCredentials||clean.data.unifiCredentials||clean.data.supabaseCredentials);$('backup-import-password').value='';syncDecryption();setBusy(false);
   const list=$('backup-summary');list.replaceChildren();
   for(const key of Object.keys(clean.data)){const li=document.createElement('li');li.textContent=names[key]+(key==='labelLayout'?` · ${Object.values(clean.data.labelLayout).reduce((n,rooms)=>n+Object.keys(rooms).length,0)} posições guardadas`:'');list.append(li)}
   $('backup-preview').hidden=false;status((clean.data.shellyCredentials||clean.data.unifiCredentials||clean.data.supabaseCredentials)?((clean.data.shellyCredentials?.encrypted||clean.data.unifiCredentials||clean.data.supabaseCredentials)?'Cópia válida. Introduza a palavra-passe para restaurar as chaves incluídas.':'Copia antiga com chave sem encriptacao. Depois de importar, exporte uma nova copia protegida.'):'Copia valida sem chave Cloud. As categorias ausentes mantem-se.');
  }catch(error){if(generation!==readGeneration)return;status('Não foi possível importar. '+error.message,true);$('backup-file').value=''}
 });
 $('cancel-import').addEventListener('click',()=>{cancel();status('Importação cancelada. Os dados atuais foram mantidos.')});
 $('confirm-import').addEventListener('click',async()=>{
  if(!pending||busy)return;const selected=pending,generation=readGeneration,restore=$('backup-restore-cloud-key').checked;setBusy(true);let resumeTicket=null;
  try{
   let backup=selected;
   if(restore&&selected.data.shellyCredentials?.encrypted){
    status('A desencriptar a chave localmente...');const plain=await window.CasaBackupCrypto.decrypt(selected.data.shellyCredentials,$('backup-import-password').value);
    if(generation!==readGeneration||pending!==selected)return;
    backup={...selected,data:{...selected.data,shellyCredentials:plain}};
   }
   let unifi=null;
   if(restore&&selected.data.unifiCredentials){
    status('A desencriptar os dados UniFi localmente…');
    unifi=await window.CasaBackupCrypto.decryptUnifi(selected.data.unifiCredentials,$('backup-import-password').value);
    if(generation!==readGeneration||pending!==selected)return;
   }
   let supabase=null;if(restore&&selected.data.supabaseCredentials){supabase=await window.CasaBackupCrypto.decryptSupabase(selected.data.supabaseCredentials,$('backup-import-password').value);if(generation!==readGeneration||pending!==selected)return;}
   if(supabase){resumeTicket=await window.CasaBackupLoginResume.prepare('duplex',supabase);if(generation!==readGeneration||pending!==selected){await window.CasaBackupLoginResume.cancel(resumeTicket);return;}}
   window.CasaDailyEnergy?.suspend();window.CasaSensorHistory?.suspend();window.CasaPresenceHistory?.suspend();C.write(localStorage,backup,window.CasaPlans,{
    restoreCredentials:restore,unifi,supabase,unifiStorageKey:window.CasaPresence?.backupStorageKey?.()
   });pending=null;status('Dados importados. A atualizar a Casa Leal...');window.CasaBackupLoginResume.arm(resumeTicket);window.location.reload();
  }catch(e){await window.CasaBackupLoginResume?.cancel(resumeTicket);window.CasaDailyEnergy?.resume();window.CasaSensorHistory?.resume();window.CasaPresenceHistory?.resume();status(e.message,true)}finally{$('backup-import-password').value='';setBusy(false)}
 });
})();
