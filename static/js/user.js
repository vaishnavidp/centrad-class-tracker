const calendarGrid = document.getElementById("calendar-grid");
const calendarTitle = document.getElementById("calendar-title");
const prevMonthBtn = document.getElementById("prev-month");
const nextMonthBtn = document.getElementById("next-month");
const reportModal = document.getElementById("report-modal");
const reportForm = document.getElementById("report-form");
const selectedDateLabel = document.getElementById("selected-date-label");
const modalDateLabel = document.getElementById("modal-date-label");
const materialsWorking = document.getElementById("materialsWorking");
const materialsIssueLabel = document.getElementById("materialsIssueLabel");
const materialsIssueInput = document.getElementById("materialsIssue");
const printerSelect = document.getElementById("checked3dPrinter");
const printerActivityLabel = document.getElementById("printerActivityLabel");
const printerActivityInput = document.getElementById("printerActivity");
const gradeRowsBody = document.getElementById("grade-rows");
const modeOfWorkSelect = document.getElementById("modeOfWork");
const schoolNameSelect = document.getElementById("schoolName");
const steps = Array.from(document.querySelectorAll(".modal-step"));
const breadcrumbs = Array.from(document.querySelectorAll(".breadcrumb-step"));
const prevStepBtn = document.getElementById("prev-step");
const nextStepBtn = document.getElementById("next-step");
const saveReportBtn = document.getElementById("save-report");
const starStudentList = document.getElementById("star-student-list");
const addStarStudentBtn = document.getElementById("add-star-student");
const metLeadershipSelect = document.getElementById("metLeadership");
const schoolFeedbackWrapper = document.getElementById("schoolFeedbackWrapper");
const schoolFeedbackInput = document.getElementById("schoolFeedback");
const reportLedgerBody = document.getElementById("report-ledger-body");
const reportLedgerEmpty = document.getElementById("report-ledger-empty");
const exportLedgerBtn = document.getElementById("export-ledger");
const ledgerFilterSchool = document.getElementById("ledger-filter-school");
const ledgerFilterClass = document.getElementById("ledger-filter-class");
const ledgerFilterTopic = document.getElementById("ledger-filter-topic");
const ledgerFilterDate = document.getElementById("ledger-filter-date");
const ledgerFilterReset = document.getElementById("ledger-filter-reset");
const addClassroomRowBtn = document.getElementById("add-classroom-row");
const notesInput = document.getElementById("notes-input");
const notesAddBtn = document.getElementById("notes-add");
const notesListEl = document.getElementById("notes-list");
const notesUpdatedEl = document.getElementById("notes-last-updated");
const ledgerPrevBtn = document.getElementById("ledger-prev");
const ledgerNextBtn = document.getElementById("ledger-next");
const ledgerPageIndicator = document.getElementById("ledger-page-indicator");

// Load dropdown options from template (with fallback to defaults)
const sections = window.dropdownOptions?.sections || [
  { value: "sectiona", label: "Section A" },
  { value: "sectionb", label: "Section B" },
  { value: "sectionc", label: "Section C" },
  { value: "sectiond", label: "Section D" },
  { value: "sectione", label: "Section E" }
];

const topics = window.dropdownOptions?.topics || [
  { value: "topic1", label: "STEM Lab Experiment" },
  { value: "topic2", label: "Mathematics Workshop" },
  { value: "topic3", label: "Science Demonstration" },
  { value: "topic4", label: "Coding Exercise" },
  { value: "topic5", label: "Robotics Practice" }
];

const kits = window.dropdownOptions?.kits || [
  { value: "kit1", label: "Kit Alpha" },
  { value: "kit2", label: "Kit Beta" },
  { value: "kit3", label: "Kit Gamma" },
  { value: "kit4", label: "Kit Delta" }
];

const grades = Array.from({ length: 12 }, (_, index) => index + 1);
const schoolNameLookup = window.schoolNameLookup || {
  npsKoramangala: "NPS Koramangala",
  npsHsr: "NPS HSR"
};
const sectionLookup = sections.reduce((accumulator, label, index) => {
  const key = `section${String.fromCharCode(65 + index).toLowerCase()}`;
  accumulator[key] = label;
  return accumulator;
}, {});

const STORAGE_KEY = "centrad-report-ledger";

const today = new Date();
let currentMonth = today.getMonth();
let currentYear = today.getFullYear();
let selectedDateKey = null;
let currentStepIndex = 0;
let starStudentCount = 0;
let reportsByDate = {};
// Load reports asynchronously
loadReports().then(reports => {
  reportsByDate = reports;
  renderReportLedger();
  createCalendar(currentYear, currentMonth);
  renderDashboard();
});
const LEDGER_PAGE_SIZE = 5;
let ledgerPage = 1;
let ledgerSortedKeys = [];
const activeFilters = {
  school: "all",
  class: "all",
  topic: "all",
  dateKey: ""
};
let personalNotes = [];
let personalNotesUpdatedAt = null;

let classroomRowSequence = 0;

function resetClassroomRows(entries = []) {
  gradeRowsBody.innerHTML = "";
  classroomRowSequence = 0;
  if (entries.length) {
    entries.forEach((entry) => addClassroomRow(entry));
  } else {
    addClassroomRow();
  }
}

function addClassroomRow(prefill) {
  classroomRowSequence += 1;
  const row = document.createElement("tr");
  row.dataset.rowId = `classroom-row-${classroomRowSequence}`;

  const gradeSelect = document.createElement("select");
  gradeSelect.className = "classroom-grade";
  gradeSelect.innerHTML =
    `<option value="">Select grade</option>` +
    grades
      .map((grade) => `<option value="${grade}">Grade ${grade}</option>`)
      .join("");

  const sectionSelect = document.createElement("select");
  sectionSelect.innerHTML =
    `<option value="" selected>--</option>` +
    sections
      .map(
        (section) =>
          `<option value="${section.value}">${section.label}</option>`
      )
      .join("");

  const topicSelect = document.createElement("select");
  topicSelect.innerHTML =
    `<option value="" selected>--</option>` +
    topics
      .map((topic) => `<option value="${topic.value}">${topic.label}</option>`)
      .join("");

  const kitSelect = document.createElement("select");
  kitSelect.innerHTML =
    `<option value="" selected>--</option>` +
    kits
      .map((kit) => `<option value="${kit.value}">${kit.label}</option>`)
      .join("");

  const reactionTextarea = document.createElement("textarea");
  reactionTextarea.placeholder = "Observations on engagement, questions, highlights";

  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.className = "classroom-remove-row";
  removeButton.textContent = "Remove";

  const gradeCell = document.createElement("td");
  gradeCell.appendChild(gradeSelect);
  const sectionCell = document.createElement("td");
  sectionCell.appendChild(sectionSelect);
  const topicCell = document.createElement("td");
  topicCell.appendChild(topicSelect);
  const kitCell = document.createElement("td");
  kitCell.appendChild(kitSelect);
  const reactionCell = document.createElement("td");
  reactionCell.appendChild(reactionTextarea);
  const actionCell = document.createElement("td");
  actionCell.appendChild(removeButton);

  row.appendChild(gradeCell);
  row.appendChild(sectionCell);
  row.appendChild(topicCell);
  row.appendChild(kitCell);
  row.appendChild(reactionCell);
  row.appendChild(actionCell);
  gradeRowsBody.appendChild(row);

  const applyFieldNames = (gradeValue) => {
    const hasGrade = Boolean(gradeValue);
    sectionSelect.name = hasGrade ? `grade${gradeValue}Section` : "";
    topicSelect.name = hasGrade ? `grade${gradeValue}Topic` : "";
    kitSelect.name = hasGrade ? `grade${gradeValue}Kit` : "";
    reactionTextarea.name = hasGrade ? `grade${gradeValue}Reaction` : "";
    sectionSelect.disabled = topicSelect.disabled = kitSelect.disabled = reactionTextarea.disabled = !hasGrade;
    if (!hasGrade) {
      sectionSelect.value = "";
      topicSelect.value = "";
      kitSelect.value = "";
      reactionTextarea.value = "";
    }
  };

  gradeSelect.addEventListener("change", (event) => {
    applyFieldNames(event.target.value);
  });

  removeButton.addEventListener("click", () => {
    gradeRowsBody.removeChild(row);
    if (!gradeRowsBody.children.length) {
      addClassroomRow();
    }
  });

  if (prefill && prefill.grade) {
    gradeSelect.value = String(prefill.grade);
    applyFieldNames(prefill.grade);
    sectionSelect.value = prefill.section || "";
    topicSelect.value = prefill.topic || "";
    kitSelect.value = prefill.kit || "";
    reactionTextarea.value = prefill.reaction || "";
  } else {
    applyFieldNames("");
  }
}

