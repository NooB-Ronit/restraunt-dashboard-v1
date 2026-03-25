const supabaseUrl = "https://yalbollfaqnqqobrxyxb.supabase.co"
const supabaseKey = "sb_publishable_7vjj_HjtvjbBPIm6OjiSwg_kxUHB95b"

const supabaseClient = supabase.createClient(supabaseUrl, supabaseKey)
const addOfferBtn = document.getElementById("addOfferBtn");
const addFoodBtn = document.getElementById("addFoodBtn")
const menuList = document.getElementById("menuList")
let liveOrders = []
let historyOrders = []
const loginOverlay = document.getElementById("loginOverlay")
const loginBtn = document.getElementById("loginBtn")
const profileName = document.getElementById("profileName")


// Check if already logged in
if(localStorage.getItem("dashboardAuth") === "true"){

loginOverlay.style.display = "none"
profileName.textContent = localStorage.getItem("dashboardUser")

}

// Login click
loginBtn.addEventListener("click", async () => {
const key = document.getElementById("accessKeyInput").value
const { data, error } = await supabaseClient
.from("dashboard_keys")
.select("*")
.eq("access_key", key)
.single()
if(error || !data){

document.getElementById("loginError").textContent = "Invalid Key"
return

}

localStorage.setItem("dashboardAuth","true")
localStorage.setItem("dashboardUser", data.owner)

loginOverlay.style.display = "none"
profileName.textContent = data.owner

})

const profileBox = document.getElementById("profileBox")
const profileMenu = document.getElementById("profileMenu")

profileBox.addEventListener("click", () => {

profileMenu.style.display =
profileMenu.style.display === "block" ? "none" : "block"

})

document.getElementById("logoutBtn").addEventListener("click", () => {

localStorage.removeItem("dashboardAuth")
localStorage.removeItem("dashboardUser")

location.reload()

})

// ADD MENU ITEM
addFoodBtn.addEventListener("click", async () => {

const name = document.getElementById("foodName").value
const desc = document.getElementById("foodDesc").value
const price = document.getElementById("foodPrice").value
const img = document.getElementById("foodImg").value
const category = document.getElementById("foodCategory").value

const { data, error } = await supabaseClient
.from("menu-content")
.insert([
{
name:name,
desc:desc,
price:price,
image:img,
category:category
}
])

if(error){
console.log(error)
alert("Error adding item")
return
}

alert("Item Added Successfully")

loadMenuItems()

})


// LOAD MENU ITEMS
async function loadMenuItems(){

const { data, error } = await supabaseClient
.from("menu-content")
.select("*")

if(error){
console.log(error)
return
}

menuList.innerHTML = ""

data.forEach(item=>{

const div = document.createElement("div")

div.innerHTML = `
<strong>${item.name}</strong> - ₹${item.price}
<button onclick="deleteItem(${item.id})">
Delete
</button>
`

menuList.appendChild(div)

})

}

loadMenuItems()


// DELETE ITEM
async function deleteItem(id){

await supabaseClient
.from("menu-content")
.delete()
.eq("id", id)

loadMenuItems()

}


//add offers
addOfferBtn.addEventListener("click", async () => {

const title = document.getElementById("offerTitle").value
const description = document.getElementById("offerDesc").value
const button_text = document.getElementById("offerBtnText").value

const { error } = await supabaseClient
.from("enjoy_offers")
.insert([
{
title: title,
description: description,
button_text: button_text,
is_active: true
}
])

if(error){
console.log(error)
alert("Offer not added")
return
}

alert("Offer Added")

})

//load offer
async function loadOffers(){

const { data, error } = await supabaseClient
.from("enjoy_offers")
.select("*")
.order("id",{ascending:false})

if(error){
console.log(error)
return
}

const container = document.getElementById("offersList")
container.innerHTML=""

data.forEach(offer => {

const box = document.createElement("div")
box.classList.add("offer-box")

box.innerHTML = `

<div class="offer-info">
<h3>${offer.title}</h3>
<p>${offer.description}</p>
</div>

<button class="delete-offer" onclick="deleteOffer(${offer.id})">
Delete
</button>

`

container.appendChild(box)

})

}

loadOffers()

//delete offers
async function deleteOffer(id){

const confirmDelete = confirm("Delete this offer?")

if(!confirmDelete) return

const { error } = await supabaseClient
.from("enjoy_offers")
.delete()
.eq("id", id)

if(error){
console.log(error)
alert("Failed to delete offer")
return
}

loadOffers()

}

