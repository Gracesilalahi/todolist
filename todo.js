// Ambil elemen dari HTML
const todoForm = document.getElementById("todoForm");
const todoInput = document.getElementById("titleInput");
const deadlineInput = document.getElementById("deadlineInput");
const priorityInput = document.getElementById("priorityInput");
const todoList = document.getElementById("todoList");

const totalCount = document.getElementById("totalCount");
const completedCount = document.getElementById("completedCount");
const pendingCount = document.getElementById("pendingCount");

const lowStats = document.getElementById("lowStats");
const mediumStats = document.getElementById("mediumStats");
const highStats = document.getElementById("highStats");

const filterSelect = document.getElementById("filterSelect");
const searchInput = document.getElementById("searchInput");

const progressBar = document.getElementById("progressBar");

const clearAllBtn = document.getElementById("clearAll");
const refreshBtn = document.getElementById("refreshBtn");
const darkModeToggle = document.getElementById("darkModeToggle");

// Accordion
const accordionBtn = document.querySelector(".accordion-btn");
const accordionContent = document.querySelector(".accordion-content");

// Theme selector
const themeSelect = document.getElementById("themeSelect");

// Chart.js canvas
const statsCanvas = document.getElementById("statsChart");

// Toast notifikasi
let toastBox = document.createElement("div");
toastBox.id = "toast";
document.body.appendChild(toastBox);

// Data todo
let todos = [];
let editIndex = null;

// ===== Notifikasi =====
function showToast(message) {
  toastBox.textContent = message;
  toastBox.classList.add("show");
  setTimeout(() => toastBox.classList.remove("show"), 2500);
}

// ===== Chart.js Setup =====
let statsChart;
if (statsCanvas) {
  statsChart = new Chart(statsCanvas, {
    type: "doughnut",
    data: {
      labels: ["Selesai", "Belum"],
      datasets: [
        {
          label: "Status Todo",
          data: [0, 0],
          backgroundColor: ["#4caf50", "#f44336"],
          borderWidth: 2,
          hoverOffset: 6,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: "bottom",
          labels: { color: "#333", font: { size: 14, weight: "600" } },
        },
      },
    },
  });
}

// ===== Update Statistik =====
function updateStats() {
  const total = todos.length;
  const completed = todos.filter((t) => t.completed).length;
  const pending = total - completed;

  totalCount.textContent = total;
  completedCount.textContent = completed;
  pendingCount.textContent = pending;

  // Hitung prioritas
  lowStats.textContent = todos.filter((t) => t.priority === "low").length;
  mediumStats.textContent = todos.filter((t) => t.priority === "medium").length;
  highStats.textContent = todos.filter((t) => t.priority === "high").length;

  // Progress bar
  let progress = total > 0 ? (completed / total) * 100 : 0;
  progressBar.style.width = progress + "%";

  // Update Chart.js
  if (statsChart) {
    statsChart.data.datasets[0].data = [completed, pending];
    statsChart.update();
  }
}

// ===== Render Todos =====
function renderTodos() {
  todoList.innerHTML = "";

  const filterValue = filterSelect.value;
  const searchValue = searchInput.value.toLowerCase();

  const filteredTodos = todos.filter((todo) => {
    const matchFilter =
      filterValue === "all" ||
      (filterValue === "completed" && todo.completed) ||
      (filterValue === "pending" && !todo.completed);
    const matchSearch = todo.text.toLowerCase().includes(searchValue);
    return matchFilter && matchSearch;
  });

  if (filteredTodos.length === 0) {
    todoList.innerHTML =
      '<p class="empty">📋 Belum ada todo 🌼 Tambahkan dari sebelah kiri!</p>';
  } else {
    filteredTodos.forEach((todo, index) => {
      const li = document.createElement("li");
      li.className = `todo-item ${todo.priority} ${
        todo.completed ? "completed" : ""
      }`;

      li.innerHTML = `
        <div class="todo-info">
          <strong>${todo.text}</strong>
          <span>Deadline: ${todo.deadline || "-"}</span>
          <span>Prioritas: ${todo.priority}</span>
        </div>
        <div class="todo-actions">
          <button class="edit" onclick="editTodo(${index})"><i class="fa-solid fa-pen"></i></button>
          <button class="delete" onclick="deleteTodo(${index})"><i class="fa-solid fa-trash"></i></button>
          <button onclick="toggleComplete(${index})">
            ${todo.completed ? "↩️" : "✅"}
          </button>
        </div>
      `;

      todoList.appendChild(li);
    });
  }

  updateStats();
}

// ===== Tambah/Edit Todo =====
todoForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const text = todoInput.value.trim();
  const deadline = deadlineInput.value;
  const priority = priorityInput.value;

  if (text) {
    if (editIndex === null) {
      todos.push({ text, deadline, priority, completed: false });
      showToast("Todo berhasil ditambahkan ✅");
    } else {
      todos[editIndex] = {
        text,
        deadline,
        priority,
        completed: todos[editIndex].completed,
      };
      editIndex = null;
      showToast("Todo berhasil diperbarui ✏️");
    }

    todoInput.value = "";
    deadlineInput.value = "";
    priorityInput.value = "low";

    renderTodos();
  }
});

// ===== Toggle Selesai =====
function toggleComplete(index) {
  todos[index].completed = !todos[index].completed;
  renderTodos();
  showToast(todos[index].completed ? "Todo selesai 🎉" : "Todo dibatalkan ↩️");
}

// ===== Edit Todo =====
function editTodo(index) {
  const todo = todos[index];
  todoInput.value = todo.text;
  deadlineInput.value = todo.deadline;
  priorityInput.value = todo.priority;
  editIndex = index;
}

// ===== Hapus Todo =====
function deleteTodo(index) {
  todos.splice(index, 1);
  renderTodos();
  showToast("Todo dihapus 🗑️");
}

// ===== Hapus Semua =====
clearAllBtn.addEventListener("click", () => {
  if (confirm("Hapus semua todo?")) {
    todos = [];
    renderTodos();
    showToast("Semua todo dihapus 🧹");
  }
});

// ===== Refresh =====
refreshBtn.addEventListener("click", () => {
  renderTodos();
  showToast("Daftar todo diperbarui 🔄");
});

// ===== Filter & Search =====
filterSelect.addEventListener("change", renderTodos);
searchInput.addEventListener("input", renderTodos);

// ===== Dark Mode =====
darkModeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
  showToast("Mode tampilan diganti 🌙");
});

// ===== Accordion Form =====
if (accordionBtn && accordionContent) {
  accordionBtn.addEventListener("click", () => {
    accordionContent.classList.toggle("active");
  });
}

// ===== Theme Switcher =====
if (themeSelect) {
  themeSelect.addEventListener("change", (e) => {
    document.body.classList.remove("aurora", "sunset", "candy");
    if (e.target.value !== "default") {
      document.body.classList.add(e.target.value);
    }
    showToast("Tema diganti 🎨");
  });
}

// ===== Drag & Drop (SortableJS) =====
new Sortable(todoList, {
  animation: 150,
  onEnd: function (evt) {
    const movedItem = todos.splice(evt.oldIndex, 1)[0];
    todos.splice(evt.newIndex, 0, movedItem);
    renderTodos();
  },
});

// ===== Inisialisasi =====
renderTodos();