function createCalendar(year, month) {
  calendarGrid.innerHTML = "";

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  dayNames.forEach((day) => {
    const nameCell = document.createElement("div");
    nameCell.className = "day-name";
    nameCell.textContent = day;
    calendarGrid.appendChild(nameCell);
  });

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  for (let i = 0; i < firstDay; i += 1) {
    const emptyCell = document.createElement("div");
    emptyCell.className = "day empty";
    calendarGrid.appendChild(emptyCell);
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(year, month, day);
    const dateKey = toDateKey(date);
    const hasReport = Boolean(reportsByDate[dateKey]);
    const dayCell = document.createElement("div");
    dayCell.className = "day";
    dayCell.dataset.dateKey = dateKey;
    dayCell.innerHTML = `
      <span class="day-number">${day}</span>
    `;
    dayCell.setAttribute("role", "button");
    dayCell.setAttribute("tabindex", "0");
    dayCell.setAttribute(
      "aria-label",
      buildDayAriaLabel(date, hasReport)
    );

    if (selectedDateKey === dateKey) {
      dayCell.classList.add("selected");
    }

    if (hasReport) {
      dayCell.classList.add("day--has-report");
    }

    const handleSelection = () => {
      selectedDateKey = dateKey;
      updateSelectedDate(date);
      openModal();
      highlightSelectedDate();
    };

    dayCell.addEventListener("click", handleSelection);
    dayCell.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        handleSelection();
      }
    });

    calendarGrid.appendChild(dayCell);
  }

  calendarTitle.textContent = dateFormatter.format(
    new Date(year, month, 1)
  );
}

function highlightSelectedDate() {
  document.querySelectorAll(".calendar-grid .day").forEach((dayEl) => {
    const dateKey = dayEl.dataset.dateKey;
    const isSelected = Boolean(
      selectedDateKey && dateKey === selectedDateKey
    );
    dayEl.classList.toggle("selected", isSelected);
  });
}

function updateSelectedDate(date) {
  const parts = longDateFormatter.formatToParts(date);
  const lookup = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  const formatted = `${lookup.weekday} ${lookup.day} ${lookup.month}, ${lookup.year}`;
  selectedDateLabel.textContent = formatted;
  const dateKey = toDateKey(date);
  selectedDateLabel.dataset.state = reportsByDate[dateKey] ? "saved" : "empty";
  modalDateLabel.textContent = formatted;
}

function openModal() {
  if (!selectedDateKey) {
    return;
  }

  if (typeof reportModal.showModal === "function") {
    reportForm.reset();
    materialsIssueLabel.classList.add("hidden");
    printerActivityLabel.classList.add("hidden");
    materialsIssueInput.value = "";
    printerActivityInput.value = "";
    toggleSchoolFeedback();
    resetClassroomRows();
    resetStarStudents();
    resetWizard();
    prefillReport(selectedDateKey);
    reportModal.showModal();
  } else {
    alert("Modal dialogs are not supported in this browser.");
  }
}

function closeModal() {
  if (reportModal.open) {
    reportModal.close();
  }
}

function showStep(index) {
  currentStepIndex = index;
  steps.forEach((step, stepIndex) => {
    step.classList.toggle("active", stepIndex === currentStepIndex);
  });
  updateBreadcrumbs();
  updateStepButtons();
}

function updateBreadcrumbs() {
  breadcrumbs.forEach((crumb, crumbIndex) => {
    crumb.classList.toggle("active", crumbIndex === currentStepIndex);
    if (crumbIndex === currentStepIndex) {
      crumb.setAttribute("aria-current", "step");
    } else {
      crumb.removeAttribute("aria-current");
    }
  });
}

function updateStepButtons() {
  if (currentStepIndex === 0) {
    prevStepBtn.classList.add("hidden");
  } else {
    prevStepBtn.classList.remove("hidden");
  }

  if (currentStepIndex === steps.length - 1) {
    nextStepBtn.classList.add("hidden");
    saveReportBtn.classList.remove("hidden");
  } else {
    nextStepBtn.classList.remove("hidden");
    saveReportBtn.classList.add("hidden");
  }
}

function resetWizard() {
  showStep(0);
}

function validateStep(stepIndex) {
  if (stepIndex === 0) {
    if (!modeOfWorkSelect.value) {
      modeOfWorkSelect.reportValidity();
      return false;
    }
    if (!schoolNameSelect.value) {
      schoolNameSelect.reportValidity();
      return false;
    }
  }
  return true;
}

function createStarStudentEntry() {
  starStudentCount += 1;
  const entry = document.createElement("div");
  entry.className = "star-student-entry";
  entry.innerHTML = `
    <input
      type="text"
      name="starStudent${starStudentCount}Name"
      placeholder="Student name"
      required
    />
    <select name="starStudent${starStudentCount}Class" required>
      <option value="" disabled selected>Class</option>
      ${grades
        .map((grade) => `<option value="grade${grade}">Grade ${grade}</option>`)
        .join("")}
    </select>
    <select name="starStudent${starStudentCount}Section" required>
      <option value="" disabled selected>Section</option>
      ${sections
        .map(
          (section, index) =>
            `<option value="section${String.fromCharCode(65 + index).toLowerCase()}">${section}</option>`
        )
        .join("")}
    </select>
    <button type="button" class="remove-star-student" aria-label="Remove student">
      Remove
    </button>
  `;

  const removeButton = entry.querySelector(".remove-star-student");
  removeButton.addEventListener("click", () => {
    if (starStudentList.children.length > 1) {
      starStudentList.removeChild(entry);
    } else {
      entry.querySelectorAll("input, select").forEach((field) => {
        if (field.tagName === "SELECT") {
          field.selectedIndex = 0;
        } else {
          field.value = "";
        }
      });
    }
  });

  return entry;
}

function addStarStudentEntry() {
  const entry = createStarStudentEntry();
  starStudentList.appendChild(entry);
}

function resetStarStudents() {
  starStudentList.innerHTML = "";
  starStudentCount = 0;
  addStarStudentEntry();
}

function toggleSchoolFeedback() {
  if (metLeadershipSelect.value === "yes") {
    schoolFeedbackWrapper.classList.remove("hidden");
  } else {
    schoolFeedbackWrapper.classList.add("hidden");
    schoolFeedbackInput.value = "";
  }
}

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  month: "long",
  year: "numeric"
});

const longDateFormatter = new Intl.DateTimeFormat("en-IN", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric"
});

const timeFormatter = new Intl.DateTimeFormat("en-IN", {
  hour: "numeric",
  minute: "2-digit"
});

function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDateKey(dateKey) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function buildDayAriaLabel(date, hasReport) {
  const formattedDate = longDateFormatter.format(date);
  if (hasReport) {
    return `${formattedDate}. Report saved.`;
  }
  return `${formattedDate}. No report saved yet.`;
}

