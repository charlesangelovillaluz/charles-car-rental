// ===== CONFIG =====
const sheetUrl = "https://script.google.com/macros/s/AKfycbzDV7BiaX9bkekR-F8yLN79vKBaCi8n-m4z4QCO0uWNqGsvizluIDYywQ25WkLJAv4Y/exec";

// ===== CARS DATA =====
const cars = [
  { name:"Toyota Hiace", description:"Spacious van for 12.", price:2500, image:"images/hiace.jpg", specs:{ engine:"2.8L Diesel Engine", transmission:"Manual / Automatic", fuel:"Diesel", seats:"12 Seater", aircon:"Dual Aircon" } },
  { name:"Toyota Innova", description:"Reliable MPV for 7.", price:1800, image:"images/innova.jpg", specs:{ engine:"2.8L Diesel", transmission:"Automatic", fuel:"Diesel", seats:"7 Seater", aircon:"Automatic Climate Control" } },
  { name:"Toyota Vios", description:"Comfortable sedan for 5.", price:1500, image:"images/vios.jpg", specs:{ engine:"1.3L Gasoline", transmission:"Automatic", fuel:"Gasoline", seats:"5 Seater", aircon:"Digital Aircon" } },
  { name:"Ford Ranger", description:"Durable pickup for 5.", price:2000, image:"images/ford.jpg", specs:{ engine:"2.0L Bi-Turbo Diesel", transmission:"Automatic", fuel:"Diesel", seats:"5 Seater", aircon:"Dual Zone" } },
  { name:"Montero Sport", description:"7-seater SUV.", price:2200, image:"images/montero.jpg", specs:{ engine:"2.4L Diesel", transmission:"Automatic", fuel:"Diesel", seats:"7 Seater", aircon:"Automatic Climate Control" } },
  { name:"Land Cruiser", description:"Luxury SUV for 5.", price:4000, image:"images/landcruiser.jpg", specs:{ engine:"4.0L V6", transmission:"Automatic", fuel:"Gasoline", seats:"5 Seater", aircon:"Premium Climate Control" } }
];

// ===== GLOBAL VARIABLES =====
let selectedCarName = "";
let selectedPrice = 0;
let computedDays = 1;
const holidays = ["12-24","12-25","12-31","01-01"];
const driverFeePerDay = 500;

// ===== DOM ELEMENTS =====
const landingScreen = document.getElementById("landingScreen");
const authScreen = document.getElementById("authScreen");
const signupForm = document.getElementById("signupForm");
const loginForm = document.getElementById("loginForm");
const bookingModal = document.getElementById("bookingModal");
const modalCarName = document.getElementById("modalCarName");
const modalCarPrice = document.getElementById("modalCarPrice");
const totalPrice = document.getElementById("totalPrice");
const discountText = document.getElementById("discountText");
const receiptSection = document.getElementById("receiptSection");
const rentalStart = document.getElementById("rentalStart");
const rentalEnd = document.getElementById("rentalEnd");
const driverOption = document.getElementById("driverOption");
const modalPaymentMethod = document.getElementById("modalPaymentMethod");
const creditCardForm = document.getElementById("creditCardForm");
const gcashForm = document.getElementById("gcashForm");

// Auth Inputs
const authName = document.getElementById("authName");
const authPass = document.getElementById("authPass");
const authContact = document.getElementById("authContact");
const authAge = document.getElementById("authAge");
const loginName = document.getElementById("loginName");
const loginPass = document.getElementById("loginPass");

// App Inputs
const userNameInput = document.getElementById("name");
const userEmailInput = document.getElementById("email");
const userContactInput = document.getElementById("contactNumber");
const deliveryLocationInput = document.getElementById("deliveryLocation");
const cardNumber = document.getElementById("cardNumber");
const cardName = document.getElementById("cardName");
const cardExpiry = document.getElementById("cardExpiry");
const cardCVV = document.getElementById("cardCVV");

// ===== MESSAGE MODAL =====
function showMessage(title, text){
  document.getElementById("messageTitle").innerText = title;
  document.getElementById("messageText").innerText = text;
  document.getElementById("messageModal").style.display = "flex";
}
function closeMessage(){ document.getElementById("messageModal").style.display = "none"; }

