import type { Category, CategoryId, DepartmentId, ImageId, MakeId, Product } from "./types";
import { GUIDE_PRICES } from "./prices";
import { ENGINES, isLiveMake, MODELS } from "./vehicles";

export const DEPARTMENTS: { id: DepartmentId; name: string }[] = [
  { id: "powertrain", name: "Engine bay" },
  { id: "chassis", name: "Chassis and drivetrain" },
  { id: "cabin", name: "Electrics and cabin" },
];

export const CATEGORIES: Category[] = [
  // Kits first, ahead of Engine, in the menu and everywhere categories are listed.
  { id: "service-kits", name: "Kits", department: "powertrain", image: "kit-servico", description: "Service, filter and cooling kits matched to your engine, so everything for the job comes in one order." },
  { id: "engine", name: "Engine", department: "powertrain", image: "corrente", description: "Timing chains, rocker covers, gaskets, pistons and engine internals." },
  { id: "cooling", name: "Cooling", department: "powertrain", image: "bomba", description: "Water pumps, thermostats, coolant pipes and hoses." },
  { id: "oil-and-filters", name: "Oil and filters", department: "powertrain", image: "filtro", description: "Engine oil, service kits, filter housings and oil coolers." },
  { id: "ignition-and-fuel", name: "Ignition and fuel", department: "powertrain", image: "ignicao", description: "Coils, spark plugs and high-pressure fuel pumps." },
  { id: "turbo-and-intake", name: "Turbo and intake", department: "powertrain", image: "turbo", description: "Charge pipes, turbochargers, PCV valves and intake parts." },
  { id: "gearbox-and-drivetrain", name: "Gearbox", department: "chassis", image: "embreagem", description: "Clutches, mechatronic units, transfer cases and gearbox service kits." },
  { id: "suspension-and-steering", name: "Suspension", department: "chassis", image: "amortecedor", description: "Dampers, air springs, bushes, steering racks and engine mounts." },
  { id: "brakes", name: "Brakes", department: "chassis", image: "disco", description: "Discs, pads and wear sensors." },
  { id: "electrical", name: "Electrical", department: "cabin", image: "bateria", description: "Batteries, sensors and control modules." },
  { id: "body-and-interior", name: "Body and interior", department: "cabin", image: "puxador", description: "Door pulls, switches, trim and sunroof drains." },
];

interface Entry {
  slug: string;
  name: string;
  image: ImageId;
  engines?: string[];
  models?: string[];
  makes?: MakeId[];
  summary: string;
  includes?: string[];
  symptoms: string[];
  replaceWith?: string[];
  featured?: boolean;
}

const liveEngines = new Set(ENGINES.map((x) => x.id));
const liveModels = new Set(MODELS.map((x) => x.id));

const makesOf = (e: Entry): MakeId[] =>
  e.makes?.filter(isLiveMake) ?? [
    ...new Set([
      ...ENGINES.filter((x) => e.engines?.includes(x.id)).map((x) => x.make),
      ...MODELS.filter((x) => e.models?.includes(x.id)).map((x) => x.make),
    ]),
  ];

const list = (category: CategoryId, entries: Entry[]): Product[] =>
  entries.map((e) => ({
    slug: e.slug, name: e.name, category, image: e.image, makes: makesOf(e), engines: (e.engines ?? []).filter((id) => liveEngines.has(id)), models: (e.models ?? []).filter((id) => liveModels.has(id)),
    summary: e.summary, includes: e.includes ?? [], symptoms: e.symptoms, replaceWith: e.replaceWith ?? [], price: null, guide: GUIDE_PRICES[e.slug]?.pence ?? null, featured: e.featured ?? false,
  }));

/** All chassis of a make whose id contains one of the fragments. */
const chassis = (...fragments: string[]) => MODELS.filter((m) => fragments.some((f) => m.id.endsWith(f))).map((m) => m.id);

