// Predefined initial array of event objects (includes past & upcoming events)
let events = [
  {
    id: 1,
    name: "Spring Design Workshop",
    date: "2026-03-18",
    description: "Hands-on UI/UX wireframing and prototyping session for beginners."
  },
  {
    id: 2,
    name: "Cloud & DevOps Meetup",
    date: "2026-08-25",
    description: "Community talk covering CI/CD pipelines, containers, and cloud scaling."
  },
  {
    id: 3,
    name: "Annual Tech Summit",
    date: "2026-12-28",
    description: "Keynote talks, live demos, and networking with industry engineers."
  },
  {
    id: 4,
    name: "New Year Product Showcase",
    date: "2027-01-15",
    description: "Preview of upcoming software releases and interactive product walkthroughs."
  }
];

// DOM References
const eventForm = document.getElementById("event-form");
const eventNameInput = document.getElementById("event-name");
const eventDateInput = document.getElementById("event-date");
const eventDescriptionInput = document.getElementById("event-description");
const formWarning = document.getElementById("form-warning");
const searchInput = document.getElementById("search-input");
const eventsContainer = document.getElementById("events-container");
const emptyState = document.getElementById("empty-state");
const currentYearSpan = document.getElementById("current-year");

// Helper: Get today's date in YYYY-MM-DD format (local time)
function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Helper: Check if an event date is strictly in the past
function isPastEvent(dateStr) {
  return dateStr < getTodayDateString();
}

// Helper: Sort events by date in ascending order (earliest first)
function sortEventsByDateAscending(list) {
  return [...list].sort((a, b) => a.date.localeCompare(b.date));
}

// Helper: Show or clear warning message
function setWarningMessage(message) {
  if (!message) {
    formWarning.textContent = "";
    formWarning.classList.remove("visible");
  } else {
    formWarning.textContent = message;
    formWarning.classList.add("visible");
  }
}

// Helper: Format date nicely for display while keeping ISO date searchable
function formatDisplayDate(dateStr) {
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;

  const year = Number(parts[0]);
  const monthIndex = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const dateObj = new Date(year, monthIndex, day);

  if (Number.isNaN(dateObj.getTime())) return dateStr;

  const formatted = dateObj.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric"
  });

  return `${formatted} (${dateStr})`;
}

// Render filtered & sorted events into DOM
function renderEvents() {
  const query = searchInput.value.trim().toLowerCase();
  const sortedEvents = sortEventsByDateAscending(events);

  const filteredEvents = sortedEvents.filter((ev) => {
    const matchesName = ev.name.toLowerCase().includes(query);
    const matchesDate = ev.date.toLowerCase().includes(query);
    return matchesName || matchesDate;
  });

  eventsContainer.innerHTML = "";

  if (filteredEvents.length === 0) {
    emptyState.hidden = false;
    return;
  }

  emptyState.hidden = true;

  filteredEvents.forEach((ev) => {
    const past = isPastEvent(ev.date);

    const card = document.createElement("article");
    card.className = `event-card ${past ? "past" : "upcoming"}`;
    card.setAttribute("data-id", String(ev.id));

    const cardHeader = document.createElement("div");
    cardHeader.className = "event-card-header";

    const titleEl = document.createElement("h3");
    titleEl.className = "event-title";
    titleEl.textContent = ev.name;

    const badgeEl = document.createElement("span");
    badgeEl.className = "event-badge";
    badgeEl.textContent = past ? "Past Event" : "Upcoming";

    cardHeader.appendChild(titleEl);
    cardHeader.appendChild(badgeEl);

    const dateEl = document.createElement("p");
    dateEl.className = "event-date";
    dateEl.textContent = `Date: ${formatDisplayDate(ev.date)}`;

    const descEl = document.createElement("p");
    descEl.className = "event-description";
    descEl.textContent = ev.description;

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn btn-delete";
    deleteBtn.textContent = "Delete";
    deleteBtn.setAttribute("aria-label", `Delete ${ev.name}`);
    deleteBtn.addEventListener("click", () => {
      handleDeleteEvent(ev.id);
    });

    card.appendChild(cardHeader);
    card.appendChild(dateEl);
    card.appendChild(descEl);
    card.appendChild(deleteBtn);

    eventsContainer.appendChild(card);
  });
}

// Handle form submission with validation
function handleAddEvent(e) {
  e.preventDefault();

  const name = eventNameInput.value.trim();
  const date = eventDateInput.value.trim();
  const description = eventDescriptionInput.value.trim();

  if (!name || !date || !description) {
    const missingFields = [];
    if (!name) missingFields.push("Event Name");
    if (!date) missingFields.push("Event Date");
    if (!description) missingFields.push("Event Description");

    setWarningMessage(
      `Please fill in all required fields before adding an event (missing: ${missingFields.join(", ")}).`
    );
    return;
  }

  setWarningMessage("");

  const newEvent = {
    id: Date.now() + Math.floor(Math.random() * 1000),
    name,
    date,
    description
  };

  events.push(newEvent);
  events = sortEventsByDateAscending(events);

  eventForm.reset();
  renderEvents();
}

// Handle deleting an event
function handleDeleteEvent(id) {
  events = events.filter((ev) => ev.id !== id);
  renderEvents();
}

// Initialize footer year and listeners
function initApp() {
  if (currentYearSpan) {
    currentYearSpan.textContent = String(new Date().getFullYear());
  }

  eventForm.addEventListener("submit", handleAddEvent);
  searchInput.addEventListener("input", renderEvents);

  renderEvents();
}

document.addEventListener("DOMContentLoaded", initApp);