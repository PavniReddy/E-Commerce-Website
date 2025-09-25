
const feedback = document.getElementById("feedback");

(async () => {
  const productContainerEl = document.getElementById("productContainer"),
        searchInputEl = document.getElementById("searchInput"),
        cartContainerEl = document.getElementById("cartContainer"),
        cartItemsEl = document.createElement("div"),
        cartLink = document.getElementById("cartLink"),
        productLink = document.getElementById("productLink"),
        homeLink = document.getElementById("homeLink"),
        products = await fetch(config.apiKey).then(r => r.json());

  let sortAsc = true;
  cartItemsEl.id = "cartItems";
  cartContainerEl.innerHTML = "";
  cartContainerEl.appendChild(cartItemsEl);

  const sortBtn = document.createElement("button");
  sortBtn.id = "sortCartBtn";
  sortBtn.textContent = "Sort Cart by Price";

  const totalDiv = document.createElement("div");
  totalDiv.id = "cartTotalAmount";

  cartContainerEl.appendChild(sortBtn);
  cartContainerEl.appendChild(totalDiv);
  cartContainerEl.style.display = "none";

  const lazyLoadImages = () => {
    const imgs = document.querySelectorAll("img.lazy-img");
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          const img = e.target;
          img.src = img.dataset.src;
          img.classList.remove("lazy-img");
          obs.unobserve(img);
        }
      });
    });
    imgs.forEach(img => obs.observe(img));
  };

  const genProduct = (p, inCart=false) => `
    <div class="product-card" data-id="${p.id}">
      <div class="image-container">
        <img src="${inCart ? p.img : ''}" ${!inCart ? `data-src="${p.image}" class="lazy-img"` : ''} alt="Product Image" loading="lazy"/>
      </div>
      <div class="product-content">
        <h2>${p.title}</h2>
        <p>${p.description}</p>
        <h3>$${p.price}</h3>
        ${inCart
          ? `<div class="cart-buttons"><button class="buy-btn" data-id="${p.id}">Buy</button><button class="remove-btn" data-id="${p.id}">Remove</button></div>`
          : `<button class="add-btn" data-id="${p.id}">Add to Cart</button>`}
      </div>
    </div>`;

  const renderProducts = list => {
    productContainerEl.innerHTML = "";
    list.forEach(p => productContainerEl.innerHTML += genProduct(p));
    lazyLoadImages();
  };

  const filterHandler = e => renderProducts(products.filter(p =>
    p.title.toLowerCase().includes(e.target.value.toLowerCase()) ||
    p.description.toLowerCase().includes(e.target.value.toLowerCase())
  ));

  const updateTotal = () => {
    let total = 0;
    cartItemsEl.querySelectorAll(".product-card").forEach(c => {
      total += parseFloat(c.querySelector("h3").textContent.replace("$", "")) || 0;
    });
    totalDiv.textContent = `Total Amount: $${total.toFixed(2)}`;
  };

const saveCart = () => {
  const cartData = [...cartItemsEl.querySelectorAll(".product-card")].map(c => ({
    id: c.dataset.id,
    title: c.querySelector("h2").textContent,
    description: c.querySelector("p").textContent, // renamed to description
    price: c.querySelector("h3").textContent.replace("$", ""),
    img: c.querySelector("img").src
  }));
  localStorage.setItem("cart", JSON.stringify(cartData));
};


const loadCart = () => {
  const saved = JSON.parse(localStorage.getItem("cart")) || [];
  saved.forEach(p => {
    const item = { ...p, description: p.desc, img: p.img };
    cartItemsEl.insertAdjacentHTML("beforeend", genProduct(item, true));
  });
  updateTotal();
};


  document.addEventListener("click", e => {
    const t = e.target;

    if (t.classList.contains("add-btn")) {
      const id = t.dataset.id;
      if (cartItemsEl.querySelector(`.product-card[data-id="${id}"]`)) {
        feedback.textContent = "Product already in cart";
        setTimeout(() => feedback.textContent = "", 3000);
        return;
      }
      const p = products.find(p => p.id == id);
      if (p) {
        const item = { ...p, img: p.image };
        cartItemsEl.insertAdjacentHTML("beforeend", genProduct(item, true));
        updateTotal();
        saveCart();
        feedback.textContent = "Product added to cart";
        setTimeout(() => feedback.textContent = "", 3000);
      }
    }
   if (t.classList.contains("remove-btn")) {
      t.closest(".product-card").remove();
      updateTotal();
      saveCart();
    }
   if (t.classList.contains("buy-btn")) {
      alert(`Thank you for buying "${t.closest(".product-card").querySelector("h2").textContent}"!`);
    }
   if (t.id === "sortCartBtn") {
      const cards = [...cartItemsEl.querySelectorAll(".product-card")];
      cards.sort((a, b) => sortAsc
        ? parseFloat(a.querySelector("h3").textContent.replace("$", "")) - parseFloat(b.querySelector("h3").textContent.replace("$", ""))
        : parseFloat(b.querySelector("h3").textContent.replace("$", "")) - parseFloat(a.querySelector("h3").textContent.replace("$", ""))
      );
      cards.forEach(c => cartItemsEl.appendChild(c));
      updateTotal();
      sortAsc = !sortAsc;
    }
  });
  searchInputEl.addEventListener("keyup", filterHandler);
  const showCart = () => { productContainerEl.style.display = "none"; cartContainerEl.style.display = "flex"; };
  const showProducts = () => { cartContainerEl.style.display = "none"; productContainerEl.style.display = "flex"; };
  cartLink.addEventListener("click", showCart);
  homeLink.addEventListener("click", showProducts);
  renderProducts(products);
  loadCart();
})();