const COOLANT = ["Coolant level drops between checks", "Sweet smell after a drive", "Temperature warning on the dash"];
const CHAIN = ["Rattle on a cold start", "Engine light with timing fault codes", "Rough idle"];
const OIL_LEAK = ["Burning oil smell", "Oil on the side of the engine", "Drops under the car"];
const MISFIRE = ["Misfire under load", "Engine light flashing", "Rough idle"];
const MOUNT = ["Vibration through the cabin at idle", "Clunk when moving off", "Engine rocks when you blip the throttle"];
const AIR = ["One corner sits low overnight", "Compressor runs for longer than usual", "Suspension warning on the dash"];
const BUSH = ["Knock over small bumps", "Car wanders under braking", "Uneven front tyre wear"];
const SERVICE_DUE = ["Service due on the dash", "Time or mileage since the last service", "Musty smell or weak airflow from the vents"];
const SERVICE_BOX = ["Oil filter element with seals", "Sump plug washer", "Engine air filter", "Cabin filter"];
const FILTER_BOX = ["Oil filter element with seals", "Engine air filter", "Cabin filter"];

const ALL_PRODUCTS: Product[] = [
  ...list("engine", [
    { slug: "bmw-n20-timing-chain-kit", name: "Timing chain kit for BMW N20", image: "corrente", engines: ["bmw-n20"], summary: "Chain, guides, tensioner and sprockets. Replaces the plastic guides that wear on engines built before 2015.", symptoms: CHAIN, replaceWith: ["bmw-n20-rocker-cover"], featured: true },
    { slug: "bmw-n20-rocker-cover", name: "Rocker cover and gasket for BMW N13 and N20", image: "tampa", engines: ["bmw-n13", "bmw-n20"], summary: "Complete cover with gasket and bolts, for when the original warps and leaks oil.", symptoms: OIL_LEAK },
    { slug: "mini-n14-n18-timing-chain-kit", name: "Timing chain and tensioner kit for MINI N14 and N18", image: "corrente", engines: ["mini-prince"], summary: "Chain, guides and tensioner for the 1.6 turbo, where the tensioner is the weak point.", symptoms: CHAIN },
    { slug: "mini-n14-n18-rocker-cover", name: "Rocker cover for MINI N14 and N18", image: "tampa", engines: ["mini-prince"], summary: "Cover with gasket for the 1.6 turbo engine.", symptoms: OIL_LEAK },
    { slug: "mercedes-m271-camshaft-adjusters", name: "Camshaft adjuster and chain kit for Mercedes-Benz M271", image: "corrente", engines: ["mb-m271"], summary: "Intake and exhaust adjusters with chain. Worn adjusters and a stretched chain usually fail together.", symptoms: CHAIN, featured: true },
    { slug: "mercedes-m274-piston-set", name: "Piston set for Mercedes-Benz M274", image: "pistao", engines: ["mb-m274"], summary: "Pistons, rings and gudgeon pins for engines with pin wear.", symptoms: ["Knock that follows engine speed", "Metal particles in the oil"] },
    { slug: "audi-ea888-gen2-piston-set", name: "Piston and ring set for Audi EA888 Gen 2", image: "pistao", engines: ["audi-ea888-2"], summary: "Pistons and rings that address the oil consumption of the 1.8 and 2.0 TFSI.", symptoms: ["Oil top-ups between services", "Blue smoke on a cold start"], featured: true },
    { slug: "audi-ea888-gen2-timing-chain-kit", name: "Timing chain and tensioner kit for Audi EA888 Gen 2", image: "corrente", engines: ["audi-ea888-2"], summary: "Chain, guides and tensioner. Replace it before the original tensioner lets the chain jump.", symptoms: CHAIN },
    { slug: "porsche-macan-v6-timing-cover-kit", name: "Timing cover reseal kit for Porsche Macan V6", image: "tampa", engines: ["por-v6"], models: chassis("95b"), summary: "Gaskets and bolts for 2014 to 2018 engines, where the aluminium bolts break and the cover leaks.", symptoms: OIL_LEAK },
    { slug: "land-rover-v6-v8-timing-chain-kit", name: "Timing chain kit for Land Rover AJ126 and AJ133", image: "corrente", engines: ["lr-aj126", "lr-aj133"], summary: "Chains, guides and tensioners for the supercharged V6 and the 5.0 V8.", symptoms: CHAIN },
    { slug: "aston-martin-v8-timing-cover-kit", name: "Timing cover reseal kit for Aston Martin V8", image: "tampa", engines: ["am-v8"], summary: "Gaskets and sealant for the 4.3 and 4.7 V8.", symptoms: OIL_LEAK },
  ]),
  ...list("cooling", [
    { slug: "bmw-b48-b58-water-pump", name: "Water pump for BMW B48 and B58", image: "bomba", engines: ["bmw-b48", "bmw-b58"], summary: "Pump with gasket and bolts for the modular four and six cylinder engines.", symptoms: COOLANT, replaceWith: ["bmw-b48-b58-coolant-return-hose"], featured: true },
    { slug: "bmw-b48-b58-coolant-return-hose", name: "Coolant return hose for BMW B48 and B58", image: "pressurizacao", engines: ["bmw-b48", "bmw-b58"], summary: "Return hose with clips, worth changing with the water pump.", symptoms: COOLANT },
    { slug: "bmw-n55-electric-water-pump", name: "Electric water pump and thermostat for BMW N55", image: "bomba", engines: ["bmw-n55"], summary: "Pump, thermostat and bolts. The electric pump tends to stop without much warning.", symptoms: ["Sudden overheating warning", "Car drops into reduced power", "Fan runs at full speed"] },
    { slug: "mini-b38-b48-water-pump", name: "Water pump for MINI B38 and B48", image: "bomba", engines: ["mini-b38", "mini-b48"], summary: "Pump with gasket for the three and four cylinder turbo engines.", symptoms: COOLANT },
    { slug: "mercedes-m270-m274-thermostat", name: "Thermostat and housing for Mercedes-Benz M270 and M274", image: "termostato", engines: ["mb-m270", "mb-m274"], summary: "Housing with thermostat and seal, a common leak point on both engines.", symptoms: COOLANT, replaceWith: ["mercedes-m270-m274-water-pump"], featured: true },
    { slug: "mercedes-m270-m274-water-pump", name: "Water pump for Mercedes-Benz M270 and M274", image: "bomba", engines: ["mb-m270", "mb-m274"], summary: "Pump with gasket and bolts.", symptoms: COOLANT },
    { slug: "mercedes-m282-thermostat-housing", name: "Thermostat housing for Mercedes-Benz M282", image: "termostato", engines: ["mb-m282"], summary: "Housing with seal for the 1.3 turbo.", symptoms: COOLANT },
    { slug: "audi-ea888-gen3-water-pump-thermostat", name: "Water pump and thermostat housing for Audi EA888 Gen 3", image: "termostato", engines: ["audi-ea888-3", "por-ea888"], summary: "The plastic housing is the known leak on this engine. Also fits the four cylinder Porsche Macan.", symptoms: COOLANT, featured: true },
    { slug: "audi-ea211-water-pump", name: "Water pump for Audi EA211", image: "bomba", engines: ["audi-ea211"], summary: "Pump module with thermostat for the 1.4 TFSI.", symptoms: COOLANT },
    { slug: "porsche-flat-six-water-pump", name: "Water pump for Porsche flat four and flat six", image: "bomba", engines: ["por-9a1", "por-9a2", "por-ma2"], summary: "Pump with gasket for 911, Boxster, Cayman and 718.", symptoms: COOLANT },
    { slug: "land-rover-coolant-pipe-kit", name: "Coolant pipe kit for Land Rover V6 and V8", image: "pressurizacao", engines: ["lr-tdv6", "lr-aj126", "lr-aj133"], summary: "Replaces the plastic pipes in the vee of the engine, which crack with heat.", symptoms: COOLANT, featured: true },
    { slug: "land-rover-ingenium-water-pump", name: "Water pump for Land Rover Ingenium", image: "bomba", engines: ["lr-ingenium"], summary: "Pump with gasket for the 2.0 engines.", symptoms: COOLANT },
    { slug: "rolls-royce-n74-turbo-coolant-lines", name: "Turbo coolant line set for Rolls-Royce N74", image: "pressurizacao", engines: ["rr-n74"], summary: "Feed and return lines for both turbochargers on the V12.", symptoms: COOLANT },
  ]),
  ...list("oil-and-filters", [
    { slug: "bmw-mini-oil-filter-housing", name: "Oil filter housing for BMW and MINI B-series engines", image: "filtro", engines: ["bmw-b48", "bmw-b58", "mini-b38", "mini-b48"], summary: "Housing with seals for B38, B48 and B58. The original is plastic and cracks with heat.", symptoms: [...OIL_LEAK, "Coolant level drops between checks"], featured: true },
    { slug: "bmw-n55-oil-filter-housing-gasket", name: "Oil filter housing gasket for BMW N55", image: "filtro", engines: ["bmw-n55"], summary: "Gasket set for the filter housing. Left alone, the leak can reach the auxiliary belt.", symptoms: OIL_LEAK },
    { slug: "mini-oil-cooler", name: "Oil cooler and seals for MINI B38 and B48", image: "filtro", engines: ["mini-b38", "mini-b48"], summary: "Heat exchanger with seals, best replaced with the filter housing.", symptoms: OIL_LEAK, replaceWith: ["bmw-mini-oil-filter-housing"] },
    { slug: "engine-oil-5w30", name: "Fully synthetic engine oil 5W-30", image: "oleo", makes: ["bmw", "mini", "mercedes-benz", "audi", "porsche", "land-rover"], summary: "Tell us your engine and we confirm the manufacturer approval it needs before you order.", symptoms: ["Service due", "Oil level low"] },
    { slug: "oil-service-kit", name: "Oil service kit with filter and sump plug", image: "filtro", makes: ["bmw", "mini", "mercedes-benz", "audi", "porsche", "land-rover", "aston-martin", "rolls-royce"], summary: "Filter, O-rings and sump plug washer matched to your engine.", symptoms: ["Service due"], replaceWith: ["engine-oil-5w30"] },
  ]),
  ...list("service-kits", [
    { slug: "bmw-b48-b58-service-kit", name: "Service kit for BMW B48 and B58", image: "kit-servico", engines: ["bmw-b48", "bmw-b58"], summary: "Oil, air and cabin filters and the sump plug washer for a full service, matched to the four and six cylinder modular engines. Add the engine oil from the oil page. Spark plugs are quoted separately for your engine.", includes: SERVICE_BOX, symptoms: SERVICE_DUE, replaceWith: ["engine-oil-5w30"], featured: true },
    { slug: "bmw-n20-n55-service-kit", name: "Service kit for BMW N20 and N55", image: "kit-servico", engines: ["bmw-n20", "bmw-n55"], summary: "Oil, air and cabin filters and the sump plug washer for a full service on the 2.0 and 3.0 turbo engines. Add the engine oil from the oil page. Spark plugs are quoted separately for your engine.", includes: SERVICE_BOX, symptoms: SERVICE_DUE, replaceWith: ["engine-oil-5w30"] },
    { slug: "mini-b38-b48-service-kit", name: "Service kit for MINI B38 and B48", image: "kit-servico", engines: ["mini-b38", "mini-b48"], summary: "Oil, air and cabin filters and the sump plug washer for a full service on the three and four cylinder turbo engines. Add the engine oil from the oil page. Spark plugs are quoted separately for your engine.", includes: SERVICE_BOX, symptoms: SERVICE_DUE, replaceWith: ["engine-oil-5w30"] },
    { slug: "mercedes-m270-m274-service-kit", name: "Service kit for Mercedes-Benz M270 and M274", image: "kit-servico", engines: ["mb-m270", "mb-m274"], summary: "Oil, air and cabin filters and the sump plug washer for a full service on the 1.6 and 2.0 turbo engines. Add the engine oil from the oil page. Spark plugs are quoted separately for your engine.", includes: SERVICE_BOX, symptoms: SERVICE_DUE, replaceWith: ["engine-oil-5w30"] },
    { slug: "audi-ea888-service-kit", name: "Service kit for Audi EA888", image: "kit-servico", engines: ["audi-ea888-2", "audi-ea888-3"], summary: "Oil, air and cabin filters and the sump plug washer for a full service on the 1.8 and 2.0 TFSI. Add the engine oil from the oil page. Spark plugs are quoted separately for your engine.", includes: SERVICE_BOX, symptoms: SERVICE_DUE, replaceWith: ["engine-oil-5w30"], featured: true },
    { slug: "porsche-flat-six-service-kit", name: "Service kit for Porsche flat four and flat six", image: "kit-servico", engines: ["por-9a1", "por-9a2", "por-ma2"], summary: "Oil, air and cabin filters and the sump plug washer for a full service on 911, Boxster, Cayman and 718. Spark plugs are quoted separately, because the number follows your engine.", includes: SERVICE_BOX, symptoms: SERVICE_DUE, replaceWith: ["engine-oil-5w30"], featured: true },
    { slug: "porsche-macan-filter-kit", name: "Filter kit for Porsche Macan", image: "kit-filtros", engines: ["por-ea888", "por-v6"], models: ["por-macan-95b"], summary: "The three filters a Macan service needs, for the four cylinder and the V6.", includes: FILTER_BOX, symptoms: SERVICE_DUE, replaceWith: ["engine-oil-5w30"] },
    { slug: "land-rover-tdv6-filter-kit", name: "Filter kit for Land Rover TDV6 and SDV6", image: "kit-filtros", engines: ["lr-tdv6"], summary: "Oil, air, cabin and fuel filters for the 3.0 V6 diesel. This engine depends on the right oil, changed on time, so we confirm the approval for yours.", includes: ["Oil filter element with seals", "Air filter", "Cabin filter", "Fuel filter"], symptoms: SERVICE_DUE, replaceWith: ["engine-oil-5w30"] },
    { slug: "bmw-b48-b58-cooling-kit", name: "Cooling kit for BMW B48 and B58", image: "kit-arrefecimento", engines: ["bmw-b48", "bmw-b58"], summary: "The water pump and the coolant return hose that tend to leak on these engines, in one order so the system is only drained once.", includes: ["Water pump with gasket and bolts", "Coolant return hose with clips"], symptoms: COOLANT },
  ]),
  ...list("ignition-and-fuel", [
    { slug: "mini-n14-n18-high-pressure-fuel-pump", name: "High-pressure fuel pump for MINI N14 and N18", image: "bombaalta", engines: ["mini-prince"], summary: "Pump with seal for the 1.6 turbo, a well-known cause of long cold starts.", symptoms: ["Long crank on a cold start", "Hesitation when accelerating", "Car drops into reduced power"], featured: true },
    { slug: "audi-ea211-ignition-coils", name: "Ignition coil set for Audi EA211", image: "ignicao", engines: ["audi-ea211"], summary: "Set of four coils for the 1.4 TFSI.", symptoms: MISFIRE },
    { slug: "audi-ea855-coils-and-plugs", name: "Coil and spark plug set for Audi EA855", image: "ignicao", engines: ["audi-ea855"], summary: "Five coils and five plugs for RS 3, TT RS and RS Q3.", symptoms: MISFIRE },
    { slug: "mercedes-amg-coils-and-plugs", name: "Coil and spark plug set for Mercedes-AMG M133 and M139", image: "ignicao", engines: ["mb-m133"], summary: "Four coils and four plugs for the 45 models.", symptoms: MISFIRE },
    { slug: "porsche-flat-six-coils", name: "Ignition coil set for Porsche flat four and flat six", image: "ignicao", engines: ["por-9a1", "por-9a2", "por-ma2"], summary: "Coils for 911, Boxster, Cayman and 718. Tell us your engine for the right quantity.", symptoms: MISFIRE },
    { slug: "aston-martin-v12-coils-and-plugs", name: "Coil and spark plug set for Aston Martin V12", image: "ignicao", engines: ["am-v12"], summary: "Twelve coils and twelve plugs. The intake has to come off, so change them all at once.", symptoms: MISFIRE, featured: true },
    { slug: "rolls-royce-v12-coils-and-plugs", name: "Coil and spark plug set for Rolls-Royce V12", image: "ignicao", engines: ["rr-n73", "rr-n74"], summary: "Full set of coils and plugs for the N73 and N74.", symptoms: MISFIRE },
  ]),
  ...list("turbo-and-intake", [
    { slug: "bmw-n55-aluminium-charge-pipe", name: "Aluminium charge pipe for BMW N55", image: "pressurizacao", engines: ["bmw-n55"], summary: "Replaces the plastic pipe that cracks under boost.", symptoms: ["Loud pop and sudden loss of power", "Hissing under acceleration", "Car drops into reduced power"], featured: true },
    { slug: "audi-ea888-gen3-pcv-valve", name: "PCV valve for Audi EA888 Gen 3", image: "sensor", engines: ["audi-ea888-3"], summary: "Crankcase breather valve with seals.", symptoms: ["Whistle at idle", "Higher oil use", "Engine light with lean mixture codes"] },
    { slug: "audi-ea888-gen3-intake-gaskets", name: "Intake manifold gasket set for Audi EA888 Gen 3", image: "tampa", engines: ["audi-ea888-3"], summary: "Gaskets you need when the intake comes off for carbon cleaning.", symptoms: ["Rough idle when cold", "Loss of power", "Misfire codes"] },
    { slug: "bmw-b48-b58-turbocharger", name: "Turbocharger for BMW B48 and B58", image: "turbo", engines: ["bmw-b48", "bmw-b58"], summary: "Turbocharger with gaskets and oil line seals. We match the unit to your chassis number.", symptoms: ["Whine that rises with boost", "Blue smoke", "Loss of power"] },
  ]),
  ...list("gearbox-and-drivetrain", [
    { slug: "mercedes-7g-dct-clutch", name: "Clutch pack for Mercedes-Benz 7G-DCT", image: "embreagem", models: chassis("w176", "c117", "x156"), summary: "Dual clutch pack for A-Class, CLA and GLA.", symptoms: ["Judder when pulling away", "Slip when accelerating", "Gearbox warning on the dash"], replaceWith: ["mercedes-7g-dct-mechatronic-unit"], featured: true },
    { slug: "mercedes-7g-dct-mechatronic-unit", name: "Mechatronic unit for Mercedes-Benz 7G-DCT", image: "mecatronica", models: chassis("w176", "c117", "x156"), summary: "Control unit for the dual clutch gearbox. Needs coding to the car.", symptoms: ["Gearbox stuck in one gear", "Loss of drive", "Gearbox warning on the dash"] },
    { slug: "audi-dq200-mechatronic-unit", name: "Mechatronic unit for Audi S tronic DQ200", image: "mecatronica", models: chassis("8v"), engines: ["audi-ea211"], summary: "For the 7-speed dry clutch gearbox on 2013 to 2015 cars. Needs coding to the car.", symptoms: ["Loss of drive", "Flashing gear indicator", "Jerky low speed changes"] },
    { slug: "audi-dl501-service-kit", name: "Gearbox service kit for Audi S tronic DL501", image: "filtro", models: chassis("a4-b8", "q5-8r"), summary: "Filters and seals for the 60,000 km (about 37,000 mile) oil change that protects the mechatronic unit.", symptoms: ["Service due", "Harsh changes when warm"], featured: true },
    { slug: "porsche-transfer-case", name: "Transfer case for Porsche Cayenne and Macan", image: "mecatronica", models: chassis("958", "95b"), summary: "Complete unit for cars that judder under light acceleration.", symptoms: ["Judder under light acceleration", "Four-wheel drive warning"] },
    { slug: "porsche-pdk-distance-sensor", name: "PDK distance sensor for Porsche", image: "sensor", models: chassis("997", "991", "981"), engines: ["por-9a1"], summary: "Sensor repair part that avoids replacing the whole gearbox.", symptoms: ["Reverse or some gears not available", "Gearbox warning on the dash"], featured: true },
    { slug: "aston-martin-vantage-clutch", name: "Clutch kit for Aston Martin V8 Vantage", image: "embreagem", models: chassis("vantage-vh"), engines: ["am-v8"], summary: "Clutch and cover for manual and Sportshift cars.", symptoms: ["Slip in high gears", "Biting point near the top of the pedal"] },
  ]),
  ...list("suspension-and-steering", [
    { slug: "bmw-fwd-engine-mount", name: "Engine mount for BMW X1 F48 and 1 Series F40", image: "coxim", models: chassis("f48", "f40"), summary: "Mount for the front-wheel-drive cars, where the original wears out early.", symptoms: MOUNT, featured: true },
    { slug: "mini-upper-right-engine-mount", name: "Upper right engine mount for MINI F55, F56 and F60", image: "coxim", models: chassis("f55", "f56", "f60"), summary: "The mount that fails most often on the third generation MINI.", symptoms: MOUNT, featured: true },
    { slug: "bmw-electric-steering-rack", name: "Electric steering rack for BMW F20, F30 and F25", image: "direcao", models: chassis("f20", "f30", "f25"), summary: "Complete rack for cars with play at the wheel. Needs coding and wheel alignment.", symptoms: ["Play around the straight-ahead position", "Knock when turning at low speed"] },
    { slug: "bmw-front-control-arms", name: "Front control arm and bush kit for BMW", image: "bandeja", models: chassis("f30", "g20", "f20", "f40", "x1-f48", "f25", "g01", "f15"), summary: "Arms with bushes and ball joints already fitted, as a left and right pair.", symptoms: BUSH },
    { slug: "mini-suspension-refresh-kit", name: "Suspension refresh kit for MINI", image: "amortecedor", models: chassis("r56", "f56", "f55", "r60", "f60"), summary: "Dampers, bushes and drop links for cars on run-flat tyres.", symptoms: ["Knock over small bumps", "Bouncy ride", "Uneven tyre wear"] },
    { slug: "land-rover-front-lower-arms", name: "Front lower arm kit for Evoque and Discovery Sport", image: "bandeja", models: chassis("l538", "l550"), summary: "Lower arms with bushes and ball joints, as a pair.", symptoms: BUSH },
    { slug: "mercedes-airmatic-air-spring", name: "Airmatic air spring for Mercedes-Benz GLC and GLE", image: "bolsa", models: chassis("x253", "w166", "v167"), summary: "Air spring for cars with Airmatic. Tell us which corner you need.", symptoms: AIR },
    { slug: "porsche-air-spring", name: "Air spring for Porsche Cayenne and Panamera", image: "bolsa", models: chassis("958", "9y0", "970", "971"), summary: "Air spring for cars with air suspension. Tell us which corner you need.", symptoms: AIR },
    { slug: "range-rover-air-spring", name: "Air spring for Range Rover, Sport and Discovery 5", image: "bolsa", models: chassis("l405", "l494", "l462"), summary: "Air spring for L405, L494 and L462. Tell us which corner you need.", symptoms: AIR, featured: true },
    { slug: "aston-martin-dbx-air-spring", name: "Air spring for Aston Martin DBX", image: "bolsa", models: chassis("dbx"), summary: "Air spring matched to your chassis number and corner.", symptoms: AIR },
    { slug: "rolls-royce-air-spring", name: "Air spring for Rolls-Royce", image: "bolsa", models: chassis("phantom-vii", "phantom-viii", "rr4", "rr5", "rr6", "rr31"), summary: "Air spring for Phantom, Ghost, Wraith, Dawn and Cullinan, matched to your chassis number.", symptoms: AIR, featured: true },
  ]),
  ...list("brakes", [
    { slug: "front-brake-discs", name: "Front brake disc pair", image: "disco", makes: ["bmw", "mini", "mercedes-benz", "audi", "porsche", "land-rover", "aston-martin", "rolls-royce"], summary: "Disc size changes with trim and brake package, so we confirm it against your chassis number.", symptoms: ["Vibration through the wheel when braking", "Lip on the edge of the disc"], replaceWith: ["front-brake-pads"], featured: true },
    { slug: "front-brake-pads", name: "Front brake pad set with wear sensor", image: "pastilhas", makes: ["bmw", "mini", "mercedes-benz", "audi", "porsche", "land-rover", "aston-martin", "rolls-royce"], summary: "Pads and wear sensor for one axle, matched to your calipers.", symptoms: ["Brake pad warning on the dash", "Squeal or grinding when braking"] },
  ]),
  ...list("electrical", [
    { slug: "mercedes-48v-battery", name: "48 V auxiliary battery for Mercedes-Benz EQ Boost", image: "bateria", engines: ["mb-m264"], summary: "Battery for the mild hybrid system on M264 and M254 engines.", symptoms: ["48 V battery warning", "Start-stop not working", "Car will not start"], featured: true },
    { slug: "mercedes-w204-steering-lock", name: "Electronic steering lock for Mercedes-Benz W204", image: "mecatronica", models: chassis("w204"), summary: "ESL unit for C-Class cars where the key turns but nothing happens. Needs programming.", symptoms: ["Key turns but the dash stays dark", "Steering stays locked"] },
    { slug: "mercedes-m270-m274-crankshaft-sensor", name: "Crankshaft sensor for Mercedes-Benz M270 and M274", image: "sensor", engines: ["mb-m270", "mb-m274"], summary: "Engine speed sensor with seal.", symptoms: ["Engine cuts out when warm", "Cranks but will not start"] },
    { slug: "agm-start-stop-battery", name: "AGM battery for start-stop cars", image: "bateria", makes: ["bmw", "mini", "mercedes-benz", "audi", "porsche", "land-rover", "aston-martin", "rolls-royce"], summary: "Sized to your car. Most of these cars need the new battery registered.", symptoms: ["Start-stop not working", "Slow crank", "Low battery warning"] },
  ]),
  ...list("body-and-interior", [
    { slug: "bmw-interior-door-pull", name: "Interior door pull for BMW F20, F30 and F25", image: "puxador", models: chassis("f20", "f30", "f25"), summary: "Replaces pulls whose soft coating has turned sticky. Tell us the side and colour.", symptoms: ["Sticky or peeling coating"], featured: true },
    { slug: "audi-interior-buttons", name: "Interior switch set for Audi", image: "puxador", models: chassis("8p", "8v", "a4-b8", "8u", "8r"), summary: "Switches for cars built before 2015 with a peeling finish.", symptoms: ["Finish peels off", "Symbols no longer readable"] },
    { slug: "audi-sunroof-drain-kit", name: "Sunroof drain kit for Audi", image: "pressurizacao", models: chassis("a4-b8", "b9", "8u", "8r", "fy"), summary: "Drain tubes and grommets that keep rain water out of the footwells.", symptoms: ["Wet carpet", "Misted windows", "Water by the sunroof"] },
    { slug: "mini-sunroof-seal-kit", name: "Sunroof seal and drain kit for MINI", image: "pressurizacao", models: chassis("r56", "f60"), summary: "Seals and drains for the panoramic roof.", symptoms: ["Wet headlining", "Wind noise from the roof"] },
    { slug: "porsche-dash-and-door-leather", name: "Dash and door trim panel for Porsche", image: "puxador", models: chassis("981", "991", "95b"), summary: "Replacement trim for panels where the leather has lifted. Tell us the colour code.", symptoms: ["Leather lifts at the edges", "Bubbles on top of the dash"] },
  ]),
];

/** Only parts that fit a make on sale (see LIVE_MAKES). The others stay listed above, ready to come back. */
export const PRODUCTS = ALL_PRODUCTS.filter((p) => p.makes.length > 0);
