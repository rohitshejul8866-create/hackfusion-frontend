import { api } from './api-client.js';

const fields = [
  { name: "teamName", label: "Team name", required: true },
  { name: "leaderName", label: "Team leader name", required: true },
  { name: "leaderEmail", label: "Team leader email", type: "email", required: true },
  { name: "memberTwo", label: "Member 2 name", required: true },
  { name: "memberThree", label: "Member 3 name", required: true },
  { name: "memberFour", label: "Member 4 name (optional)" },
];

export function createRegistrationForm(react, jsxRuntime) {
  const { useState } = react;
  const { jsx, jsxs } = jsxRuntime;

  return function RegistrationForm() {
    const [summary, setSummary] = useState([]);
    const [busy, setBusy] = useState(false);
    const [sent, setSent] = useState(false);
    const [message, setMessage] = useState('');
    const [signInNeeded, setSignInNeeded] = useState(false);

    async function submit() {
      setBusy(true);
      setMessage('');
      try {
        const body = Object.fromEntries(summary.map(({ name, value }) => [name, value]));
        await api('/registrations', { method: 'POST', body });
        setSent(true);
        setMessage('Registration submitted. Your team is pending review.');
      } catch (error) {
        setSignInNeeded(error.status === 401);
        setMessage(error.status === 401 ? 'Log in with a verified leader account to submit.'
          : error.status === 403 ? 'Use the email address of the signed-in team leader.'
            : error.issues?.[0]?.message || error.message);
      } finally {
        setBusy(false);
      }
    }

    function review(event) {
      event.preventDefault();
      const form = event.currentTarget;
      const values = new FormData(form);
      for (const { name, required } of fields) {
        const input = form.elements.namedItem(name);
        const value = values.get(name).trim();
        input.setCustomValidity(required && !value ? "Enter a value for this field." : "");
        if (!input.reportValidity()) return;
      }
      setSummary(fields.flatMap(({ name, label }) => {
        const value = values.get(name).trim();
        return value ? [{ name, label, value }] : [];
      }));
    }

    return jsxs("div", {
      className: "hf-registration",
      children: [
        jsx("h2", { id: "registration-form-heading", children: "Team Details" }),
        jsx("p", { children: "Enter details for your team of 3–4 and review them before submitting." }),
        !sent && jsxs("form", {
          onSubmit: review,
          onInput: (event) => {
            event.target.setCustomValidity("");
            setSummary([]);
            setMessage('');
            setSignInNeeded(false);
          },
          children: [
            ...fields.map(({ name, label, type = "text", required = false }) => jsxs("label", {
              children: [
                jsx("span", { children: label }),
                jsx("input", { name, type, required, disabled: busy, maxLength: type === "email" ? 254 : 100 }),
              ],
            }, name)),
            jsx("button", { type: "submit", disabled: busy, children: "Review Registration" }),
          ],
        }),
        jsx("div", {
          "aria-live": "polite",
          children: summary.length > 0 && jsxs("section", {
            "aria-labelledby": "registration-review-heading",
            className: "hf-registration-review",
            children: [
              jsx("h3", { id: "registration-review-heading", children: "Registration Review" }),
              jsx("dl", {
                children: summary.map(({ name, label, value }) => jsxs("div", {
                  children: [jsx("dt", { children: label }), jsx("dd", { children: value })],
                }, name)),
              }),
              !sent && jsx('button', { type: 'button', disabled: busy, onClick: submit,
                children: busy ? 'Submitting…' : 'Submit registration' }),
            ],
          }),
        }),
        jsx('p', { role: 'status', children: message }),
        signInNeeded && jsx('a', { href: '/login', children: 'Log in' }),
        sent && jsx('a', { href: '/dashboard', children: 'View team dashboard' }),
      ],
    });
  };
}
