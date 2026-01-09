import { menu } from "./data.js";

// Select DOM elements
const main = document.getElementById("main");
const menuSection = document.getElementById("menu");
const cart = document.getElementById("cart");
let paymentModal = null; // Initialize as null

// Cart state
let cartItems = [];
let totalPrice = 0;

function renderMenu() {
   menu.forEach((item) => {
      const { name, price, ingredients, image, id } = item;

      const div = document.createElement("div");
      div.classList.add("menu-item");
      div.id = id;
      div.dataset.id = id; // Add dataset for easier access if needed
      div.innerHTML = `
         <img src="${image}" alt="${name}">
         <div class="menu-item-info">
            <h2>${name}</h2>
            <p>${ingredients.join(", ")}</p>
            <p class="price">$${price}</p>
         </div>
         <button class="add-to-cart" aria-label="Add ${name} to cart">+</button>
      `;
      menuSection.appendChild(div);
   });
}

function handleAddToCart(e) {
   const thankYou = document.getElementById("thank-you");

   if (!thankYou.classList.contains("hidden")) {
      thankYou.classList.add("hidden");
   }

   // Use closest to find the parent menu item content reliably
   const menuItem = e.target.closest(".menu-item");
   if (!menuItem) return;

   const itemId = menuItem.id;
   const item = menu.find(
      (item) => item.id === parseInt(itemId) || item.id === itemId
   ); // Handle potentially mixed types if data.js uses numbers

   if (!item) return;

   const existingItemIndex = cartItems.findIndex(
      (cartItem) => cartItem.id === item.id
   );

   if (existingItemIndex !== -1) {
      // Item exists - just increment quantity
      cartItems[existingItemIndex].quantity += 1;
   } else {
      // New item - add to cart
      cartItems.push({
         id: item.id,
         name: item.name,
         price: item.price,
         quantity: 1,
      });
   }

   totalPrice += item.price;
   cart.classList.remove("hidden");
   renderCart();
}

function renderCart() {
   const cartItemsHTML = cartItems.map((item) => {
      const { name, price, quantity, id } = item;
      //   const itemTotal = price * quantity;
      return `
            <div class="cart-item" id="${id}">
                <div class="cart-item-info">
                    <h2>${name}</h2>
                    <button class="remove-item-cart" aria-label="Remove ${name} from cart">remove</button>
                    <p class="item-price"><span>${quantity} x</span>$${price.toFixed(
         2
      )}</p>
                </div>
            </div>
        `;
   });

   cart.innerHTML = `
      <div class="cart-header">
         <h2>Your order</h2>
         <p class="cart-items-count">
            ${cartItems.length}${cartItems.length > 1 ? " items" : " item"}
         </p>
      </div>
      <div class="cart-items">
         ${cartItemsHTML.join("")}
      </div>
      <hr>
      <div class="cart-total">
         <p class="total-price">Total price: </p>
         <span>$${totalPrice.toFixed(2)}</span>
      </div>
      <button id="checkout-button" class="checkout">Complete Order</button>
   `;
}

function renderPaymentModal() {
   const div = document.createElement("div");
   div.classList.add("payment-modal", "hidden");
   div.id = "payment-modal";
   div.innerHTML = `
      <div class="payment-modal-content">
         <h2>Payment</h2>
         <p>Enter your payment details to complete your order.</p>
         <form id="payment-form">
            <input id="name-on-card" name="name-on-card" type="text" placeholder="Enter Name on card" required aria-label="Name on card">
            <input id="card-number" name="card-number" type="text" placeholder="Enter Card number" required aria-label="Card number">
            <input id="cvv" name="cvv" type="text" placeholder="Enter CVV" required aria-label="CVV">
            <button id="pay-button" type="submit">Pay</button>
         </form>
      </div>
   `;

   main.appendChild(div);
   paymentModal = div;
}

function handlePayButtonClick() {
   const nameOnCard = document.getElementById("name-on-card").value.trim();
   const cardNumber = document.getElementById("card-number").value.trim();
   const cvv = document.getElementById("cvv").value.trim();
   const payButton = document.getElementById("pay-button");

   // Validation
   if (!nameOnCard || !cardNumber || !cvv) {
      alert("Please fill in all fields");
      return;
   }

   if (!/^\d{13,19}$/.test(cardNumber)) {
      alert("Invalid card number (13-19 digits)");
      return;
   }

   if (!/^\d{3,4}$/.test(cvv)) {
      alert("Invalid CVV (3-4 digits)");
      return;
   }

   // Show processing state in button
   payButton.disabled = true;
   payButton.innerHTML = '<div class="spinner"></div> Processing...';

   // Simulate API call delay
   setTimeout(() => {
      processPayment(nameOnCard);
   }, 2000);
}

function processPayment(nameOnCard) {
   const payButton = document.getElementById("pay-button");

   // Show success in button
   payButton.innerHTML = "✓ Success!";

   // After a short delay, close modal and show thank you
   setTimeout(() => {
      // Hide modal
      paymentModal.classList.add("hidden");

      // Show confirmation
      const thankYouSection = document.getElementById("thank-you");
      thankYouSection.innerHTML = "";
      thankYouSection.classList.remove("hidden");

      const div = document.createElement("div");
      div.classList.add("thank-you-content");

      const p = document.createElement("p");
      p.textContent = `Thanks ${nameOnCard}! Your order is on its way!`;

      div.appendChild(p);
      thankYouSection.appendChild(div);

      // Clear cart
      cartItems = [];
      totalPrice = 0;
      cart.classList.add("hidden");
      renderCart();

      // Reset form and button state for next use
      document.getElementById("payment-form").reset();
      payButton.disabled = false;
      payButton.innerHTML = "Pay";
   }, 1500);
}

function handleCheckoutButtonClick() {
   if (cartItems.length === 0) {
      alert("Your cart is empty! Please add items before checkout.");
      return;
   }

   paymentModal.classList.remove("hidden");
}

function handleRemoveFromCart(e) {
   const itemId = e.target.closest(".cart-item").id;
   // Handle both string/number ID types safely
   const itemIndex = cartItems.findIndex((item) => item.id == itemId);

   if (itemIndex !== -1) {
      const item = cartItems[itemIndex];
      totalPrice -= item.price * item.quantity;
      cartItems.splice(itemIndex, 1);

      if (cartItems.length === 0) {
         cart.classList.add("hidden");
      }
      renderCart();
   }
}

document.addEventListener("click", (e) => {
   if (e.target.classList.contains("payment-modal")) {
      paymentModal.classList.add("hidden");
   }

   if (e.target.classList.contains("add-to-cart")) {
      handleAddToCart(e);
   } else if (e.target.id === "checkout-button") {
      handleCheckoutButtonClick();
   } else if (e.target.classList.contains("remove-item-cart")) {
      handleRemoveFromCart(e);
   }
});

document.addEventListener("submit", (e) => {
   if (e.target.id === "payment-form") {
      e.preventDefault();
      handlePayButtonClick();
   }
});

document.addEventListener("keydown", (e) => {
   if (
      e.key === "Escape" &&
      paymentModal &&
      !paymentModal.classList.contains("hidden")
   ) {
      paymentModal.classList.add("hidden");
   }
});

renderMenu();
renderPaymentModal();
renderCart();
