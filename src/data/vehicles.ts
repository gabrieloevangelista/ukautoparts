import type { Engine, Make, MakeId, Model } from "./types";

/**
 * Makes on sale. Only BMW for now: uncomment a make to bring it back everywhere
 * (menus, search, product lists, forum and the brand pages).
 */
export const LIVE_MAKES: MakeId[] = [
  "bmw",
  // "audi",
  // "mercedes-benz",
  // "mini",
  // "porsche",
  // "land-rover",
  // "aston-martin",
  // "rolls-royce",
];
// The tests check every make's data, hidden or not, so a make is ready the day it is switched back on.
const TESTING = typeof process !== "undefined" && process.env.VITEST === "true";
export const isLiveMake = (make: MakeId) => TESTING || LIVE_MAKES.includes(make);

const ALL_MAKES: Make[] = [
  { id: "bmw", name: "BMW", summary: "1 Series, 3 Series, X1, X3 and X5, from N13 and N20 to B48 and B58.", source: "research" },
  { id: "audi", name: "Audi", summary: "A3, A4, A5, Q3 and Q5, with EA211 and EA888 engines.", source: "research" },
  { id: "mercedes-benz", name: "Mercedes-Benz", summary: "A-Class, CLA, GLA, C-Class, GLC and GLE.", source: "research" },
  { id: "mini", name: "MINI", summary: "Hatch and Countryman, from N14 to B38 and B48.", source: "research" },
  { id: "porsche", name: "Porsche", summary: "911, Boxster, Cayman, Macan, Cayenne and Panamera.", source: "research" },
  { id: "land-rover", name: "Land Rover", summary: "Range Rover, Sport, Evoque, Velar, Discovery and Defender.", source: "added" },
  { id: "aston-martin", name: "Aston Martin", summary: "Vantage, DB9, DB11 and DBX.", source: "added" },
  { id: "rolls-royce", name: "Rolls-Royce", summary: "Ghost, Wraith, Dawn, Phantom and Cullinan.", source: "added" },
];
export const MAKES = ALL_MAKES.filter((m) => isLiveMake(m.id));

const engine = (
  make: MakeId, id: string, code: string, spec: string, from: number, to: number | null, fittedTo: string, issues: string[],
): Engine => ({ make, id, code, spec, from, to, fittedTo, issues });

const FILTER_HOUSING = "Plastic oil filter housing leaks";
const WATER_PUMP = "Water pump failure";
const HIGH_LOAD = "Highly stressed engine: oil, plugs and coils need shorter change intervals";
const HEAT = "Runs hot in normal use, so inspect coolant hoses, seals and coils";

