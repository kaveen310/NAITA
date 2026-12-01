import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import zlib from 'node:zlib';
import { createServer } from 'node:http';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'naita-test-'));
process.env.SQLITE_PATH = path.join(tmpDir, 'test.sqlite');
process.env.UPLOAD_DIR = path.join(tmpDir, 'uploads');
process.env.JWT_SECRET = 'test-secret-for-automated-suite-only';
process.env.ADMIN_DEFAULT_EMAIL = 'admin@naita.gov.lk';
process.env.ADMIN_DEFAULT_PASSWORD = 'TestPassword@2026!';

const { createApp } = await import('../index.js');

const app = createApp();
const server = createServer(app);
await new Promise<void>((resolve) => server.listen(0, resolve));
const address = server.address() as { port: number };
const baseUrl = `http://127.0.0.1:${address.port}`;

test.after(() => {
  server.close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

test('Public API serves migrated NAITA homepage, courses, institutions, governance, news, and downloads', async () => {
  const homeRes = await fetch(`${baseUrl}/api/public/home`);
  assert.equal(homeRes.status, 200);
  const home = await homeRes.json();
  assert.equal(home.settings.dashboard_stats.active_learners, 24476);
  assert.equal(home.settings.dashboard_stats.total_courses, 142);
  assert.equal(home.categories.length, 11);

  const coursesRes = await fetch(`${baseUrl}/api/public/courses`);
  assert.equal(coursesRes.status, 200);
  const coursesData = await coursesRes.json();
  assert.equal(coursesData.total, 21);
  // Course 20 had fee 0.00 in official API — verify it is NOT falsely marked free/verified
  const masonry = coursesData.results.find((c: any) => c.id === 20);
  assert.ok(masonry);
  assert.equal(masonry.fee_verified, false);
  assert.match(masonry.fee_display, /currently being updated/i);

  const instRes = await fetch(`${baseUrl}/api/public/institutions`);
  const instData = await instRes.json();
  assert.equal(instData.total, 29);

  const govRes = await fetch(`${baseUrl}/api/public/governance`);
  const govData = await govRes.json();
  assert.equal(govData.profiles.length, 26);
  const vacantDir = govData.profiles.find((p: any) => p.is_vacant === 1);
  assert.ok(vacantDir);

  const dlRes = await fetch(`${baseUrl}/api/public/downloads`);
  const dlData = await dlRes.json();
  assert.equal(dlData.total, 10);
});

test('Online course registration generates unique reference number, persists application, and enforces verified tracking', async () => {
  const form = new FormData();
  form.append('courseId', '1');
  form.append('district', 'Colombo');
  form.append('institutionId', '1');
  form.append('institutionName', 'Automobile Engineering Training Institute');
  form.append('fullName', 'Test Applicant One');
  form.append('dateOfBirth', '2003-05-14');
  form.append('nationality', 'Sri Lankan');
  form.append('permanentAddress', 'No 10, Test Road, Colombo 05');
  form.append('mobile', '0771234567');
  form.append('email', 'applicant.test@example.com');
  form.append('educationLevel', 'G.C.E. O/L Passed');
  form.append('privacyAccepted', 'true');

  const submitRes = await fetch(`${baseUrl}/api/applications`, {
    method: 'POST',
    headers: { 'X-Requested-With': 'NAITA-Portal' },
    body: form,
  });
  assert.equal(submitRes.status, 201);
  const submitted = await submitRes.json();
  assert.match(submitted.referenceNumber, /^NAITA-\d{4}-[A-Z0-9]{6}$/);
  assert.equal(submitted.status, 'Submitted');

  // Wrong verification must fail
  const badTrack = await fetch(`${baseUrl}/api/applications/track`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'NAITA-Portal' },
    body: JSON.stringify({ referenceNumber: submitted.referenceNumber, verificationValue: 'wrong@example.com' }),
  });
  assert.equal(badTrack.status, 404);

  // Correct verification succeeds
  const goodTrack = await fetch(`${baseUrl}/api/applications/track`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'NAITA-Portal' },
    body: JSON.stringify({ referenceNumber: submitted.referenceNumber, verificationValue: '0771234567' }),
  });
  assert.equal(goodTrack.status, 200);
  const tracked = await goodTrack.json();
  assert.equal(tracked.status, 'Submitted');
  assert.equal(tracked.applicantName, 'Test Applicant One');
});