// Convert database report format to frontend format
function convertDbReportToFrontend(dbReport) {
  const dateKey = dbReport.report_date;
  const fields = {
    modeOfWork: dbReport.mode_of_work || '',
    schoolName: dbReport.school_name || '',
    generalNotes: dbReport.general_notes || '',
    teacherTrainingSummary: dbReport.teacher_training_summary || '',
    mentorStudentSummary: dbReport.mentor_student_summary || '',
    otherExtension: dbReport.other_extension || '',
    metLeadership: dbReport.met_leadership || 'no',
    schoolFeedback: dbReport.school_feedback || '',
    materialsWorking: dbReport.materials_working || 'yes',
    materialsIssue: dbReport.materials_issue || '',
    checked3dPrinter: dbReport.checked_3d_printer || 'no',
    printerActivity: dbReport.printer_activity || '',
    additionalFeedback: dbReport.additional_feedback || '',
    // Add user information for admin view
    userName: dbReport.user__first_name && dbReport.user__last_name 
      ? `${dbReport.user__first_name} ${dbReport.user__last_name}` 
      : dbReport.user__username || '',
    userId: dbReport.user_id || null
  };
  
  // Convert sessions - database stores raw values which match frontend format
  if (dbReport.sessions && dbReport.sessions.length > 0) {
    dbReport.sessions.forEach(session => {
      if (session.grade) {
        fields[`grade${session.grade}Section`] = session.section || '';
        fields[`grade${session.grade}Topic`] = session.topic || '';
        fields[`grade${session.grade}Kit`] = session.kit || '';
        fields[`grade${session.grade}Reaction`] = session.student_reaction || '';
      }
    });
  }
  
  // Convert star students
  if (dbReport.star_students && dbReport.star_students.length > 0) {
    dbReport.star_students.forEach((student, index) => {
      const idx = index + 1;
      fields[`starStudent${idx}Name`] = student.student_name || '';
      fields[`starStudent${idx}Class`] = student.grade ? `grade${student.grade}` : '';
      fields[`starStudent${idx}Section`] = student.section || '';
    });
  }
  
  return {
    dateKey: dateKey,
    savedAt: dbReport.created_at || new Date().toISOString(),
    fields: fields
  };
}

// Extract grade sessions with raw values (not labels)
function extractGradeSessionsRaw(fields) {
  const sessions = [];
  for (let grade = 1; grade <= 12; grade += 1) {
    const sectionValue = fields[`grade${grade}Section`];
    const topicValue = fields[`grade${grade}Topic`];
    const kitValue = fields[`grade${grade}Kit`];
    const reaction = fields[`grade${grade}Reaction`];

    if (!(sectionValue || topicValue || kitValue || reaction)) {
      continue;
    }

    sessions.push({
      grade: grade,
      section: sectionValue || '',
      topic: topicValue || '',
      kit: kitValue || '',
      student_reaction: reaction || ''
    });
  }
  return sessions;
}

// Extract star students with raw values (not labels)
function extractStarStudentsRaw(fields) {
  const entries = [];
  Object.keys(fields).forEach((key) => {
    const match = key.match(/^starStudent(\d+)Name$/);
    if (!match) {
      return;
    }
    const index = match[1];
    const name = fields[key];
    if (!name) {
      return;
    }
    const gradeValue = fields[`starStudent${index}Class`] || "";
    const sectionValue = fields[`starStudent${index}Section`] || "";
    
    // Extract grade number from gradeValue (e.g., "grade5" -> 5)
    let grade = null;
    if (gradeValue) {
      const gradeMatch = gradeValue.match(/grade(\d+)/i);
      if (gradeMatch) {
        grade = parseInt(gradeMatch[1]);
      }
    }
    
    entries.push({
      student_name: name,
      grade: grade,
      section: sectionValue || ''
    });
  });
  return entries;
}

// Convert frontend form data to database format
function convertFrontendToDbFormat(dateKey, fields) {
  const sessions = extractGradeSessionsRaw(fields);
  const starStudents = extractStarStudentsRaw(fields);
  
  return {
    report_date: dateKey,
    mode_of_work: fields.modeOfWork || 'school',
    school_name: fields.schoolName || '',
    general_notes: fields.generalNotes || '',
    teacher_training_summary: fields.teacherTrainingSummary || '',
    mentor_student_summary: fields.mentorStudentSummary || '',
    other_extension: fields.otherExtension || '',
    met_leadership: fields.metLeadership || 'no',
    school_feedback: fields.schoolFeedback || '',
    materials_working: fields.materialsWorking || 'yes',
    materials_issue: fields.materialsIssue || '',
    checked_3d_printer: fields.checked3dPrinter || 'no',
    printer_activity: fields.printerActivity || '',
    additional_feedback: fields.additionalFeedback || '',
    sessions: sessions,
    star_students: starStudents
  };
}

// Load reports from database
async function loadReportsFromDatabase() {
  try {
    const response = await fetch('/api/reports/');
    if (!response.ok) {
      throw new Error('Failed to load reports from server');
    }
    const dbReports = await response.json();
    
    // Convert database reports to frontend format
    const reports = {};
    dbReports.forEach(dbReport => {
      const frontendReport = convertDbReportToFrontend(dbReport);
      reports[frontendReport.dateKey] = frontendReport;
    });
    
    return reports;
  } catch (error) {
    console.warn("Unable to load reports from database", error);
    // Fallback to localStorage
    return loadReportsFromLocalStorage();
  }
}

// Load reports from localStorage (fallback)
function loadReportsFromLocalStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {};
    }
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      return parsed;
    }
  } catch (error) {
    console.warn("Unable to load saved reports from localStorage", error);
  }
  return {};
}

// Main load function - tries database first, falls back to localStorage
async function loadReports() {
  const dbReports = await loadReportsFromDatabase();
  if (Object.keys(dbReports).length > 0) {
    return dbReports;
  }
  return loadReportsFromLocalStorage();
}

function persistReports() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reportsByDate));
  } catch (error) {
    console.warn("Unable to persist reports", error);
  }
}

function serializeFormData(formData) {
  const result = {};

  for (const [key, value] of formData.entries()) {
    if (value instanceof File) {
      if (value.size === 0) {
        continue;
      }
      if (!Array.isArray(result[key])) {
        result[key] = [];
      }
      result[key].push({
        name: value.name,
        size: value.size,
        type: value.type
      });
      continue;
    }

    const trimmedValue = typeof value === "string" ? value.trim() : value;
    if (typeof trimmedValue === "string" && trimmedValue === "") {
      continue;
    }

    result[key] = trimmedValue;
  }

  return result;
}

function ensureStarStudentEntries(count) {
  while (starStudentList.children.length < count) {
    addStarStudentEntry();
  }
}

function prefillReport(dateKey) {
  const record = reportsByDate[dateKey];
  if (!record) {
    return;
  }

  const fields = record.fields || {};
  const classroomEntries = [];
  for (let grade = 1; grade <= 12; grade += 1) {
    const sectionValue = fields[`grade${grade}Section`];
    const topicValue = fields[`grade${grade}Topic`];
    const kitValue = fields[`grade${grade}Kit`];
    const reactionValue = fields[`grade${grade}Reaction`];
    if (sectionValue || topicValue || kitValue || reactionValue) {
      classroomEntries.push({
        grade,
        section: sectionValue || "",
        topic: topicValue || "",
        kit: kitValue || "",
        reaction: reactionValue || ""
      });
    }
  }

  resetClassroomRows(classroomEntries);

  const starIndices = Object.keys(fields)
    .map((key) => {
      const match = key.match(/^starStudent(\d+)Name$/);
      return match ? Number(match[1]) : null;
    })
    .filter((value) => value !== null);

  if (starIndices.length) {
    const maxIndex = Math.max(...starIndices);
    ensureStarStudentEntries(maxIndex);
  }

  Object.entries(fields).forEach(([key, value]) => {
    const field = reportForm.elements.namedItem(key);
    if (!field || value === undefined) {
      return;
    }

    if (field instanceof RadioNodeList) {
      field.value = value;
      return;
    }

    if (Array.isArray(value)) {
      return;
    }

    field.value = value;
  });

  toggleSchoolFeedback();
  materialsWorking.dispatchEvent(new Event("change"));
  printerSelect.dispatchEvent(new Event("change"));
}

function formatModeLabel(value) {
  if (value === "wfh") {
    return "Work From Home";
  }
  if (value === "school") {
    return "At School";
  }
  return "";
}

function formatSchoolLabel(value) {
  if (value && schoolNameLookup[value]) {
    return schoolNameLookup[value];
  }
  return value || "";
}

function formatYesNo(value) {
  if (value === "yes") {
    return "Yes";
  }
  if (value === "no") {
    return "No";
  }
  return "—";
}

function formatGradeValue(value) {
  const match = typeof value === "string" ? value.match(/^grade(\d{1,2})$/) : null;
  if (!match) {
    return "";
  }
  return `Grade ${match[1]}`;
}

function resolveIndexedLabel(value, source, prefix) {
  if (typeof value !== "string") {
    return "";
  }
  const match = value.match(new RegExp(`^${prefix}(\\d+)$`));
  if (!match) {
    return "";
  }
  const index = Number(match[1]) - 1;
  if (Number.isNaN(index) || index < 0 || index >= source.length) {
    return "";
  }
  return source[index];
}

