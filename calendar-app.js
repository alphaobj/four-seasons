'use strict';
const $=id=>document.getElementById(id);
const MIN_YEAR=1901,MAX_YEAR=2099;
const HOU_LABELS=['初候','二候','三候'];
let today=chinaToday(),selected=today,view=dateParts(today);
function renderDetail(){const info=dayInfo(selected),t=info.term,note=dayNote(info),c=cultureInfo(info),week=['日','一','二','三','四','五','六'][new Date(selected*DAY_MS).getUTCDay()];$('detail').style.setProperty('--accent',t.ink);$('detail').innerHTML='<div class="date-line">'+info.y+'年'+info.m+'月'+info.d+'日 · 星期'+week+(selected===today?' · 今天':'')+'</div><div class="lunar-date">'+c.lunar+'</div><h2 class="term-name">'+t.name+'</h2><div class="term-subtitle"><span>'+t.season+' · '+t.motif+'</span><span>第 '+info.dayInTerm+' / '+info.length+' 天</span></div><div class="detail-art" style="--tile:'+t.sky+'">'+skin(info)+'</div><p class="term-desc">'+t.description+'</p><div class="progress" role="progressbar" aria-label="节气进度" aria-valuemin="0" aria-valuemax="'+info.length+'" aria-valuenow="'+info.dayInTerm+'"><i style="width:'+(info.dayInTerm/info.length*100)+'%"></i></div><div class="term-range"><span>'+shortDate(t.day)+' · '+t.name+'</span><span>'+shortDate(info.next.day)+' · '+info.next.name+'</span></div>'+'<section class="hou-section"><div class="hou-heading"><h3>'+HOU_LABELS[c.houIndex]+' · '+c.hou+'</h3><span>七十二候</span></div><div class="hou-track" aria-label="三候进度">'+[0,1,2].map(i=>'<i class="'+(i===c.houIndex?'active':i<c.houIndex?'past':'')+'"></i>').join('')+'</div><p>'+c.meaning+'</p></section>'+(c.festival?'<section class="activity festival-detail"><div class="note-heading"><h3>'+c.festival.name+'</h3><span>传统节日</span></div><p>'+c.festival.text+'</p></section>':'')+(note&&c.festival?.name!=='清明'?'<section class="activity"><div class="note-heading"><h3>'+note.label+'</h3><span>'+note.category+'</span></div><p>'+note.text+'</p></section>':'')+(c.poem?'<section class="season-poem"><p>'+c.poem[0].replace('，','，<br>')+'</p><cite>'+c.poem[1]+'</cite></section>':'');}
function renderMonth(){const {offset,count,days}=monthDays(view.y,view.m),groups=[];$('monthTitle').textContent=view.y+'年'+view.m+'月';for(const info of days){const last=groups[groups.length-1];if(!last||last.term.name!==info.term.name)groups.push({term:info.term,start:info.d,end:info.d});else last.end=info.d;}$('monthTerms').innerHTML=groups.map(g=>'<span><i style="background:'+g.term.ground+'"></i>'+g.term.name+' '+g.start+'–'+g.end+'日</span>').join('');const blank='<div class="blank" aria-hidden="true"></div>';const cells=days.map(info=>{const t=info.term,note=dayNote(info),c=cultureInfo(info);const houLabel=HOU_LABELS[c.houIndex],houStart=info.dayInTerm===1+c.houIndex*5;return '<button type="button" class="day '+(info.start?'term-start ':'')+(c.festival?'festival-day ':'')+(info.n===selected?'selected ':'')+(info.n===today?'today':'')+'" style="--tile:'+t.sky+'" data-day="'+info.n+'" data-hou="'+c.houIndex+'" aria-label="'+info.m+'月'+info.d+'日，'+t.name+'第'+info.dayInTerm+'天，'+houLabel+(info.n===today?'，今天':'')+'" aria-pressed="'+(info.n===selected)+'"'+(info.n===today?' aria-current="date"':'')+'>'+skin(info)+'<span class="day-number">'+info.d+'</span>'+(houStart?'<span class="day-labels">'+(info.start?'<span class="day-tag">'+t.name+'</span>':'')+'<span class="day-hou">'+houLabel+'</span></span>':'')+(c.festival&&c.festival.name!==t.name?'<span class="festival-tag">'+c.festival.name+'</span>':'')+(note&&!c.festival?'<span class="day-note">'+note.label+'</span>':'')+'</button>';});$('calendarGrid').innerHTML=blank.repeat(offset)+cells.join('')+blank.repeat((7-(offset+count)%7)%7);$('prev').disabled=view.y===MIN_YEAR&&view.m===1;$('next').disabled=view.y===MAX_YEAR&&view.m===12;renderDetail();renderTerms();}
function goto(n){const p=dateParts(n);if(p.y<MIN_YEAR||p.y>MAX_YEAR)return;selected=n;view=p;renderMonth();}
function shift(delta){const next=dateParts(dateNumber(view.y,view.m+delta,1));if(next.y<MIN_YEAR||next.y>MAX_YEAR)return;const t=dateParts(today);goto(t.y===next.y&&t.m===next.m?today:dateNumber(next.y,next.m,1));}
let renderedYear=null,shownSeason=null;
function renderTerms(){const list=$('termList'),sel=dayInfo(selected).term.name,current=dayInfo(today).term.name,todayYear=dateParts(today).y;if(renderedYear!==view.y){const terms=termsForYear(view.y).filter(t=>dateParts(t.day).y===view.y);list.innerHTML=['春','夏','秋','冬'].map(s=>'<section class="year-season" style="--season:'+TERM_DATA.find(t=>t.season===s).ink+'"><h3>'+s+'</h3><div class="year-season-cards">'+TERM_DATA.filter(t=>t.season===s).map(t=>{const actual=terms.find(a=>a.name===t.name);return '<button type="button" class="year-term" data-term-day="'+actual.day+'" data-name="'+t.name+'" aria-label="'+t.name+'，'+shortDate(actual.day)+'">'+skin(dayInfo(actual.day))+'<span>'+t.name+'</span><small>'+dateParts(actual.day).m+'/'+dateParts(actual.day).d+'</small></button>';}).join('')+'</div></section>').join('');renderedYear=view.y;}list.querySelectorAll('.year-term').forEach(b=>{const active=b.dataset.name===sel,now=view.y===todayYear&&b.dataset.name===current;b.classList.toggle('selected',active);b.classList.toggle('current-term',now);b.setAttribute('aria-pressed',String(active));if(now)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');});const season=dayInfo(selected).term.season;if(shownSeason!==season&&list.scrollWidth>list.clientWidth){const active=list.querySelector('.year-term.selected'),group=active?.closest('.year-season');if(group)list.scrollLeft+=group.getBoundingClientRect().left-list.getBoundingClientRect().left-2;}shownSeason=season;}

// Keep the overlay inside the page instead of using the native dialog top layer.
const mobileDetail=window.matchMedia('(max-width: 640px)'),detailDialog=$('detailDialog'),detailPanel=$('detail'),detailClose=$('detailClose');
const pageRegions=[document.querySelector('.top'),document.querySelector('.year-strip'),$('calendarMain'),document.querySelector('footer')].filter(Boolean);
let sheetScroll=0,sheetLocked=false,sheetReturn=null;
function syncDetailMode(){
 if(mobileDetail.matches){if(detailPanel.parentElement!==detailDialog)detailDialog.insertBefore(detailPanel,detailClose);}
 else{closeDetail();if(detailPanel.parentElement!==$('calendarMain'))$('calendarMain').appendChild(detailPanel);}
}
function openDetail(origin){
 if(!mobileDetail.matches)return;
 syncDetailMode();
 sheetReturn=origin||{type:'day',value:selected};
 if(detailDialog.hidden){
  sheetScroll=window.scrollY;
  document.body.style.setProperty('--sheet-scroll-top',-sheetScroll+'px');
  document.documentElement.classList.add('detail-open');sheetLocked=true;
  detailDialog.hidden=false;
  detailPanel.setAttribute('tabindex','0');
  detailClose.focus({preventScroll:true});
  pageRegions.forEach(el=>el.inert=true);
 }
 detailPanel.scrollTop=0;detailClose.focus({preventScroll:true});
}
function closeDetail(){
 if(detailDialog.hidden)return;
 detailDialog.hidden=true;
 detailPanel.removeAttribute('tabindex');
 pageRegions.forEach(el=>el.inert=false);
 if(sheetLocked){
  document.documentElement.classList.remove('detail-open');
  document.body.style.removeProperty('--sheet-scroll-top');
  window.scrollTo(0,sheetScroll);sheetLocked=false;
 }
 const origin=sheetReturn;sheetReturn=null;
 if(origin){const target=origin.type==='term'?$('termList').querySelector('[data-term-day="'+origin.value+'"]'):origin.type==='today'?$('today'):$('calendarGrid').querySelector('[data-day="'+origin.value+'"]');target?.focus({preventScroll:true});}
}
detailClose.onclick=closeDetail;
detailDialog.addEventListener('click',e=>{if(e.target===detailDialog)closeDetail();});
detailDialog.addEventListener('keydown',e=>{
 if(e.key==='Escape'){e.preventDefault();closeDetail();}
 else if(e.key==='Tab'){e.preventDefault();(document.activeElement===detailClose?detailPanel:detailClose).focus({preventScroll:true});}
});
if(mobileDetail.addEventListener)mobileDetail.addEventListener('change',syncDetailMode);else mobileDetail.addListener(syncDetailMode);
syncDetailMode();

$('prev').onclick=()=>shift(-1);$('next').onclick=()=>shift(1);$('today').onclick=()=>{today=chinaToday();goto(today);openDetail({type:'today'});};$('calendarGrid').addEventListener('click',e=>{const b=e.target.closest('[data-day]');if(b){const n=+b.dataset.day;goto(n);openDetail({type:'day',value:n});}});$('calendarGrid').addEventListener('keydown',e=>{const b=e.target.closest('[data-day]');if(!b)return;const offset={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];if(offset===undefined)return;e.preventDefault();goto(+b.dataset.day+offset);$('calendarGrid').querySelector('[data-day="'+selected+'"]')?.focus();});
$('termList').addEventListener('click',e=>{const b=e.target.closest('[data-term-day]');if(b){const n=+b.dataset.termDay;goto(n);openDetail({type:'term',value:n});}});
function refreshToday(){const n=chinaToday();if(n!==today){const follow=selected===today;today=n;if(follow)goto(today);else renderMonth();}}
setInterval(refreshToday,30000);document.addEventListener('visibilitychange',refreshToday);renderMonth();
