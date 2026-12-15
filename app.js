const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],names='奶牛猫 橘猫 德文猫 布偶猫 萨摩耶 柯基 英国短毛猫 暹罗猫 缅因猫 孟加拉豹猫 三花猫 美国短毛猫 玄猫 山东狮子猫 金毛寻回犬 拉布拉多犬 柴犬 哈士奇 边境牧羊犬 比格犬 腊肠犬 贵宾犬 博美犬 德国牧羊犬'.split(' ');
const isCat=i=>i<4||(i>=6&&i<14),src=i=>'media/breed'+i+'.webp',shelf=$('.shelf'),canvas=$('canvas'),ctx=canvas.getContext('2d'),nick=$('#nickname'),msg=$('#notice'),zoom=$('#scale');
let pair=0,still=matchMedia('(prefers-reduced-motion: reduce)').matches,selected=1,photo=null,img=null,dx=0,dy=0,drag=null,filter=0,token=0;
function actors(){document.getElementById('homePet').src=still?'media/home-still.png':'media/home-wave.webp';
 document.documentElement.classList.toggle('still',still);$('#motion').textContent=still?'开启动画':'暂停动画';
 all('.actor').forEach((btn,k)=>{let i=[[5,1],[4,0]][pair][k];btn.firstChild.src=still?src(i):'media/p'+i+'.webp';btn.firstChild.alt=names[i];btn.setAttribute('aria-label','轻点'+names[i]+'试听叫声')});
}
actors();$('#motion').onclick=()=>{still=!still;actors()};
$('.badge').onclick=()=>{pair=1-pair;actors();$('.bubble').textContent=pair?'奶牛猫 · 奶蛙 · 萨摩耶':'橘猫 · 奶蛙 · 柯基'};
let playing;all('.actor').forEach((b,k)=>b.onclick=()=>{if(playing)playing.pause();playing=new Audio('media/'+(k?'hello':'bark2')+'.wav');playing.volume=.5;playing.play().catch(()=>{});$('.bubble').textContent=k?'喵～ 再摸一下！':'汪！出去走走？';if(!still)b.animate([{transform:'translateY(0)'},{transform:'translateY(-12%) rotate(-6deg)'},{transform:'translateY(0)'}],{duration:440,easing:'ease-out'})});
for(let i=0;i<17;i++){let f=document.createElement('em');f.textContent=i%3?'✿':'✦';f.style.cssText='left:'+i*6+'%;bottom:'+(2+i*17%20)+'%;font-size:'+(13+i%4*4)+'px';$('.flowers').append(f)}
$('.tape div').innerHTML=('<span>✦ 照片工坊 ✿ 24款猫狗 ✦ 窗口漫游 ✿ 专属声音 ✦ 奶蛙 ✿ 小游戏 ✦ 手账 ✿ 专注计时 </span>').repeat(6);
function roster(){
 shelf.replaceChildren();names.forEach((n,i)=>{if(filter&&(filter===1)!==isCat(i))return;let b=document.createElement('button');b.className='tile';b.dataset.id=i;b.innerHTML='<img loading="lazy" src="'+src(i)+'" alt="">'+n;b.onclick=()=>select(i);shelf.append(b)});mark();shelf.scrollLeft=0
}
function mark(){all('.tile').forEach(b=>{let on=+b.dataset.id===selected&&!photo;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})}
all('.tabs button').forEach((b,i)=>b.onclick=()=>{filter=i;all('.tabs button').forEach(a=>a.classList.toggle('on',a===b));roster()});
all('.arrows button').forEach((b,k)=>b.onclick=()=>{let end=shelf.scrollWidth-shelf.clientWidth;shelf.scrollTo({left:k?(shelf.scrollLeft>=end-2?0:shelf.scrollLeft+shelf.clientWidth):(shelf.scrollLeft<2?end:shelf.scrollLeft-shelf.clientWidth),behavior:still?'instant':'smooth'})});
function draw(){ctx.clearRect(0,0,320,320);if(photo){let s=320/Math.min(photo.width,photo.height)*zoom.value/100,w=photo.width*s,h=photo.height*s;dx=Math.min(w/2-160,Math.max(160-w/2,dx));dy=Math.min(h/2-160,Math.max(160-h/2,dy));ctx.save();ctx.beginPath();ctx.arc(160,160,160,0,7);ctx.clip();ctx.drawImage(photo,160-w/2+dx,160-h/2+dy,w,h);ctx.restore()}else if(img&&img.naturalWidth)ctx.drawImage(img,0,0,320,320)}
function update(){mark();$('.card h3').textContent=nick.value.trim()||'小伙伴';$('#num').textContent=photo?'PHOTO':'NO. '+String(selected+1).padStart(2,'0');$('#type').textContent=photo?'照片 · 圆形相框':names[selected]+' · 3D 模板';$('.zoom').hidden=!photo;canvas.style.touchAction=photo?'none':'pan-y';draw()}
function select(i){selected=i;photo=null;token++;img=new Image();img.onload=draw;img.src=src(i);nick.value=i===1?'橘子':names[i];update();$('#choice').innerHTML='已选 '+names[i]+'　<a href="#lab">去照片工坊 ↘</a>';msg.textContent='将 .pawpet 文件拖入 Windows 版，即可导入。'}
roster();select(1);nick.oninput=update;$('.reset').onclick=()=>select(selected);
$('#pick').onclick=()=>$('#upload').click();$('#upload').onchange=async e=>{let f=e.target.files[0];if(!f)return;e.target.value='';if(f.size>20*1024*1024){msg.textContent='请选择 20 MB 以内的图片。';return}let t=++token,url=URL.createObjectURL(f);try{let im=new Image();im.src=url;await im.decode();if(t!==token)return;canvas.width=320;photo=im;dx=dy=0;zoom.value=100;nick.value='小伙伴';$('#choice').textContent='当前使用自选照片';msg.textContent='拖动照片调整位置。照片不上传，导出的文件包含裁剪后的画面。';update()}catch{msg.textContent='图片读取失败，请换一张 JPG 或 PNG。'}finally{URL.revokeObjectURL(url)}};
zoom.oninput=draw;canvas.onpointerdown=e=>{if(photo){canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,dx,dy]}};canvas.onpointermove=e=>{if(!drag)return;let k=320/canvas.clientWidth;dx=drag[2]+(e.clientX-drag[0])*k;dy=drag[3]+(e.clientY-drag[1])*k;draw()};canvas.onlostpointercapture=()=>drag=null;
$('#save').onclick=async()=>{let n=nick.value.trim().replace(/[^\p{L}\p{N} _-]/gu,'').slice(0,14)||'小伙伴',name=new TextEncoder().encode(n),mode=photo?3:10+selected,parts=[];
function int(x){let b=new DataView(new ArrayBuffer(4));b.setInt32(0,x,true);parts.push(b.buffer)}
int(0x31574150);int(mode);int(0xb07b53);int(2);int(name.length);parts.push(name);int(photo?1:0);
if(photo){let png=await new Promise(r=>canvas.toBlob(r,'image/png'));if(!png||png.size>600000){msg.textContent='请换一张更小的照片';return}int(png.size);parts.push(png)}
let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(parts,{type:'application/octet-stream'}));a.download='PawHop-'+n+'.pawpet';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);msg.textContent='已生成「'+n+'」的伙伴包。在 Windows 版中拖入这个文件。'};
all('.tools button').forEach((b,i)=>b.onclick=()=>{all('.tools button').forEach(v=>v.classList.toggle('on',b===v));let shot=$('.screen img');shot.src='media/'+['dashboard','audio','sample-plan'][i]+'.png';shot.alt=b.textContent;if(!still)shot.animate([{opacity:.15,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:350})})

$('#sample').onclick=async()=>{
  const request=++token, sample=new Image();
  sample.src='media/home-cat.jpg';
  try {
    await sample.decode();
    if(request!==token)return;
    canvas.width=320;
    photo=sample; nick.value='白袜'; zoom.value=191; dx=54; dy=12;
    $('#choice').textContent='当前使用首页猫照';
    msg.textContent='这是照片相框预览。导出的伙伴包里会包含这张裁剪图。';
    update();
    if(matchMedia('(max-width:760px)').matches) canvas.scrollIntoView({block:'center'});
  } catch {
    if(request===token)msg.textContent='示例图片读取失败。也可以选择本机照片。';
  }
};
