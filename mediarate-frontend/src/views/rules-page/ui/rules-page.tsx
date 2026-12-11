import { Typography } from "@/src/shared/components/typography";
import { SITE_NAME } from "@/src/shared/const/site";

// * a static page: no client state, so it renders on the server
const REASONS = [
  {
    id: "spam",
    name: "SPAM",
    description: "Repeated, unwanted or promotional content.",
    examples: [
      "Posting the same review on many titles",
      "Advertising a website, shop or channel in a review or list",
    ],
  },
  {
    id: "abuse",
    name: "ABUSE",
    description: "Insults, harassment or threats aimed at a person.",
    examples: [
      "Calling another user names or telling them to harm themselves",
      "Repeatedly targeting one user across reviews or lists",
    ],
  },
  {
    id: "hate",
    name: "HATE",
    description:
      "Content that attacks people for who they are, such as race, religion, gender, sexuality or disability.",
    examples: [
      "A review that dehumanizes a group of people",
      "A profile or list named with slurs or hateful symbols",
    ],
  },
  {
    id: "nsfw",
    name: "NSFW",
    description: "Sexual or graphic content that is not marked as such.",
    examples: [
      "Explicit sexual descriptions in a review of an all-ages title",
      "A profile banner or avatar with graphic violence or nudity",
    ],
  },
  {
    id: "spoiler",
    name: "SPOILER",
    description: "Plot details revealed without warning.",
    examples: [
      "A review that reveals the ending in its first line",
      "A list description that spells out a twist",
    ],
  },
  {
    id: "misinformation",
    name: "MISINFORMATION",
    description: "Factual claims that are knowingly false or misleading.",
    examples: [
      "Claiming a real person died or was involved in a crime, with no basis",
      "Presenting invented facts about a title as its real production history",
    ],
  },
  {
    id: "impersonation",
    name: "IMPERSONATION",
    description:
      "Pretending to be another person, a staff member or an organization.",
    examples: [
      "A profile using a public figure's name and photo",
      "A profile claiming to be a Mediarate moderator",
    ],
  },
  {
    id: "other",
    name: "OTHER",
    description:
      "Anything that breaks these rules and fits no other reason. Add a comment so moderators understand the problem.",
    examples: [
      "Content that is clearly off-topic for the site and is not spam",
      "A media entry that is a duplicate of an existing one with false details",
    ],
  },
];

const RATING_TABLE = [
  {
    event: "Like on a review or public list",
    rating: "+2",
    who: "Content author",
  },
  {
    event: "Review or public list added to favorites",
    rating: "+5",
    who: "Content author",
  },
  { event: "Someone follows you", rating: "+10", who: "Followed user" },
  {
    event: "Undo of any of the above",
    rating: "Exact reverse",
    who: "Same user",
  },
  {
    event: "Report accepted",
    rating: "-50",
    who: "Author of the reported content or the reported user",
  },
  {
    event: "Report accepted",
    rating: "+15",
    who: "Every user with a pending report on that item",
  },
  { event: "Report rejected", rating: "-10", who: "Author of that one report" },
  {
    event: "Appeal approved",
    rating: "+50 back",
    who: "The sanctioned author (reporters keep their +15)",
  },
];

export function RulesPage() {
  return (
    <div className="mx-auto mt-5 flex max-w-3xl flex-col gap-10">
      <div className="flex flex-col gap-3">
        <Typography variant={"h2"}>Rules and reporting</Typography>
        <Typography variant={"p"} className="text-muted-foreground">
          {`${SITE_NAME} is a place to rate and review what you enjoy. This page
          explains what is not allowed, how reports work, how ratings change,
          and how to appeal a decision.`}
        </Typography>
      </div>

      <section className="flex flex-col gap-4">
        <Typography variant={"h3"}>What you can be reported for</Typography>
        <Typography variant={"p"} className="text-muted-foreground">
          Each report picks one reason. Pick the closest one and use the comment
          field to explain the details.
        </Typography>

        {REASONS.map((reason) => (
          <section
            key={reason.id}
            id={reason.id}
            className="scroll-mt-24 flex flex-col gap-2 rounded-lg border p-4"
          >
            <Typography variant={"h4"}>{reason.name}</Typography>
            <Typography variant={"p"}>{reason.description}</Typography>
            <ul className="list-disc pl-5 text-muted-foreground">
              {reason.examples.map((example) => (
                <li key={example}>{example}</li>
              ))}
            </ul>
          </section>
        ))}
      </section>

      <section className="flex flex-col gap-3">
        <Typography variant={"h3"}>What can be reported</Typography>
        <ul className="list-disc pl-5 text-muted-foreground">
          <li>Media pages</li>
          <li>Reviews</li>
          <li>Public lists</li>
          <li>User profiles</li>
        </ul>
        <Typography variant={"p"} className="text-muted-foreground">
          You need to be logged in to report. You cannot report your own content
          or yourself, and each item can be reported once by you.
        </Typography>
      </section>

      <section className="flex flex-col gap-3">
        <Typography variant={"h3"}>
          What happens when a report is accepted
        </Typography>
        <ul className="list-disc pl-5 text-muted-foreground">
          <li>
            Reviews, lists and media are hidden from the site. Nothing is
            deleted, and a hidden item can be restored on appeal.
          </li>
          <li>
            A profile report leads to a permanent ban. A banned user cannot log
            in, and their reviews and lists are hidden from everyone.
          </li>
          <li>
            The author of accepted content loses 50 rating. Every user who
            reported that item gains 15 rating.
          </li>
        </ul>
      </section>

      <section className="flex flex-col gap-3">
        <Typography variant={"h3"}>Rating</Typography>
        <Typography variant={"p"} className="text-muted-foreground">
          Your rating is shown on your profile. It goes up and down with
          community activity.
        </Typography>
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/60">
              <tr>
                <th className="px-4 py-2 font-semibold">Event</th>
                <th className="px-4 py-2 font-semibold">Rating</th>
                <th className="px-4 py-2 font-semibold">Who</th>
              </tr>
            </thead>
            <tbody>
              {RATING_TABLE.map((row, index) => (
                <tr key={index} className="border-t">
                  <td className="px-4 py-2">{row.event}</td>
                  <td className="px-4 py-2 font-medium">{row.rating}</td>
                  <td className="px-4 py-2 text-muted-foreground">{row.who}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Typography variant={"p"} className="text-muted-foreground">
          Reports that turn out to be false cost the reporter 10 rating.
        </Typography>
      </section>

      <section className="flex flex-col gap-3">
        <Typography variant={"h3"}>Appeals</Typography>
        <ul className="list-disc pl-5 text-muted-foreground">
          <li>You can make one appeal per decision.</li>
          <li>
            Content that was hidden: open the notification about it and press
            Appeal. Write at least 10 and at most 2000 characters.
          </li>
          <li>
            A banned account cannot log in normally. On the login screen, the
            account is shown as blocked with the reason, and you can press
            Appeal there. Enter your username, password and the appeal text.
          </li>
          <li>
            If an appeal is approved, the content is restored or the ban is
            lifted, and the sanctioned author gets 50 rating back.
          </li>
        </ul>
      </section>
    </div>
  );
}
