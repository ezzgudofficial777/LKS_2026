const API = "data.json";

/* LOAD DATA */
async function loadPosts(search = "") {

  const res = await fetch(API);
  const data = await res.json();

  const el = document.getElementById("posts");
  el.innerHTML = "";

  data.forEach(p => {

    if (search && !p.title.toLowerCase().includes(search.toLowerCase())) return;

    el.innerHTML += `
      <div class="card" onclick="detail(${p.id})">
        <h3>${p.title}</h3>
      </div>
    `;
  });
}

/* DETAIL */
function detail(id) {
  location.href = "detail.html?id=" + id;
}

/* LOAD AWAL */
loadPosts();

/* SEARCH */
let t;

document.getElementById("search").addEventListener("input", (e) => {

  clearTimeout(t);

  t = setTimeout(() => {
    loadPosts(e.target.value);
  }, 500);

});