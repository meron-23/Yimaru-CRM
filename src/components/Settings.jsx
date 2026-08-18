import React, { useState } from 'react';
import { changeUserPassword, registerStaffUser } from '../firebase/authService';
import { Field } from './Common';

export default function Settings({ user, role }) {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwError, setPwError] = useState("");
  const [pwSuccess, setPwSuccess] = useState("");
  const [pwLoading, setPwLoading] = useState(false);

  const [staffEmail, setStaffEmail] = useState("");
  const [staffPassword, setStaffPassword] = useState("");
  const [staffName, setStaffName] = useState("");
  const [staffRole, setStaffRole] = useState("Admission Officer");
  const [staffError, setStaffError] = useState("");
  const [staffSuccess, setStaffSuccess] = useState("");
  const [staffLoading, setStaffLoading] = useState(false);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!newPassword) {
      setPwError("New password is required.");
      return;
    }
    if (newPassword.length < 6) {
      setPwError("Password must be at least 6 characters.");
      return;
    }
    setPwLoading(true);
    setPwError("");
    setPwSuccess("");

    const res = await changeUserPassword(newPassword);
    setPwLoading(false);
    if (res.success) {
      setPwSuccess("Password updated successfully.");
      setNewPassword("");
    } else {
      setPwError(res.error);
    }
  };

  const handleRegisterStaff = async (e) => {
    e.preventDefault();
    if (!staffEmail.trim() || !staffPassword || !staffName.trim()) {
      setStaffError("All fields are required.");
      return;
    }
    if (staffPassword.length < 6) {
      setStaffError("Password must be at least 6 characters.");
      return;
    }
    setStaffLoading(true);
    setStaffError("");
    setStaffSuccess("");

    const res = await registerStaffUser(staffEmail, staffPassword, staffName, staffRole);
    setStaffLoading(false);
    if (res.success) {
      setStaffSuccess(`Staff user ${staffName} registered successfully.`);
      setStaffEmail("");
      setStaffPassword("");
      setStaffName("");
      setStaffRole("Admission Officer");
    } else {
      setStaffError(res.error);
    }
  };

  return (
    <div className="page">
      <header className="phead">
        <div><h1>Settings</h1><p className="sub">Manage your credentials and team roles.</p></div>
      </header>

      <div className="dash-grid">
        <section className="card">
          <h2 className="card-h">Change Password</h2>
          <form onSubmit={handlePasswordChange}>
            <Field label="New Password">
              <input 
                type="password" 
                value={newPassword} 
                onChange={(e) => setNewPassword(e.target.value)} 
                placeholder="At least 6 characters" 
                required
                disabled={pwLoading}
              />
            </Field>
            <button type="submit" className="btn primary" disabled={pwLoading} style={{ marginTop: '10px' }}>
              {pwLoading ? "Updating..." : "Update Password"}
            </button>
            {pwSuccess && <p style={{ color: 'var(--green)', fontSize: '13px', marginTop: '10px', fontWeight: 'bold' }}>{pwSuccess}</p>}
            {pwError && <p style={{ color: 'var(--red)', fontSize: '13px', marginTop: '10px', fontWeight: 'bold' }}>{pwError}</p>}
          </form>
        </section>

        {role === "Owner" ? (
          <section className="card">
            <h2 className="card-h">Register Team Member</h2>
            <p className="card-note">Create accounts for Admin or Admission Officers. Only owners can register new staff.</p>
            <form onSubmit={handleRegisterStaff}>
              <Field label="Display Name">
                <input 
                  type="text" 
                  value={staffName} 
                  onChange={(e) => setStaffName(e.target.value)} 
                  placeholder="e.g. John Doe"
                  required
                  disabled={staffLoading}
                />
              </Field>
              <Field label="Email Address">
                <input 
                  type="email" 
                  value={staffEmail} 
                  onChange={(e) => setStaffEmail(e.target.value)} 
                  placeholder="email@yimaru.academy"
                  required
                  disabled={staffLoading}
                />
              </Field>
              <Field label="Initial Password">
                <input 
                  type="password" 
                  value={staffPassword} 
                  onChange={(e) => setStaffPassword(e.target.value)} 
                  placeholder="At least 6 characters"
                  required
                  disabled={staffLoading}
                />
              </Field>
              <Field label="Role">
                <select value={staffRole} onChange={(e) => setStaffRole(e.target.value)} disabled={staffLoading}>
                  <option value="Admission Officer">Admission Officer</option>
                  <option value="Admin">Admin</option>
                  <option value="Owner">Owner</option>
                </select>
              </Field>
              <button type="submit" className="btn primary" disabled={staffLoading} style={{ marginTop: '10px' }}>
                {staffLoading ? "Registering..." : "Register Staff"}
              </button>
              {staffSuccess && <p style={{ color: 'var(--green)', fontSize: '13px', marginTop: '10px', fontWeight: 'bold' }}>{staffSuccess}</p>}
              {staffError && <p style={{ color: 'var(--red)', fontSize: '13px', marginTop: '10px', fontWeight: 'bold' }}>{staffError}</p>}
            </form>
          </section>
        ) : (
          <section className="card">
            <h2 className="card-h">Team Members</h2>
            <p className="card-note">You are logged in as {role}. Only team members with the **Owner** role can provision new staff accounts.</p>
          </section>
        )}
      </div>
    </div>
  );
}
