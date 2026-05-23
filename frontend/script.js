
const form = document.getElementById("studentForm");
const studentData = document.getElementById("studentData");
const API = "http://localhost:3000/students";


let allStudents = [];


const navLinks = document.querySelectorAll(".nav-link");
const tabContents = document.querySelectorAll(".tab-content");

function switchTab(targetId) {
 
  navLinks.forEach((link) => {
    if (link.getAttribute("data-target") === targetId) {
      link.classList.add("active");
    } else {
      link.classList.remove("active");
    }
  });

  
  tabContents.forEach((section) => {
    if (section.id === targetId) {
      section.classList.add("active");
    } else {
      section.classList.remove("active");
    }
  });


  if (targetId === "list-section") {
    const searchBar = document.getElementById("searchBar");
    if (searchBar) {
      searchBar.value = "";
      renderStudents(allStudents);
    }
  }
}


navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    const targetId = link.getAttribute("data-target");
    switchTab(targetId);
  });
});


window.switchTab = switchTab;


function updateDashboardMetrics() {
  const countTotal = document.getElementById("count-total");
  const countCourses = document.getElementById("count-courses");
  
  if (countTotal) {
    countTotal.textContent = allStudents.length;
  }
  if (countCourses) {
    const courses = new Set(allStudents.map(s => s.course ? s.course.trim().toLowerCase() : "").filter(Boolean));
    countCourses.textContent = courses.size;
  }
}


function renderStudents(studentsList) {
  studentData.innerHTML = "";
  

  const emptyState = document.getElementById("empty-state");
  const modernTable = document.querySelector(".modern-table");
  
  if (studentsList.length === 0) {
    if (emptyState) emptyState.classList.remove("hidden");
    if (modernTable) modernTable.style.display = "none";
    return;
  } else {
    if (emptyState) emptyState.classList.add("hidden");
    if (modernTable) modernTable.style.display = "table";
  }

  studentsList.forEach((student) => {
    studentData.innerHTML += `
      <tr>
        <td class="student-name-cell">${escapeHTML(student.name)}</td>
        <td><span class="roll-badge">${escapeHTML(student.rollno.toString())}</span></td>
        <td><span class="course-badge">${escapeHTML(student.course)}</span></td>
        <td class="action-column">
          <div class="action-buttons">
            <button class="btn-edit" onclick="editStudent('${student._id}')" title="Edit Student">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
            </button>
            <button class="btn-delete" onclick="deleteStudent('${student._id}')" title="Delete Student">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
            </button>
          </div>
        </td>
      </tr>
    `;
  });
}


function escapeHTML(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}


