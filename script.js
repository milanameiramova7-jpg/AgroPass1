const defaultAnimals = [
  {id:1,inventory_number:'1047',iinzh:'KZ123456789',nickname:'Звёздочка',sex:'Корова',breed:'Голштинская',birth_date:'2021-04-12',mother:'Астра',father:'Марс',origin:'КХ «Северное»',group_name:'Группа А',status:'В стаде',note:'Высокая удойность'},
  {id:2,inventory_number:'1052',iinzh:'KZ123456790',nickname:'Бурёнка',sex:'Корова',breed:'Аулиекольская',birth_date:'2020-08-23',mother:'Роза',father:'Титан',origin:'Ферма №2',group_name:'Группа А',status:'В стаде',note:''},
  {id:3,inventory_number:'1061',iinzh:'KZ123456791',nickname:'Весна',sex:'Тёлка',breed:'Голштинская',birth_date:'2023-02-09',mother:'Звёздочка',father:'Орион',origin:'КХ «Северное»',group_name:'Ремонтные',status:'Наблюдение',note:'Контроль откорма'},
  {id:4,inventory_number:'1078',iinzh:'KZ123456792',nickname:'Лада',sex:'Корова',breed:'Голштинская',birth_date:'2022-06-18',mother:'Бурёнка',father:'Марс',origin:'КХ «Северное»',group_name:'Группа Б',status:'На лечении',note:'Лечебный осмотр'},
  {id:5,inventory_number:'1084',iinzh:'KZ123456793',nickname:'Милка',sex:'Корова',breed:'Симментальская',birth_date:'2019-11-30',mother:'Дана',father:'Вектор',origin:'Ферма №2',group_name:'Группа Б',status:'Выбыло',note:'Выбыло по акту'}
];

let animals = JSON.parse(localStorage.getItem('agropass_animals') || 'null') || defaultAnimals;

const vetRecords = [
  {date:'2026-11-28',animal:'1047 — Звёздочка',diagnosis:'Профилактический осмотр',medication:'Мультивитамин',dose:'10 мл',veterinarian:'А. Сулейменов'},
  {date:'2026-11-25',animal:'1078 — Лада',diagnosis:'Кетоз',medication:'Глюкоза 40%',dose:'500 мл',veterinarian:'Д. Иванова'},
  {date:'2026-11-20',animal:'1061 — Весна',diagnosis:'Наблюдение',medication:'—',dose:'—',veterinarian:'А. Сулейменов'}
];

const pageNames = {home:['Главная панель','Обзор поголовья и состояния молочного комплекса'],registry:['Реестр животных','Поиск и фильтрация поголовья'],passport:['Цифровой паспорт','Индивидуальная история животного'],veterinary:['Ветеринария','История ветеринарного обслуживания'],add:['Добавить животное','Создание новой записи в реестре'],import:['Импорт Excel','Просмотр таблиц молочного комплекса']};

function statusClass(status) {
  if (status === 'На лечение' || status === 'Наблюдение') return ' warning';
  if (status === 'Выбыло') return ' out';
  return '';
}

