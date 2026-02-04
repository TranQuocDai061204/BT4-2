let products = [];
let currentPage = 1;
let pageSize = 10;
let sortField = null;
let sortAsc = true;

async function fetchProducts() {
  const res = await fetch("https://api.escuelajs.co/api/v1/products");
  products = await res.json();
  renderTable();
}

function renderTable() {
  let filtered = products.filter(p =>
    p.title.toLowerCase().includes(document.getElementById("searchInput").value.toLowerCase())
  );

  if (sortField) {
    filtered.sort((a, b) => {
      if (a[sortField] < b[sortField]) return sortAsc ? -1 : 1;
      if (a[sortField] > b[sortField]) return sortAsc ? 1 : -1;
      return 0;
    });
  }

  pageSize = parseInt(document.getElementById("pageSize").value);
  let start = (currentPage - 1) * pageSize;
  let paginated = filtered.slice(start, start + pageSize);

  let tbody = document.getElementById("productTable");
  tbody.innerHTML = "";
  paginated.forEach(p => {
    let tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${p.id}</td>
      <td>${p.title}</td>
      <td>${p.price}</td>
      <td>${p.category?.name || ""}</td>
      <td><img src="${p.images[0]}" width="50"></td>
    `;
    tr.title = p.description; 
    tr.addEventListener("click", () => showDetail(p));
    tbody.appendChild(tr);
  });

  renderPagination(filtered.length);
}

function renderPagination(total) {
  let pages = Math.ceil(total / pageSize);
  let pagination = document.getElementById("pagination");
  pagination.innerHTML = "";
  for (let i = 1; i <= pages; i++) {
    let li = document.createElement("li");
    li.className = "page-item" + (i === currentPage ? " active" : "");
    li.innerHTML = `<a class="page-link">${i}</a>`;
    li.addEventListener("click", () => {
      currentPage = i;
      renderTable();
    });
    pagination.appendChild(li);
  }
}

function showDetail(p) {
  document.getElementById("detailBody").innerHTML = `
    <p><b>ID:</b> ${p.id}</p>
    <p><b>Title:</b> ${p.title}</p>
    <p><b>Price:</b> ${p.price}</p>
    <p><b>Description:</b> ${p.description}</p>
    <p><b>Category:</b> ${p.category?.name}</p>
    <img src="${p.images[0]}" class="img-fluid">
  `;
  document.getElementById("editBtn").onclick = async () => {
    await fetch(`https://api.escuelajs.co/api/v1/products/${p.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: p.title + " (Edited)" })
    });
    fetchProducts();
  };
  new bootstrap.Modal(document.getElementById("detailModal")).show();
}


document.getElementById("searchInput").addEventListener("input", () => {
  currentPage = 1;
  renderTable();
});


document.getElementById("pageSize").addEventListener("change", () => {
  currentPage = 1;
  renderTable();
});


document.getElementById("sortTitle").addEventListener("click", () => {
  sortField = "title";
  sortAsc = !sortAsc;
  renderTable();
});

document.getElementById("sortPrice").addEventListener("click", () => {
  sortField = "price";
  sortAsc = !sortAsc;
  renderTable();
});


document.getElementById("exportCsv").addEventListener("click", () => {
  let rows = [["ID","Title","Price","Category","Image"]];
  document.querySelectorAll("#productTable tr").forEach(tr => {
    let cells = [...tr.children].map(td => td.innerText);
    rows.push(cells);
  });
  let csv = rows.map(r => r.join(",")).join("\n");
  let blob = new Blob([csv], { type: "text/csv" });
  let a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "products.csv";
  a.click();
});


document.getElementById("createBtn").addEventListener("click", async () => {
  let newProduct = {
    title: document.getElementById("newTitle").value,
    price: parseInt(document.getElementById("newPrice").value),
    description: document.getElementById("newDesc").value,
    categoryId: parseInt(document.getElementById("newCategory").value),
    images: [document.getElementById("newImage").value]
  };

  try {
    let res = await fetch("https://api.escuelajs.co/api/v1/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newProduct)
    });
    if (res.ok) {
      alert("Product created successfully!");
      fetchProducts(); 
      bootstrap.Modal.getInstance(document.getElementById("createModal")).hide();
    } else {
      alert("Error creating product");
    }
  } catch (err) {
    console.error(err);
    alert("Network error");
  }
});


fetchProducts();