test('Public cannot access admin routes; RBAC & audit logging work for authorized officers', async () => {
  const unauthRes = await fetch(`${baseUrl}/api/admin/applications`);
  assert.equal(unauthRes.status, 401);

  // Login as Super Admin
  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'NAITA-Portal' },
    body: JSON.stringify({ email: 'admin@naita.gov.lk', password: 'TestPassword@2026!' }),
  });
  assert.equal(loginRes.status, 200);
  const { token } = await loginRes.json();
  assert.ok(token);

  // Fetch applications as Admin
  const appsRes = await fetch(`${baseUrl}/api/admin/applications`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(appsRes.status, 200);
  const apps = await appsRes.json();
  assert.ok(apps.length >= 1);

  // Update application status & verify audit log
  const patchRes = await fetch(`${baseUrl}/api/admin/applications/${apps[0].id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ status: 'Shortlisted', statusNotes: 'Scheduled for interview' }),
  });
  assert.equal(patchRes.status, 200);

  const logsRes = await fetch(`${baseUrl}/api/admin/audit-logs`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(logsRes.status, 200);
  const logs = await logsRes.json();
  assert.ok(logs.some((l: any) => l.action === 'UPDATE_APPLICATION_STATUS'));

  // Website Administrator (admin@naita.gov.lk) can inspect audit logs, NOT manage roles/staff (Super Admin only)
  const adminUsersRes = await fetch(`${baseUrl}/api/admin/users`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(adminUsersRes.status, 403);

  // Login as Course Manager — verify RBAC blocks User Management
  const cmLogin = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'NAITA-Portal' },
    body: JSON.stringify({ email: 'course.manager@naita.gov.lk', password: 'CourseMgr@2026!' }),
  });
  const cmData = await cmLogin.json();
  const cmUsersRes = await fetch(`${baseUrl}/api/admin/users`, {
    headers: { Authorization: `Bearer ${cmData.token}` },
  });
  assert.equal(cmUsersRes.status, 403);
});

test('Contact & Employer Partner inquiry endpoints persist valid requests and SEO sitemap returns XML', async () => {
  const contactRes = await fetch(`${baseUrl}/api/inquiries/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'NAITA-Portal' },
    body: JSON.stringify({
      inquiryType: 'Training Inquiry',
      fullName: 'Nimal Silva',
      email: 'nimal@example.com',
      subject: 'IETI Intake Dates',
      message: 'Please advise on upcoming intake dates for Welder NVQ 4.',
    }),
  });
  assert.equal(contactRes.status, 201);

  const sitemapRes = await fetch(`${baseUrl}/sitemap.xml`);
  assert.equal(sitemapRes.status, 200);
  const xml = await sitemapRes.text();
  assert.match(xml, /<urlset/);
  assert.match(xml, /\/courses\/1/);
});

test('NAITA AI Career Advisor recommends matching courses in EN, SI, and TA', async () => {
  const aiEn = await fetch(`${baseUrl}/api/ai/recommend`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'NAITA-Portal' },
    body: JSON.stringify({ query: 'I love cars and engines after O/L', lang: 'en', education: 'o/l' }),
  });
  assert.equal(aiEn.status, 200);
  const enData = await aiEn.json();
  assert.ok(enData.recommendedCourses.length >= 1);
  assert.match(enData.recommendedCourses[0].title, /Automobile/i);

  const aiSi = await fetch(`${baseUrl}/api/ai/recommend`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'NAITA-Portal' },
    body: JSON.stringify({ query: 'පරිගණක', lang: 'si' }),
  });
  assert.equal(aiSi.status, 200);
  const siData = await aiSi.json();
  assert.ok(siData.reply.length > 10);

  const aiTa = await fetch(`${baseUrl}/api/ai/recommend`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'NAITA-Portal' },
    body: JSON.stringify({ query: 'வாகன', lang: 'ta' }),
  });
  assert.equal(aiTa.status, 200);
  const taData = await aiTa.json();
  assert.ok(taData.reply.length > 10);
});

