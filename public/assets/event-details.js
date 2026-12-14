export const EVENT_NAME = "HacFusion 5.0";
export const CONTACT_EMAIL = "Hackfusion5.0@gmail.com";
export const EVENT_START = "2027-02-10T00:00:00+05:30";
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
    date: "14 Dec 2026 – 10 Feb 2027",
    icon: "📜",
    blurb: "Register your team of 3–4 participants.",
    time: "Closes 10 Feb at 12:00 AM IST",
    details: ["Open the Register page to enter your team details.", "Registration fee: ₹49 per team, non-refundable."],
  },
  {
    title: "Team Formation",
    date: "14 Dec 2026 – 10 Feb 2027",
    icon: "🔦",
    blurb: "Choose your teammates and assign roles before the hackathon starts.",
    time: "Complete your team by 10 Feb at 12:00 AM IST",
    details: ["Choose a team lead and assign responsibilities.", "Set up your shared workspace and communication channel."],
  },
  {
    title: "Online Submission",
    date: "10–11 Feb 2027",
    icon: "⚖️",
    blurb: "Build and submit your project online during the 24-hour hackathon.",
    time: "10 Feb, 12:00 AM – 11 Feb, 12:00 AM IST",
    details: ["Submit your project before the 24-hour window closes.", "Include the deliverables listed in the problem statement."],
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
