import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import StatusBadge from "@/components/ui/StatusBadge";
import PriorityBadge from "@/components/ui/PriorityBadge";

const lifecycle = [
  {
    status: "OPEN",
    text: "Your ticket is in the queue. An admin assigns it to an agent.",
  },
  {
    status: "IN_PROGRESS",
    text: "An agent is working on it. Questions and updates show up as comments on the ticket.",
  },
  {
    status: "RESOLVED",
    text: "The agent has posted a fix. Check that it works for you.",
  },
  {
    status: "CLOSED",
    text: "Nothing more to do. The ticket stays in your history.",
  },
];

const categories = [
  {
    name: "Technical issue",
    example: "A lab that won't start, a pipeline that fails, an error you can't get past.",
  },
  {
    name: "Access / login",
    example: "You can't get into the portal, a lab environment or a course tool.",
  },
  {
    name: "Course content",
    example: "Something is missing, a link is broken, or the material doesn't match the session.",
  },
  {
    name: "Billing / payment",
    example: "Questions about fees, invoices or a payment that hasn't been confirmed.",
  },
  {
    name: "Other",
    example: "Anything that doesn't fit above. We'll route it.",
  },
];

const tips = [
  {
    title: "Put the problem in the title.",
    text: "“kubectl times out on lab cluster” gets picked up faster than “Need help”.",
  },
  {
    title: "Paste the exact error.",
    text: "Copy the message as it appears, and say what you already tried. It saves a round of questions.",
  },
  {
    title: "Be honest about priority.",
    text: "High is for when you're blocked and can't continue. Low is for things that can wait a few days.",
  },
];

const previewNav = ["Dashboard", "My Tickets", "Create Ticket", "Notifications", "Settings"];

const previewStats = [
  { label: "Total", value: 12 },
  { label: "Open", value: 3 },
  { label: "In progress", value: 2 },
  { label: "Resolved", value: 7 },
];

const previewTickets = [
  { id: "#1042", title: "kubectl times out on lab cluster", status: "IN_PROGRESS", priority: "HIGH", updated: "10 min ago" },
  { id: "#1041", title: "Jenkins pipeline fails at Docker build stage", status: "OPEN", priority: "MEDIUM", updated: "2 hours ago" },
  { id: "#1038", title: "Can't log in to the course portal", status: "RESOLVED", priority: "HIGH", updated: "Yesterday" },
  { id: "#1035", title: "Invoice shows the wrong batch", status: "CLOSED", priority: "LOW", updated: "3 days ago" },
];