test('Master Staff Admin (naita / naita123) can login, inspect student details, add/edit staff, and update stats', async () => {
  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'NAITA-Portal' },
    body: JSON.stringify({ username: 'naita', password: 'naita123' }),
  });
  assert.equal(loginRes.status, 200);
  const loginData = await loginRes.json();
  assert.ok(loginData.token);
  assert.equal(loginData.user.username, 'naita');
  assert.equal(loginData.user.role, 'Super Administrator');

  const authHeaders = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'NAITA-Portal',
    Authorization: `Bearer ${loginData.token}`,
  };

  // Verify admin sees full application details
  const appsRes = await fetch(`${baseUrl}/api/admin/applications`, { headers: authHeaders });
  assert.equal(appsRes.status, 200);
  const apps = await appsRes.json();
  assert.ok(apps.length >= 1);
  assert.ok('permanent_address' in apps[0]);

  // Add another staff member
  const uniqueSuffix = Date.now();
  const staffRes = await fetch(`${baseUrl}/api/admin/users`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      username: `staff${uniqueSuffix}`,
      email: `staff${uniqueSuffix}@naita.gov.lk`,
      fullName: 'Kasun Perera',
      password: 'StaffPassword123',
      roleName: 'Admissions Officer',
      department: 'Admissions Division',
    }),
  });
  assert.equal(staffRes.status, 201);
  const createdStaff = await staffRes.json();
  assert.ok(createdStaff.id);

  // Update newly created staff member email, department, role & status
  const patchStaff = await fetch(`${baseUrl}/api/admin/users/${createdStaff.id}`, {
    method: 'PATCH',
    headers: authHeaders,
    body: JSON.stringify({
      email: `updated${uniqueSuffix}@naita.gov.lk`,
      department: 'Updated Digital Ops',
      roleName: 'Course Manager',
      isActive: false,
    }),
  });
  assert.equal(patchStaff.status, 200);

  // Confirm sole Super Administrator roster & details
  const allUsersRes = await fetch(`${baseUrl}/api/admin/users`, { headers: authHeaders });
  assert.equal(allUsersRes.status, 200);
  const allUsersPayload = await allUsersRes.json();
  const superAdmins = allUsersPayload.users.filter((u: any) => u.role_name === 'Super Administrator');
  assert.equal(superAdmins.length, 1);
  assert.equal(superAdmins[0].username, 'naita');

  // Clean up test staff member via DELETE
  const delStaff = await fetch(`${baseUrl}/api/admin/users/${createdStaff.id}`, {
    method: 'DELETE',
    headers: authHeaders,
  });
  assert.equal(delStaff.status, 200);

  // Read and save dashboard_stats setting
  const getStatsRes = await fetch(`${baseUrl}/api/admin/settings/dashboard_stats`, { headers: authHeaders });
  assert.equal(getStatsRes.status, 200);
  const stats = await getStatsRes.json();
  assert.ok(typeof stats.active_learners === 'number');

  const putStatsRes = await fetch(`${baseUrl}/api/admin/settings/dashboard_stats`, {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify(stats),
  });
  assert.equal(putStatsRes.status, 200);
});

