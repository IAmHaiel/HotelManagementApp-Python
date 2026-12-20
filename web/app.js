(() => {
  "use strict";

  const STORAGE_KEYS = {
    active: "hms_active_bookings_v1",
    history: "hms_history_records_v1",
  };

  const COLUMNS = [
    { key: "name", label: "Name", upper: "NAME" },
    { key: "mobile", label: "Mobile No.", upper: "MOBILE" },
    { key: "address", label: "Address", upper: "ADDRESS" },
    { key: "idProof", label: "ID Proof", upper: "ID" },
    { key: "price", label: "Price", upper: "PRICE" },
    { key: "nationality", label: "Nationality", upper: "NATIONALITY" },
    { key: "gender", label: "Gender", upper: "GENDER" },
    { key: "bed", label: "Bed Type", upper: "BED" },
    { key: "roomType", label: "Room Type", upper: "ROOM_TYPE" },
    { key: "roomNo", label: "Room No.", upper: "ROOM_NO" },
    { key: "checkinDate", label: "Check-in Date", upper: "CHECKIN_DATE" },
    { key: "checkoutDate", label: "Check-out Date", upper: "CHECKOUT_DATE" },
    { key: "checkinTime", label: "Check-in Time", upper: "CHECKIN_TIME" },
    { key: "checkoutTime", label: "Check-out Time", upper: "CHECKOUT_TIME" },
  ];

  // Seed data starting with the original sample record from CheckOut_Page.py & Manage_Page.py
  const DEFAULT_BOOKINGS = [
    {
      id: "rec-1",
      name: "Juan Dela Cruz",
      mobile: "09171234567",
      address: "Manila",
      idProof: "ID123",
      price: "2000",
      nationality: "Filipino",
      gender: "Male",
      bed: "Queen",
      roomType: "Suite",
      roomNo: "101",
      checkinDate: "2024-06-01",
      checkoutDate: "2024-06-05",
      checkinTime: "02:00 PM",
      checkoutTime: "12:00 PM",
    },
    {
      id: "rec-2",
      name: "Maria Clara Santos",
      mobile: "09189876543",
      address: "Quezon City",
      idProof: "PHL-88421",
      price: "3500",
      nationality: "Filipino",
      gender: "Female",
      bed: "King",
      roomType: "Double Room",
      roomNo: "1002",
      checkinDate: "2025-06-12",
      checkoutDate: "2025-06-15",
      checkinTime: "03:00 PM",
      checkoutTime: "11:00 AM",
    },
    {
      id: "rec-3",
      name: "Kenji Takahashi",
      mobile: "09275551234",
      address: "Makati City",
      idProof: "JP-99204",
      price: "4800",
      nationality: "Japanese",
      gender: "Male",
      bed: "Suite",
      roomType: "Triple Room",
      roomNo: "1003",
      checkinDate: "2025-06-14",
      checkoutDate: "2025-06-18",
      checkinTime: "01:30 PM",
      checkoutTime: "12:00 PM",
    },
  ];

  // ==================== STATE ====================
  let activeBookings = loadList(STORAGE_KEYS.active, DEFAULT_BOOKINGS);
  let historyRecords = loadList(STORAGE_KEYS.history, DEFAULT_BOOKINGS);

  let selectedCheckoutId = null;
  let selectedManageId = null;
  let selectedHistoryId = null;
  let editingRecordId = null;

  function loadList(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return fallback.map((item) => ({ ...item }));
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEYS.active, JSON.stringify(activeBookings));
      localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(historyRecords));
    } catch {
      // ignore storage errors
    }
  }

  // ==================== TKINTER-STYLE DIALOGS ====================
  const dialogOverlay = document.getElementById("tk-dialog-overlay");
  const dialogTitle = document.getElementById("tk-dialog-title");
  const dialogMessage = document.getElementById("tk-dialog-message");
  const dialogIcon = document.getElementById("tk-dialog-icon");
  const dialogActions = document.getElementById("tk-dialog-actions");
  const dialogClose = document.getElementById("tk-dialog-close");

  let dialogResolver = null;

  function closeDialog(result) {
    dialogOverlay.classList.add("hidden");
    if (dialogResolver) {
      const resolve = dialogResolver;
      dialogResolver = null;
      resolve(result);
    }
  }

  dialogClose.addEventListener("click", () => closeDialog(false));
  dialogOverlay.addEventListener("click", (e) => {
    if (e.target === dialogOverlay) closeDialog(false);
  });

  function showMessageBox({ title, message, type = "info", confirm = false }) {
    return new Promise((resolve) => {
      dialogResolver = resolve;
      dialogTitle.textContent = title;
      dialogMessage.textContent = message;

      dialogIcon.className = "tk-dialog-icon " + type;
      if (type === "warning") dialogIcon.textContent = "!";
      else if (type === "question") dialogIcon.textContent = "?";
      else dialogIcon.textContent = "i";

      dialogActions.innerHTML = "";
      if (confirm) {
        const yesBtn = document.createElement("button");
        yesBtn.type = "button";
        yesBtn.className = "tk-dialog-btn primary";
        yesBtn.textContent = "Yes";
        yesBtn.addEventListener("click", () => closeDialog(true));

        const noBtn = document.createElement("button");
        noBtn.type = "button";
        noBtn.className = "tk-dialog-btn";
        noBtn.textContent = "No";
        noBtn.addEventListener("click", () => closeDialog(false));

        dialogActions.append(yesBtn, noBtn);
        dialogOverlay.classList.remove("hidden");
        yesBtn.focus();
      } else {
        const okBtn = document.createElement("button");
        okBtn.type = "button";
        okBtn.className = "tk-dialog-btn primary";
        okBtn.textContent = "OK";
        okBtn.addEventListener("click", () => closeDialog(true));

        dialogActions.append(okBtn);
        dialogOverlay.classList.remove("hidden");
        okBtn.focus();
      }
    });
  }

  // ==================== NAVIGATION ====================
  const views = {
    main: document.getElementById("view-main"),
    registration: document.getElementById("view-registration"),
    checkout: document.getElementById("view-checkout"),
    manage: document.getElementById("view-manage"),
    history: document.getElementById("view-history"),
  };

  function navigateTo(viewName) {
    Object.entries(views).forEach(([name, el]) => {
      el.classList.toggle("active", name === viewName);
    });

    if (viewName === "checkout") {
      selectedCheckoutId = null;
      clearCheckoutInputs();
      renderCheckoutTable();
    } else if (viewName === "manage") {
      selectedManageId = null;
      renderManageTable();
    } else if (viewName === "history") {
      selectedHistoryId = null;
      document.getElementById("history-search-input").value = "";
      renderHistoryTable(historyRecords);
    }

    window.scrollTo(0, 0);
  }

  document.querySelectorAll("[data-nav]").forEach((btn) => {
    btn.addEventListener("click", () => {
      navigateTo(btn.getAttribute("data-nav"));
    });
  });

  document.getElementById("btn-home").addEventListener("click", () => {
    showMessageBox({
      title: "Home",
      message: "This is the Home Page of Easy Hotel Management System",
      type: "info",
    });
  });

  // ==================== REGISTRATION PAGE ====================
  function populateTimeDropdowns() {
    const hourIds = ["reg-checkin-hour", "reg-checkout-hour"];
    const minIds = ["reg-checkin-minute", "reg-checkout-minute"];

    hourIds.forEach((id) => {
      const sel = document.getElementById(id);
      sel.innerHTML = "";
      for (let h = 1; h <= 12; h++) {
        const val = String(h).padStart(2, "0");
        const opt = document.createElement("option");
        opt.value = val;
        opt.textContent = val;
        sel.appendChild(opt);
      }
    });

    minIds.forEach((id) => {
      const sel = document.getElementById(id);
      sel.innerHTML = "";
      for (let m = 0; m < 60; m += 5) {
        const val = String(m).padStart(2, "0");
        const opt = document.createElement("option");
        opt.value = val;
        opt.textContent = val;
        sel.appendChild(opt);
      }
    });

    // Set sensible default dates (today & tomorrow)
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    document.getElementById("reg-checkin-date").value = formatDate(today);
    document.getElementById("reg-checkout-date").value = formatDate(tomorrow);
  }

  function formatDate(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function formatTimeNow(d) {
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    const ss = String(d.getSeconds()).padStart(2, "0");
    return `${hh}:${mm}:${ss}`;
  }

  const regForm = document.getElementById("registration-form");
  regForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("reg-name").value.trim();
    const mobile = document.getElementById("reg-mobile").value.trim();
    const address = document.getElementById("reg-address").value.trim();
    const idProof = document.getElementById("reg-id").value.trim();
    const price = document.getElementById("reg-price").value.trim();
    const nationality = document.getElementById("reg-nationality").value;
    const gender = document.getElementById("reg-gender").value;
    const bed = document.getElementById("reg-bed").value;
    const roomType = document.getElementById("reg-room-type").value;
    const roomNo = document.getElementById("reg-room-no").value;
    const checkinDate = document.getElementById("reg-checkin-date").value;
    const checkoutDate = document.getElementById("reg-checkout-date").value;
    const checkinTime = `${document.getElementById("reg-checkin-hour").value}:${document.getElementById("reg-checkin-minute").value} ${document.getElementById("reg-checkin-ampm").value}`;
    const checkoutTime = `${document.getElementById("reg-checkout-hour").value}:${document.getElementById("reg-checkout-minute").value} ${document.getElementById("reg-checkout-ampm").value}`;

    if (
      !name ||
      !mobile ||
      !address ||
      !idProof ||
      !price ||
      !nationality ||
      !gender ||
      !bed ||
      !roomType ||
      !roomNo ||
      !checkinDate ||
      !checkoutDate
    ) {
      await showMessageBox({
        title: "Incomplete",
        message: "Please fill in all required fields before booking.",
        type: "warning",
      });
      return;
    }

    const confirmed = await showMessageBox({
      title: "Confirm Booking",
      message: "Are you sure you want to confirm?",
      type: "question",
      confirm: true,
    });

    if (!confirmed) return;

    const newRecord = {
      id: "rec-" + Date.now(),
      name,
      mobile,
      address,
      idProof,
      price,
      nationality,
      gender,
      bed,
      roomType,
      roomNo,
      checkinDate,
      checkoutDate,
      checkinTime,
      checkoutTime,
    };

    activeBookings.push(newRecord);
    historyRecords.push({ ...newRecord });
    saveState();

    // Reset text inputs while keeping date defaults
    document.getElementById("reg-name").value = "";
    document.getElementById("reg-mobile").value = "";
    document.getElementById("reg-address").value = "";
    document.getElementById("reg-id").value = "";
    document.getElementById("reg-price").value = "";

    await showMessageBox({
      title: "Confirmed",
      message: "Booking has been confirmed!",
      type: "info",
    });
  });

  // ==================== TABLE RENDER HELPER ====================
  function renderTableBody(tbody, records, selectedId, onSelect) {
    tbody.innerHTML = "";
    if (!records.length) {
      const tr = document.createElement("tr");
      tr.className = "empty-row";
      const td = document.createElement("td");
      td.colSpan = COLUMNS.length;
      td.textContent = "No records to display.";
      tr.appendChild(td);
      tbody.appendChild(tr);
      return;
    }

    records.forEach((rec) => {
      const tr = document.createElement("tr");
      if (rec.id === selectedId) tr.classList.add("selected");

      COLUMNS.forEach((col) => {
        const td = document.createElement("td");
        td.textContent = rec[col.key] ?? "";
        tr.appendChild(td);
      });

      tr.addEventListener("click", () => onSelect(rec));
      tbody.appendChild(tr);
    });
  }

  // ==================== CHECK OUT PAGE ====================
  const coNameInput = document.getElementById("co-name");
  const coRoomInput = document.getElementById("co-room");
  const coDateInput = document.getElementById("co-date");
  const coTimeInput = document.getElementById("co-time");
  const checkoutTbody = document.getElementById("checkout-tbody");

  function clearCheckoutInputs() {
    coNameInput.value = "";
    coRoomInput.value = "";
    coDateInput.value = "";
    coTimeInput.value = "";
  }

  function renderCheckoutTable() {
    renderTableBody(checkoutTbody, activeBookings, selectedCheckoutId, (rec) => {
      selectedCheckoutId = rec.id;
      coNameInput.value = rec.name;
      coRoomInput.value = rec.roomNo;
      const now = new Date();
      coDateInput.value = formatDate(now);
      coTimeInput.value = formatTimeNow(now);
      renderCheckoutTable();
    });
  }

  document.getElementById("btn-confirm-checkout").addEventListener("click", async () => {
    if (!selectedCheckoutId) {
      await showMessageBox({
        title: "Warning",
        message: "Please select a record to check out.",
        type: "warning",
      });
      return;
    }

    const confirmed = await showMessageBox({
      title: "Confirmation",
      message: "Are you sure you want to check out?",
      type: "question",
      confirm: true,
    });

    if (!confirmed) {
      await showMessageBox({
        title: "Cancelled",
        message: "Check out cancelled.",
        type: "info",
      });
      return;
    }

    // Update history record with actual checkout date & time
    const histRec = historyRecords.find((r) => r.id === selectedCheckoutId);
    if (histRec) {
      if (coDateInput.value.trim()) histRec.checkoutDate = coDateInput.value.trim();
      if (coTimeInput.value.trim()) histRec.checkoutTime = coTimeInput.value.trim();
    }

    activeBookings = activeBookings.filter((r) => r.id !== selectedCheckoutId);
    selectedCheckoutId = null;
    saveState();
    clearCheckoutInputs();
    renderCheckoutTable();

    await showMessageBox({
      title: "Success",
      message: "Checked out successfully.",
      type: "info",
    });
  });

  // ==================== MANAGE PAGE ====================
  const manageTbody = document.getElementById("manage-tbody");
  const editModalOverlay = document.getElementById("edit-modal-overlay");
  const editForm = document.getElementById("edit-form");
  const editFormFields = document.getElementById("edit-form-fields");
  const editModalClose = document.getElementById("edit-modal-close");

  function renderManageTable() {
    renderTableBody(manageTbody, activeBookings, selectedManageId, (rec) => {
      selectedManageId = rec.id;
      renderManageTable();
    });
  }

  function closeEditModal() {
    editModalOverlay.classList.add("hidden");
    editingRecordId = null;
  }

  editModalClose.addEventListener("click", closeEditModal);
  editModalOverlay.addEventListener("click", (e) => {
    if (e.target === editModalOverlay) closeEditModal();
  });

  document.getElementById("btn-manage-edit").addEventListener("click", async () => {
    if (!selectedManageId) {
      await showMessageBox({
        title: "Warning",
        message: "Please select a row to edit.",
        type: "warning",
      });
      return;
    }

    const record = activeBookings.find((r) => r.id === selectedManageId);
    if (!record) return;

    editingRecordId = record.id;
    editFormFields.innerHTML = "";

    COLUMNS.forEach((col) => {
      const lbl = document.createElement("label");
      lbl.setAttribute("for", "edit-field-" + col.key);
      lbl.textContent = col.upper;

      const input = document.createElement("input");
      input.type = "text";
      input.id = "edit-field-" + col.key;
      input.name = col.key;
      input.value = record[col.key] ?? "";

      editFormFields.append(lbl, input);
    });

    editModalOverlay.classList.remove("hidden");
  });

  editForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!editingRecordId) return;

    const updated = {};
    COLUMNS.forEach((col) => {
      const input = document.getElementById("edit-field-" + col.key);
      updated[col.key] = input ? input.value.trim() : "";
    });

    const activeIdx = activeBookings.findIndex((r) => r.id === editingRecordId);
    if (activeIdx !== -1) {
      activeBookings[activeIdx] = { ...activeBookings[activeIdx], ...updated };
    }

    const histIdx = historyRecords.findIndex((r) => r.id === editingRecordId);
    if (histIdx !== -1) {
      historyRecords[histIdx] = { ...historyRecords[histIdx], ...updated };
    }

    saveState();
    closeEditModal();
    renderManageTable();
  });

  document.getElementById("btn-manage-delete").addEventListener("click", async () => {
    if (!selectedManageId) {
      await showMessageBox({
        title: "Warning",
        message: "Please select a row to delete.",
        type: "warning",
      });
      return;
    }

    const confirmed = await showMessageBox({
      title: "Confirm Delete",
      message: "Are you sure you want to delete this record?",
      type: "question",
      confirm: true,
    });

    if (!confirmed) return;

    activeBookings = activeBookings.filter((r) => r.id !== selectedManageId);
    historyRecords = historyRecords.filter((r) => r.id !== selectedManageId);
    selectedManageId = null;
    saveState();
    renderManageTable();
  });

  // ==================== HISTORY PAGE ====================
  const historyTbody = document.getElementById("history-tbody");
  const historySearchBy = document.getElementById("history-search-by");
  const historySearchInput = document.getElementById("history-search-input");

  function renderHistoryTable(records) {
    renderTableBody(historyTbody, records, selectedHistoryId, (rec) => {
      selectedHistoryId = rec.id;
      renderHistoryTable(records);
    });
  }

  function runHistorySearch() {
    const field = historySearchBy.value;
    const query = historySearchInput.value.trim().toLowerCase();
    if (!query) {
      renderHistoryTable(historyRecords);
      return;
    }

    const filtered = historyRecords.filter((rec) =>
      String(rec[field] ?? "").toLowerCase().includes(query)
    );
    renderHistoryTable(filtered);
  }

  document.getElementById("btn-history-search").addEventListener("click", runHistorySearch);
  historySearchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      runHistorySearch();
    }
  });

  document.getElementById("btn-history-show-all").addEventListener("click", () => {
    historySearchInput.value = "";
    renderHistoryTable(historyRecords);
  });

  // ==================== INIT ====================
  populateTimeDropdowns();
  renderCheckoutTable();
  renderManageTable();
  renderHistoryTable(historyRecords);
})();
