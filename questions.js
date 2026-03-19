syncToLocalStorage()
const aTrigger = document.querySelector("#assessment-trigger");
const sTrigger = document.querySelector("#subject-trigger");
const dTrigger = document.querySelector("#domains-trigger");
const applyBtn = document.querySelector(".apply-btn");

const aPopup = document.querySelector("#assessment-popup");
const sPopup = document.querySelector("#subject-popup");
const dPopup = document.querySelector("#domains-popup");

let selectedAssessment = "";
let selectedSubject = "";
let selectedDomains = [];

function closeAll(){
  [aPopup, sPopup, dPopup].forEach((p) => (p.style.display = "none"))}

function updateApplyButton() {
  const count = selectedDomains.length;
  applyBtn.textContent = `Apply Filter (${count} domain${count === 1 ? "" : "s"} selected)`;

  if (count > 0) {
    applyBtn.disabled = false;
    applyBtn.style.backgroundColor = "var(--primary-blue)"; 
    applyBtn.style.color = "white";
    applyBtn.style.cursor = "pointer";
  } else {
    applyBtn.disabled = true;
    applyBtn.style.backgroundColor = "#f1f5f9";
    applyBtn.style.color = "#94a3b8";
    applyBtn.style.cursor = "not-allowed";
  }
}

aTrigger.addEventListener("click", (e) => {
  e.stopPropagation();
  closeAll();
  aPopup.style.display = "block";
});

aPopup.querySelectorAll(".domain-item").forEach((item) => {
  item.addEventListener("click", () => {
    selectedAssessment = item.dataset.value;
    aTrigger.textContent = selectedAssessment;
    aTrigger.style.color = "#1e293b";

    sTrigger.classList.remove("disabled");
    sTrigger.textContent = "Select Subject";
    dTrigger.classList.add("disabled");
    dTrigger.textContent = "Select Subject First...";
    selectedDomains = [];
    updateApplyButton();
    closeAll();
  });
});

sTrigger.addEventListener("click", (e) => {
  if (sTrigger.classList.contains("disabled")) return;
  e.stopPropagation();
  closeAll();
  sPopup.style.display = "block";
});

sPopup.querySelectorAll(".domain-item").forEach((item) => {
  item.addEventListener("click", () => {
    selectedSubject = item.dataset.value;
    sTrigger.textContent = selectedSubject;
    sTrigger.style.color = "#1e293b";

    dTrigger.classList.remove("disabled");
    dTrigger.textContent = "Select Domains...";
    buildDomains(selectedSubject);
    updateApplyButton();
    closeAll();
  });
});

function buildDomains(sub) {
  const container = document.querySelector("#options-container");
  container.innerHTML = "";
  selectedDomains = [];

  const domainData = {
    Maths: [
      "Algebra",
      "Advanced Math",
      "Problem-Solving and Data Analysis",
      "Geometry and Trigonometry",
    ],
    "Reading & Writing": [
      "Information and Ideas",
      "Craft and Structure",
      "Expression of Ideas",
      "Standard English Conventions",
    ],
  };

  const options = domainData[sub];

  options.forEach((d) => {
    const div = document.createElement("div");
    div.className = "domain-item";
    div.textContent = d;

    div.addEventListener('click', (e) => {
      e.stopPropagation();
      div.classList.toggle("active-choice");

      if (selectedDomains.includes(d)) {
        selectedDomains = selectedDomains.filter((x) => x !== d);
      } else {
        selectedDomains.push(d);
      }

      dTrigger.textContent =
        selectedDomains.length > 0
          ? `${selectedDomains.length} selected`
          : "Select Domains...";

      updateApplyButton();
    });
    container.appendChild(div);
  })
}

dTrigger.addEventListener("click", (e) => {
  if (dTrigger.classList.contains("disabled")) return;
  e.stopPropagation();
  closeAll();
  dPopup.style.display = "block";
});

document.addEventListener("click", closeAll);

function syncToLocalStorage() {
    if (!localStorage.getItem('sat_english')) {
        localStorage.setItem('sat_english', JSON.stringify(english_data));
        console.log("English data cached to LocalStorage");
    }
    
    if (!localStorage.getItem('sat_math')) {
        localStorage.setItem('sat_math', JSON.stringify(math_data));
        console.log("Math data cached to LocalStorage");
    }
};
applyBtn.addEventListener('click', () => {
    if (!Clerk.user) {
        alert("Please log in to view the Question Bank and apply filters.");
      
        Clerk.openSignIn(); 
        return; 
    }

    const storageKey = (selectedSubject === "Maths") ? 'sat_math' : 'sat_english';
    const rawData = localStorage.getItem(storageKey);

    if (!rawData) {
        alert("Data not found in LocalStorage! Please refresh the page.");
        return;
    }

    const allQuestions = JSON.parse(rawData);

    const filteredResults = allQuestions.filter(q => {
        return selectedDomains.includes(q.domain);
    });

    sessionStorage.setItem('filtered_results', JSON.stringify(filteredResults));
    window.location.href = 'results.html';
});