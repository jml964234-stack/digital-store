import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const db = createClient("https://mxwsmdoibuavnobujhmx.supabase.co","sb_publishable_aHGIqtPxvSSmD8NtlNxXmg_F0DL4zeF");
const $ = id => document.getElementById(id);
const safeUrl = v => { try { const u=new URL(v); return ["https:","http:"].includes(u.protocol)?u.href:""; } catch { return ""; } };
const esc = v => String(v ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money = n => new Intl.NumberFormat("ar-SA").format(Number(n)||0)+" ر.س";
const note = t => { let n=$("notice"); if(n){n.textContent=t;n.classList.add("show");setTimeout(()=>n.classList.remove("show"),2800);} };
let products = [];
let favorites = new Set();
let discount = null;
let detailProduct = null;
let whatsappNumber = "966553416072";
try { favorites = new Set(JSON.parse(localStorage.getItem("digitalStoreFavorites")||"[]").map(String)); } catch {}
function saveFavorites(){localStorage.setItem("digitalStoreFavorites",JSON.stringify([...favorites]));const n=$("favoriteCount");if(n)n.textContent=favorites.size;}
function cardId(card){return card.id.startsWith("prod-")?card.id.slice(5):"";}
function decorateCards(){
  document.querySelectorAll("#productsGrid .product").forEach(card=>{
    const id=cardId(card), p=products.find(x=>String(x.id)===id); if(!p || card.dataset.featuresReady)return;
    card.dataset.featuresReady="1";
    const art=card.querySelector(".product-art");
    const fav=document.createElement("button");fav.type="button";fav.className="feature-favorite"+(favorites.has(id)?" active":"");fav.textContent=favorites.has(id)?"♥":"♡";fav.setAttribute("aria-label","إضافة للمفضلة");
    fav.addEventListener("click",()=>{if(favorites.has(id))favorites.delete(id);else favorites.add(id);saveFavorites();fav.classList.toggle("active",favorites.has(id));fav.textContent=favorites.has(id)?"♥":"♡";applyFavoriteFilter();});
    art.appendChild(fav);
    const actions=card.querySelector(".product-actions");
    const detail=document.createElement("button");detail.type="button";detail.className="btn btn-ghost feature-details";detail.textContent="التفاصيل والتقييمات";detail.addEventListener("click",()=>openDetails(id));actions.prepend(detail);
    addCompareButton(card,id);
  });
  saveFavorites();applyFavoriteFilter();
}
let favoritesOnly=false;
function applyFavoriteFilter(){
  let visible=0;
  document.querySelectorAll("#productsGrid .product").forEach(card=>{const id=cardId(card),show=!favoritesOnly||favorites.has(id);card.style.display=show?"":"none";if(show)visible++;});
  const count=$("resultsCount");if(count)count.textContent=favoritesOnly?"المفضلة: "+visible+" منتج":"عرض "+visible+" منتج";
}
function addFavoritesControl(){
  const nav=document.querySelector(".nav-actions");if(!nav||$("featureFavoritesToggle"))return;
  const b=document.createElement("button");b.id="featureFavoritesToggle";b.type="button";b.className="btn btn-ghost";b.innerHTML='♡ المفضلة <span class="cart-count" id="favoriteCount">0</span>';
  b.addEventListener("click",()=>{favoritesOnly=!favoritesOnly;b.classList.toggle("btn-gold",favoritesOnly);b.classList.toggle("btn-ghost",!favoritesOnly);applyFavoriteFilter();$("products").scrollIntoView({behavior:"smooth"});});
  nav.prepend(b);saveFavorites();
}
function ensureDetailsModal(){
  if($("featureDetailsModal"))return;
  const m=document.createElement("div");m.id="featureDetailsModal";m.className="feature-modal";
  m.innerHTML='<div class="feature-modal-card"><div class="feature-modal-head"><strong>تفاصيل المنتج</strong><button type="button" id="featureCloseDetails" class="icon-btn">✕</button></div><div id="featureDetailBody"></div></div>';
  document.body.appendChild(m);
  $("featureCloseDetails").addEventListener("click",()=>{m.classList.remove("show");history.replaceState(null,"",location.pathname+location.search+"#products");});
  m.addEventListener("click",e=>{if(e.target===m){m.classList.remove("show");history.replaceState(null,"",location.pathname+location.search+"#products");}});
}
async function openDetails(id){
  detailProduct=products.find(x=>String(x.id)===String(id));if(!detailProduct)return;
  history.replaceState(null,"",location.pathname+location.search+"#product-"+encodeURIComponent(id));
  recentIds=[String(id),...recentIds.filter(x=>x!==String(id))].slice(0,8);saveRecent();renderRecentlyViewed();
  ensureDetailsModal();const p=detailProduct;
  $("featureDetailBody").innerHTML='<div class="feature-art">'+(safeUrl(p.image_url)?'<img src="'+esc(safeUrl(p.image_url))+'" alt="'+esc(p.name)+'">':'<span>'+esc(p.icon||"📦")+'</span>')+'</div><small>'+esc(p.category||"")+'</small><h2>'+esc(p.name)+'</h2><p>'+esc(p.description||"")+'</p><ul>'+((Array.isArray(p.features)?p.features:[]).map(x=>'<li>'+esc(x)+'</li>').join(""))+'</ul><div class="feature-price">'+money(p.price)+'</div><button type="button" class="btn btn-gold" id="featureBuy">شراء الآن عبر واتساب</button><h3>تقييمات العملاء</h3><div id="featureReviews">جارٍ تحميل التقييمات...</div><form id="featureReviewForm" class="feature-form"><strong>أضف تقييمك</strong><input class="field" name="customer_name" maxlength="80" placeholder="اسمك" required><select class="field" name="rating"><option value="5">★★★★★ ممتاز</option><option value="4">★★★★ جيد جداً</option><option value="3">★★★ جيد</option><option value="2">★★ مقبول</option><option value="1">★ ضعيف</option></select><textarea class="field" name="review_text" maxlength="1000" rows="3" placeholder="اكتب رأيك" required></textarea><button class="btn btn-gold" type="submit">إرسال التقييم</button><small>سيظهر التقييم بعد مراجعته من إدارة المتجر.</small></form>';
  $("featureBuy").addEventListener("click",()=>{const w=window.open("https://wa.me/"+whatsappNumber+"?text="+encodeURIComponent("السلام عليكم، أرغب بطلب "+p.name+" بسعر "+p.price+" ر.س"),"_blank","noopener,noreferrer");});
  $("featureReviewForm").addEventListener("submit",submitReview);
  $("featureDetailsModal").classList.add("show");
  const {data,error}=await db.from("product_reviews").select("customer_name,rating,review_text,created_at").eq("product_id",p.id).eq("is_approved",true).order("created_at",{ascending:false});
  $("featureReviews").innerHTML=error?"تعذر تحميل التقييمات.":(data.length?data.map(r=>'<div class="feature-review"><b>'+esc(r.customer_name)+'</b> <span>'+("★".repeat(r.rating))+'</span><p>'+esc(r.review_text)+'</p></div>').join(""):"لا توجد تقييمات منشورة حتى الآن.");
}
async function submitReview(e){
  e.preventDefault();const f=e.currentTarget;
  const {error}=await db.from("product_reviews").insert({product_id:detailProduct.id,customer_name:f.customer_name.value.trim(),rating:Number(f.rating.value),review_text:f.review_text.value.trim(),is_approved:false});
  if(error){note("تعذر إرسال التقييم: "+error.message);return;}f.reset();note("وصل تقييمك، وسيظهر بعد مراجعة الإدارة.");
}
function addCartExtras(){
  const drawer=$("cartDrawer");if(!drawer||$("featureCheckoutFields"))return;
  const box=document.createElement("div");box.id="featureCheckoutFields";box.className="feature-checkout";
  box.innerHTML='<input class="field" id="featureCustomerName" maxlength="80" placeholder="اسم العميل"><input class="field" id="featureCustomerPhone" type="tel" placeholder="رقم الجوال"><div class="feature-coupon"><input class="field" id="featureCoupon" placeholder="كود الخصم"><button type="button" class="btn btn-ghost" id="featureApplyCoupon">تطبيق</button></div><small id="featureCouponStatus"></small>';
  const total=$("cartTotal");total.parentElement.insertAdjacentElement("beforebegin",box);
  $("featureApplyCoupon").addEventListener("click",applyCoupon);
  $("checkoutCart").addEventListener("click",secureCheckout,true);
}
function cartItems(){
  const out=[];document.querySelectorAll("#cartItems .cart-item").forEach(row=>{
    const name=row.querySelector("strong")?.textContent||"";
    const text=row.querySelector("small")?.textContent||"";
    const id=(row.querySelector("[onclick*='removeFromCart']")?.getAttribute("onclick")||"").match(/removeFromCart\('([^']+)'\)/)?.[1];
    const qty=Number(text.split("×").pop().trim())||1;
    if(id)out.push({product_id:Number(id),qty});
  });return out;
}
async function cartSubtotal(){
  const items=cartItems();let sum=0;
  items.forEach(i=>{const p=products.find(x=>Number(x.id)===i.product_id);if(p)sum+=Number(p.price)*i.qty;});return sum;
}
async function applyCoupon(){
  const code=$("featureCoupon").value.trim().toUpperCase();if(!code){discount=null;$("featureCouponStatus").textContent="";return;}
  const subtotal=await cartSubtotal();const {data,error}=await db.rpc("preview_discount_code",{p_code:code,p_subtotal:subtotal});
  if(error||!data?.valid){discount=null;$("featureCouponStatus").textContent=data?.message||"تعذر التحقق من الكود.";const total=$("cartTotal");if(total)total.textContent=money(subtotal);return;}
  discount={code,amount:Number(data.discount_amount)};$("featureCouponStatus").textContent="تم تطبيق الخصم: "+money(discount.amount);
  $("cartTotal").textContent=money(Number(data.total));
}
async function secureCheckout(e){
  e.preventDefault();e.stopImmediatePropagation();
  const name=$("featureCustomerName").value.trim(),phone=$("featureCustomerPhone").value.trim(),items=cartItems();
  if(name.length<2||phone.replace(/\D/g,"").length<8){note("أدخل الاسم ورقم الجوال لإكمال الطلب.");return;}
  if(!items.length){note("السلة فارغة.");return;}
  const waWindow=window.open("about:blank","_blank");
  const {data,error}=await db.rpc("create_store_order",{p_customer_name:name,p_customer_phone:phone,p_items:items,p_discount_code:discount?.code||null});
  if(error){if(waWindow)waWindow.close();note("تعذر تسجيل الطلب: "+error.message);return;}
  const orderNo=data.order_number;
  const orderLines=items.map(item=>{const p=products.find(x=>Number(x.id)===item.product_id);return (p?p.name:"منتج")+" × "+item.qty;});
  const msg="السلام عليكم، تم تسجيل طلبي في المتجر.\nرقم الطلب: "+orderNo+"\nالاسم: "+name+"\nالجوال: "+phone+"\nالمنتجات: "+orderLines.join("، ")+"\nكود الخصم: "+(discount?.code||"بدون")+"\nالإجمالي: "+money(data.total);
  if(waWindow)waWindow.location.href="https://wa.me/"+whatsappNumber+"?text="+encodeURIComponent(msg);
  note("تم تسجيل الطلب. رقم طلبك: "+orderNo);
  const result=$("featureOrderResult");if(result)result.textContent="رقم طلبك: "+orderNo;
  document.querySelectorAll("#cartItems .remove").forEach(b=>b.click());
  discount=null;$("featureCoupon").value="";$("featureCouponStatus").textContent="";
  $("cartDrawer").classList.remove("show");$("drawerBackdrop").classList.remove("show");
}
function addTrackingSection(){
  if($("featureTracking"))return;
  const sec=document.createElement("section");sec.id="featureTracking";sec.className="section";
  sec.innerHTML='<div class="container"><div class="section-kicker">خدمة العملاء</div><h2>متابعة الطلب</h2><p class="section-sub">أدخل رقم الطلب ورقم الجوال الذي استخدمته عند الشراء.</p><form id="featureTrackingForm" class="feature-form"><input class="field" id="featureOrderNumber" placeholder="رقم الطلب" required><input class="field" id="featureTrackingPhone" type="tel" placeholder="رقم الجوال" required><button class="btn btn-gold" type="submit">عرض حالة الطلب</button></form><div id="featureOrderResult"></div></div>';
  const how=$("how");how.parentElement.insertBefore(sec,how);
  $("featureTrackingForm").addEventListener("submit",async e=>{
    e.preventDefault();const {data,error}=await db.rpc("lookup_store_order",{p_order_number:$("featureOrderNumber").value.trim(),p_customer_phone:$("featureTrackingPhone").value.trim()});
    const box=$("featureOrderResult");if(error||!data?.length){box.textContent="لم نجد طلباً مطابقاً. تأكد من البيانات.";return;}
    const o=data[0],labels={pending:"بانتظار التأكيد",confirmed:"تم التأكيد",processing:"قيد التجهيز",completed:"مكتمل",cancelled:"ملغي"};
    box.innerHTML='<div class="feature-order-card"><b>حالة الطلب: '+labels[o.status]+'</b><p>رقم الطلب: '+esc(o.order_number)+'</p><p>الإجمالي: '+money(o.total)+'</p><p>المنتجات: '+o.items.map(x=>esc(x.name)+" × "+x.qty).join("، ")+'</p><small>'+new Date(o.created_at).toLocaleString("ar-SA")+'</small></div>';
  });
}

let compareIds = new Set();
let recentIds = [];
try { recentIds = JSON.parse(localStorage.getItem("digitalStoreRecent")||"[]").map(String).slice(0,8); } catch {}
function saveRecent(){localStorage.setItem("digitalStoreRecent",JSON.stringify(recentIds.slice(0,8)));}
function addAnnouncement(d){
  if($("storeAnnouncement")||!d?.announcement_active)return;
  const title=String(d.announcement_title||d.announcement_text||"").trim();if(!title)return;
  const now=Date.now(),start=d.announcement_start_at?new Date(d.announcement_start_at).getTime():0,end=d.announcement_end_at?new Date(d.announcement_end_at).getTime():Infinity;
  if((start&&now<start)||(end!==Infinity&&now>end))return;
  if(!document.getElementById("premiumAnnouncementStyles")){const style=document.createElement("style");style.id="premiumAnnouncementStyles";style.textContent=`
.store-announcement-premium{position:relative;z-index:30;padding:13px 18px;color:#fff;background:radial-gradient(circle at 8% 20%,#d7a64b25,transparent 28%),linear-gradient(105deg,#172943,#0c1729 72%);border-bottom:1px solid #e6c16b66;box-shadow:0 9px 28px #0003}
.store-announcement-inner{width:min(1180px,100%);margin:auto;display:flex;align-items:center;justify-content:center;gap:16px;padding:0 34px;min-height:48px}
.store-announcement-badge{flex:none;padding:5px 11px;border-radius:30px;background:linear-gradient(135deg,#ffe7a5,#d9ad55);color:#172033;font-size:11px;font-weight:900}
.store-announcement-copy{text-align:right;display:grid;gap:1px}.store-announcement-copy strong{font-size:15px;color:#ffe6a0}.store-announcement-copy p{margin:0;color:#d0d9e7;font-size:12px}.store-announcement-time{color:#9eacc0;font-size:10px}.store-announcement-copy .store-announcement-countdown{display:inline-flex;width:max-content;margin-top:5px;padding:5px 9px;border:1px solid #e6c16b66;border-radius:8px;background:#ffffff0b;color:#ffe6a0;font-size:12px;letter-spacing:.4px;font-variant-numeric:tabular-nums}
.store-announcement-cta{flex:none;padding:8px 15px;border:1px solid #f0c86988;border-radius:11px;color:#ffe6a0;text-decoration:none;font-size:12px;font-weight:800;transition:.2s}.store-announcement-cta:hover{background:#f0c869;color:#172033}
.store-announcement-close{position:absolute;left:14px;top:50%;transform:translateY(-50%);border:0;background:#ffffff12;color:#fff;border-radius:9px;width:30px;height:30px;font-size:20px;cursor:pointer}
@media(max-width:650px){.store-announcement-inner{flex-wrap:wrap;justify-content:flex-start;gap:8px;padding:0 24px 0 0}.store-announcement-copy{flex:1 1 100%;order:2}.store-announcement-cta{order:3}.store-announcement-badge{order:1}.store-announcement-copy strong{font-size:13px}.store-announcement-copy p{font-size:11px}}
`;document.head.appendChild(style);}
  const bar=document.createElement("aside");bar.id="storeAnnouncement";bar.className="store-announcement-premium";bar.setAttribute("aria-label","إعلان المتجر");
  const inner=document.createElement("div");inner.className="store-announcement-inner";
  const badge=document.createElement("span");badge.className="store-announcement-badge";badge.textContent=d.announcement_badge||"إعلان مميز";
  const copy=document.createElement("div");copy.className="store-announcement-copy";
  const heading=document.createElement("strong");heading.textContent=title;copy.appendChild(heading);
  if(d.announcement_subtitle){const p=document.createElement("p");p.textContent=d.announcement_subtitle;copy.appendChild(p);}
  const time=document.createElement("small");time.className="store-announcement-time";
  if(end!==Infinity)time.textContent="ينتهي "+new Date(end).toLocaleString("ar-SA",{dateStyle:"medium",timeStyle:"short"});else if(start)time.textContent="بدأ "+new Date(start).toLocaleString("ar-SA",{dateStyle:"medium",timeStyle:"short"});
  if(time.textContent)copy.appendChild(time);
  let countdown=null;
  if(end!==Infinity){
    countdown=document.createElement("strong");countdown.className="store-announcement-countdown";countdown.setAttribute("aria-live","polite");copy.appendChild(countdown);
  }
  inner.append(badge,copy);
  if(d.announcement_cta_text&&d.announcement_cta_url){const link=document.createElement("a");link.className="store-announcement-cta";link.textContent=d.announcement_cta_text;const raw=String(d.announcement_cta_url);if(raw.startsWith("#")||raw.startsWith("/"))link.href=raw;else{try{const u=new URL(raw);if(u.protocol==="https:")link.href=u.href;}catch{}}if(link.href)inner.appendChild(link);}
  const close=document.createElement("button");close.type="button";close.className="store-announcement-close";close.setAttribute("aria-label","إغلاق الإعلان");close.textContent="×";
  bar.append(inner,close);document.body.prepend(bar);close.addEventListener("click",()=>{bar.remove();sessionStorage.setItem("digitalStoreAnnouncementClosed","1");});
  if(countdown){
    const updateCountdown=()=>{
      const remaining=end-Date.now();
      if(remaining<=0){bar.remove();return false;}
      const days=Math.floor(remaining/86400000),hours=Math.floor((remaining%86400000)/3600000),minutes=Math.floor((remaining%3600000)/60000),seconds=Math.floor((remaining%60000)/1000);
      countdown.textContent="الوقت المتبقي: "+(days?days+" يوم ":"")+[hours,minutes,seconds].map(n=>String(n).padStart(2,"0")).join(":");
      return true;
    };
    if(updateCountdown()){const timer=setInterval(()=>{if(!updateCountdown())clearInterval(timer);},1000);close.addEventListener("click",()=>clearInterval(timer),{once:true});}
  }
  if(sessionStorage.getItem("digitalStoreAnnouncementClosed")==="1")bar.remove();
}
function addThemeToggle(){
  const nav=document.querySelector(".nav-actions");if(!nav||$("featureThemeToggle"))return;
  const saved=localStorage.getItem("digitalStoreTheme")||"dark";document.documentElement.dataset.storeTheme=saved;
  const b=document.createElement("button");b.id="featureThemeToggle";b.type="button";b.className="btn btn-ghost";b.textContent=saved==="light"?"الوضع الداكن":"الوضع الفاتح";b.setAttribute("aria-label","تغيير مظهر المتجر");
  b.addEventListener("click",()=>{const next=document.documentElement.dataset.storeTheme==="light"?"dark":"light";document.documentElement.dataset.storeTheme=next;localStorage.setItem("digitalStoreTheme",next);b.textContent=next==="light"?"الوضع الداكن":"الوضع الفاتح";});
  nav.appendChild(b);
}
function addCompareButton(card,id){
  if(card.querySelector(".feature-compare"))return;
  const actions=card.querySelector(".product-actions");if(!actions)return;
  const b=document.createElement("button");b.type="button";b.className="btn btn-ghost feature-compare";b.textContent=compareIds.has(id)?"✓ مقارنة":"＋ مقارنة";
  b.addEventListener("click",()=>{if(compareIds.has(id))compareIds.delete(id);else if(compareIds.size>=3){note("يمكنك مقارنة 3 منتجات كحد أقصى.");return;}else compareIds.add(id);b.textContent=compareIds.has(id)?"✓ مقارنة":"＋ مقارنة";updateCompareBar();});
  actions.appendChild(b);
}
function updateCompareBar(){
  let bar=$("featureCompareBar");if(!bar){bar=document.createElement("div");bar.id="featureCompareBar";bar.className="feature-compare-bar";document.body.appendChild(bar);}
  bar.innerHTML=compareIds.size?'<span>تم اختيار '+compareIds.size+' منتجات للمقارنة</span><button type="button" class="btn btn-gold" id="featureCompareOpen">قارن الآن</button><button type="button" class="icon-btn" id="featureCompareClear">مسح</button>':"";
  bar.style.display=compareIds.size?"flex":"none";
  $("featureCompareOpen")?.addEventListener("click",showComparison);
  $("featureCompareClear")?.addEventListener("click",()=>{compareIds.clear();document.querySelectorAll(".feature-compare").forEach(b=>b.textContent="＋ مقارنة");updateCompareBar();});
}
function showComparison(){
  const chosen=products.filter(p=>compareIds.has(String(p.id)));if(!chosen.length)return;
  let modal=$("featureCompareModal");
  if(!modal){modal=document.createElement("div");modal.id="featureCompareModal";modal.className="feature-modal";document.body.appendChild(modal);}
  const fields=[["السعر",p=>money(p.price)],["التصنيف",p=>p.category||"—"],["الوصف",p=>p.description||"—"],["التوفر",p=>p.available?"متوفر":"غير متوفر"],["المميزات",p=>(Array.isArray(p.features)?p.features.join("، "):"—")||"—"]];
  modal.innerHTML='<div class="feature-modal-card"><div class="feature-modal-head"><strong>مقارنة المنتجات</strong><button class="icon-btn" id="featureCompareClose" type="button">✕</button></div><div class="compare-table-wrap"><table class="compare-table"><thead><tr><th>المقارنة</th>'+chosen.map(p=>'<th>'+esc(p.name)+'</th>').join("")+'</tr></thead><tbody>'+fields.map(([label,fn])=>'<tr><th>'+label+'</th>'+chosen.map(p=>'<td>'+esc(fn(p))+'</td>').join("")+'</tr>').join("")+'</tbody></table></div></div>';
  modal.classList.add("show");$("featureCompareClose").addEventListener("click",()=>modal.classList.remove("show"));modal.addEventListener("click",e=>{if(e.target===modal)modal.classList.remove("show");},{once:true});
}
function renderRecentlyViewed(){
  let section=$("featureRecentSection");
  if(!section){section=document.createElement("section");section.id="featureRecentSection";section.className="section";section.innerHTML='<div class="container"><div class="section-kicker">رجوع سريع</div><h2>شاهدتها مؤخراً</h2><p class="section-sub">المنتجات التي فتحت تفاصيلها مؤخراً على هذا الجهاز.</p><div class="products" id="featureRecentGrid"></div></div>';const productsSection=$("products");productsSection?.insertAdjacentElement("afterend",section);}
  const grid=$("featureRecentGrid");if(!grid)return;
  const recent=recentIds.map(id=>products.find(p=>String(p.id)===id)).filter(Boolean);
  section.style.display=recent.length?"":"none";
  grid.innerHTML=recent.map(p=>'<article class="product"><div class="product-art">'+(safeUrl(p.image_url)?'<img src="'+esc(safeUrl(p.image_url))+'" alt="'+esc(p.name)+'" style="width:100%;height:100%;object-fit:contain">':esc(p.icon||"📦"))+'</div><small class="category">'+esc(p.category||"")+'</small><h3>'+esc(p.name)+'</h3><div class="price-row"><span class="price">'+money(p.price)+'</span></div><button class="btn btn-gold feature-details" type="button" data-recent-open="'+esc(p.id)+'">عرض التفاصيل</button></article>').join("");
  grid.querySelectorAll("[data-recent-open]").forEach(b=>b.addEventListener("click",()=>openDetails(b.dataset.recentOpen)));
}

async function init(){
  const [productRes,settingsRes]=await Promise.all([db.from("products").select("id,name,category_id,price,old_price,description,icon,image_url,features,available,categories(name)").eq("available",true),db.from("store_settings").select("whatsapp,announcement_text,announcement_active,announcement_title,announcement_subtitle,announcement_badge,announcement_cta_text,announcement_cta_url,announcement_start_at,announcement_end_at").eq("id",1).maybeSingle()]);
  if(!productRes.error)products=productRes.data.map(p=>({...p,category:p.categories?.name||""}));
  if(settingsRes.data?.whatsapp)whatsappNumber=String(settingsRes.data.whatsapp).replace(/\D/g,"");
  addFavoritesControl();addCartExtras();addTrackingSection();addAnnouncement(settingsRes.data);addThemeToggle();renderRecentlyViewed();updateCompareBar();
  if(location.hash.startsWith("#product-"))openDetails(decodeURIComponent(location.hash.slice(9)));
  const grid=$("productsGrid");if(grid){new MutationObserver(decorateCards).observe(grid,{childList:true,subtree:true});decorateCards();}
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
