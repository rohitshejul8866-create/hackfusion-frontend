import { firebaseErrorMessage, registerLeader, watchLeader } from "./firebase-service.js";

const fields = [
  { name: "teamName", label: "Team name", required: true },
  { name: "leaderName", label: "Team leader name", required: true },
  { name: "leaderEmail", label: "Team leader email", type: "email", required: true },
  { name: "memberTwo", label: "Member 2 name", required: true },
  { name: "memberThree", label: "Member 3 name", required: true },
  { name: "memberFour", label: "Member 4 name (optional)" },
];

export function createRegistrationForm({ useEffect, useState }, { jsx, jsxs }, Link, useNavigate) {
  return function RegistrationForm() {
    const navigate = useNavigate();
    const [leader, setLeader] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState("");
    const [email, setEmail] = useState("");

    useEffect(() => {
      let active = true;
      let stop = () => {};
      watchLeader(user => {
        if (active) setLeader(user);
      }).then(unsubscribe => {
        if (active) stop = unsubscribe;
        else unsubscribe();
      }).catch(error => {
        if (active) setMessage(firebaseErrorMessage(error, "Unable to load leader account."));
      });
      return () => { active = false; stop(); };
    }, []);

    async function register(event) {
      event.preventDefault();
      if (submitting) return;
      const form = event.currentTarget;
      const values = new FormData(form);
      const team = Object.fromEntries(fields.map(({ name }) => [name, values.get(name).trim()]));
      for (const { name, required } of fields) {
        const input = form.elements.namedItem(name);
        input.setCustomValidity(required && !team[name] ? "Enter a value for this field." : "");
        if (!input.reportValidity()) return;
      }
      const password = values.get("password");
      if (!leader && password !== values.get("confirmPassword")) {
        setMessage("The passwords do not match.");
        return;
      }
      setSubmitting(true);
      setMessage("");
      try {
        await registerLeader(team, password);
        navigate("/dashboard", { replace: true });
      } catch (error) {
        setMessage(firebaseErrorMessage(error, "Could not register the team. Please try again."));
      } finally {
        setSubmitting(false);
      }
    }

    return jsxs("div", {
      className: "hf-registration",
      children: [
        jsx("h2", { id: "registration-form-heading", children: "Team Details" }),
        jsx("p", { children: leader
          ? "Complete registration for your team of 3–4."
          : "Enter your team details and choose a password for Leader Login." }),
        jsxs("form", {
          onSubmit: register,
          onInput: (event) => {
            event.target.setCustomValidity("");
            setMessage("");
          },
          children: [
            ...fields.map(({ name, label, type = "text", required = false }) => jsxs("label", {
              children: [
                jsx("span", { children: label }),
                jsx("input", {
                  name, type, required, maxLength: type === "email" ? 254 : 100,
                  ...(type === "email" && {
                    autoComplete: "email", value: leader?.email ?? email, readOnly: Boolean(leader),
                    onChange: event => setEmail(event.target.value),
                  }),
                }),
              ],
            }, name)),
            ...(!leader ? [
              ["password", "Leader password"], ["confirmPassword", "Confirm leader password"],
            ].map(([name, label]) => jsxs("label", {
              children: [
                jsx("span", { children: label }),
                jsx("input", { name, type: "password", minLength: 8, autoComplete: "new-password", required: true }),
              ],
            }, name)) : []),
            jsx("button", { type: "submit", disabled: submitting, children: submitting ? "Registering…" : "Register Team" }),
          ],
        }),
        message && jsx("p", { role: "alert", children: message }),
        jsx(Link, { to: leader ? "/dashboard" : "/login", children: leader ? "Team Dashboard" : "Already registered? Leader Login" }),
      ],
    });
  };
}