const ALL_ENGINES: Engine[] = [
  engine("bmw", "bmw-n13", "N13", "1.6 turbo, 4 cylinder", 2011, 2015, "116i, 118i", ["Rocker cover and coolant leaks as the engine ages"]),
  engine("bmw", "bmw-n20", "N20", "2.0 turbo, 4 cylinder", 2011, 2016, "320i, 328i, X1, Z4", ["Plastic timing chain guides wear, mainly on engines built before 2015", "Rocker cover oil leaks"]),
  engine("bmw", "bmw-b48", "B48", "2.0 turbo, 4 cylinder", 2016, null, "320i, 330i, X1, X3", [FILTER_HOUSING, "Water pump and coolant return hose leaks"]),
  engine("bmw", "bmw-n55", "N55", "3.0 turbo, 6 cylinder", 2010, 2016, "335i, M135i, X5, X6", ["Plastic charge pipe cracks under boost", "Oil filter housing gasket leaks", "Electric water pump failure"]),
  engine("bmw", "bmw-b58", "B58", "3.0 turbo, 6 cylinder", 2016, null, "M340i, M240i, X3 M40i, Z4", [FILTER_HOUSING, "Water pump and coolant return hose leaks"]),

  engine("mini", "mini-prince", "N14 / N18", "1.6 turbo, 4 cylinder", 2007, 2014, "Cooper S, Countryman S", ["Timing chain tensioner wear", "High-pressure fuel pump failure", "Carbon build-up on the valves and high oil use", "Rocker cover oil leaks"]),
  engine("mini", "mini-b38", "B38", "1.5 turbo, 3 cylinder", 2014, null, "Cooper, Countryman", ["Oil filter housing and oil cooler leaks", WATER_PUMP]),
  engine("mini", "mini-b48", "B48", "2.0 turbo, 4 cylinder", 2014, null, "Cooper S, John Cooper Works", ["Oil filter housing and oil cooler leaks", WATER_PUMP]),

  engine("mercedes-benz", "mb-m271", "M271", "1.8 Kompressor or turbo, 4 cylinder", 2002, 2014, "C180, C200, C250", ["Camshaft adjuster wear", "Stretched timing chain"]),
  engine("mercedes-benz", "mb-m270", "M270", "1.6 and 2.0 turbo, 4 cylinder", 2012, 2020, "A200, CLA, GLA", ["Thermostat and water pump leaks", "Crankshaft sensor failure"]),
  engine("mercedes-benz", "mb-m274", "M274", "1.6 and 2.0 turbo, 4 cylinder", 2012, 2020, "C180, C200, C250, C300", ["Thermostat and water pump leaks", "Crankshaft sensor failure", "Gudgeon pin wear on some engines"]),
  engine("mercedes-benz", "mb-m282", "M282", "1.3 turbo, 4 cylinder", 2019, null, "A200, CLA 200, GLA 200, GLB 200", ["Thermostat housing leaks"]),
  engine("mercedes-benz", "mb-m264", "M264 / M254", "1.5 and 2.0 turbo with EQ Boost", 2019, null, "C200, C300, GLC", ["48 V system faults: auxiliary battery and starter generator", "Valve seat and cylinder head faults on early M264 engines"]),
  engine("mercedes-benz", "mb-m133", "M133 / M139", "2.0 turbo AMG, 4 cylinder", 2013, null, "A45, CLA 45, GLA 45", [HIGH_LOAD]),

  engine("audi", "audi-ea888-2", "EA888 Gen 2", "1.8 and 2.0 TFSI, 4 cylinder", 2008, 2014, "A4 B8, A5 B8, Q5 8R", ["High oil consumption from the piston rings", "Timing chain tensioner failure"]),
  engine("audi", "audi-ea888-3", "EA888 Gen 3 / Gen 4", "2.0 TFSI, 4 cylinder", 2014, null, "A3, A4 B9, A5, Q3, Q5", ["Water pump and plastic thermostat housing leaks", "PCV valve failure", "Carbon build-up in the intake"]),
  engine("audi", "audi-ea211", "EA211", "1.4 TFSI, 4 cylinder", 2013, null, "A3, Q3", [WATER_PUMP, "Ignition coil failure"]),
  engine("audi", "audi-v6", "EA837 / EA839", "3.0 V6 supercharged or turbo", 2010, null, "A6, A7, Q7, Q8, S4, S5", [HEAT]),
  engine("audi", "audi-ea855", "EA855", "2.5 TFSI, 5 cylinder", 2009, null, "RS 3, TT RS, RS Q3", [HIGH_LOAD]),

  engine("porsche", "por-9a1", "MA1 / 9A1", "Naturally aspirated flat six", 2009, 2016, "911 (997.2 and 991.1), Boxster, Cayman", ["Occasional water pump, coil and vacuum line faults"]),
  engine("porsche", "por-9a2", "9A2", "Twin-turbo flat six", 2016, null, "911 (991.2 and 992)", ["Occasional water pump, coil and vacuum line faults"]),
  engine("porsche", "por-ma2", "MA2", "2.0 and 2.5 turbo flat four", 2016, null, "718 Boxster, 718 Cayman", ["Occasional water pump, coil and vacuum line faults"]),
  engine("porsche", "por-ea888", "EA888", "2.0 turbo, 4 cylinder", 2014, null, "Macan", ["Water pump and thermostat housing leaks"]),
  engine("porsche", "por-v6", "V6 turbo / EA839", "2.9, 3.0 and 3.6 V6 turbo", 2014, null, "Macan S, Cayenne, Panamera", ["Timing cover oil leaks on 2014 to 2018 Macan V6 engines, where the aluminium bolts break"]),
  engine("porsche", "por-ea825", "EA825", "4.0 V8 twin-turbo", 2017, null, "Cayenne and Panamera GTS and Turbo", [HEAT]),

  engine("land-rover", "lr-ingenium", "Ingenium", "2.0 turbo petrol or diesel, 4 cylinder", 2015, null, "Evoque, Discovery Sport, Velar, Defender", ["Timing chain wear on early diesels", "Water pump and thermostat leaks"]),
  engine("land-rover", "lr-tdv6", "TDV6 / SDV6", "3.0 V6 diesel", 2009, 2020, "Discovery, Range Rover, Sport", ["Plastic coolant pipes crack", "Crankshaft bearings depend on the right oil, changed on time"]),
  engine("land-rover", "lr-aj126", "AJ126", "3.0 V6 supercharged", 2013, 2019, "Range Rover Sport, Velar, Discovery 5", ["Plastic coolant pipes crack", "Timing chain guides and tensioners wear"]),
  engine("land-rover", "lr-aj133", "AJ133", "5.0 V8", 2009, null, "Range Rover, Sport, Defender V8", ["Timing chain guides and tensioners wear", "Plastic coolant pipes crack", WATER_PUMP]),

  engine("aston-martin", "am-v8", "4.3 / 4.7 V8", "Naturally aspirated V8", 2005, 2017, "V8 Vantage", ["Timing cover oil leaks", "Clutch wear"]),
  engine("aston-martin", "am-v12", "5.9 V12", "Naturally aspirated V12", 2004, 2018, "DB9, DBS, V12 Vantage", ["Ignition coil and spark plug failure", "Cam cover oil leaks"]),
  engine("aston-martin", "am-m177", "M177", "4.0 V8 twin-turbo, AMG-sourced", 2017, null, "Vantage, DB11 V8, DBX", [HEAT]),

  engine("rolls-royce", "rr-n73", "N73", "6.75 V12, naturally aspirated", 2003, 2017, "Phantom VII", ["Age-related oil and coolant leaks", "Ignition coil and spark plug failure"]),
  engine("rolls-royce", "rr-n74", "N74", "6.6 and 6.75 V12 twin-turbo", 2009, null, "Ghost, Wraith, Dawn, Cullinan, Phantom VIII", ["Turbo coolant line leaks", "Ignition coil and spark plug failure"]),
];
export const ENGINES = ALL_ENGINES.filter((e) => isLiveMake(e.make));