// ===== AUTH FUNCTIONS =====
async function hashPassword(password){
  const msgUint8 = new TextEncoder().encode(password);
  const hashBuffer = await crypto.subtle.digest("SHA-256", msgUint8);
  return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2,"0")).join("");
}

async function signup(){
  const name = authName.value.trim();
  const pass = authPass.value.trim();
  const contact = authContact.value.trim();
  const age = parseInt(authAge.value);
  if(!name || !pass || !contact || !age){ showMessage("Error", "Fill all fields."); return; }
  if(age < 20){ showMessage("Error", "You must be 20+ to register."); return; }
  const hashedPass = await hashPassword(pass);
  localStorage.setItem("user", JSON.stringify({ name, pass: hashedPass, contact, age }));
  showMessage("Success", "Account created successfully!");
  showForm('login');
}

async function login(){
  const name = loginName.value.trim();
  const pass = loginPass.value.trim();
  const user = JSON.parse(localStorage.getItem("user"));
  if(!user){ showMessage("Error","User not found."); return; }
  const hashedPass = await hashPassword(pass);
  if(user.name !== name || user.pass !== hashedPass){ showMessage("Error","Invalid credentials."); return; }
  authScreen.style.display = "none";
  landingScreen.style.display = "none";
  document.getElementById("app").style.display = "flex";
  userNameInput.value = user.name;
  userContactInput.value = user.contact;
  generateCarOptions();
}

// ===== FORM NAVIGATION =====
function showForm(type){
  landingScreen.style.display = "none";
  authScreen.style.display = "flex";
  if(type==="signup"){ signupForm.style.display="flex"; loginForm.style.display="none"; }
  if(type==="login"){ loginForm.style.display="flex"; signupForm.style.display="none"; }
}
function backToLanding(){
  authScreen.style.display = "none";
  landingScreen.style.display = "flex";
}

// ===== LOGOUT =====
function logout(){
  document.getElementById("app").style.display = "none";
  landingScreen.style.display = "flex";
}

// ===== CAR GRID =====
function generateCarOptions(){
  const container = document.getElementById("carGrid");
  container.innerHTML = "";
  cars.forEach(car => {
    const div = document.createElement("div");
    div.className = "car-card";
    div.innerHTML = `
      <img src="${car.image}" alt="${car.name}">
      <h3>${car.name}</h3>
      <p>${car.description}</p>
      <p>₱${car.price}/day</p>
      <div class="card-buttons">
        <button class="bookBtn">Book</button>
        <button class="specBtn">View More</button>
      </div>
    `;
    container.appendChild(div);

    div.querySelector(".bookBtn").addEventListener("click",()=>openModal(car.name, car.price));
    div.querySelector(".specBtn").addEventListener("click",()=>viewSpecs(car.name));
  });
}

// ===== VIEW SPECS =====
function viewSpecs(carName){
  const car = cars.find(c => c.name === carName);
  if(!car) return;
  document.getElementById("specsTitle").innerText = car.name + " Specifications";
  document.getElementById("specsContent").innerHTML =
    `<p><strong>Engine:</strong> ${car.specs.engine}</p>
     <p><strong>Transmission:</strong> ${car.specs.transmission}</p>
     <p><strong>Fuel Type:</strong> ${car.specs.fuel}</p>
     <p><strong>Seats:</strong> ${car.specs.seats}</p>
     <p><strong>Aircon:</strong> ${car.specs.aircon}</p>`;
  document.getElementById("specsModal").style.display = "flex";
}
function closeSpecs(){ document.getElementById("specsModal").style.display = "none"; }

// ===== BOOKING MODAL =====
function openModal(name, price){
  selectedCarName = name;
  selectedPrice = price;
  computedDays = 1;
  modalCarName.innerText = name;
  modalCarPrice.innerText = price;
  totalPrice.innerText = price;
  discountText.innerText = "";
  bookingModal.style.display = "flex";
}
function closeModal(){ bookingModal.style.display = "none"; }

