/* ============================================
   SchoolMS — Lógica principal
   Conexión con API REST en localhost:8080
   ============================================ */

const API = 'http://localhost:8080/api';

/* ============================================
   NAVEGACIÓN ENTRE SECCIONES
   ============================================ */
function showSection(id, btn) {
  // Ocultar todas las secciones
  document.querySelectorAll('.section-card').forEach(s => {
    s.classList.remove('active');
    s.style.display = 'none';
  });
  // Quitar activo de botones nav
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));

  // Mostrar sección seleccionada
  const el = document.getElementById(id);
  el.classList.add('active');
  el.style.display = 'flex';
  btn.classList.add('active');

  // Si es matrículas, cargar los selects
  if (id === 'enrollments') {
    loadStudentOptions();
    loadTeacherOptions();
  }
}

/* ============================================
   TABS — FORMULARIO / LISTA
   ============================================ */
function stab(section, tabId, btn) {
  const formId = { students: 'sf', teachers: 'tf', enrollments: 'ef' }[section];
  const listId = { students: 'sl', teachers: 'tl', enrollments: 'el' }[section];

  document.querySelectorAll('#' + section + ' .tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');

  const showForm = (tabId === formId);
  document.getElementById(formId).style.display = showForm ? 'block' : 'none';
  document.getElementById(listId).style.display = showForm ? 'none' : 'block';
}

/* ============================================
   TOAST NOTIFICATIONS
   ============================================ */
function toast(msg, type = 'success') {
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  el.innerHTML = (type === 'success' ? '✅' : '❌') + ' ' + msg;
  document.getElementById('toasts').appendChild(el);
  setTimeout(() => {
    el.style.animation = 'tout 0.3s forwards';
    setTimeout(() => el.remove(), 300);
  }, 3500);
}

/* ============================================
   LOADING EN BOTONES
   ============================================ */
function setLoading(id, on) {
  const btn = document.getElementById(id);
  on ? btn.classList.add('loading') : btn.classList.remove('loading');
}

/* ============================================
   STATS — CONTADOR ANIMADO
   ============================================ */
async function loadStats() {
  try {
    const [s, t, e] = await Promise.all([
      fetch(API + '/students').then(r => r.json()),
      fetch(API + '/teachers').then(r => r.json()),
      fetch(API + '/enrollments').then(r => r.json())
    ]);
    animCount('stat-s', Array.isArray(s) ? s.length : 0);
    animCount('stat-t', Array.isArray(t) ? t.length : 0);
    animCount('stat-e', Array.isArray(e) ? e.length : 0);
  } catch {
    document.querySelectorAll('.stat-value').forEach(el => el.textContent = '–');
  }
}

function animCount(id, target) {
  const el = document.getElementById(id);
  let cur = 0;
  const step = Math.max(1, Math.ceil(target / 20));
  const iv = setInterval(() => {
    cur = Math.min(cur + step, target);
    el.textContent = cur;
    if (cur >= target) clearInterval(iv);
  }, 40);
}

/* ============================================
   ESTUDIANTES — CRUD
   ============================================ */
