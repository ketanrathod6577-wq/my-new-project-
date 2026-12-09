import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, BookOpenCheck, Building2, Check, ChevronRight, GraduationCap, Heart, House, MapPin, Menu, Search, ShieldCheck, Sparkles, Star, Users, Wifi, Utensils, Wind } from "lucide-react";

const featured = [
  {
    name: "The Nest, Koramangala",
    location: "Koramangala, Bengaluru",
    rent: "₹9,500",
    type: "Girls PG",
    image: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1000&q=85",
    amenities: ["Meals included", "High-speed Wi-Fi"],
    verified: true,
  },
  {
    name: "Campus Cove Living",
    location: "Hinjawadi, Pune",
    rent: "₹7,800",
    type: "Student hostel",
    image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=85",
    amenities: ["Study lounge", "Laundry"],
    verified: true,
  },
  {
    name: "Olive House",
    location: "North Campus, Delhi",
    rent: "₹11,000",
    type: "Shared apartment",
    image: "https://images.unsplash.com/photo-1523755231516-e43fd2e8dca5?auto=format&fit=crop&w=1000&q=85",
    amenities: ["Furnished rooms", "Metro nearby"],
    verified: true,
  },
];

const cities = [
  { name: "Bengaluru", count: "1,240+ stays", image: "photo-1596176530529-78163a4f7af2" },
  { name: "Delhi NCR", count: "980+ stays", image: "photo-1587474260584-136574528ed5" },
  { name: "Pune", count: "760+ stays", image: "photo-1595658658481-d53d3f999875" },
  { name: "Hyderabad", count: "630+ stays", image: "photo-1565552629471-9e90b9e8e8d1" },
];

function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className={`flex items-center gap-2.5 font-bold tracking-tight ${light ? "text-white" : "text-slate-950"}`} aria-label="StudentStay home">
      <span className="grid size-9 place-items-center rounded-xl bg-blue-700 text-white"><House size={19} strokeWidth={2.5} /></span>
      <span className="text-[19px]">Student<span className={light ? "text-blue-200" : "text-blue-700"}>Stay</span></span>
    </Link>
  );
}

function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 lg:px-8">
        <Brand />
        <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex" aria-label="Main navigation">
          <Link className="transition hover:text-blue-700" href="/browse">Find a stay</Link>
          <a className="transition hover:text-blue-700" href="#how-it-works">How it works</a>
          <a className="transition hover:text-blue-700" href="#why-studentstay">Why StudentStay</a>
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <Link className="rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50" href="/sign-in">Log in</Link>
          <Link className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800" href="/sign-up">Get started</Link>
        </div>
        <Link className="grid size-10 place-items-center rounded-lg border border-slate-200 text-slate-700 md:hidden" href="/browse" aria-label="Browse stays"><Menu size={20} /></Link>
      </div>
    </header>
  );
}

function SearchBar() {
  return (
    <form action="/browse" method="get" className="grid w-full grid-cols-1 gap-2 rounded-2xl bg-white p-2 shadow-[0_20px_60px_rgba(15,23,42,.16)] sm:grid-cols-[1.2fr_1.5fr_1fr_auto] sm:gap-0 sm:divide-x sm:divide-slate-200">
      <label className="flex min-w-0 items-center gap-3 px-3 py-2.5 sm:px-4">
        <MapPin className="shrink-0 text-blue-700" size={19} />
        <span className="min-w-0 flex-1"><span className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500">City</span><input name="city" placeholder="Where are you headed?" className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400" /></span>
      </label>
      <label className="flex min-w-0 items-center gap-3 px-3 py-2.5 sm:px-4">
        <GraduationCap className="shrink-0 text-blue-700" size={20} />
        <span className="min-w-0 flex-1"><span className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500">College or university</span><input name="college" placeholder="Search your campus" className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400" /></span>
      </label>
      <label className="flex items-center gap-3 px-3 py-2.5 sm:px-4">
        <Building2 className="shrink-0 text-blue-700" size={19} />
        <span className="min-w-0 flex-1"><span className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Stay type</span><select name="type" defaultValue="" className="w-full bg-transparent text-sm text-slate-500 outline-none"><option value="">Any accommodation</option><option value="pg">PG</option><option value="hostel">Hostel</option><option value="rental">Rental room</option></select></span>
      </label>
      <button className="flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 sm:m-1" type="submit"><Search size={17} /> Search stays</button>
    </form>
  );
}

