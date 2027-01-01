let allProjects = []
let activeProject = null;
let ticketId = 1;
let editingTicketId = null;

// create
function createProject(name) {
    let newProject = {
        name,
        tickites: []
    };

    allProjects.push(newProject);
    return newProject;
}

// validate input
function validateInput(input, skipProject = null) {

    if (input === "") {
        return "Project name is required";
    }

    if (input.length < 3 || input.length > 30) {
        return "Name must be 3–30 characters";
    }

    if (allProjects.some((p) => p !== skipProject && p.name.toLowerCase() === input.toLowerCase())) {
        return "A project with this name already exists";
    }

    return "";
}

function validateTicket(title, description, priority) {
    if (activeProject === null) {
        return "Select a project first";
    }
    if (title.length < 3 || title.length > 60) {
        return "Title must be 3-60 characters";
    }
    if (description.length < 5 || description.length > 300) {
        return "Description must be 5-300 characters";
    }
    if (!["high", "medium", "low"].includes(priority)) {
        return "Choose a valid priority";
    }
    return "";
}

function saveData() {
    const data = { allProjects: allProjects, ticketId: ticketId };
    localStorage.setItem("taskManagerData", JSON.stringify(data));
}

function loadData() {
    const saved = localStorage.getItem("taskManagerData");
    if (saved === null) return;

    const data = JSON.parse(saved);
    allProjects = data.allProjects;
    ticketId = data.ticketId;

    allProjects.forEach((p) => {
        renderProjects(p.name, p);
    });
}

// dom
let projectList = document.querySelector(".projects");
let projectError = document.querySelector(".project-error");
let projectNameInput = document.querySelector(".project-name");
let createProjectBtn = document.querySelector(".create-project");
let activeProjectName = document.querySelector(".active-project-name");
let ticketList = document.querySelector(".tickets");
let ticketCount = document.querySelector(".ticket-count");
let emptyState = document.querySelector(".empty-state");

let createTicketModalFlag = false;
let createTicketModal = document.querySelector(".create-ticket-modal");
let closeModalBtn = document.querySelector(".close-modal-btn");
let openModalBtn = document.querySelector(".open-modal-btn");
let ticketInfo = document.querySelector(".ticket-input-form");
let createTicketBtn = document.querySelector(".create-ticket");

let ticketError = document.querySelector(".ticket-error");
let modalHeading = document.querySelector("#modal-heading");
let renameProjectBtn = document.querySelector(".rename-project-btn");
let deleteProjectBtn = document.querySelector(".delete-project-btn");
let searchInput = document.querySelector(".search-input");
let priorityFilter = document.querySelector(".priority-filter");

// create a project node
function createProjectNode(name) {
    let projectNode = document.createElement("li");
    let projectButton = document.createElement("button");
    projectButton.type = "button";
    projectButton.innerText = name;
    projectButton.setAttribute("aria-pressed", "false");
    projectNode.appendChild(projectButton);
    return projectNode;
}

// render projects
function renderProjects(name, project) {
    let projectNode = createProjectNode(name);
    projectList.appendChild(projectNode);

    projectNode.addEventListener("click", () => {
        selectProject(project, projectNode);
    });
}

createProjectBtn.addEventListener("click", () => {
    let projectName = projectNameInput.value.trim();

    const error = validateInput(projectName);
    if (error !== "") {
        projectError.innerText = error;
        return;
    }

    projectError.innerText = "";

    let newProject = createProject(projectName);
    console.log(allProjects);
    renderProjects(projectName, newProject);
    saveData();
    projectNameInput.value = "";
});

// select the active project
function selectProject(project, projectNode) {
    activeProject = project;
    activeProjectName.innerText = activeProject.name;
    openModalBtn.disabled = false;
    renameProjectBtn.disabled = false;
    deleteProjectBtn.disabled = false;

    let allProjectNodes = document.querySelectorAll(".projects li");
    allProjectNodes.forEach((node) => {
        node.classList.remove("active-project");
        node.querySelector("button").setAttribute("aria-pressed", "false");
    });

    projectNode.classList.add("active-project");
    projectNode.querySelector("button").setAttribute("aria-pressed", "true");
    searchInput.value = "";
    priorityFilter.value = "all";
    searchInput.disabled = false;
    priorityFilter.disabled = false;
    renderTickets();
}

// open and close modal
function openModal() {
    if (activeProject === null) return;
    createTicketModal.classList.remove("close-modal");
    createTicketModalFlag = true;
    ticketInfo.querySelector("[name='title']").focus();
}

function closeModal() {
    createTicketModal.classList.add("close-modal");
    createTicketModalFlag = false;
    ticketInfo.reset();
    openModalBtn.focus();
    ticketError.innerText = "";
    editingTicketId = null;
    modalHeading.innerText = "Create ticket";
    createTicketBtn.innerText = "Create ticket";
}

openModalBtn.addEventListener("click", () => {
    openModal();
});

closeModalBtn.addEventListener("click", () => {
    closeModal();
});

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && createTicketModalFlag) {
        closeModal();
    }
});

searchInput.addEventListener("input", () => renderTickets());
priorityFilter.addEventListener("change", () => renderTickets());

renameProjectBtn.addEventListener("click", () => {
    const input = prompt("New project name:", activeProject.name);
    if (input === null) return;

    const newName = input.trim();
    const error = validateInput(newName, activeProject);
    if (error !== "") {
        alert(error);
        return;
    }

    activeProject.name = newName;
    activeProjectName.innerText = newName;
    document.querySelector(".active-project button").innerText = newName;
    saveData();
});