function extractStarStudents(fields) {
  const entries = [];
  Object.keys(fields).forEach((key) => {
    const match = key.match(/^starStudent(\d+)Name$/);
    if (!match) {
      return;
    }
    const index = match[1];
    const name = fields[key];
    if (!name) {
      return;
    }
    const gradeValue = fields[`starStudent${index}Class`] || "";
    const sectionValue = fields[`starStudent${index}Section`] || "";
    entries.push({
      name,
      gradeLabel: formatGradeValue(gradeValue),
      sectionLabel: sectionLookup[sectionValue] || ""
    });
  });
  return entries;
}

function extractGradeSessions(fields) {
  const sessions = [];
  for (let grade = 1; grade <= 12; grade += 1) {
    const sectionValue = fields[`grade${grade}Section`];
    const topicValue = fields[`grade${grade}Topic`];
    const kitValue = fields[`grade${grade}Kit`];
    const reaction = fields[`grade${grade}Reaction`];

    if (!(sectionValue || topicValue || kitValue || reaction)) {
      continue;
    }

    sessions.push({
      grade,
      sectionLabel: sectionLookup[sectionValue] || "",
      topicLabel: resolveIndexedLabel(topicValue, topics, "topic"),
      kitLabel: resolveIndexedLabel(kitValue, kits, "kit"),
      reaction: reaction || ""
    });
  }
  return sessions;
}

function extractAttachments(fields) {
  if (!fields.media) {
    return [];
  }
  if (Array.isArray(fields.media)) {
    return fields.media;
  }
  return [];
}

function formatFileSize(bytes) {
  if (typeof bytes !== "number" || Number.isNaN(bytes) || bytes <= 0) {
    return "";
  }
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${kb.toFixed(1)} KB`;
  }
  const mb = kb / 1024;
  return `${mb.toFixed(1)} MB`;
}

function renderReportLedger() {
  if (!reportLedgerBody) {
    return;
  }

  const dateKeys = Object.keys(reportsByDate);
  if (!dateKeys.length) {
    reportLedgerBody.innerHTML = "";
    reportLedgerEmpty?.classList.remove("hidden");
    ledgerSortedKeys = [];
    ledgerPage = 1;
    if (ledgerPageIndicator) {
      ledgerPageIndicator.textContent = "No reports yet";
    }
    if (ledgerPrevBtn) {
      ledgerPrevBtn.disabled = true;
    }
    if (ledgerNextBtn) {
      ledgerNextBtn.disabled = true;
    }
    return;
  }

  updateLedgerFilterOptions(dateKeys);

  const filteredKeys = dateKeys.filter((dateKey) => {
    const record = reportsByDate[dateKey];
    return record ? matchesLedgerFilters(dateKey, record) : false;
  });

  if (!filteredKeys.length) {
    reportLedgerBody.innerHTML = "";
    reportLedgerEmpty?.classList.remove("hidden");
    ledgerSortedKeys = [];
    if (ledgerPageIndicator) {
      ledgerPageIndicator.textContent = "No reports match filters";
    }
    if (ledgerPrevBtn) {
      ledgerPrevBtn.disabled = true;
    }
    if (ledgerNextBtn) {
      ledgerNextBtn.disabled = true;
    }
    return;
  }

  ledgerSortedKeys = filteredKeys.sort((a, b) => parseDateKey(b) - parseDateKey(a));
  const totalPages = Math.max(1, Math.ceil(ledgerSortedKeys.length / LEDGER_PAGE_SIZE));
  if (ledgerPage > totalPages) {
    ledgerPage = totalPages;
  }
  if (ledgerPage < 1) {
    ledgerPage = 1;
  }

  reportLedgerEmpty?.classList.add("hidden");
  reportLedgerBody.innerHTML = "";

  const startIndex = (ledgerPage - 1) * LEDGER_PAGE_SIZE;
  const visibleKeys = ledgerSortedKeys.slice(startIndex, startIndex + LEDGER_PAGE_SIZE);

  const fragment = document.createDocumentFragment();
  visibleKeys.forEach((dateKey) => {
    const record = reportsByDate[dateKey];
    if (!record) {
      return;
    }
    const card = buildLedgerCard(dateKey, record);
    fragment.appendChild(card);
  });

  reportLedgerBody.appendChild(fragment);

  if (ledgerPageIndicator) {
    ledgerPageIndicator.textContent = `Page ${ledgerPage} of ${totalPages}`;
  }
  if (ledgerPrevBtn) {
    ledgerPrevBtn.disabled = ledgerPage <= 1;
  }
  if (ledgerNextBtn) {
    ledgerNextBtn.disabled = ledgerPage >= totalPages;
  }

  renderDashboard();
}

function buildLedgerCard(dateKey, record) {
  const { fields = {}, savedAt } = record;
  const card = document.createElement("article");
  card.className = "ledger-card";
  card.dataset.dateKey = dateKey;

  const header = document.createElement("div");
  header.className = "ledger-card__header";

  const title = document.createElement("p");
  title.className = "ledger-card__title";
  title.textContent = formatSchoolLabel(fields.schoolName) || "School not set";
  header.appendChild(title);
  header.appendChild(buildLedgerStatus(fields));
  card.appendChild(header);

  const meta = document.createElement("div");
  meta.className = "ledger-card__meta";
  meta.appendChild(
    createMetaRow("Date", longDateFormatter.format(parseDateKey(dateKey)))
  );
  
  // Show user name for admins
  if (fields.userName) {
    const userRow = createMetaRow("Submitted by", fields.userName);
    userRow.style.color = "#7c3aed";
    userRow.style.fontWeight = "600";
    meta.appendChild(userRow);
  }
  
  if (fields.modeOfWork) {
    meta.appendChild(createMetaRow("Mode", formatModeLabel(fields.modeOfWork)));
  }
  card.appendChild(meta);

  const tagline = deriveTagline(fields, extractPrimarySession(fields));
  if (tagline) {
    const quote = document.createElement("p");
    quote.className = "ledger-card__tagline";
    quote.textContent = `"${tagline}"`;
    card.appendChild(quote);
  }

  const footer = document.createElement("div");
  footer.className = "ledger-card__footer";

  const savedLabel = document.createElement("span");
  savedLabel.textContent = savedAt
    ? `Saved ${timeFormatter.format(new Date(savedAt))}`
    : "Not saved yet";
  footer.appendChild(savedLabel);

  const actions = document.createElement("div");
  actions.className = "ledger-card__footer-actions";
  const viewBtn = createActionButton("View", "ledger-card__view");
  viewBtn.disabled = false;
  viewBtn.removeAttribute("aria-disabled");
  actions.appendChild(viewBtn);
  footer.appendChild(actions);

  viewBtn.addEventListener("click", () => viewRecord(dateKey));

  card.appendChild(footer);
  return card;
}

function buildLedgerStatus(fields) {
  const badge = document.createElement("span");
  badge.className = "ledger-card__status";
  const status = deriveStatus(fields);
  badge.dataset.tone = status.tone;
  badge.textContent = status.label;
  return badge;
}

function deriveStatus(fields) {
  if (fields.metLeadership === "yes" && fields.materialsWorking === "yes") {
    return { label: "Completed", tone: "success" };
  }
  if (fields.modeOfWork === "school") {
    return { label: "On Site", tone: "info" };
  }
  if (fields.modeOfWork === "wfh") {
    return { label: "Remote", tone: "info" };
  }
  return { label: "Saved", tone: "neutral" };
}

function createMetaRow(label, value) {
  const row = document.createElement("div");
  row.className = "ledger-card__meta-row";
  const span = document.createElement("span");
  const strong = document.createElement("strong");
  strong.textContent = `${label}:`;
  span.appendChild(strong);
  span.appendChild(document.createTextNode(` ${value || "—"}`));
  row.appendChild(span);
  return row;
}

function createMetaRowGroup(items) {
  const row = document.createElement("div");
  row.className = "ledger-card__meta-row ledger-card__meta-row--group";
  items.forEach((item) => {
    const span = document.createElement("span");
    const strong = document.createElement("strong");
    strong.textContent = `${item.label}:`;
    span.appendChild(strong);
    span.appendChild(document.createTextNode(` ${item.value || "—"}`));
    row.appendChild(span);
  });
  return row;
}

function extractPrimarySession(fields) {
  const sessions = extractGradeSessions(fields);
  if (!sessions.length) {
    return null;
  }
  return sessions[0];
}

function deriveTagline(fields, primarySession) {
  if (fields.generalNotes) {
    return fields.generalNotes;
  }
  if (primarySession && primarySession.reaction) {
    return primarySession.reaction;
  }
  if (fields.additionalFeedback) {
    return fields.additionalFeedback;
  }
  return null;
}

function buildStarsSection(fields) {
  const starEntries = extractStarStudents(fields);
  if (!starEntries.length) {
    return null;
  }

  const section = document.createElement("div");
  section.className = "ledger-card__stars";

  const display = starEntries.slice(0, 2);
  display.forEach((entry) => {
    const badge = document.createElement("span");
    badge.className = "ledger-card__star";
    const parts = [entry.name];
    if (entry.gradeLabel) {
      parts.push(entry.gradeLabel);
    }
    if (entry.sectionLabel) {
      parts.push(entry.sectionLabel);
    }
    badge.textContent = parts.join(" • ");
    section.appendChild(badge);
  });

  const remaining = starEntries.length - display.length;
  if (remaining > 0) {
    const more = document.createElement("span");
    more.className = "ledger-card__stars-more";
    more.textContent = `+${remaining} more`;
    section.appendChild(more);
  }

  return section;
}

function createActionButton(label, className) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  return button;
}

function exportReportsAsCsv() {
  const dateKeys = Object.keys(reportsByDate);
  if (!dateKeys.length) {
    alert("No reports to export yet.");
    return;
  }

  const headers = [
    "Date",
    "Saved Time",
    "Mode",
    "School",
    "General Notes",
    "Classroom Sessions",
    "Teacher Training",
    "Mentoring Students",
    "Other Extension",
    "Met Leadership",
    "Leadership Feedback",
    "Materials Working",
    "Materials Issue",
    "3D Printer Checked",
    "Printer Activity",
    "Additional Notes",
    "Star Students",
    "Attachments"
  ];

  const rows = [headers.map(csvEscape).join(",")];

  dateKeys
    .sort((a, b) => parseDateKey(a) - parseDateKey(b))
    .forEach((dateKey) => {
      const record = reportsByDate[dateKey];
      if (!record) {
        return;
      }
      const fields = record.fields || {};
      const sessionsSummary = extractGradeSessions(fields)
        .map((session) => {
          const parts = [`Grade ${session.grade}`];
          if (session.sectionLabel) {
            parts.push(session.sectionLabel);
          }
          if (session.topicLabel) {
            parts.push(`Topic: ${session.topicLabel}`);
          }
          if (session.kitLabel) {
            parts.push(`Kit: ${session.kitLabel}`);
          }
          if (session.reaction) {
            parts.push(`Notes: ${session.reaction}`);
          }
          return parts.join(" | ");
        })
        .join(" || ");

      const starSummary = extractStarStudents(fields)
        .map((entry) => {
          const parts = [entry.name];
          if (entry.gradeLabel) {
            parts.push(entry.gradeLabel);
          }
          if (entry.sectionLabel) {
            parts.push(entry.sectionLabel);
          }
          return parts.join(" - ");
        })
        .join(" | ");

      const attachmentSummary = extractAttachments(fields)
        .map((file) => {
          const parts = [file.name || "File"];
          if (file.type) {
            parts.push(file.type);
          }
          const sizeLabel = formatFileSize(file.size);
          if (sizeLabel) {
            parts.push(sizeLabel);
          }
          return parts.join(" | ");
        })
        .join(" || ");

      rows.push(
        [
          longDateFormatter.format(parseDateKey(dateKey)),
          record.savedAt ? timeFormatter.format(new Date(record.savedAt)) : "",
          formatModeLabel(fields.modeOfWork),
          formatSchoolLabel(fields.schoolName),
          fields.generalNotes || "",
          sessionsSummary,
          fields.teacherTrainingSummary || "",
          fields.mentorStudentSummary || "",
          fields.otherExtension || "",
          formatYesNo(fields.metLeadership),
          fields.schoolFeedback || "",
          formatYesNo(fields.materialsWorking),
          fields.materialsIssue || "",
          formatYesNo(fields.checked3dPrinter),
          fields.printerActivity || "",
          fields.additionalFeedback || "",
          starSummary,
          attachmentSummary
        ]
          .map(csvEscape)
          .join(",")
      );
    });

  const blob = new Blob([rows.join("\r\n")], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "centrad-reports.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function csvEscape(value) {
  const normalised = value === undefined || value === null ? "" : String(value);
  return `"${normalised.replace(/"/g, '""')}"`;
}

