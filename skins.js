'use strict';
// Calendar tiles are self-contained SVG landscapes; stable seeds give each day a unique composition.
function skin(info){const t=info.term,q=info.progress,seed=info.n,culture=cultureInfo(info),ink=t.ink,sky=t.sky,g=t.ground;let h='<svg class="skin" viewBox="0 0 120 88" preserveAspectRatio="xMidYMid slice" aria-hidden="true">';
 const rnd=j=>{const z=Math.sin(seed*12.9898+j*78.233)*43758.5453;return z-Math.floor(z);};
 const path=(d,fill,stroke='none',w=1,op=1)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" opacity="'+op+'"/>';
 const circ=(x,y,r,fill,op=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" opacity="'+op+'"/>';
 const ell=(x,y,rx,ry,fill,op=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'" opacity="'+op+'"/>';
 const stem=(x,y,l,c=ink,flower=null)=>path('M'+x+' '+y+'q-1 -'+l/2+' 2 -'+l,'none',c,1.5)+path('M'+x+' '+(y-l*.4)+'q-8 -7 -9 -10q7 0 9 10m0 -3q6 -8 9 -7q-2 7 -9 7',c)+ (flower?circ(x+2,y-l,2.8,flower):'');
 const tree=(x,y,k=1,bare=false,snow=false)=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+ell(3,1,15,4,'#34453c',.12)+path('M0 0 Q2 -15 0 -30M0 -16L-12 -26M1 -21L12 -35M0 -29L-6 -42','none','#756f61',2)+ (bare?'':circ(-9,-27,12,ink,.8)+circ(8,-31,14,ink,.8)+circ(0,-43,12,ink,.84)+circ(-5,-38,8,sky,.46))+(snow?path('M-18 -30Q-8 -43 4 -34Q14 -43 21 -30Q3 -31 -18 -30Z','#f3f5ef','none',1,.88):'')+'</g>';
 const rain=(num)=>{let s='';for(let j=0;j<num;j++){let x=8+rnd(j+70)*104,y=12+rnd(j+90)*55;s+=path('M'+x+' '+y+'l-3 8','none','#eaf5ef',1,.65);}return '<g class="motion-rain">'+s+'</g>';};
 const snow=(num)=>{let s='';for(let j=0;j<num;j++)s+=circ(4+rnd(j+170)*112,6+rnd(j+200)*76,1+rnd(j+220)*1.4,'#f8faf7',.82);return '<g class="motion-snow">'+s+'</g>';};
 const sprigs=(n,flower=null)=>{let s='';for(let j=0;j<n;j++){const x=10+rnd(j+1)*104,y=57+rnd(j+30)*25;s+=stem(x,y,5+q*5+rnd(j+50)*8,ink,flower&&j%3===0?flower:null);}return '<g class="motion-grass">'+s+'</g>';};
 const grain=(ripe=false)=>{let s='';for(let j=0;j<12;j++){const x=9+j*9.4,y=65+rnd(j+60)*16,l=15+rnd(j+45)*13+q*4,c=ripe?'#ad843b':ink;s+=path('M'+x+' '+y+'l3 -'+l,'none',c,1.4);for(let a=0;a<3;a++){s+=ell(x+1.5+(a%2?2:-2),y-l+4+a*4,2,3,ripe?'#e7c46b':'#aab96d');}}return s;};
 const water=(lotus=false)=>{let s=path('M0 49Q28 43 57 52T120 48V88H0Z','#87aeb0');for(let j=0;j<6;j++){const x=5+rnd(j+55)*78,y=54+rnd(j+32)*30;s+='<g class="motion-water">'+path('M'+x+' '+y+'q9 -3 19 0t13 0','none','#e5efe3',1,.75)+'</g>';}if(lotus){for(const [x,y] of [[28,63],[83,71],[60,54]]){s+=ell(x,y,12,6,'#678e70')+path('M'+(x-6)+' '+y+'q-4 -11 6 -16q10 5 6 16Z','#e6b7b4')+circ(x,y-4,2,'#edd79c');}}return s;};
 const hillA=(23+rnd(301)*9-q*3).toFixed(1),hillB=(20+rnd(302)*10).toFixed(1),hillC=(47+rnd(303)*5).toFixed(1);const hills=path('M0 53Q25 '+hillA+' 49 42Q76 '+hillB+' 120 49V88H0Z',g,'none',1,.66)+path('M0 63Q32 '+hillC+' 59 61T120 57V88H0Z',g);
 h+='<rect width="120" height="88" fill="'+sky+'"/>'+hills;
 // Seasonal motif, not a weather forecast.
 switch(t.index){
 case 0:h+=sprigs(5+Math.floor(q*5));break;
 case 1:h+=water()+rain(12+Math.floor(q*7))+sprigs(3);break;
 case 2:h+=sprigs(9)+path('M0 17l35 0 9 7 10 -7 36 0','none','#819b80',1,.5);{let x=73,y=54;h+=ell(x,y,4,2,'#7d7357')+circ(x+4,y-1,2,'#7d7357')+path('M69 54l-5 4m5 -5l-5 -3','none','#7d7357');}break;
 case 3:h+=circ(92,19,9,'#f2e4b0')+sprigs(14,'#f3d9ca');break;
 case 4:h+=tree(25,81,1.05)+sprigs(7,'#e7e3bc')+path('M25 32Q54 38 46 65M32 37Q65 43 58 61M15 32Q3 44 8 64','none',ink,1.7,.7);break;
 case 5:h+=sprigs(15)+rain(12)+path('M0 70q30 -6 60 0t60 0','none','#b3a47e',1,.5);break;
 case 6:h+=tree(29,80,1.05)+tree(91,77,.8)+sprigs(6);break;
 case 7:h+=grain();break;
 case 8:h+=grain(true)+circ(98,19,8,'#f8e9af');break;
 case 9:h+=circ(94,18,14,'#f6e3a0')+tree(28,82,1.3)+ell(33,83,32,3,'#4b6852',.22);break;
 case 10:h+=water(true);break;
 case 11:h+=circ(96,17,16,'#f4cc83')+tree(23,79,1.1)+tree(69,82,.7)+path('M68 34q5 -5 0 -10m10 14q5 -5 0 -10','none','#fff2cc',1.5,.8);break;
 case 12:h+=tree(38,82,1.2)+sprigs(5);for(let j=0;j<4+q*3;j++)h+=ell(72+rnd(j+12)*39,52+rnd(j+20)*26,3,1.5,'#b28e55');break;
 case 13:h+=tree(27,82,.9)+path('M43 35Q64 28 92 37T118 33M50 49Q76 40 103 48','none','#f4e7c6',1.3,.85);for(let j=0;j<8;j++)h+=ell(47+rnd(j+8)*68,30+rnd(j+20)*49,3,1.4,ink);break;
 case 14:h+=sprigs(10);for(let j=0;j<9;j++)h+=circ(10+rnd(j+1)*104,52+rnd(j+30)*25,1.8,'#f2f7ee',.9);break;
 case 15:h+=tree(28,82,1)+grain(true);for(let j=0;j<5;j++)h+=circ(14+rnd(j+4)*26,33+rnd(j+31)*20,3,'#ce9c55');break;
 case 16:h+=tree(32,82,1.1,true)+sprigs(5);for(let j=0;j<10;j++)h+=ell(5+rnd(j+20)*110,58+rnd(j+31)*25,3,1.6,'#ad8e66');break;
 case 17:h+=tree(31,81,1,true)+sprigs(8);for(let j=0;j<16;j++)h+=path('M'+(rnd(j+61)*115)+' '+(57+rnd(j+81)*28)+'l4 -4m-2 2l-3 -1','none','#f4f3e9',.8,.85);break;
 case 18:h+=tree(27,82,.9,true)+tree(85,78,.82,true)+sprigs(3);break;
 case 19:h+=path('M0 68Q29 61 57 69T120 65V88H0Z','#f1f4ed','none',1,.45+q*.35)+tree(27,81,1,true)+tree(92,78,.75,true)+snow(10+Math.floor(q*7));break;
 case 20:h+=path('M0 56Q28 45 55 59T120 53V88H0Z','#f5f7f2')+tree(25,81,1,false,true)+tree(91,78,.82,false,true)+snow(20+Math.floor(q*10));break;
 case 21:h+=circ(90,30,12,'#ead7a4')+path('M0 67Q29 53 58 65T120 60V88H0Z','#e9eee8')+tree(32,82,1,true);break;
 case 22:h+=water()+path('M0 49Q28 43 57 52T120 48V88H0Z','#d9e6e8','none',1,.76);for(let j=0;j<6;j++){const x=8+rnd(j+65)*105,y=53+rnd(j+80)*26;h+=path('M'+x+' '+y+'l12 -7 -3 8 10 4','none','#f5faf8',.9,.9);}break;
 case 23:h+=path('M0 64Q34 52 67 65T120 61V88H0Z','#eef2eb')+tree(30,81,1,true)+snow(9);for(let j=0;j<3+q*3;j++)h+=stem(79+j*7,78,4+q*5,'#829c76');break;
 }
 return h+cultureDecoration(culture,ink)+'</svg>';
}

function cultureDecoration(c,ink){
 const motif=c.festival?.motif||c.motif,fest=!!c.festival;
 // Small thematic accents placed below the date labels; drawn from a shared visual vocabulary.
 const p=(d,f='none',s=ink,w=1.4)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
 const o=(x,y,r,f)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"/>';
 const e=(x,y,rx,ry,f)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"/>';
 const bird=(x,y,s=1)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+p('M-8 1Q-4 -5 0 1Q4 -5 8 1','none',ink,1.5)+'</g>';
 const twig=(x,y)=>p('M'+x+' '+y+'q0 -9 2 -17m-2 10q-8 -6 -8 -8q7 0 8 8m1 -3q7 -9 10 -7q-2 6 -10 7',ink,'none');
 let h='',cls='motion-accent';
 switch(motif){
 case 'geese':case 'swallow':case 'hawk':h=bird(0,0,.9)+bird(13,-6,.7)+bird(-13,-5,.65);cls='motion-birds';break;
 case 'bird':case 'quail':h=e(0,3,7,4,ink)+o(5,-1,3,ink)+p('M8 -1l4 1 -4 1Z','#c9a36f','none')+p('M-4 5l-7 4 3 -6Z',ink,'none');break;
 case 'bug':case 'cicada':case 'mantis':h=e(0,0,3,6,ink)+e(-4,0,4,2,'#d6dfad')+e(4,0,4,2,'#d6dfad')+p('M-2 -4l-5 -4m9 4l5 -4m-9 9l-6 4m10 -4l6 4');break;
 case 'ice':case 'frost':h=p('M-17 5l9 -8 6 5 7 -9 11 8m-14 1l5 7m-15 -12l-4 -6','none','#f2f7f4',1.7);break;
 case 'fish':case 'otter':h=e(0,2,8,4,ink)+p('M-7 2l-7 -5v10Z',ink,'none')+o(4,1,1,'#f7f1d9')+p('M-16 10q8 -2 16 0t16 0','none','#e9f4ef');break;
 case 'sprout':case 'vine':h=twig(-5,10)+twig(9,12);break;
 case 'blossom':case 'chrysanthemum':case 'willow':h=p('M-17 12Q-5 2 13 -8','none','#8b7968',1.7);for(const [x,y] of [[-9,4],[0,-2],[10,-6]]){for(let k=0;k<5;k++)h+=o(x+Math.cos(k*1.257)*3,y+Math.sin(k*1.257)*3,2.6,motif==='chrysanthemum'?'#dec277':'#efd6cb');h+=o(x,y,1.5,'#cda15e');}break;
 case 'rain':h=p('M-11 -4q3 -7 10 -4q9 -4 13 4q6 3 0 6h-23q-5 -2 0 -6','#d7e4df','none')+p('M-8 5l-3 6m9 -6l-3 6m9 -6l-3 6m9 -6l-3 6','none','#f3f7ef');cls='motion-rain';break;
 case 'lightning':h=p('M2 -10L-6 1H0L-3 11L9 -3H2Z','#eadb9c','none');break;
 case 'rainbow':h=p('M-14 8Q0 -16 14 8','none','#c7a6a0',2)+p('M-11 8Q0 -10 11 8','none','#e4cf9b',2)+p('M-8 8Q0 -5 8 8','none','#9fb6a0',2);break;
 case 'duckweed':h=e(-8,4,7,3,ink)+e(8,7,8,3,ink)+e(3,-2,6,2,'#aec78b');break;
 case 'worm':h=p('M-13 5q7 -11 12 -3t13 -5','none','#ab806b',2.8);break;
 case 'dry':h=p('M-15 6l8 -5 6 5 7 -5 8 4m-15 1l-3 6','none','#a29475',1.4);break;
 case 'grain':h=twig(-8,9)+twig(6,12)+e(-6,-7,2,5,'#d6b364')+e(8,-5,2,5,'#d6b364');break;
 case 'antler':h=p('M0 12q-6 -8 -9 -18m9 18q6 -8 9 -18M-6 1l-8 -5m20 5l8 -5M-8 -5l0 -7m16 7v-7','none','#8f816b',1.7);break;
 case 'wind':case 'cloud':h=p('M-18 0Q-5 -5 5 0T17 -2M-13 6Q-1 1 10 6','none','#f5f1dc',1.8);cls='motion-wind';break;
 case 'firefly':case 'dew':for(let j=0;j<5;j++)h+=o(-13+j*7,Math.sin(j*2)*6,1.8,motif==='firefly'?'#f7e5a0':'#f7faf3');cls='motion-glimmer';break;
 case 'leaves':for(let j=0;j<5;j++)h+=e(-13+j*7,Math.sin(j*2)*6,3,1.6,'#ba965f');cls='motion-leaves';break;
 case 'berry':h=twig(-5,11)+o(-4,-4,3,'#bc7963')+o(4,2,3,'#bc7963')+o(0,-1,3,'#c98f73');break;
 case 'burrow':h=e(0,7,12,5,'#948d77')+e(0,7,6,3,'#6e6e60');break;
 case 'shell':h=p('M-12 6Q-10 -11 0 -8Q10 -11 12 6Q0 13 -12 6Z','#c8d2c4',ink,.8)+p('M0 9L-7 -5M0 9V-8M0 9L7 -5','none',ink,.8);break;
 case 'paw':h=e(0,5,5,4,'#a6957c')+[-7,-2,3,8].map((x,j)=>o(x,-2-(j%2)*2,2.1,'#a6957c')).join('');break;
 case 'snow':for(let j=0;j<7;j++)h+=o(-15+j*5,Math.sin(j*3)*9,1.9,'#f7faf7');cls='motion-snow';break;
 case 'water':h=p('M-15 0q8 -5 15 0t15 0M-12 7q7 -3 13 0t12 0','none','#e8f4ef',1.5);cls='motion-water';break;
 case 'nest':h=e(0,6,13,5,'#a18e69')+e(-4,1,3,5,'#eee8c9')+e(4,1,3,5,'#eee8c9')+p('M-12 6q12 6 24 0','none','#776e54');break;
 case 'lantern':h=p('M-13 -13h26m-7 0v5','none','#91785a')+e(6,0,7,9,'#bd6957')+p('M1 -8h10M1 8h10M6 9v6','none','#e8cb92',1.3);break;
 case 'zongzi':h=p('M-13 10L0 -12L13 10Z','#8ba070','#637b56',1)+p('M-7 1l17 6M6 -1L-4 10','none','#eadfb5',1.3);break;
 case 'moon':h=o(0,-1,11,'#f2dea7')+e(-3,-4,4,3,'#e3ca97');break;
 case 'stars':for(let j=0;j<7;j++)h+=o(-16+j*5,Math.sin(j*2)*8,1.6,'#f2dea7');h+=p('M-15 10Q0 -4 15 10','none','#d7c7a8',1);break;
 case 'bowl':h=p('M-14 1H14Q9 13 0 13Q-9 13 -14 1Z','#ad7760','none')+e(0,1,14,4,'#eadbb7')+p('M-5 -5q-4 -4 0 -8m9 8q-4 -4 0 -8','none','#f5f3e6');break;
 default: return '';
 }
 return '<g transform="translate(91 47)"><g class="'+(fest?'festival-accent':cls)+'" opacity="'+(fest?'.98':'.83')+'">'+h+'</g></g>';
}
