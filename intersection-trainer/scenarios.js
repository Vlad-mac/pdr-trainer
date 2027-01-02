const V=(id,name,type,color,from,turn='straight')=>({id,name,type,color,from,turn});
const blue=(from,turn)=>V('blue','Синій','car','#35a5ff',from,turn);
const red=(from,turn)=>V('red','Червоний','car','#ef525b',from,turn);
const bus=(from,turn)=>V('bus','Автобус','bus','#f3aa40',from,turn);
const truck=(from,turn)=>V('truck','Вантажівка','truck','#75d3ad',from,turn);
const tram=(from,turn)=>V('tram','Трамвай','tram','#b291f5',from,turn);
const moto=(from,turn)=>V('moto','Мотоцикл','moto','#e6d255',from,turn);
export const scenarios={
u:[
{id:'u1',title:'Перешкода справа',difficulty:'Початковий',description:'Перехрестя рівнозначних доріг. Синій автомобіль і червоний автомобіль рухаються прямо. Знаків пріоритету й світлофорів немає.',vehicles:[blue('S'),red('E')],kind:'order',answer:['red','blue'],rule:'16.12',explain:'Червоний автомобіль наближається справа від синього, тому синій повинен його пропустити.'},
{id:'u2',title:'Головна дорога',difficulty:'Початковий',description:'Вантажівка на головній дорозі, синій автомобіль перед знаком «Дати дорогу». Обидва їдуть прямо.',vehicles:[blue('S'),truck('E')],main:'EW',kind:'order',answer:['truck','blue'],rule:'16.11',explain:'Вантажівка рухається головною дорогою. Синій автомобіль на другорядній дорозі має надати їй перевагу.'},
{id:'u3',title:'Трамвай на рівнозначній дорозі',difficulty:'Середній',description:'Трамвай і синій автомобіль наближаються до рівнозначного перехрестя, обидва їдуть прямо.',vehicles:[blue('S'),tram('W')],rails:'EW',kind:'order',answer:['tram','blue'],rule:'16.12',explain:'На рівнозначному нерегульованому перехресті трамвай має перевагу перед нерейковим транспортом, навіть якщо автомобіль для нього справа.'},
{id:'u4',title:'Зустрічний рух і поворот',difficulty:'Середній',description:'Синій автомобіль повертає ліворуч, зустрічний автобус їде прямо. Дороги рівнозначні.',vehicles:[blue('S','left'),bus('N')],kind:'order',answer:['bus','blue'],rule:'16.13',explain:'Під час повороту ліворуч на рівнозначному перехресті необхідно пропустити зустрічний транспорт, що рухається прямо.'},
{id:'u5',title:'Три учасники на перехресті',difficulty:'Складний',description:'Вантажівка з півночі та мотоцикл зі сходу їдуть прямо; синій автомобіль із півдня повертає ліворуч. Дороги рівнозначні.',vehicles:[blue('S','left'),moto('E'),truck('N')],kind:'order',answer:['truck','moto','blue'],rule:'16.12, 16.13',explain:'Вантажівка не має перешкоди справа. Мотоцикл пропускає вантажівку, що наближається справа від нього. Синій пропускає і мотоцикл справа, і зустрічну вантажівку при повороті ліворуч.'},
{id:'u6',title:'Трамвай на другорядній',difficulty:'Складний',description:'Синій автомобіль їде прямо головною дорогою. Трамвай їде прямо другорядною дорогою перед знаком «Дати дорогу».',vehicles:[blue('S'),tram('E')],rails:'EW',main:'NS',kind:'order',answer:['blue','tram'],rule:'16.11, 16.12',explain:'Перевага трамвая за правилом рівнозначних доріг тут не діє. Трамвай на другорядній дорозі пропускає автомобіль на головній.'}
],
r:[
{id:'r1',title:'Зелений і червоний',difficulty:'Початковий',description:'Синій автомобіль і вантажівка мають різні сигнали світлофорів. Обидва планують їхати прямо.',vehicles:[blue('S'),truck('E')],signals:{S:'green',N:'green',E:'red',W:'red'},kind:'allowed',answer:['blue'],rule:'8.7.3',explain:'Зелений сигнал дозволяє рух. Червоний забороняє, тому вантажівка очікує дозволу.'},
{id:'r2',title:'Ліворуч на зелене',difficulty:'Середній',description:'Синій автомобіль повертає ліворуч на зелений сигнал, червоний зустрічний автомобіль їде прямо також на зелений.',vehicles:[blue('S','left'),red('N')],signals:{S:'green',N:'green',E:'red',W:'red'},kind:'order',answer:['red','blue'],rule:'16.6',explain:'Зелений дозволяє обом рух, але під час лівого повороту синій автомобіль повинен пропустити зустрічний автомобіль, який їде прямо.'},
{id:'r3',title:'Трамвай на зелений',difficulty:'Середній',description:'Синій автомобіль повертає ліворуч на зелений, зустрічний трамвай рухається прямо на той самий дозволений сигнал.',vehicles:[blue('S','left'),tram('N')],rails:'NS',signals:{S:'green',N:'green',E:'red',W:'red'},kind:'order',answer:['tram','blue'],rule:'16.6, 16.7',explain:'Якщо дозволений сигнал одночасно відкриває рух трамвая і нерейкових транспортних засобів, трамвай має перевагу.'},
{id:'r4',title:'Додаткова секція світлофора',difficulty:'Складний',description:'Синій автомобіль повертає праворуч за зеленою стрілкою додаткової секції при червоному основному сигналі. Зліва на зелений прямо їде вантажівка.',vehicles:[blue('S','right'),truck('W')],signals:{S:'arrow',N:'red',E:'green',W:'green'},kind:'order',answer:['truck','blue'],rule:'16.9',explain:'Зелена стрілка при червоному основному сигналі дозволяє поворот, але синій автомобіль має надати дорогу транспорту, що рухається з інших напрямків.'},
{id:'r5',title:'Регулювальник: руки в сторони',difficulty:'Середній',description:'Регулювальник стоїть обличчям до синього автомобіля (південь), руки розведені в сторони. Усі три транспортні засоби мають намір рухатися прямо.',vehicles:[blue('S'),bus('E'),moto('W')],regulator:'sides',kind:'allowed',answer:['bus','moto'],rule:'8.8 а',explain:'З боку лівого та правого боків регулювальника нерейковим транспортним засобам дозволено їхати прямо або праворуч; з боку грудей і спини рух заборонений.'},
{id:'r6',title:'Регулювальник: рука вгору',difficulty:'Середній',description:'Регулювальник підняв руку вертикально вгору. Усі водії ще стоять перед перехрестям і можуть безпечно залишатися на місці.',vehicles:[blue('S'),tram('E'),truck('N')],rails:'EW',regulator:'up',kind:'allowed',answer:[],rule:'8.8 в, 8.11',explain:'Піднята вгору рука забороняє рух з усіх напрямків. У цій ситуації всі транспортні засоби вже зупинилися, тому не застосовуються винятки щодо неможливості зупинки.'},
{id:'r7',title:'Регулювальник: права рука вперед',difficulty:'Складний',description:'Регулювальник обличчям до синього автомобіля (південь) витягнув праву руку вперед. Синій повертає праворуч, автобус їде прямо, мотоцикл планує їхати прямо.',vehicles:[blue('S','right'),bus('E'),moto('W')],regulator:'forward',kind:'allowed',answer:['blue','bus'],rule:'8.8 б',explain:'З боку грудей дозволено тільки праворуч, з лівого боку нерейковим транспортним засобам дозволено рух у всіх напрямках, а з правого боку рух заборонений.'}
]};
export const directions={N:'Північ',E:'Схід',S:'Південь',W:'Захід'};
export const turnName={straight:'Прямо',left:'Ліворуч',right:'Праворуч'};
export const isCorrect=(s,a)=>s.kind==='order'?a.length===s.answer.length&&a.every((x,i)=>x===s.answer[i]):a.length===s.answer.length&&a.every(x=>s.answer.includes(x));