//loading and searching offers
let allOffers = []

async function loadOffers(){

const { data, error } = await supabaseClient
.from("enjoy_offers")
.select("*")
.order("id",{ascending:false})

if(error){
console.log(error)
return
}

allOffers = data || []
renderOffers(allOffers)

}

loadOffers()


function renderOffers(offers){

const container = document.getElementById("offersList");
container.innerHTML="";

offers.forEach(offer => {

const box = document.createElement("div");
box.classList.add("offer-box");

box.innerHTML = `
<div class="offer-info">
<h3>${offer.title || ""}</h3>
<p>${offer.description || ""}</p>
</div>

<button onclick="deleteOffer(${offer.id})">
Delete
</button>
`;

container.appendChild(box);

});

}
document.getElementById("offerSearch").addEventListener("input", function(){

const query = this.value.toLowerCase().trim();

if(query === ""){
renderOffers(allOffers);
return;
}

const filtered = allOffers.filter(offer =>
(offer.title || "").toLowerCase().includes(query) ||
(offer.description || "").toLowerCase().includes(query)
);

renderOffers(filtered);

});


//searching and loading for menu item
let allMenuItems = [];

async function loadMenuItems(){

const { data, error } = await supabaseClient
.from("menu-content")
.select("*")
.order("id",{ascending:false});

if(error){
console.log(error);
return;
}

allMenuItems = data || [];

renderMenuItems(allMenuItems);

}

loadMenuItems();

function renderMenuItems(items){

const container = document.getElementById("menuList");

container.innerHTML="";

items.forEach(item => {

const div = document.createElement("div");

div.classList.add("menu-item-box");

div.innerHTML = `
<strong>${item.name}</strong> - ₹${item.price}

<button onclick="deleteItem(${item.id})">
Delete
</button>
`;

container.appendChild(div);

});

}

const menuSearch = document.getElementById("menuSearch");

menuSearch.addEventListener("input", function(){

const query = this.value.toLowerCase().trim();

if(query === ""){
renderMenuItems(allMenuItems);
return;
}

const filtered = allMenuItems.filter(item => {

const name = (item.name || "").toLowerCase();
const desc = (item.desc || "").toLowerCase();

return name.includes(query) || desc.includes(query);

});

renderMenuItems(filtered);

});

//update banner
async function loadBanner(){

const { data, error } = await supabaseClient
.from("offer-banner")
.select("*")
.limit(1)

if(error){
console.log(error)
return
}

const banner = data[0]

document.getElementById("bannerHeading").value = banner.heading || ""
document.getElementById("bannerDescription").value = banner.description || ""
document.getElementById("bannerButton").value = banner.button || ""
document.getElementById("bannerImage").value = banner.image || ""

}

loadBanner()

const updateBannerBtn = document.getElementById("updateBannerBtn")

updateBannerBtn.addEventListener("click", async () => {

const heading = document.getElementById("bannerHeading").value
const description = document.getElementById("bannerDescription").value
const button = document.getElementById("bannerButton").value
const image = document.getElementById("bannerImage").value

const { error } = await supabaseClient
.from("offer-banner")
.update({
heading: heading,
description: description,
button: button,
image: image
})
.eq("id",1002)

if(error){
console.log(error)
alert("Failed to update banner")
return
}

alert("Banner Updated Successfully")

})

// LOAD ORDERS
async function loadOrders(){

const { data, error } = await supabaseClient
.from("orders")
.select(`
id,
status,
total_price,
created_at,
total_cart,
delivery_charge,
discount_code,
discount_amount,
order_items (
  food_name,
  quantity
),
user_addresses (
  name,
  phone,
  pincode,
  city,
  building,
  street,
  landmark
)
`)
.order("created_at",{ascending:false})

if(error){
console.log(error)
return
}

if(data.length > 0){

const newestOrder = data[0]

if(lastOrderId && newestOrder.id !== lastOrderId && newestOrder.status === "Pending"){
showNewOrderPopup(newestOrder)
}

lastOrderId = newestOrder.id

}
liveOrders = data.filter(order =>
order.status !== "Delivered" && order.status !== "Cancelled"
)

historyOrders = data.filter(order =>
order.status === "Delivered" || order.status === "Cancelled"
)

renderOrders(liveOrders)
const searchValue = document.getElementById("orderSearch").value.trim()

if(searchValue === ""){
renderHistory(historyOrders)
}else{
filterHistory(searchValue)
}

}

