let currentType = "";

/* ================= LOGIN SYSTEM ================= */

// REGISTER
function register() {
  const email = document.getElementById("email").value.trim().toLowerCase();
  const password = document.getElementById("password").value.trim();
  const error = document.getElementById("loginError");

  if (!email.endsWith("@paruluniversity.ac.in")) {
    error.innerText = "Use college email!";
    return;
  }

  if (password.length < 4) {
    error.innerText = "Password must be at least 4 characters!";
    return;
  }

  let users = JSON.parse(localStorage.getItem("users")) || [];

  if (users.find(u => u.email === email)) {
    error.innerText = "User already exists!";
    return;
  }

  users.push({ email, password });
  localStorage.setItem("users", JSON.stringify(users));

  error.style.color = "lightgreen";
  error.innerText = "Registered! Now login.";
}

// LOGIN
function login() {
  console.log("Login clicked");

  const emailInput = document.getElementById("email");
  const passInput = document.getElementById("password");
  const error = document.getElementById("loginError");

  if (!emailInput || !passInput || !error) {
    alert("HTML IDs not found!");
    console.log(emailInput, passInput, error);
    return;
  }

  let email = emailInput.value.trim().toLowerCase();
  let password = passInput.value.trim();

  console.log("Entered:", email, password);

  let users = JSON.parse(localStorage.getItem("users")) || [];
  console.log("Users:", users);

  let user = users.find(u => u.email === email && u.password === password);

  if (!user) {
    error.innerText = "Invalid login!";
    console.log("Login failed");
    return;
  }

  console.log("Login success");

  localStorage.setItem("user", email);
  showHome();
}

// LOGOUT
function logout() {
  localStorage.removeItem("user");
  location.reload();
}

// AUTO LOGIN
window.onload = function () {
  if (localStorage.getItem("user")) {
    showHome();
  }
};

/* ================= NAVIGATION ================= */

function showHome() {
  document.getElementById("loginPage").classList.add("hidden");
  document.getElementById("homePage").classList.remove("hidden");
  document.getElementById("listPage").classList.remove("hidden");
  loadItems();
}

function showForm(type) {
  currentType = type;

  document.getElementById("formTitle").innerText =
    type === "lost" ? "Report Lost Item" : "Report Found Item";

  document.getElementById("homePage").classList.add("hidden");
  document.getElementById("formPage").classList.remove("hidden");
}

function backHome() {
  document.getElementById("formPage").classList.add("hidden");
  document.getElementById("homePage").classList.remove("hidden");
}

/* ================= FORM ================= */

// IMAGE PREVIEW
function previewImage() {
  let file = document.getElementById("image").files[0];
  let reader = new FileReader();

  if (file) {
    reader.onload = function (e) {
      const img = document.getElementById("preview");
      img.src = e.target.result;
      img.classList.remove("hidden");
    };
    reader.readAsDataURL(file);
  }
}

// CLEAR FORM
function clearForm() {
  document.getElementById("itemName").value = "";
  document.getElementById("location").value = "";
  document.getElementById("date").value = "";
  document.getElementById("phone").value = "";
  document.getElementById("image").value = "";
  document.getElementById("preview").classList.add("hidden");
}

/* ================= SUBMIT ================= */

function submitItem() {
  const name = document.getElementById("itemName").value;
  const locationVal = document.getElementById("location").value;
  const dateVal = document.getElementById("date").value;
  const phone = document.getElementById("phone").value;
  const file = document.getElementById("image").files[0];

  if (!name || !locationVal || !dateVal || !phone) {
    alert("Please fill all fields!");
    return;
  }

  const reader = new FileReader();

  if (file) {
    reader.onload = function (e) {
      saveItem(e.target.result);
    };
    reader.readAsDataURL(file);
  } else {
    saveItem("");
  }

  function saveItem(imageData) {
    const currentUser = localStorage.getItem("user");

    const item = {
      type: currentType,
      name,
      location: locationVal,
      date: dateVal,
      phone,
      image: imageData,
      resolved: false
    };

    let items = JSON.parse(localStorage.getItem("items_" + currentUser)) || [];
    items.push(item);

    localStorage.setItem("items_" + currentUser, JSON.stringify(items));

    alert("Item submitted!");
    clearForm();
    backHome();
    loadItems();
  }
}

/* ================= LOAD ITEMS ================= */

function loadItems() {
  const currentUser = localStorage.getItem("user");
  let items = JSON.parse(localStorage.getItem("items_" + currentUser)) || [];

  const container = document.getElementById("itemsList");
  const search = document.getElementById("search").value.toLowerCase();
  const filter = document.getElementById("filter").value;

  container.innerHTML = "";

  let filtered = items.filter(i =>
    (filter === "all" || i.type === filter) &&
    i.name.toLowerCase().includes(search)
  );

  if (filtered.length === 0) {
    container.innerHTML = 
    `<p class="empty">No items found 😕</p>`;
    return;
  }

  filtered.forEach((i, index) => {
    container.innerHTML += `
      <div class="card-item ${i.resolved ? "resolved" : ""}">

        <div class="badge ${i.resolved ? "resolved" : i.type}">
          ${i.resolved ? "Resolved" : i.type.toUpperCase()}
        </div>

        <h3>${i.name}</h3>
        <p>📍 ${i.location}</p>
        <p>📅 ${i.date}</p>
        <p>📞 ${i.phone}</p>

        ${i.image ? `<img src="${i.image}" class="preview">` : ""}

        <div class="actions">
          <button onclick="markResolved(${index})">
            ${i.resolved ? "✔️ Done" : "Resolve"}
          </button>
          <button onclick="deleteItem(${index})">Delete</button>
        </div>

      </div>
    `;
  });
}

/* ================= ACTIONS ================= */

// MARK RESOLVED
function markResolved(index) {
  const currentUser = localStorage.getItem("user");
  let items = JSON.parse(localStorage.getItem("items_" + currentUser)) || [];

  items[index].resolved = true;
  localStorage.setItem("items_" + currentUser, JSON.stringify(items));

  loadItems();
}

// DELETE ITEM
function deleteItem(index) {
  const currentUser = localStorage.getItem("user");
  let items = JSON.parse(localStorage.getItem("items_" + currentUser)) || [];

  items.splice(index, 1);
  localStorage.setItem("items_" + currentUser, JSON.stringify(items));

  loadItems();
}