// ===== PRICE CALCULATION =====
function calculatePrice(){
  const start = rentalStart.value;
  const end = rentalEnd.value;
  const driver = driverOption.value;
  if(!start || !end) return selectedPrice;
  const startDate = new Date(start);
  const endDate = new Date(end);
  const oneDay = 86400000;
  computedDays = Math.round((endDate - startDate)/oneDay) + 1;
  if(computedDays < 1) computedDays = 1;

  let total = 0;
  for(let i=0; i<computedDays; i++){
    let current = new Date(startDate.getTime() + i*oneDay);
    let mmdd = String(current.getMonth()+1).padStart(2,"0") + "-" + String(current.getDate()).padStart(2,"0");
    let pricePerDay = selectedPrice;
    if(holidays.includes(mmdd)) pricePerDay = Math.floor(pricePerDay*1.5);
    total += pricePerDay;
  }
  if(driver === "withdriver") total += driverFeePerDay*computedDays;
  if(computedDays >= 10){ total *= 0.85; discountText.innerText = "15% Long Rental Discount Applied!"; }
  else if(computedDays >=5){ total *= 0.9; discountText.innerText = "10% Long Rental Discount Applied!"; }
  else discountText.innerText = "";
  total = Math.floor(total);
  totalPrice.innerText = total;
  return total;
}

// ===== CONFIRM BOOKING =====
function confirmModalBooking(){
  const name = userNameInput.value.trim();
  const email = userEmailInput.value.trim();
  const contact = userContactInput.value.trim();
  const location = deliveryLocationInput.value.trim();
  const start = rentalStart.value;
  const end = rentalEnd.value;
  const driver = driverOption.value;
  const payment = modalPaymentMethod.value;

  if(!name || !email || !contact || !location || !start || !end || !payment){
    showMessage("Error","Complete all fields.");
    return;
  }

  if(payment === "Credit Card"){
    const cardNum = cardNumber.value.trim();
    const cardHolder = cardName.value.trim();
    const cardExp = cardExpiry.value.trim();
    const cardCVVVal = cardCVV.value.trim();
    if(!cardNum || !cardHolder || !cardExp || !cardCVVVal){
      showMessage("Error","Complete all credit card details.");
      return;
    }
    if(cardNum.length < 16){ showMessage("Error","Invalid card number."); return; }
  }

  const total = calculatePrice();
  const bookingID = "BR-" + Math.floor(Math.random()*1000000);
  const now = new Date().toLocaleString();

  const formData = new FormData();
  formData.append("booking_id", bookingID);
  formData.append("name", name);
  formData.append("email", email);
  formData.append("contact", contact);
  formData.append("car_name", selectedCarName);
  formData.append("start_date", start);
  formData.append("end_date", end);
  formData.append("driver_option", driver);
  formData.append("location", location);
  formData.append("payment_method", payment);
  formData.append("total", total);
  formData.append("date", now);

  fetch(sheetUrl, { method:"POST", body:formData })
    .then(res => res.json())
    .then(data => {
      document.getElementById("receiptID").innerText = bookingID;
      document.getElementById("receiptName").innerText = name;
      document.getElementById("receiptContact").innerText = contact;
      document.getElementById("receiptCar").innerText = selectedCarName;
      document.getElementById("receiptDays").innerText = computedDays;
      document.getElementById("receiptDriver").innerText = driver==="withdriver"?"With Driver":"Self-drive";
      document.getElementById("receiptLocation").innerText = location;
      document.getElementById("receiptPayment").innerText = payment;
      document.getElementById("receiptTotal").innerText = total;
      document.getElementById("receiptDate").innerText = now;
      receiptSection.style.display = "flex";
      closeModal();
    })
    .catch(()=>{ showMessage("Error","Booking failed."); });
}

// ===== RECEIPT =====
function closeReceipt(){ receiptSection.style.display = "none"; }
function printReceipt(){ window.print(); }

// ===== INITIAL SETUP =====
document.addEventListener("DOMContentLoaded",()=>{
  // Buttons inside auth forms
  document.getElementById("signupBtn").addEventListener("click", signup);
  document.getElementById("loginBtn").addEventListener("click", login);

  // Price calculation
  rentalStart.addEventListener("change", calculatePrice);
  rentalEnd.addEventListener("change", calculatePrice);
  driverOption.addEventListener("change", calculatePrice);

  // Payment change
  modalPaymentMethod.addEventListener("change", function(){
    creditCardForm.style.display = "none";
    gcashForm.style.display = "none";
    if(this.value==="Credit Card") creditCardForm.style.display="block";
    if(this.value==="GCash") gcashForm.style.display="block";
  });
});