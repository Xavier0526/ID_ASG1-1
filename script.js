let navToggle = document.querySelector('.nav-toggle');
let mainNav = document.querySelector('.main-nav');

if (navToggle && mainNav) {
  navToggle.addEventListener('click', () => {
    mainNav.classList.toggle('open');
  });
}

const promos = {
  "BUNNY10": "Yay! You unlocked 10% off your first project.",
  "GLOW20": "Awesome! You activated 20% off the Glow Up Bundle.",
  "STUDENT15": "Student special: 15% off the Student Starter package."
};

let promoInput = document.getElementById("promoInput");
let promoBtn = document.getElementById("promoBtn");
let promoMessage = document.getElementById("promoMessage");

if (promoInput && promoBtn && promoMessage) {
  promoBtn.addEventListener("click", () => {
    const code = promoInput.value.trim().toUpperCase();

    if (!code) {
      promoMessage.textContent = "Please enter a promo code.";
      promoMessage.style.color = "#cc3300";
      return;
    }

    if (promos[code]) {
      promoMessage.textContent = promos[code];
      promoMessage.style.color = "#008b5d";

      let percent = 0;
      if (code === "BUNNY10") percent = 10;
      if (code === "GLOW20") percent = 20;
      if (code === "STUDENT15") percent = 15;

      localStorage.setItem(
        "bunnyDiscount",
        JSON.stringify({ code, percent })
      );
    } else {
      promoMessage.textContent = "Oops! That code is not valid.";
      promoMessage.style.color = "#cc3300";

       localStorage.removeItem("bunnyDiscount");
    }
  });
}

const serviceCards = document.querySelectorAll(".service-card");

serviceCards.forEach(card => {
  card.addEventListener("click", () => {
    card.classList.add("active");
    setTimeout(() => {
      card.classList.remove("active");
    }, 400);
  });
});

function getCart() {
  const raw = localStorage.getItem('bunnyCart');
  return raw ? JSON.parse(raw) : [];
}

function saveCart(cart) {
  localStorage.setItem('bunnyCart', JSON.stringify(cart));
}

const addButtons = document.querySelectorAll('.add-to-cart');

if (addButtons.length > 0) {
  addButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.name;
      const price = Number(btn.dataset.price);

      let cart = getCart();
      const existing = cart.find(item => item.name === name);

      if (existing) {
        existing.qty += 1;
      } else {
        cart.push({ name, price, qty: 1 });
      }

      saveCart(cart);
      alert(name + ' added to cart!');
    });
  });
}

const cartItemsDiv = document.getElementById('cartItems');
const cartTotalP = document.getElementById('cartTotal');

if (cartItemsDiv && cartTotalP) {
  function renderCart() {
    const cart = getCart();

    if (cart.length === 0) {
      cartItemsDiv.innerHTML = '<p>Your cart is empty.</p>';
      cartTotalP.innerHTML = '<strong>Total:</strong> $0';
      return;
    }

    let html = '';
    let total = 0;

    cart.forEach((item, index) => {
      const itemTotal = item.price * item.qty;
      total += itemTotal;

      html += `
        <div class="cart-item">
          <div class="cart-item-info">
            <strong>${item.name}</strong><br>
            <span class="cart-price">$${item.price}</span>
          </div>

          <div class="cart-qty">
            <button class="qty-btn minus" data-index="${index}">−</button>
            <span class="qty-number">${item.qty}</span>
            <button class="qty-btn plus" data-index="${index}">+</button>
          </div>

          <div class="cart-line-total">
            $${itemTotal.toFixed(2)}
          </div>
        </div>
      `;
    });

    cartItemsDiv.innerHTML = html;

    const discountRaw = localStorage.getItem("bunnyDiscount");
    if (discountRaw) {
      const discountData = JSON.parse(discountRaw);
      const percent = discountData.percent || 0;
      const discountAmount = +(total * (percent / 100)).toFixed(2);
      const finalTotal = +(total - discountAmount).toFixed(2);

      cartTotalP.innerHTML = `
        <strong>Subtotal:</strong> $${total.toFixed(2)}<br>
        <strong>Discount (${percent}%):</strong> -$${discountAmount.toFixed(2)}<br>
        <strong>Total:</strong> $${finalTotal.toFixed(2)}
      `;
    } else {
      cartTotalP.innerHTML = '<strong>Total:</strong> $' + total.toFixed(2);
    }

    const plusButtons = cartItemsDiv.querySelectorAll('.qty-btn.plus');
    const minusButtons = cartItemsDiv.querySelectorAll('.qty-btn.minus');

    plusButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.index);
        let cart = getCart();
        cart[i].qty += 1;
        saveCart(cart);
        renderCart();
      });
    });

    minusButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.index);
        let cart = getCart();

        if (cart[i].qty > 1) {
          cart[i].qty -= 1;
        } else {
          cart.splice(i, 1);
        }

        saveCart(cart);
        renderCart();
      });
    });
  }

  renderCart();
}

const checkoutForm = document.getElementById('checkoutForm');

if (checkoutForm) {
  checkoutForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const nameInput = document.getElementById('fullName');
    const emailInput = document.getElementById('email');
    const notesInput = document.getElementById('notes');

    const name = nameInput ? nameInput.value.trim() : "";
    const email = emailInput ? emailInput.value.trim() : "";
    const notes = notesInput ? notesInput.value.trim() : "";

    if (!email) {
      alert('Please enter your email so we can send the order details.');
      return;
    }

    const cart = getCart();
    if (cart.length === 0) {
      alert('Your cart is empty.');
      return;
    }

    let total = 0;
    let lines = cart.map(item => {
      const itemTotal = item.price * item.qty;
      total += itemTotal;
      return `${item.name} - $${item.price} x ${item.qty} = $${itemTotal.toFixed(2)}`;
    });

    let finalTotal = total;
    let discountLine = "";
    const discountRaw = localStorage.getItem("bunnyDiscount");
    if (discountRaw) {
      const discountData = JSON.parse(discountRaw);
      const percent = discountData.percent || 0;
      const discountAmount = +(total * (percent / 100)).toFixed(2);
      finalTotal = +(total - discountAmount).toFixed(2);
      discountLine = `\nDiscount (${percent}%): -$${discountAmount.toFixed(2)}`;
    }

    const subject = encodeURIComponent("Bunny Studio - Order Summary");
    const body = encodeURIComponent(
      `Hi${name ? " " + name : ""},\n\n` +
      `Here is your order summary:\n\n` +
      lines.join("\n") +
      `\n\nSubtotal: $${total.toFixed(2)}` +
      (discountLine || "") +
      `\nTotal: $${finalTotal.toFixed(2)}` +
      (notes ? `\n\nProject Notes: ${notes}` : "") +
      `\n\nThank you for choosing Bunny Studio! (Demo)\n`
    );

  
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;

    alert('An email draft with your order details has been opened.');

    localStorage.removeItem('bunnyCart');
    localStorage.removeItem('bunnyDiscount');
    window.location.href = 'index.html';
  });
}