function matchesLedgerFilters(dateKey, record) {
  const { fields = {} } = record;
  if (
    activeFilters.school !== "all" &&
    (formatSchoolLabel(fields.schoolName) || "School not set") !== activeFilters.school
  ) {
    return false;
  }

  if (activeFilters.class !== "all") {
    const sessions = extractGradeSessions(fields);
    const hasGrade = sessions.some(
      (session) => `Grade ${session.grade}` === activeFilters.class
    );
    if (!hasGrade) {
      return false;
    }
  }

  if (activeFilters.topic !== "all") {
    const sessions = extractGradeSessions(fields);
    const hasTopic = sessions.some(
      (session) => session.topicLabel === activeFilters.topic
    );
    if (!hasTopic) {
      return false;
    }
  }

  if (activeFilters.dateKey) {
    if (dateKey !== activeFilters.dateKey) {
      return false;
    }
  }

  return true;
}

function updateLedgerFilterOptions(dateKeys) {
  const schools = new Set();
  const classes = new Set();
  const topics = new Set();

  dateKeys.forEach((dateKey) => {
    const record = reportsByDate[dateKey];
    if (!record) {
      return;
    }
    const { fields = {} } = record;
    const schoolLabel = formatSchoolLabel(fields.schoolName) || "School not set";
    schools.add(schoolLabel);

    extractGradeSessions(fields).forEach((session) => {
      classes.add(`Grade ${session.grade}`);
      if (session.topicLabel) {
        topics.add(session.topicLabel);
      }
    });
  });

  populateFilterSelect(ledgerFilterSchool, schools, "All Schools", activeFilters.school, (value) => {
    activeFilters.school = value;
  });
  populateFilterSelect(ledgerFilterClass, classes, "All Classes", activeFilters.class, (value) => {
    activeFilters.class = value;
  });
  populateFilterSelect(ledgerFilterTopic, topics, "All Topics", activeFilters.topic, (value) => {
    activeFilters.topic = value;
  });
}

function populateFilterSelect(selectEl, valuesSet, allLabel, currentValue, setter) {
  if (!selectEl) {
    return;
  }
  const values = Array.from(valuesSet).sort((a, b) => a.localeCompare(b));
  const previous = currentValue;
  selectEl.innerHTML = "";
  const defaultOption = document.createElement("option");
  defaultOption.value = "all";
  defaultOption.textContent = allLabel;
  selectEl.appendChild(defaultOption);

  values.forEach((value) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    selectEl.appendChild(option);
  });

  if (previous !== "all" && !values.includes(previous)) {
    setter("all");
    selectEl.value = "all";
  } else {
    selectEl.value = previous;
  }
}

// Trainer field removed from filters
function parseFilterDate(value) {
  if (!value) {
    return "";
  }
  const normalised = value.trim();
  const isoMatch = normalised.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    const [, yearIso, monthIso, dayIso] = isoMatch;
    const isoDate = new Date(Number(yearIso), Number(monthIso) - 1, Number(dayIso));
    if (!Number.isNaN(isoDate.getTime())) {
      return toDateKey(isoDate);
    }
  }
  const parts = normalised.split(/[-\/]/);
  if (parts.length !== 3) {
    return "";
  }
  const [dd, mm, yyyy] = parts;
  const day = Number(dd);
  const month = Number(mm);
  const year = Number(yyyy);
  if (!Number.isInteger(day) || !Number.isInteger(month) || !Number.isInteger(year)) {
    return "";
  }
  if (day < 1 || day > 31 || month < 1 || month > 12 || year < 1000) {
    return "";
  }
  const date = new Date(year, month - 1, day);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return toDateKey(date);
}

