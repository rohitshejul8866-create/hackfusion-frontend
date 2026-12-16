import {
  createLeaderAccount, firebaseErrorMessage, readTeam, registerLeader, signInWithGitHub, signInWithGoogle,
  signOutLeader, watchLeader,
} from "./firebase-service.js";

const fields = [
  { name: "teamName", label: "Team name" },
  { name: "leaderName", label: "Team leader name" },
  { name: "memberTwo", label: "Member 2 name" },
  { name: "memberThree", label: "Member 3 name" },
  { name: "memberFour", label: "Member 4 name (optional)", required: false },
];

export function createRegistrationForm(
  { useEffect, useState }, { jsx, jsxs }, Link, useNavigate, useSearchParams,
) {
  const heading = title => jsx("h2", { id: "registration-form-heading", children: title });

  function field(name, label, properties) {
    return jsxs("label", {
      children: [jsx("span", { children: label }), jsx("input", { name, ...properties })],
    }, name);
  }

  return function RegistrationForm() {
    const navigate = useNavigate();
    const [params] = useSearchParams();
    const [leader, setLeader] = useState(null);
    const [checkingTeam, setCheckingTeam] = useState(false);
    const [pendingAction, setPendingAction] = useState("");
    const [message, setMessage] = useState("");
    const busy = Boolean(pendingAction);

    useEffect(() => {
      let active = true;
      let sequence = 0;
      let stop = () => {};

      function report(error) {
        if (active) {
          setCheckingTeam(false);
          setMessage(firebaseErrorMessage(error, "Unable to load the leader account."));
        }
      }

      watchLeader(async user => {
        const request = ++sequence;
        if (!active) return;
        setLeader(user);
        setCheckingTeam(Boolean(user?.email));
        setMessage("");
        if (!user?.email) return;

        try {
          const team = await readTeam(user.uid);
          if (!active || request !== sequence) return;
          if (team) navigate("/dashboard", { replace: true });
          else setCheckingTeam(false);
        } catch (error) {
          if (active && request === sequence) report(error);
        }
      }, report).then(unsubscribe => {
        if (active) stop = unsubscribe;
        else unsubscribe();
      }).catch(report);
      return () => { active = false; stop(); };
    }, [navigate]);

    async function perform(action, errorText, pending = "form") {
      if (busy) return;
      setPendingAction(pending);
      setMessage("");
      try {
        await action();
      } catch (error) {
        setMessage(firebaseErrorMessage(error, errorText));
      } finally {
        setPendingAction("");
      }
    }

    function createAccount(event) {
      event.preventDefault();
      const values = new FormData(event.currentTarget);
      const password = values.get("password");
      if (password !== values.get("confirmPassword")) {
        setMessage("The passwords do not match.");
        return;
      }
      return perform(
        () => createLeaderAccount(values.get("leaderEmail").trim(), password),
        "Could not create your leader account. Please try again.",
      );
    }

    function saveTeam(event) {
      event.preventDefault();
      const form = event.currentTarget;
      const data = new FormData(form);
      const team = Object.fromEntries(fields.map(({ name }) => [name, data.get(name).trim()]));
      for (const { name, required = true } of fields) {
        const input = form.elements.namedItem(name);
        input.setCustomValidity(required && !team[name] ? "Enter a value for this field." : "");
        if (!input.reportValidity()) return;
      }
      return perform(async () => {
        await registerLeader(team);
        navigate("/dashboard", { replace: true });
      }, "Could not register the team. Please try again.");
    }

    const signOutButton = () => jsx("button", {
      type: "button", disabled: busy, children: "Sign Out",
      onClick: () => perform(signOutLeader, "Could not sign out. Please try again."),
    });
    const showSignup = !leader && params.get("method") === "email";
    let panel;
    if (checkingTeam) {
      panel = [heading("Team Registration"), jsx("p", { role: "status", children: "Checking your team…" })];
    } else if (leader?.email) {
      panel = [
        heading("Team Details"),
        jsx("p", { children: `Signed in as ${leader.email}. Register your team of 3–4.` }),
        jsxs("form", {
          onSubmit: saveTeam,
          onInput: event => { event.target.setCustomValidity(""); setMessage(""); },
          children: [
            ...fields.map(({ name, label, required = true }) => field(name, label, { required, maxLength: 100 })),
            jsx("button", { type: "submit", disabled: busy, children: busy ? "Saving…" : "Register Team" }),
          ],
        }),
        signOutButton(),
      ];
    } else if (leader) {
      panel = [
        heading("Email required"),
        jsx("p", { children: "Your sign-in account did not share an email. Sign out and use an account with an email address." }),
        signOutButton(),
      ];
    } else if (showSignup) {
      panel = [
        heading("Create Leader Account"),
        jsxs("form", {
          onSubmit: createAccount,
          children: [
            field("leaderEmail", "Leader email", { type: "email", maxLength: 254, autoComplete: "email", required: true }),
            field("password", "Leader password", { type: "password", minLength: 8, autoComplete: "new-password", required: true }),
            field("confirmPassword", "Confirm leader password", { type: "password", minLength: 8, autoComplete: "new-password", required: true }),
            jsx("button", { type: "submit", disabled: busy, children: busy ? "Creating…" : "Create Account" }),
          ],
        }),
        jsx(Link, { to: "/login?register=1", children: "Already have an account? Sign in" }),
        jsx(Link, { to: "/register", children: "Choose another sign-in method" }),
      ];
    } else {
      panel = [
        heading("Register Your Team"),
        jsx("p", { children: "Create a leader account or sign in to register your team." }),
        jsxs("div", {
          className: "hf-registration-auth-options hf-registration-auth-options--light",
          children: [
            jsx(Link, { to: "/register?method=email", children: "Create Account with Email" }),
            jsx("button", {
              type: "button", disabled: busy,
              children: pendingAction === "github" ? "Opening GitHub…" : "Continue with GitHub",
              onClick: () => perform(signInWithGitHub, "Could not sign in with GitHub. Please try again.", "github"),
            }),
            jsxs("button", {
              type: "button", disabled: busy,
              onClick: () => perform(signInWithGoogle, "Could not sign in with Google. Please try again.", "google"),
              children: [
                jsx("img", { src: "/assets/google-sign-in-mark.png", alt: "", width: 18, height: 18 }),
                pendingAction === "google" ? "Opening Google…" : "Continue with Google",
              ],
            }),
          ],
        }),
        jsx(Link, { to: "/login?register=1", children: "Already have an account? Sign in" }),
      ];
    }

    return jsxs("div", {
      className: "hf-registration",
      children: [...panel, message && jsx("p", { role: "alert", children: message })],
    });
  };
}