// Fixed, authored scenario bank. Each entry is materialized into a deterministic scene;
// no random answer key, no reliance on external services. Rule numbers refer to Ukrainian PDR.
const cardinal=['N','E','S','W'], dir=(n,k=0)=>cardinal[(cardinal.indexOf(n)+k+4)%4];
const at={N:'з півночі',E:'зі сходу',S:'з півдня',W:'із заходу'};
const verbs={straight:'рухається прямо',left:'повертає ліворуч',right:'повертає праворуч'};
const nameOf={blue:'Синій автомобіль',red:'Червоний автомобіль',bus:'Автобус',truck:'Вантажівка',tram:'Трамвай',moto:'Мотоцикл',bike:'Велосипедист',ped:'Пішохід'};
const T={blue,red,bus,truck,tram,moto,bike:(from,turn='straight')=>V('bike','Велосипедист','bike','#ffd252',from,turn),ped:(from)=>V('ped','Пішохід','ped','#f0aad9',from,'straight')};
const who=v=>nameOf[v.id]||v.name;
const narrative=vs=>vs.map(v=>who(v)+' '+at[v.from]+' '+verbs[v.turn]+'.').join(' ');
const axis=d=>'NS'.includes(d)?'NS':'EW';
const lightAxis=d=>Object.fromEntries(cardinal.map(k=>[k,axis(k)===axis(d)?'green':'red']));
const out=v=>dir(v.from,v.turn==='straight'?2:v.turn==='left'?1:3);
const dif=(i,n=2)=>n>2?'Складний':i<2?'Початковий':'Середній';
function add(mode,group,title,description,vehicles,answer,rule,explain,extra={}){
 const ids=answer.map(x=>typeof x==='string'?x:x.id),entry={id:mode+(scenarios[mode].length+1),family:group,title,difficulty:dif(scenarios[mode].length,vehicles.length),description,vehicles,kind:'order',answer:ids,rule,explain,...extra};
 scenarios[mode].push(entry);return entry;
}
function U(group,title,context,vs,ans,rule,explain,extra){return add('u',group,title,context+' '+narrative(vs),vs,ans,rule,explain,extra)}
function R(group,title,context,vs,ans,rule,explain,extra){return add('r',group,title,context+' '+narrative(vs),vs,ans,rule,explain,extra)}
const vf=(key,from,t='straight')=>T[key](from,t);
const A=(d,k=1)=>dir(d,k),op=d=>dir(d,2);
const equal='Рівнозначні дороги, рух не регулюється.';
const leftExplain=(yielding,other)=>who(yielding)+' при лівому повороті пропускає зустрічного учасника: '+who(other).toLowerCase()+'.';
const majorExplain=(first,second)=>who(first)+' наближається головною дорогою; '+who(second).toLowerCase()+' має надати перевагу.';
const rightExplain=(a,b)=>who(b)+' наближається праворуч від '+who(a).toLowerCase()+'. Тому спочатку проїжджає '+who(b).toLowerCase()+'.';

