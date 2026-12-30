import React, { useState, useEffect } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../../firebase.js';

const DEFAULT_RULES = [
  'साधना पाठ्यक्रम में प्रवेश पूर्णतः स्वेच्छा एवं अनुशासन पर आधारित है।',
  'आवेदन पत्र में दी गई सभी जानकारियाँ एवं दस्तावेज़ (आधार/फोटो) सत्य एवं स्पष्ट होने चाहिए।',
  'गुरु मार्गदर्शन एवं केंद्र द्वारा निर्धारित नियमों का पालन करना अनिवार्य होगा।',
  'शुल्क/शक्ति राशि एवं प्रक्रिया की सभी शर्तें पंजीकरण से पूर्व भली-भाँति समझ ली गई हैं।',
  'अपूर्ण या गलत जानकारी पाए जाने पर पंजीकरण निरस्त किया जा सकता है।',
];

function AdminRules() {
  const [title, setTitle] = useState('नियम एवं शर्तें (Rules & Conditions)');
  const [subtitle, setSubtitle] = useState('पंजीकरण एवं साधना प्रवेश हेतु आवश्यक दिशा-निर्देश');
  const [rules, setRules] = useState(DEFAULT_RULES);
  const [newRuleText, setNewRuleText] = useState('');
  const [footerNote, setFooterNote] = useState('मैंने उपरोक्त सभी नियम एवं शर्तें ध्यानपूर्वक पढ़ी व समझी हैं और मैं इनका पालन करने हेतु सहमत हूँ।');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    const fetchRules = async () => {
      try {
        setLoading(true);
        const docSnap = await getDoc(doc(db, 'settings', 'registrationRules'));
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data.title) setTitle(data.title);
          if (data.subtitle !== undefined) setSubtitle(data.subtitle);
          if (Array.isArray(data.rules) && data.rules.length > 0) setRules(data.rules);
          if (data.footerNote !== undefined) setFooterNote(data.footerNote);
        }
      } catch (err) {
        console.error('Error fetching rules:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRules();
  }, []);

  const handleAddRule = () => {
    const trimmed = newRuleText.trim();
    if (!trimmed) return;
    setRules((prev) => [...prev, trimmed]);
    setNewRuleText('');
  };

  const handleRuleChange = (index, value) => {
    setRules((prev) => prev.map((r, i) => (i === index ? value : r)));
  };

  const handleMoveRule = (index, dir) => {
    const target = index + dir;
    if (target < 0 || target >= rules.length) return;
    const copy = [...rules];
    const tmp = copy[index];
    copy[index] = copy[target];
    copy[target] = tmp;
    setRules(copy);
  };

  const handleDeleteRule = (index) => {
    setRules((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    try {
      setSaving(true);
      const cleanedRules = rules.map((r) => r.trim()).filter(Boolean);
      await setDoc(
        doc(db, 'settings', 'registrationRules'),
        {
          title: title.trim() || 'नियम एवं शर्तें (Rules & Conditions)',
          subtitle: subtitle.trim(),
          rules: cleanedRules,
          footerNote: footerNote.trim(),
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
      setRules(cleanedRules);
      setStatusMsg('Rules & Conditions successfully saved! Yeh printed registration sheet par dikhenge.');
    } catch (err) {
      console.error('Error saving rules:', err);
      setStatusMsg('Error saving rules: ' + (err?.message || 'Permission denied'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px', color: 'var(--nm-accent-text)', fontWeight: 'bold' }}>
        Loading Rules & Conditions...
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ background: 'var(--nm-surface)', padding: '24px', borderRadius: '12px', border: '1px solid var(--nm-border)', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}>
        <h2 style={{ margin: '0 0 6px 0', color: 'var(--nm-text-strong)', fontSize: '20px' }}>
          <i className="fa-solid fa-scale-balanced" style={{ color: 'var(--nm-accent-text)', marginRight: '8px' }}></i>
          Registration Rules & Conditions
        </h2>
        <p style={{ margin: '0 0 20px 0', color: 'var(--nm-text-muted)', fontSize: '13.5px' }}>
          Yahan add kiye gaye Rules & Conditions user ke printed Registration Paper par automatically show honge.
        </p>

        {statusMsg && (
          <div style={{
            padding: '12px 16px',
            borderRadius: '8px',
            marginBottom: '18px',
            fontSize: '13.5px',
            fontWeight: '600',
            background: statusMsg.startsWith('Error') ? 'var(--nm-danger-soft)' : 'var(--nm-success-soft)',
            color: statusMsg.startsWith('Error') ? 'var(--nm-danger-text)' : 'var(--nm-success-text)',
            border: `1px solid ${statusMsg.startsWith('Error') ? 'var(--nm-danger-border)' : 'var(--nm-success-border)'}`
          }}>
            {statusMsg}
          </div>
        )}

        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: 'var(--nm-text-body)', marginBottom: '6px' }}>
                Section Heading (Print Title)
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="नियम एवं शर्तें (Rules & Conditions)"
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--nm-input-border)', background: 'var(--nm-input-bg)', color: 'var(--nm-input-text)', fontSize: '14px', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: 'var(--nm-text-body)', marginBottom: '6px' }}>
                Sub-heading (Optional)
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="पंजीकरण एवं साधना प्रवेश हेतु आवश्यक दिशा-निर्देश"
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--nm-input-border)', background: 'var(--nm-input-bg)', color: 'var(--nm-input-text)', fontSize: '14px', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          {/* Add New Rule */}
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: 'var(--nm-text-body)', marginBottom: '6px' }}>
              Add New Rule / नया नियम जोड़ें
            </label>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <input
                type="text"
                value={newRuleText}
                onChange={(e) => setNewRuleText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddRule();
                  }
                }}
                placeholder="नया नियम या शर्त यहाँ लिखें..."
                style={{ flex: 1, minWidth: '220px', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--nm-input-border)', background: 'var(--nm-input-bg)', color: 'var(--nm-input-text)', fontSize: '14px' }}
              />
              <button
                type="button"
                onClick={handleAddRule}
                style={{ padding: '10px 18px', borderRadius: '8px', border: 'none', background: '#10b981', color: '#fff', fontWeight: '600', cursor: 'pointer', fontSize: '13.5px' }}
              >
                + Add Rule
              </button>
            </div>
          </div>

          {/* Rules List */}
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: 'var(--nm-text-body)', marginBottom: '8px' }}>
              Active Rules List ({rules.length})
            </label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {rules.length === 0 ? (
                <div style={{ padding: '16px', background: 'var(--nm-surface-2)', borderRadius: '8px', color: 'var(--nm-text-muted)', fontSize: '13px', textAlign: 'center', border: '1px dashed var(--nm-border-strong)' }}>
                  No rules added yet. Use "+ Add Rule" above to add rules.
                </div>
              ) : (
                rules.map((rule, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--nm-surface-2)', padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--nm-border)' }}>
                    <span style={{ fontWeight: '700', fontSize: '13px', color: 'var(--nm-accent-text)', minWidth: '26px' }}>
                      {idx + 1}.
                    </span>
                    <input
                      type="text"
                      value={rule}
                      onChange={(e) => handleRuleChange(idx, e.target.value)}
                      style={{ flex: 1, padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--nm-input-border)', fontSize: '13.5px', background: 'var(--nm-input-bg)', color: 'var(--nm-input-text)' }}
                    />
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveRule(idx, -1)}
                      title="Move Up"
                      style={{ padding: '6px 9px', borderRadius: '6px', border: '1px solid var(--nm-border-strong)', background: 'var(--nm-surface)', color: 'var(--nm-text)', cursor: idx === 0 ? 'not-allowed' : 'pointer', opacity: idx === 0 ? 0.4 : 1 }}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      disabled={idx === rules.length - 1}
                      onClick={() => handleMoveRule(idx, 1)}
                      title="Move Down"
                      style={{ padding: '6px 9px', borderRadius: '6px', border: '1px solid var(--nm-border-strong)', background: 'var(--nm-surface)', color: 'var(--nm-text)', cursor: idx === rules.length - 1 ? 'not-allowed' : 'pointer', opacity: idx === rules.length - 1 ? 0.4 : 1 }}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteRule(idx)}
                      title="Delete Rule"
                      style={{ padding: '6px 10px', borderRadius: '6px', border: 'none', background: 'var(--nm-danger-soft)', color: 'var(--nm-danger-text)', cursor: 'pointer', fontWeight: 'bold' }}
                    >
                      <i className="fa-solid fa-trash"></i>
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: 'var(--nm-text-body)', marginBottom: '6px' }}>
              Declaration / Footer Note (Shown above Signature on Printed Paper)
            </label>
            <textarea
              rows={2}
              value={footerNote}
              onChange={(e) => setFooterNote(e.target.value)}
              style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--nm-input-border)', background: 'var(--nm-input-bg)', color: 'var(--nm-input-text)', fontSize: '13.5px', boxSizing: 'border-box', fontFamily: 'inherit' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="submit"
              disabled={saving}
              style={{ padding: '11px 24px', borderRadius: '8px', border: 'none', background: '#4f46e5', color: '#fff', fontWeight: '700', fontSize: '14px', cursor: 'pointer' }}
            >
              {saving ? 'Saving Rules...' : 'Save Rules & Conditions'}
            </button>
          </div>
        </form>
      </div>

      {/* Live Print Preview */}
      <div style={{ background: 'var(--nm-surface)', padding: '22px 24px', borderRadius: '12px', border: '1px solid var(--nm-border-strong)' }}>
        <div style={{ fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--nm-text-muted)', marginBottom: '10px', letterSpacing: '0.5px' }}>
          Print Paper Preview (नियम एवं शर्तें)
        </div>
        <div style={{ border: '1px solid var(--nm-border)', borderRadius: '8px', padding: '16px 20px', background: 'var(--nm-surface-2)' }}>
          <h3 style={{ margin: '0 0 4px 0', fontSize: '16px', color: 'var(--nm-text-strong)' }}>{title}</h3>
          {subtitle && <p style={{ margin: '0 0 12px 0', fontSize: '12.5px', color: 'var(--nm-text-muted)' }}>{subtitle}</p>}
          <ol style={{ margin: '0 0 14px 18px', padding: 0, fontSize: '13px', color: 'var(--nm-text)', lineHeight: '1.7' }}>
            {rules.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ol>
          {footerNote && (
            <p style={{ margin: '10px 0 0 0', fontSize: '12.5px', fontWeight: '600', color: 'var(--nm-text-body)', borderTop: '1px dashed var(--nm-border-strong)', paddingTop: '10px' }}>
              {footerNote}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminRules;