loadOrders()


//redner history
function renderHistory(orders){

const container = document.getElementById("ordersHistoryList")
container.innerHTML="";

orders.forEach(order=>{

let itemsHTML="";

(order.order_items || []).forEach(item=>{
itemsHTML += `
<div>
${item.food_name} x${item.quantity}
</div>
`
})
let discountHTML = "";
if(order.discount_code){
discountHTML = `
<br>
Discount: ${order.discount_code} (-₹${order.discount_amount || 0})
`;
}

let deliveryHTML = "";
if(order.delivery_charge !== undefined){
deliveryHTML = `
<br>
Delivery Charge: ₹${order.delivery_charge}
`;
}
const div = document.createElement("div")
div.classList.add("order-box")

div.innerHTML = `

<strong>Order #${order.id}</strong>
<br>
Customer: ${order.user_addresses?.name || "Unknown"}
<br>
Phone: ${order.user_addresses?.phone || ""}
<br>
Address: ${order.user_addresses?.building || ""} ${order.user_addresses?.street || ""} ${order.user_addresses?.landmark || ""} ${order.user_addresses?.landmark || ""} ${order.user_addresses?.city || ""} ${order.user_addresses?.pincode || ""}
<div class="order-items">
${itemsHTML}
</div>
Subtotal: ₹${order.total_cart}

${discountHTML}

${deliveryHTML}

<br>
Total: ₹${order.total_cart}

<br>
Status: <strong>${order.status}</strong>

`

container.appendChild(div)

})

}

//order search in history
document.getElementById("orderSearch").addEventListener("input", function(){

const query = this.value.trim()

if(query === ""){
renderHistory(historyOrders)
return
}

filterHistory(query)

})

function filterHistory(query){

query = query.toLowerCase()

const filtered = historyOrders.filter(order =>
order.id.toString().includes(query)
)

renderHistory(filtered)

}
//toggle orders history
document.getElementById("ordersHistoryBtn").addEventListener("click",()=>{

const section = document.getElementById("ordersHistorySection")

if(section.style.display==="none"){
section.style.display="block"
}else{
section.style.display="none"
}

})
// RENDER ORDERS
function renderOrders(orders){

const container = document.getElementById("ordersList")
container.innerHTML="";

orders.forEach(order=>{

let itemsHTML="";

(order.order_items || []).forEach(item=>{
itemsHTML += `
<div>
${item.food_name} x${item.quantity}
</div>
`
})

let buttons="";

if(order.status==="Pending"){

buttons = `
<button class="accept-btn" onclick="updateStatus('${order.id}', 'Preparing')">Accept</button>
<button class="reject-btn" onclick="updateStatus('${order.id}', 'Cancelled')">Reject</button>
`

}

else if(order.status==="Preparing"){

buttons = `
<button class="delivery-btn" onclick="updateStatus('${order.id}', 'Out for Delivery')">Out for Delivery</button>
`

}

else if(order.status==="Out for Delivery"){

buttons = `
<button class="delivered-btn" onclick="updateStatus('${order.id}', 'Delivered')">Delivered</button>
`

}

let discountHTML = "";
if(order.discount_code){
discountHTML = `
<br>
Discount: ${order.discount_code} (-₹${order.discount_amount || 0})
`;
}

let deliveryHTML = "";
if(order.delivery_charge){
deliveryHTML = `
<br>
Delivery Charge: ₹${order.delivery_charge}
`;
}

const div = document.createElement("div")
div.classList.add("order-box")

div.innerHTML = `

<strong>Order #${order.id}</strong>
<br>
Customer: ${order.user_addresses?.name || "Unknown"}
<br>
Phone: ${order.user_addresses?.phone || ""}
<br>
Address: ${order.user_addresses?.building || ""} ${order.user_addresses?.street || ""} ${order.user_addresses?.landmark || ""} ${order.user_addresses?.landmark || ""} ${order.user_addresses?.city || ""} ${order.user_addresses?.pincode || ""}
<div class="order-items">
${itemsHTML}
</div>

Subtotal: ₹${order.total_cart}

${discountHTML}

${deliveryHTML}

<br>
<strong>Total: ₹${order.total_cart}</strong>

<br>
Status: <strong>${order.status}</strong>

<div class="order-buttons">
${buttons}
</div>

`

container.appendChild(div)

})

}