// 10 additional right-hand priority cases: six pairs, four three-way priority chains.
[
 ['N','red','truck','straight','straight'],['E','moto','bus','straight','straight'],
 ['W','truck','moto','left','straight'],['S','bus','red','left','straight'],
 ['N','blue','moto','straight','left'],['E','red','bus','left','straight'],
 ['N','blue','truck','moto'],['E','moto','red','bus'],
 ['W','bus','blue','truck'],['S','truck','moto','red']
].forEach((q,i)=>{
 let [d,a,b,ta,tb]=q;
 if(i<6){const x=vf(a,d,ta),y=vf(b,dir(d,-1),tb);U('right','Перешкода справа · '+['Вантажівка','Автобус','Лівий поворот','Зустріч на перетині','Мотоцикл повертає','Поворот і автобус'][i],equal,[x,y],[y,x],'16.12',rightExplain(x,y));}
 else{const x=vf(a,d,'left'),y=vf(b,dir(d,-1)),z=vf(ta,op(d));U('right','Три напрямки · '+who(x),equal,[x,y,z],[z,y,x],'16.12, 16.13',who(z)+' не має перешкоди справа. '+who(y)+' пропускає його, а '+who(x).toLowerCase()+' пропускає транспорт справа та зустрічний прямо.');}
});
// 8 opposing left-turn cases. The opposing right turn and left turn share the same destination.
[
 ['N','red','truck','straight'],['E','moto','blue','straight'],['W','bus','red','straight'],['S','truck','moto','straight'],
 ['N','blue','bus','right'],['E','red','moto','right'],['W','truck','blue','right'],['S','bus','truck','right']
].forEach(([d,a,b,t],i)=>{let x=vf(a,d,'left'),y=vf(b,op(d),t);U('left','Лівий поворот · '+who(y),equal,[x,y],[y,x],'16.13',leftExplain(x,y));});
// 6 more rail cases on equal and unequal roads. Rail vehicles always follow straight tracks.
[
 ['N','red','equal','E','left'],['E','bus','equal','N','straight'],['W','moto','equal','S','straight'],
 ['S','truck','main','W','straight'],['N','bus','secondary','E','straight'],['W','red','secondary','N','left']
].forEach(([d,key,priority,td,t],i)=>{const x=vf(key,d,t),y=tram(td);const eta=axis(td);let extra={rails:eta};let answer=[y,x],context=equal,rule='16.12',explain='Трамвай на рівнозначній дорозі має перевагу перед нерейковим транспортним засобом.';
 if(priority!=='equal'){extra.main=priority==='main'?eta:axis(d);answer=priority==='main'?[y,x]:[x,y];context='Це нерівнозначні дороги; діють знаки пріоритету.';rule='16.11, 16.12';explain=majorExplain(...answer);}
 U('tram','Трамвай · '+(priority==='equal'?'рівнозначні дороги':priority==='main'?'головна дорога':'другорядна дорога'),context,[x,y],answer,rule,explain,extra);});