function clearLedgerFilters() {
  activeFilters.school = "all";
  activeFilters.class = "all";
  activeFilters.topic = "all";
  activeFilters.dateKey = "";
  if (ledgerFilterTopic) {
    ledgerFilterTopic.value = "all";
  }
  if (ledgerFilterDate) {
    ledgerFilterDate.value = "";
  }
  if (ledgerFilterSchool) {
    ledgerFilterSchool.value = "all";
  }
  if (ledgerFilterClass) {
    ledgerFilterClass.value = "all";
  }
}

function renderDashboard() {
  const totalReportsEl = document.getElementById("dashboard-total-reports");
  const onsiteEl = document.getElementById("dashboard-onsite-reports");
  const remoteEl = document.getElementById("dashboard-remote-reports");
  const schoolsEl = document.getElementById("dashboard-schools-covered");
  const updatedEl = document.getElementById("dashboard-last-updated");
  const dataKeys = Object.keys(reportsByDate);

  if (!totalReportsEl || !onsiteEl || !remoteEl || !schoolsEl || !updatedEl) {
    return;
  }

  const aggregate = aggregateReportData(dataKeys);
  totalReportsEl.textContent = String(aggregate.totalReports);
  onsiteEl.textContent = String(aggregate.onsiteReports);
  remoteEl.textContent = String(aggregate.remoteReports);
  schoolsEl.textContent = String(aggregate.uniqueSchools);
  updatedEl.textContent = aggregate.lastUpdated
    ? `Updated ${timeFormatter.format(new Date(aggregate.lastUpdated))}`
    : "No reports yet";
}

function aggregateReportData(dateKeys) {
  const result = {
    totalReports: dateKeys.length,
    onsiteReports: 0,
    remoteReports: 0,
    uniqueSchools: 0,
    lastUpdated: null
  };

  const schoolSet = new Set();

  dateKeys.forEach((dateKey) => {
    const record = reportsByDate[dateKey];
    if (!record) {
      return;
    }
    const { fields = {}, savedAt } = record;
    const schoolLabel = formatSchoolLabel(fields.schoolName) || "School not set";
    schoolSet.add(schoolLabel);

    if (!result.lastUpdated || (savedAt && savedAt > result.lastUpdated)) {
      result.lastUpdated = savedAt || result.lastUpdated;
    }

    const mode = fields.modeOfWork;
    if (mode === "school") {
      result.onsiteReports += 1;
    } else if (mode === "wfh") {
      result.remoteReports += 1;
    }
  });

  result.uniqueSchools = schoolSet.size;

  return result;
}

function loadPersonalNotes() {
  try {
    const raw = localStorage.getItem("centrad-personal-notes");
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      const { notes = [], updatedAt = null } = parsed;
      if (Array.isArray(notes)) {
        personalNotesUpdatedAt = updatedAt;
        return notes;
      }
    }
  } catch (error) {
    console.warn("Unable to load personal notes", error);
  }
  return [];
}

function savePersonalNotes() {
  try {
    localStorage.setItem(
      "centrad-personal-notes",
      JSON.stringify({ notes: personalNotes, updatedAt: personalNotesUpdatedAt })
    );
  } catch (error) {
    console.warn("Unable to save personal notes", error);
  }
}

function renderPersonalNotes() {
  if (!notesListEl) {
    return;
  }
  notesListEl.innerHTML = "";
  if (!personalNotes.length) {
    const empty = document.createElement("li");
    empty.className = "notes-item";
    empty.textContent = "No notes yet. Add your first reminder.";
    notesListEl.appendChild(empty);
    return;
  }

  const fragment = document.createDocumentFragment();
  personalNotes.forEach((note) => {
    const item = document.createElement("li");
    item.className = "notes-item";
    item.dataset.id = note.id;

    const textSpan = document.createElement("span");
    textSpan.className = note.done ? "notes-item__text notes-item__text--done" : "notes-item__text";
    textSpan.textContent = note.text;
    item.appendChild(textSpan);

    const actions = document.createElement("div");
    actions.className = "notes-item__actions";

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "notes-toggle";
    toggleBtn.textContent = note.done ? "Undo" : "Done";
    actions.appendChild(toggleBtn);

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "notes-delete";
    deleteBtn.textContent = "Delete";
    actions.appendChild(deleteBtn);

    item.appendChild(actions);
    fragment.appendChild(item);
  });

  notesListEl.appendChild(fragment);

  if (notesUpdatedEl) {
    if (!personalNotes.length || !personalNotesUpdatedAt) {
      notesUpdatedEl.textContent = "Never updated";
    } else {
      const updatedDate = new Date(personalNotesUpdatedAt);
      notesUpdatedEl.textContent = `Updated ${updatedDate.toLocaleString()}`;
    }
  }
}

function addPersonalNote(text) {
  const trimmed = text.trim();
  if (!trimmed) {
    return;
  }
  const note = {
    id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
    text: trimmed,
    done: false
  };
  personalNotes.unshift(note);
  personalNotesUpdatedAt = new Date().toISOString();
  savePersonalNotes();
  renderPersonalNotes();
}

function togglePersonalNote(id) {
  const note = personalNotes.find((entry) => entry.id === id);
  if (!note) {
    return;
  }
  note.done = !note.done;
  personalNotesUpdatedAt = new Date().toISOString();
  savePersonalNotes();
  renderPersonalNotes();
}

function deletePersonalNote(id) {
  personalNotes = personalNotes.filter((entry) => entry.id !== id);
  personalNotesUpdatedAt = new Date().toISOString();
  savePersonalNotes();
  renderPersonalNotes();
}

prevMonthBtn.addEventListener("click", () => {
  if (calendarTitle) {
    calendarTitle.style.animation = "month-flip 0.5s ease";
    setTimeout(() => {
      calendarTitle.style.animation = "";
    }, 500);
  }
  currentMonth -= 1;
  if (currentMonth < 0) {
    currentMonth = 11;
    currentYear -= 1;
  }
  createCalendar(currentYear, currentMonth);
  highlightSelectedDate();
});

nextMonthBtn.addEventListener("click", () => {
  if (calendarTitle) {
    calendarTitle.style.animation = "month-flip 0.5s ease";
    setTimeout(() => {
      calendarTitle.style.animation = "";
    }, 500);
  }
  currentMonth += 1;
  if (currentMonth > 11) {
    currentMonth = 0;
    currentYear += 1;
  }
  createCalendar(currentYear, currentMonth);
  highlightSelectedDate();
});

prevStepBtn.addEventListener("click", () => {
  if (currentStepIndex > 0) {
    showStep(currentStepIndex - 1);
  }
});

nextStepBtn.addEventListener("click", () => {
  if (currentStepIndex < steps.length - 1 && validateStep(currentStepIndex)) {
    showStep(currentStepIndex + 1);
  }
});

addStarStudentBtn.addEventListener("click", addStarStudentEntry);

metLeadershipSelect.addEventListener("change", toggleSchoolFeedback);

reportForm.addEventListener("reset", () => {
  materialsIssueLabel.classList.add("hidden");
  printerActivityLabel.classList.add("hidden");
  materialsIssueInput.value = "";
  printerActivityInput.value = "";
  toggleSchoolFeedback();
  resetClassroomRows();
  resetStarStudents();
  requestAnimationFrame(() => showStep(0));
});

addClassroomRowBtn?.addEventListener("click", () => addClassroomRow());

exportLedgerBtn?.addEventListener("click", exportReportsAsCsv);
ledgerPrevBtn?.addEventListener("click", () => {
  if (ledgerPage > 1) {
    ledgerPage -= 1;
    renderReportLedger();
  }
});
ledgerNextBtn?.addEventListener("click", () => {
  const totalPages = Math.max(1, Math.ceil(ledgerSortedKeys.length / LEDGER_PAGE_SIZE));
  if (ledgerPage < totalPages) {
    ledgerPage += 1;
    renderReportLedger();
  }
});
ledgerFilterSchool?.addEventListener("change", (event) => {
  activeFilters.school = event.target.value;
  ledgerPage = 1;
  renderReportLedger();
});
ledgerFilterClass?.addEventListener("change", (event) => {
  activeFilters.class = event.target.value;
  ledgerPage = 1;
  renderReportLedger();
});
ledgerFilterTopic?.addEventListener("change", (event) => {
  activeFilters.topic = event.target.value;
  ledgerPage = 1;
  renderReportLedger();
});
ledgerFilterDate?.addEventListener("change", (event) => {
  activeFilters.dateKey = event.target.value ? parseFilterDate(event.target.value) : "";
  ledgerPage = 1;
  renderReportLedger();
});
ledgerFilterReset?.addEventListener("click", () => {
  clearLedgerFilters();
  ledgerPage = 1;
  renderReportLedger();
});

