import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Image from "@/components/ui/image";
import Link from "next/link";
import { LeadershipSections } from "@/components/site/LeadershipSections";
import { getLeaders } from "@/lib/content/leaders";

export const metadata: Metadata = pageMetadata({
  title: "About ETC",
  description: "The Education Testing Council: HEC's own national testing arm — history, legal mandate, governance and leadership.",
  path: "/about",
});

export default async function Page() {
  const leaders = await getLeaders();
  return (
    <>
      <section className="relative isolate overflow-hidden bg-green-900 text-white on-dark">
        {/* ETC's new building. Full-bleed behind the text on small screens; on xl it fills the right 64% so the building sits clear of the text. */}
        <div className="absolute inset-y-0 right-0 w-full xl:w-[64%]" aria-hidden="true">
          <Image
            src="/images/about/etc-building-hero.webp"
            alt=""
            fill
            priority
            sizes="(min-width: 1280px) 64vw, 100vw"
            className="object-cover object-[52%_center] xl:object-[35%_center]"
          />
        </div>
        <div
          className="absolute inset-0 bg-gradient-to-t from-green-950/95 via-green-950/80 to-green-950/55 xl:bg-gradient-to-r xl:from-green-950 xl:from-36% xl:via-green-950/70 xl:via-52% xl:to-green-950/10"
          aria-hidden="true"
        ></div>
        <div className="relative max-w-site mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <nav aria-label="Breadcrumb" className="text-sm text-white/70">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link className="hover:text-white" href="/">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-white">
                About ETC
              </li>
            </ol>
          </nav>
          <p className="eyebrow mt-8">About the Education Testing Council</p>
          <h1 className="mt-3 font-serif text-4xl sm:text-6xl font-semibold leading-[1.08] max-w-3xl">
            An Autonomous Authority for Independent Testing
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-white/85">
            A publicly owned, autonomous and self-financing institution, ETC is legally mandated to conduct key national examinations,
            including the LAT and LAW-GAT.
          </p>
        </div>
      </section>
      <nav
        aria-label="On this page"
        className="sticky top-[72px] sm:top-20 lg:top-[130px] z-30 border-b border-line bg-white/95 backdrop-blur"
      >
        <ul className="max-w-site mx-auto px-4 sm:px-6 lg:px-8 flex gap-1 overflow-x-auto no-scrollbar text-sm">
          <li>
            <a className="block whitespace-nowrap px-3 py-3.5 text-muted hover:text-green-700" href="#overview">
              Overview
            </a>
          </li>
          <li>
            <a className="block whitespace-nowrap px-3 py-3.5 text-muted hover:text-green-700" href="#chairman">
              Chairman’s foreword
            </a>
          </li>
          <li>
            <a className="block whitespace-nowrap px-3 py-3.5 text-muted hover:text-green-700" href="#executive-director">
              Strategic direction
            </a>
          </li>
          <li>
            <a className="block whitespace-nowrap px-3 py-3.5 text-muted hover:text-green-700" href="#ceo">
              Leadership navigation
            </a>
          </li>
          <li>
            <a className="block whitespace-nowrap px-3 py-3.5 text-muted hover:text-green-700" href="#history">
              Our journey
            </a>
          </li>
          <li>
            <a className="block whitespace-nowrap px-3 py-3.5 text-muted hover:text-green-700" href="#mandate">
              Legal mandate
            </a>
          </li>
          <li>
            <a className="block whitespace-nowrap px-3 py-3.5 text-muted hover:text-green-700" href="#vision">
              Vision & mission
            </a>
          </li>
          <li>
            <a className="block whitespace-nowrap px-3 py-3.5 text-muted hover:text-green-700" href="#objectives">
              Objectives
            </a>
          </li>
          <li>
            <a className="block whitespace-nowrap px-3 py-3.5 text-muted hover:text-green-700" href="#governance">
              Governance
            </a>
          </li>
        </ul>
      </nav>
      {/* Overview */}
      <section id="overview" className="scroll-mt-48 max-w-site mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7" data-reveal>
          <p className="eyebrow">Overview</p>
          <h2 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold text-green-700">
            Independent, Transparent, Fair and Accountable Assessment
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-ink/90">
            The Education Testing Council (ETC) was established by the Higher Education Commission of Pakistan (HEC) through Notification
            No. 19-54 HEC/HRM/14/584, dated 25 January 2017.
          </p>
          <p className="mt-4 leading-relaxed text-ink/80">
            In August 2018, the Supreme Court of Pakistan tasked HEC with conducting assessment tests for admission to LLB programmes and
            for the enrolment of law graduates with the Pakistan Bar Council. In response, the Commission approved a revamped ETC at its
            34th meeting, held on 30–31 August 2018. The new ETC was set up as a modern testing body that is independent, financially
            self-sustaining, transparent and accountable.
          </p>
          <p className="mt-4 leading-relaxed text-ink/80">
            Today, ETC runs 203 test centres across 40 cities and can test around 100,000 candidates in a single shift. Working with
            Pakistan’s embassies, it has also held tests abroad in the United Arab Emirates, Saudi Arabia, Afghanistan, Bangladesh and Sri
            Lanka.
          </p>
        </div>
        <dl className="lg:col-span-5 grid grid-cols-2 gap-4 content-start" data-reveal>
          <div className="rounded-xl bg-mint-50 p-5">
            <dt className="text-sm text-muted">Set up</dt>
            <dd className="mt-1 text-sm">25 January 2017, by HEC notification No. 19-54 HEC/HRM/14/584.</dd>
          </div>
          <div className="rounded-xl bg-cream-50 p-5">
            <dt className="text-sm text-muted">Supreme Court direction</dt>
            <dd className="mt-1 text-sm">August 2018: tests for LLB admission and law graduates’ enrolment.</dd>
          </div>
          <div className="rounded-xl bg-cream-50 p-5">
            <dt className="text-sm text-muted">Revamped</dt>
            <dd className="mt-1 text-sm">Approved at the Commission’s 34th meeting, 30–31 August 2018.</dd>
          </div>
          <div className="rounded-xl bg-mint-50 p-5">
            <dt className="text-sm text-muted">Reach</dt>
            <dd className="mt-1 text-sm">203 test centres in 40 cities, and tests abroad with Pakistan’s embassies.</dd>
          </div>
        </dl>
      </section>
      {/* Leadership: one section per leader, in the A4 Institutional Profile's order */}
      <LeadershipSections leaders={leaders} />
      {/* Journey */}
      <section id="history" className="scroll-mt-48 bg-cream-50 border-y border-gold-300/50">
        <div className="max-w-site mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <p className="eyebrow">Our journey</p>
          <h2 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold text-green-700">From Conception to a National Platform</h2>
          <ol className="mt-12 relative grid gap-8 lg:grid-cols-5 lg:gap-6">
            <li className="relative lg:pt-10" data-reveal>
              <span className="hidden lg:block absolute top-3 left-0 right-0 h-px bg-gold-300" aria-hidden="true"></span>
              <span
                className="hidden lg:block absolute top-1.5 left-0 h-3.5 w-3.5 rounded-full bg-gold-500 ring-4 ring-cream-50"
                aria-hidden="true"
              ></span>
              <p className="font-serif text-3xl text-green-700">2017</p>
              <p className="mt-1 font-semibold">Set up</p>
              <p className="mt-2 text-sm text-muted">ETC set up by HEC notification No. 19-54 HEC/HRM/14/584, dated 25 January 2017.</p>
            </li>
            <li className="relative lg:pt-10" data-reveal>
              <span className="hidden lg:block absolute top-3 left-0 right-0 h-px bg-gold-300" aria-hidden="true"></span>
              <span
                className="hidden lg:block absolute top-1.5 left-0 h-3.5 w-3.5 rounded-full bg-gold-500 ring-4 ring-cream-50"
                aria-hidden="true"
              ></span>
              <p className="font-serif text-3xl text-green-700">Aug 2018</p>
              <p className="mt-1 font-semibold">Revamped</p>
              <p className="mt-2 text-sm text-muted">
                The Commission’s 34th meeting (30–31 Aug 2018) approved a revamped ETC as an autonomous, self-sustaining entity.
              </p>
            </li>
            <li className="relative lg:pt-10" data-reveal>
              <span className="hidden lg:block absolute top-3 left-0 right-0 h-px bg-gold-300" aria-hidden="true"></span>
              <span
                className="hidden lg:block absolute top-1.5 left-0 h-3.5 w-3.5 rounded-full bg-gold-500 ring-4 ring-cream-50"
                aria-hidden="true"
              ></span>
              <p className="font-serif text-3xl text-green-700">31 Aug 2018</p>
              <p className="mt-1 font-semibold">Legal mandate</p>
              <p className="mt-2 text-sm text-muted">
                The Supreme Court’s decision on legal education reforms assigned national law tests to HEC as the executing institution.
              </p>
            </li>
            <li className="relative lg:pt-10" data-reveal>
              <span className="hidden lg:block absolute top-3 left-0 right-0 h-px bg-gold-300" aria-hidden="true"></span>
              <span
                className="hidden lg:block absolute top-1.5 left-0 h-3.5 w-3.5 rounded-full bg-gold-500 ring-4 ring-cream-50"
                aria-hidden="true"
              ></span>
              <p className="font-serif text-3xl text-green-700">15 Jun 2022</p>
              <p className="mt-1 font-semibold">Gazette</p>
              <p className="mt-2 text-sm text-muted">ETC formally notified in The Gazette of Pakistan.</p>
            </li>
            <li className="relative lg:pt-10" data-reveal>
              <span className="hidden lg:block absolute top-3 left-0 right-0 h-px bg-gold-300" aria-hidden="true"></span>
              <span
                className="hidden lg:block absolute top-1.5 left-0 h-3.5 w-3.5 rounded-full bg-green-700 ring-4 ring-cream-50"
                aria-hidden="true"
              ></span>
              <p className="font-serif text-3xl text-green-700">Today</p>
              <p className="mt-1 font-semibold">National platform</p>
              <p className="mt-2 text-sm text-muted">
                203 test centres in 40 cities, a bank of 251,685 calibrated items and 2 million candidates tested since 2017.
              </p>
            </li>
          </ol>
        </div>
      </section>
      {/* Mandate */}
      <section id="mandate" className="scroll-mt-48 max-w-site mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5" data-reveal>
          <p className="eyebrow">Legal mandate</p>
          <h2 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold text-green-700">Legal Education Reforms</h2>
          <p className="mt-5 text-ink/80 leading-relaxed">
            On 31 August 2018, while considering the reports of the Legal Education Reform Committees in Constitution Petition No. 134/2012
            and related applications, the Supreme Court of Pakistan decided that:
          </p>
          <div className="mt-8 rounded-xl border-l-4 border-gold-500 bg-mint-50 p-5">
            <p className="font-semibold text-green-700">In simple terms</p>
            <p className="mt-1 text-sm">
              ETC carries out these responsibilities on behalf of HEC. LAT and LAW-GAT are now national gateways to legal education and to
              the legal profession.
            </p>
          </div>
        </div>
        <ol className="lg:col-span-7 space-y-4" data-reveal>
          <li className="flex flex-col gap-2 rounded-xl border border-line p-6 sm:flex-row sm:gap-5">
            <span className="font-serif text-xl text-gold-600 shrink-0">Para 8</span>
            <p>
              The Pakistan Bar Council (PBC) and the Higher Education Commission (HEC) are the key regulators responsible for supervising
              and enforcing professional standards in legal education.
            </p>
          </li>
          <li className="flex flex-col gap-2 rounded-xl border border-line p-6 sm:flex-row sm:gap-5">
            <span className="font-serif text-xl text-gold-600 shrink-0">Para 15(1)</span>
            <p>
              A{" "}
              <Link className="font-semibold text-green-700 hover:underline" href="/tests/law-gat">
                Law Graduate Assessment Test (LAW-GAT)
              </Link>{" "}
              for law graduates seeking enrolment to the Bar shall be held quarterly by HEC throughout Pakistan, using a question bank
              prepared for the test.
            </p>
          </li>
          <li className="flex flex-col gap-2 rounded-xl border border-line p-6 sm:flex-row sm:gap-5">
            <span className="font-serif text-xl text-gold-600 shrink-0">Para 15(2)</span>
            <p>
              A{" "}
              <Link className="font-semibold text-green-700 hover:underline" href="/tests/lat">
                Law Admission Test (LAT)
              </Link>{" "}
              for all law colleges in Pakistan shall be held twice a year by HEC.
            </p>
          </li>
        </ol>
      </section>
      {/* Vision, mission, objectives (HEC ETC Overview) */}
      <section id="vision" className="scroll-mt-48 relative overflow-hidden bg-green-900 text-white on-dark">
        <div className="relative max-w-site mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="grid gap-10 lg:grid-cols-2">
            <div data-reveal>
              <p className="eyebrow">Our vision</p>
              <p className="mt-4 text-lg text-white/85 leading-relaxed">
                “Be the enabler for coming generations of students to unlock their true potential in service of the nation, as well as
                establish and help ensure merit at all levels of education, public service and professional endeavour through
                uncompromising commitment to quality, equity and fairness in all our efforts.”
              </p>
            </div>
            <div data-reveal>
              <p className="eyebrow">Our mission</p>
              <p className="mt-4 text-lg text-white/85 leading-relaxed">
                To realize the vision of a merit-based induction system for higher education, novel methods involving stochastic modelling
                and probability theory are essential. They help create testing systems that determine students’ merit, aptitude and
                inclinations, and give feedback on their strengths and the areas that need reinforcement. The system aims to standardize
                assessment across diverse educational backgrounds and align with international best practice, such as that of the SAT, GRE
                and GMAT.
              </p>
              <p className="mt-4 text-lg text-white/85 leading-relaxed">
                Technology plays a crucial role by reducing human involvement in the testing process. The internet, cloud computing,
                blockchain and AI can streamline registration, testing and the release of results, giving secure, efficient and timely
                feedback. An interim plan is in place to improve current processes: automating and digitizing parts of them, and improving
                printing and binding with better hardware.
              </p>
            </div>
          </div>
          <h2 id="objectives" className="scroll-mt-48 mt-16 font-serif text-3xl font-semibold">ETC Objectives</h2>
          <ol className="mt-8 grid gap-px overflow-hidden rounded-2xl bg-white/10 lg:grid-cols-2">
            <li className="flex gap-4 bg-green-900 p-6">
              <span className="font-serif text-2xl text-gold-300 shrink-0" aria-hidden="true">01</span>
              <p className="text-sm leading-relaxed text-white/80">To develop, administer and score tests for admission into higher education programmes, in such areas and fields as determined by the Board of Governors or as may be directed by the superior judiciary of Pakistan.</p>
            </li>
            <li className="flex gap-4 bg-green-900 p-6">
              <span className="font-serif text-2xl text-gold-300 shrink-0" aria-hidden="true">02</span>
              <p className="text-sm leading-relaxed text-white/80">To develop, administer and score tests for the assessment of graduates of higher education programmes with respect to general skills and specific expertise, so as to have a pool of duly benchmarked candidates for employment in the public and private sectors, in such areas and fields as determined by the Board of Governors.</p>
            </li>
            <li className="flex gap-4 bg-green-900 p-6">
              <span className="font-serif text-2xl text-gold-300 shrink-0" aria-hidden="true">03</span>
              <p className="text-sm leading-relaxed text-white/80">To provide an objective measurement of students’ and graduates’ knowledge, skills and aptitude, thereby providing a uniform, transparent and standardized evaluation of candidates’ abilities.</p>
            </li>
            <li className="flex gap-4 bg-green-900 p-6">
              <span className="font-serif text-2xl text-gold-300 shrink-0" aria-hidden="true">04</span>
              <p className="text-sm leading-relaxed text-white/80">To provide highly effective and efficient testing services by using the latest technologies, at a reasonable cost.</p>
            </li>
            <li className="flex gap-4 bg-green-900 p-6">
              <span className="font-serif text-2xl text-gold-300 shrink-0" aria-hidden="true">05</span>
              <p className="text-sm leading-relaxed text-white/80">To provide advisory services and training/capacity building on educational testing to relevant stakeholders.</p>
            </li>
            <li className="flex gap-4 bg-green-900 p-6">
              <span className="font-serif text-2xl text-gold-300 shrink-0" aria-hidden="true">06</span>
              <p className="text-sm leading-relaxed text-white/80">To undertake high-quality research in the field of educational assessment, including a focus on global best practices, to develop more effective and innovative assessment tools.</p>
            </li>
            <li className="flex gap-4 bg-green-900 p-6">
              <span className="font-serif text-2xl text-gold-300 shrink-0" aria-hidden="true">07</span>
              <p className="text-sm leading-relaxed text-white/80">To develop and evolve into a globally recognized testing and assessment solutions provider.</p>
            </li>
          </ol>
        </div>
      </section>
      {/* Governance */}
      <section id="governance" className="scroll-mt-48 max-w-site mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <p className="eyebrow">Governance</p>
        <h2 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold text-green-700">Board of Governors</h2>
        <p className="mt-4 max-w-3xl text-ink/80">
          The Board of Governors is ETC’s highest decision-making body. It brings together the federal government, all four provinces,
          public and private universities and the private sector, so that every major stakeholder is represented.
        </p>
        <div className="table-wrap mt-8" tabIndex={0} role="region" aria-label="Board of Governors composition">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Member</th>
                <th scope="col">Representation</th>
                <th scope="col">Role</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Chairperson</td>
                <td>Appointed by the Commission</td>
                <td>Chairperson</td>
              </tr>
              <tr>
                <td>Two Federal Secretaries (ex-officio)</td>
                <td>Ministry of Federal Education & Professional Training; Ministry of Information Technology</td>
                <td>Members</td>
              </tr>
              <tr>
                <td>Executive Director, HEC (ex-officio)</td>
                <td>Higher Education Commission</td>
                <td>Member</td>
              </tr>
              <tr>
                <td>Four Provincial Secretaries (ex-officio)</td>
                <td>Higher Education Departments — one from each province</td>
                <td>Members</td>
              </tr>
              <tr>
                <td>Four Vice Chancellors</td>
                <td>Public-sector universities — one from each province, nominated by the Commission</td>
                <td>Members</td>
              </tr>
              <tr>
                <td>Two Vice Chancellors</td>
                <td>Private non-profit universities, appointed by the Commission</td>
                <td>Members</td>
              </tr>
              <tr>
                <td>Two persons of eminence</td>
                <td>Private sector, appointed by the Commission</td>
                <td>Members</td>
              </tr>
              <tr>
                <td>CEO, ETC (ex-officio)</td>
                <td>Education Testing Council</td>
                <td>Member / Secretary</td>
              </tr>
              <tr>
                <td>Co-opted members</td>
                <td>Specialists from relevant fields, as the BOG considers necessary</td>
                <td>Co-opted Members</td>
              </tr>
            </tbody>
          </table>
        </div>
        <h3 className="mt-16 font-serif text-2xl font-semibold text-green-700">Functional organization</h3>
        <p className="mt-3 max-w-3xl text-ink/80">
          Below the Board, the Chief Executive Officer leads the Council. An Internal Audit unit reports independently, and a Secretariat
          provides technical, legal, financial and administrative advice.
        </p>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <li className="rounded-xl border border-line p-5">
            <p className="font-semibold text-green-700">Quality Assurance</p>
            <p className="mt-2 text-sm text-muted">Monitoring, evaluation, collaboration and certification.</p>
          </li>
          <li className="rounded-xl border border-line p-5">
            <p className="font-semibold text-green-700">Academics & Research</p>
            <p className="mt-2 text-sm text-muted">Question bank, training, research and analytics.</p>
          </li>
          <li className="rounded-xl border border-line p-5">
            <p className="font-semibold text-green-700">Operations & Technology</p>
            <p className="mt-2 text-sm text-muted">Test delivery, technology, printing and candidate support.</p>
          </li>
          <li className="rounded-xl border border-line p-5">
            <p className="font-semibold text-green-700">Administration</p>
            <p className="mt-2 text-sm text-muted">People, finance, infrastructure and logistics.</p>
          </li>
          <li className="rounded-xl border border-line p-5">
            <p className="font-semibold text-green-700">Business Development</p>
            <p className="mt-2 text-sm text-muted">Marketing, media and institutional relationships.</p>
          </li>
        </ul>
        <h3 className="mt-16 font-serif text-2xl font-semibold text-green-700">Core departments at work</h3>
        <p className="mt-3 max-w-3xl text-ink/80">Three departments sit at the heart of every test that ETC delivers.</p>
        <ul className="mt-8 grid gap-5 lg:grid-cols-3">
          <li className="rounded-2xl bg-mint-50 p-6">
            <p className="font-serif text-xl font-semibold text-green-700">Test Development & Evaluation</p>
            <p className="mt-2 text-sm text-ink/80">
              Designs tests, builds and maintains the item bank, marks descriptive papers, compiles results and runs psychometric analysis.
            </p>
            <Link href="/quality#workflow" className="mt-4 inline-flex text-sm font-semibold text-green-700 hover:underline">
              How tests are developed
            </Link>
          </li>
          <li className="rounded-2xl bg-cream-50 p-6">
            <p className="font-serif text-xl font-semibold text-green-700">Test Operations</p>
            <p className="mt-2 text-sm text-ink/80">
              Plans, schedules and conducts tests across the country and manages candidate services.
            </p>
            <Link href="/candidate-services#test-day" className="mt-4 inline-flex text-sm font-semibold text-green-700 hover:underline">
              The test-day journey
            </Link>
          </li>
          <li className="rounded-2xl bg-mint-50 p-6">
            <p className="font-serif text-xl font-semibold text-green-700">Quality Assurance</p>
            <p className="mt-2 text-sm text-ink/80">
              Monitors test operations, paper development, printing and result generation, and handles legal matters and unfair-means
              hearings.
            </p>
            <Link href="/quality#qa" className="mt-4 inline-flex text-sm font-semibold text-green-700 hover:underline">
              Quality assurance
            </Link>
          </li>
        </ul>
      </section>
    </>
  );
}
