let userType = null;

document.addEventListener("DOMContentLoaded", function () {
  const table = new DataTable("#jobs-table", {
    responsive: {
      details: false,
    },
    columnDefs: [{ className: "all", targets: [0, 1, -1] }],
    language: {
      zeroRecords: "Sorry, no jobs are currently posted for this trade",
    },
    order: [],
  });

  table.on("draw", function () {
    table.responsive.recalc();
  });

  function formatDate(value) {
    return new Date(value).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  function setUpTradeOptions() {
    const tradeOptions = document.createElement("select");
    tradeOptions.id = "trade-options";
    tradeOptions.classList.add("dt-layout-cell", "dt-layout-start");

    const trades = [
      { name: "All Trades", value: "all-trades" },
      { name: "Automotive", value: "automotive" },
      { name: "Manufacturing", value: "manufacturing" },
      { name: "Carpentry", value: "carpentry" },
      { name: "Mechatronics", value: "mechatronics" },
      { name: "Welding", value: "welding" },
    ];

    for (const trade of trades) {
      const option = document.createElement("option");
      option.textContent = trade.name;
      option.value = trade.value;
      tradeOptions.append(option);
    }

    const layoutRow = document.querySelector(".dt-layout-row");
    layoutRow.insertBefore(tradeOptions, layoutRow.children[1]);
  }

  // Closes whichever modal is open
  function closeModal() {
    document.querySelectorAll(".modal").forEach((modal) => {
      modal.hidden = true;
    });
  }

  // Job modal (event delegation on the table body)
  const tbody = document.querySelector("#jobs-table tbody");
  tbody.addEventListener("click", function (event) {
    const row = event.target.closest("tr");
    if (!row || !tbody.contains(row)) return;

    const data = row.dataset;

    document.querySelector("#modal-title").textContent = data.title;
    document.querySelector("#modal-company").textContent = data.company;
    document.querySelector("#modal-trade").textContent = data.trade;
    document.querySelector("#modal-location").textContent = data.location;
    document.querySelector("#modal-hours").textContent = data.hours;
    document.querySelector("#modal-internship").textContent = data.internship;
    document.querySelector("#modal-posted").textContent = formatDate(
      data.posted,
    );
    document.querySelector("#modal-expires").textContent = formatDate(
      data.expires,
    );

    document.querySelector("#modal-description").textContent =
      data.description || "No description provided.";

    const applyLink = document.querySelector("#modal-apply");
    const url = data.url || "";
    if (url.startsWith("http://") || url.startsWith("https://")) {
      applyLink.href = url;
      applyLink.hidden = false;
    } else {
      applyLink.hidden = true;
    }

    document.querySelector("#job-modal").hidden = false;
  });

  // Login modal
  if (document.querySelector("#login-btn") != null) {
    document.querySelector("#login-btn").addEventListener("click", function () {
      document.querySelector("#login-form").reset();
      document.querySelector("#login-error").hidden = true;
      document.querySelector("#login-modal").hidden = false;
      document.querySelector("#username").focus();
    });
  }

  document
    .querySelector("#login-form")
    .addEventListener("submit", async function (event) {
      event.preventDefault();

      const response = await fetch("/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: document.querySelector("#username").value,
          password: document.querySelector("#password").value,
        }),
      });

      if (response.ok) {
        location.reload(); // page re-renders with the right buttons
      } else {
        document.querySelector("#login-error").hidden = false;
      }
    });

  // Close buttons
  document
    .querySelectorAll("#modal-close, #login-close")
    .forEach((btn) => btn.addEventListener("click", closeModal));

  // Click on the dark background (but not inside the white box)
  document.querySelectorAll(".modal").forEach((modal) => {
    modal.addEventListener("click", function (event) {
      if (event.target === modal) {
        closeModal();
      }
    });
  });

  // Escape key
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeModal();
    }
  });

  setUpTradeOptions();

  document
    .querySelector("#trade-options")
    .addEventListener("change", function () {
      table
        .column(3)
        .search(this.value === "all-trades" ? "" : this.value)
        .draw();
    });
});