if (notesAddBtn && notesInput) {
  notesAddBtn.addEventListener("click", () => {
    addPersonalNote(notesInput.value);
    notesInput.value = "";
    notesInput.focus();
  });

  notesInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      addPersonalNote(notesInput.value);
      notesInput.value = "";
    }
  });
}

notesListEl?.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) {
    return;
  }
  const item = target.closest(".notes-item");
  if (!item) {
    return;
  }
  const noteId = item.dataset.id;
  if (!noteId) {
    return;
  }
  if (target.classList.contains("notes-toggle")) {
    togglePersonalNote(noteId);
  } else if (target.classList.contains("notes-delete")) {
    deletePersonalNote(noteId);
  }
});

// Add confetti effect on report save
function createConfetti() {
  const colors = ['#2563eb', '#1d4ed8', '#5b8fff', '#dbe7ff'];
  const confettiCount = 50;
  
  for (let i = 0; i < confettiCount; i++) {
    const confetti = document.createElement('div');
    confetti.style.position = 'fixed';
    confetti.style.width = '10px';
    confetti.style.height = '10px';
    confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    confetti.style.left = Math.random() * 100 + '%';
    confetti.style.top = '-10px';
    confetti.style.borderRadius = '50%';
    confetti.style.pointerEvents = 'none';
    confetti.style.zIndex = '9999';
    confetti.style.animation = `confetti-fall ${2 + Math.random() * 2}s linear forwards`;
    document.body.appendChild(confetti);
    
    setTimeout(() => confetti.remove(), 4000);
  }
}

// Add confetti animation CSS
const confettiStyle = document.createElement("style");
confettiStyle.textContent = `
  @keyframes confetti-fall {
    to {
      transform: translateY(100vh) rotate(360deg);
      opacity: 0;
    }
  }
`;
document.head.appendChild(confettiStyle);

reportForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!selectedDateKey) {
    alert("Please pick a date from the calendar before saving a report.");
    return;
  }

  const formData = new FormData(reportForm);
  const serialized = serializeFormData(formData);

  // Convert to database format
  const dbData = convertFrontendToDbFormat(selectedDateKey, serialized);
  
  // Save to database
  try {
    const response = await fetch('/api/reports/save/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRFToken': getCsrfToken()
      },
      body: JSON.stringify(dbData)
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to save report');
    }
    
    const result = await response.json();
    
    // Update local storage as backup
    reportsByDate[selectedDateKey] = {
      dateKey: selectedDateKey,
      savedAt: new Date().toISOString(),
      fields: serialized
    };
    persistReports();
    
    ledgerPage = 1;
    renderReportLedger();
    createCalendar(currentYear, currentMonth);
    highlightSelectedDate();
    selectedDateLabel.dataset.state = "saved";
    
    // Add confetti effect
    createConfetti();
    
    closeModal();
    
    // Enhanced success message
    setTimeout(() => {
      alert(`🎉 Report saved for ${modalDateLabel.textContent}`);
    }, 300);
  } catch (error) {
    console.error('Error saving report:', error);
    alert(`Error saving report: ${error.message}. Please try again.`);
  }
});

// Helper function to get CSRF token
function getCsrfToken() {
  // Try to get from window (set in template)
  if (window.csrfToken) {
    return window.csrfToken;
  }
  // Fallback to cookie
  const cookies = document.cookie.split(';');
  for (let cookie of cookies) {
    const [name, value] = cookie.trim().split('=');
    if (name === 'csrftoken') {
      return value;
    }
  }
  return '';
}

materialsWorking.addEventListener("change", (event) => {
  if (event.target.value === "no") {
    materialsIssueLabel.classList.remove("hidden");
  } else {
    materialsIssueLabel.classList.add("hidden");
    materialsIssueInput.value = "";
  }
});

printerSelect.addEventListener("change", (event) => {
  if (event.target.value === "yes") {
    printerActivityLabel.classList.remove("hidden");
  } else {
    printerActivityLabel.classList.add("hidden");
    printerActivityInput.value = "";
  }
});

reportModal.addEventListener("click", (event) => {
  const rect = reportModal.getBoundingClientRect();
  const clickedInDialog =
    event.clientX >= rect.left &&
    event.clientX <= rect.right &&
    event.clientY >= rect.top &&
    event.clientY <= rect.bottom;

  if (!clickedInDialog) {
    closeModal();
  }
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeModal();
  }
});

function viewRecord(dateKey) {
  const record = reportsByDate[dateKey];
  if (!record) {
    alert("Report not found.");
    return;
  }

  const recordViewDialog = document.getElementById("record-view-dialog");
  const recordViewTitle = document.getElementById("record-view-title");
  const recordViewDate = document.getElementById("record-view-date");
  const recordViewContent = document.getElementById("record-view-content");

  if (!recordViewDialog || !recordViewTitle || !recordViewDate || !recordViewContent) {
    alert("View dialog not found.");
    return;
  }

  const { fields = {} } = record;
  const date = parseDateKey(dateKey);

  recordViewTitle.textContent = "Report Details (View Only)";
  recordViewDate.textContent = longDateFormatter.format(date);

  let contentHTML = "";

  contentHTML += `<section><h2 class="section-title">Mode & School</h2>`;
  contentHTML += `<div class="form-grid">`;
  contentHTML += `<div class="form-row columns-2">`;
  contentHTML += `<div><strong>Mode of Work:</strong> ${formatModeLabel(fields.modeOfWork) || "—"}</div>`;
  contentHTML += `<div><strong>School Name:</strong> ${formatSchoolLabel(fields.schoolName) || "—"}</div>`;
  contentHTML += `</div>`;
  if (fields.generalNotes) {
    contentHTML += `<div class="form-row"><div><strong>Notes for the day:</strong><p style="margin: 0.5rem 0; line-height: 1.6;">${fields.generalNotes}</p></div></div>`;
  }
  contentHTML += `</div></section>`;

  const sessions = extractGradeSessions(fields);
  if (sessions.length) {
    contentHTML += `<section><h2 class="section-title">Classroom Sessions</h2>`;
    contentHTML += `<table><thead><tr><th>Grade</th><th>Section</th><th>Topic</th><th>Kit</th><th>Student Reaction</th></tr></thead><tbody>`;
    sessions.forEach((session) => {
      contentHTML += `<tr>`;
      contentHTML += `<td>Grade ${session.grade}</td>`;
      contentHTML += `<td>${session.sectionLabel || "—"}</td>`;
      contentHTML += `<td>${session.topicLabel || "—"}</td>`;
      contentHTML += `<td>${session.kitLabel || "—"}</td>`;
      contentHTML += `<td>${session.reaction || "—"}</td>`;
      contentHTML += `</tr>`;
    });
    contentHTML += `</tbody></table></section>`;
  }

  contentHTML += `<section><h2 class="section-title">Extension Activities</h2>`;
  contentHTML += `<div class="form-grid">`;
  if (fields.teacherTrainingSummary) {
    contentHTML += `<div class="form-row"><div><strong>Teacher Training:</strong><p style="margin: 0.5rem 0; line-height: 1.6;">${fields.teacherTrainingSummary}</p></div></div>`;
  }
  if (fields.mentorStudentSummary) {
    contentHTML += `<div class="form-row"><div><strong>Mentoring Students:</strong><p style="margin: 0.5rem 0; line-height: 1.6;">${fields.mentorStudentSummary}</p></div></div>`;
  }
  if (fields.otherExtension) {
    contentHTML += `<div class="form-row"><div><strong>Other Extension Activities:</strong><p style="margin: 0.5rem 0; line-height: 1.6;">${fields.otherExtension}</p></div></div>`;
  }
  if (!fields.teacherTrainingSummary && !fields.mentorStudentSummary && !fields.otherExtension) {
    contentHTML += `<p style="color: #617699;">No extension activities recorded.</p>`;
  }
  contentHTML += `</div></section>`;

  contentHTML += `<section><h2 class="section-title">Feedback & Wrap-up</h2>`;
  contentHTML += `<div class="form-grid">`;
  contentHTML += `<div class="form-row columns-2">`;
  contentHTML += `<div><strong>Met Principal or Teacher:</strong> ${formatYesNo(fields.metLeadership)}</div>`;
  if (fields.schoolFeedback) {
    contentHTML += `<div><strong>Feedback from School:</strong><p style="margin: 0.5rem 0; line-height: 1.6;">${fields.schoolFeedback}</p></div>`;
  }
  contentHTML += `</div>`;
  contentHTML += `<div class="form-row columns-2">`;
  contentHTML += `<div><strong>Materials Working:</strong> ${formatYesNo(fields.materialsWorking)}</div>`;
  if (fields.materialsIssue) {
    contentHTML += `<div><strong>Issue Details:</strong><p style="margin: 0.5rem 0; line-height: 1.6;">${fields.materialsIssue}</p></div>`;
  }
  contentHTML += `</div>`;
  contentHTML += `<div class="form-row columns-2">`;
  contentHTML += `<div><strong>3D Printer Checked:</strong> ${formatYesNo(fields.checked3dPrinter)}</div>`;
  if (fields.printerActivity) {
    contentHTML += `<div><strong>Activity Performed:</strong><p style="margin: 0.5rem 0; line-height: 1.6;">${fields.printerActivity}</p></div>`;
  }
  contentHTML += `</div>`;

  const starStudents = extractStarStudents(fields);
  if (starStudents.length) {
    contentHTML += `<div class="form-row"><div><strong>Star Students:</strong><ul style="margin: 0.5rem 0; padding-left: 1.5rem;">`;
    starStudents.forEach((student) => {
      contentHTML += `<li>${student.name} - ${student.gradeLabel} ${student.sectionLabel}</li>`;
    });
    contentHTML += `</ul></div></div>`;
  }

  const attachments = extractAttachments(fields);
  if (attachments.length) {
    contentHTML += `<div class="form-row"><div><strong>Attachments:</strong><ul style="margin: 0.5rem 0; padding-left: 1.5rem;">`;
    attachments.forEach((file) => {
      const sizeLabel = formatFileSize(file.size);
      contentHTML += `<li>${file.name} (${file.type || "unknown type"}${sizeLabel ? ", " + sizeLabel : ""})</li>`;
    });
    contentHTML += `</ul></div></div>`;
  }

  if (fields.additionalFeedback) {
    contentHTML += `<div class="form-row"><div><strong>Additional Notes:</strong><p style="margin: 0.5rem 0; line-height: 1.6;">${fields.additionalFeedback}</p></div></div>`;
  }

  contentHTML += `</div></section>`;

  recordViewContent.innerHTML = contentHTML;

  if (typeof recordViewDialog.showModal === "function") {
    recordViewDialog.showModal();
  } else {
    alert("Modal dialogs are not supported in this browser.");
  }
}

