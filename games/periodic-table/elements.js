/*
  Every element, one per line:
  number | symbol | name | atomic mass | family | state at room temperature | clue

  The clue is used in "Clues" questions, so it must never contain the element's own name.
  A mass in [brackets] is the longest-lived form of an element that has no stable one.
*/
window.FAMILIES = {
  alkali: "Alkali metals",
  alkaline: "Alkaline earth metals",
  transition: "Transition metals",
  post: "Post-transition metals",
  metalloid: "Metalloids",
  nonmetal: "Reactive nonmetals",
  halogen: "Halogens",
  noble: "Noble gases",
  lanthanide: "Lanthanides",
  actinide: "Actinides"
};

// Symbols that don't match the English name, and where they come from.
window.SYMBOL_STORIES = {
  11: "Na is from natrium, its Latin name.",
  19: "K is from kalium, its Latin name.",
  26: "Fe is from ferrum, Latin for iron.",
  29: "Cu is from cuprum, Latin for copper.",
  47: "Ag is from argentum, Latin for silver.",
  50: "Sn is from stannum, Latin for tin.",
  51: "Sb is from stibium, its Latin name.",
  74: "W is from wolfram, its German name.",
  79: "Au is from aurum, Latin for gold.",
  80: "Hg is from hydrargyrum, “liquid silver”.",
  82: "Pb is from plumbum, the root of “plumber”."
};

