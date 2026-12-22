import { createFileRoute, Link } from "@tanstack/react-router";
import { Icon, type IconName } from "@/components/icons";
import { btn, PageHero, SectionHead, SmartImage } from "@/components/kit";
import { BRAND, seo } from "@/lib/seo";
import { useStore } from "@/store/store";

export const Route = createFileRoute("/about")({
  head: () => seo(`About Us | ${BRAND}`, "Company overview, vision, mission and registration details of Global Eco Mobility Technologies LLP, Pune."),
  component: About,
});

const ACTIVITIES: { icon: IconName; title: string; text: string }[] = [
  { icon: "factory", title: "Vehicle Manufacturing", text: "Manufacturing of motor vehicles, trailers and semi-trailers (NIC Division 29)." },
  { icon: "settings", title: "Maintenance & Repair", text: "Motor vehicle maintenance and repair forms part of our registered activity." },
  { icon: "bolt", title: "Eco-Friendly Mobility", text: "A focus on electric and eco-friendly transportation solutions." },
  { icon: "cart", title: "E-Commerce", text: "An online catalogue that makes it simple to explore our range." },
];

function About() {
  const { state } = useStore();
  const c = state.company;
  const reg: [string, string][] = [
    ["Business Name", c.name],
    ["LLPIN", c.llpin],
    ["Company Status", c.status],
    ["Date of Incorporation", c.incorporated],
    ["Registered With", c.registeredWith],
    ["Capital Contribution", c.capital],
    ["Primary Business Activity", c.activity],
    ["Registered Address", c.address],
  ];
  return (
    <>
      <PageHero eyebrow="About Us" title="Driving towards cleaner, smarter mobility" text={c.description} image="/images/green-city.jpg" />

      <section className="py-20">
        <div className="wrap grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHead eyebrow="Company introduction" title={c.name} text={c.overview} />
            <p className="mt-4 leading-relaxed text-muted-foreground">
              The firm is registered as an {c.status} with the {c.registeredWith}, and was incorporated on {c.incorporated}.
            </p>
          </div>
          <SmartImage src="/images/team-meeting.jpg" alt="Team discussing an electric scooter prototype (illustrative image)" className="aspect-[4/3] w-full rounded-3xl object-cover shadow-lift" />
        </div>
      </section>

      <section className="bg-surface py-20">
        <div className="wrap">
          <SectionHead center eyebrow="Company overview" title="Business activities" text={c.activity} />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {ACTIVITIES.map((a) => (
              <div key={a.title} className="rounded-2xl border border-border bg-card p-6 shadow-soft">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand text-white">
                  <Icon name={a.icon} className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-lg font-bold text-navy">{a.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{a.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="wrap grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl bg-night p-8 sm:p-10">
            <Icon name="eye" className="h-8 w-8 text-eco" />
            <h2 className="mt-5 text-2xl font-bold text-white">Our Vision</h2>
            <p className="mt-3 leading-relaxed text-white/80">{c.vision}</p>
          </div>
          <div className="rounded-3xl bg-brand p-8 sm:p-10">
            <Icon name="bolt" className="h-8 w-8 text-white" />
            <h2 className="mt-5 text-2xl font-bold text-white">Our Mission</h2>
            <p className="mt-3 leading-relaxed text-white/90">{c.mission}</p>
          </div>
        </div>
      </section>

      <section className="bg-surface py-20">
        <div className="wrap space-y-16">
          {[
            { eyebrow: "Our approach to electric mobility", title: "Practical electric products for everyday use", text: "We look at electric mobility from the point of view of the people who use it every day: riders, drivers and businesses moving goods across the city. That means paying attention to ease of use, upkeep and total running cost.", image: "/images/ev-dashboard.jpg", alt: "Digital rider console of an electric vehicle" },
            { eyebrow: "Eco-friendly transportation", title: "Mobility with a lighter footprint", text: "Electric vehicles produce no tailpipe emissions while running. By focusing on electric and eco-friendly transport, we aim to play a part in cleaner air and quieter streets.", image: "/images/charging-station.jpg", alt: "Electric scooter charging at a wall-mounted charging point" },
            { eyebrow: "Manufacturing capabilities", title: "A manufacturing-oriented business", text: "Our registered activity is the manufacture of motor vehicles, trailers and semi-trailers. Details of facilities and capacity will be published here once verified.", image: "/images/factory-assembly.jpg", alt: "Electric scooter assembly line (illustrative image)" },
          ].map((b, i) => (
            <div key={b.title} className="grid items-center gap-10 lg:grid-cols-2">
              <SmartImage src={b.image} alt={b.alt} className={`aspect-[4/3] w-full rounded-3xl object-cover shadow-soft ${i % 2 === 1 ? "lg:order-2" : ""}`} />
              <div>
                <SectionHead eyebrow={b.eyebrow} title={b.title} text={b.text} />
                {i === 2 ? (
                  <Link to="/manufacturing" className={`${btn.dark} mt-6`}>
                    Explore Manufacturing <Icon name="arrowRight" className="h-4 w-4" />
                  </Link>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="py-20">
        <div className="wrap">
          <SectionHead center eyebrow="Registration" title="Company Registration Information" />
          <dl className="mx-auto mt-10 max-w-3xl overflow-hidden rounded-2xl border border-border shadow-soft">
            {reg.map(([k, v], i) => (
              <div key={k} className={`grid gap-1 px-6 py-4 sm:grid-cols-[14rem_1fr] sm:gap-6 ${i % 2 === 0 ? "bg-surface" : "bg-card"}`}>
                <dt className="text-xs font-bold uppercase tracking-wider text-primary">{k}</dt>
                <dd className="text-sm font-semibold text-navy">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
