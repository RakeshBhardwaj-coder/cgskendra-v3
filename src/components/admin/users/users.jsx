import React, { useState, useEffect } from 'react';
import { db, isOwnerEmail, OWNER_EMAIL, OWNER_NAME } from '../../../firebase.js';
import { collection, getDocs, updateDoc, addDoc, doc, query, where, serverTimestamp } from 'firebase/firestore';
import './users.css';

function Users() {
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState('user');
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const querySnapshot = await getDocs(collection(db, 'users'));
      const list = querySnapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      setUsersList(list);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching users:", err);
      setLoading(false);
    }
  };

  const handleRoleToggle = async (usr) => {
    if (usr.owner || isOwnerEmail(usr.email)) {
      return;
    }
    const newRoleValue = usr.role === 'admin' ? 'user' : 'admin';
    if (window.confirm(`Are you sure you want to change role to ${newRoleValue}?`)) {
      try {
        await updateDoc(doc(db, 'users', usr.id), { role: newRoleValue });
        fetchUsers();
      } catch (err) {
        console.error("Error updating role:", err);
      }
    }
  };

  const handleAddOrUpdateUser = async (e) => {
    e.preventDefault();
    const cleanedEmail = newEmail.trim().toLowerCase();
    const cleanedName = newName.trim() || (isOwnerEmail(cleanedEmail) ? OWNER_NAME : '');
    if (!cleanedEmail) return;

    try {
      setSaving(true);
      setStatusMsg('');
      const isOwner = isOwnerEmail(cleanedEmail);
      const resolvedRole = isOwner ? 'admin' : newRole;

      const existingSnap = await getDocs(
        query(collection(db, 'users'), where('email', '==', cleanedEmail))
      );

      if (!existingSnap.empty) {
        await updateDoc(doc(db, 'users', existingSnap.docs[0].id), {
          name: cleanedName || existingSnap.docs[0].data().name || '',
          email: cleanedEmail,
          role: resolvedRole,
          owner: isOwner
        });
        setStatusMsg('User record updated.');
      } else {
        await addDoc(collection(db, 'users'), {
          name: cleanedName,
          email: cleanedEmail,
          role: resolvedRole,
          owner: isOwner,
          createdAt: serverTimestamp()
        });
        setStatusMsg('User added to Firestore.');
      }

      setNewName('');
      setNewEmail('');
      setNewRole('user');
      await fetchUsers();
    } catch (err) {
      console.error('Error saving user:', err);
      setStatusMsg('Could not save user record.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div style={{ padding: '30px', textAlign: 'center', color: 'var(--nm-text-muted)' }}>Loading Registered Users...</div>;

  return (
    <section className="admin-section active">
      <div className="admin-card panel" style={{ padding: '30px', background: 'var(--nm-surface)', borderRadius: '14px', border: '1px solid var(--nm-border)' }}>
        <h3 style={{ color: 'var(--nm-text-strong)' }}>Registered Platform Users ({usersList.length})</h3>
        <p style={{ fontSize: '13px', color: 'var(--nm-text-muted)', marginBottom: '20px' }}>
          Owner: {OWNER_NAME} ({OWNER_EMAIL}) · Role: admin. Manage registered users and roles below.
        </p>

        <form
          onSubmit={handleAddOrUpdateUser}
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '10px',
            marginBottom: '20px',
            alignItems: 'center'
          }}
        >
          <input
            type="text"
            placeholder="Full Name (e.g. Rakesh Bhardwaj)"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--nm-input-border)', background: 'var(--nm-input-bg)', color: 'var(--nm-input-text)', fontSize: '13px', flex: '1 1 180px' }}
          />
          <input
            type="email"
            required
            placeholder="Email (e.g. rakeshbhardwajtech@gmail.com)"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--nm-input-border)', background: 'var(--nm-input-bg)', color: 'var(--nm-input-text)', fontSize: '13px', flex: '1 1 220px' }}
          />
          <select
            value={newRole}
            onChange={(e) => setNewRole(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--nm-input-border)', background: 'var(--nm-input-bg)', color: 'var(--nm-input-text)', fontSize: '13px' }}
          >
            <option value="user">user</option>
            <option value="admin">admin</option>
          </select>
          <button type="submit" disabled={saving} className="btn-toggle-role" style={{ background: '#4f46e5', color: '#fff', borderColor: '#4f46e5' }}>
            {saving ? 'Saving...' : 'Add / Update User'}
          </button>
          {statusMsg && <span style={{ fontSize: '12px', color: 'var(--nm-success-text)', fontWeight: 600 }}>{statusMsg}</span>}
        </form>

        <div className="users-table-wrapper">
          <table className="users-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Email ID</th>
                <th>Role</th>
                <th>Joined Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {usersList.map((usr, idx) => {
                const isOwner = Boolean(usr.owner) || isOwnerEmail(usr.email);
                return (
                  <tr key={usr.id}>
                    <td>{idx + 1}</td>
                    <td>{usr.name || '—'}</td>
                    <td>{usr.email}</td>
                    <td>
                      <span className={`role-badge ${usr.role === 'admin' ? 'admin' : 'user'}`}>
                        {isOwner ? 'owner · admin' : (usr.role || 'user')}
                      </span>
                    </td>
                    <td>{usr.createdAt?.toDate ? usr.createdAt.toDate().toLocaleDateString() : 'N/A'}</td>
                    <td>
                      {isOwner ? (
                        <span style={{ fontSize: '12px', color: 'var(--nm-text-muted)', fontWeight: 600 }}>Protected Owner</span>
                      ) : (
                        <button onClick={() => handleRoleToggle(usr)} className="btn-toggle-role">
                          Toggle Role ({usr.role === 'admin' ? 'Make User' : 'Make Admin'})
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export default Users;