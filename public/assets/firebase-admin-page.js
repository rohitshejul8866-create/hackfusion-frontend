import {
  firebaseErrorMessage, readRegisteredTeams, signInWithGitHub, signOutLeader, watchAdminSession,
} from "./firebase-service.js";

export function createFirebaseAdminPage({ useEffect, useRef, useState }, { jsx, jsxs }, Link) {
  return function FirebaseAdminDashboard() {
    const session = useRef(0);
    const [state, setState] = useState({ status: "loading" });
    const [busy, setBusy] = useState(false);
    const [notice, setNotice] = useState("");

    useEffect(() => {
      let active = true;
      let unsubscribe;
      let refreshedUid;

      function report(error, user) {
        if (active) setState({
          status: "error", user,
          message: firebaseErrorMessage(error, "Could not load registered teams."),
        });
      }

      watchAdminSession(async user => {
        if (!active) return;
        const request = ++session.current;
        if (!user) {
          refreshedUid = undefined;
          setState({ status: "signed-out" });
          return;
        }
        setState({ status: "loading", user });
        try {
          const refresh = refreshedUid !== user.uid;
          refreshedUid = user.uid;
          const { claims } = await user.getIdTokenResult(refresh);
          if (!active || request !== session.current) return;
          if (claims.admin !== true) {
            setState({ status: "forbidden", user });
            return;
          }
          const page = await readRegisteredTeams();
          if (active && request === session.current) setState({ status: "ready", user, ...page });
        } catch (error) {
          if (request === session.current) report(error, user);
        }
      }, report).then(stop => {
        if (active) unsubscribe = stop;
        else stop();
      }).catch(report);

      return () => {
        active = false;
        session.current++;
        unsubscribe?.();
      };
    }, []);

    async function perform(action, fallback, onFailure) {
      if (busy) return;
      setBusy(true);
      setNotice("");
      const request = session.current;
      try {
        await action(request);
      } catch (error) {
        if (request !== session.current) return;
        if (onFailure?.(error)) return;
        setNotice(firebaseErrorMessage(error, fallback));
      } finally {
        setBusy(false);
      }
    }

    function loadMore() {
      return perform(async request => {
        const page = await readRegisteredTeams(state.next);
        if (request === session.current) setState({
          ...state, teams: [...state.teams, ...page.teams], next: page.next,
        });
      }, "Could not load more teams.", error => {
        if (error.code !== "permission-denied") return false;
        setState({ status: "forbidden", user: state.user });
        return true;
      });
    }

    return jsxs("div", {
      className: "hf-registration",
      children: [
        jsx("h1", { id: "firebase-account-heading", children: "Admin Dashboard" }),
        state.status === "loading" && jsx("p", { role: "status", children: "Checking admin access…" }),
        state.status === "signed-out" && jsxs("div", {
          className: "hf-registration-auth-options",
          children: [
            jsx(Link, { to: "/login?admin=1", children: "Admin Email Sign-in" }),
            jsx("button", {
              type: "button", disabled: busy, children: "Continue with GitHub",
              onClick: () => perform(signInWithGitHub, "Could not sign in with GitHub."),
            }),
          ],
        }),
        state.status === "forbidden" && jsx("p", {
          role: "alert", children: "This account does not have admin access.",
        }),
        state.status === "error" && jsx("p", { role: "alert", children: state.message }),
        state.status === "ready" && (state.teams.length ? jsxs("div", {
          className: "hf-admin-teams",
          children: [
            jsxs("table", {
              children: [
                jsx("caption", { children: "Registered teams" }),
                jsx("thead", {
                  children: jsx("tr", {
                    children: ["Team", "Leader", "Email", "Members"].map(label =>
                      jsx("th", { scope: "col", children: label }, label)),
                  }),
                }),
                jsx("tbody", {
                  children: state.teams.map(team => jsxs("tr", {
                    children: [
                      jsx("th", { scope: "row", children: team.teamName }),
                      jsx("td", { children: team.leaderName }),
                      jsx("td", { children: team.leaderEmail }),
                      jsx("td", { children: [team.memberTwo, team.memberThree, team.memberFour].filter(Boolean).join(", ") }),
                    ],
                  }, team.id)),
                }),
              ],
            }),
            state.next && jsx("button", {
              type: "button", disabled: busy, onClick: loadMore,
              children: busy ? "Loading…" : "Load More Teams",
            }),
          ],
        }) : jsx("p", { children: "No teams have registered yet." })),
        state.user && jsx("button", {
          type: "button", disabled: busy, children: "Sign Out",
          onClick: () => perform(signOutLeader, "Could not sign out."),
        }),
        notice && jsx("p", { role: "alert", children: notice }),
      ],
    });
  };
}