function PropertyCard({ property }: { property: (typeof featured)[number] }) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-soft">
      <Link href="/browse" className="relative block aspect-[1.48] overflow-hidden" aria-label={`Explore ${property.name}`}>
        <Image src={property.image} alt={`${property.name} accommodation`} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition duration-500 group-hover:scale-[1.04]" />
        <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm">{property.type}</span>
        <button type="button" aria-label={`Save ${property.name}`} className="absolute right-4 top-4 grid size-9 place-items-center rounded-full bg-white/95 text-slate-600 shadow-sm transition hover:text-rose-600"><Heart size={17} /></button>
      </Link>
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div><h3 className="font-semibold text-slate-950">{property.name}</h3><p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500"><MapPin size={14} />{property.location}</p></div>
          {property.verified && <span className="flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700"><BadgeCheck size={14} /> Verified</span>}
        </div>
        <div className="my-4 flex flex-wrap gap-2">{property.amenities.map((amenity) => <span key={amenity} className="rounded-md bg-slate-50 px-2.5 py-1.5 text-xs text-slate-600">{amenity}</span>)}</div>
        <div className="flex items-end justify-between border-t border-slate-100 pt-4"><p><span className="text-xl font-bold text-slate-950">{property.rent}</span><span className="text-sm text-slate-500"> / month</span></p><Link href="/browse" className="text-sm font-semibold text-blue-700 hover:text-blue-900">View stay <ArrowRight className="ml-1 inline" size={15} /></Link></div>
      </div>
    </article>
  );
}

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        <section className="relative isolate overflow-hidden bg-slate-950">
          <Image src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=2200&q=90" alt="Bright, welcoming shared student living space" fill priority sizes="100vw" className="-z-20 object-cover" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-950/90 via-slate-950/75 to-slate-900/35" />
          <div className="mx-auto max-w-7xl px-5 pb-20 pt-20 sm:pb-24 sm:pt-28 lg:px-8 lg:pb-32 lg:pt-36">
            <div className="animate-rise-in max-w-3xl">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-medium text-blue-50 backdrop-blur"><Sparkles size={14} className="text-blue-200" /> A better start to your next chapter</div>
              <h1 className="max-w-2xl text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-6xl lg:text-[68px]">Find your perfect <span className="text-blue-200">student stay.</span></h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-slate-200 sm:text-lg">Discover PGs, hostels and student-friendly homes near your campus. Compare your options and find a place that feels right.</p>
            </div>
            <div className="mt-10 max-w-5xl"><SearchBar /></div>
            <p className="mt-5 text-sm text-slate-300">Popular: <Link href="/browse?city=Bengaluru" className="ml-1 underline decoration-white/40 underline-offset-4 hover:text-white">Bengaluru</Link><Link href="/browse?city=Delhi" className="ml-4 underline decoration-white/40 underline-offset-4 hover:text-white">Delhi</Link><Link href="/browse?city=Pune" className="ml-4 underline decoration-white/40 underline-offset-4 hover:text-white">Pune</Link></p>
          </div>
          <div className="absolute bottom-8 right-[8%] hidden rounded-xl border border-white/15 bg-white/10 p-4 text-white backdrop-blur md:block"><p className="text-xs text-slate-200">Your next chapter starts here</p><p className="mt-1 font-semibold">A place to feel at home.</p></div>
        </section>

        <section className="border-b border-slate-100 bg-white"><div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-5 py-7 sm:grid-cols-4 lg:px-8">
          {[{ icon: ShieldCheck, title: "Thoughtful choices", text: "Clear details to compare" }, { icon: MapPin, title: "Close to campus", text: "Search around your college" }, { icon: Heart, title: "Made for students", text: "Student-friendly stays" }, { icon: Users, title: "Owner direct", text: "Connect with property owners" }].map(({ icon: Icon, title, text }) => <div key={title} className="flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700"><Icon size={19} /></span><div><p className="text-sm font-semibold text-slate-900">{title}</p><p className="mt-0.5 text-xs text-slate-500">{text}</p></div></div>)}
        </div></section>

        <section className="mx-auto max-w-7xl px-5 py-16 sm:py-20 lg:px-8">
          <div className="mb-8 flex items-end justify-between gap-4"><div><p className="text-sm font-semibold text-blue-700">A good place to begin</p><h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">Stays students are exploring</h2><p className="mt-2 text-sm text-slate-500">A preview of student-friendly spaces in popular campus cities.</p></div><Link href="/browse" className="hidden items-center text-sm font-semibold text-blue-700 hover:text-blue-900 sm:inline-flex">Explore all stays <ArrowRight className="ml-1" size={16} /></Link></div>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{featured.map((property) => <PropertyCard key={property.name} property={property} />)}</div>
          <Link href="/browse" className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-700 sm:hidden">Explore all stays <ArrowRight size={16} /></Link>
        </section>

        <section className="bg-slate-50 py-16 sm:py-20"><div className="mx-auto max-w-7xl px-5 lg:px-8"><div className="mb-8 flex items-end justify-between"><div><p className="text-sm font-semibold text-blue-700">Find your campus city</p><h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">Popular with students</h2></div><Link href="/browse" className="hidden items-center text-sm font-semibold text-blue-700 sm:inline-flex">Browse cities <ArrowRight className="ml-1" size={16} /></Link></div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{cities.map((city) => <Link key={city.name} href={`/browse?city=${encodeURIComponent(city.name)}`} className="group relative isolate flex aspect-[1.1] items-end overflow-hidden rounded-2xl bg-slate-800 p-4 sm:aspect-[1.2] sm:p-5"><Image src={`https://images.unsplash.com/${city.image}?auto=format&fit=crop&w=800&q=80`} alt={`${city.name} city`} fill sizes="(max-width: 768px) 50vw, 25vw" className="-z-20 object-cover transition duration-500 group-hover:scale-105" /><div className="absolute inset-0 -z-10 bg-gradient-to-t from-slate-950/85 via-slate-950/10 to-transparent" /><span className="text-white"><span className="block text-lg font-semibold">{city.name}</span><span className="mt-1 block text-xs text-slate-200">{city.count}</span></span><ChevronRight className="absolute bottom-5 right-4 text-white transition group-hover:translate-x-1" size={18} /></Link>)}</div>
        </div></section>

        <section id="how-it-works" className="mx-auto max-w-7xl px-5 py-16 sm:py-20 lg:px-8"><div className="mx-auto mb-11 max-w-xl text-center"><p className="text-sm font-semibold text-blue-700">A simpler way to settle in</p><h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">From search to your new front door</h2><p className="mt-3 text-slate-500">Spend less time looking and more time getting ready for what’s next.</p></div><div className="grid gap-8 md:grid-cols-3">{[{ number: "01", icon: Search, title: "Tell us what you need", text: "Start with your city, campus and the kind of accommodation that suits you." }, { number: "02", icon: BookOpenCheck, title: "Compare your options", text: "Explore location, monthly rent, facilities and property details in one place." }, { number: "03", icon: Check, title: "Reach out with confidence", text: "Contact the property owner directly to ask questions and plan a visit." }].map(({ number, icon: Icon, title, text }) => <div key={number} className="relative rounded-2xl border border-slate-200 p-6"><span className="absolute right-6 top-6 text-sm font-semibold text-slate-300">{number}</span><span className="grid size-12 place-items-center rounded-xl bg-blue-50 text-blue-700"><Icon size={22} /></span><h3 className="mt-5 font-semibold text-slate-950">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{text}</p></div>)}</div></section>

        <section id="why-studentstay" className="bg-blue-50/70"><div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:py-20 md:grid-cols-2 md:items-center lg:px-8"><div><p className="text-sm font-semibold text-blue-700">The details matter</p><h2 className="mt-2 max-w-md text-3xl font-semibold leading-tight tracking-tight text-slate-950">Finding a place should feel like a fresh start.</h2><p className="mt-4 max-w-lg leading-7 text-slate-600">Choosing where you live is a big decision. StudentStay brings useful information together, so you can make a more informed choice for your campus life.</p><div className="mt-7 space-y-4">{["Compare monthly rent and included facilities", "Explore options around your campus", "Save places you want to come back to"].map((item) => <p key={item} className="flex items-center gap-3 text-sm font-medium text-slate-700"><span className="grid size-6 place-items-center rounded-full bg-blue-700 text-white"><Check size={14} /></span>{item}</p>)}</div><Link href="/browse" className="mt-8 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800">Start exploring <ArrowRight size={16} /></Link></div><div className="relative min-h-[310px] overflow-hidden rounded-3xl bg-slate-200 sm:min-h-[420px]"><Image src="https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1200&q=85" alt="A calm, well-lit communal study space" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" /><div className="absolute bottom-5 left-5 right-5 rounded-2xl bg-white/95 p-4 shadow-soft backdrop-blur"><p className="flex items-center gap-2 text-sm font-semibold text-slate-900"><ShieldCheck size={18} className="text-blue-700" /> Clarity for your next big move</p><p className="mt-1 text-xs text-slate-500">Explore listing details and make your own informed choice.</p></div></div></div></section>

        <section className="mx-auto max-w-7xl px-5 py-16 sm:py-20 lg:px-8"><div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-slate-950 px-7 py-9 sm:px-10 md:flex-row md:items-center"><div><p className="text-sm font-semibold text-blue-200">For property owners</p><h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">Welcome students to a place of their own.</h2><p className="mt-2 max-w-xl text-sm leading-6 text-slate-300">Share your accommodation with students looking for a place near their campus.</p></div><Link href="/sign-up?role=owner" className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-blue-50">List your property <ArrowRight size={16} /></Link></div></section>
      </main>
      <footer className="border-t border-slate-200 bg-white"><div className="mx-auto max-w-7xl px-5 py-10 lg:px-8"><div className="flex flex-col justify-between gap-8 sm:flex-row"><div className="max-w-xs"><Brand /><p className="mt-4 text-sm leading-6 text-slate-500">A simpler way for students to find their next place near campus.</p></div><div className="grid grid-cols-2 gap-x-12 gap-y-7 sm:gap-x-16"><div><p className="text-sm font-semibold text-slate-900">Explore</p><div className="mt-3 space-y-2.5 text-sm text-slate-500"><Link className="block hover:text-blue-700" href="/browse">Find a stay</Link><a className="block hover:text-blue-700" href="#how-it-works">How it works</a></div></div><div><p className="text-sm font-semibold text-slate-900">Get started</p><div className="mt-3 space-y-2.5 text-sm text-slate-500"><Link className="block hover:text-blue-700" href="/sign-up">Create account</Link><Link className="block hover:text-blue-700" href="/sign-in">Log in</Link><a className="block hover:text-blue-700" href="mailto:hello@studentstay.in">Contact us</a></div></div></div></div><div className="mt-9 flex flex-col gap-2 border-t border-slate-100 pt-5 text-xs text-slate-400 sm:flex-row sm:justify-between"><span>© {new Date().getFullYear()} StudentStay. Made for your next chapter.</span><span>Accommodation decisions deserve clear information.</span></div></div></footer>
    </>
  );
}
