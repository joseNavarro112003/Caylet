const toggle = document.getElementById("menu-toggle");
const navLinks = document.querySelector(".nav-links");

if (toggle && navLinks) {
  toggle.addEventListener("click", () => {
    navLinks.classList.toggle("active");
  });
}

const navItems = document.querySelectorAll(".nav-links a");
if (navItems.length) {
  const currentPage = window.location.pathname.split("/").pop() || "index.html";

  navItems.forEach((link) => {
    const hrefPage = link.getAttribute("href")?.split("/").pop();
    link.classList.remove("active");

    if (hrefPage === currentPage) {
      link.classList.add("active");
    }
  });
}

window.addEventListener("scroll", () => {
  const header = document.querySelector(".header");
  if (header) {
    header.classList.toggle("scrolled", window.scrollY > 50);
  }
});

// Funcionalidad del botón para bajar a la sección
const scrollDownBtn = document.getElementById("scrollDownBtn");
if (scrollDownBtn) {
  scrollDownBtn.addEventListener("click", () => {
    const targetSection = document.querySelector(".quien-somos");
    const header = document.querySelector(".header");

    if (targetSection) {
      const headerHeight = header ? header.offsetHeight : 0;
      const targetPosition = targetSection.offsetTop - headerHeight;

      window.scrollTo({
        top: Math.max(targetPosition, 0),
        behavior: "smooth"
      });
    }
  });
}

const suscripcionForm = document.getElementById("suscripcionForm");
const suscripcionFeedback = document.getElementById("suscripcionFeedback");

if (suscripcionForm) {
  suscripcionForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const submitButton = suscripcionForm.querySelector("button[type='submit']");
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Enviando...";
    }

    if (suscripcionFeedback) {
      suscripcionFeedback.classList.remove("error");
      suscripcionFeedback.textContent = "";
    }

    try {
      const response = await fetch(suscripcionForm.action, {
        method: "POST",
        body: new FormData(suscripcionForm),
        headers: {
          Accept: "application/json"
        }
      });

      if (!response.ok) {
        throw new Error("No se pudo enviar");
      }

      suscripcionForm.reset();
      if (suscripcionFeedback) {
        suscripcionFeedback.textContent = "¡Gracias! Tu correo fue suscrito correctamente.";
      }
    } catch (error) {
      if (suscripcionFeedback) {
        suscripcionFeedback.classList.add("error");
        suscripcionFeedback.textContent = "No se pudo enviar en este momento. Inténtalo nuevamente.";
      }
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "Suscribirse";
      }
    }
  });
}

const catalogoGrid = document.getElementById("catalogoGrid");
const searchProducts = document.getElementById("searchProducts");
const categoryFilter = document.getElementById("categoryFilter");
const catalogoCount = document.getElementById("catalogoCount");

if (catalogoGrid && searchProducts && categoryFilter && catalogoCount) {
  const crearMensajeWhatsApp = (producto) => {
    return `Hola, deseo cotizar el producto: ${producto.nombre} (${producto.categoria}) - Medidas: ${producto.medidas}`;
  };

  const poblarCategorias = (productos) => {
    categoryFilter.innerHTML = '<option value="">Todas las Categorías</option>';
    const categorias = [...new Set(productos.map((producto) => producto.categoria))].sort((a, b) => a.localeCompare(b, "es"));
    categorias.forEach((categoria) => {
      const option = document.createElement("option");
      option.value = categoria;
      option.textContent = categoria;
      categoryFilter.appendChild(option);
    });
  };

  const renderProductos = (productos) => {
    const termino = searchProducts.value.trim().toLowerCase();
    const categoria = categoryFilter.value;

    const filtrados = productos.filter((producto) => {
      const coincideCategoria = !categoria || producto.categoria === categoria;
      const textoBusqueda = `${producto.nombre} ${producto.categoria} ${producto.medidas}`.toLowerCase();
      const coincideBusqueda = !termino || textoBusqueda.includes(termino);
      return coincideCategoria && coincideBusqueda;
    });

    catalogoCount.textContent = `Mostrando ${filtrados.length} productos`;

    if (!filtrados.length) {
      catalogoGrid.innerHTML = '<p class="catalogo-empty">No encontramos productos con ese filtro.</p>';
      return;
    }

    catalogoGrid.innerHTML = filtrados.map((producto) => {
      const mensaje = encodeURIComponent(crearMensajeWhatsApp(producto));
      return `
        <article class="catalogo-card">
          <span class="catalogo-badge">${producto.categoria}</span>
          <div class="catalogo-image-wrap">
            <img src="${producto.imagen}" alt="${producto.nombre}" onerror="this.src='image/logo.png'">
          </div>
          <h3>${producto.nombre}</h3>
          <p class="catalogo-medidas"><i class="fa-regular fa-ruler-combined"></i> Medidas /mm/: <strong>${producto.medidas}</strong></p>
          <a class="catalogo-wa" href="https://wa.me/51985387766?text=${mensaje}" target="_blank" rel="noopener">
            Consultar por WhatsApp <i class="fa-brands fa-whatsapp"></i>
          </a>
        </article>
      `;
    }).join("");
  };

  const cargarProductos = async () => {
    try {
      const response = await fetch(`data/productos.json?v=${Date.now()}`);
      if (!response.ok) {
        throw new Error("No se pudo cargar data/productos.json");
      }

      const data = await response.json();
      if (Array.isArray(data) && data.length) {
        return data;
      }

      throw new Error("Formato de productos inválido");
    } catch (error) {
      return [];
    }
  };

  const iniciarCatalogo = async () => {
    const productos = await cargarProductos();
    poblarCategorias(productos);

    const render = () => renderProductos(productos);
    searchProducts.addEventListener("input", render);
    categoryFilter.addEventListener("change", render);

    render();
  };

  iniciarCatalogo();
}