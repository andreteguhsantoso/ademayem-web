document.addEventListener("DOMContentLoaded", () => {
  /* --- A. PRELOADER & INITIALIZATION --- */
  const preloader = document.getElementById("preloader");
  const progressBar = document.querySelector(".progress-bar");
  const loadingStatus = document.querySelector(".loading-status");
  const statusMessages = [
    "Menyiapkan Joran...",
    "Mengaduk Umpan...",
    "Mengecek Kolam...",
    "Adem Ayem Siap!",
  ];
  let currentMessageIndex = 0;

  const updatePreloader = (progress) => {
    progressBar.style.width = `${progress}%`;
    if (
      progress > (currentMessageIndex + 1) * (100 / statusMessages.length) &&
      currentMessageIndex < statusMessages.length - 1
    ) {
      currentMessageIndex++;
      loadingStatus.textContent = statusMessages[currentMessageIndex];
    }
  };

  let simulatedProgress = 0;
  const interval = setInterval(() => {
    simulatedProgress += Math.random() * 10;
    if (simulatedProgress >= 100) {
      simulatedProgress = 100;
      clearInterval(interval);
      setTimeout(() => {
        preloader.style.opacity = "0";
        preloader.style.visibility = "hidden";
        document.body.classList.remove("loading-active");
      }, 500);
    }
    updatePreloader(simulatedProgress);
  }, 150);

  /* --- B. HEADER & UI INTERACTIONS --- */
  const header = document.getElementById("header");
  const scrollTopBtn = document.getElementById("scrollTopBtn");

  window.addEventListener("scroll", () => {
    // Navbar Scroll Effect
    if (window.scrollY > 50) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
    // Scroll Top Button
    if (window.scrollY > 300) {
      scrollTopBtn.classList.add("show");
    } else {
      scrollTopBtn.classList.remove("show");
    }
  });

  scrollTopBtn.addEventListener("click", (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Tooltip Initialization (Bootstrap)
  var tooltipTriggerList = [].slice.call(
    document.querySelectorAll('[data-bs-toggle="tooltip"]')
  );
  var tooltipList = tooltipTriggerList.map(function (tooltipTriggerEl) {
    return new bootstrap.Tooltip(tooltipTriggerEl);
  });

  // AOS (Animate on Scroll) Initialization
  AOS.init({ duration: 800, once: true, offset: 100 });

  /* --- C. SWIPER & LIGHTBOX --- */
  const mainHeroSwiper = new Swiper(".mainHeroSwiper", {
    loop: true,
    effect: "fade",
    fadeEffect: { crossFade: true },
    speed: 1500,
    autoplay: { delay: 7000, disableOnInteraction: false },
    pagination: { el: ".swiper-pagination", clickable: true },
  });

  const shopSwiper = new Swiper(".shopSwiper", {
    loop: true,
    slidesPerView: 1,
    spaceBetween: 30,
    autoplay: { delay: 3000, disableOnInteraction: false },
    pagination: { el: ".swiper-pagination", clickable: true },
    breakpoints: {
      640: { slidesPerView: 2 },
      992: { slidesPerView: 3 },
      1200: { slidesPerView: 4 },
    },
  });

  const glightbox = GLightbox({ selector: ".glightbox" });

  /* --- D. GALLERY & FILTER (ISOTOPE) --- */
  const galleryGrid = document.querySelector(".gallery-grid");
  if (galleryGrid) {
    let iso = new Isotope(galleryGrid, {
      itemSelector: ".gallery-item",
      layoutMode: "fitRows",
    });
    const filterButtons = document.querySelectorAll(".filter-btn");
    filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        filterButtons.forEach((btn) => btn.classList.remove("active"));
        button.classList.add("active");
        const filterValue = button.getAttribute("data-filter");
        iso.arrange({
          filter: filterValue === "all" ? "*" : `.${filterValue}`,
        });
        AOS.refresh();
      });
    });
  }

  /* --- E. COUNTER ANIMATION --- */
  const counters = document.querySelectorAll(".counter");
  const animateCounter = (counter) => {
    const target = +counter.getAttribute("data-target");
    let count = 0;
    const updateCount = () => {
      const increment = target / 200;
      if (count < target) {
        count += increment;
        counter.innerText = Math.ceil(count);
        setTimeout(updateCount, 1);
      } else {
        counter.innerText = target;
      }
    };
    updateCount();
  };
  const counterSection = document.getElementById("about");
  if (counterSection) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            counters.forEach(animateCounter);
            observer.unobserve(counterSection);
          }
        });
      },
      { threshold: 0.5 }
    );
    observer.observe(counterSection);
  }

  /* --- F. COUNTDOWN TIMER --- */
  const anniversaryDate = new Date("Dec 25, 2025 00:00:00").getTime();
  const miniCountdown = document.getElementById("miniCountdown");
  if (miniCountdown) {
    const updateMiniCountdown = setInterval(function () {
      const now = new Date().getTime();
      const distance = anniversaryDate - now;
      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor(
        (distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
      );
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      // const seconds = Math.floor((distance % (1000 * 60)) / 1000); // Dihilangkan agar lebih ringkas

      if (distance < 0) {
        clearInterval(updateMiniCountdown);
        miniCountdown.innerHTML = "EVENT DIMULAI!";
      } else {
        miniCountdown.innerHTML = `<span>${days}<small>d</small></span>:<span>${hours}<small>h</small></span>:<span>${minutes}<small>m</small></span>`;
      }
    }, 1000);
  }

  /* --- G. SHOPPING CART SYSTEM (KERANJANG BELANJA) --- */

  let cart = JSON.parse(localStorage.getItem("ademAyemCart")) || [];
  updateCartUI();

  // 1. Fungsi Tambah dari Grid (Quick Add)
  window.addToCart = function (name, price, image) {
    // Default size for quick add is "M" or "All Size"
    const size = "M";
    const existingItem = cart.find(
      (item) => item.name === name && item.size === size
    );

    if (existingItem) {
      existingItem.qty += 1;
    } else {
      cart.push({
        name: name,
        price: price,
        image: image,
        size: size,
        qty: 1,
      });
    }

    saveCart();
    const cartModalInst = new bootstrap.Modal(
      document.getElementById("cartModal")
    );
    cartModalInst.show();
  };

  // 2. Fungsi Tambah dari Modal Detail
  window.addToCartFromModal = function (name, price, image) {
    const modal = document.getElementById("productModal1");
    const qtyInput = modal.querySelector("#productQty");
    const qty = parseInt(qtyInput.value) || 1;
    qtyInput.value = 1; // Reset QTY

    const sizeInput = modal.querySelector('input[name="size"]:checked');
    const size = sizeInput
      ? modal.querySelector(`label[for="${sizeInput.id}"]`).innerText
      : "M";

    const existingItem = cart.find(
      (item) => item.name === name && item.size === size
    );

    if (existingItem) {
      existingItem.qty += qty;
    } else {
      cart.push({
        name: name,
        price: price,
        image: image,
        size: size,
        qty: qty,
      });
    }

    saveCart();

    // Transisi Modal: Tutup Modal Produk -> Buka Modal Keranjang
    const productModalInst = bootstrap.Modal.getInstance(
      document.getElementById("productModal1")
    );
    if (productModalInst) productModalInst.hide();

    const cartModalInst = new bootstrap.Modal(
      document.getElementById("cartModal")
    );
    cartModalInst.show();
  };

  // 3. Fungsi Hapus Item
  window.removeFromCart = function (index) {
    if (confirm("Hapus item ini dari keranjang?")) {
      cart.splice(index, 1);
      saveCart();
    }
  };

  // 4. Fungsi Simpan ke LocalStorage & Update UI
  function saveCart() {
    localStorage.setItem("ademAyemCart", JSON.stringify(cart));
    updateCartUI();
  }

  // 5. Fungsi Kosongkan Keranjang
  window.clearCart = function () {
    if (
      confirm("Apakah Anda yakin ingin mengosongkan semua item di keranjang?")
    ) {
      cart = [];
      saveCart();
    }
  };

  // 6. Fungsi Utama Render UI (Tampilan)
  function updateCartUI() {
    const cartBadge = document.getElementById("cartBadge");
    const cartItemsContainer = document.getElementById("cartItemsContainer");
    const cartTotalEl = document.getElementById("cartTotal");
    const modalFooter = document.querySelector("#cartModal .modal-footer");

    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    cartBadge.innerText = totalItems;

    if (cart.length === 0) {
      cartItemsContainer.innerHTML =
        '<div class="text-center py-5"><i class="fas fa-shopping-basket fa-3x text-muted mb-3"></i><p class="text-muted">Keranjang Anda kosong.</p></div>';
      cartTotalEl.innerText = "Rp 0";
      modalFooter.style.display = "none";
    } else {
      let html = '<ul class="list-group list-group-flush">';
      let grandTotal = 0;

      cart.forEach((item, index) => {
        const itemTotal = item.price * item.qty;
        grandTotal += itemTotal;

        html += `
          <li class="list-group-item py-3 ps-0 border-bottom">
              <div class="d-flex align-items-center">
                  <img src="${
                    item.image
                  }" style="width: 60px; height: 60px; object-fit: cover; border-radius: 5px;" class="me-3">
                  <div class="flex-grow-1">
                      <h6 class="mb-0 fw-bold text-dark">${item.name}</h6>
                      <small class="text-muted">Size: ${item.size} | Qty: ${
          item.qty
        }</small>
                      <div class="text-accent fw-bold mt-1">Rp ${itemTotal.toLocaleString(
                        "id-ID"
                      )}</div>
                  </div>
                  <button class="btn btn-sm text-danger" onclick="removeFromCart(${index})">
                      <i class="fas fa-trash"></i>
                  </button>
              </div>
          </li>
        `;
      });

      html += "</ul>";
      cartItemsContainer.innerHTML = html;
      cartTotalEl.innerText = "Rp " + grandTotal.toLocaleString("id-ID");
      modalFooter.style.display = "flex";
    }
  }

  // 7. FUNGSI CHECKOUT WHATSAPP
  window.checkoutWhatsapp = function () {
    if (cart.length === 0) {
      alert(
        "Keranjang Anda masih kosong. Silakan tambahkan produk terlebih dahulu."
      );
      return;
    }

    const adminNumber = "6289696867459";
    let message =
      "Halo Admin Adem Ayem, saya ingin memesan produk berikut:\n\n";
    let grandTotal = 0;

    cart.forEach((item) => {
      const itemTotal = item.price * item.qty;
      grandTotal += itemTotal;
      message += `${item.qty}x ${item.name} (Size: ${
        item.size
      }) @ Rp ${itemTotal.toLocaleString("id-ID")}\n`;
    });

    message += "\n--------------------\n";
    message += `TOTAL HARGA: Rp ${grandTotal.toLocaleString("id-ID")}\n`;
    message += "--------------------\n\n";
    message +=
      "Mohon konfirmasi ketersediaan barang dan total pembayarannya. Terima kasih.";

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${adminNumber}?text=${encodedMessage}`;

    const cartModalInst = bootstrap.Modal.getInstance(
      document.getElementById("cartModal")
    );
    if (cartModalInst) cartModalInst.hide();

    window.open(whatsappUrl, "_blank");
  };
});
