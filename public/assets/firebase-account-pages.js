import {
  firebaseErrorMessage, readTeam, resetLeaderPassword, signOutLeader, verifyLeaderReset, watchLeader,
} from "./firebase-service.js";

export function createFirebaseAccountPages({ useEffect, useState }, { jsx, jsxs }, Link, useNavigate, useSearchParams) {
  function LeaderDashboard() {
    const navigate = useNavigate();
    const [state, setState] = useState({ loading: true });
    const [signingOut, setSigningOut] = useState(false);
    const [notice, setNotice] = useState("");

    useEffect(() => {
      let active = true;
      let latest = 0;
      let stop = () => {};
      function failed(error) {
        if (active) setState({ error: firebaseErrorMessage(error, "Could not load team details.") });
      }
      watchLeader(async leader => {
        const request = ++latest;
        if (!active) return;
        if (!leader) {
          navigate("/login", { replace: true });
          return;
        }
        setState({ loading: true });
        try {
          const team = await readTeam(leader.uid);
          if (active && request === latest) setState({ leader, team });
        } catch (error) {
          if (active && request === latest) setState({
            leader, error: firebaseErrorMessage(error, "Could not load team details."),
          });
        }
      }, failed).then(unsubscribe => {
        if (active) stop = unsubscribe;
        else unsubscribe();
      }).catch(failed);
      return () => { active = false; stop(); };
    }, [navigate]);

    async function signOut() {
      setSigningOut(true);
      setNotice("");
      try {
        await signOutLeader();
      } catch (error) {
        setNotice(firebaseErrorMessage(error, "Could not sign out. Please try again."));
        setSigningOut(false);
      }
    }

    const { loading, leader, team, error } = state;
    const details = team && [
      ["Team name", team.teamName],
      ["Team leader", team.leaderName],
      ["Leader email", team.leaderEmail],
      ...[team.memberTwo, team.memberThree, team.memberFour]
        .filter(Boolean).map((name, index) => [`Member ${index + 2}`, name]),
    ];
    return jsxs("div", {
      className: "hf-registration",
      children: [
        jsx("h1", { id: "firebase-account-heading", children: "Team Dashboard" }),
        loading && jsx("p", { role: "status", children: "Loading your team…" }),
        error && jsx("p", { role: "alert", children: error }),
        details && jsx("dl", {
          className: "hf-registration-review",
          children: details.map(([label, value]) => jsxs("div", {
            children: [jsx("dt", { children: label }), jsx("dd", { children: value })],
          }, label)),
        }),
        leader && !error && !team && jsx(Link, { to: "/register", children: "Complete your team registration" }),
        leader && jsx("button", { type: "button", disabled: signingOut, onClick: signOut, children: "Sign Out" }),
        notice && jsx("p", { role: "alert", children: notice }),
      ],
    });
  }

  function LeaderPasswordReset() {
    const [params] = useSearchParams();
    const code = params.get("oobCode");
    const navigate = useNavigate();
    const [validatedCode, setValidatedCode] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState("");

    useEffect(() => {
      let active = true;
      setMessage("");
      if (code) {
        verifyLeaderReset(code).then(() => {
          if (active) setValidatedCode(code);
        }).catch(error => {
          if (active) setMessage(firebaseErrorMessage(error, "Could not verify this reset link."));
        });
      }
      return () => { active = false; };
    }, [code]);

    async function update(event) {
      event.preventDefault();
      const values = new FormData(event.currentTarget);
      if (values.get("password") !== values.get("confirm")) {
        setMessage("The passwords do not match.");
        return;
      }
      setSubmitting(true);
      setMessage("");
      try {
        await resetLeaderPassword(code, values.get("password"));
        navigate("/login", { replace: true, state: { passwordReset: true } });
      } catch (error) {
        setMessage(firebaseErrorMessage(error, "Could not reset your password."));
      } finally {
        setSubmitting(false);
      }
    }

    return jsxs("div", {
      className: "hf-registration",
      children: [
        jsx("h1", { id: "firebase-account-heading", children: "Reset Leader Password" }),
        code && validatedCode === code && jsxs("form", {
          onSubmit: update,
          children: [
            ...[["password", "New password"], ["confirm", "Confirm new password"]].map(([name, label]) => jsxs("label", {
              children: [
                jsx("span", { children: label }),
                jsx("input", { name, type: "password", minLength: 8, autoComplete: "new-password", required: true }),
              ],
            }, name)),
            jsx("button", { type: "submit", disabled: submitting, children: "Update Password" }),
          ],
        }),
        message && jsx("p", { role: "alert", children: message }),
        jsx(Link, { to: "/forgot-password", children: "Request a password reset link" }),
      ],
    });
  }

  return { LeaderDashboard, LeaderPasswordReset };
}