deleteProjectBtn.addEventListener("click", () => {
    const ok = confirm(`Delete "${activeProject.name}"? All its tickets will also be deleted.`);
    if (ok === false) return;

    allProjects = allProjects.filter((p) => p !== activeProject);
    document.querySelector(".active-project").remove();
    activeProject = null;
    saveData();

    // workspace ko shuru jaisa karo
    activeProjectName.innerText = "Select a project";
    ticketCount.innerText = "No active project";
    ticketList.innerHTML = "";
    emptyState.innerText = "Create or select a project to view its tickets.";
    emptyState.hidden = false;
    openModalBtn.disabled = true;
    renameProjectBtn.disabled = true;
    deleteProjectBtn.disabled = true;
    searchInput.value = "";
    priorityFilter.value = "all";
    searchInput.disabled = true;
    priorityFilter.disabled = true;
});

// create ticket inside active project
function createTicket(ticketData) {
    if (activeProject === null) return;

    let newTicket = {
        id: ticketId,
        title: ticketData.title,
        description: ticketData.description,
        priority: ticketData.priority,
        completed: false
    };

    ticketId++;
    activeProject.tickites.push(newTicket);
}

ticketInfo.addEventListener("submit", (e) => {
    e.preventDefault();
    if (activeProject === null) return;

    const formData = new FormData(ticketInfo);
    const ticketData = Object.fromEntries(formData);
    ticketData.title = ticketData.title.trim();
    ticketData.description = ticketData.description.trim();

    const error = validateTicket(ticketData.title, ticketData.description, ticketData.priority);
    if (error !== "") {
        ticketError.innerText = error;
        return;
    }

    ticketError.innerText = "";
    if (editingTicketId !== null) {
        const ticket = activeProject.tickites.find((t) => t.id === editingTicketId);
        ticket.title = ticketData.title;
        ticket.description = ticketData.description;
        ticket.priority = ticketData.priority;
    } else {
        createTicket(ticketData);
    }

    console.log(allProjects);
    saveData();
    renderTickets();
    closeModal();
});

// create a ticket node
function createTicketNode(ticket) {
    let ticketNode = document.createElement("div");
    ticketNode.classList.add("ticket-card", "priority-" + ticket.priority);

    // Only static HTML here. Add user input using innerText.
    ticketNode.innerHTML = `
        <div class="ticket-header">
            <span class="ticket-id"></span>
            <span class="ticket-priority"></span>
        </div>
        <h3 class="ticket-title"></h3>
        <p class="ticket-description"></p>
        <label class="ticket-status"><input type="checkbox" class="complete-checkbox"> <span class="status-text"></span></label>
        <div class="ticket-actions">
            <button class="edit-ticket-btn secondary-btn" type="button">Edit</button>
            <button class="delete-ticket-btn" type="button">Delete</button>
        </div>
    `;

    ticketNode.querySelector(".ticket-id").innerText = "Ticket #" + ticket.id;
    ticketNode.querySelector(".ticket-title").innerText = ticket.title;
    ticketNode.querySelector(".ticket-description").innerText = ticket.description;
    ticketNode.querySelector(".ticket-priority").innerText = ticket.priority;

    let checkbox = ticketNode.querySelector(".complete-checkbox");
    checkbox.checked = ticket.completed === true;
    ticketNode.querySelector(".status-text").innerText = ticket.completed ? "Completed" : "Pending";
    if (ticket.completed) {
        ticketNode.classList.add("completed");
    }

    checkbox.addEventListener("change", () => {
        ticket.completed = checkbox.checked;
        saveData();
        renderTickets();
    });

    let editTicketBtn = ticketNode.querySelector(".edit-ticket-btn");
    let deleteTicketBtn = ticketNode.querySelector(".delete-ticket-btn");

    editTicketBtn.addEventListener("click", () => {
        editTicket(ticket.id);
    });

    deleteTicketBtn.addEventListener("click", () => {
        deleteTicket(ticket.id);
    });

    return ticketNode;
}

// render tickets of the active project only
function renderTickets() {
    ticketList.innerHTML = "";
    if (activeProject === null) return;

    const total = activeProject.tickites.length;
    const done = activeProject.tickites.filter((t) => t.completed === true).length;
    const query = searchInput.value.trim().toLowerCase();
    const filterValue = priorityFilter.value;

    const visible = activeProject.tickites.filter((t) => {
        const matchSearch = t.title.toLowerCase().includes(query) || t.description.toLowerCase().includes(query);
        const matchPriority = filterValue === "all" || t.priority === filterValue;
        return matchSearch && matchPriority;
    });

    ticketCount.innerText = `Showing ${visible.length} of ${total} tickets · ${done} of ${total} completed`;

    if (total === 0) {
        emptyState.innerText = "No tickets in this project. Create your first ticket!";
    } else {
        emptyState.innerText = "No matching tickets found";
    }
    emptyState.hidden = visible.length !== 0;

    visible.forEach((ticket) => {
        let ticketNode = createTicketNode(ticket);
        ticketList.appendChild(ticketNode);
    });
}

function editTicket(id) {
    const ticket = activeProject.tickites.find((t) => t.id === id);
    editingTicketId = id;

    ticketInfo.querySelector("[name='title']").value = ticket.title;
    ticketInfo.querySelector("[name='description']").value = ticket.description;
    ticketInfo.querySelector(`[name='priority'][value='${ticket.priority}']`).checked = true;

    modalHeading.innerText = "Edit ticket";
    createTicketBtn.innerText = "Save changes";
    openModal();
}

function deleteTicket(id) {
    const ok = confirm("Delete this ticket?");
    if (ok === false) return;

    activeProject.tickites = activeProject.tickites.filter((t) => t.id !== id);
    saveData();
    renderTickets();
}

loadData();