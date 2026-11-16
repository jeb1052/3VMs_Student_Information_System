
// API SERVER ADDRESS
const API_URL = "http://127.0.0.1:5000";

const form = document.getElementById("studentForm");
const table = document.getElementById("studentTable");
const message = document.getElementById("message");

let editingID = null;
let students = [];


// DISPLAY MESSAGES
function showMessage(text, isError = false) {
    message.textContent = text;
    message.style.color = isError ? "red" : "green";
}


// GET: RETRIEVE STUDENTS
async function loadStudents() {

    try {

        const response = await fetch(`${API_URL}/students`);

        if (!response.ok) {
            throw new Error("Failed to retrieve students.");
        }

        students = await response.json();

        displayStudents(students);

    } catch (error) {

        table.innerHTML = `
            <tr>
                <td colspan="6">
                    Cannot connect to API server.
                </td>
            </tr>
        `;

        showMessage(error.message, true);

    }

}


// DISPLAY STUDENTS IN TABLE
function displayStudents(records) {

    table.innerHTML = "";

    if (records.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="6">No student records found.</td>
            </tr>
        `;

        return;
    }

    records.forEach(student => {

        const row = document.createElement("tr");

        [
            student.id_number,
            student.full_name,
            student.email,
            student.course,
            student.section
        ].forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });


        // ACTION BUTTONS
        const actions = document.createElement("td");

        actions.className = "actions";


        // EDIT BUTTON
        const editButton = document.createElement("button");

        editButton.textContent = "Edit";
        editButton.className = "edit";

        editButton.addEventListener("click", () => {
            editStudent(student);
        });


        // DELETE BUTTON
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete";

        deleteButton.addEventListener("click", () => {
            deleteStudent(student.id_number);
        });


        actions.append(editButton, deleteButton);

        row.appendChild(actions);

        table.appendChild(row);

    });

}


// POST: ADD STUDENT
// PUT: UPDATE STUDENT
form.addEventListener("submit", async function(event) {

    event.preventDefault();

    const student = {

        id_number: document.getElementById("id_number").value.trim(),

        full_name: document.getElementById("full_name").value.trim(),

        email: document.getElementById("email").value.trim(),

        course: document.getElementById("course").value.trim(),

        section: document.getElementById("section").value.trim()

    };


    try {

        const url = editingID
            ? `${API_URL}/students/${encodeURIComponent(editingID)}`
            : `${API_URL}/students`;

        const method = editingID ? "PUT" : "POST";


        const response = await fetch(url, {

            method: method,

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(student)

        });


        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Request failed.");
        }


        showMessage(editingID
            ? "Student updated successfully!"
            : "Student added successfully!");


        resetForm();

        loadStudents();

    } catch (error) {

        showMessage(error.message, true);

    }

});


// EDIT STUDENT
function editStudent(student) {

    editingID = student.id_number;

    document.getElementById("id_number").value = student.id_number;

    document.getElementById("id_number").disabled = true;

    document.getElementById("full_name").value = student.full_name;

    document.getElementById("email").value = student.email;

    document.getElementById("course").value = student.course;

    document.getElementById("section").value = student.section;


    document.getElementById("formTitle").textContent = "Edit Student";

    document.getElementById("submitButton").textContent = "Update Student";

    document.getElementById("cancelButton").style.display = "inline-block";


    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


// DELETE STUDENT
async function deleteStudent(idNumber) {

    if (!confirm("Are you sure you want to delete this student?")) {
        return;
    }


    try {

        const response = await fetch(
            `${API_URL}/students/${encodeURIComponent(idNumber)}`,
            {
                method: "DELETE"
            }
        );


        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Delete failed.");
        }


        showMessage("Student deleted successfully!");

        loadStudents();

    } catch (error) {

        showMessage(error.message, true);

    }

}


// RESET FORM
function resetForm() {

    form.reset();

    editingID = null;

    document.getElementById("id_number").disabled = false;

    document.getElementById("formTitle").textContent = "Add Student";

    document.getElementById("submitButton").textContent = "Add Student";

    document.getElementById("cancelButton").style.display = "none";

}


// CANCEL EDITING
document.getElementById("cancelButton").addEventListener("click", resetForm);


// SEARCH STUDENTS
document.getElementById("searchInput").addEventListener("input", function() {

    const keyword = this.value.toLowerCase();

    const filtered = students.filter(student =>

        Object.values(student).some(value =>

            String(value).toLowerCase().includes(keyword)

        )

    );

    displayStudents(filtered);

});


// LOAD STUDENTS WHEN PAGE OPENS
loadStudents();
