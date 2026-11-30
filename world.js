'use strict';
const TERMS=[
['立春','春',6,32,'春耕未始，万物待发。','择地育种','plant','养护林地','forest'],
['雨水','春',8,58,'雨水渐多，积水亦有用处。','开沟蓄水','pond','疏通水路','channel'],
['惊蛰','春',11,45,'虫类渐醒，鸟与虫相互制约。','留野花带','meadow','护鸟栖息','forest'],
['春分','春',15,48,'昼夜近等，光照日益充足。','播种谷物','plant','培肥土地','soil'],
['清明','春',18,55,'草木繁茂，适宜春耕。','春耕播种','plant','植树护坡','forest'],
['谷雨','春',21,72,'春雨滋养新苗。','补种谷物','plant','收集雨水','pond'],
['立夏','夏',24,60,'暖意渐盛，植被竞争水分。','覆盖保墒','soil','引水灌溉','water'],
['小满','夏',26,48,'谷粒渐满，尚未成熟。','护田除虫','protect','留虫食鸟','meadow'],
['芒种','夏',28,58,'农时紧迫，播种不可太迟。','抢种夏谷','plant','修整水渠','channel'],
['夏至','夏',29,65,'日照渐至极盛。','培育树荫','forest','补充水分','water'],
['小暑','夏',31,72,'炎热与阵雨并至。','蓄水防旱','pond','覆盖地表','soil'],
['大暑','夏',33,78,'暑热最盛，干旱或暴雨均可能来临。','紧急灌溉','water','清沟防涝','channel'],
['立秋','秋',28,57,'热意未退，谷物渐趋成熟。','择熟收割','harvest','为秋播备土','soil'],
['处暑','秋',25,48,'暑气渐退，林野生机仍盛。','收获谷物','harvest','修复草地','meadow'],
['白露','秋',21,37,'夜凉露生，水分渐少。','采收种粮','harvest','留种护土','soil'],
['秋分','秋',17,38,'昼夜近等，秋收渐盛。','秋收入仓','harvest','播种冬谷','plant'],
['寒露','秋',12,30,'凉意渐深，生命开始收敛。','覆盖保温','soil','营造林带','forest'],
['霜降','秋',7,26,'霜冻渐近，迟收可能减产。','最后收割','harvest','草木覆土','soil'],
['立冬','冬',3,21,'寒季开始，休养土地。','储粮整田','soil','整修池塘','pond'],
['小雪','冬',0,22,'冷空气南下，早雪可能出现。','护林越冬','forest','清理水渠','channel'],
['大雪','冬',-3,23,'积雪与冻土影响生命。','留草保温','meadow','蓄水待春','pond'],
['冬至','冬',-4,18,'日短夜长，生长缓慢。','积肥待春','soil','庇护鸟兽','forest'],
['小寒','冬',-6,15,'寒冷考验土地的韧性。','保护越冬作物','protect','维护水路','channel'],
['大寒','冬',-5,16,'寒尽春生，旧年即将结束。','整地备耕','soil','恢复林野','meadow']
];
const REGIONS={plain:{name:'中原',temp:0,rain:0,desc:'四季分明，适合谷物与林田共生'},south:{name:'江南',temp:4,rain:22,desc:'水热丰沛，注意洪涝'},north:{name:'塞北',temp:-5,rain:-15,desc:'水分稀少，寒季漫长'}};
const COLS=7,ROWS=5,MAX=100,clamp=(n,a=0,b=100)=>Math.max(a,Math.min(b,n));
const TYPES={soil:'土地',crop:'谷田',forest:'林地',meadow:'草地',pond:'池塘',channel:'水渠'};
const ACTIONS={
 plant:{cost:5,desc:'消耗种粮，建立谷田。适季才有好收成。',types:['soil','meadow']},
 forest:{cost:7,desc:'增加林地，减缓蒸发、保护鸟类，放弃部分耕地。',types:['soil','meadow','forest']},
 meadow:{cost:3,desc:'恢复草地，招引传粉昆虫，为鸟类提供食物。',types:['soil','crop','meadow']},
 pond:{cost:9,desc:'形成蓄水池，缓解邻地干旱，也占用土地。',types:['soil','meadow','pond']},
 channel:{cost:6,desc:'建立水渠，减轻邻地涝害并改善蓄水。',types:['soil','meadow','channel']},
 soil:{cost:3,desc:'改善肥力与覆盖，减轻冷害、热害。',types:['soil','crop','meadow','forest']},
 water:{cost:4,desc:'灌溉选定地块及邻地，消耗库存蓄水。',types:['soil','crop','meadow','forest']},
 protect:{cost:4,desc:'降低虫害和极端天气损失，保护谷田。',types:['crop']},
 harvest:{cost:0,desc:'收取成熟谷物；未熟收割产量较低。',types:['crop']},
 rest:{cost:0,desc:'不干预土地，让生态自行调节。',types:Object.keys(TYPES)}
};
const PHENO=[
 ['春芽初萌','春',w=>w.tiles.some(t=>t.type==='crop'&&t.growth>=12)],
 ['春水盈塘','春',w=>w.tiles.some(t=>t.type==='pond'&&t.moist>=75)],
 ['草木复苏','春',w=>w.tiles.filter(t=>['forest','meadow'].includes(t.type)&&t.health>=75).length>=7],
 ['飞鸟归来','春',w=>w.birds>=38],
 ['虫鸣渐盛','夏',w=>w.insects>=45],
 ['林荫避暑','夏',w=>w.weather.temp>=30&&w.tiles.filter(t=>t.type==='forest'&&t.health>=65).length>=4],
 ['水泽有余','夏',w=>w.water>=65],
 ['谷穗渐满','夏',w=>w.tiles.some(t=>t.type==='crop'&&t.growth>=70)],
 ['秋谷入仓','秋',w=>w.harvestYear>=22],
 ['草籽散落','秋',w=>w.tiles.filter(t=>t.type==='meadow'&&t.health>=70).length>=5],
 ['群鸟栖息','秋',w=>w.birds>=58],
 ['肥土养根','秋',w=>w.tiles.filter(t=>t.fertility>=65&&t.type!=='pond').length>=12],
 ['寒中有生','冬',w=>w.tiles.some(t=>t.type==='crop'&&t.health>=60)],
 ['冬林长青','冬',w=>w.tiles.filter(t=>t.type==='forest'&&t.health>=70).length>=5],
 ['雪水待春','冬',w=>w.weather.kind==='雪'&&w.water>=35],
 ['安然过冬','冬',w=>w.term===23&&w.grain>=28&&w.birds>=30]
];
function random(w){let a=w.seed|0;a^=a<<13;a^=a>>>17;a^=a<<5;w.seed=a>>>0||1;return w.seed/4294967296;}
function tile(type='soil',moist=48,fertility=54){return {type,moist,fertility,health:75,growth:type==='crop'?20:0,cover:0,protect:0,age:0};}
function neighbors(i){const x=i%COLS,y=Math.floor(i/COLS);return [x>0?i-1:-1,x<COLS-1?i+1:-1,y>0?i-COLS:-1,y<ROWS-1?i+COLS:-1].filter(n=>n>=0);}
function makeWeather(w){const t=TERMS[w.term],r=REGIONS[w.region],temp=Math.round(t[2]+r.temp+(random(w)-.5)*8),rain=clamp(Math.round(t[3]+r.rain+(random(w)-.5)*50),0,100);let kind=temp<=1&&rain>19?'雪':rain>=77?'暴雨':rain<22&&temp>22?'干旱':rain>=48?'雨':'晴';return {temp,rain,kind};}
function createWorld(region='plain',seed=Date.now()){const w={version:1,region,seed:(seed>>>0)||1,year:1,term:0,grain:65,water:38,birds:20,insects:24,tiles:Array.from({length:COLS*ROWS},()=>tile()),weather:null,discoveries:[],log:[],years:[],harvestYear:0,lossYear:0,action:null,report:null};[0,1,7,8,14].forEach(i=>w.tiles[i]=tile('forest',50,65));[5,6,13,20].forEach(i=>w.tiles[i]=tile('meadow',49,61));[27,34].forEach(i=>w.tiles[i]=tile('pond',80,50));[16,17,23,24].forEach(i=>w.tiles[i]=tile('crop',52,56));w.weather=makeWeather(w);return w;}
function options(w){const t=TERMS[w.term];return [{id:t[6],name:t[5]},{id:t[8],name:t[7]},{id:'rest',name:'顺其自然'}];}
function canAct(w,id,i){const a=ACTIONS[id],t=w.tiles[i];if(w.report)return '请先进入新年';if(w.action)return '本节气已安排';if(!options(w).some(o=>o.id===id))return '当前节气不可用';if(!a||!t||!a.types.includes(t.type))return '选择合适地块';if(w.grain<a.cost)return '粮仓不足';if(id==='water'&&w.water<10)return '蓄水不足';return '';}
function applyAction(w,id,i){const error=canAct(w,id,i);if(error)return {ok:false,error};const a=ACTIONS[id],t=w.tiles[i];w.grain-=a.cost;let detail='';
 if(id==='plant'){t.type='crop';t.growth=8;t.health=80;t.age=0;t.fertility=clamp(t.fertility-4);detail='播下新种，等待生长';}
 if(id==='forest'){if(t.type!=='forest'){t.type='forest';t.health=58;t.age=0;t.growth=0;}else t.health=clamp(t.health+15);detail='林地增加遮阴与栖息地';}
 if(id==='meadow'){t.type='meadow';t.health=clamp(t.health+18);t.growth=0;t.fertility=clamp(t.fertility+5);detail='草地促进生态多样性';}
 if(id==='pond'){t.type='pond';t.moist=clamp(t.moist+25);t.growth=0;w.water=clamp(w.water+12);detail='池塘储水 +12';}
 if(id==='channel'){t.type='channel';t.moist=clamp(t.moist+12);t.growth=0;detail='水渠改善周边水分';}
 if(id==='soil'){t.fertility=clamp(t.fertility+17);t.cover=3;t.health=clamp(t.health+8);detail='肥力 +17，覆盖保护三节气';}
 if(id==='water'){w.water-=10;for(const j of [i,...neighbors(i)])w.tiles[j].moist=clamp(w.tiles[j].moist+(j===i?26:10));detail='地块及邻地得到灌溉';}
 if(id==='protect'){t.protect=3;t.health=clamp(t.health+8);detail='保护谷田三节气';}
 if(id==='harvest'){const n=Math.round(t.growth/100*t.health/100*35);w.grain=clamp(w.grain+n,0,999);w.harvestYear+=n;t.type='soil';t.growth=0;t.fertility=clamp(t.fertility-8);detail='收获 '+n+' 粮食';}
 if(id==='rest'){const forage=TERMS[w.term][1]!=='冬'&&w.grain<12?Math.min(3,w.tiles.filter(t=>t.type==='meadow'&&t.health>=50).length):0;w.grain+=forage;detail=forage?'采集野果草籽，补充 '+forage+' 粮食':'自然演化，不消耗资源';}
 w.action={id,i,detail};return {ok:true,detail};
}
function ecology(w){const weather=w.weather,season=TERMS[w.term][1],prev=w.tiles.map(t=>({...t})),counts={forest:0,meadow:0,pond:0,channel:0,crop:0},notes=[];for(const t of prev)if(t.type in counts)counts[t.type]++;
 w.water=clamp(w.water+weather.rain*.12+counts.pond*2+counts.channel*.7-Math.max(0,weather.temp)*.18-counts.crop*.35);
 w.insects=clamp(w.insects+(season==='冬'?-8:season==='夏'?6:3)+counts.meadow*.9-counts.forest*.25-w.birds*.1);
 w.birds=clamp(w.birds+(season==='冬'?-3:1)+counts.forest*.85+counts.meadow*.35+w.insects*.055-7);
 for(let i=0;i<prev.length;i++){const t=w.tiles[i],old=prev[i],adj=neighbors(i).map(j=>prev[j]),shade=adj.filter(x=>x.type==='forest').length,wet=adj.filter(x=>['pond','channel'].includes(x.type)).length,channels=adj.filter(x=>x.type==='channel').length;
   t.age++;const evap=Math.max(0,weather.temp)*.32,delta=weather.rain*.24-evap-5+shade*2.3+wet*4+(old.cover?5:0);
   t.moist=clamp(old.moist+delta-(old.type==='crop'?5:0));if(old.type==='pond')t.moist=Math.max(45,t.moist);if(old.type==='channel')t.moist=Math.max(35,t.moist);
   const drought=t.moist<23, flood=t.moist>87&&old.type==='crop'&&!channels, frost=weather.temp<0&&old.type==='crop',heat=weather.temp>32&&old.type==='crop'&&!shade,pest=old.type==='crop'&&w.insects>w.birds+35&&!old.protect;
   const stress=(drought?10:0)+(flood?9:0)+(frost?9:0)+(heat?5:0)+(pest?6:0),guard=(old.cover?4:0)+(old.protect?4:0);
   if(!['pond','channel','soil'].includes(old.type))t.health=clamp(old.health+3-Math.max(0,stress-guard));
   if(old.type==='crop'){const warmth=clamp((weather.temp+3)/22,0,1),hydration=clamp((t.moist-12)/35,0,1)*clamp((110-t.moist)/25,0,1);const gain=warmth*hydration*(.6+t.fertility/140)*13;t.growth=clamp(old.growth+(old.health<25?0:gain));t.fertility=clamp(old.fertility-(gain>2?1.7:0));if(t.health<14){t.type='soil';t.growth=0;w.lossYear++;notes.push('一块谷田因环境压力枯萎');}}
   if(old.type==='forest'||old.type==='meadow')t.fertility=clamp(old.fertility+(old.type==='forest'?1.3:1.8));if(old.type==='soil')t.fertility=clamp(old.fertility+.8);
   if(old.type==='soil'&&t.moist>35&&t.moist<80&&adj.some(x=>x.type==='meadow')&&season!=='冬'&&random(w)<.045){t.type='meadow';t.health=60;notes.push('野草自然蔓生');}
   t.cover=Math.max(0,old.cover-1);t.protect=Math.max(0,old.protect-1);
 }
 const found=[];for(let i=0;i<PHENO.length;i++){const [name,s,test]=PHENO[i];if(s===season&&!w.discoveries.includes(i)&&test(w)){w.discoveries.push(i);found.push(name);}}
 return {notes:[...new Set(notes)],found};
}
function biodiversity(w){const counts={};for(const t of w.tiles)counts[t.type]=(counts[t.type]||0)+1;const variety=Object.values(counts).filter(n=>n>=2).length;return Math.round(clamp(variety*9+w.birds*.35+w.insects*.22));}
function resilience(w){const fertile=w.tiles.filter(t=>t.type!=='pond'&&t.type!=='channel'),health=fertile.reduce((s,t)=>s+(t.type==='soil'?t.fertility:t.health),0)/Math.max(1,fertile.length);return Math.round(clamp(health*.45+biodiversity(w)*.35+w.water*.2));}
function advance(w){if(w.report)return false;if(!w.action)applyAction(w,'rest',0);const old=TERMS[w.term][0],result=ecology(w);w.log.unshift({year:w.year,term:old,weather:w.weather.kind,action:w.action.detail,notes:result.notes,found:result.found});w.log=w.log.slice(0,120);w.action=null;
 if(w.term===23){let harvest=0;for(const t of w.tiles)if(t.type==='crop'&&t.growth>=75){harvest+=Math.round(t.growth*t.health/10000*12);t.type='soil';t.growth=0;t.fertility=clamp(t.fertility-5);}w.grain=clamp(w.grain+harvest,0,999);w.harvestYear+=harvest;const supply=Math.min(w.grain,18);w.grain-=supply;const r={year:w.year,harvest:w.harvestYear,loss:w.lossYear,grain:Math.round(w.grain),water:Math.round(w.water),diversity:biodiversity(w),resilience:resilience(w),discovered:w.discoveries.length,shortage:supply<18};w.report=r;w.years.push(r);return true;}
 w.term++;w.weather=makeWeather(w);return true;}
function nextYear(w){if(!w.report)return false;w.year++;w.term=0;w.report=null;w.harvestYear=0;w.lossYear=0;w.action=null;w.weather=makeWeather(w);return true;}
function validWorld(w){return !!(w&&w.version===1&&REGIONS[w.region]&&Number.isInteger(w.year)&&w.year>=1&&Number.isInteger(w.term)&&w.term>=0&&w.term<24&&Array.isArray(w.tiles)&&w.tiles.length===35&&w.tiles.every(t=>TYPES[t.type]&&['moist','fertility','health','growth','cover','protect','age'].every(k=>Number.isFinite(t[k])))&&['grain','water','birds','insects','seed'].every(k=>Number.isFinite(w[k]))&&Array.isArray(w.discoveries)&&Array.isArray(w.log)&&Array.isArray(w.years)&&w.weather&&Number.isFinite(w.weather.temp)&&Number.isFinite(w.weather.rain));}
