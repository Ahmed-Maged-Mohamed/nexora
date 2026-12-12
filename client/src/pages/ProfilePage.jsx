import { useState } from 'react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Button, Card, ErrorBanner, Input, StatusBadge, Textarea } from '../components/UI.jsx';

// FR-10, FR-11, FR-12: Student/Company Profile + Change Password
export function ProfilePage() {
  const { user, refreshUser, showToast } = useAuth();
  const [error, setError] = useState('');
  const [pwError, setPwError] = useState('');

  const [studentForm, setStudentForm] = useState({
    fullName: user.studentProfile?.fullName || '',
    university: user.studentProfile?.university || '',
    faculty: user.studentProfile?.faculty || '',
    department: user.studentProfile?.department || '',
    level: user.studentProfile?.level || '',
    graduationYear: user.studentProfile?.graduationYear || '',
    gpa: user.studentProfile?.gpa || '',
    specialization: user.studentProfile?.specialization || '',
    skills: user.studentProfile?.skills || '',
    bio: user.studentProfile?.bio || '',
    portfolioLinks: user.studentProfile?.portfolioLinks || '',
  });

  const [companyForm, setCompanyForm] = useState({
    companyName: user.companyProfile?.companyName || '',
    industry: user.companyProfile?.industry || '',
    description: user.companyProfile?.description || '',
    website: user.companyProfile?.website || '',
    location: user.companyProfile?.location || '',
    size: user.companyProfile?.size || '',
    registrationRef: user.companyProfile?.registrationRef || '',
  });

  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });

  const saveProfile = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (user.role === 'STUDENT') {
        await api.put('/students/profile', {
          ...studentForm,
          graduationYear: studentForm.graduationYear ? Number(studentForm.graduationYear) : null,
        });
      } else if (user.role === 'COMPANY') {
        await api.put('/companies/profile', companyForm);
      }
      await refreshUser();
      showToast('Profile saved.');
    } catch (err) {
      setError(err.message);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setPwError('');
    try {
      await api.patch('/auth/password', pw);
      setPw({ currentPassword: '', newPassword: '' });
      showToast('Password changed.');
    } catch (err) {
      setPwError(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold">Profile & Security</h1>

      {user.role === 'STUDENT' && (
        <Card>
          <h2 className="mb-4 text-lg font-bold">Academic Profile</h2>
          <form onSubmit={saveProfile} className="grid gap-3 md:grid-cols-2">
            <div className="md:col-span-2"><ErrorBanner message={error} /></div>
            <Input label="Full Name" value={studentForm.fullName} onChange={(e) => setStudentForm({ ...studentForm, fullName: e.target.value })} required />
            <Input label="University" value={studentForm.university} onChange={(e) => setStudentForm({ ...studentForm, university: e.target.value })} />
            <Input label="Faculty" value={studentForm.faculty} onChange={(e) => setStudentForm({ ...studentForm, faculty: e.target.value })} />
            <Input label="Department" value={studentForm.department} onChange={(e) => setStudentForm({ ...studentForm, department: e.target.value })} />
            <Input label="Level" value={studentForm.level} onChange={(e) => setStudentForm({ ...studentForm, level: e.target.value })} />
            <Input label="Graduation Year" type="number" value={studentForm.graduationYear} onChange={(e) => setStudentForm({ ...studentForm, graduationYear: e.target.value })} />
            <Input label="GPA" value={studentForm.gpa} onChange={(e) => setStudentForm({ ...studentForm, gpa: e.target.value })} />
            <Input label="Specialization" value={studentForm.specialization} onChange={(e) => setStudentForm({ ...studentForm, specialization: e.target.value })} />
            <div className="md:col-span-2">
              <Input label="Skills (comma-separated)" value={studentForm.skills} onChange={(e) => setStudentForm({ ...studentForm, skills: e.target.value })} />
            </div>
            <div className="md:col-span-2">
              <Input label="Portfolio / GitHub Links" value={studentForm.portfolioLinks} onChange={(e) => setStudentForm({ ...studentForm, portfolioLinks: e.target.value })} />
            </div>
            <div className="md:col-span-2">
              <Textarea label="Bio" value={studentForm.bio} onChange={(e) => setStudentForm({ ...studentForm, bio: e.target.value })} />
            </div>
            <div className="md:col-span-2"><Button type="submit">Save Profile</Button></div>
          </form>
        </Card>
      )}

      {user.role === 'COMPANY' && (
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold">Company Profile</h2>
            <StatusBadge status={user.companyProfile?.verificationStatus} />
          </div>
          {user.companyProfile?.verificationNotes && (
            <p className="mb-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              Admin Notes: {user.companyProfile.verificationNotes}
            </p>
          )}
          <form onSubmit={saveProfile} className="grid gap-3 md:grid-cols-2">
            <div className="md:col-span-2"><ErrorBanner message={error} /></div>
            <Input label="Company Name" value={companyForm.companyName} onChange={(e) => setCompanyForm({ ...companyForm, companyName: e.target.value })} required />
            <Input label="Industry" value={companyForm.industry} onChange={(e) => setCompanyForm({ ...companyForm, industry: e.target.value })} />
            <Input label="Location / City" value={companyForm.location} onChange={(e) => setCompanyForm({ ...companyForm, location: e.target.value })} />
            <Input label="Company Size" value={companyForm.size} onChange={(e) => setCompanyForm({ ...companyForm, size: e.target.value })} />
            <Input label="Website" value={companyForm.website} onChange={(e) => setCompanyForm({ ...companyForm, website: e.target.value })} />
            <Input label="Registration Reference" value={companyForm.registrationRef} onChange={(e) => setCompanyForm({ ...companyForm, registrationRef: e.target.value })} />
            <div className="md:col-span-2">
              <Textarea label="Description" value={companyForm.description} onChange={(e) => setCompanyForm({ ...companyForm, description: e.target.value })} />
            </div>
            <div className="md:col-span-2"><Button type="submit">Save Company Profile</Button></div>
          </form>
        </Card>
      )}

      {/* FR-12: Change Password */}
      <Card>
        <h2 className="mb-4 text-lg font-bold">Change Password</h2>
        <form onSubmit={changePassword} className="space-y-3 max-w-md">
          <ErrorBanner message={pwError} />
          <Input label="Current Password" type="password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} required />
          <Input label="New Password (min 8 chars)" type="password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} required />
          <Button type="submit">Update Password</Button>
        </form>
      </Card>
    </div>
  );
}