async function createStudent(e) {
  e.preventDefault();
  setLoading('bcs', true);

  const body = {
    name:      document.getElementById('sn').value,
    email:     document.getElementById('se').value,
    grade:     document.getElementById('sg').value,
    birthDate: document.getElementById('sb').value || null
  };

  try {
    const r = await fetch(API + '/students', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    if (!r.ok) { const err = await r.json(); throw new Error(err.message || 'Error al crear'); }
    toast('Estudiante creado exitosamente 🎉');
    e.target.reset();
    loadStats();
  } catch (err) { toast(err.message, 'error'); }

  setLoading('bcs', false);
}

async function loadStudents() {
  const tb = document.getElementById('stbody');
  tb.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:2rem;color:var(--text-faint)">Cargando...</td></tr>';

  try {
    const data = await fetch(API + '/students').then(r => r.json());
    if (!data.length) {
      tb.innerHTML = '<tr><td colspan="5"><div class="empty-state"><div class="empty-icon">👩‍🎓</div><p>No hay estudiantes aún</p></div></td></tr>';
      return;
    }
    tb.innerHTML = data.map(s => `
      <tr>
        <td><span class="badge bpink">#${s.id}</span></td>
        <td><strong>${s.name}</strong></td>
        <td style="color:var(--text-muted)">${s.email}</td>
        <td><span class="badge bpurple">${s.grade}</span></td>
        <td><div class="actions-cell">
          <button class="btn btn-danger" onclick="deleteStudent(${s.id})">🗑 Borrar</button>
        </div></td>
      </tr>`).join('');
  } catch {
    tb.innerHTML = '<tr><td colspan="5" style="color:red;text-align:center;padding:1rem">❌ Error conectando al backend</td></tr>';
  }
}

async function deleteStudent(id) {
  if (!confirm('¿Borrar este estudiante?')) return;
  try {
    await fetch(API + '/students/' + id, { method: 'DELETE' });
    toast('Estudiante eliminado');
    loadStudents();
    loadStats();
  } catch { toast('Error al eliminar', 'error'); }
}

async function loadStudentOptions() {
  const sel = document.getElementById('estu');
  try {
    const data = await fetch(API + '/students').then(r => r.json());
    sel.innerHTML = '<option value="">Selecciona...</option>' +
      data.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
  } catch {}
}

/* ============================================
   PROFESORES — CRUD
   ============================================ */
async function createTeacher(e) {
  e.preventDefault();
  setLoading('bct', true);

  const body = {
    name:    document.getElementById('tn').value,
    email:   document.getElementById('te').value,
    subject: document.getElementById('ts').value,
    phone:   document.getElementById('tp').value
  };

  try {
    const r = await fetch(API + '/teachers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    if (!r.ok) { const err = await r.json(); throw new Error(err.message || 'Error al crear'); }
    toast('Profesor creado exitosamente 🎉');
    e.target.reset();
    loadStats();
  } catch (err) { toast(err.message, 'error'); }

  setLoading('bct', false);
}

async function loadTeachers() {
  const tb = document.getElementById('ttbody');
  tb.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:2rem;color:var(--text-faint)">Cargando...</td></tr>';

  try {
    const data = await fetch(API + '/teachers').then(r => r.json());
    if (!data.length) {
      tb.innerHTML = '<tr><td colspan="6"><div class="empty-state"><div class="empty-icon">👨‍🏫</div><p>No hay profesores aún</p></div></td></tr>';
      return;
    }
    tb.innerHTML = data.map(t => `
      <tr>
        <td><span class="badge bpink">#${t.id}</span></td>
        <td><strong>${t.name}</strong></td>
        <td style="color:var(--text-muted)">${t.email}</td>
        <td><span class="badge bpurple">${t.subject}</span></td>
        <td>${t.phone || '–'}</td>
        <td><div class="actions-cell">
          <button class="btn btn-danger" onclick="deleteTeacher(${t.id})">🗑 Borrar</button>
        </div></td>
      </tr>`).join('');
  } catch {
    tb.innerHTML = '<tr><td colspan="6" style="color:red;text-align:center;padding:1rem">❌ Error conectando al backend</td></tr>';
  }
}

async function deleteTeacher(id) {
  if (!confirm('¿Borrar este profesor?')) return;
  try {
    await fetch(API + '/teachers/' + id, { method: 'DELETE' });
    toast('Profesor eliminado');
    loadTeachers();
    loadStats();
  } catch { toast('Error al eliminar', 'error'); }
}

async function loadTeacherOptions() {
  const sel = document.getElementById('etch');
  try {
    const data = await fetch(API + '/teachers').then(r => r.json());
    sel.innerHTML = '<option value="">Selecciona...</option>' +
      data.map(t => `<option value="${t.id}">${t.name}</option>`).join('');
  } catch {}
}

/* ============================================
   MATRÍCULAS — CRUD
   ============================================ */
async function createEnrollment(e) {
  e.preventDefault();
  setLoading('bce', true);

  const gradeVal = document.getElementById('egr').value;
  const body = {
    studentId:  parseInt(document.getElementById('estu').value),
    teacherId:  parseInt(document.getElementById('etch').value),
    status:     document.getElementById('est').value,
    gradeScore: gradeVal ? parseFloat(gradeVal) : null
  };

  try {
    const r = await fetch(API + '/enrollments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    if (!r.ok) { const err = await r.json(); throw new Error(err.message || 'Error al crear'); }
    toast('Matrícula creada exitosamente 🎉');
    e.target.reset();
    loadStats();
  } catch (err) { toast(err.message, 'error'); }

  setLoading('bce', false);
}

async function loadEnrollments() {
  const tb = document.getElementById('etbody');
  tb.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:2rem;color:var(--text-faint)">Cargando...</td></tr>';

  try {
    const data = await fetch(API + '/enrollments').then(r => r.json());
    if (!data.length) {
      tb.innerHTML = '<tr><td colspan="6"><div class="empty-state"><div class="empty-icon">📋</div><p>No hay matrículas aún</p></div></td></tr>';
      return;
    }
    const sc = { active: 'bgreen', inactive: 'bpink', completed: 'bpurple' };
    tb.innerHTML = data.map(en => `
      <tr>
        <td><span class="badge bpink">#${en.id}</span></td>
        <td><strong>${en.studentName}</strong></td>
        <td>${en.teacherName}</td>
        <td><span class="badge ${sc[en.status] || 'bpink'}">${en.status}</span></td>
        <td>${en.gradeScore != null ? en.gradeScore.toFixed(1) : '–'}</td>
        <td><div class="actions-cell">
          <button class="btn btn-danger" onclick="deleteEnrollment(${en.id})">🗑 Borrar</button>
        </div></td>
      </tr>`).join('');
  } catch {
    tb.innerHTML = '<tr><td colspan="6" style="color:red;text-align:center;padding:1rem">❌ Error conectando al backend</td></tr>';
  }
}

async function deleteEnrollment(id) {
  if (!confirm('¿Borrar esta matrícula?')) return;
  try {
    await fetch(API + '/enrollments/' + id, { method: 'DELETE' });
    toast('Matrícula eliminada');
    loadEnrollments();
    loadStats();
  } catch { toast('Error al eliminar', 'error'); }
}

/* ============================================
   INICIALIZACIÓN
   ============================================ */
document.addEventListener('DOMContentLoaded', () => {
  // Mostrar dashboard al cargar
  document.getElementById('dashboard').style.display = 'flex';
  loadStats();
});
