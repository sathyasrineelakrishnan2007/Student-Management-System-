
const form = document.getElementById("studentForm");
const table = document.getElementById("studentTable");
const searchInput = document.getElementById("searchInput");
const statusText = document.getElementById("status");

let students = [];
let editingId = null;

async function loadStudents() {
    try {
        const response = await fetch("/api/students");
        if (!response.ok) throw new Error("Failed to load students");

        students = await response.json();
        displayStudents(students);
    } catch (error) {
        statusText.textContent = "Unable to connect to the server.";
    }
}

function displayStudents(list) {
    table.innerHTML = "";

    list.forEach(student => {
        const row = document.createElement("tr");

        [
            student.name,
            student.roll,
            student.email,
            student.course,
            student.year
        ].forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actions = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";
        editButton.addEventListener("click", () => editStudent(student));

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.addEventListener("click", () => deleteStudent(student.id));

        actions.append(editButton, deleteButton);
        row.appendChild(actions);
        table.appendChild(row);
    });
}

form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const student = {
        name: document.getElementById("name").value.trim(),
        roll: document.getElementById("roll").value.trim(),
        email: document.getElementById("email").value.trim(),
        course: document.getElementById("course").value.trim(),
        year: Number(document.getElementById("year").value)
    };

    const url = editingId
        ? `/api/students/${editingId}`
        : "/api/students";

    const method = editingId ? "PUT" : "POST";

    try {
        const response = await fetch(url, {
            method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(student)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Operation failed");
        }

        statusText.textContent = result.message;
        resetForm();
        await loadStudents();

    } catch (error) {
        statusText.textContent = error.message;
    }
});

function editStudent(student) {
    document.getElementById("name").value = student.name;
    document.getElementById("roll").value = student.roll;
    document.getElementById("email").value = student.email;
    document.getElementById("course").value = student.course;
    document.getElementById("year").value = student.year;

    editingId = student.id;

    document.getElementById("formTitle").textContent = "Update Student";
    document.getElementById("submitBtn").textContent = "Update Student";
    window.scrollTo({ top: 0, behavior: "smooth" });
}

async function deleteStudent(id) {
    if (!confirm("Are you sure you want to delete this student?")) {
        return;
    }

    try {
        const response = await fetch(`/api/students/${id}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) throw new Error(result.error);

        statusText.textContent = result.message;
        await loadStudents();

    } catch (error) {
        statusText.textContent = error.message;
    }
}

function resetForm() {
    form.reset();
    editingId = null;

    document.getElementById("formTitle").textContent = "Add Student";
    document.getElementById("submitBtn").textContent = "Add Student";
}

searchInput.addEventListener("input", function() {
    const keyword = this.value.toLowerCase();

    const filtered = students.filter(student =>
        student.name.toLowerCase().includes(keyword) ||
        student.roll.toLowerCase().includes(keyword)
    );

    displayStudents(filtered);
});

loadStudents();
