
/* ===== THE SKINYST SHARED STORE ===== */

const ADMIN = {
    email: "admin@glowvera.com",
    pass: "admin123"
};


/* PRODUCT DATABASE */

const DEFAULT_PRODUCTS = [
    {
        id: 101,
        name: "Invisible Sunscreen",
        price: 449,
        cat: "Sunscreen",
        emoji: "☀️",
        img: "images/WhatsApp Image 2026-12-12 at 18.00.37 (1).jpeg",
        best: true
    },
    {
        id: 102,
        name: "Oil Control Exfoliating Face Wash",
        price: 299,
        cat: "Face Wash",
        emoji: "🫧",
        img: "images/WhatsApp Image 2026-12-12 at 18.00.37 (2).jpeg",
        best: true
    },
    {
        id: 103,
        name: "Cica Calming Gel Face Wash",
        price: 249,
        cat: "Face Wash",
        emoji: "🌿",
        img: "images/WhatsApp Image 2026-12-12 at 18.00.38.jpeg",
        best: false
    },
    {
        id: 104,
        name: "Cica Boba Moisturizer",
        price: 349,
        cat: "Moisturizer",
        emoji: "💧",
        img: "images/WhatsApp Image 2026-12-14 at 19.22.31.jpeg",
        best: true
    },
    {
        id: 105,
        name: "Cherry Blossom Boba Moisturizer",
        price: 349,
        cat: "Moisturizer",
        emoji: "🌸",
        img: "images/WhatsApp Image 2026-12-15 at 13.19.56.jpeg",
        best: false
    },
    {
        id: 106,
        name: "Neutral Vanilla",
        price: 299,
        cat: "Lip Care",
        emoji: "💗",
        img: "images/1796843511770.png",
        best: false
    },
    {
        id: 107,
        name: "Baddie Brown",
        price: 299,
        cat: "Lip Care",
        emoji: "💗",
        img: "images/1796842939221.png",
        best: false
    },
    {
        id: 108,
        name: "Coral Peach",
        price: 299,
        cat: "Lip Care",
        emoji: "💗",
        img: "images/1796842924516.png",
        best: false
    },
    {
        id: 109,
        name: "All in One Capsule",
        price: 89,
        cat: "Capsule",
        emoji: "☀️",
        img: "images/1797405163233.png",
        best: true
    },
];


/* COMMON HELPERS */

const $ = id => document.getElementById(id);

const esc = s => {
    const d = document.createElement("div");
    d.textContent = String(s ?? "");
    return d.innerHTML;
};

const money = n =>
    "₹" + Number(n || 0).toLocaleString("en-IN");


/* LOCAL STORAGE DATABASE */

const DB = {
    get(k, d) {
        try {
            const v = localStorage.getItem(k);
            return v ? JSON.parse(v) : d;
        } catch (e) {
            return d;
        }
    },

    set(k, v) {
        try {
            localStorage.setItem(k, JSON.stringify(v));
        } catch (e) {
            alert("Storage full – use a smaller photo");
        }
    }
};


/* PRODUCTS */

const getProducts = () => {
    const saved = DB.get("gv_products", []);

    const merged = new Map();

    DEFAULT_PRODUCTS.forEach(p => {
        merged.set(String(p.id), p);
    });

    saved.forEach(p => {
        merged.set(String(p.id), {
            ...(merged.get(String(p.id)) || {}),
            ...p
        });
    });

    return [...merged.values()];
};

const saveProducts = p => DB.set("gv_products", p);

const getCats = () =>
    [...new Set(getProducts().map(p => p.cat))];


/* USERS */

const getUsers = () => DB.get("gv_users", []);

const saveUsers = u => DB.set("gv_users", u);

const getUser = () => {
    const email = DB.get("gv_session", null);

    return email
        ? getUsers().find(u => u.email === email) || null
        : null;
};


/* CART - SEPARATE FOR EACH USER */

const getCart = () => {
    const u = getUser();

    return u
        ? DB.get("gv_cart_" + u.email, {})
        : {};
};

const saveCart = c => {
    const u = getUser();

    if (u) {
        DB.set("gv_cart_" + u.email, c);
        renderHeader();
    }
};

const cartCount = () =>
    Object.values(getCart()).reduce(
        (a, b) => a + Number(b || 0),
        0
    );


/* ADD TO CART */

function addToCart(id) {

    if (!getUser()) {
        toast("Please log in first");

        setTimeout(() => {
            location.href = "account.html";
        }, 900);

        return;
    }

    const product = getProducts().find(
        p => String(p.id) === String(id)
    );

    if (!product) {
        toast("Product not found");
        return;
    }

    const cart = getCart();

    cart[id] = (Number(cart[id]) || 0) + 1;

    saveCart(cart);

    toast("Added to cart!");
}


/* PRODUCT CARD */

function thumb(p) {
    const image = p.img || p.image;

    return image
        ? `<img src="${esc(image)}" alt="${esc(p.name)}">`
        : esc(p.emoji || "🧴");
}

function productCard(p) {
    return `
        <div class="card">
            <div class="img">
                ${thumb(p)}
            </div>

            <div class="b">
                <strong>${esc(p.name)}</strong>
                <span class="mut">${esc(p.cat)}</span>
                <span class="price">${money(p.price)}</span>

                <button class="btn sm"
                    onclick="addToCart(${Number(p.id)})">
                    Add to Cart
                </button>
            </div>
        </div>
    `;
}


/* ORDERS */

const getOrders = () => DB.get("gv_orders", []);

const saveOrders = o => DB.set("gv_orders", o);


/* NOTIFICATION */

function toast(t) {

    let e = $("toast");

    if (!e) {
        e = document.createElement("div");
        e.id = "toast";
        document.body.appendChild(e);
    }

    e.textContent = t;
    e.classList.add("on");

    setTimeout(() => e.classList.remove("on"), 1800);
}


/* COMMON HEADER - THE SKINYST LOGO */

function renderHeader() {

    const header = $("hdr");

    if (!header) return;

    const u = getUser();

    const page = location.pathname.split("/").pop() || "index.html";

    const a = (h, t) =>
        `<a href="${h}" class="${page === h ? "on" : ""}">${t}</a>`;

    header.innerHTML = `
        <a class="logo" href="index.html">
            <img
                src="images/skinyst-logo.png"
                alt="The Skinyst"
                class="logo-img"
                onerror="this.style.display='none'; this.parentElement.textContent='THE SKINYST'; this.parentElement.classList.add('logo-fallback');"
            >
        </a>

        <nav>
            ${a("index.html", "Home")}

            ${a("products.html", "Products")}

            ${a("cart.html",
                "Cart<span class='badge'>" + cartCount() + "</span>"
            )}

            ${a("account.html",
                u ? "Hi, " + esc(u.name.split(" ")[0]) : "Login / Register"
            )}
        </nav>
    `;
}


/* IMAGE COMPRESSION */

function compress(file, cb) {

    const r = new FileReader();

    r.onload = () => {

        const im = new Image();

        im.onload = () => {

            const s = Math.min(
                1,
                500 / Math.max(im.width, im.height)
            );

            const c = document.createElement("canvas");

            c.width = im.width * s;
            c.height = im.height * s;

            c.getContext("2d").drawImage(
                im,
                0,
                0,
                c.width,
                c.height
            );

            cb(c.toDataURL("image/jpeg", 0.75));
        };

        im.src = r.result;
    };

    r.readAsDataURL(file);
}


/* AUTOMATIC HEADER LOADING */

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderHeader);
} else {
    renderHeader();
}