// UPDATE ORDER STATUS
async function updateStatus(id,status){

const { error } = await supabaseClient
.from("orders")
.update({ status: status })
.eq("id", id)

if(error){
console.log(error)
alert("Failed to update status")
return
}

loadOrders()

}

//new order notification
let lastOrderId = null
function showNewOrderPopup(order){

const popup = document.getElementById("orderPopup")
const details = document.getElementById("popupOrderDetails")
const sound = document.getElementById("orderSound")

let itemsHTML="";

(order.order_items || []).forEach(item=>{
itemsHTML += `<div>${item.food_name} x${item.quantity}</div>`
})

details.innerHTML = `
<strong>Order #${order.id}</strong><br>
Customer: ${order.user_addresses?.name || "Unknown"}<br>
Phone: ${order.user_addresses?.phone || ""}

<div style="margin-top:10px;">
${itemsHTML}
</div>

<br>
Total: ₹${order.total_price}
`

popup.style.display = "flex"

sound.play()

document.getElementById("popupAccept").onclick = ()=>{
updateStatus(order.id,"Preparing")
popup.style.display="none"
}

document.getElementById("popupReject").onclick = ()=>{
updateStatus(order.id,"Cancelled")
popup.style.display="none"
}

}
// AUTO REFRESH ORDERS
setInterval(loadOrders,5000)

//discount code uppercase
const discountCodeInput = document.getElementById("discountCode");

discountCodeInput.addEventListener("input", function () {
this.value = this.value.toUpperCase();
});
//discount add
const addDiscountBtn = document.getElementById("addDiscountBtn")

addDiscountBtn.addEventListener("click", async () => {

const code = document.getElementById("discountCode").value
const type = document.getElementById("discountType").value
const value = parseInt(document.getElementById("discountValue").value)
const min_cart = parseInt(document.getElementById("discountMinCart").value)
const item_only = document.getElementById("discountItemOnly").value
const one_per_user = document.getElementById("discountOnePerUser").checked
const active = document.getElementById("discountActive").checked

const { error } = await supabaseClient
.from("discount_codes")
.insert([{
code:code,
type:type,
value:value,
min_cart:min_cart,
item_only:item_only,
one_per_user:one_per_user,
active:active
}])

if(error){
console.log(error)
alert("Failed to add discount")
return
}

alert("Discount added")

loadDiscounts()

})

//discount load
async function loadDiscounts(){

const { data, error } = await supabaseClient
.from("discount_codes")
.select("*")
.order("id",{ascending:false})

if(error){
console.log(error)
return
}

const container = document.getElementById("discountList")
container.innerHTML=""

data.forEach(discount => {

const div = document.createElement("div")

div.classList.add("offer-box")

div.innerHTML = `

<div>

<strong>${discount.code}</strong>

<br>

Type: ${discount.type}

<br>

Value: ${discount.value}

<br>

Min Cart: ₹${discount.min_cart}

</div>

<button onclick="deleteDiscount(${discount.id})">
Delete
</button>

`

container.appendChild(div)

})

}

loadDiscounts()

//discount delete
async function deleteDiscount(id){

const confirmDelete = confirm("Delete this discount?")

if(!confirmDelete) return

const { error } = await supabaseClient
.from("discount_codes")
.delete()
.eq("id", id)

if(error){
console.log(error)
alert("Failed to delete")
return
}

loadDiscounts()

}
let allRewards = [];
//add rewards
const addRewardBtn = document.getElementById("addRewardBtn");

addRewardBtn.addEventListener("click", async () => {

let name = document.getElementById("rewardName").value.trim();

// Add FREE prefix automatically
if(name && !name.toUpperCase().startsWith("FREE ")){
name = "FREE " + name;
}
const coins = parseInt(document.getElementById("rewardCoins").value);
const image = document.getElementById("rewardImage").value;

// validation
if(!name || !coins){
alert("Fill all fields");
return;
}

const { error } = await supabaseClient
.from("rewards")
.insert([{
name: name,
coins_required: coins,
image: image
}]);

if(error){
console.log(error);
alert("Failed to add reward");
return;
}

alert("Reward added");

// clear inputs
document.getElementById("rewardName").value = "";
document.getElementById("rewardCoins").value = "";
document.getElementById("rewardImage").value = "";

loadRewards();

});

