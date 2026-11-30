'use strict';
// 以北京时间的公历日期归属节气，交节当日整格采用新节气皮肤。
const TERM_DATA=[
 ['立春','春','#dce3c2','#b3c38b','#648a59','新芽','寒意未尽，草木渐有生机。','留意枝头新芽，整理春日衣物。'],
 ['雨水','春','#cfded0','#a8c5b0','#729d9d','细雨','降水渐增，润物无声。','雨后观草木，记录初春的雨。'],
 ['惊蛰','春','#d8e2b4','#b4c987','#608854','虫醒','春雷时节，蛰伏的生命渐醒。','听春雷，观察昆虫与鸟类。'],
 ['春分','春','#e3e8c5','#b6ce93','#799a63','花开','昼夜近等，春色渐浓。','晴日散步，寻一处春花。'],
 ['清明','春','#d8e9cf','#adcaac','#5d956e','垂柳','清气明朗，草木生长。','踏青、祭扫，或静读一首春诗。'],
 ['谷雨','春','#d1e2ba','#a3c38c','#547c62','春苗','春末雨润，谷物渐生。','适宜时节可播种、养护绿植。'],
 ['立夏','夏','#d7e5b2','#9cbe7d','#4d865a','浓叶','日渐长，草木转盛。','整理夏衣，观察树荫。'],
 ['小满','夏','#e2e4b0','#becb82','#8e9b50','青穗','谷粒渐满，尚未成熟。','看麦田青穗，体会未满之美。'],
 ['芒种','夏','#efe3ad','#cfc184','#a88b45','麦浪','有芒之谷，收种相继。','留意麦收与稻作的时节。'],
 ['夏至','夏','#e5e6ad','#a6c386','#487e54','长日','北半球白昼至长。','观察日影，傍晚纳凉。'],
 ['小暑','夏','#d1e4c6','#8fb7ab','#578c81','荷塘','暑气渐浓，水泽生凉。','寻荷花，择凉爽时段散步。'],
 ['大暑','夏','#f0dfa8','#c3b47c','#b78948','盛暑','暑热至盛，万物繁茂。','避开酷热时段，留意夏日云雨。'],
 ['立秋','秋','#e8dfb8','#c5c18a','#a78d50','初秋','秋始而暑未尽。','留意叶色与风的变化。'],
 ['处暑','秋','#e9dfbc','#cbb58b','#9a8355','秋风','暑气渐退，天气渐凉。','清晨或傍晚走一走。'],
 ['白露','秋','#dce3d4','#b2bea2','#7e9b87','露草','昼夜温差渐大，晨露可见。','清晨观露，添一件薄衣。'],
 ['秋分','秋','#f0e1bd','#d4b67d','#aa8248','秋实','昼夜近等，秋收时节。','品尝当季果蔬，观察秋色。'],
 ['寒露','秋','#e2dece','#b8b19a','#8e7963','寒叶','露冷风凉，秋意渐深。','看落叶，整理换季衣物。'],
 ['霜降','秋','#dfd9c6','#bcb6a2','#967c60','初霜','寒意渐浓，部分地区可见霜。','清晨观察草叶与霜纹。'],
 ['立冬','冬','#dce2d8','#b4c0ad','#748a7b','疏林','冬始，草木渐藏。','准备御寒衣物，享受冬日暖阳。'],
 ['小雪','冬','#dce7e5','#b7c9c7','#7f989b','薄雪','天气渐寒，北方部分地区开始降雪。','观察冬日云色、薄霜与草木。'],
 ['大雪','冬','#e6edf0','#c3d2d6','#809aa6','雪林','寒意更深，北方降雪机会增多。','赏冬景，留意当地天气。'],
 ['冬至','冬','#e4e5de','#b9c5c5','#788e94','冬阳','北半球白昼至短，此后日渐长。','与家人吃一顿热饭，观察日影。'],
 ['小寒','冬','#dae5e8','#a9bfca','#7394a3','冰纹','寒气渐盛，万物静藏。','晴日晒太阳，注意保暖。'],
 ['大寒','冬','#e1e6e3','#b9c9c7','#81998c','待春','岁末寒深，春意将至。','整理旧物，留心迎春的花芽。']
].map((a,i)=>({index:i,name:a[0],season:a[1],sky:a[2],ground:a[3],ink:a[4],motif:a[5],description:a[6],activity:a[7]}));
const TERM_BY_NAME=Object.fromEntries(TERM_DATA.map(t=>[t.name,t]));
const TERM_ALIAS={DA_XUE:'大雪',DONG_ZHI:'冬至',XIAO_HAN:'小寒',DA_HAN:'大寒',LI_CHUN:'立春',YU_SHUI:'雨水',JING_ZHE:'惊蛰'};
const DAY_MS=86400000;
const termCache=new Map();
const dateNumber=(y,m,d)=>Date.UTC(y,m-1,d)/DAY_MS;
function dateParts(n){const d=new Date(n*DAY_MS);return {y:d.getUTCFullYear(),m:d.getUTCMonth()+1,d:d.getUTCDate()};}
function chinaToday(now=new Date()){const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(now),get=k=>Number(parts.find(p=>p.type===k).value);return dateNumber(get('year'),get('month'),get('day'));}
function termsForYear(y){if(termCache.has(y))return termCache.get(y);const map=new Map();for(const yr of [y-1,y,y+1]){const table=Solar.fromYmd(yr,7,1).getLunar().getJieQiTable();for(const [key,v] of Object.entries(table)){const t=TERM_BY_NAME[TERM_ALIAS[key]||key];if(!t)continue;const day=dateNumber(v.getYear(),v.getMonth(),v.getDay());map.set(day,{...t,day,time:v.toYmdHms()});}}const sorted=[...map.values()].sort((a,b)=>a.day-b.day);termCache.set(y,sorted);return sorted;}
function dayInfo(n){const p=dateParts(n),terms=termsForYear(p.y),i=terms.findIndex(t=>t.day>n),t=terms[i-1],next=terms[i];if(!t||!next)throw Error('节气日期超出范围');return {...p,n,term:t,next,dayInTerm:n-t.day+1,length:next.day-t.day,progress:(n-t.day)/(next.day-t.day-1),start:n===t.day};}
function monthDays(y,m){const start=dateNumber(y,m,1),count=dateNumber(y,m+1,1)-start,offset=(new Date(start*DAY_MS).getUTCDay()+6)%7;return {offset,count,days:Array.from({length:count},(_,i)=>dayInfo(start+i))};}
function shortDate(n){const p=dateParts(n);return p.m+'月'+p.d+'日';}
function dailyActivity(info){return info.start?info.term.activity:info.dayInTerm===6?['春','夏','秋','冬'].includes(info.term.season)?({春:'观察新叶，记下今日的春色。',夏:'在凉爽时段听风、观云。',秋:'散步看叶色，感受天光。',冬:'在晴日看看冬阳与枝条。'}[info.term.season]):'':info.dayInTerm===11?({春:'读一首春日诗，或给绿植松土。',夏:'观察水面、树荫和夏日虫鸣。',秋:'尝一尝时令果蔬。',冬:'读一首冬日诗，或整理一隅居室。'}[info.term.season]):'';}
