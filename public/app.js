const list = document.getElementById("list");
const msg = document.getElementById("msg");

const form = document.getElementById("blogForm");
const titleEl = document.getElementById("title");
const bodyEl = document.getElementById("body");
const authorEl = document.getElementById("author");
const editIdEl = document.getElementById("editId");

const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");
const formTitle = document.getElementById("formTitle");

document.getElementById("refreshBtn").addEventListener("click", loadBlogs);
cancelBtn.addEventListener("click", resetForm);

function setMessage(text) {
  msg.textContent = text || "";
}

function resetForm() {
  editIdEl.value = "";
  titleEl.value = "";
  bodyEl.value = "";
  authorEl.value = "";
  submitBtn.textContent = "Create";
  formTitle.textContent = "Create post";
  cancelBtn.style.display = "none";
  setMessage("");
}

async function loadBlogs() {
  setMessage("Loading...");
  const res = await fetch("/blogs");
  const data = await res.json();

  list.innerHTML = "";
  if (!Array.isArray(data) || data.length === 0) {
    list.innerHTML = `<div class="muted">No posts yet</div>`;
    setMessage("");
    return;
  }

  for (const b of data) {
    const div = document.createElement("div");
    div.className = "card";
    div.innerHTML = `
      <div><b>${escapeHtml(b.title)}</b></div>
      <div class="muted">by ${escapeHtml(b.author || "Anonymous")}</div>
      <div style="margin:8px 0;">${escapeHtml(b.body)}</div>
      <div class="muted">id: ${b._id}</div>
      <div class="actions" style="margin-top:10px;">
        <button data-edit="${b._id}">Edit</button>
        <button data-del="${b._id}">Delete</button>
      </div>
    `;
    list.appendChild(div);
  }

  list.querySelectorAll("button[data-del]").forEach((btn) => {
    btn.addEventListener("click", () => deleteBlog(btn.dataset.del));
  });

  list.querySelectorAll("button[data-edit]").forEach((btn) => {
    btn.addEventListener("click", () => startEdit(btn.dataset.edit));
  });

  setMessage("");
}

async function deleteBlog(id) {
  if (!confirm("Delete this post?")) return;

  const res = await fetch(`/blogs/${id}`, { method: "DELETE" });
  const data = await res.json();

  if (!res.ok) {
    setMessage(data.message || "Delete failed");
    return;
  }
  await loadBlogs();
}

async function startEdit(id) {
  const res = await fetch(`/blogs/${id}`);
  const data = await res.json();

  if (!res.ok) {
    setMessage(data.message || "Cannot load post");
    return;
  }

  editIdEl.value = data._id;
  titleEl.value = data.title || "";
  bodyEl.value = data.body || "";
  authorEl.value = data.author || "";

  submitBtn.textContent = "Save";
  formTitle.textContent = "Edit post";
  cancelBtn.style.display = "block";
  setMessage("");
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const payload = {
    title: titleEl.value.trim(),
    body: bodyEl.value.trim(),
    author: authorEl.value.trim()
  };

  if (!payload.title || !payload.body) {
    setMessage("title and body are required");
    return;
  }

  const id = editIdEl.value;
  const url = id ? `/blogs/${id}` : "/blogs";
  const method = id ? "PUT" : "POST";

  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  const data = await res.json();

  if (!res.ok) {
    setMessage(data.message || "Request failed");
    return;
  }

  resetForm();
  await loadBlogs();
});

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

loadBlogs();