function esc(value) {
  return String(value ?? '').replace(/[&<>'"]/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char]));
}

function renderDashboard() {
  document.getElementById('totalAnimals').textContent = animals.length;
  document.getElementById('inHerd').textContent = animals.filter(a => a.status === 'В стаде').length;
  document.getElementById('departed').textContent = animals.filter(a => a.status === 'Выбыло').length;
  document.getElementById('groupsCount').textContent = new Set(animals.map(a => a.group_name).filter(Boolean)).size;
  document.getElementById('recentTable').innerHTML = animals.slice(0,5).map(a => `<tr><td><strong>${esc(a.inventory_number)}</strong></td><td>${esc(a.nickname || '—')}</td><td>${esc(a.breed)}</td><td>${esc(a.group_name)}</td><td><span class="status${statusClass(a.status)}">${esc(a.status)}</span></td></tr>`).join('') || '<tr><td colspan="5" class="empty">Нет данных</td></tr>';
}

function renderRegistry() {
  const search = document.getElementById('animalSearch').value.trim().toLowerCase();
  const group = document.getElementById('groupFilter').value;
  const status = document.getElementById('statusFilter').value;
  let filtered = animals.filter(a => (!search || [a.inventory_number,a.nickname,a.iinzh].some(v => String(v||'').toLowerCase().includes(search))) && (!group || a.group_name === group) && (!status || a.status === status));
  document.getElementById('registryCount').textContent = `Животные · ${filtered.length}`;
  document.getElementById('registryTable').innerHTML = filtered.map(a => `<tr><td>${a.id}</td><td><strong>${esc(a.inventory_number)}</strong></td><td>${esc(a.nickname || '—')}</td><td>${esc(a.sex)}</td><td>${esc(a.breed)}</td><td>${esc(a.group_name)}</td><td><span class="status${statusClass(a.status)}">${esc(a.status)}</span></td><td><button class="open-button" data-animal="${a.id}">Открыть</button></td></tr>`).join('') || '<tr><td colspan="8" class="empty">Животные не найдены</td></tr>';
}

function renderFilters() {
  const groups = [...new Set(animals.map(a => a.group_name).filter(Boolean))].sort();
  const statuses = [...new Set(animals.map(a => a.status).filter(Boolean))].sort();
  document.getElementById('groupFilter').innerHTML = '<option value="">Все группы</option>' + groups.map(v => `<option>${esc(v)}</option>`).join('');
  document.getElementById('statusFilter').innerHTML = '<option value="">Все статусы</option>' + statuses.map(v => `<option>${esc(v)}</option>`).join('');
}

function renderPassport(animalId) {
  if (!animals.length) { document.getElementById('passportContent').innerHTML = '<div class="empty">Нет животных</div>'; return; }
  const animal = animals.find(a => a.id === Number(animalId)) || animals[0];
  document.getElementById('passportList').innerHTML = animals.map(a => `<button class="passport-item${a.id === animal.id ? ' active' : ''}" data-animal="${a.id}"><strong>${esc(a.nickname || 'Без клички')} · ${esc(a.inventory_number)}</strong><small>${esc(a.breed)} · ${esc(a.group_name)}</small></button>`).join('');
  const fields = [['Инвентарный номер',animal.inventory_number],['ИИНЖ',animal.iinzh],['Кличка',animal.nickname],['Пол',animal.sex],['Порода',animal.breed],['Дата рождения',animal.birth_date],['Мать',animal.mother],['Отец',animal.father],['Происхождение',animal.origin],['Группа',animal.group_name],['Статус',animal.status],['Примечание',animal.note]];
  document.getElementById('passportContent').innerHTML = `<div class="passport-head"><div class="animal-avatar">🐄</div><div><span class="eyebrow">ЦИФРОВОЙ ПАСПОРТ</span><h3>${esc(animal.nickname || 'Без клички')}</h3><p>Инвентарный номер: ${esc(animal.inventory_number || 'Не указан')}</p></div></div><div class="passport-fields">${fields.map(([label,value]) => `<div class="field"><small>${esc(label)}</small><strong>${esc(value || 'Не указано')}</strong></div>`).join('')}</div>`;
}

function renderVet() {
  document.getElementById('vetTable').innerHTML = vetRecords.map(r => `<tr><td>${esc(r.date)}</td><td>${esc(r.animal)}</td><td>${esc(r.diagnosis)}</td><td>${esc(r.medication)}</td><td>${esc(r.dose)}</td><td>${esc(r.veterinarian)}</td></tr>`).join('');
}

function showPage(page) {
  document.querySelectorAll('.page').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(el => el.classList.toggle('active', el.dataset.page === page));
  document.getElementById(page).classList.add('active');
  document.getElementById('pageTitle').textContent = pageNames[page][0];
  document.getElementById('pageSubtitle').textContent = pageNames[page][1];
  document.querySelector('.sidebar').classList.remove('open');
  if (page === 'registry') renderRegistry();
  if (page === 'passport') renderPassport();
  window.scrollTo({top:0,behavior:'smooth'});
}

function showToast(message) {
  const toast = document.getElementById('toast'); toast.textContent = message; toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2600);
}

document.addEventListener('click', event => {
  const pageButton = event.target.closest('[data-page]');
  if (pageButton) showPage(pageButton.dataset.page);
  const animalButton = event.target.closest('[data-animal]');
  if (animalButton && animalButton.className === 'open-button') { showPage('passport'); renderPassport(animalButton.dataset.animal); }
  if (animalButton && animalButton.className.includes('passport-item')) renderPassport(animalButton.dataset.animal);
});

document.getElementById('menuToggle').addEventListener('click', () => document.querySelector('.sidebar').classList.toggle('open'));
document.getElementById('animalSearch').addEventListener('input', renderRegistry);
document.getElementById('groupFilter').addEventListener('change', renderRegistry);
document.getElementById('statusFilter').addEventListener('change', renderRegistry);

document.getElementById('animalForm').addEventListener('submit', event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.currentTarget).entries());
  const animal = {id:animals.length ? Math.max(...animals.map(a => a.id)) + 1 : 1,...data};
  animals.unshift(animal);
  localStorage.setItem('agropass_animals', JSON.stringify(animals));
  event.currentTarget.reset();
  renderDashboard(); renderFilters(); renderRegistry();
  showToast('Животное успешно добавлено');
  showPage('passport'); renderPassport(animal.id);
});

document.getElementById('excelFile').addEventListener('change', event => {
  const file = event.target.files[0];
  if (!file) return;
  document.getElementById('importResult').innerHTML = `<div class="import-result"><strong>${esc(file.name)}</strong><br>Файл выбран. На статическом GitHub Pages предварительный просмотр Excel требует библиотеки Excel или внешнего сервиса.</div>`;
  showToast('Файл выбран');
});

renderDashboard(); renderFilters(); renderRegistry(); renderPassport(); renderVet();