// 10 priority cases: perpendicular main vs secondary, including one STOP sign.
[
 ['S','red','moto','straight','straight'],['N','bus','blue','left','straight'],['E','truck','bus','straight','straight'],
 ['W','moto','truck','left','straight'],['S','blue','red','straight','left'],['E','bus','moto','straight','left'],
 ['N','truck','red','straight','straight'],['W','red','bus','left','straight'],['S','moto','truck','straight','straight'],['E','blue','red','left','straight']
].forEach(([d,a,b,t,bt],i)=>{const x=vf(a,d,t),y=vf(b,dir(d,-1),bt),stop=i===6||i===8;U('priority',(stop?'Знак STOP · ':'Знаки пріоритету · ')+who(y),stop?'Другорядна дорога позначена знаком «Проїзд без зупинки заборонено». Транспорт уже зупинився.':'Діють знаки головної та другорядної дороги.',[x,y],[y,x],'16.11',majorExplain(y,x),{main:axis(y.from),stop:stop?[d]:[]});});
// 8 T junctions. The blocked arm is opposite the minor road, the main road continues left/right.
[
 ['S','blue','bus','left','E'],['N','red','truck','right','E'],['E','moto','blue','left','N'],['W','bus','red','right','N'],
 ['S','truck','moto','right','W'],['N','bus','red','left','W'],['E','blue','truck','right','S'],['W','moto','bus','left','S']
].forEach(([d,a,b,t,m],i)=>{const x=vf(a,d,t),y=vf(b,m);U('t','Т-подібне · '+who(x),'Т-подібне нерівнозначне перехрестя: дорога перед '+who(x).toLowerCase()+' закінчується, встановлено знак «Дати дорогу».',[x,y],[y,x],'16.11',majorExplain(y,x),{layout:'t',closed:op(d),main:axis(m)});});
// 8 bent-priority cases. Adjacent main approaches use right-hand priority; secondary approaches likewise.
// Pair on main: x with y on right, both paths conflict; pair on secondary analogously.
[
 ['S','blue','truck','left','straight',true],['N','red','moto','left','straight',true],['E','bus','blue','straight','straight',true],['W','truck','red','straight','left',true],
 ['S','moto','bus','left','straight',false],['N','blue','truck','straight','straight',false],['E','red','bus','left','straight',false],['W','truck','moto','straight','left',false]
].forEach(([d,a,b,t,bt,bothMain])=>{const e=dir(d,-1),x=vf(a,d,t),y=vf(b,e,bt);const main=bothMain?d+e:op(d)+op(e);U('bend','Головна дорога змінює напрямок · '+(bothMain?'головна':'другорядна'),'Головна дорога повертає; напрямок визначено табличкою 7.8. Обидва учасники наближаються '+(bothMain?'головною':'другорядною')+' дорогою.',[x,y],[y,x],'16.14, 16.12',rightExplain(x,y)+' Між водіями однакового пріоритету діє правило рівнозначних доріг.',{main,bend:true});});
// 8 roundabout cases. Circulating and entry traffic actually merge on the same circular lane.
[
 ['S','blue','red',1],['N','moto','bus',2],['E','truck','blue',1],['W','red','moto',2],
 ['S','bus','truck',2],['N','blue','moto',1],['E','red','bus',2],['W','truck','red',1]
].forEach(([d,a,b,exitSteps],i)=>{const x={...vf(a,d),route:'enter',ringExit:exitSteps},y={...vf(b,d),route:'ring',ringExit:exitSteps};add('u','round','Круговий рух · '+who(x),who(y)+' уже рухається по колу, '+who(x).toLowerCase()+' наближається до в’їзду. Є знак 4.10 «Круговий рух». Обидва планують виїхати через '+(exitSteps===1?'перший':'другий')+' з’їзд після в’їзду.',[x,y],[y,x],'16.12','Перевага належить транспортному засобу, який уже рухається по колу.',{layout:'round',difficulty:i<4?'Середній':'Складний'});});
// 11 vulnerable road user cases under 16.2: six pedestrian and five cyclists.
// Person is already crossing the road the turning vehicle will enter.
function vulnerable(mode,d,a,t,kind,sequence){
 const x=vf(a,d,t),destination=out(x),y=kind==='ped'?{...T.ped(destination),cross:destination}:{...T.bike(d),laneX:5.45};
 let extra={crosswalk:kind==='ped'?destination:null},conditions=mode==='r'?'Основний сигнал для водія зелений. ':'Перехрестя нерегульоване. ';
 if(mode==='r')extra.signals=lightAxis(d);
 const description=conditions+who(x)+' '+at[d]+' '+verbs[t]+'. '+(kind==='ped'?'Пішохід уже переходить дорогу, на яку повертає транспортний засіб, по пішохідному переходу.'+(mode==='r'?' Пішохід почав перехід на дозволений для нього сигнал.':''):'Велосипедист рухається прямо в попутному напрямку праворуч від водія.');
 if(mode==='r'&&kind==='ped')extra.pedGreen=true;
 return add(mode,kind==='ped'?'pedestrian':'cyclist',(kind==='ped'?'Пішохід на переході':'Велосипедист праворуч')+' · '+who(x),description,[x,y],[y,x],'16.2',kind==='ped'?'Водій під час повороту пропускає пішохода, який переходить дорогу, на яку здійснюється поворот.':'Перед правим поворотом необхідно пропустити велосипедиста, який їде прямо в попутному напрямку.',extra);
}
[['S','blue','right'],['N','red','left'],['E','bus','right'],['W','truck','left'],['N','moto','right'],['E','red','left']].forEach((a,i)=>vulnerable('u',...a,'ped',i));
[['S','truck','right'],['N','blue','right'],['E','red','right'],['W','bus','right'],['S','red','right']].forEach((a,i)=>vulnerable('u',...a,'bike',i));

