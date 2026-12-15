export const EVENT_NAME = "CodeCraft";
export const EVENT_EDITION_NAME = `${EVENT_NAME} 5.0`;
export const CONTACT_EMAIL = "CodeCraft5.0@gmail.com";
export const EVENT_WINDOW = "15 Dec 2026 – 10 Feb 2027";
export const SUBMISSION_DEADLINE = "2027-02-10T23:59:59+05:30";
export const SUBMISSION_DEADLINE_LABEL = "10 February 2027 at 11:59 PM IST";
export const REGISTRATION_FEE = 49;

export const PRIZES = [
  { position: 1, label: "1st Prize", amount: 25_000 },
  { position: 2, label: "2nd Prize", amount: 15_000 },
  { position: 3, label: "3rd Prize", amount: 10_000 },
];

export const PRIZE_POOL = PRIZES.reduce((total, prize) => total + prize.amount, 0);

const moneyFormat = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatPrize(amount) {
  return moneyFormat.format(amount);
}

export const SCHEDULE = [
  {
    title: "Registration",
    date: EVENT_WINDOW,
    icon: "📜",
    blurb: "Register your team of 3–4 participants.",
    time: `Closes ${SUBMISSION_DEADLINE_LABEL}`,
    details: ["Open the Register page to enter your team details.", "Registration fee: ₹49 per team, non-refundable."],
  },
  {
    title: "Team Formation",
    date: EVENT_WINDOW,
    icon: "🔦",
    blurb: "Choose your teammates and assign roles so you can start building.",
    time: `Complete your team by ${SUBMISSION_DEADLINE_LABEL}`,
    details: ["Choose a team lead and assign responsibilities.", "Set up your shared workspace and communication channel."],
  },
  {
    title: "Online Submission",
    date: EVENT_WINDOW,
    icon: "⚖️",
    blurb: "Build at your own pace and submit your project online by 10 February.",
    time: `Closes ${SUBMISSION_DEADLINE_LABEL}`,
    details: ["Submissions are accepted throughout the event window.", "Include the deliverables listed in the problem statement."],
  },
  {
    title: "Evaluation Round",
    date: "20 Feb 2027",
    icon: "🔍",
    blurb: "Judges review the submitted projects.",
    time: "Online",
    details: ["Review the judging rubric in the problem statement."],
  },
  {
    title: "Final Results",
    date: "24 Feb 2027",
    icon: "🏆",
    blurb: "The top three teams are announced.",
    time: "Online",
    details: ["The prize pool is ₹50,000 across first, second, and third place."],
  },
];
