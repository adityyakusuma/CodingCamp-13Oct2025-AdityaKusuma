// js/app.js - hanya 1 file JS untuk seluruh proyek
// Simple To-Do List with validation, add, delete, filter, localStorage persistence.

(() => {
  const form = document.getElementById("todo-form");
  const todoText = document.getElementById("todo-text");
  const todoDate = document.getElementById("todo-date");
  const listEl = document.getElementById("todo-list");
  const emptyMsg = document.getElementById("empty-msg");
  const searchInput = document.getElementById("search-input");
  const filterDate = document.getElementById("filter-date");
  const resetFilter = document.getElementById("reset-filter");
  const clearAllBtn = document.getElementById("clear-all");

  const STORAGE_KEY = "codingcamp_todos_v1";

  let todos = loadTodos();

  // Utilities
  function saveTodos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  function loadTodos() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.error("Gagal memuat todos dari localStorage", e);
      return [];
    }
  }

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function formatDate(isoDate) {
    if (!isoDate) return "";
    const d = new Date(isoDate + "T00:00:00");
    return d.toLocaleDateString("id-ID", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  // Render
  function renderList() {
    // Apply filters
    const q = searchInput.value.trim().toLowerCase();
    const fDate = filterDate.value; // ISO yyyy-mm-dd or empty

    const filtered = todos.filter((item) => {
      if (q) {
        const match = item.text.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (fDate) {
        return item.date === fDate;
      }
      return true;
    });

    listEl.innerHTML = "";
    if (filtered.length === 0) {
      emptyMsg.style.display = "block";
    } else {
      emptyMsg.style.display = "none";
    }

    filtered.forEach((item) => {
      const li = document.createElement("li");
      li.className = "todo-item";
      li.dataset.id = item.id;

      li.innerHTML = `
        <div class="todo-main">
          <div>
            <div class="todo-text">${escapeHtml(item.text)}</div>
            <div class="todo-date">${formatDate(item.date)}</div>
          </div>
        </div>
        <div class="item-actions">
          <button class="small" data-action="edit" title="Edit">Edit</button>
          <button class="small" data-action="delete" title="Hapus">Hapus</button>
        </div>
      `;

      // Event delegation for buttons inside li
      li.querySelector('[data-action="delete"]').addEventListener(
        "click",
        () => {
          if (confirm("Yakin ingin menghapus tugas ini?")) {
            todos = todos.filter((t) => t.id !== item.id);
            saveTodos();
            renderList();
          }
        }
      );

      li.querySelector('[data-action="edit"]').addEventListener("click", () => {
        // Simple inline edit: populate form with values
        todoText.value = item.text;
        todoDate.value = item.date;
        // remove the old item; user will re-add (keeps UI simple)
        todos = todos.filter((t) => t.id !== item.id);
        saveTodos();
        renderList();
        todoText.focus();
      });

      listEl.appendChild(li);
    });
  }

  // Escape text to avoid injection
  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  // Validation
  function validateInput(text, date) {
    const errors = [];
    if (!text || text.trim().length < 2) {
      errors.push("Teks tugas minimal 2 karakter.");
    }
    if (!date) {
      errors.push("Pilih tanggal untuk tugas.");
    } else {
      // optional: disallow past dates
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const chosen = new Date(date + "T00:00:00");
      // allow same day or future
      if (chosen < today) {
        errors.push("Tanggal tidak boleh di masa lalu.");
      }
    }
    return errors;
  }

  // Form submit -> add
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = todoText.value.trim();
    const date = todoDate.value;

    const errors = validateInput(text, date);
    if (errors.length) {
      alert("Periksa input:\n- " + errors.join("\n- "));
      return;
    }

    const newTodo = {
      id: uid(),
      text,
      date,
    };

    todos.push(newTodo);
    saveTodos();
    renderList();

    // reset form
    form.reset();
    todoText.focus();
  });

  // Search and filter handlers (with small debounce)
  let debounceTimer = null;
  function debounceRender() {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(renderList, 180);
  }

  searchInput.addEventListener("input", debounceRender);
  filterDate.addEventListener("change", renderList);
  resetFilter.addEventListener("click", () => {
    filterDate.value = "";
    searchInput.value = "";
    renderList();
  });

  clearAllBtn.addEventListener("click", () => {
    if (todos.length === 0) return alert("Belum ada tugas untuk dihapus.");
    if (confirm("Hapus semua tugas? Tindakan ini tidak dapat dibatalkan.")) {
      todos = [];
      saveTodos();
      renderList();
    }
  });

  // initial render
  renderList();

  // Accessibility: focus first input
  todoText.focus();
})();