// 12 regulated cases: clear green/red/yellow phases; no conflicting green movements in allowed sets.
[
 ['N','red','truck','straight','straight'],['E','moto','bus','right','straight'],['W','bus','blue','straight','left'],['S','truck','red','right','straight'],
 ['N','blue','moto','left','right'],['E','red','truck','left','straight'],['W','moto','truck','straight','right'],['S','bus','moto','straight','straight'],
 ['N','truck','bus','straight','straight','yellow'],['E','blue','red','right','left','yellow'],['W','red','moto','left','straight','red-yellow'],['S','moto','bus','straight','right','red-yellow']
].forEach(([d,a,b,t,bt,special],i)=>{const x=vf(a,d,t),y=vf(b,dir(d,-1),bt),signals=lightAxis(d);let allowed=[x];let description='Світлофори працюють у звичайному режимі.';let explain='Рух дозволено тільки на зелений сигнал за відсутності інших перешкод. На червоний треба зупинитися.';
 if(special){for(const k of cardinal)signals[k]=axis(k)===axis(d)?special:'red';allowed=[];description='Усі учасники стоять перед стоп-лініями; безпечно залишатися на місці.';explain=special==='yellow'?'Жовтий сигнал забороняє починати рух; водії вже зупинилися.':'Поєднання червоного та жовтого забороняє рух і попереджає про зелений.';}
 R('signals',(special==='yellow'?'Жовте світло':special==='red-yellow'?'Червоне та жовте':'Червоний чи зелений')+' · '+who(x),description,[x,y],allowed,'8.7.3',explain,{signals,kind:'allowed'});});