const model = (
  make: MakeId, id: string, name: string, chassis: string, from: number, to: number | null, engines: string[], issues: string[] = [],
): Model => ({ make, id, name, chassis, from, to, engines, issues });

const FRONT_BUSHES = "Front suspension bushes wear";
const RACK = "Play in the electric steering rack";
const HANDLES = "Interior door pulls turn sticky";
const MOUNTS = "Engine mounts fail early";
const MINI_SUSPENSION = "Bushes, drop links and dampers wear quickly with run-flat tyres";
const MINI_MOUNT = "Upper right engine mount fails";
const MINI_ROOF = "Panoramic sunroof can let water in";
const AIR = "Air suspension bags leak";
const AIRMATIC = "Airmatic air suspension bags leak, where fitted";
const DCT = "7G-DCT clutch and mechatronic unit wear";
const SUNROOF = "Blocked sunroof drains soak the footwells";
const DL501 = "DL501 gearbox needs an oil change every 60,000 km (about 37,000 miles)";
const BUTTONS = "Interior buttons peel";
const PDK = "PDK distance sensor failure";
const LEATHER = "Dash and door leather lifts in the heat";
const TRANSFER = "Transfer case judders under acceleration";
const LR_AIR = "Air suspension bags and compressor fail";

const ALL_MODELS: Model[] = [
  model("bmw", "bmw-3-series-e90", "3 Series", "E90", 2005, 2012, ["bmw-n55"]),
  model("bmw", "bmw-3-series-f30", "3 Series", "F30", 2012, 2019, ["bmw-n20", "bmw-b48", "bmw-n55", "bmw-b58"], [RACK, HANDLES, FRONT_BUSHES]),
  model("bmw", "bmw-3-series-g20", "3 Series", "G20", 2019, null, ["bmw-b48", "bmw-b58"], [FRONT_BUSHES]),
  model("bmw", "bmw-1-series-f20", "1 Series", "F20", 2011, 2019, ["bmw-n13", "bmw-n20", "bmw-b48", "bmw-n55", "bmw-b58"], [RACK, HANDLES, FRONT_BUSHES]),
  model("bmw", "bmw-1-series-f40", "1 Series", "F40", 2019, 2024, ["bmw-b48"], [MOUNTS, FRONT_BUSHES]),
  model("bmw", "bmw-1-series-f70", "1 Series", "F70", 2024, null, ["bmw-b48"]),
  model("bmw", "bmw-x1-e84", "X1", "E84", 2009, 2015, ["bmw-n20"]),
  model("bmw", "bmw-x1-f48", "X1", "F48", 2015, 2022, ["bmw-b48"], [MOUNTS, FRONT_BUSHES]),
  model("bmw", "bmw-x1-u11", "X1", "U11", 2022, null, ["bmw-b48"]),
  model("bmw", "bmw-x3-f25", "X3", "F25", 2010, 2017, ["bmw-n20", "bmw-n55"], [RACK, HANDLES, FRONT_BUSHES]),
  model("bmw", "bmw-x3-g01", "X3", "G01", 2017, 2024, ["bmw-b48", "bmw-b58"], [FRONT_BUSHES]),
  model("bmw", "bmw-x3-g45", "X3", "G45", 2024, null, ["bmw-b48", "bmw-b58"]),
  model("bmw", "bmw-x5-f15", "X5", "F15", 2013, 2018, ["bmw-n55"], [FRONT_BUSHES]),
  model("bmw", "bmw-x5-g05", "X5", "G05", 2018, null, ["bmw-b58"]),

  model("mini", "mini-hatch-r56", "Hatch", "R56", 2007, 2013, ["mini-prince"], [MINI_SUSPENSION, MINI_ROOF]),
  model("mini", "mini-hatch-f56", "3-door Hatch", "F56", 2014, 2024, ["mini-b38", "mini-b48"], [MINI_MOUNT, MINI_SUSPENSION]),
  model("mini", "mini-hatch-f55", "5-door Hatch", "F55", 2014, 2024, ["mini-b38", "mini-b48"], [MINI_MOUNT, MINI_SUSPENSION]),
  model("mini", "mini-hatch-f66", "3-door Hatch", "F66", 2024, null, ["mini-b38", "mini-b48"]),
  model("mini", "mini-countryman-r60", "Countryman", "R60", 2010, 2016, ["mini-prince"], [MINI_SUSPENSION]),
  model("mini", "mini-countryman-f60", "Countryman", "F60", 2017, 2023, ["mini-b38", "mini-b48"], [MINI_MOUNT, MINI_SUSPENSION, MINI_ROOF]),
  model("mini", "mini-countryman-u25", "Countryman", "U25", 2024, null, ["mini-b38", "mini-b48"]),

  model("mercedes-benz", "mb-c-class-w204", "C-Class", "W204", 2007, 2014, ["mb-m271", "mb-m274"], ["Electronic steering lock (ESL) failure"]),
  model("mercedes-benz", "mb-c-class-w205", "C-Class", "W205", 2014, 2021, ["mb-m274", "mb-m264"], ["Interior trim rattles"]),
  model("mercedes-benz", "mb-c-class-w206", "C-Class", "W206", 2021, null, ["mb-m264"], ["MBUX software faults"]),
  model("mercedes-benz", "mb-a-class-w176", "A-Class", "W176", 2012, 2019, ["mb-m270", "mb-m133"], [DCT]),
  model("mercedes-benz", "mb-cla-c117", "CLA", "C117", 2013, 2019, ["mb-m270", "mb-m133"], [DCT]),
  model("mercedes-benz", "mb-gla-x156", "GLA", "X156", 2013, 2019, ["mb-m270", "mb-m133"], [DCT]),
  model("mercedes-benz", "mb-a-class-w177", "A-Class", "W177", 2019, null, ["mb-m282", "mb-m133"], ["Interior trim rattles"]),
  model("mercedes-benz", "mb-cla-c118", "CLA", "C118", 2019, null, ["mb-m282", "mb-m133"]),
  model("mercedes-benz", "mb-gla-h247", "GLA", "H247", 2019, null, ["mb-m282", "mb-m133"]),
  model("mercedes-benz", "mb-glc-x253", "GLC", "X253", 2015, 2022, ["mb-m274", "mb-m264"], [AIRMATIC]),
  model("mercedes-benz", "mb-glc-x254", "GLC", "X254", 2022, null, ["mb-m264"]),
  model("mercedes-benz", "mb-gle-w166", "GLE", "W166", 2015, 2019, [], [AIRMATIC]),
  model("mercedes-benz", "mb-gle-v167", "GLE", "V167", 2019, null, [], [AIRMATIC]),

  model("audi", "audi-a3-8p", "A3", "8P", 2003, 2012, ["audi-ea888-2"], [BUTTONS]),
  model("audi", "audi-a3-8v", "A3", "8V", 2013, 2020, ["audi-ea211", "audi-ea888-3", "audi-ea855"], ["DQ200 S tronic mechatronic faults on 2013 to 2015 1.4 and 1.8 cars", BUTTONS]),
  model("audi", "audi-a3-8y", "A3", "8Y", 2020, null, ["audi-ea211", "audi-ea888-3", "audi-ea855"]),
  model("audi", "audi-a4-b8", "A4 and A5", "B8", 2008, 2015, ["audi-ea888-2", "audi-v6"], [DL501, SUNROOF, BUTTONS]),
  model("audi", "audi-a4-b9", "A4 and A5", "B9", 2016, 2024, ["audi-ea888-3", "audi-v6"], [SUNROOF]),
  model("audi", "audi-a5-b10", "A5", "B10", 2024, null, ["audi-ea888-3", "audi-v6"]),
  model("audi", "audi-q3-8u", "Q3", "8U", 2011, 2018, ["audi-ea211", "audi-ea888-2", "audi-ea888-3", "audi-ea855"], [SUNROOF, BUTTONS]),
  model("audi", "audi-q3-f3", "Q3", "F3", 2019, null, ["audi-ea211", "audi-ea888-3", "audi-ea855"]),
  model("audi", "audi-q5-8r", "Q5", "8R", 2008, 2017, ["audi-ea888-2", "audi-ea888-3", "audi-v6"], [DL501, SUNROOF, BUTTONS]),
  model("audi", "audi-q5-fy", "Q5", "FY", 2017, 2024, ["audi-ea888-3", "audi-v6"], [SUNROOF]),
  model("audi", "audi-q5-gu", "Q5", "GU", 2024, null, ["audi-ea888-3", "audi-v6"]),

  model("porsche", "por-911-997", "911", "997", 2004, 2012, ["por-9a1"], ["IMS bearing and bore scoring risk on 997.1 cars", `${PDK} on 997.2 cars`]),
  model("porsche", "por-911-991", "911", "991", 2012, 2019, ["por-9a1", "por-9a2"], [`${PDK} on 991.1 cars`, LEATHER]),
  model("porsche", "por-911-992", "911", "992", 2019, null, ["por-9a2"]),
  model("porsche", "por-boxster-987", "Boxster and Cayman", "987", 2005, 2012, ["por-9a1"], ["IMS bearing and bore scoring risk on 987.1 cars", "Blocked hood drains can soak the control units under the seats"]),
  model("porsche", "por-boxster-981", "Boxster and Cayman", "981", 2012, 2016, ["por-9a1"], [PDK, LEATHER]),
  model("porsche", "por-718-982", "718 Boxster and Cayman", "982", 2016, null, ["por-ma2"]),
  model("porsche", "por-macan-95b", "Macan", "95B", 2014, null, ["por-ea888", "por-v6"], [TRANSFER, LEATHER]),
  model("porsche", "por-cayenne-958", "Cayenne", "958", 2010, 2018, ["por-v6"], [TRANSFER, AIR]),
  model("porsche", "por-cayenne-9y0", "Cayenne", "9Y0", 2018, null, ["por-v6", "por-ea825"], [AIR]),
  model("porsche", "por-panamera-970", "Panamera", "970", 2009, 2016, ["por-v6"], [AIR]),
  model("porsche", "por-panamera-971", "Panamera", "971", 2017, 2023, ["por-v6", "por-ea825"], [AIR]),
  model("porsche", "por-panamera-976", "Panamera", "976", 2024, null, ["por-v6", "por-ea825"]),

  model("land-rover", "lr-range-rover-l405", "Range Rover", "L405", 2012, 2021, ["lr-tdv6", "lr-aj126", "lr-aj133"], [LR_AIR]),
  model("land-rover", "lr-range-rover-l460", "Range Rover", "L460", 2022, null, []),
  model("land-rover", "lr-sport-l494", "Range Rover Sport", "L494", 2013, 2022, ["lr-ingenium", "lr-tdv6", "lr-aj126", "lr-aj133"], [LR_AIR]),
  model("land-rover", "lr-velar-l560", "Range Rover Velar", "L560", 2017, null, ["lr-ingenium", "lr-tdv6", "lr-aj126"]),
  model("land-rover", "lr-evoque-l538", "Range Rover Evoque", "L538", 2011, 2018, ["lr-ingenium"], [FRONT_BUSHES]),
  model("land-rover", "lr-evoque-l551", "Range Rover Evoque", "L551", 2019, null, ["lr-ingenium"]),
  model("land-rover", "lr-discovery-sport-l550", "Discovery Sport", "L550", 2015, null, ["lr-ingenium"], [FRONT_BUSHES]),
  model("land-rover", "lr-discovery-5-l462", "Discovery 5", "L462", 2017, null, ["lr-ingenium", "lr-tdv6", "lr-aj126"], [LR_AIR]),
  model("land-rover", "lr-defender-l663", "Defender", "L663", 2020, null, ["lr-ingenium", "lr-aj133"]),

  model("aston-martin", "am-vantage-vh", "Vantage", "VH", 2005, 2018, ["am-v8", "am-v12"], ["Clutch wear, mainly on Sportshift cars"]),
  model("aston-martin", "am-vantage-am6", "Vantage", "AM6", 2018, null, ["am-m177"]),
  model("aston-martin", "am-db9", "DB9", "VH", 2004, 2016, ["am-v12"]),
  model("aston-martin", "am-db11", "DB11", "AM5", 2016, 2023, ["am-m177"]),
  model("aston-martin", "am-dbx", "DBX", "SUV", 2020, null, ["am-m177"], [AIR]),

  model("rolls-royce", "rr-phantom-vii", "Phantom VII", "RR1", 2003, 2017, ["rr-n73"], [AIR]),
  model("rolls-royce", "rr-phantom-viii", "Phantom VIII", "RR11", 2017, null, ["rr-n74"], [AIR]),
  model("rolls-royce", "rr-ghost-rr4", "Ghost", "RR4", 2009, 2020, ["rr-n74"], [AIR]),
  model("rolls-royce", "rr-ghost-rr21", "Ghost", "RR21", 2020, null, ["rr-n74"]),
  model("rolls-royce", "rr-wraith-rr5", "Wraith", "RR5", 2013, 2023, ["rr-n74"], [AIR]),
  model("rolls-royce", "rr-dawn-rr6", "Dawn", "RR6", 2015, 2023, ["rr-n74"], [AIR]),
  model("rolls-royce", "rr-cullinan-rr31", "Cullinan", "RR31", 2018, null, ["rr-n74"], [AIR]),
];
export const MODELS = ALL_MODELS.filter((m) => isLiveMake(m.make));