//load rewards
async function loadRewards(){

const { data, error } = await supabaseClient
.from("rewards")
.select("*")
.order("id",{ascending:false});

if(error){
console.log(error);
return;
}

allRewards = data || [];
renderRewards(allRewards);

const container = document.getElementById("rewardsList");
container.innerHTML = "";

data.forEach(reward => {

const div = document.createElement("div");
div.classList.add("reward-box");

div.innerHTML = `
<div class="reward-info">
<img src="${reward.image || ''}">
<div>
<strong>${reward.name}</strong>
<br>
Coins: ${reward.coins_required}
</div>
</div>

<button onclick="deleteReward('${reward.id}')">
Delete
</button>
`;

container.appendChild(div);

});

}

//delete reward
async function deleteReward(id){

const confirmDelete = confirm("Delete this reward?");
if(!confirmDelete) return;

const { error } = await supabaseClient
.from("rewards")
.delete()
.eq("id", id);

if(error){
console.log(error);
alert("Failed to delete");
return;
}

loadRewards();

}

//render rewards
function renderRewards(rewards){

const container = document.getElementById("rewardsList");
container.innerHTML = "";

rewards.forEach(reward => {

const div = document.createElement("div");
div.classList.add("reward-box");

div.innerHTML = `
<div class="reward-info">
<img src="${reward.image || ''}">
<div>
<strong>${reward.name}</strong>
<br>
Coins: 🪙 ${reward.coins_required}
</div>
</div>

<button onclick="deleteReward('${reward.id}')">
Delete
</button>
`;

container.appendChild(div);

});

}

//reward live search
document.getElementById("rewardSearch").addEventListener("input", function(){

const query = this.value.toLowerCase().trim();

if(query === ""){
renderRewards(allRewards);
return;
}

const filtered = allRewards.filter(reward => {

const name = (reward.name || "").toLowerCase();

return name.includes(query);

});

renderRewards(filtered);

});

document.addEventListener("DOMContentLoaded", () => {
loadRewards();
});

//problems section toogle
document.getElementById("problemsBtn").addEventListener("click", () => {

const section = document.getElementById("problemsSection")

if(section.style.display === "none"){
section.style.display = "block"
}else{
section.style.display = "none"
}

})

//laod problems 
let allProblems = [];
let lastProblemId = null;

async function loadProblems(){

const { data, error } = await supabaseClient
.from("support_tickets")
.select("*")
.order("created_at",{ascending:false});

if(error){
console.log(error);
return;
}

allProblems = data || [];

if(data.length > 0){

const newest = data[0];

if(lastProblemId && newest.id !== lastProblemId){
showProblemPopup(newest);
}

lastProblemId = newest.id;

}

renderProblems(allProblems);

}

//render problem
function renderProblems(problems){

const container = document.getElementById("problemsList");
container.innerHTML = "";

problems.forEach(problem => {

const div = document.createElement("div");
div.classList.add("order-box");

div.innerHTML = `
<strong>Issue:</strong> ${problem.issue_type || ""}<br>

<strong>Phone:</strong> ${problem.phone || ""}<br>

<strong>Order ID:</strong> ${problem.order_id || ""}<br>

<strong>Missing Item:</strong> ${problem.missing_item || "N/A"}<br>

<button onclick="solveProblem('${problem.id}')">
Solved
</button>
`;

container.appendChild(div);

});

}

//solved problem
async function solveProblem(id){

const confirmSolve = confirm("Mark this problem as solved?");
if(!confirmSolve) return;

const { error } = await supabaseClient
.from("support_tickets")
.delete()
.eq("id", id);

if(error){
console.log(error);
alert("Failed to delete");
return;
}

loadProblems();

}

//problem popup
function showProblemPopup(problem){

const popup = document.getElementById("problemPopup");
const details = document.getElementById("problemDetails");
const sound = document.getElementById("orderSound");

details.innerHTML = `
<strong>Issue:</strong> ${problem.issue_type}
`;

popup.style.display = "flex";

sound.play();

document.getElementById("reviewProblemBtn").onclick = () => {

popup.style.display = "none";

// open problems section
const section = document.getElementById("problemsSection");
section.style.display = "block";

};

}

loadProblems();
setInterval(loadProblems, 5000);

//live search sections
const globalSearch = document.getElementById("globalSearch");

globalSearch.addEventListener("input", function () {
  const query = this.value.toLowerCase().trim();

  const cards = document.querySelectorAll(".card");

  // Remove previous highlights
  cards.forEach(card => {
    card.classList.remove("highlight-section");
  });

  if (!query) return;

  let firstMatch = null;

  cards.forEach(card => {
    const heading = card.querySelector("h2");

    if (!heading) return;

    const headingText = heading.textContent.toLowerCase();

    if (headingText.includes(query)) {
      card.classList.add("highlight-section");

      if (!firstMatch) {
        firstMatch = card;
      }
    }
  });

  // Scroll to first match
  if (firstMatch) {
    firstMatch.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  }
});