// 10 left-turn green scenarios.
[
 ['N','blue','bus','straight'],['E','red','truck','straight'],['W','moto','red','straight'],['S','truck','bus','straight'],['N','bus','moto','straight'],
 ['E','blue','red','right'],['W','truck','moto','right'],['S','red','blue','right'],['N','moto','truck','right'],['E','bus','blue','right']
].forEach(([d,a,b,t])=>{const x=vf(a,d,'left'),y=vf(b,op(d),t);R('left','Лівий поворот на зелений · '+who(y),'Обидва зустрічні напрямки мають зелений сигнал.',[x,y],[y,x],'16.6',leftExplain(x,y),{signals:lightAxis(d)});});
// 8 tram cases: oncoming tram straight with the car turning left, or signal-only group.
[
 ['N','red','left','same'],['E','truck','left','same'],['W','bus','left','same'],['S','moto','left','same'],['E','blue','left','same'],
 ['N','moto','straight','tram-green'],['W','red','right','tram-green'],['S','bus','straight','car-green']
].forEach(([d,key,t,m])=>{let x=vf(key,d,t),td=m==='same'?op(d):dir(d,-1),y=tram(td),signals=lightAxis(m==='tram-green'?td:d);let allowed=m==='same'?[y,x]:m==='tram-green'?[y]:[x];R('tram','Трамвай і світлофор · '+who(x),m==='same'?'Обом зустрічним напрямкам увімкнено зелений сигнал.':'Сигнали різних напрямків відрізняються.',[x,y],allowed,m==='same'?'16.6, 16.7':'8.7.3',m==='same'?'Трамвай має перевагу, коли обидва транспортні засоби отримали дозвіл на рух; також зустрічний рух потрібно пропустити перед лівим поворотом.':'Навіть трамвай повинен виконувати заборонний сигнал. Рух дозволений лише тому, в кого зелений.',{signals,rails:axis(td),kind:m==='same'?'order':'allowed'});});
// 8 additional-section scenarios: right turn with red and a conflicting car from the left.
[
 ['N','red','bus'],['E','truck','blue'],['W','moto','red'],['S','bus','truck'],
 ['N','blue','moto'],['E','bus','red'],['W','truck','moto'],['S','moto','blue']
].forEach(([d,a,b],i)=>{const x=vf(a,d,'right'),other=vf(b,dir(d,1)),y=i>=4?{...other,inside:true}:other,signals=i>=4?Object.fromEntries(cardinal.map(k=>[k,'red'])):lightAxis(y.from);signals[d]=i>=4?'yellow-arrow':'arrow';R('arrow','Додаткова секція · '+(i>=4?'жовтий':'червоний')+' основний сигнал',who(x)+' має зелену стрілку праворуч одночасно з '+(i>=4?'жовтим':'червоним')+' основним сигналом. '+(i>=4?who(y)+' уже на перехресті й законно завершує рух після попереднього дозволу.':'Інший учасник їде на зелений.'),[x,y],[y,x],i>=4?'16.5, 16.9':'16.9','Поворот у напрямку ввімкненої зеленої стрілки дозволений лише після пропуску транспорту з інших напрямків.',{signals});});
// 15 traffic-controller cases, rotated officer orientation and a mix of vehicles.
const relative=(face,from)=>(cardinal.indexOf(from)-cardinal.indexOf(face)+4)%4;
function officerAllowed(pose,face,v){let side=relative(face,v.from);if(pose==='up')return false;
 if(pose==='sides')return (side===1||side===3)&&(v.type==='tram'?v.turn==='straight':v.turn==='straight'||v.turn==='right');
 if(pose==='forward')return side===0?v.turn==='right':side===3?(v.type==='tram'?v.turn==='left':true):false;
}
const cases=[
 ['sides','N',[['red',0,'straight'],['moto',1,'straight'],['bus',3,'right']]],
 ['sides','E',[['blue',1,'left'],['truck',3,'straight']]],
 ['sides','W',[['bus',2,'right'],['moto',1,'right'],['red',3,'straight']]],
 ['sides','S',[['tram',1,'straight'],['blue',0,'right'],['red',2,'straight']]],
 ['sides','N',[['truck',3,'right'],['red',1,'straight'],['moto',0,'left']]],
 ['up','N',[['red',0,'straight'],['bus',1,'straight']]],
 ['up','E',[['moto',0,'right'],['truck',2,'straight'],['blue',3,'straight']]],
 ['up','W',[['tram',1,'straight'],['red',0,'left']]],
 ['up','S',[['bus',3,'right'],['truck',1,'left']]],
 ['up','N',[['blue',2,'straight'],['moto',3,'straight'],['red',1,'right']]],
 ['forward','N',[['red',0,'right'],['blue',3,'left'],['bus',1,'straight']]],
 ['forward','E',[['moto',0,'straight'],['truck',3,'straight'],['red',2,'right']]],
 ['forward','W',[['bus',0,'right'],['blue',3,'right'],['moto',1,'straight']]],
 ['forward','S',[['truck',0,'straight'],['red',3,'left'],['blue',2,'straight']]],
 ['forward','N',[['moto',0,'right'],['red',3,'straight'],['bus',2,'left']]]
];
// Facing south: officer left is east (relative index -1 / 3), right is west (relative +1).
cases.forEach(([pose,face,rows],i)=>{const vs=rows.map(([key,relative,t])=>vf(key,dir(face,relative),t)),answer=vs.filter(v=>officerAllowed(pose,face,v));const tr=vs.find(v=>v.type==='tram');
 const title=pose==='sides'?'Руки в сторони':pose==='up'?'Рука вгору':'Права рука вперед';
 const explain=pose==='sides'?'З боків дозволено нерейковому транспорту прямо й праворуч, трамваю — прямо. З боку грудей і спини рух заборонений.':pose==='up'?'Рух з усіх напрямків заборонений; у цій ситуації учасники вже зупинилися.':'З боку грудей — тільки праворуч, з лівого боку автомобілям дозволені всі напрямки; з правого боку та спини рух заборонено.';
 R('officer','Регулювальник · '+title,'Регулювальник стоїть обличчям у напрямку: '+directions[face]+'. '+title+'. Усі водії стоять перед стоп-лініями.',vs,answer,pose==='sides'?'8.8 а':pose==='up'?'8.8 в, 8.11':'8.8 б',explain,{regulator:pose,face,kind:'allowed',...(tr?{rails:axis(tr.from)}:{})});});
