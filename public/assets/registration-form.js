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
        jsx("p", { children: "Enter the details for your team of 3–4. This preview lets you review your entry in this browser." }),
        jsxs("form", {
          onSubmit: review,
          onInput: (event) => {
            event.target.setCustomValidity("");
            setSummary([]);
          },
          children: [
            ...fields.map(({ name, label, type = "text", required = false }) => jsxs("label", {
              children: [
                jsx("span", { children: label }),
                jsx("input", { name, type, required, maxLength: type === "email" ? 254 : 100 }),
              ],
            }, name)),
            jsx("button", { type: "submit", children: "Review Registration" }),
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
            ],
          }),
        }),
      ],
    });
  };
}