//toogle analytics btn
document.getElementById("analyticsBtn").addEventListener("click", () => {
  const section = document.getElementById("analyticsSection");

  const isHidden = section.style.display === "none" || section.style.display === "";

  if(isHidden){
    section.style.display = "block";

    // wait for DOM to render
    setTimeout(() => {
      loadAnalytics();
    }, 200);

  } else {
    section.style.display = "none";
  }
});

//main analytics function
async function loadAnalytics(){

const { data, error } = await supabaseClient
.from("orders")
.select(`
id,
status,
total_price,
created_at,
order_items(food_name, quantity)
`);

if(error){
console.log(error);
return;
}

const now = new Date();

let todayOrders = 0;
let todayDelivered = 0;
let todayCancelled = 0;
let todayRevenue = 0;

let monthOrders = 0;
let monthDelivered = 0;
let monthCancelled = 0;
let monthRevenue = 0;

let itemCount = {};

// LOOP
data.forEach(order => {

const orderDate = new Date(order.created_at);

// TODAY CHECK
if(orderDate.toDateString() === now.toDateString()){
todayOrders++;

if(order.status === "Delivered"){
todayDelivered++;
todayRevenue += order.total_price || 0;
}

if(order.status === "Cancelled"){
todayCancelled++;
}
}

// MONTH CHECK
if(orderDate.getMonth() === now.getMonth() &&
   orderDate.getFullYear() === now.getFullYear()){

monthOrders++;

if(order.status === "Delivered"){
monthDelivered++;
monthRevenue += order.total_price || 0;
}

if(order.status === "Cancelled"){
monthCancelled++;
}

// ITEM COUNT
(order.order_items || []).forEach(item=>{
itemCount[item.food_name] =
(itemCount[item.food_name] || 0) + item.quantity;
});

}

});

// ===== UPDATE UI =====

// date
document.getElementById("todayDate").textContent =
now.toDateString();

document.getElementById("monthLabel").textContent =
now.toLocaleString("default",{month:"long",year:"numeric"});

// today
document.getElementById("todayOrders").textContent = todayOrders;
document.getElementById("todayDelivered").textContent = todayDelivered;
document.getElementById("todayCancelled").textContent = todayCancelled;
document.getElementById("todayRevenue").textContent = todayRevenue;

// month
document.getElementById("monthOrders").textContent = monthOrders;
document.getElementById("monthDelivered").textContent = monthDelivered;
document.getElementById("monthCancelled").textContent = monthCancelled;
document.getElementById("monthRevenue").textContent = monthRevenue;

// ===== TOP 5 ITEMS =====

const sortedItems = Object.entries(itemCount)
.sort((a,b)=>b[1]-a[1])
.slice(0,5);

const topDiv = document.getElementById("topItems");
topDiv.innerHTML = "";

sortedItems.forEach(([name,count])=>{
topDiv.innerHTML += `<p>${name} (${count})</p>`;
});

// ===== CHARTS =====

// destroy old charts (important)
if(window.todayChart && typeof window.todayChart.destroy === "function"){
  window.todayChart.destroy();
}

if(window.monthChart && typeof window.monthChart.destroy === "function"){
  window.monthChart.destroy();
}

if(window.itemsChart && typeof window.itemsChart.destroy === "function"){
  window.itemsChart.destroy();
}

// TODAY PIE
window.todayChart = new Chart(
document.getElementById("todayChart"),
{
type:"pie",
data:{
labels:["Delivered","Cancelled","Pending"],
datasets:[{
data:[
todayDelivered,
todayCancelled,
todayOrders - (todayDelivered + todayCancelled)
]
}]
}
});

// MONTH BAR
window.monthChart = new Chart(
document.getElementById("monthChart"),
{
type:"bar",
data:{
labels:["Orders","Delivered","Cancelled"],
datasets:[{
data:[monthOrders, monthDelivered, monthCancelled]
}]
}
});

// ITEMS CHART
window.itemsChart = new Chart(
document.getElementById("itemsChart"),
{
type:"bar",
data:{
labels: sortedItems.map(i=>i[0]),
datasets:[{
data: sortedItems.map(i=>i[1])
}]
}
});

}