// 10 regulated vulnerable-road-user cases (turning driver has green, pedestrian is already crossing).
[['S','blue','left'],['N','truck','right'],['E','moto','left'],['W','bus','right'],['S','red','right'],['E','truck','left']].forEach((a,i)=>vulnerable('r',...a,'ped',i));
[['N','red','right'],['E','bus','right'],['W','blue','right'],['S','moto','right']].forEach((a,i)=>vulnerable('r',...a,'bike',i));
// 5 vehicles already on intersection, which must be allowed to leave even with newly green cross traffic.
[
 ['S','blue','truck'],['N','red','bus'],['E','moto','blue'],['W','truck','red'],['E','bus','moto']
].forEach(([d,a,b])=>{const x={...vf(a,d),inside:true},y=vf(b,dir(d,-1)),signals=lightAxis(y.from);add('r','finish','Завершення руху · '+who(x),who(x)+' вже в’їхав на перехрестя на попередній зелений і прямує до виїзду, окремої стоп-лінії всередині немає. '+who(y)+' щойно отримав зелений сигнал у поперечному напрямку та планує їхати прямо.',[x,y],[x,y],'16.5, 16.8','Транспорт, що щойно отримав зелений, пропускає учасника, який законно завершує рух через перехрестя.',{signals,difficulty:'Складний'});});
// Keep original test levels and progress keys intact.
['right','priority','tram','left','right','tram'].forEach((f,i)=>scenarios.u[i].family=f);
['signals','left','tram','arrow','officer','officer','officer'].forEach((f,i)=>scenarios.r[i].family=f);
if(scenarios.u.length!==75||scenarios.r.length!==75)throw Error('Invalid training bank count '+scenarios.u.length+'/'+scenarios.r.length);
export const families={right:'Перешкода справа',left:'Лівий поворот',tram:'Трамваї',priority:'Головна і другорядна',t:'Т-подібні перехрестя',bend:'Зміна напрямку головної',round:'Круговий рух',pedestrian:'Пішоходи',cyclist:'Велосипедисти',signals:'Світлофори',arrow:'Додаткові секції',officer:'Регулювальник',finish:'Завершення проїзду'};