function editRecord(dateKey) {
  if (!reportsByDate[dateKey]) {
    alert("Report not found.");
    return;
  }

  const date = parseDateKey(dateKey);
  selectedDateKey = dateKey;
  updateSelectedDate(date);
  createCalendar(currentYear, currentMonth);
  highlightSelectedDate();
  openModal();
}

const recordViewCloseBtn = document.getElementById("record-view-close");
if (recordViewCloseBtn) {
  recordViewCloseBtn.addEventListener("click", () => {
    const recordViewDialog = document.getElementById("record-view-dialog");
    if (recordViewDialog && recordViewDialog.open) {
      recordViewDialog.close();
    }
  });
}

const recordViewDialog = document.getElementById("record-view-dialog");
if (recordViewDialog) {
  recordViewDialog.addEventListener("click", (event) => {
    const rect = recordViewDialog.getBoundingClientRect();
    const clickedInDialog =
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom;

    if (!clickedInDialog) {
      recordViewDialog.close();
    }
  });
}

resetClassroomRows();
renderReportLedger();
renderDashboard();
personalNotes = loadPersonalNotes();
renderPersonalNotes();
createCalendar(currentYear, currentMonth);
resetStarStudents();
toggleSchoolFeedback();
resetWizard();
selectedDateLabel.dataset.state = "empty";

// ============================================
// MODERN QUIRKY INTERACTIVE EFFECTS
// ============================================

// Add ripple effect to buttons
function createRipple(event) {
  const button = event.currentTarget;
  const circle = document.createElement("span");
  const diameter = Math.max(button.clientWidth, button.clientHeight);
  const radius = diameter / 2;

  circle.style.width = circle.style.height = `${diameter}px`;
  circle.style.left = `${event.clientX - button.offsetLeft - radius}px`;
  circle.style.top = `${event.clientY - button.offsetTop - radius}px`;
  circle.classList.add("ripple");

  const ripple = button.getElementsByClassName("ripple")[0];
  if (ripple) {
    ripple.remove();
  }

  button.appendChild(circle);
}

// Add ripple effect to all buttons
document.querySelectorAll(".btn-primary, .btn-secondary, .btn-ghost").forEach(button => {
  button.addEventListener("click", createRipple);
});

// Add CSS for ripple effect
const style = document.createElement("style");
style.textContent = `
  .ripple {
    position: absolute;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.6);
    transform: scale(0);
    animation: ripple-animation 0.6s ease-out;
    pointer-events: none;
  }
  
  @keyframes ripple-animation {
    to {
      transform: scale(4);
      opacity: 0;
    }
  }
`;
document.head.appendChild(style);


// Add parallax effect to background circles on scroll
let ticking = false;
window.addEventListener('scroll', () => {
  if (!ticking) {
    window.requestAnimationFrame(() => {
      const scrolled = window.pageYOffset;
      const circles = document.querySelectorAll('.blur-circle');
      circles.forEach((circle, index) => {
        const speed = (index + 1) * 0.5;
        circle.style.transform = `translate(-50%, -50%) translateY(${scrolled * speed}px)`;
      });
      ticking = false;
    });
    ticking = true;
  }
});

// Add hover sound effect simulation (visual feedback)
document.querySelectorAll('.calendar-grid .day').forEach(day => {
  day.addEventListener('mouseenter', function() {
    this.style.transition = 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)';
  });
});

// Add keyboard navigation enhancements
document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft' && document.activeElement === prevMonthBtn) {
    prevMonthBtn.click();
  } else if (e.key === 'ArrowRight' && document.activeElement === nextMonthBtn) {
    nextMonthBtn.click();
  }
});

// Add smooth number counting animation for dashboard
function animateValue(element, start, end, duration) {
  let startTimestamp = null;
  const step = (timestamp) => {
    if (!startTimestamp) startTimestamp = timestamp;
    const progress = Math.min((timestamp - startTimestamp) / duration, 1);
    const easeOutQuart = 1 - Math.pow(1 - progress, 4);
    element.textContent = Math.floor(easeOutQuart * (end - start) + start);
    if (progress < 1) {
      window.requestAnimationFrame(step);
    }
  };
  window.requestAnimationFrame(step);
}

// Enhance dashboard rendering with animation
const originalRenderDashboard = renderDashboard;
renderDashboard = function() {
  originalRenderDashboard();
  
  // Animate dashboard values
  const totalEl = document.getElementById("dashboard-total-reports");
  const onsiteEl = document.getElementById("dashboard-onsite-reports");
  const remoteEl = document.getElementById("dashboard-remote-reports");
  const schoolsEl = document.getElementById("dashboard-schools-covered");
  
  if (totalEl && onsiteEl && remoteEl && schoolsEl) {
    const dataKeys = Object.keys(reportsByDate);
    const aggregate = aggregateReportData(dataKeys);
    
    animateValue(totalEl, 0, aggregate.totalReports, 1000);
    animateValue(onsiteEl, 0, aggregate.onsiteReports, 1000);
    animateValue(remoteEl, 0, aggregate.remoteReports, 1000);
    animateValue(schoolsEl, 0, aggregate.uniqueSchools, 1000);
  }
};

// Initialize star student list with one empty entry on page load
if (starStudentList && !starStudentList.children.length) {
  addStarStudentEntry();
}