function Brand() {
  return (
    <span className="text-xl font-bold tracking-tight text-sidebar">
      i27<span className="text-primary-500">Helpdesk</span>
    </span>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#FBF9F6] text-sidebar">
      {/* Top bar */}
      <nav className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-y-4 px-6 py-5">
        <Link href="/" aria-label="i27Helpdesk home">
          <Brand />
        </Link>

        {/* Wraps to a full-width row of two equal buttons on small screens */}
        <div className="flex w-full items-center gap-3 sm:w-auto">
          <Link
            href="/support/login"
            className="inline-flex flex-1 items-center justify-center whitespace-nowrap rounded-lg border border-sidebar/30 px-4 py-2.5 text-sm font-semibold text-sidebar transition-colors duration-200 hover:border-sidebar hover:bg-sidebar hover:text-white focus:outline-none focus:ring-2 focus:ring-sidebar/30 sm:flex-none"
          >
            Agent / Admin Login
          </Link>
          <Link
            href="/student/login"
            className="btn-primary flex-1 whitespace-nowrap sm:flex-none"
          >
            Student Login
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <header className="mx-auto max-w-6xl px-6 pt-14 lg:pt-20">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-sidebar/15 bg-white px-4 py-1.5 text-sm font-medium text-sidebar/80">
            <span className="h-1.5 w-1.5 rounded-full bg-primary-500" />
            The support desk for i27Academy students
          </p>

          <h1 className="font-display text-5xl font-medium leading-[1.04] tracking-tight sm:text-6xl lg:text-7xl">
            Every support request,{" "}
            <span className="italic text-primary-600">tracked to done.</span>
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-lg leading-relaxed text-sidebar/75">
            Raise a ticket for a lab, login, course or payment problem, see
            who&apos;s working on it, and follow it through to the fix. One
            queue for students, agents and admins.
          </p>

          <div className="mt-9 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <Link
              href="/student/login"
              className="btn-primary px-7 py-3.5 text-base"
            >
              Raise a ticket
              <ArrowRight size={18} />
            </Link>
            <Link
              href="/support/login"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-sidebar/30 bg-white px-7 py-3.5 text-base font-semibold text-sidebar transition-colors duration-200 hover:border-sidebar hover:bg-sidebar hover:text-white focus:outline-none focus:ring-2 focus:ring-sidebar/30"
            >
              Support team sign in
            </Link>
          </div>

          <p className="mt-5 text-sm text-sidebar/60">
            For students on the Cloud, DevOps and Data Engineering programs.
          </p>
        </div>

        {/* Product preview (illustrative data) */}
        <div
          aria-hidden="true"
          className="mt-14 overflow-hidden rounded-t-xl border border-b-0 border-sidebar/20 bg-white shadow-[0_-8px_60px_-20px_rgba(5,28,54,0.35)] lg:mt-16"
        >
          {/* Window bar */}
          <div className="flex items-center gap-4 border-b border-gray-200 bg-gray-50 px-4 py-3">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-gray-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-gray-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-gray-300" />
            </div>
            <span className="text-xs font-medium text-gray-500">
              i27Helpdesk · Student dashboard
            </span>
          </div>

          <div className="grid md:grid-cols-[13rem_1fr]">
            {/* Sidebar */}
            <div className="hidden bg-sidebar px-4 py-5 md:block">
              <p className="mb-6 px-2 text-base font-bold tracking-tight text-white">
                i27<span className="text-primary-500">Helpdesk</span>
              </p>
              <ul className="space-y-1 text-sm">
                {previewNav.map((item, index) => (
                  <li
                    key={item}
                    className={`rounded-lg px-3 py-2 font-medium ${
                      index === 0
                        ? "bg-sidebar-active text-white"
                        : "text-sidebar-text"
                    }`}
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Main */}
            <div className="bg-surface-secondary p-5 text-gray-900 sm:p-6">
              <div className="mb-5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-lg font-semibold">Dashboard</p>
                  <p className="text-sm text-gray-500">You have 12 tickets</p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-primary-500 px-3.5 py-2 text-sm font-semibold text-white">
                  <Plus size={16} />
                  Create Ticket
                </span>
              </div>

              <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
                {previewStats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-lg border border-gray-200 bg-white px-4 py-3"
                  >
                    <p className="text-xs font-medium text-gray-500">
                      {stat.label}
                    </p>
                    <p className="mt-1 text-2xl font-semibold">{stat.value}</p>
                  </div>
                ))}
              </div>

              <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
                <div className="hidden grid-cols-[4rem_1fr_8rem_6rem_7rem] gap-4 border-b border-gray-200 bg-gray-50 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-gray-500 sm:grid">
                  <span>ID</span>
                  <span>Title</span>
                  <span>Status</span>
                  <span>Priority</span>
                  <span>Updated</span>
                </div>
                {previewTickets.map((ticket) => (
                  <div
                    key={ticket.id}
                    className="grid grid-cols-1 gap-2 border-b border-gray-100 px-4 py-3 text-sm last:border-b-0 sm:grid-cols-[4rem_1fr_8rem_6rem_7rem] sm:items-center sm:gap-4"
                  >
                    <span className="hidden text-gray-500 sm:block">
                      {ticket.id}
                    </span>
                    <span className="font-medium">{ticket.title}</span>
                    <span className="flex items-center gap-2 sm:contents">
                      <span>
                        <StatusBadge status={ticket.status} />
                      </span>
                      <span>
                        <PriorityBadge priority={ticket.priority} />
                      </span>
                    </span>
                    <span className="hidden text-gray-500 sm:block">
                      {ticket.updated}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* What happens to a ticket */}
      <section className="border-t border-sidebar/15">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-4">
            <h2 className="font-display text-3xl font-medium leading-tight tracking-tight lg:text-4xl">
              What happens after you hit submit
            </h2>
            <p className="mt-4 leading-relaxed text-sidebar/75">
              Every ticket moves through the same four states. You can see
              which one yours is in at any time.
            </p>
          </div>

          <ol className="lg:col-span-8">
            {lifecycle.map((stage, index) => (
              <li
                key={stage.status}
                className="grid grid-cols-[2.5rem_1fr] gap-x-4 gap-y-2 border-t border-sidebar/15 py-5 first:border-t-0 first:pt-0 sm:grid-cols-[2.5rem_9rem_1fr] sm:items-baseline"
              >
                <span className="font-display text-2xl text-sidebar/40">
                  {index + 1}
                </span>
                <span>
                  <StatusBadge status={stage.status} />
                </span>
                <p className="col-start-2 leading-relaxed text-sidebar/80 sm:col-start-3">
                  {stage.text}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* What you can ask about */}
      <section className="border-t border-sidebar/15">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-4">
            <h2 className="font-display text-3xl font-medium leading-tight tracking-tight lg:text-4xl">
              What you can ask about
            </h2>
            <p className="mt-4 leading-relaxed text-sidebar/75">
              If it&apos;s getting in the way of your course, it belongs here.
            </p>
          </div>

          <dl className="lg:col-span-8">
            {categories.map((category) => (
              <div
                key={category.name}
                className="grid gap-1 border-t border-sidebar/15 py-5 first:border-t-0 first:pt-0 sm:grid-cols-[12rem_1fr] sm:gap-6"
              >
                <dt className="font-semibold">{category.name}</dt>
                <dd className="leading-relaxed text-sidebar/75">
                  {category.example}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Writing a good ticket */}
      <section className="border-t border-sidebar/15 bg-white">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 py-16 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-6">
            <h2 className="font-display text-3xl font-medium leading-tight tracking-tight lg:text-4xl">
              A clear ticket gets a faster answer
            </h2>

            <ol className="mt-8 space-y-7">
              {tips.map((tip, index) => (
                <li key={tip.title} className="grid grid-cols-[2.5rem_1fr] gap-x-4">
                  <span className="font-display text-2xl text-primary-600">
                    {index + 1}
                  </span>
                  <div>
                    <p className="font-semibold">{tip.title}</p>
                    <p className="mt-1 leading-relaxed text-sidebar/75">
                      {tip.text}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Illustrative example, not a real ticket */}
          <figure className="lg:col-span-6">
            <div className="rounded-md border border-sidebar/20 bg-[#FBF9F6]">
              <div className="border-b border-sidebar/15 px-6 py-4">
                <p className="text-xs font-medium text-sidebar/60">Title</p>
                <p className="mt-1 font-semibold">
                  kubectl times out on lab cluster since this morning
                </p>
              </div>
              <div className="border-b border-sidebar/15 px-6 py-4">
                <p className="text-xs font-medium text-sidebar/60">
                  Description
                </p>
                <p className="mt-1 leading-relaxed text-sidebar/85">
                  Since about 9:30 today every kubectl command against my lab
                  cluster fails with{" "}
                  <code className="rounded bg-sidebar/10 px-1.5 py-0.5 font-mono text-[0.85em]">
                    Unable to connect to the server: i/o timeout
                  </code>
                  . It worked yesterday. I re-downloaded the kubeconfig and
                  tried from a second network, same result. My assignment is
                  due Friday.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-x-8 gap-y-3 px-6 py-4">
                <div className="flex items-center gap-3">
                  <p className="text-xs font-medium text-sidebar/60">
                    Priority
                  </p>
                  <PriorityBadge priority="HIGH" />
                </div>
                <div className="flex items-center gap-3">
                  <p className="text-xs font-medium text-sidebar/60">
                    Category
                  </p>
                  <p className="text-sm font-medium">Technical issue</p>
                </div>
              </div>
            </div>
            <figcaption className="mt-3 text-sm text-sidebar/60">
              An example of a ticket an agent can act on straight away.
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-sidebar/15">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-8 sm:flex-row sm:items-center sm:justify-between">
          <Brand />
          <p className="text-sm text-sidebar/60">
            © {new Date().getFullYear()} i27Academy · Internal support
            platform
          </p>
        </div>
      </footer>
    </div>
  );
}
