class Student {
  #name;
  #attendance;
  #grades;

  constructor(name, attendance, grades) {
    this.name = name;
    this.attendance = attendance;
    this.grades = grades;
  }

  get name() {
    return this.#name;
  }

  set name(value) {
    if (typeof value !== "string" || value.trim().length < 2) {
      throw new Error("اسم الطالب يجب أن يكون نصاً لا يقل عن حرفين.");
    }
    this.#name = value.trim();
  }

  get attendance() {
    return this.#attendance;
  }

  set attendance(value) {
    const num = Number(value);
    if (Number.isNaN(num) || num < 0 || num > 100) {
      throw new Error("نسبة الحضور يجب أن تكون رقماً بين 0 و 100.");
    }
    this.#attendance = num;
  }

  get grades() {
    return [...this.#grades];
  }

  set grades(arr) {
    if (!Array.isArray(arr) || arr.length !== 3) {
      throw new Error("يجب إدخال درجات 3 مواد تحديداً.");
    }
    const cleanGrades = arr.map((g) => {
      const n = Number(g);
      if (Number.isNaN(n) || n < 0 || n > 100) {
        throw new Error("كل درجة يجب أن تكون رقماً بين 0 و 100.");
      }
      return n;
    });
    this.#grades = cleanGrades;
  }

  getAverage() {
    const sum = this.#grades.reduce((acc, cur) => acc + cur, 0);
    return Number((sum / this.#grades.length).toFixed(2));
  }

  getStatus() {
    if (this.#attendance < 75) {
      return "محروم";
    }
    return this.getAverage() >= 50 ? "ناجح" : "راسب";
  }

  applyMercyCommittee() {
    if (this.#attendance < 75) {
      return { changed: false, reason: "نسبة الحضور أقل من 75%" };
    }
    const currentAvg = this.getAverage();
    if (currentAvg >= 45 && currentAvg < 50) {
      this.#grades = this.#grades.map((g) => Math.min(100, g + 5));
      return { changed: true, newAverage: this.getAverage(), newStatus: this.getStatus() };
    }
    return { changed: false, reason: "المتوسط خارج نطاق الرأفة (45 إلى أقل من 50)" };
  }

  toObject() {
    return {
      name: this.#name,
      attendance: this.#attendance,
      grades: [...this.#grades],
      average: this.getAverage(),
      status: this.getStatus()
    };
  }
}

const students = [];

const errorBox = document.getElementById("errorBox");
const studentNameInput = document.getElementById("studentName");
const attendanceInput = document.getElementById("attendance");
const g1Input = document.getElementById("g1");
const g2Input = document.getElementById("g2");
const g3Input = document.getElementById("g3");
const addBtn = document.getElementById("addBtn");
const mercyBtn = document.getElementById("mercyBtn");
const studentsBox = document.getElementById("studentsBox");
const reportBox = document.getElementById("reportBox");

function showError(msg) {
  errorBox.textContent = msg;
  errorBox.classList.remove("d-none");
}

function clearError() {
  errorBox.textContent = "";
  errorBox.classList.add("d-none");
}

function renderStudents() {
  if (students.length === 0) {
    studentsBox.innerHTML = "لا يوجد طلاب بعد.";
    return;
  }

  const rows = students
    .map((st, idx) => {
      const data = st.toObject();
      return `
        <tr>
          <td>${idx + 1}</td>
          <td>${data.name}</td>
          <td>${data.attendance}%</td>
          <td>${data.grades.join(" / ")}</td>
          <td>${data.average}</td>
          <td><strong>${data.status}</strong></td>
        </tr>
      `;
    })
    .join("");

  studentsBox.innerHTML = `
    <div class="table-responsive">
      <table class="table table-bordered table-striped align-middle mb-0">
        <thead class="table-dark">
          <tr>
            <th>#</th>
            <th>الاسم</th>
            <th>الحضور</th>
            <th>الدرجات</th>
            <th>المتوسط</th>
            <th>الحالة</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
}

addBtn.addEventListener("click", () => {
  clearError();
  try {
    const student = new Student(
      studentNameInput.value,
      attendanceInput.value,
      [g1Input.value, g2Input.value, g3Input.value]
    );
    students.push(student);
    renderStudents();

    studentNameInput.value = "";
    attendanceInput.value = "";
    g1Input.value = "";
    g2Input.value = "";
    g3Input.value = "";
    studentNameInput.focus();
  } catch (err) {
    showError(err.message);
  }
});

mercyBtn.addEventListener("click", () => {
  clearError();

  const eligible = students.filter((st) => st.attendance >= 75 && st.getAverage() >= 45 && st.getAverage() < 50);

  if (eligible.length === 0) {
    reportBox.innerHTML = "لا يوجد طلاب مستحقون للجنة الرأفة حالياً.";
    return;
  }

  const results = eligible.map((st) => {
    const beforeAvg = st.getAverage();
    const outcome = st.applyMercyCommittee();
    return {
      name: st.name,
      beforeAvg,
      afterAvg: outcome.changed ? outcome.newAverage : beforeAvg,
      status: st.getStatus()
    };
  });

  renderStudents();

  const items = results
    .map(
      (r) =>
        `<li class="list-group-item"><strong>${r.name}</strong> — المتوسط قبل: ${r.beforeAvg} | بعد: ${r.afterAvg} | الحالة: <strong>${r.status}</strong></li>`
    )
    .join("");

  reportBox.innerHTML = `<ul class="list-group">${items}</ul>`;
});