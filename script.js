// --- TOAST NOTIFICATION SYSTEM ---
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    
    let bgClass = 'bg-slate-800';
    let iconClass = 'fa-info-circle';
    
    if (type === 'success') { bgClass = 'bg-teal-600'; iconClass = 'fa-check-circle'; }
    if (type === 'error') { bgClass = 'bg-red-500'; iconClass = 'fa-exclamation-circle'; }
    if (type === 'warning') { bgClass = 'bg-amber-500'; iconClass = 'fa-exclamation-triangle'; }

    toast.className = `toast-enter flex items-center w-full max-w-xs p-4 space-x-3 text-white ${bgClass} rounded-xl shadow-2xl border border-white/10`;
    toast.innerHTML = `
        <i class="fas ${iconClass} text-lg"></i>
        <div class="text-sm font-medium">${message}</div>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => toast.remove(), 500);
    }, 3000);
}

// --- MOCK DATABASE & STATE MANAGEMENT ---
const DB_KEY = 'multiRoleDB';
const SESSION_KEY = 'multiRoleSession';
let db = { users: [], responders: [], incidents: [] };
let currentUser = null;
let userRole = null;
let mediaFiles = [];
let userMap = null;
let responderMap = null;
let publicMap = null;
let marker = null;
let currentLocation = null;
let responderMarkers = [];

// Chart Instances
let typeChartInstance = null;
let statusChartInstance = null;
let trendChartInstance = null;

document.addEventListener('DOMContentLoaded', () => {
    loadDB();
    checkSession();
    attachEventListeners();
});

function loadDB() {
    const storedDB = localStorage.getItem(DB_KEY);
    if (storedDB) db = JSON.parse(storedDB);
    else { 
        db.responders = [{ 
            userId: 'admin', 
            password: 'admin123', 
            name: 'Admin User', 
            phone: '0000000000',
            badgeNumber: 'B-001',
            station: 'Central Command'
        }];
        db.incidents = [
            { id: 'inc_1234567890', type: 'fire', description: 'Fire reported in downtown market', location: '123 Main Street, City Center', coordinates: { lat: 28.6139, lng: 77.2090 }, createdAt: new Date(Date.now() - 86400000).toISOString(), status: 'RESOLVED', reportedBy: '123456789012', notified: { police: true, ambulance: false, firestation: true }, media: [] },
            { id: 'inc_1234567891', type: 'accident', description: 'Two vehicle collision on highway', location: 'Highway 101, Mile 42', coordinates: { lat: 28.6239, lng: 77.2190 }, createdAt: new Date(Date.now() - 3600000).toISOString(), status: 'IN_PROGRESS', reportedBy: '123456789013', notified: { police: true, ambulance: true, firestation: false }, media: [] },
            { id: 'inc_1234567892', type: 'theft', description: 'Snatching near park gate', location: 'Central Park Gate 2', coordinates: { lat: 28.6039, lng: 77.1990 }, createdAt: new Date().toISOString(), status: 'OPEN', reportedBy: '123456789014', notified: { police: false, ambulance: false, firestation: false }, media: [] },
            { id: 'inc_1234567893', type: 'utilityissue', description: 'Power line down', location: 'Sector 4', coordinates: { lat: 28.6050, lng: 77.2050 }, createdAt: new Date(Date.now() - 7200000).toISOString(), status: 'RESOLVED', reportedBy: '123456789015', notified: { police: true, ambulance: false, firestation: false }, media: [] }
        ];
        saveDB(); 
    }
}
function saveDB() { localStorage.setItem(DB_KEY, JSON.stringify(db)); }
function checkSession() {
    const session = sessionStorage.getItem(SESSION_KEY);
    if (session) {
        const sessionData = JSON.parse(session);
        currentUser = sessionData.user;
        userRole = sessionData.role;
        showDashboard();
    } else showPage('landingPage');
}

function showPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
    document.getElementById(pageId).classList.remove('hidden');
    
    setTimeout(() => {
        if(userMap) userMap.invalidateSize();
        if(responderMap) responderMap.invalidateSize();
        if(publicMap) publicMap.invalidateSize();
    }, 100);

    if (pageId === 'userDashboardPage') {
        renderUserIncidents();
        initUserMap();
    }
    if (pageId === 'responderDashboardPage') {
        renderResponderIncidents();
    }
    if (pageId === 'publicIncidentsPage') {
        renderPublicIncidents();
        initPublicMap();
    }
}

function showUserAuth() { showPage('userLoginPage'); }
function showResponderAuth() { showPage('responderLoginPage'); }
function showPublicIncidents() { showPage('publicIncidentsPage'); }

function showDashboard() {
    if (userRole === 'user') {
        document.getElementById('profileUserName').textContent = currentUser.name;
        document.getElementById('dropdownName').textContent = currentUser.name;
        document.getElementById('dropdownId').textContent = currentUser.aadhar;
        showPage('userDashboardPage');
    } else if (userRole === 'responder') {
        document.getElementById('responderProfileUserName').textContent = currentUser.name;
        document.getElementById('responderDropdownName').textContent = currentUser.name;
        document.getElementById('responderDropdownId').textContent = currentUser.userId;
        showPage('responderDashboardPage');
    }
}

function attachEventListeners() {
    document.getElementById('userLoginForm').addEventListener('submit', handleUserLogin);
    document.getElementById('userRegisterForm').addEventListener('submit', handleUserRegistration);
    document.getElementById('sendOtpBtn').addEventListener('click', handleSendOtp);
    document.getElementById('responderLoginForm').addEventListener('submit', handleResponderLogin);
    document.getElementById('responderRegisterForm').addEventListener('submit', handleResponderRegistration);
    document.getElementById('sendResponderOtpBtn').addEventListener('click', handleSendResponderOtp);
    document.getElementById('incidentForm').addEventListener('submit', handleIncidentSubmit);
    document.getElementById('imageUpload').addEventListener('change', handleImageSelect);
    document.getElementById('videoUpload').addEventListener('change', handleVideoSelect);
    document.getElementById('audioUpload').addEventListener('change', handleAudioSelect);
    document.getElementById('profileModalForm').addEventListener('submit', handleProfileUpdate);
    
    document.getElementById('filterType').addEventListener('change', renderResponderIncidents);
    document.getElementById('filterStatus').addEventListener('change', renderResponderIncidents);
    document.getElementById('dateFilter').addEventListener('change', renderResponderIncidents);
    document.getElementById('placeFilter').addEventListener('input', renderResponderIncidents);
    
    document.getElementById('reportDateFrom').addEventListener('change', renderResponderReports);
    document.getElementById('reportDateTo').addEventListener('change', renderResponderReports);
    document.getElementById('reportTypeFilter').addEventListener('change', renderResponderReports);

    document.getElementById('publicFilterType').addEventListener('change', () => {
        renderPublicIncidents();
        initPublicMap();
    });
    document.getElementById('publicFilterStatus').addEventListener('change', () => {
        renderPublicIncidents();
        initPublicMap();
    });
}

// --- AUTHENTICATION LOGIC ---
let generatedOtp = null, generatedResponderOtp = null;
function handleSendOtp() { generatedOtp = '123456'; showToast(`OTP Sent: ${generatedOtp}`, 'success'); }
function handleSendResponderOtp() { generatedResponderOtp = '654321'; showToast(`OTP Sent: ${generatedResponderOtp}`, 'success'); }

function handleUserRegistration(e) { 
    e.preventDefault(); 
    if(document.getElementById('otp').value !== generatedOtp) { showToast('Invalid OTP.', 'error'); return; } 
    if(document.getElementById('regPassword').value !== document.getElementById('regConfirmPassword').value) { showToast('Passwords do not match.', 'error'); return; } 
    db.users.push({ aadhar: document.getElementById('regAadhar').value, name: document.getElementById('regName').value, phone: document.getElementById('regPhone').value, password: document.getElementById('regPassword').value }); 
    saveDB(); 
    showToast('Registration successful!', 'success'); 
    showPage('userLoginPage'); 
}

function handleUserLogin(e) { 
    e.preventDefault(); 
    const aadhar = document.getElementById('loginAadhar').value, password = document.getElementById('loginPassword').value; 
    const user = db.users.find(u => u.aadhar === aadhar && u.password === password); 
    if (user) { 
        currentUser = { name: user.name, aadhar: user.aadhar }; 
        userRole = 'user'; 
        sessionStorage.setItem(SESSION_KEY, JSON.stringify({ user: currentUser, role: userRole })); 
        showToast(`Welcome back, ${user.name}`, 'success'); 
        showDashboard(); 
    } else showToast('Invalid credentials.', 'error'); 
}

function handleResponderRegistration(e) { 
    e.preventDefault(); 
    if(document.getElementById('resOtp').value !== generatedResponderOtp) { showToast('Invalid OTP.', 'error'); return; } 
    if(document.getElementById('resRegPassword').value !== document.getElementById('resRegConfirmPassword').value) { showToast('Passwords do not match.', 'error'); return; } 
    db.responders.push({ 
        userId: document.getElementById('resRegId').value, 
        password: document.getElementById('resRegPassword').value, 
        name: document.getElementById('resRegName').value, 
        phone: document.getElementById('resRegPhone').value,
        badgeNumber: 'NEW',
        station: 'HQ'
    }); 
    saveDB(); 
    showToast('Responder Registration successful!', 'success'); 
    showPage('responderLoginPage'); 
}

function handleResponderLogin(e) { 
    e.preventDefault(); 
    const userId = document.getElementById('responderId').value, password = document.getElementById('responderPassword').value; 
    const responder = db.responders.find(r => r.userId === userId && r.password === password); 
    if (responder) { 
        currentUser = { 
            name: responder.name, 
            userId: responder.userId,
            badgeNumber: responder.badgeNumber || 'N/A',
            station: responder.station || 'Unassigned'
        }; 
        userRole = 'responder'; 
        sessionStorage.setItem(SESSION_KEY, JSON.stringify({ user: currentUser, role: userRole })); 
        showToast(`Responder Access Granted`, 'success'); 
        showDashboard(); 
    } else showToast('Invalid credentials.', 'error'); 
}

function handleLogout() { 
    sessionStorage.removeItem(SESSION_KEY); 
    currentUser = null; 
    userRole = null; 
    showToast('Logged out successfully', 'info'); 
    showPage('landingPage'); 
}

// --- DASHBOARD LOGIC ---
function handleIncidentSubmit(e) {
    e.preventDefault();
    const newIncident = {
        id: 'inc_' + Date.now(),
        type: document.getElementById('type').value,
        description: document.getElementById('description').value,
        location: document.getElementById('locationInput').value,
        coordinates: currentLocation || { lat: 28.6139, lng: 77.2090 },
        createdAt: new Date().toISOString(),
        status: 'OPEN',
        reportedBy: currentUser.aadhar,
        notified: { police: false, ambulance: false, firestation: false },
        media: mediaFiles
    };
    db.incidents.unshift(newIncident);
    saveDB();
    document.getElementById('incidentForm').reset();
    mediaFiles = [];
    currentLocation = null;
    if(marker) { userMap.removeLayer(marker); marker = null; }
    showToast('Incident reported successfully!', 'success');
    renderUserIncidents();
}

function renderUserIncidents() {
    const listEl = document.getElementById('userIncidentList');
    const userIncidents = db.incidents.filter(inc => inc.reportedBy === currentUser.aadhar);
    if (userIncidents.length === 0) { 
        listEl.innerHTML = `
            <div class="text-center py-12 glass-card rounded-xl border border-dashed border-slate-300">
                <i class="fas fa-clipboard-list text-4xl text-slate-300 mb-3"></i>
                <p class="text-slate-500">No incidents reported yet.</p>
            </div>`; 
        return; 
    }
    
    listEl.innerHTML = userIncidents.map(inc => {
        let statusColor = inc.status === 'RESOLVED' ? 'bg-green-100 text-green-700 ring-green-600/20' : 
                          inc.status === 'IN_PROGRESS' ? 'bg-amber-100 text-amber-700 ring-amber-600/20' : 
                          'bg-red-100 text-red-700 ring-red-600/20';
        let statusText = inc.status.replace('_', ' ');
        
        return `
        <div class="glass-card p-5 rounded-xl hover:shadow-lg transition-all">
            <div class="flex justify-between items-start mb-4">
                <div>
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ring-1 ring-inset ${statusColor}">
                        ${statusText}
                    </span>
                    <h3 class="text-lg font-bold text-slate-800 mt-2 capitalize">${inc.type} Incident</h3>
                </div>
                <span class="text-xs text-slate-400 font-mono bg-slate-50 px-2 py-1 rounded border border-slate-100">${inc.id.slice(-6)}</span>
            </div>
            
            <div class="space-y-3">
                <p class="text-slate-600 text-sm leading-relaxed">${inc.description}</p>
                
                <div class="flex items-center text-xs text-slate-500 gap-4">
                    <div class="flex items-center gap-1.5">
                        <i class="fas fa-map-marker-alt text-slate-400"></i>
                        ${inc.location}
                    </div>
                    <div class="flex items-center gap-1.5">
                        <i class="far fa-clock text-slate-400"></i>
                        ${new Date(inc.createdAt).toLocaleString()}
                    </div>
                </div>
                
                <div class="pt-3 border-t border-slate-100">
                    <p class="text-[10px] uppercase font-bold text-slate-400 mb-2">Emergency Services Status</p>
                    <div class="flex gap-2">
                        ${inc.notified.police ? `<span class="text-[10px] flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-1 rounded border border-blue-100"><i class="fas fa-check text-[8px]"></i> Police</span>` : `<span class="text-[10px] text-slate-400 px-2 py-1">Police</span>`}
                        ${inc.notified.ambulance ? `<span class="text-[10px] flex items-center gap-1 bg-red-50 text-red-700 px-2 py-1 rounded border border-red-100"><i class="fas fa-check text-[8px]"></i> Ambulance</span>` : `<span class="text-[10px] text-slate-400 px-2 py-1">Ambulance</span>`}
                        ${inc.notified.firestation ? `<span class="text-[10px] flex items-center gap-1 bg-orange-50 text-orange-700 px-2 py-1 rounded border border-orange-100"><i class="fas fa-check text-[8px]"></i> Fire</span>` : `<span class="text-[10px] text-slate-400 px-2 py-1">Fire</span>`}
                    </div>
                </div>
            </div>
        </div>
    `}).join('');
}

function renderResponderIncidents() {
    const filterType = document.getElementById('filterType').value;
    const filterStatus = document.getElementById('filterStatus').value;
    const dateFilter = document.getElementById('dateFilter').value;
    const placeFilter = document.getElementById('placeFilter').value.toLowerCase();
    
    const filtered = db.incidents.filter(inc => {
        const typeMatch = filterType === 'alltypes' || inc.type === filterType;
        const statusMatch = filterStatus === 'allstatuses' || inc.status === filterStatus;
        const dateMatch = !dateFilter || new Date(inc.createdAt).toISOString().split('T')[0] === dateFilter;
        const placeMatch = !placeFilter || (inc.location && inc.location.toLowerCase().includes(placeFilter));
        return typeMatch && statusMatch && dateMatch && placeMatch;
    });
    
    const listEl = document.getElementById('responderIncidentList');
    if (filtered.length === 0) { 
        listEl.innerHTML = '<div class="col-span-full text-center py-10 text-slate-400 glass-card rounded-xl">No incidents match your current filters.</div>'; 
        return; 
    }

    listEl.innerHTML = filtered.map(inc => {
        const statusColor = inc.status === 'RESOLVED' ? 'bg-green-500' : inc.status === 'IN_PROGRESS' ? 'bg-amber-500' : 'bg-red-500';
        return `
        <div class="glass-card rounded-xl p-4 flex flex-col justify-between group">
            <div class="cursor-pointer" onclick="focusOnIncident('${inc.id}')">
                <div class="flex justify-between items-start mb-3">
                    <div class="flex items-center gap-2">
                        <div class="w-2 h-2 rounded-full ${statusColor} animate-pulse"></div>
                        <h3 class="font-bold text-slate-800 capitalize">${inc.type}</h3>
                    </div>
                    <span class="text-[10px] text-slate-400 font-mono bg-slate-50 px-2 py-1 rounded border border-slate-100">${inc.id.slice(-6)}</span>
                </div>
                <p class="text-sm text-slate-600 mb-3 line-clamp-2">${inc.description}</p>
                <div class="flex items-center gap-2 text-xs text-slate-500 mb-2">
                    <i class="fas fa-map-marker-alt text-teal-600"></i>
                    <span class="truncate">${inc.location}</span>
                </div>
                <div class="text-[10px] text-slate-400">${new Date(inc.createdAt).toLocaleString()}</div>
            </div>
            
            <div class="mt-4 pt-3 border-t border-slate-100">
                <div class="grid grid-cols-1 gap-2">
                    <label class="text-[10px] uppercase font-bold text-slate-400">Update Status</label>
                    <select onchange="updateIncidentStatus('${inc.id}', this.value)" class="w-full text-xs bg-slate-50 border border-slate-200 rounded p-1.5 focus:ring-1 focus:ring-teal-500">
                        <option value="OPEN" ${inc.status === 'OPEN' ? 'selected' : ''}>Open</option>
                        <option value="IN_PROGRESS" ${inc.status === 'IN_PROGRESS' ? 'selected' : ''}>In Progress</option>
                        <option value="RESOLVED" ${inc.status === 'RESOLVED' ? 'selected' : ''}>Resolved</option>
                    </select>
                    
                    <div class="grid grid-cols-3 gap-2 mt-1">
                        <button onclick="event.stopPropagation(); notifyService('${inc.id}', 'police')" class="text-[10px] py-1.5 rounded border transition-colors flex items-center justify-center gap-1 ${inc.notified.police ? 'bg-blue-50 text-blue-600 border-blue-100' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}">
                            <i class="fas fa-shield-alt"></i> ${inc.notified.police ? 'Sent' : 'Police'}
                        </button>
                        <button onclick="event.stopPropagation(); notifyService('${inc.id}', 'ambulance')" class="text-[10px] py-1.5 rounded border transition-colors flex items-center justify-center gap-1 ${inc.notified.ambulance ? 'bg-red-50 text-red-600 border-red-100' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}">
                            <i class="fas fa-ambulance"></i> ${inc.notified.ambulance ? 'Sent' : 'EMS'}
                        </button>
                        <button onclick="event.stopPropagation(); notifyService('${inc.id}', 'firestation')" class="text-[10px] py-1.5 rounded border transition-colors flex items-center justify-center gap-1 ${inc.notified.firestation ? 'bg-orange-50 text-orange-600 border-orange-100' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}">
                            <i class="fas fa-fire-extinguisher"></i> ${inc.notified.firestation ? 'Sent' : 'Fire'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `}).join('');
}

function renderResponderReports() {
    const dateFrom = document.getElementById('reportDateFrom').value;
    const dateTo = document.getElementById('reportDateTo').value;
    const typeFilter = document.getElementById('reportTypeFilter').value;
    
    const filtered = db.incidents.filter(inc => {
        const incidentDate = new Date(inc.createdAt).toISOString().split('T')[0];
        const dateMatch = (!dateFrom || incidentDate >= dateFrom) && (!dateTo || incidentDate <= dateTo);
        const typeMatch = typeFilter === 'alltypes' || inc.type === typeFilter;
        return dateMatch && typeMatch;
    });
    
    const tbody = document.getElementById('reportsTableBody');
    tbody.innerHTML = filtered.map(inc => `
        <tr class="bg-white border-b hover:bg-slate-50 transition-colors">
            <td class="px-6 py-4 font-mono text-xs">${inc.id.slice(-8)}</td>
            <td class="px-6 py-4">${new Date(inc.createdAt).toLocaleDateString()}</td>
            <td class="px-6 py-4 capitalize">${inc.type}</td>
            <td class="px-6 py-4">
                <span class="${inc.status === 'RESOLVED' ? 'text-green-600' : inc.status === 'IN_PROGRESS' ? 'text-amber-600' : 'text-red-600'} font-medium text-xs uppercase">
                    ${inc.status.replace('_', ' ')}
                </span>
            </td>
            <td class="px-6 py-4">${inc.reportedBy}</td>
            <td class="px-6 py-4 text-right">
                <button onclick="focusOnIncident('${inc.id}')" class="text-teal-600 hover:text-teal-800 text-xs font-bold">View</button>
            </td>
        </tr>
    `).join('');
}

function renderPublicIncidents() {
    const filterType = document.getElementById('publicFilterType').value;
    const filterStatus = document.getElementById('publicFilterStatus').value;
    
    const filtered = db.incidents.filter(inc => {
        const typeMatch = filterType === 'alltypes' || inc.type === filterType;
        const statusMatch = filterStatus === 'allstatuses' || inc.status === filterStatus;
        return typeMatch && statusMatch;
    });
    
    const listEl = document.getElementById('publicIncidentList');
    if (filtered.length === 0) { 
        listEl.innerHTML = '<div class="text-center py-4 text-slate-400 text-sm">No incidents found in this area.</div>'; 
        return; 
    }
    
    listEl.innerHTML = filtered.map(inc => `
        <div class="glass-card p-4 rounded-xl cursor-pointer group" onclick="focusOnPublicIncident('${inc.id}')">
            <div class="flex justify-between items-start mb-2">
                <div class="flex items-center gap-2">
                    <span class="w-2 h-2 rounded-full ${inc.status === 'RESOLVED' ? 'bg-green-500' : inc.status === 'IN_PROGRESS' ? 'bg-amber-500' : 'bg-red-500'}"></span>
                    <h3 class="font-bold text-slate-800 capitalize text-sm">${inc.type}</h3>
                </div>
                <span class="text-[10px] px-2 py-0.5 rounded-full border ${inc.status === 'RESOLVED' ? 'bg-green-50 text-green-700 border-green-100' : inc.status === 'IN_PROGRESS' ? 'bg-amber-50 text-amber-700 border-amber-100' : 'bg-red-50 text-red-700 border-red-100'}">
                    ${inc.status.replace('_', ' ')}
                </span>
            </div>
            <p class="text-xs text-slate-500 mb-2 truncate group-hover:text-slate-700">${inc.description}</p>
            <div class="flex items-center gap-1.5 text-[10px] text-slate-400">
                <i class="fas fa-map-marker-alt"></i>
                <span class="truncate">${inc.location}</span>
                <span class="mx-1">•</span>
                <span>${new Date(inc.createdAt).toLocaleDateString()}</span>
            </div>
        </div>
    `).join('');
}

function updateIncidentStatus(id, newStatus) { 
    const inc = db.incidents.find(i => i.id === id); 
    if (inc) { 
        inc.status = newStatus; 
        saveDB(); 
        showToast(`Status updated to ${newStatus}`, 'info');
        renderResponderIncidents(); 
        renderResponderReports(); 
        if (responderMap) updateResponderMap();
        if(document.getElementById('analytics').classList.contains('active')) updateAnalytics();
    } 
}

function notifyService(incidentId, service) {
    const incident = db.incidents.find(i => i.id === incidentId);
    if (incident && !incident.notified[service]) {
        incident.notified[service] = true;
        saveDB();
        const serviceName = service.replace('firestation', 'Fire Station');
        showToast(`Dispatch sent to ${serviceName}`, 'success');
        renderResponderIncidents();
    } else if (incident && incident.notified[service]) {
        showToast(`${service} already notified`, 'warning');
    }
}

// --- PROFILE LOGIC ---
function showProfileModal(role) {
    const modal = document.getElementById('profileModal');
    const title = document.getElementById('profileModalTitle');
    const userFields = document.getElementById('userProfileFields');
    const responderFields = document.getElementById('responderProfileFields');
    
    userFields.classList.add('hidden');
    responderFields.classList.add('hidden');
    
    if (role === 'user') {
        title.textContent = 'My Profile';
        title.className = 'text-2xl font-bold text-blue-600';
        userFields.classList.remove('hidden');
        const user = db.users.find(u => u.aadhar === currentUser.aadhar);
        document.getElementById('modalProfileAadhar').value = user.aadhar;
        document.getElementById('modalProfileName').value = user.name;
        document.getElementById('modalProfilePhone').value = user.phone;
        document.getElementById('modalProfilePassword').value = '';
    } else if (role === 'responder') {
        title.textContent = 'Officer Profile';
        title.className = 'text-2xl font-bold text-teal-700';
        responderFields.classList.remove('hidden');
        
        const responder = db.responders.find(r => r.userId == currentUser.userId);
        if (!responder) {
            showToast('Error: Responder data not found.', 'error');
            return; 
        }

        document.getElementById('modalProfileResponderId').value = responder.userId;
        document.getElementById('modalProfileResponderName').value = responder.name || '';
        document.getElementById('modalProfileResponderPhone').value = responder.phone || '';
        document.getElementById('modalProfileBadge').value = responder.badgeNumber || '';
        document.getElementById('modalProfileStation').value = responder.station || '';
        document.getElementById('modalProfileResponderPassword').value = '';
    }
    
    modal.style.display = 'block';
}

function closeProfileModal() { document.getElementById('profileModal').style.display = 'none'; }

function handleProfileUpdate(event) {
    event.preventDefault();
    let userToUpdate, index;
    
    if (document.getElementById('userProfileFields').classList.contains('hidden') === false) {
        const aadhar = document.getElementById('modalProfileAadhar').value;
        index = db.users.findIndex(u => u.aadhar === aadhar);
        userToUpdate = db.users[index];
        userToUpdate.name = document.getElementById('modalProfileName').value;
        userToUpdate.phone = document.getElementById('modalProfilePhone').value;
        if (document.getElementById('modalProfilePassword').value) userToUpdate.password = document.getElementById('modalProfilePassword').value;
        currentUser.name = userToUpdate.name;
    } else {
        const userId = document.getElementById('modalProfileResponderId').value;
        index = db.responders.findIndex(r => r.userId == userId);
        
        if(index === -1) {
            showToast('Error updating profile: User not found.', 'error');
            return;
        }
        
        userToUpdate = db.responders[index];
        userToUpdate.name = document.getElementById('modalProfileResponderName').value;
        userToUpdate.phone = document.getElementById('modalProfileResponderPhone').value;
        userToUpdate.badgeNumber = document.getElementById('modalProfileBadge').value;
        userToUpdate.station = document.getElementById('modalProfileStation').value;
        
        if (document.getElementById('modalProfileResponderPassword').value) userToUpdate.password = document.getElementById('modalProfileResponderPassword').value;
        
        currentUser.name = userToUpdate.name;
        currentUser.badgeNumber = userToUpdate.badgeNumber; 
        currentUser.station = userToUpdate.station;

        document.getElementById('responderDropdownName').textContent = currentUser.name;
        document.getElementById('responderProfileUserName').textContent = currentUser.name;
    }
    
    saveDB();
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ user: currentUser, role: userRole }));
    showToast('Profile updated successfully!', 'success');
    closeProfileModal();
}

// --- MEDIA HANDLING ---
function handleImageSelect(event) {
    const files = event.target.files;
    for (let file of files) {
        const reader = new FileReader();
        reader.onload = (e) => {
            mediaFiles.push({ name: file.name, type: file.type, url: e.target.result, category: 'image' });
            showToast(`${file.name} added`, 'info');
        };
        reader.readAsDataURL(file);
    }
}
function handleVideoSelect(event) {
    const files = event.target.files;
    for (let file of files) {
        const reader = new FileReader();
        reader.onload = (e) => {
            mediaFiles.push({ name: file.name, type: file.type, url: e.target.result, category: 'video' });
            showToast(`${file.name} added`, 'info');
        };
        reader.readAsDataURL(file);
    }
}
function handleAudioSelect(event) {
    const files = event.target.files;
    for (let file of files) {
        const reader = new FileReader();
        reader.onload = (e) => {
            mediaFiles.push({ name: file.name, type: file.type, url: e.target.result, category: 'audio' });
            showToast(`${file.name} added`, 'info');
        };
        reader.readAsDataURL(file);
    }
}

// --- TAB LOGIC ---
function showResponderTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-button').forEach(btn => {
        btn.classList.remove('active', 'border-teal-600', 'text-teal-600');
        btn.classList.add('border-transparent');
    });
    
    document.getElementById(tabName).classList.add('active');
    const activeBtn = document.getElementById(tabName + 'Tab');
    activeBtn.classList.add('active', 'border-teal-600', 'text-teal-600');
    activeBtn.classList.remove('border-transparent');
    
    if (tabName === 'reports') renderResponderReports();
    else if (tabName === 'map') setTimeout(() => initResponderMap(), 200);
    else if (tabName === 'analytics') updateAnalytics();
}

// --- DROPDOWN LOGIC ---
function toggleProfileDropdown(dropdownId) {
    const dropdown = document.getElementById(dropdownId || 'profileDropdown');
    const isHidden = dropdown.classList.contains('hidden');
    document.querySelectorAll('[id$="ProfileDropdown"]').forEach(d => d.classList.add('hidden'));
    if(isHidden) dropdown.classList.remove('hidden');
}

window.onclick = function(event) {
    if (!event.target.closest('#user-menu-button') && !event.target.closest('#responder-menu-button') && !event.target.closest('[id$="ProfileDropdown"]')) {
        document.querySelectorAll('[id$="ProfileDropdown"]').forEach(dropdown => dropdown.classList.add('hidden'));
    }
}

// --- MAP FUNCTIONS ---
function initUserMap() {
    if (!userMap) {
        userMap = L.map('userMap').setView([28.6139, 77.2090], 13);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OSM' }).addTo(userMap);
        userMap.on('click', function(e) { setMarker(e.latlng); });
    }
    if (marker) { userMap.removeLayer(marker); marker = null; }
}

function initResponderMap() {
    const mapContainer = document.getElementById('responderMap');
    if (!mapContainer._leaflet_id) {
        responderMap = L.map('responderMap').setView([28.6139, 77.2090], 12);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OSM' }).addTo(responderMap);
    }
    updateResponderMap();
}

function updateResponderMap() {
    responderMarkers.forEach(marker => responderMap.removeLayer(marker));
    responderMarkers = [];
    
    const filterType = document.getElementById('mapFilterType').value;
    const filterStatus = document.getElementById('mapFilterStatus').value;
    
    db.incidents.forEach(inc => {
        const typeMatch = filterType === 'alltypes' || inc.type === filterType;
        const statusMatch = filterStatus === 'allstatuses' || inc.status === filterStatus;
        
        if (inc.coordinates && typeMatch && statusMatch) {
            const color = inc.status === 'RESOLVED' ? '#10b981' : inc.status === 'IN_PROGRESS' ? '#f59e0b' : '#ef4444';
            
            const circle = L.circleMarker([inc.coordinates.lat, inc.coordinates.lng], {
                radius: 10, fillColor: color, color: '#fff', weight: 2, opacity: 1, fillOpacity: 0.9
            }).addTo(responderMap);
            
            circle.bindPopup(`
                <div class="font-sans text-sm p-1">
                    <h3 class="font-bold capitalize text-slate-800">${inc.type}</h3>
                    <p class="text-slate-600 text-xs mb-1">${inc.description}</p>
                    <div class="font-bold text-xs mb-1" style="color:${color}">${inc.status.replace('_', ' ')}</div>
                    <p class="text-[10px] text-slate-400">${inc.location}</p>
                </div>
            `);
            responderMarkers.push(circle);
        }
    });
}

function initPublicMap() {
    const mapContainer = document.getElementById('publicMap');
    if (!mapContainer._leaflet_id) {
        publicMap = L.map('publicMap').setView([28.6139, 77.2090], 12);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OSM' }).addTo(publicMap);
    }
    
    publicMap.eachLayer(layer => { if (layer instanceof L.CircleMarker) publicMap.removeLayer(layer); });
    
    const filterType = document.getElementById('publicFilterType').value;
    const filterStatus = document.getElementById('publicFilterStatus').value;
    
    db.incidents.forEach(inc => {
        const typeMatch = filterType === 'alltypes' || inc.type === filterType;
        const statusMatch = filterStatus === 'allstatuses' || inc.status === filterStatus;
        
        if (inc.coordinates && typeMatch && statusMatch) {
            const color = inc.status === 'RESOLVED' ? '#10b981' : inc.status === 'IN_PROGRESS' ? '#f59e0b' : '#ef4444';
            L.circleMarker([inc.coordinates.lat, inc.coordinates.lng], {
                radius: 8, fillColor: color, color: '#fff', weight: 1, opacity: 1, fillOpacity: 0.8
            }).addTo(publicMap).bindPopup(`<b>${inc.type}</b><br>${inc.description}`);
        }
    });
}

function setMarker(latlng) {
    if (marker) userMap.removeLayer(marker);
    marker = L.marker(latlng).addTo(userMap);
    currentLocation = { lat: latlng.lat, lng: latlng.lng };
    document.getElementById('locationInput').value = `${latlng.lat.toFixed(5)}, ${latlng.lng.toFixed(5)}`;
}

function getCurrentLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(function(position) {
            const latlng = L.latLng(position.coords.latitude, position.coords.longitude);
            userMap.setView(latlng, 16);
            setMarker(latlng);
            showToast('Location found', 'success');
        }, function() { showToast('Geolocation failed', 'error'); });
    } else { showToast('Browser unsupported', 'error'); }
}

function focusOnIncident(incidentId) {
    const inc = db.incidents.find(i => i.id === incidentId);
    if (inc && inc.coordinates) {
        showResponderTab('map');
        setTimeout(() => {
            if (responderMap) {
                responderMap.setView([inc.coordinates.lat, inc.coordinates.lng], 15);
            }
        }, 300);
    }
}

function focusOnPublicIncident(incidentId) {
    const inc = db.incidents.find(i => i.id === incidentId);
    if (inc && inc.coordinates && publicMap) {
        publicMap.setView([inc.coordinates.lat, inc.coordinates.lng], 15);
    }
}

function applyMapFilters() { updateResponderMap(); }

// --- ANALYTICS LOGIC ---
function updateAnalytics() {
    const total = db.incidents.length;
    const active = db.incidents.filter(i => i.status !== 'RESOLVED').length;
    const fire = db.incidents.filter(i => i.type === 'fire').length;

    document.getElementById('kpiTotal').textContent = total;
    document.getElementById('kpiActive').textContent = active;
    document.getElementById('kpiFire').textContent = fire;

    const types = {};
    db.incidents.forEach(i => {
        const t = i.type.replace('utilityissue', 'Utility').replace('_', ' ');
        types[t] = (types[t] || 0) + 1;
    });

    const statuses = { Open: 0, In_Progress: 0, Resolved: 0 };
    db.incidents.forEach(i => {
        if (i.status === 'OPEN') statuses.Open++;
        else if (i.status === 'IN_PROGRESS') statuses.In_Progress++;
        else statuses.Resolved++;
    });

    const hours = Array.from({length: 24}, (_, i) => `${i}:00`);
    const hourlyCounts = new Array(24).fill(0);
    db.incidents.forEach(i => {
        const hour = new Date(i.createdAt).getHours();
        hourlyCounts[hour]++;
    });

    if(typeChartInstance) typeChartInstance.destroy();
    if(statusChartInstance) statusChartInstance.destroy();
    if(trendChartInstance) trendChartInstance.destroy();

    const ctxType = document.getElementById('typeChart').getContext('2d');
    typeChartInstance = new Chart(ctxType, {
        type: 'doughnut',
        data: {
            labels: Object.keys(types),
            datasets: [{
                data: Object.values(types),
                backgroundColor: ['#3b82f6', '#ef4444', '#f59e0b', '#10b981', '#6366f1'],
                borderWidth: 0
            }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right' } } }
    });

    const ctxStatus = document.getElementById('statusChart').getContext('2d');
    statusChartInstance = new Chart(ctxStatus, {
        type: 'bar',
        data: {
            labels: ['Open', 'In Progress', 'Resolved'],
            datasets: [{
                label: 'Incidents',
                data: [statuses.Open, statuses.In_Progress, statuses.Resolved],
                backgroundColor: ['#ef4444', '#f59e0b', '#10b981'],
                borderRadius: 4
            }]
        },
        options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true, grid: { display: false } }, x: { grid: { display: false } } }, plugins: { legend: { display: false } } }
    });

    const ctxTrend = document.getElementById('trendChart').getContext('2d');
    trendChartInstance = new Chart(ctxTrend, {
        type: 'line',
        data: {
            labels: hours,
            datasets: [{
                label: 'Incidents Reported',
                data: hourlyCounts,
                borderColor: '#0d9488',
                backgroundColor: 'rgba(13, 148, 136, 0.1)',
                fill: true,
                tension: 0.4,
                pointRadius: 2
            }]
        },
        options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } }, x: { ticks: { maxTicksLimit: 8 } } }, plugins: { legend: { display: false } } }
    });
}