window.ELEMENTS = `
1|H|Hydrogen|1.008|nonmetal|gas|The lightest element, and most of what the Sun is made of.
2|He|Helium|4.0026|noble|gas|Lifts party balloons. It was spotted in sunlight before it was found on Earth.
3|Li|Lithium|6.94|alkali|solid|The lightest metal, and the key to phone batteries.
4|Be|Beryllium|9.0122|alkaline|solid|A light, stiff metal used for the James Webb telescope’s mirrors. Emeralds contain it.
5|B|Boron|10.81|metalloid|solid|Makes the glass in lab beakers survive heat.
6|C|Carbon|12.011|nonmetal|solid|Diamonds, pencil lead and every living thing.
7|N|Nitrogen|14.007|nonmetal|gas|About 78% of the air you breathe.
8|O|Oxygen|15.999|nonmetal|gas|About 21% of air, and the part that lungs and fires need.
9|F|Fluorine|18.998|halogen|gas|The most reactive element of all. A compound of it protects your teeth.
10|Ne|Neon|20.180|noble|gas|The red-orange glow in classic shop signs.
11|Na|Sodium|22.990|alkali|solid|The metal half of table salt. On its own it fizzes violently in water.
12|Mg|Magnesium|24.305|alkaline|solid|Burns with a blinding white light, and sits at the center of chlorophyll.
13|Al|Aluminum|26.982|post|solid|Drink cans and kitchen foil. The most common metal in Earth’s crust.
14|Si|Silicon|28.085|metalloid|solid|Found in sand and glass, and what computer chips are made from.
15|P|Phosphorus|30.974|nonmetal|solid|Its name means “light-bearer”. It’s in matchbox strikers and in your DNA.
16|S|Sulfur|32.06|nonmetal|solid|Yellow crystals around volcanoes. Its compounds smell like rotten eggs.
17|Cl|Chlorine|35.45|halogen|gas|A yellow-green gas whose compounds keep swimming pools clean.
18|Ar|Argon|39.95|noble|gas|Almost 1% of air. Its name means “lazy”, because it barely reacts.
19|K|Potassium|39.098|alkali|solid|The one bananas are known for. It burns with a lilac flame.
20|Ca|Calcium|40.078|alkaline|solid|Bones, teeth, chalk and milk.
21|Sc|Scandium|44.956|transition|solid|Named after Scandinavia. A pinch of it strengthens alloys for bikes and aircraft.
22|Ti|Titanium|47.867|transition|solid|Strong, light and safe in the body: hip implants and jet engines.
23|V|Vanadium|50.942|transition|solid|Named after a Norse goddess. It makes tool steel tough.
24|Cr|Chromium|51.996|transition|solid|Mirror-bright plating on old car bumpers, and the “stainless” in stainless steel.
25|Mn|Manganese|54.938|transition|solid|Lies in lumps on the deep sea floor, and goes into almost all steel.
26|Fe|Iron|55.845|transition|solid|Carries oxygen in your blood, is the main ingredient of steel, and rusts.
27|Co|Cobalt|58.933|transition|solid|Colors glass a deep blue, and sits in the middle of vitamin B12.
28|Ni|Nickel|58.693|transition|solid|Shares its name with the US five-cent coin, which is mostly copper.
29|Cu|Copper|63.546|transition|solid|Electrical wiring, and the Statue of Liberty’s green skin.
30|Zn|Zinc|65.38|transition|solid|Coats steel to stop it rusting. Its white oxide is in sunscreen.
31|Ga|Gallium|69.723|post|solid|A metal that melts in your hand, at about 30 °C (86 °F).
32|Ge|Germanium|72.630|metalloid|solid|Mendeleev predicted it before it was found. The first transistor was made with it.
33|As|Arsenic|74.922|metalloid|solid|The classic poison in murder mysteries.
34|Se|Selenium|78.971|nonmetal|solid|Named after the Moon. Brazil nuts are packed with it.
35|Br|Bromine|79.904|halogen|liquid|A smelly red-brown liquid, one of only two elements that are liquid at room temperature.
36|Kr|Krypton|83.798|noble|gas|Shares its name with Superman’s home planet.
37|Rb|Rubidium|85.468|alkali|solid|Catches fire in air. Named for the deep red lines in its spectrum.
38|Sr|Strontium|87.62|alkaline|solid|The red in fireworks. Named after a village in Scotland.
39|Y|Yttrium|88.906|transition|solid|The first of four elements named after one Swedish village. It helped make the red in old TV screens.
40|Zr|Zirconium|91.224|transition|solid|Its oxide makes convincing fake diamonds. The metal wraps nuclear fuel.
41|Nb|Niobium|92.906|transition|solid|In the superconducting magnets of MRI scanners. Named after the daughter of Tantalus.
42|Mo|Molybdenum|95.95|transition|solid|Hardens steel, and its slippery sulfide is a black grease. Its name comes from the Greek for lead.
43|Tc|Technetium|[97]|transition|solid|The lightest element with no stable form. Used in millions of medical scans.
44|Ru|Ruthenium|101.07|transition|solid|Named after an old Latin name for Russia and its neighbors. It hardens platinum.
45|Rh|Rhodium|102.91|transition|solid|The gleaming plating on white gold. Named for its rose-colored salts.
46|Pd|Palladium|106.42|transition|solid|Soaks up hundreds of times its own volume of hydrogen. Named after the asteroid Pallas.
47|Ag|Silver|107.87|transition|solid|The best conductor of electricity there is. Good cutlery is made of it.
48|Cd|Cadmium|112.41|transition|solid|A toxic metal behind bright yellow paints and old rechargeable batteries.
49|In|Indium|114.82|post|solid|Its oxide makes touchscreens work. Named after a deep blue line in its spectrum.
50|Sn|Tin|118.71|post|solid|Coats steel food cans, and turns copper into bronze.
51|Sb|Antimony|121.76|metalloid|solid|Ancient Egyptians are said to have worn its black ore as eye makeup.
52|Te|Tellurium|127.60|metalloid|solid|Named after the Earth. Handling it gives people garlic breath.
53|I|Iodine|126.90|halogen|solid|Gives off purple vapor. Your thyroid needs it, so it’s added to salt.
54|Xe|Xenon|131.29|noble|gas|Its name means “stranger”. It lights bright headlights and drives spacecraft ion engines.
55|Cs|Cesium|132.91|alkali|solid|Its atoms define the length of a second. It melts on a hot day.
56|Ba|Barium|137.33|alkaline|solid|Swallowed as a chalky “meal” before stomach X-rays. The green in fireworks.
57|La|Lanthanum|138.91|lanthanide|solid|The first in its row, and the one the whole row is named after.
58|Ce|Cerium|140.12|lanthanide|solid|The most common rare earth. It makes the sparks in lighter flints.
59|Pr|Praseodymium|140.91|lanthanide|solid|Its name means “green twin”, after its green salts.
60|Nd|Neodymium|144.24|lanthanide|solid|The strongest everyday magnets, in headphones and motors. Its name means “new twin”.
61|Pm|Promethium|[145]|lanthanide|solid|A radioactive rare earth, named after the Titan who stole fire from the gods.
62|Sm|Samarium|150.36|lanthanide|solid|Teams up with cobalt in heat-proof magnets. Its ore was named after a Russian mining official.
63|Eu|Europium|151.96|lanthanide|solid|Named after a continent, whose banknotes use it to glow red under UV light.
64|Gd|Gadolinium|157.25|lanthanide|solid|Injected before MRI scans to make the pictures clearer.
65|Tb|Terbium|158.93|lanthanide|solid|Named after a Swedish village. It gives the green glow in lamps and screens.
66|Dy|Dysprosium|162.50|lanthanide|solid|Its name means “hard to get at”. It keeps electric-car magnets working when hot.
67|Ho|Holmium|164.93|lanthanide|solid|Named after Stockholm. Its atoms are among the most magnetic of all.
68|Er|Erbium|167.26|lanthanide|solid|Boosts light signals in the fiber-optic cables that carry the internet. It tints glass pink.
69|Tm|Thulium|168.93|lanthanide|solid|Named after a mythical land in the far north.
70|Yb|Ytterbium|173.05|lanthanide|solid|The last of four elements named after one Swedish village. Used in extremely precise atomic clocks.
71|Lu|Lutetium|174.97|lanthanide|solid|Named after the Roman name for Paris. The last in its row.
72|Hf|Hafnium|178.49|transition|solid|Named after the Latin for Copenhagen. Used in nuclear control rods.
73|Ta|Tantalum|180.95|transition|solid|Named after a Greek king who could never drink. Used in tiny phone capacitors.
74|W|Tungsten|183.84|transition|solid|The highest melting point of any metal. It was the filament in old light bulbs.
75|Re|Rhenium|186.21|transition|solid|Named after a German river. It keeps jet engine blades strong when they’re white-hot.
76|Os|Osmium|190.23|transition|solid|The densest natural element. Its name comes from the Greek for “smell”.
77|Ir|Iridium|192.22|transition|solid|A thin layer of it in rock marks the asteroid that ended the dinosaurs.
78|Pt|Platinum|195.08|transition|solid|Its name is Spanish for “little silver”. Found in wedding rings and catalytic converters.
79|Au|Gold|196.97|transition|solid|Never tarnishes. One gram can be beaten into a sheet about a meter across.
80|Hg|Mercury|200.59|transition|liquid|The only metal that’s liquid at room temperature. Old thermometers used it.
81|Tl|Thallium|204.38|post|solid|Once sold as rat poison. Named after a green shoot, for the green line in its spectrum.
82|Pb|Lead|207.2|post|solid|Roman pipes, car batteries and the aprons worn for X-rays.
83|Bi|Bismuth|208.98|post|solid|Grows rainbow staircase crystals. It’s in pink stomach medicine.
84|Po|Polonium|[209]|post|solid|Found by Marie and Pierre Curie, and named after her homeland.
85|At|Astatine|[210]|halogen|solid|The rarest element found in nature. Its name means “unstable”.
86|Rn|Radon|[222]|noble|gas|A radioactive gas that can seep into basements.
87|Fr|Francium|[223]|alkali|solid|Named after a country in Europe. Half of any sample is gone in about 22 minutes.
88|Ra|Radium|[226]|alkaline|solid|Made old watch dials glow, and poisoned the workers who painted them.
89|Ac|Actinium|[227]|actinide|solid|Glows pale blue. The whole bottom row is named after it.
90|Th|Thorium|232.04|actinide|solid|Named after the Norse god of thunder.
91|Pa|Protactinium|231.04|actinide|solid|Its name says it comes before actinium, because it decays into it.
92|U|Uranium|238.03|actinide|solid|The fuel in most nuclear power stations. Named after the seventh planet.
93|Np|Neptunium|[237]|actinide|solid|Named after the eighth planet. The first element discovered beyond uranium.
94|Pu|Plutonium|[244]|actinide|solid|Named after a dwarf planet. It powers the Voyager probes.
95|Am|Americium|[243]|actinide|solid|Found in household smoke detectors. Named after a continent.
96|Cm|Curium|[247]|actinide|solid|Named after the married couple who pioneered the study of radioactivity.
97|Bk|Berkelium|[247]|actinide|solid|Named after the university city in California where it was first made.
98|Cf|Californium|[251]|actinide|solid|Named after a US state. It gives off neutrons that help start up reactors.
99|Es|Einsteinium|[252]|actinide|solid|Named after the physicist behind relativity. Found in the fallout of the first hydrogen bomb.
100|Fm|Fermium|[257]|actinide|unknown|Named after the Italian physicist who built the first nuclear reactor.
101|Md|Mendelevium|[258]|actinide|unknown|Named after the Russian chemist who drew up the periodic table.
102|No|Nobelium|[259]|actinide|unknown|Named after the inventor of dynamite, who also set up some famous prizes.
103|Lr|Lawrencium|[266]|actinide|unknown|Named after the inventor of the cyclotron. The last in the bottom row.
104|Rf|Rutherfordium|[267]|transition|unknown|Named after the New Zealand physicist who discovered the atomic nucleus.
105|Db|Dubnium|[268]|transition|unknown|Named after a Russian town with a famous nuclear research center.
106|Sg|Seaborgium|[269]|transition|unknown|Named, while he was alive, after the American chemist who helped discover ten elements.
107|Bh|Bohrium|[270]|transition|unknown|Named after the Danish physicist who pictured electrons circling in fixed orbits.
108|Hs|Hassium|[269]|transition|unknown|Named after the German state of Hesse.
109|Mt|Meitnerium|[278]|transition|unknown|Named after the Austrian physicist, Lise, who helped explain nuclear fission.
110|Ds|Darmstadtium|[281]|transition|unknown|Named after the German city where it and several other elements were first made.
111|Rg|Roentgenium|[282]|transition|unknown|Named after the discoverer of X-rays.
112|Cn|Copernicium|[285]|transition|unknown|Named after the astronomer who put the Sun at the center.
113|Nh|Nihonium|[286]|post|unknown|Named after Japan, using the Japanese word for it.
114|Fl|Flerovium|[289]|post|unknown|Named after a Russian nuclear laboratory and the physicist who founded it, Georgy.
115|Mc|Moscovium|[290]|post|unknown|Named after the region around Russia’s capital.
116|Lv|Livermorium|[293]|post|unknown|Named after a national laboratory in California.
117|Ts|Tennessine|[294]|halogen|unknown|Named after the US state that’s home to Nashville.
118|Og|Oganesson|[294]|noble|unknown|The heaviest element so far. Named after the physicist Yuri, who led the hunt for superheavy ones.
`.trim().split("\n").map(line => {
  const [n, symbol, name, mass, family, state, clue] = line.split("|");
  return place({ n: +n, symbol, name, mass, family, state, clue });
});

// Works out period, group, block and the row and column on the chart from the atomic number.
function place(e) {
  const noble = [0, 2, 10, 18, 36, 54, 86, 118];
  e.period = noble.findIndex(last => e.n <= last);
  const i = e.n - noble[e.period - 1];                    // position along the row, from 1
  const length = noble[e.period] - noble[e.period - 1];   // how many elements the row has

  if (length === 32 && i >= 3 && i <= 17) {               // the two rows drawn underneath
    e.group = null;
    e.row = e.period + 3;                                 // row 8 of the chart is a gap
    e.col = i;
    e.block = i === 17 ? "d" : "f";
    return e;
  }
  e.group = i <= 2 && e.n !== 2 ? i : 18 - (length - i);
  e.row = e.period;
  e.col = e.group;
  e.block = e.n === 2 || e.group <= 2 ? "s" : e.group <= 12 ? "d" : "p";
  return e;
}
