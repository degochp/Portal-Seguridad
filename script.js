function cerrarSesion() {
  location.href = "index.html";
}

document.addEventListener("DOMContentLoaded", () => {

  // ================== MOSTRAR NOMBRE ADMIN ==================
  const adminName = document.getElementById("adminName");
  if (adminName) {
    adminName.textContent = "Administrador";
  }


  // ================== LOGIN + 2FA ==================
  const loginForm = document.getElementById("loginForm");
  const twofaDiv = document.getElementById("twofa");
  const errorMsg = document.getElementById("error");

  const USER = "admin";
  const PASS = "1234";
  let generatedCode = null;

  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const username = document.getElementById("username").value;
      const password = document.getElementById("password").value;

      if (username === USER && password === PASS) {
        generatedCode = Math.floor(100000 + Math.random() * 900000).toString();

        alert("Tu código 2FA es: " + generatedCode);

        loginForm.classList.add("hidden");
        if (twofaDiv) twofaDiv.classList.remove("hidden");

      } else {
        if (errorMsg) errorMsg.textContent = "❌ Usuario o contraseña incorrectos";
      }
    });
  }

  const verifyBtn = document.getElementById("verifyBtn");
  if (verifyBtn) {
    verifyBtn.addEventListener("click", () => {
      const codeInput = document.getElementById("twofaCode").value;

      if (codeInput === generatedCode) {
        location.href = "dashboard.html";
      } else {
        if (errorMsg) errorMsg.textContent = "❌ Código 2FA incorrecto";
      }
    });
  }


  // ================== BACKUPS ==================
  const folderList = document.getElementById("folderList");
  const backupBtn = document.getElementById("backupBtn");
  const backupHistory = document.getElementById("backupHistory");

  if (folderList && backupBtn && backupHistory) {

    const folders = ["Documentos", "Imágenes", "Proyectos", "Base de Datos"];

    folders.forEach((f) => {
      const li = document.createElement("li");
      li.textContent = f;
      li.classList.add("folder");

      li.addEventListener("click", () => {
        document.querySelectorAll(".folder").forEach(el => el.classList.remove("selected"));
        li.classList.add("selected");
      });

      folderList.appendChild(li);
    });

    backupBtn.addEventListener("click", () => {
      const selected = document.querySelector(".folder.selected");
      if (!selected) {
        alert("Selecciona una carpeta primero");
        return;
      }

      const backups = JSON.parse(localStorage.getItem("backups") || "[]");

      backups.push({
        folder: selected.textContent,
        date: new Date().toLocaleString()
      });

      localStorage.setItem("backups", JSON.stringify(backups));
      renderHistory();
    });

    function renderHistory() {
      backupHistory.innerHTML = "";
      const backups = JSON.parse(localStorage.getItem("backups") || "[]");

      backups.forEach(b => {
        const li = document.createElement("li");
        li.textContent = `${b.folder} → ${b.date}`;
        backupHistory.appendChild(li);
      });
    }

    renderHistory();
  }


  // ================== SIEM ==================
  const logList = document.getElementById("logList");
  const filter = document.getElementById("filter");
  const applyFilter = document.getElementById("applyFilter");
  const ctx = document.getElementById("siemChart");

  if (logList && ctx && typeof Chart !== "undefined") {

    const logs = [
      { type: "login", msg: "Intento de login fallido desde 192.168.1.15" },
      { type: "attack", msg: "Ataque de fuerza bruta detectado" },
      { type: "backup", msg: "Backup completado" },
      { type: "attack", msg: "Escaneo de puertos bloqueado" },
      { type: "login", msg: "Inicio de sesión exitoso" }
    ];

    function renderLogs(filterType = "all") {
      logList.innerHTML = "";

      logs
        .filter(l => filterType === "all" || l.type === filterType)
        .forEach(l => {
          const li = document.createElement("li");
          li.textContent = `[${l.type.toUpperCase()}] ${l.msg}`;
          logList.appendChild(li);
        });
    }

    renderLogs();

    if (applyFilter) {
      applyFilter.addEventListener("click", () => {
        renderLogs(filter.value);
      });
    }

    const stats = {
      login: logs.filter(l => l.type === "login").length,
      attack: logs.filter(l => l.type === "attack").length,
      backup: logs.filter(l => l.type === "backup").length
    };

    new Chart(ctx, {
      type: "bar",
      data: {
        labels: ["Login", "Ataques", "Backups"],
        datasets: [{
          data: [stats.login, stats.attack, stats.backup]
        }]
      },
      options: { responsive: true }
    });
  }


  // ================== IDS / IPS ==================
  const rulesList = document.getElementById("rulesList");
  const consoleDiv = document.getElementById("console");
  const addRule = document.getElementById("addRule");
  const ruleInput = document.getElementById("ruleInput");
  const startMonitor = document.getElementById("startMonitor");
  const stopMonitor = document.getElementById("stopMonitor");

  if (rulesList && consoleDiv && addRule && ruleInput && startMonitor && stopMonitor) {

    let rules = [];
    let monitorInterval = null;

    function log(message) {
      const line = document.createElement("div");
      line.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
      consoleDiv.appendChild(line);
      consoleDiv.scrollTop = consoleDiv.scrollHeight;
    }

    addRule.addEventListener("click", () => {
      const val = ruleInput.value.trim();
      if (!val) return;

      rules.push(val.toLowerCase());

      const li = document.createElement("li");
      li.textContent = val;
      rulesList.appendChild(li);

      ruleInput.value = "";
      log("Regla agregada: " + val);
    });

    startMonitor.addEventListener("click", () => {
      if (monitorInterval) return;

      log("IDS iniciado");

      monitorInterval = setInterval(() => {
        const suspicious = Math.random() < 0.4;

        log(suspicious ? "⚠️ Evento sospechoso bloqueado" : "✔ Tráfico normal");

      }, 2500);
    });

    stopMonitor.addEventListener("click", () => {
      clearInterval(monitorInterval);
      monitorInterval = null;
      log("Monitoreo detenido");
    });
  }


});