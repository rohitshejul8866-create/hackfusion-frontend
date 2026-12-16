import {
  CONTACT_EMAIL, EVENT_EDITION_NAME, EVENT_WINDOW, REGISTRATION_FEE, SUBMISSION_DEADLINE_LABEL,
} from "./event-details.js";

const eventLinks = [
  { label: "Home", to: "/", state: { scrollTo: "home" } },
  { label: "Schedule", to: "/#schedule" },
  { label: "Prize Pool", to: "/#prizes" },
  { label: "Problem Statement", to: "/problem-statement" },
];

const participantLinks = [
  { label: "Team Registration", to: "/register" },
  { label: "Team Leader Login", to: "/login" },
  { label: "FAQ", to: "/faq" },
  { label: "Admin Dashboard", to: "/admin" },
];

export function createEventFooter({ jsx, jsxs }, Link) {
  function navigation(title, links) {
    return jsxs("nav", {
      "aria-label": title,
      className: "event-footer-group",
      children: [
        jsx("h3", { className: "event-footer-title", children: title }),
        jsx("ul", {
          className: "event-footer-nav",
          children: links.map(({ label, to, state }) => jsx("li", {
            children: jsx(Link, { to, state, className: "event-footer-link", children: label }),
          }, label)),
        }),
      ],
    });
  }

  return function EventFooterInformation() {
    return jsxs("div", {
      className: "event-footer-links",
      children: [
        jsxs("section", {
          className: "event-footer-group",
          "aria-labelledby": "event-footer-name",
          children: [
            jsx("h2", { id: "event-footer-name", className: "event-footer-title", children: EVENT_EDITION_NAME }),
            jsx("p", { children: `Virtual hackathon · ${EVENT_WINDOW}` }),
            jsx("p", { children: `₹${REGISTRATION_FEE} per team · Non-refundable` }),
            jsx(Link, { to: "/register", className: "event-footer-cta", children: "Register Now" }),
          ],
        }),
        navigation("Event", eventLinks),
        navigation("Participants", participantLinks),
        jsxs("section", {
          className: "event-footer-group",
          "aria-labelledby": "event-footer-contact",
          children: [
            jsx("h3", { id: "event-footer-contact", className: "event-footer-title", children: "Contact" }),
            jsx("a", { href: `mailto:${CONTACT_EMAIL}`, className: "event-footer-link", children: CONTACT_EMAIL }),
            jsx("p", { children: `Registration and submissions close ${SUBMISSION_DEADLINE_LABEL}.` }),
          ],
        }),
      ],
    });
  };
}
