export type Conn = { id: string; name: string; logo: string; usedFor: string; fill?: boolean; kind: string };
export const SYSTEMS: Conn[] = [
  {
    id: "epic",
    name: "Epic",
    logo: new URL("./logos/epic.png", import.meta.url).href,
    kind: "EHR",
    usedFor: "Notes and charges",
  },
  {
    id: "sharepoint",
    name: "SharePoint",
    logo: new URL("./logos/sharepoint.svg", import.meta.url).href,
    kind: "Documents",
    usedFor: "Contracts and letters",
  },
  {
    id: "availity",
    name: "Availity",
    logo: new URL("./logos/availity.png", import.meta.url).href,
    kind: "Clearinghouse",
    usedFor: "Eligibility and remits",
  },
  {
    id: "efax",
    name: "eFax Corporate",
    logo: new URL("./logos/efax.png", import.meta.url).href,
    kind: "Fax",
    usedFor: "Appeals sent by fax",
  },
];

export type Person = { id: string; name: string; role: string; initials: string; tone: string };
export const PEOPLE: Record<string, Person> = {
  megan: {
    id: "megan",
    name: "Megan Torres",
    role: "Revenue cycle manager",
    initials: "MT",
    tone: "#f3c6b0",
  },
  chris: { id: "chris", name: "Chris Doyle", role: "Billing specialist", initials: "CD", tone: "#c8d6f7" },
  alicia: { id: "alicia", name: "Alicia Grant", role: "Billing specialist", initials: "AG", tone: "#d5ecc2" },
  ryan: { id: "ryan", name: "Ryan Walsh", role: "Coding specialist", initials: "RW", tone: "#ead2f2" },
};