function showToast(message, type = "success") {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  
 
  let icon = "";
  if (type === "success") {
    icon = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;
  } else if (type === "info") {
    icon = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0ea5e9" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`;
  } else {
    icon = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f43f5e" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" x2="9" y1="9" y2="15"/><line x1="9" x2="15" y1="9" y2="15"/></svg>`;
  }

  toast.innerHTML = `
    ${icon}
    <span class="toast-msg">${message}</span>
  `;

  container.appendChild(toast);

 
  setTimeout(() => {
    toast.classList.add("show");
  }, 10);

 
  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => {
      toast.remove();
    }, 400);
  }, 3500);
}


const searchBar = document.getElementById("searchBar");
if (searchBar) {
  searchBar.addEventListener("input", (e) => {
    const query = e.target.value.toLowerCase().trim();
    if (!query) {
      renderStudents(allStudents);
      return;
    }

    const filtered = allStudents.filter(
      (student) =>
        student.name.toLowerCase().includes(query) ||
        student.rollno.toString().toLowerCase().includes(query) ||
        student.course.toLowerCase().includes(query)
    );
    renderStudents(filtered);
  });
}


let isEditMode = false;
let editStudentId = null;

const cancelBtn = document.getElementById("cancelBtn");
const submitBtn = document.getElementById("submitBtn");
const submitIcon = document.getElementById("submitIcon");
const formTitle = document.getElementById("formTitle");
const formDesc = document.getElementById("formDesc");


function enterEditMode(student) {
  isEditMode = true;
  editStudentId = student._id;


  document.getElementById("name").value = student.name;
  document.getElementById("rollno").value = student.rollno;
  document.getElementById("course").value = student.course;


  if (formTitle) formTitle.textContent = "Edit Student Profile";
  if (formDesc) formDesc.textContent = "Modify student record details and click Save Changes.";
  
  if (submitBtn) {
    submitBtn.querySelector("span").textContent = "Save Changes";
  }
  
  if (submitIcon) {
    submitIcon.innerHTML = `<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>`;
  }
  
  if (cancelBtn) {
    cancelBtn.classList.remove("hidden");
  }

  
  switchTab("add-section");
}


function exitEditMode() {
  isEditMode = false;
  editStudentId = null;
  
  if (form) form.reset();


  if (formTitle) formTitle.textContent = "Add New Student";
  if (formDesc) formDesc.textContent = "Please enter the required information to create a new student record.";
  
  if (submitBtn) {
    submitBtn.querySelector("span").textContent = "Add Student Record";
  }
  
  if (submitIcon) {
    submitIcon.innerHTML = `<line x1="12" x2="12" y1="5" y2="19"/><line x1="5" x2="19" y1="12" y2="12"/>`;
  }
  
  if (cancelBtn) {
    cancelBtn.classList.add("hidden");
  }
}

if (cancelBtn) {
  cancelBtn.addEventListener("click", () => {
    exitEditMode();
    switchTab("list-section");
  });
}

async function getStudents() {
  try {
    const response = await fetch(API);
    if (!response.ok) {
      throw new Error(`Server returned status: ${response.status}`);
    }
    const data = await response.json();
    allStudents = data; 
    renderStudents(allStudents);
    updateDashboardMetrics();
  } catch (error) {
    console.error("Error fetching students:", error);
    showToast("Could not connect to the database. Please ensure the backend is running.", "danger");
    renderStudents([]);
    updateDashboardMetrics();
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const nameVal = document.getElementById("name").value.trim();
  const rollVal = document.getElementById("rollno").value.trim();
  const courseVal = document.getElementById("course").value.trim();

  if (!nameVal || !rollVal || !courseVal) {
    showToast("Please enter all required student details.", "danger");
    return;
  }

  const student = {
    name: nameVal,
    rollno: parseInt(rollVal, 10),
    course: courseVal
  };

  try {
    const url = isEditMode ? `${API}/update/${editStudentId}` : `${API}/add`;
    const method = isEditMode ? "PUT" : "POST";

    const response = await fetch(url, {
      method: method,
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(student)
    });

    if (!response.ok) {
      throw new Error(`Failed to save record. Status: ${response.status}`);
    }
    
    const successMsg = isEditMode 
      ? "Student record updated successfully!" 
      : "Student registered successfully!";
      
    exitEditMode();
    showToast(successMsg, "success");
    

    await getStudents();
    

    setTimeout(() => {
      switchTab("list-section");
    }, 300);
  } catch (error) {
    console.error("Error saving student:", error);
    const errorMsg = isEditMode 
      ? "Failed to update student record. Please verify the backend API."
      : "Failed to register student record. Please verify the backend API.";
    showToast(errorMsg, "danger");
  }
});

async function deleteStudent(id) {

  if (confirm("Are you sure you want to remove this student record?")) {
    try {
      const response = await fetch(`${API}/delete/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error(`Failed to delete record. Status: ${response.status}`);
      }

      showToast("Student record deleted successfully!", "danger");
      
      
      await getStudents();
    } catch (error) {
      console.error("Error deleting student:", error);
      showToast("Failed to delete student. Please verify the backend API.", "danger");
    }
  }
}

function editStudent(id) {
  const student = allStudents.find((s) => s._id === id);
  if (student) {
    enterEditMode(student);
  } else {
    showToast("Student record not found.", "danger");
  }
}


getStudents();