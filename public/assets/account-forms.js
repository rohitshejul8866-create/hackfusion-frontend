import { api, authApi, linkToken } from './api-client.js';

export function createAccountForms(react, jsxRuntime) {
  const { useEffect, useState } = react;
  const { jsx, jsxs } = jsxRuntime;
  const panel = (heading, children) => jsxs('section', {
    className: 'hf-registration hf-registration-review',
    children: [jsx('h2', { children: heading }), ...children],
  });
  const label = (title, props) => jsxs('label', {
    children: [jsx('span', { children: title }), jsx('input', props)],
  });

  function Signup() {
    const [message, setMessage] = useState('');
    const [busy, setBusy] = useState(false);
    async function submit(event) {
      event.preventDefault();
      setBusy(true);
      const { email, password } = Object.fromEntries(new FormData(event.currentTarget));
      try {
        const result = await authApi('register', { email, password });
        setMessage(result.message);
      } catch (error) {
        setMessage(error.issues?.[0]?.message || 'Could not create an account. Please try again.');
      } finally {
        setBusy(false);
      }
    }
    return panel('Create leader account', [
      jsxs('form', { onSubmit: submit, children: [
        label('Email', { name: 'email', type: 'email', autoComplete: 'email', required: true, maxLength: 254 }),
        label('Password (at least 12 characters)', {
          name: 'password', type: 'password', autoComplete: 'new-password', required: true, minLength: 12, maxLength: 72,
        }),
        jsx('button', { disabled: busy, children: busy ? 'Creating account…' : 'Create account' }),
      ] }),
      jsx('p', { role: 'status', children: message }),
      jsx('a', { href: '/login', children: 'Go to login' }),
    ]);
  }

  function VerifyEmail() {
    const [token] = useState(linkToken);
    const [message, setMessage] = useState('');
    const [busy, setBusy] = useState(false);
    const [verified, setVerified] = useState(false);
    useEffect(() => {
      if (token) history.replaceState(history.state, '', location.pathname);
    }, [token]);
    async function verify() {
      setBusy(true);
      try {
        await authApi('verify', { token_hash: token });
        setVerified(true);
        setMessage('Email verified. You can now log in.');
      } catch {
        setMessage('This verification link is invalid or has expired.');
      } finally {
        setBusy(false);
      }
    }
    return jsx('main', {
      className: 'hf-account-page',
      children: panel('Verify your email', [
        token && !verified && jsx('button', { disabled: busy, onClick: verify, children: 'Verify email' }),
        jsx('p', { role: 'status', children: token ? message : 'Open the verification link from your email.' }),
        jsx('a', { href: '/login', children: 'Go to login' }),
      ]),
    });
  }

  function Submission({ team }) {
    const [entry, setEntry] = useState(team.submission);
    const [message, setMessage] = useState('');
    const [busy, setBusy] = useState(false);
    async function submit(event) {
      event.preventDefault();
      const payload = Object.fromEntries(new FormData(event.currentTarget));
      setBusy(true);
      try {
        const saved = await api('/submissions', {
          method: 'POST', body: { team_id: team.teamId, ...payload },
        });
        setEntry(saved);
      } catch (error) {
        setMessage(error.status === 403 ? 'This team is not eligible to submit.' : error.message);
      } finally {
        setBusy(false);
      }
    }
    return panel('Project submission', [
      entry ? jsx('p', { children: 'Submitted: ' + entry.title })
        : team.verificationStatus !== 'APPROVED' ? jsx('p', { children: 'Submission opens once your registration is approved.' })
          : jsxs('form', { onSubmit: submit, children: [
            label('Project title', { name: 'title', required: true, maxLength: 150 }),
            label('HTTPS project URL', { name: 'project_url', type: 'url', required: true, maxLength: 2048, pattern: 'https://.+' }),
            jsx('button', { disabled: busy, children: busy ? 'Submitting…' : 'Submit project' }),
          ] }),
      jsx('p', { role: 'status', children: message }),
    ]);
  }

  function Admin() {
    const [page, setPage] = useState(1);
    const [result, setResult] = useState(null);
    const [message, setMessage] = useState('');
    const [busy, setBusy] = useState('');
    useEffect(() => {
      let active = true;
      api('/admin/dashboard?page=' + page).then(data => {
        if (active) setResult(data);
      }).catch(error => {
        if (active) setMessage(error.status === 403 ? 'Administrator access is required.' : 'Could not load registrations.');
      });
      return () => { active = false; };
    }, [page]);
    async function review(id, status) {
      setBusy(id);
      setMessage('');
      try {
        await api('/admin/registrations/' + id, { method: 'PATCH', body: { status } });
        setResult(await api('/admin/dashboard?page=' + page));
        setMessage('Registration ' + status + '.');
      } catch (error) {
        setMessage(error.status === 409 ? 'Another administrator already reviewed this registration.' : error.message);
      } finally {
        setBusy('');
      }
    }
    function move(next) {
      setResult(null);
      setMessage('');
      setPage(next);
    }
    return jsx('main', { className: 'hf-account-page', children: panel('Registration review', [
      jsx('a', { href: '/dashboard', children: 'Participant dashboard' }),
      jsx('p', { role: 'status', children: message || (!result ? 'Loading registrations…' : result.total + ' registrations') }),
      ...(result?.registrations || []).map(row => jsxs('article', {
        className: 'hf-registration-review',
        children: [
          jsx('h3', { children: row.teams?.name }),
          jsx('p', { children: row.status }),
          row.status === 'pending' && jsxs('div', { className: 'hf-account-actions', children: [
            jsx('button', { disabled: Boolean(busy), onClick: () => review(row.id, 'approved'), children: 'Approve' }),
            jsx('button', { disabled: Boolean(busy), onClick: () => review(row.id, 'rejected'), children: 'Reject' }),
          ] })
        ],
      }, row.id)),
      result && jsxs('div', { className: 'hf-account-actions', children: [
        jsx('button', { disabled: page <= 1 || Boolean(busy), onClick: () => move(page - 1), children: 'Previous' }),
        jsx('button', { disabled: page * result.limit >= result.total || Boolean(busy), onClick: () => move(page + 1), children: 'Next' }),
      ] }),
    ]) });
  }

  return { Signup, VerifyEmail, Submission, Admin };
}
