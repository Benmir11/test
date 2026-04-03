export type AutomationStatus = "active" | "paused";

export type Automation = {
  id: string;
  name: string;
  trigger: string;
  condition: string;
  action: string;
  channel: string;
  status: AutomationStatus;
  lastRun: string;
  runs: { date: string; result: "success" | "failed" }[];
};

export const MOCK_AUTOMATIONS: Automation[] = [
  {
    id: "1",
    name: "Abandoned Onboarding",
    trigger: "User registered but did not complete onboarding",
    condition: "48 hours of inactivity",
    action: "Send reminder email",
    channel: "Email",
    status: "active",
    lastRun: "2 hours ago",
    runs: [
      { date: "Apr 3, 10:14 AM", result: "success" },
      { date: "Apr 2, 8:02 AM",  result: "success" },
      { date: "Apr 1, 6:44 PM",  result: "failed"  },
    ],
  },
  {
    id: "2",
    name: "First Success Follow-up",
    trigger: "User successfully analyzed first link",
    condition: "Always",
    action: "Send congratulations + tips",
    channel: "Email",
    status: "active",
    lastRun: "5 hours ago",
    runs: [
      { date: "Apr 3, 7:30 AM",  result: "success" },
      { date: "Apr 2, 3:15 PM",  result: "success" },
    ],
  },
  {
    id: "3",
    name: "Broken Preview Alert",
    trigger: "Monitored URL returns error status",
    condition: "3 consecutive failures",
    action: "Notify via push + email",
    channel: "Push + Email",
    status: "active",
    lastRun: "1 day ago",
    runs: [
      { date: "Apr 2, 12:00 PM", result: "success" },
      { date: "Apr 1, 12:00 PM", result: "success" },
    ],
  },
  {
    id: "4",
    name: "Retry Failed Preview",
    trigger: "Preview fetch times out",
    condition: "Always",
    action: "Auto-retry after 10 minutes",
    channel: "System",
    status: "paused",
    lastRun: "3 days ago",
    runs: [
      { date: "Mar 31, 9:00 AM", result: "success" },
      { date: "Mar 30, 9:00 AM", result: "failed"  },
    ],
  },
  {
    id: "5",
    name: "Missing Metadata Alert",
    trigger: "Scan returns < 60% metadata score",
    condition: "Score below threshold",
    action: "Send fix suggestions",
    channel: "In-app",
    status: "paused",
    lastRun: "5 days ago",
    runs: [
      { date: "Mar 29, 4:00 PM", result: "success" },
    ],
  },
];

export const TRIGGER_OPTIONS = [
  "User registered but did not complete onboarding",
  "User successfully analyzed first link",
  "Monitored URL returns error status",
  "Preview fetch times out",
  "Scan returns < 60% metadata score",
];

export const CONDITION_OPTIONS = [
  "Always",
  "48 hours of inactivity",
  "3 consecutive failures",
  "Score below threshold",
];

export const ACTION_OPTIONS = [
  "Send reminder email",
  "Send congratulations + tips",
  "Notify via push + email",
  "Auto-retry after 10 minutes",
  "Send fix suggestions",
];

export const CHANNEL_OPTIONS = ["Email", "Push", "Push + Email", "In-app", "System"];