test('Full Governance Profiles, Student Add/Edit/Delete, Institutions, Courses, Image Upload & Security Hardening', async () => {
  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'NAITA-Portal' },
    body: JSON.stringify({ username: 'naita', password: 'naita123' }),
  });
  assert.equal(loginRes.status, 200);
  assert.match(loginRes.headers.get('cache-control') || '', /no-store/);
  assert.equal(loginRes.headers.get('x-powered-by'), null);
  const { token } = await loginRes.json();
  const authHeaders = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'NAITA-Portal',
    Authorization: `Bearer ${token}`,
  };

  // 1. Add, Update (with profile picture add/remove), and Delete Governance Member
  const addProfRes = await fetch(`${baseUrl}/api/admin/profiles`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      group_type: 'board',
      role_title: 'Test Board Member',
      name: 'Dr. S. Perera',
      email: 's.perera@naita.gov.lk',
      profile_pic_url: '/naita-assets/images/default-avatar.jpg',
    }),
  });
  assert.equal(addProfRes.status, 201);
  const { id: profId } = await addProfRes.json();

  // Verify profile via admin and confirm public governance reflects verified status
  const clearPicRes = await fetch(`${baseUrl}/api/admin/profiles/${profId}`, {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({
      profile_pic_url: '',
      bio: 'Updated board member profile',
      verification_status: 'verified',
    }),
  });
  assert.equal(clearPicRes.status, 200);

  const pubGovRes = await fetch(`${baseUrl}/api/public/governance`);
  assert.equal(pubGovRes.status, 200);
  const pubGovData = await pubGovRes.json();
  const verifiedMember = pubGovData.profiles.find((p: any) => p.id === profId);
  assert.ok(verifiedMember);
  assert.equal(verifiedMember.verification_status, 'verified');

  const delProfRes = await fetch(`${baseUrl}/api/admin/profiles/${profId}`, {
    method: 'DELETE',
    headers: authHeaders,
  });
  assert.equal(delProfRes.status, 200);

  // 2. Add, Edit, and Remove Student Application Record
  const addStuRes = await fetch(`${baseUrl}/api/admin/applications`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      courseId: 1,
      district: 'Colombo',
      institutionName: 'IETI Werahera',
      fullName: 'Kaveesha Jayawardena',
      mobile: '0771234567',
      email: 'kaveesha@example.com',
      permanentAddress: 'No 12, High Level Rd, Maharagama',
    }),
  });
  assert.equal(addStuRes.status, 201);
  const { id: stuId } = await addStuRes.json();

  const editStuRes = await fetch(`${baseUrl}/api/admin/applications/${stuId}`, {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({ ol_results: '8 As including Maths & Science', status: 'Enrolled' }),
  });
  assert.equal(editStuRes.status, 200);

  const delStuRes = await fetch(`${baseUrl}/api/admin/applications/${stuId}`, {
    method: 'DELETE',
    headers: authHeaders,
  });
  assert.equal(delStuRes.status, 200);

  // 3. Add, Edit, and Remove Training Institution
  const addInstRes = await fetch(`${baseUrl}/api/admin/institutions`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      name: 'Test District Training Centre',
      district: 'Gampaha',
      institution_type: 'Training Centre',
      facilities: ['Workshop A', 'IT Lab'],
    }),
  });
  assert.equal(addInstRes.status, 201);
  const { id: instId } = await addInstRes.json();
  const editInstRes = await fetch(`${baseUrl}/api/admin/institutions/${instId}`, {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({ city: 'Negombo', phone1: '0312220000' }),
  });
  assert.equal(editInstRes.status, 200);
  const delInstRes = await fetch(`${baseUrl}/api/admin/institutions/${instId}`, {
    method: 'DELETE',
    headers: authHeaders,
  });
  assert.equal(delInstRes.status, 200);

  // 4. Reject spoofed non-PNG upload & accept valid PNG upload
  const fakeForm = new FormData();
  fakeForm.append('image', new Blob(['not a real png'], { type: 'image/png' }), 'fake.png');
  const fakeUploadRes = await fetch(`${baseUrl}/api/admin/upload-image`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'X-Requested-With': 'NAITA-Portal' },
    body: fakeForm,
  });
  assert.equal(fakeUploadRes.status, 400);

  const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d]);
  const validForm = new FormData();
  validForm.append('image', new Blob([pngBytes], { type: 'image/png' }), 'avatar.png');
  const validUploadRes = await fetch(`${baseUrl}/api/admin/upload-image`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'X-Requested-With': 'NAITA-Portal' },
    body: validForm,
  });
  assert.equal(validUploadRes.status, 201);
  const uploaded = await validUploadRes.json();
  assert.match(uploaded.url, /^\/naita-uploads\/media-/);

  // 5. Security: block cross-origin mutation & enforce brute-force lockout after 5 failures
  const csrfRes = await fetch(`${baseUrl}/api/inquiries/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://evil-attacker.example' },
    body: JSON.stringify({ inquiryType: 'Test', fullName: 'X', email: 'x@x.com', subject: 'X', message: 'test message' }),
  });
  assert.equal(csrfRes.status, 403);

  for (let i = 0; i < 5; i++) {
    const r = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'NAITA-Portal' },
      body: JSON.stringify({ username: 'probe_lockout_user', password: 'wrongpassword' }),
    });
    assert.equal(r.status, 401);
  }
  const lockedRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'NAITA-Portal' },
    body: JSON.stringify({ username: 'probe_lockout_user', password: 'wrongpassword' }),
  });
  assert.equal(lockedRes.status, 429);
});

test('Super Admin manages dynamic roles & portal areas, assigns students to District Offices, and District Student Manager sees district-scoped students', async () => {
  const saLogin = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'NAITA-Portal' },
    body: JSON.stringify({ username: 'naita', password: 'naita123' }),
  });
  assert.equal(saLogin.status, 200);
  const { token: saToken } = await saLogin.json();

  // 1. Dynamic RBAC Roles & Portal Areas CRUD (Super Admin only)
  const rolesRes = await fetch(`${baseUrl}/api/admin/roles`, {
    headers: { Authorization: `Bearer ${saToken}` },
  });
  assert.equal(rolesRes.status, 200);
  const rolesData = await rolesRes.json();
  assert.ok(rolesData.roles.some((r: any) => r.name === 'District Student Manager'));
  assert.ok(rolesData.permissionAreas.length >= 10);

  const createRoleRes = await fetch(`${baseUrl}/api/admin/roles`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${saToken}`,
      'X-Requested-With': 'NAITA-Portal',
    },
    body: JSON.stringify({
      name: 'District Audit Reviewer',
      description: 'Reviews district student admissions and audit logs',
      permissions: ['applications:read', 'audit:read'],
    }),
  });
  assert.equal(createRoleRes.status, 201);
  const createdRole = await createRoleRes.json();
  assert.equal(createdRole.id, 'district_audit_reviewer');

  const updateRoleRes = await fetch(`${baseUrl}/api/admin/roles/${createdRole.id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${saToken}`,
      'X-Requested-With': 'NAITA-Portal',
    },
    body: JSON.stringify({
      description: 'Updated role description',
      permissions: ['applications:read', 'courses:read', 'institutions:read'],
    }),
  });
  assert.equal(updateRoleRes.status, 200);
  const updatedRole = await updateRoleRes.json();
  assert.deepEqual(updatedRole.permissions, ['applications:read', 'courses:read', 'institutions:read']);

  const delRoleRes = await fetch(`${baseUrl}/api/admin/roles/${createdRole.id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${saToken}`, 'X-Requested-With': 'NAITA-Portal' },
  });
  assert.equal(delRoleRes.status, 200);

  // 2. Create two students and assign one to Colombo District Office + District Student Manager
  const mgrsRes = await fetch(`${baseUrl}/api/admin/district-managers`, {
    headers: { Authorization: `Bearer ${saToken}` },
  });
  assert.equal(mgrsRes.status, 200);
  const mgrs = await mgrsRes.json();
  const colomboMgr = mgrs.find((m: any) => m.username === 'colombo.manager');
  assert.ok(colomboMgr, 'Seeded colombo.manager District Student Manager should exist');

  const galleStudentRes = await fetch(`${baseUrl}/api/admin/applications`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${saToken}`,
      'X-Requested-With': 'NAITA-Portal',
    },
    body: JSON.stringify({
      courseId: 1,
      district: 'Galle',
      fullName: 'KASUN PERERA',
      mobile: '0771112233',
      email: 'kasun.student@example.com',
    }),
  });
  assert.equal(galleStudentRes.status, 201);
  const { id: assignedStudentId } = await galleStudentRes.json();

  const kandyStudentRes = await fetch(`${baseUrl}/api/admin/applications`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${saToken}`,
      'X-Requested-With': 'NAITA-Portal',
    },
    body: JSON.stringify({
      courseId: 1,
      district: 'Kandy',
      fullName: 'DILANI FERNANDO',
      mobile: '0774445566',
      email: 'dilani.kandy@example.com',
    }),
  });
  assert.equal(kandyStudentRes.status, 201);
  const { id: kandyStudentId } = await kandyStudentRes.json();

  // Assign Kasun to Colombo District Office & colomboMgr
  const assignRes = await fetch(`${baseUrl}/api/admin/applications/${assignedStudentId}/assign`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${saToken}`,
      'X-Requested-With': 'NAITA-Portal',
    },
    body: JSON.stringify({
      assignedDistrict: 'Colombo',
      assignedManagerId: colomboMgr.id,
      assignedInstitutionName: 'IETI Katubedda / Colombo District Office',
    }),
  });
  assert.equal(assignRes.status, 200);

  // 3. District Student Manager login sees assigned Colombo student, can update status, but is blocked from Kandy & Role Admin
  const dmLogin = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'NAITA-Portal' },
    body: JSON.stringify({ email: 'colombo.manager@naita.gov.lk', password: 'DistrictMgr@2026!' }),
  });
  assert.equal(dmLogin.status, 200);
  const dmData = await dmLogin.json();
  assert.equal(dmData.user.role, 'District Student Manager');
  assert.equal(dmData.user.assignedDistrict, 'Colombo');

  const dmAppsRes = await fetch(`${baseUrl}/api/admin/applications`, {
    headers: { Authorization: `Bearer ${dmData.token}` },
  });
  assert.equal(dmAppsRes.status, 200);
  const dmApps = await dmAppsRes.json();
  assert.ok(dmApps.some((a: any) => a.id === assignedStudentId));
  assert.ok(!dmApps.some((a: any) => a.id === kandyStudentId));

  const dmUpdateRes = await fetch(`${baseUrl}/api/admin/applications/${assignedStudentId}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${dmData.token}`,
      'X-Requested-With': 'NAITA-Portal',
    },
    body: JSON.stringify({ status: 'Shortlisted', statusNotes: 'Colombo District Manager reviewed' }),
  });
  assert.equal(dmUpdateRes.status, 200);

  const dmCrossDistrictRes = await fetch(`${baseUrl}/api/admin/applications/${kandyStudentId}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${dmData.token}`,
      'X-Requested-With': 'NAITA-Portal',
    },
    body: JSON.stringify({ status: 'Shortlisted', statusNotes: 'Unauthorized' }),
  });
  assert.equal(dmCrossDistrictRes.status, 403);

  const dmUsersBlockRes = await fetch(`${baseUrl}/api/admin/users`, {
    headers: { Authorization: `Bearer ${dmData.token}` },
  });
  assert.equal(dmUsersBlockRes.status, 403);
});

test('Submitted online application generates premium Official PDF with Gov & NAITA logos, uppercase English details (except email), and Signature/Date spaces', async () => {
  const form = new FormData();
  form.append('courseId', '1');
  form.append('district', 'Colombo');
  form.append('institutionId', '1');
  form.append('institutionName', 'Institute of Engineering Technology (IETI) — Katubedda');
  form.append('fullName', 'Kasun Bandara Wijeratne');
  form.append('dateOfBirth', '2003-08-19');
  form.append('nationality', 'Sri Lankan');
  form.append('nicOrPassport', '200323100456');
  form.append('gender', 'Male');
  form.append('permanentAddress', 'No. 45, High Level Road, Maharagama');
  form.append('mobile', '0775551234');
  form.append('email', 'Kasun.Student@Example.com');
  form.append('educationLevel', 'G.C.E. O/L Passed');
  form.append('olResults', '6 Passes including Maths A, Science B');
  form.append('preferredSchedule', 'Full-time (Weekdays)');
  form.append('privacyAccepted', 'true');

  const submitRes = await fetch(`${baseUrl}/api/applications`, {
    method: 'POST',
    headers: { 'X-Requested-With': 'NAITA-Portal' },
    body: form,
  });
  assert.equal(submitRes.status, 201);
  const sub = await submitRes.json();
  assert.ok(sub.referenceNumber);
  assert.ok(sub.pdfDownloadToken);
  assert.equal(sub.email, 'kasun.student@example.com');

  // Unauthorized request without token or verification must be rejected
  const unauthPdf = await fetch(`${baseUrl}/api/applications/${sub.referenceNumber}/pdf`);
  assert.equal(unauthPdf.status, 403);

  // Valid token downloads official PDF
  const pdfRes = await fetch(
    `${baseUrl}/api/applications/${sub.referenceNumber}/pdf?token=${encodeURIComponent(sub.pdfDownloadToken)}`
  );
  assert.equal(pdfRes.status, 200);
  assert.equal(pdfRes.headers.get('content-type'), 'application/pdf');
  assert.match(
    pdfRes.headers.get('content-disposition') || '',
    new RegExp(`NAITA-Application-${sub.referenceNumber}\\.pdf`)
  );

  const pdfBytes = Buffer.from(await pdfRes.arrayBuffer());
  assert.ok(pdfBytes.subarray(0, 8).toString('latin1').startsWith('%PDF-1.4'));
  assert.ok(pdfBytes.length > 15000, 'PDF should contain embedded Gov and NAITA logos');

  const pdfRawText = pdfBytes.toString('latin1');
  assert.match(pdfRawText, /\/ImGov/);
  assert.match(pdfRawText, /\/ImNaita/);

  // Inflate compressed page stream to inspect rendered strings
  const streams: string[] = [];
  let cursor = 0;
  while (true) {
    const startTag = pdfBytes.indexOf('stream\n', cursor, 'latin1');
    if (startTag === -1) break;
    const dataStart = startTag + 7;
    const endTag = pdfBytes.indexOf('\nendstream', dataStart, 'latin1');
    if (endTag === -1) break;
    const chunk = pdfBytes.subarray(dataStart, endTag);
    try {
      const inflated = zlib.inflateSync(chunk).toString('latin1');
      if (inflated.includes('DEMOCRATIC SOCIALIST REPUBLIC OF SRI LANKA')) {
        streams.push(inflated);
      }
    } catch {
      // non-page binary streams (JPEG DCTDecode etc.)
    }
    cursor = endTag + 10;
  }

  assert.ok(streams.length >= 1, 'Expected at least 1 inflated PDF page content stream');
  const pageContent = streams.join('\n');
  assert.match(pageContent, /DEMOCRATIC SOCIALIST REPUBLIC OF SRI LANKA/);
  assert.match(pageContent, /NATIONAL APPRENTICE AND INDUSTRIAL TRAINING AUTHORITY \\\(NAITA\\\)/);
  assert.match(pageContent, /KASUN BANDARA WIJERATNE/);
  assert.match(pageContent, /NO\. 45, HIGH LEVEL ROAD, MAHARAGAMA/);
  assert.match(pageContent, /kasun\.student@example\.com/);
  assert.ok(!pageContent.includes('KASUN.STUDENT@EXAMPLE.COM'), 'Email must NOT be converted to uppercase');
  assert.match(pageContent, /APPLICANT SIGNATURE/);
  assert.match(pageContent, /DATE \\\(DD \/ MM \/ YYYY\\\)/);

  // Tracker also returns pdfDownloadToken
  const trackRes = await fetch(`${baseUrl}/api/applications/track`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'NAITA-Portal' },
    body: JSON.stringify({
      referenceNumber: sub.referenceNumber,
      verificationValue: 'kasun.student@example.com',
    }),
  });
  assert.equal(trackRes.status, 200);
  const trackData = await trackRes.json();
  assert.equal(trackData.pdfDownloadToken, sub.pdfDownloadToken);
});
