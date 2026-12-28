// Content data, camera paths, hotspots, and inline SVG diagrams for HMS Windsor Castle (1858).
// All facts are drawn strictly from tour/evidence.html and confirmed entries in evidence/inside/FACTS.md.
// Prepared by Mo360 Immersive Studio.

export const SOURCE_LABELS = {
  1: 'Winfield and Lambert via HMS Windsor Castle (1858)',
  2: 'HMS Windsor Castle overview',
  3: 'Royal Museums Greenwich stern plan J0694',
  4: 'HMS Windsor Castle armament and rename',
  5: 'Admiral Sir Percy Scott (1919)',
  8: 'Henry Cowling, From Lower Deck to Pulpit (1902)',
  9: 'Devonport Gunnery School archive',
  10: '1908 oak tray plaque, Cox and Co., Falmouth',
  11: 'Hugh Harrison Conservation',
  12: 'HMS Victory comparison',
  13: 'Sir William Symonds hull design',
  14: 'S. Eardley Wilmot, The Development of Navies (1892)',
  15: 'HMS Victoria (1859) comparison',
  16: 'Encyclopaedia Britannica, Ship (1911)',
  17: 'Admiral W. H. Smyth, The Sailor\'s Word Book (1867)',
  18: 'F. A. Griffiths, The Artillerist\'s Manual (1856)',
  19: 'H. W. Halleck, Military Art and Science (1862)',
  20: 'F. L. Robertson, Evolution of Naval Armament (1921)',
  21: 'Captain Basil Hall, The Lieutenant and Commander (1862)',
  22: 'William Falconer, Dictionary of the Marine (1769)',
  23: 'George Mogridge, Soldiers and Sailors (1842)',
  24: 'Herman Melville, White Jacket (1850)',
  25: 'John Penn and Sons engineering record',
  26: 'John Penn trunk engine record',
  27: 'Science Museum Catalogue (1911), HMS Agamemnon',
  28: 'John Bourne, Catechism of the Steam Engine (1856)',
  29: 'S. Eardley Wilmot, marine boilers (1892)',
  30: 'Cyril Field, The British Navy Book (1914)',
  31: 'HMS Victory Conservation Log',
  32: 'John Masefield, Sea Life in Nelson\'s Time (1905)',
  33: 'John Marshall, Royal Naval Biography (1823 to 1835)',
  34: 'National Historic Ships UK, HMS Unicorn'
};

export const STOPS = [
  // ---- OUTSIDE STOPS ----
  {
    id: 'ship',
    floor: null,
    view: 'whole',
    chipLabel: 'Whole ship',
    place: 'Exterior overview',
    title: 'HMS Windsor Castle',
    lead: 'Launched at Pembroke Dockyard in 1858, she began under sail and was adapted on the stocks for steam.',
    facts: [
      { value: '204 ft', label: 'Gun deck length (62.2 m)', tag: 'From records' },
      { value: '102', label: 'Guns after steam conversion', tag: 'From records' },
      { value: '1869', label: 'Renamed HMS Cambridge at Devonport', tag: 'From records' }
    ],
    diagram: 'profile:whole',
    sources: [1, 2, 3, 5],
    tag: 'From records',
    audio: 'audio/tour_ship.mp3',
    lines: [
      'Welcome aboard HMS Windsor Castle, launched at Pembroke Dockyard in eighteen fifty eight.',
      'She was laid down as a sailing ship, then converted to steam with a lifting screw before her launch.',
      'At two hundred and four feet along the gun deck, she never saw active duty at sea, later serving as the gunnery school at Devonport.'
    ],
    orbit: { view: 'whole', fromDeg: -16, toDeg: 19, fromDist: 1.16, toDist: 1.1 },
    path: null,
    seconds: 18
  },
  {
    id: 'figurehead',
    floor: null,
    view: 'queen',
    chipLabel: 'Figurehead',
    place: 'Bow carving',
    title: 'Queen Victoria Figurehead',
    lead: 'Her carved figurehead of Queen Victoria survives today at The Box in Plymouth.',
    facts: [
      { value: 'The Box', label: 'On display in Plymouth', tag: 'From records' },
      { value: 'Conserved', label: 'Surveyed by Hugh Harrison Conservation', tag: 'From records' },
      { value: '1908', label: 'Rest of the hull broken up at Falmouth', tag: 'From records' }
    ],
    diagram: 'profile:queen',
    sources: [11, 10],
    tag: 'From records',
    audio: 'audio/tour_figurehead.mp3',
    lines: [
      'At the bow stands the carved figurehead of Queen Victoria from HMS Windsor Castle.',
      'When the rest of the hull was broken up at Falmouth in nineteen oh eight, this figurehead survived.',
      'Today she stands at The Box in Plymouth, following a full structural survey and conservation by Hugh Harrison Conservation.'
    ],
    orbit: { view: 'queen', fromDeg: -10, toDeg: 42, fromDist: 1.02, toDist: 1.12, minDist: 0.34 },
    path: null,
    seconds: 16
  },
  {
    id: 'side',
    floor: null,
    view: 'side',
    chipLabel: 'Side',
    place: 'Broadside hull',
    title: 'Three Enclosed Gun Decks',
    lead: 'Designed by Sir William Symonds, her broad hull carried three full gun decks beneath an open upper deck.',
    facts: [
      { value: '60 ft', label: 'Beam width (18.3 m)', tag: 'From records' },
      { value: '18 ft', label: 'Longer on the gun deck than HMS Victory', tag: 'From records' },
      { value: '97', label: 'Guns after rearming in 1862', tag: 'From records' }
    ],
    diagram: 'broadside_decks',
    sources: [1, 2, 4, 12, 13, 14],
    tag: 'From records',
    audio: 'audio/tour_side.mp3',
    lines: [
      'Begun as a one hundred and sixteen gun sailing warship named Victoria, she was renamed Windsor Castle in eighteen fifty five.',
      'Her sixty foot beam and wedge shaped lower hull gave her more room than HMS Victory across three enclosed gun decks.',
      'Rearmed in eighteen sixty two, she carried ninety seven guns.'
    ],
    orbit: { view: 'side', fromDeg: -13, toDeg: 13, fromDist: 1.02, toDist: 0.96 },
    path: null,
    seconds: 22
  },
  {
    id: 'close',
    floor: null,
    view: 'close',
    chipLabel: 'Close up',
    place: 'Oak planking and ports',
    title: 'Timber, Iron and Wear',
    lead: 'Built of seasoned oak, her exterior model is reconstructed from her 1858 Illustrated Times picture.',
    facts: [
      { value: 'Oak', label: 'Hull timber confirmed by 1908 plaque', tag: 'From records' },
      { value: 'Iron knees', label: 'Wrought iron knees and diagonal riders', tag: 'Navy practice' },
      { value: '1858', label: 'Exterior rebuilt from Illustrated Times view', tag: 'Best estimate' }
    ],
    diagram: 'hull_timber',
    sources: [10, 16, 33, 34],
    tag: 'Best estimate',
    audio: 'audio/tour_close.mp3',
    lines: [
      'Seasoned oak built this hull, confirmed by a nineteen oh eight plaque made after she was broken up at Falmouth.',
      'In Royal Navy practice, tarred oakum sealed plank seams while wrought iron knees and diagonal straps braced the frames.',
      'Over time, damp oak blackens around iron bolts. The wear shown here is our best estimate.'
    ],
    orbit: { view: 'close', fromDeg: -12, toDeg: 12, fromDist: 1.02, toDist: 0.94 },
    path: null,
    seconds: 24
  },
  {
    id: 'stern',
    floor: null,
    view: 'stern',
    chipLabel: 'Stern',
    place: 'Propeller aperture',
    title: 'The Lifting Screw Stern',
    lead: 'Royal Museums Greenwich stern plan J0694 records the lifting screw propeller added before her launch.',
    facts: [
      { value: 'J0694', label: 'Stern plan showing her lifting screw', tag: 'From records' },
      { value: 'Banjo frame', label: 'Hoisted the screw clear under sail', tag: 'Navy practice' },
      { value: '11 knots', label: 'Speed on steam trials in May 1859', tag: 'From records' }
    ],
    diagram: 'lifting_screw',
    sources: [3, 1, 17, 28],
    tag: 'From records',
    audio: 'audio/tour_stern.mp3',
    lines: [
      'Adapting her sailing hull for steam meant cutting a propeller aperture into the stern, recorded on a surviving Greenwich stern plan.',
      'In Royal Navy practice, engineers drew the shaft forward so a metal banjo frame could hoist the screw clear under sail.',
      'Driven by steam on trials in May eighteen fifty nine, she reached eleven knots.'
    ],
    orbit: { view: 'stern', fromDeg: -13, toDeg: 13, fromDist: 1.02, toDist: 0.94 },
    path: null,
    seconds: 23
  },
  {
    id: 'deck',
    floor: null,
    view: 'deck',
    chipLabel: 'Deck',
    place: 'Open weather deck',
    title: 'Cut Down for Stability',
    lead: 'Stability issues after her steam conversion meant her forecastle and quarterdeck were cut down in height.',
    facts: [
      { value: '10', label: '32 pounders on the open deck', tag: 'From records' },
      { value: '2', label: '68 pounder guns mounted on pivots', tag: 'From records' },
      { value: 'Scrubbed', label: 'Bare wooden planks scoured with holystones', tag: 'Navy practice' }
    ],
    diagram: 'open_deck_guns',
    sources: [1, 21, 32],
    tag: 'From records',
    audio: 'audio/tour_deck.mp3',
    lines: [
      'Stability troubles after her steam conversion led shipwrights to cut down the forecastle and quarterdeck and reduce her battery.',
      'Twelve guns stood in the open air here, ten thirty two pounders alongside two heavy sixty eight pounders on pivots.',
      'In Royal Navy practice, heavy sandstone blocks dragged over wet sand scoured these open deck planks pale.'
    ],
    orbit: { view: 'deck', fromDeg: -12, toDeg: 12, fromDist: 1.02, toDist: 0.96 },
    path: null,
    seconds: 23
  },

  // ---- INSIDE STOPS ----
  {
    id: 'upper',
    floor: 'upper',
    view: null,
    chipLabel: 'Upper guns',
    place: 'Upper gun deck',
    title: 'Upper Gun Deck',
    lead: 'Thirty lighter 32 pounders stood here to save topweight, with white painted sides in mid 19th century Navy practice.',
    facts: [
      { value: '30', label: '32 pounder guns of 42 cwt', tag: 'From records' },
      { value: 'White', label: 'Inboard paint by the mid 19th century', tag: 'Navy practice' },
      { value: 'Galley', label: 'Forward to sick bay, cabins aft in 1867 guide', tag: 'Navy practice' }
    ],
    diagram: 'gun_weight_32',
    sources: [1, 17, 21, 30],
    tag: 'From records',
    audio: 'audio/tour_upper.mp3',
    lines: [
      'Records place thirty lighter thirty two pounders along this deck, each forty two hundredweight to save weight high up.',
      'In mid nineteenth century Royal Navy practice, white paint replaced older red inboard, with removable gratings over the hatches.',
      'Her own ceiling height and room plan are not yet known, so these spaces are our best estimate.'
    ],
    orbit: null,
    // Starboard clear walkway: x = -0.062, z from -0.25 to -0.09 (0.16 units = 21.3 ft), clear of guns, pump cranks, main mast and hatches
    path: [
      { p: [-0.062, 0.0680, -0.25], t: [-0.155, 0.056, -0.11] },
      { p: [-0.062, 0.0678, -0.17], t: [-0.158, 0.056, -0.03] },
      { p: [-0.062, 0.0676, -0.09], t: [-0.155, 0.056, 0.05] }
    ],
    seconds: 23
  },
  {
    id: 'upper_galley',
    floor: 'upper',
    view: null,
    chipLabel: null,
    place: 'Upper gun deck',
    title: 'The Ship\'s Galley',
    lead: 'In general Royal Navy practice, the enclosed galley stood forward of the fore hatchway toward the sick bay in the bows.',
    facts: [
      { value: 'Forward', label: 'Between fore hatch and sick bay in 1867 guide', tag: 'Navy practice' },
      { value: 'Enclosed', label: 'Built inside a gun deck on large warships', tag: 'Navy practice' },
      { value: 'Unknown', label: 'Exact stove model and shape not in records', tag: 'Best estimate' }
    ],
    diagram: 'galley_plan',
    sources: [17],
    tag: 'Navy practice',
    audio: 'audio/tour_upper_galley.mp3',
    lines: [
      'Forward of the fore hatch, we place the galley following general Royal Navy practice from an eighteen sixty seven guide.',
      'On large warships of the period, cooking took place inside the gun deck rather than in an open deckhouse.',
      'No record names her stove model or room plan, so this iron hearth is our best estimate.'
    ],
    orbit: null,
    // Port clear walkway facing the galley stove front (+X) at z = +0.455: x = +0.062, z from +0.36 to +0.52 (0.16 units = 21.3 ft)
    path: [
      { p: [0.062, 0.0694, 0.300], t: [0.005, 0.057, 0.440] },
      { p: [0.062, 0.0696, 0.345], t: [0.005, 0.056, 0.450] },
      { p: [0.060, 0.0698, 0.385], t: [0.005, 0.056, 0.455] }],
    seconds: 23
  },
  {
    id: 'middle',
    floor: 'middle',
    view: null,
    chipLabel: 'Middle guns',
    place: 'Middle gun deck',
    title: 'Middle Gun Deck',
    lead: 'Thirty heavier 32 pounders lined this deck, with bare scrubbed planks and an aft wardroom modelled on HMS Victory.',
    facts: [
      { value: '30', label: '32 pounder guns of 56 cwt', tag: 'From records' },
      { value: 'Scrubbed', label: 'Bare wooden decks cleaned with sand', tag: 'Navy practice' },
      { value: 'Wardroom', label: 'Aft layout copied from HMS Victory', tag: 'Best estimate' }
    ],
    diagram: 'holystone_plank',
    sources: [1, 8, 12, 18, 21, 32],
    tag: 'From records',
    audio: 'audio/tour_middle.mp3',
    lines: [
      'On the middle gun deck, records list thirty heavier thirty two pounders of fifty six hundredweight, firing iron round shot.',
      'In Royal Navy practice, sailors scoured bare planks with sand, using small handstones underneath the gun carriages.',
      'Henry Cowling, who trained aboard her as HMS Cambridge, wrote of Navy decks scrubbed as white and clean as possible.'
    ],
    orbit: null,
    // Starboard clear walkway forward of main hatch: x = -0.054, z from +0.05 to +0.21 (0.16 units = 21.3 ft), clear of mess tables, funnel, capstan and hatches
    path: [
      { p: [-0.054, 0.0135, 0.05], t: [-0.155, 0.004, 0.14] },
      { p: [-0.054, 0.0145, 0.13], t: [-0.158, 0.004, 0.22] },
      { p: [-0.054, 0.0155, 0.21], t: [-0.155, 0.005, 0.30] }
    ],
    seconds: 22
  },
  {
    id: 'lower_guns',
    floor: 'lower',
    view: null,
    chipLabel: 'Lower guns',
    place: 'Lower gun deck',
    title: 'Thirty 8 Inch Shell Guns',
    lead: 'Her heaviest broadside stood here: thirty 8 inch shell guns mounted fifteen along each side.',
    facts: [
      { value: '30', label: '8 inch shell guns on this deck', tag: 'From records' },
      { value: '9 ft', label: 'Length of British 65 cwt pattern shown', tag: 'Navy practice' },
      { value: '56 lb', label: 'Hollow shot and explosive shells fired', tag: 'Navy practice' }
    ],
    diagram: 'gun_8in',
    sources: [1, 17, 18, 19, 20],
    tag: 'From records',
    audio: 'audio/tour_lower_guns.mp3',
    lines: [
      'Here on the lower gun deck, records show HMS Windsor Castle carried thirty shell guns of eight inch bore. We show fifteen along each side.',
      'We show the British nine foot gun of the period, which fired fifty six pound hollow shot and explosive shells.',
      'In Royal Navy practice, heavy hemp breeching ropes checked the recoil.'
    ],
    orbit: null,
    // Port clear walkway: x in [0.045, 0.062], z from -0.26 to -0.10 (0.16 units = 21.3 ft <= 25 ft)
    path: [
      { p: [0.052, -0.0315, -0.26], t: [0.155, -0.043, -0.12] },
      { p: [0.053, -0.0315, -0.18], t: [0.155, -0.043, -0.04] },
      { p: [0.052, -0.0315, -0.10], t: [0.155, -0.042, 0.04] }
    ],
    seconds: 18
  },
  {
    id: 'lower_mess',
    floor: 'lower',
    view: null,
    chipLabel: null,
    place: 'Lower gun deck',
    title: 'Eating Between the Guns',
    lead: 'Following general Royal Navy practice, one wooden mess table hung in the narrow bay between every two guns.',
    facts: [
      { value: '1 bay', label: 'Mess place between every two broadside guns', tag: 'Navy practice' },
      { value: 'Kids', label: 'Wooden tubs for soup and grog by day', tag: 'Navy practice' },
      { value: 'Tallow', label: 'Smoky dip candles stuck in bottles at meals', tag: 'Navy practice' }
    ],
    diagram: 'mess_bay',
    sources: [17, 21, 32],
    tag: 'Navy practice',
    audio: 'audio/tour_lower_mess.mp3',
    lines: [
      'We have no eyewitness account of daily life on this deck, so these mess places follow general Royal Navy practice.',
      'In warships of the time, sailors ate in the narrow bays between every two broadside guns.',
      'By day, wooden mess tables, stools, and soup and grog tubs stood on bare planks scrubbed pale with holystones and sand.'
    ],
    orbit: null,
    // Port clear walkway: z from -0.06 to +0.08 (0.14 units = 18.7 ft <= 25 ft)
    path: [
      { p: [0.054, -0.0315, -0.06], t: [0.160, -0.047, 0.00] },
      { p: [0.055, -0.0315, 0.01], t: [0.160, -0.047, 0.05] },
      { p: [0.054, -0.0315, 0.08], t: [0.160, -0.046, 0.11] }
    ],
    seconds: 19
  },
  {
    id: 'lower_hammocks',
    floor: 'lower',
    view: null,
    chipLabel: null,
    place: 'Lower gun deck',
    title: 'Fourteen Inches a Man',
    lead: 'In general Royal Navy practice, sailors slung canvas hammocks beneath the overhead beams at 14 inches apart.',
    facts: [
      { value: '14 in', label: 'Customary width allotted per sailor (356 mm)', tag: 'Navy practice' },
      { value: '28 in', label: 'Space while the other watch stood on deck', tag: 'Navy practice' },
      { value: 'Unknown', label: 'Exact hanging places on HMS Windsor Castle', tag: 'Best estimate' }
    ],
    diagram: 'hammock_14in',
    sources: [17],
    tag: 'Navy practice',
    audio: 'audio/tour_lower_hammocks.mp3',
    lines: [
      'At night, in Royal Navy practice, sailors slung canvas hammocks beneath the deck beams.',
      'Custom gave each man just fourteen inches of width, doubled while the other watch was on deck.',
      'Where they hung here is not yet known. This is part of our ongoing research and will be updated as more evidence is found.'
    ],
    orbit: null,
    // Port clear walkway looking at slung hammocks (located at z = +0.1675..+0.22, x = +0.158 per build_inside.py)
    // Travel: z from +0.13 to +0.27 (0.14 units = 18.7 ft <= 25 ft)
    path: [
      { p: [0.052, -0.0315, 0.13], t: [0.156, -0.031, 0.21] },
      { p: [0.054, -0.0315, 0.20], t: [0.158, -0.030, 0.195] },
      { p: [0.052, -0.0315, 0.27], t: [0.156, -0.031, 0.18] }
    ],
    seconds: 18
  },
  {
    id: 'orlop',
    floor: 'orlop',
    view: null,
    chipLabel: 'Orlop',
    place: 'Below the waterline',
    title: 'Orlop Deck',
    lead: 'Sitting beneath the lower gun deck with no guns, the orlop held storerooms, cockpit, and aft bread room in Navy books.',
    facts: [
      { value: '0 guns', label: 'Lowest continuous deck above the hold', tag: 'Navy practice' },
      { value: 'Tin lined', label: 'Aft bread room protected biscuit from mice', tag: 'Navy practice' },
      { value: 'Cockpit', label: 'Dressing station near the after hatch', tag: 'Navy practice' }
    ],
    diagram: 'orlop_section',
    sources: [17, 23, 24],
    tag: 'Navy practice',
    audio: 'audio/tour_orlop.mp3',
    lines: [
      'In Royal Navy practice, the orlop was the lowest continuous deck, lying below the waterline with no guns at all.',
      'Naval books place storerooms forward and the after cockpit by this hatchway, with officers cabins and a dressing station in action.',
      'No plan of her own orlop has been seen, so these rooms are our best estimate.'
    ],
    orbit: null,
    // Starboard after-cockpit aisle: x = -0.048, z from -0.315 to -0.450 (0.135 units = 18.0 ft), strictly between aft hatch (-0.032) and cabin wall (-0.0666), clear of bulkheads and buckets
    path: [{ p: [-0.047, -0.087, -0.300], t: [0.030, -0.104, -0.375] },
      { p: [-0.047, -0.087, -0.330], t: [0.032, -0.102, -0.430] },
      { p: [-0.044, -0.087, -0.360], t: [0.030, -0.100, -0.480] }],
    seconds: 24
  },
  {
    id: 'orlop_bread',
    floor: 'orlop',
    view: null,
    chipLabel: null,
    place: 'Orlop deck aft',
    title: 'The Tin Lined Bread Room',
    lead: 'In general Royal Navy practice, ship\'s biscuit was stowed right aft on the orlop inside a bulkhead room lined with sheet tin.',
    facts: [
      { value: 'Aftermost', label: 'Lowest aft corner of the orlop deck', tag: 'Navy practice' },
      { value: 'Sheet tin', label: 'Lined all round inside to keep out mice', tag: 'Navy practice' },
      { value: 'Unknown', label: 'Exact size and position on this ship', tag: 'Best estimate' }
    ],
    diagram: 'bread_room',
    sources: [17, 24],
    tag: 'Navy practice',
    audio: 'audio/tour_orlop_bread.mp3',
    lines: [
      'Through this doorway sits the aft bread room, built in the lowest and aftermost corner of the orlop in Royal Navy practice.',
      'Separated by a wooden bulkhead, the walls were lined all round with sheet tin to keep dry ship biscuit safe from mice and damp.',
      'Its exact shape on HMS Windsor Castle is not yet known.'
    ],
    orbit: null,
    // Approaching and entering bread room doorway (z = -0.480, |x| <= 0.0165): x = 0.008..0.011, z = -0.402..-0.502 (0.100 units = 13.3 ft), clear of after hatch, pillars, jamb, mizzen mast and bread bags
    path: [{ p: [-0.045, -0.087, -0.318], t: [0.026, -0.100, -0.460] },
      { p: [-0.034, -0.087, -0.358], t: [0.030, -0.100, -0.500] },
      { p: [-0.010, -0.087, -0.392], t: [0.030, -0.102, -0.530] }],
    seconds: 24
  },
  {
    id: 'hold',
    floor: 'hold',
    view: null,
    chipLabel: 'Engine',
    place: 'Engine room and hold',
    title: 'John Penn Trunk Engine',
    lead: 'Deep in her 23 ft 9 in hold sat a horizontal John Penn trunk engine, kept low beneath the waterline.',
    facts: [
      { value: '500 NHP', label: 'John Penn two cylinder trunk engine', tag: 'From records' },
      { value: '2,052 IHP', label: 'Reached 11 knots on trials in May 1859', tag: 'From records' },
      { value: '23 ft 9 in', label: 'Depth of hold; engine size from HMS Agamemnon', tag: 'Best estimate' }
    ],
    diagram: 'trunk_engine',
    sources: [1, 25, 26, 27, 28, 29],
    tag: 'From records',
    audio: 'audio/tour_hold.mp3',
    lines: [
      'Deep in her hold sat a two cylinder horizontal trunk engine built by John Penn and Sons.',
      'In Royal Navy steam practice, pinning the connecting rod inside a hollow trunk kept the machinery compact and low below the waterline.',
      'Her own engine dimensions are not yet known, so this model follows HMS Agamemnon as our best estimate.'
    ],
    orbit: null,
    // Aft engine-room upper vantage: x from -0.088 to +0.048 at z = -0.174..-0.170, y = -0.154..-0.158 (0.136 units = 18.1 ft), clear of aft bulkhead (-0.184), engine (-0.156), beams (-0.138) and lanterns
    path: [
      { p: [-0.088, -0.154, -0.174], t: [-0.025, -0.205, -0.095] },
      { p: [-0.020, -0.156, -0.172], t: [0.000, -0.208, -0.090] },
      { p: [0.048, -0.158, -0.170], t: [0.025, -0.205, -0.095] }
    ],
    seconds: 24
  },
  {
    id: 'hold_boilers',
    floor: 'hold',
    view: null,
    chipLabel: null,
    place: 'Boiler room and hold',
    title: 'Box Boilers and Coal Bunkers',
    lead: 'Forward of the engine stood low pressure rectangular box boilers flanked by side coal bunkers in general Royal Navy steam practice.',
    facts: [
      { value: 'Box type', label: 'Rectangular tubular boilers in 1850s Navy ships', tag: 'Navy practice' },
      { value: 'Side coal', label: 'Cellular bunkers shielding wooden hull sides', tag: 'Navy practice' },
      { value: 'Unknown', label: 'Boiler count and hold layout not in records', tag: 'Best estimate' }
    ],
    diagram: 'boiler_bunkers',
    sources: [17, 28, 29],
    tag: 'Best estimate',
    audio: 'audio/tour_hold_boilers.mp3',
    lines: [
      'Forward of the engine, this stokehole runs between rectangular tubular box boilers based on Royal Navy steam practice.',
      'In warships of that era, sheet lead over felt shielded boiler tops from drips while side coal bunkers lined the hull.',
      'Her own boiler count and bunker layout are not known, so this space is our best estimate.'
    ],
    orbit: null,
    // Central firing stokehole: x = 0.0, y = -0.205..-0.206, z from +0.005 to +0.145 (0.140 units = 18.7 ft), clear of both boilers (|x| >= 0.012), funnel uptake (y >= -0.193) and bulkheads (-0.020, +0.210)
    path: [{ p: [0, -0.205, -0.010], t: [-0.028, -0.209, 0.085] },
      { p: [0, -0.205, 0.025], t: [0, -0.208, 0.125] },
      { p: [0, -0.205, 0.060], t: [0.022, -0.209, 0.155] }],
    seconds: 24
  },
  {
    id: 'cut',
    floor: 'cut',
    view: 'cut',
    chipLabel: 'Cutaway',
    place: 'All five floors',
    title: 'Full Ship Cutaway',
    lead: 'Sliced just port of the centreline so all five interior decks appear together inside her recorded hull dimensions.',
    facts: [
      { value: '5 floors', label: 'Three gun decks, orlop, and deep hold', tag: 'From records' },
      { value: '204 x 60 ft', label: 'Gun deck length and beam from records', tag: 'From records' },
      { value: '1871 plans', label: 'Deck heights estimated until plans are seen', tag: 'Best estimate' }
    ],
    diagram: 'five_floors',
    sources: [1, 12],
    tag: 'Best estimate',
    audio: 'audio/tour_cut.mp3',
    lines: [
      'Stepping back reveals all five interior floors stacked inside her recorded hull of two hundred and four by sixty feet.',
      'Deck heights and room plans remain estimates until her eighteen seventy one plans at Royal Museums Greenwich are seen.',
      'This is part of our ongoing research and will be updated as more evidence is found.'
    ],
    orbit: { view: 'cut', fromDeg: -11, toDeg: 11, fromDist: 1.12, toDist: 1.06 },
    path: null,
    seconds: 23
  }
];

// 3D gold numbered hotspots projected onto screen.
// Inside hotspots enforce the 45 ft maximum distance limit; outside/cutaway hotspots use ship-scale distance.
export const HOTSPOTS = [
  // Outside (floor: null)
  { id: 'hs_fig', stopId: 'figurehead', num: 1, label: 'Queen Victoria figurehead', floor: null, pos: [0.0, 0.095, 0.86], maxFt: 450 },
  { id: 'hs_side', stopId: 'side', num: 2, label: 'Three enclosed gun decks', floor: null, pos: [0.215, 0.015, 0.08], maxFt: 450 },
  { id: 'hs_deck', stopId: 'deck', num: 3, label: 'Cut down open deck', floor: null, pos: [0.03, 0.165, -0.06], maxFt: 450 },
  { id: 'hs_stern', stopId: 'stern', num: 4, label: 'Lifting screw stern', floor: null, pos: [0.06, -0.055, -0.78], maxFt: 450 },

  // Lower gun deck (floor: 'lower') — strictly within 45 ft limit
  { id: 'hs_lguns', stopId: 'lower_guns', num: 1, label: '8 inch shell guns', floor: 'lower', pos: [0.145, -0.042, -0.10], maxFt: 45 },
  { id: 'hs_lmess', stopId: 'lower_mess', num: 2, label: 'Eating between the guns', floor: 'lower', pos: [0.155, -0.046, 0.04], maxFt: 45 },
  { id: 'hs_lham', stopId: 'lower_hammocks', num: 3, label: 'Slung hammocks', floor: 'lower', pos: [0.152, -0.030, 0.195], maxFt: 45 },

  // Other inside floors — strictly within 45 ft limit
  { id: 'hs_uguns', stopId: 'upper', num: 1, label: 'Upper deck 32 pounders', floor: 'upper', pos: [-0.145, 0.056, -0.05], maxFt: 45 },
  { id: 'hs_ugalley', stopId: 'upper_galley', num: 2, label: 'Galley stove forward', floor: 'upper', pos: [0.024, 0.058, 0.455], maxFt: 45 },
  { id: 'hs_mguns', stopId: 'middle', num: 1, label: 'Middle deck 32 pounders', floor: 'middle', pos: [-0.145, 0.008, 0.12], maxFt: 45 },
  { id: 'hs_orlop', stopId: 'orlop', num: 1, label: 'Orlop deck storerooms', floor: 'orlop', pos: [0.012, -0.090, -0.35], maxFt: 45 },
  { id: 'hs_obread', stopId: 'orlop_bread', num: 2, label: 'Tin lined bread room', floor: 'orlop', pos: [0.008, -0.095, -0.482], maxFt: 45 },
  { id: 'hs_hold', stopId: 'hold', num: 1, label: 'John Penn trunk engine', floor: 'hold', pos: [0.025, -0.205, -0.06], maxFt: 45 },
  { id: 'hs_hboilers', stopId: 'hold_boilers', num: 2, label: 'Box boilers and coal bunkers', floor: 'hold', pos: [0.000, -0.208, 0.045], maxFt: 45 },

  // Cutaway (floor: 'cut')
  { id: 'hs_c_up', stopId: 'upper', num: 1, label: 'Upper gun deck', floor: 'cut', pos: [0.03, 0.070, 0.02], maxFt: 450 },
  { id: 'hs_c_mid', stopId: 'middle', num: 2, label: 'Middle gun deck', floor: 'cut', pos: [0.03, 0.020, 0.02], maxFt: 450 },
  { id: 'hs_c_low', stopId: 'lower_guns', num: 3, label: 'Lower gun deck', floor: 'cut', pos: [0.03, -0.032, 0.02], maxFt: 450 },
  { id: 'hs_c_orl', stopId: 'orlop', num: 4, label: 'Orlop deck', floor: 'cut', pos: [0.03, -0.086, 0.02], maxFt: 450 },
  { id: 'hs_c_hld', stopId: 'hold', num: 5, label: 'Engine room and hold', floor: 'cut', pos: [0.03, -0.175, -0.08], maxFt: 450 }
];

// Clean inline SVG diagrams in the site colours (--bg #060E1B, --surface #0B192E, --ochre #C87D28, --ochre-bright #D4943A, --white #f4f7fb, --muted #a8bdd6).
// All SVG text sizes are >= 13px so text stays legible on phones and desktops.
function shipProfileSvg(highlight) {
  const on = key => highlight === key || (highlight === 'cut' && ['upper', 'middle', 'lower', 'orlop', 'hold'].includes(key));
  const bandFill = key => (on(key) ? 'rgba(200,125,40,0.42)' : 'rgba(18,38,67,0.55)');
  const bandStroke = key => (on(key) ? '#D4943A' : 'rgba(120,170,235,0.28)');
  const hullStroke = (highlight === 'whole' || highlight === 'side') ? '#D4943A' : '#a8bdd6';
  const hullFill = (highlight === 'whole' || highlight === 'side') ? 'rgba(200,125,40,0.16)' : '#0B192E';

  const labelMap = {
    whole: 'Full ship profile',
    queen: 'Bow figurehead',
    side: 'Three gun decks',
    close: 'Midships oak hull',
    stern: 'Lifting screw stern',
    deck: 'Open weather deck',
    upper: 'Upper gun deck',
    middle: 'Middle gun deck',
    lower: 'Lower gun deck',
    orlop: 'Orlop below waterline',
    hold: 'Engine room and hold',
    cut: 'All five interior decks'
  };

  return `
  <svg class="diag-svg" viewBox="0 0 320 94" role="img" aria-label="Ship outline highlighting ${labelMap[highlight] || 'current location'}">
    <rect x="0" y="0" width="320" height="94" rx="2" fill="#060E1B" stroke="rgba(120,170,235,0.24)" />
    <!-- Waterline -->
    <line x1="12" y1="62" x2="308" y2="62" stroke="rgba(120,170,235,0.35)" stroke-dasharray="4 4" stroke-width="1" />
    <!-- Hull silhouette (stern left, bow right) -->
    <path d="M36 22 L272 22 L292 32 L280 56 L262 78 L54 78 L42 64 L36 22 Z" fill="${hullFill}" stroke="${hullStroke}" stroke-width="1.5" />
    <!-- Bowsprit stub -->
    <line x1="285" y1="28" x2="308" y2="18" stroke="${hullStroke}" stroke-width="1.5" />
    <!-- Five interior bands -->
    <rect x="44" y="25" width="224" height="10" fill="${bandFill('upper')}" stroke="${bandStroke('upper')}" stroke-width="1" />
    <rect x="45" y="36" width="222" height="10" fill="${bandFill('middle')}" stroke="${bandStroke('middle')}" stroke-width="1" />
    <rect x="47" y="47" width="218" height="10" fill="${bandFill('lower')}" stroke="${bandStroke('lower')}" stroke-width="1" />
    <rect x="52" y="58" width="206" height="8" fill="${bandFill('orlop')}" stroke="${bandStroke('orlop')}" stroke-width="1" />
    <path d="M56 67 L254 67 L246 76 L62 76 Z" fill="${bandFill('hold')}" stroke="${bandStroke('hold')}" stroke-width="1" />
    <!-- Weather deck highlight -->
    ${highlight === 'deck' ? '<line x1="36" y1="22" x2="272" y2="22" stroke="#D4943A" stroke-width="4" />' : ''}
    <!-- Midships close up highlight -->
    ${highlight === 'close' ? '<rect x="132" y="24" width="64" height="36" fill="rgba(200,125,40,0.35)" stroke="#D4943A" stroke-width="2" />' : ''}
    <!-- Stern screw aperture highlight -->
    ${highlight === 'stern' ? '<rect x="34" y="48" width="20" height="28" rx="2" fill="rgba(200,125,40,0.42)" stroke="#D4943A" stroke-width="2" />' : ''}
    <!-- Figurehead bow highlight -->
    <circle cx="290" cy="33" r="${highlight === 'queen' ? 7 : 3}" fill="${highlight === 'queen' ? '#C87D28' : 'rgba(212,148,58,0.55)'}" stroke="#D4943A" stroke-width="1.5" />
    <!-- Labels -->
    <text x="16" y="16" fill="#a8bdd6" font-family="Space Mono, monospace" font-size="13">STERN</text>
    <text x="276" y="16" fill="#a8bdd6" font-family="Space Mono, monospace" font-size="13">BOW</text>
    <text x="16" y="90" fill="#D4943A" font-family="Space Mono, monospace" font-size="13">${(labelMap[highlight] || '').toUpperCase()}</text>
  </svg>`;
}

function gunDiagramSvg() {
  return `
  <svg class="diag-svg" viewBox="0 0 320 124" role="img" aria-label="Labelled 8 inch shell gun on its wooden carriage with breeching rope">
    <rect x="0" y="0" width="320" height="124" rx="2" fill="#060E1B" stroke="rgba(120,170,235,0.24)" />
    <!-- Deck line and ship side wall on right -->
    <line x1="16" y1="96" x2="304" y2="96" stroke="#a8bdd6" stroke-width="1.5" />
    <rect x="276" y="12" width="26" height="84" fill="#122643" stroke="rgba(120,170,235,0.38)" />
    <!-- Gun port opening -->
    <rect x="275" y="34" width="28" height="32" fill="#060E1B" stroke="#D4943A" stroke-width="1.2" />
    <!-- Stepped elm carriage -->
    <path d="M98 88 L98 72 L126 72 L126 62 L156 62 L156 54 L228 54 L228 88 Z" fill="rgba(200,125,40,0.28)" stroke="#D4943A" stroke-width="1.5" />
    <!-- Four trucks (two visible) -->
    <circle cx="122" cy="90" r="7" fill="#0B192E" stroke="#f4f7fb" stroke-width="1.5" />
    <circle cx="208" cy="90" r="7" fill="#0B192E" stroke="#f4f7fb" stroke-width="1.5" />
    <!-- 9 ft cast iron gun barrel -->
    <path d="M84 52 L288 46 L288 58 L84 65 Z" fill="#1b3556" stroke="#f4f7fb" stroke-width="1.5" />
    <!-- Breech cascabel -->
    <circle cx="78" cy="58" r="5" fill="#1b3556" stroke="#f4f7fb" stroke-width="1.5" />
    <!-- Heavy hemp breeching rope -->
    <path d="M78 63 Q175 84 276 62" fill="none" stroke="#D4943A" stroke-width="2.5" stroke-dasharray="5 2" />
    <!-- Dimension and labels -->
    <line x1="84" y1="26" x2="288" y2="26" stroke="#D4943A" stroke-width="1.2" />
    <line x1="84" y1="21" x2="84" y2="31" stroke="#D4943A" stroke-width="1.2" />
    <line x1="288" y1="21" x2="288" y2="31" stroke="#D4943A" stroke-width="1.2" />
    <text x="116" y="21" fill="#f4f7fb" font-family="DM Sans, sans-serif" font-size="13">9 ft barrel, 8 in bore</text>
    <text x="16" y="114" fill="#a8bdd6" font-family="DM Sans, sans-serif" font-size="13">Elm carriage</text>
    <text x="150" y="114" fill="#D4943A" font-family="DM Sans, sans-serif" font-size="13">Hemp breeching rope</text>
  </svg>`;
}

function messDiagramSvg() {
  return `
  <svg class="diag-svg" viewBox="0 0 320 124" role="img" aria-label="Plan view of a crew mess place between two broadside guns">
    <rect x="0" y="0" width="320" height="124" rx="2" fill="#060E1B" stroke="rgba(120,170,235,0.24)" />
    <!-- Ship side wall along top -->
    <rect x="14" y="10" width="292" height="16" fill="#122643" stroke="rgba(120,170,235,0.4)" />
    <!-- Two gun ports -->
    <rect x="46" y="10" width="36" height="16" fill="#060E1B" stroke="#a8bdd6" stroke-width="1" />
    <rect x="238" y="10" width="36" height="16" fill="#060E1B" stroke="#a8bdd6" stroke-width="1" />
    <!-- Left and right guns (plan view) -->
    <rect x="52" y="26" width="24" height="58" rx="2" fill="#1b3556" stroke="#a8bdd6" stroke-width="1.4" />
    <rect x="58" y="12" width="12" height="66" fill="#0E1F38" stroke="#f4f7fb" stroke-width="1.2" />
    <rect x="244" y="26" width="24" height="58" rx="2" fill="#1b3556" stroke="#a8bdd6" stroke-width="1.4" />
    <rect x="250" y="12" width="12" height="66" fill="#0E1F38" stroke="#f4f7fb" stroke-width="1.2" />
    <!-- Stools flanking mess table -->
    <rect x="108" y="34" width="14" height="44" rx="2" fill="rgba(168,189,214,0.22)" stroke="#a8bdd6" stroke-width="1.2" />
    <rect x="198" y="34" width="14" height="44" rx="2" fill="rgba(168,189,214,0.22)" stroke="#a8bdd6" stroke-width="1.2" />
    <!-- Hanging mess table -->
    <rect x="130" y="30" width="60" height="52" rx="2" fill="rgba(200,125,40,0.34)" stroke="#D4943A" stroke-width="1.8" />
    <!-- Soup / grog kid -->
    <circle cx="160" cy="56" r="8" fill="#0B192E" stroke="#f4f7fb" stroke-width="1.4" />
    <!-- Labels -->
    <text x="118" y="23" fill="#a8bdd6" font-family="Space Mono, monospace" font-size="13">SHIP SIDE</text>
    <text x="48" y="104" fill="#a8bdd6" font-family="DM Sans, sans-serif" font-size="13">Gun</text>
    <text x="124" y="104" fill="#D4943A" font-family="DM Sans, sans-serif" font-size="13">Mess table</text>
    <text x="240" y="104" fill="#a8bdd6" font-family="DM Sans, sans-serif" font-size="13">Gun</text>
  </svg>`;
}

function hammockDiagramSvg() {
  return `
  <svg class="diag-svg" viewBox="0 0 320 124" role="img" aria-label="Cross section of hammocks slung beneath deck beams at 14 inch width per man">
    <rect x="0" y="0" width="320" height="124" rx="2" fill="#060E1B" stroke="rgba(120,170,235,0.24)" />
    <!-- Overhead deck beam -->
    <rect x="14" y="12" width="292" height="14" fill="#122643" stroke="#a8bdd6" stroke-width="1.4" />
    <text x="108" y="24" fill="#f4f7fb" font-family="Space Mono, monospace" font-size="13">DECK BEAM</text>
    <!-- Three hammocks slung side by side -->
    <!-- Left hammock (occupied) -->
    <line x1="72" y1="26" x2="72" y2="46" stroke="#a8bdd6" stroke-width="1.5" />
    <path d="M50 48 Q72 86 94 48 Z" fill="rgba(200,125,40,0.40)" stroke="#D4943A" stroke-width="1.8" />
    <!-- Centre hammock (empty watch on deck) -->
    <line x1="158" y1="26" x2="158" y2="46" stroke="#a8bdd6" stroke-width="1.5" stroke-dasharray="3 2" />
    <path d="M136 48 Q158 78 180 48 Z" fill="rgba(18,38,67,0.55)" stroke="#a8bdd6" stroke-width="1.2" stroke-dasharray="4 3" />
    <!-- Right hammock (occupied) -->
    <line x1="244" y1="26" x2="244" y2="46" stroke="#a8bdd6" stroke-width="1.5" />
    <path d="M222 48 Q244 86 266 48 Z" fill="rgba(200,125,40,0.40)" stroke="#D4943A" stroke-width="1.8" />
    <!-- 14 inch dimension arrow -->
    <line x1="72" y1="92" x2="158" y2="92" stroke="#D4943A" stroke-width="1.6" />
    <line x1="72" y1="86" x2="72" y2="98" stroke="#D4943A" stroke-width="1.6" />
    <line x1="158" y1="86" x2="158" y2="98" stroke="#D4943A" stroke-width="1.6" />
    <text x="68" y="114" fill="#D4943A" font-family="Space Mono, monospace" font-size="13">14 IN WIDTH</text>
    <text x="190" y="114" fill="#a8bdd6" font-family="DM Sans, sans-serif" font-size="13">28 in on watch</text>
  </svg>`;
}

function broadsideDecksSvg() {
  return `
  <svg class="diag-svg" viewBox="0 0 320 138" role="img" aria-label="Four gun levels carrying 12, 30, 30 and 30 guns">
    <rect x="0" y="0" width="320" height="138" rx="2" fill="#060E1B" stroke="rgba(120,170,235,0.24)" />
    <rect x="14" y="14" width="188" height="20" rx="2" fill="rgba(200,125,40,0.20)" stroke="#D4943A" stroke-width="1.2" />
    <rect x="14" y="39" width="188" height="20" rx="2" fill="rgba(200,125,40,0.30)" stroke="#D4943A" stroke-width="1.2" />
    <rect x="14" y="64" width="188" height="20" rx="2" fill="rgba(200,125,40,0.36)" stroke="#D4943A" stroke-width="1.2" />
    <rect x="14" y="89" width="188" height="20" rx="2" fill="rgba(200,125,40,0.44)" stroke="#D4943A" stroke-width="1.4" />
    <text x="24" y="29" fill="#f4f7fb" font-family="DM Sans, sans-serif" font-size="13">Open weather deck</text>
    <text x="24" y="54" fill="#f4f7fb" font-family="DM Sans, sans-serif" font-size="13">Upper gun deck</text>
    <text x="24" y="79" fill="#f4f7fb" font-family="DM Sans, sans-serif" font-size="13">Middle gun deck</text>
    <text x="24" y="104" fill="#f4f7fb" font-family="DM Sans, sans-serif" font-size="13">Lower gun deck</text>
    <text x="304" y="29" text-anchor="end" fill="#D4943A" font-family="Space Mono, monospace" font-size="13">12 GUNS</text>
    <text x="304" y="54" text-anchor="end" fill="#D4943A" font-family="Space Mono, monospace" font-size="13">30 GUNS</text>
    <text x="304" y="79" text-anchor="end" fill="#D4943A" font-family="Space Mono, monospace" font-size="13">30 GUNS</text>
    <text x="304" y="104" text-anchor="end" fill="#D4943A" font-family="Space Mono, monospace" font-size="13">30 GUNS</text>
    <text x="160" y="128" text-anchor="middle" fill="#a8bdd6" font-family="DM Sans, sans-serif" font-size="13">102 guns after steam (97 in 1862)</text>
  </svg>`;
}

function hullTimberSvg() {
  return `
  <svg class="diag-svg" viewBox="0 0 320 132" role="img" aria-label="Hull wall section with oak planking, oak frame, deck beam and wrought iron knee">
    <rect x="0" y="0" width="320" height="132" rx="2" fill="#060E1B" stroke="rgba(120,170,235,0.24)" />
    <!-- Outer oak planking -->
    <rect x="26" y="16" width="16" height="84" fill="#1b3556" stroke="#a8bdd6" stroke-width="1.3" />
    <line x1="26" y1="36" x2="42" y2="36" stroke="rgba(168,189,214,0.45)" stroke-width="1" />
    <line x1="26" y1="58" x2="42" y2="58" stroke="rgba(168,189,214,0.45)" stroke-width="1" />
    <line x1="26" y1="80" x2="42" y2="80" stroke="rgba(168,189,214,0.45)" stroke-width="1" />
    <!-- Heavy oak frame -->
    <rect x="44" y="16" width="24" height="84" fill="#122643" stroke="#f4f7fb" stroke-width="1.4" />
    <!-- Horizontal deck beam -->
    <rect x="68" y="22" width="144" height="16" fill="#122643" stroke="#a8bdd6" stroke-width="1.4" />
    <!-- Wrought iron hanging knee -->
    <path d="M68 38 L138 38 L138 45 L88 49 L76 62 L75 90 L68 90 Z" fill="rgba(200,125,40,0.42)" stroke="#D4943A" stroke-width="1.8" />
    <circle cx="96" cy="42" r="2.2" fill="#f4f7fb" />
    <circle cx="122" cy="42" r="2.2" fill="#f4f7fb" />
    <circle cx="72" cy="64" r="2.2" fill="#f4f7fb" />
    <circle cx="72" cy="82" r="2.2" fill="#f4f7fb" />
    <!-- Labels -->
    <text x="220" y="34" fill="#f4f7fb" font-family="DM Sans, sans-serif" font-size="13">Deck beam</text>
    <line x1="118" y1="62" x2="146" y2="62" stroke="#D4943A" stroke-width="1.2" />
    <text x="152" y="66" fill="#D4943A" font-family="DM Sans, sans-serif" font-size="13">Iron knee</text>
    <text x="152" y="84" fill="#a8bdd6" font-family="DM Sans, sans-serif" font-size="13">(Navy practice)</text>
    <text x="14" y="120" fill="#a8bdd6" font-family="DM Sans, sans-serif" font-size="13">Oak plank</text>
    <text x="114" y="120" fill="#f4f7fb" font-family="DM Sans, sans-serif" font-size="13">Oak frame</text>
  </svg>`;
}

function liftingScrewSvg() {
  return `
  <svg class="diag-svg" viewBox="0 0 320 136" role="img" aria-label="Simplified diagram of a lifting screw lowered under steam and raised under sail">
    <rect x="0" y="0" width="320" height="136" rx="2" fill="#060E1B" stroke="rgba(120,170,235,0.24)" />
    <!-- Divider -->
    <line x1="160" y1="10" x2="160" y2="108" stroke="rgba(120,170,235,0.28)" stroke-dasharray="3 3" />
    <!-- Left panel: Lowered (steam) -->
    <text x="82" y="21" text-anchor="middle" fill="#D4943A" font-family="Space Mono, monospace" font-size="13">LOWERED</text>
    <rect x="28" y="32" width="12" height="68" fill="#122643" stroke="#a8bdd6" stroke-width="1.2" />
    <rect x="96" y="32" width="18" height="68" fill="#122643" stroke="#a8bdd6" stroke-width="1.2" />
    <line x1="20" y1="54" x2="148" y2="54" stroke="rgba(120,170,235,0.4)" stroke-dasharray="4 3" />
    <!-- Banjo frame & screw lowered -->
    <rect x="52" y="56" width="32" height="36" rx="2" fill="none" stroke="#D4943A" stroke-width="1.6" />
    <ellipse cx="68" cy="74" rx="5" ry="14" fill="rgba(200,125,40,0.48)" stroke="#f4f7fb" stroke-width="1.4" />
    <line x1="68" y1="74" x2="146" y2="74" stroke="#f4f7fb" stroke-width="2.6" />
    <!-- Right panel: Raised (sail) -->
    <text x="238" y="21" text-anchor="middle" fill="#a8bdd6" font-family="Space Mono, monospace" font-size="13">RAISED</text>
    <rect x="184" y="32" width="12" height="68" fill="#122643" stroke="#a8bdd6" stroke-width="1.2" />
    <rect x="252" y="32" width="18" height="68" fill="#122643" stroke="#a8bdd6" stroke-width="1.2" />
    <line x1="176" y1="54" x2="304" y2="54" stroke="rgba(120,170,235,0.4)" stroke-dasharray="4 3" />
    <!-- Banjo frame & screw raised clear -->
    <rect x="208" y="32" width="32" height="34" rx="2" fill="none" stroke="#D4943A" stroke-width="1.6" />
    <ellipse cx="224" cy="49" rx="5" ry="13" fill="rgba(200,125,40,0.48)" stroke="#f4f7fb" stroke-width="1.4" />
    <line x1="268" y1="74" x2="302" y2="74" stroke="#a8bdd6" stroke-width="2.2" stroke-dasharray="4 2" />
    <path d="M224 88 L224 72 M219 77 L224 71 L229 77" fill="none" stroke="#D4943A" stroke-width="1.5" />
    <!-- Footer -->
    <text x="160" y="126" text-anchor="middle" fill="#a8bdd6" font-family="DM Sans, sans-serif" font-size="13">Navy practice, simplified</text>
  </svg>`;
}

function openDeckGunsSvg() {
  return `
  <svg class="diag-svg" viewBox="0 0 320 128" role="img" aria-label="Open deck plan showing ten 32 pounder broadside guns and two 68 pounder pivot guns">
    <rect x="0" y="0" width="320" height="128" rx="2" fill="#060E1B" stroke="rgba(120,170,235,0.24)" />
    <text x="16" y="18" fill="#a8bdd6" font-family="Space Mono, monospace" font-size="13">STERN</text>
    <text x="304" y="18" text-anchor="end" fill="#a8bdd6" font-family="Space Mono, monospace" font-size="13">BOW</text>
    <!-- Open deck outline -->
    <path d="M32 30 L248 30 Q288 34 298 60 Q288 86 248 90 L32 90 Q22 60 32 30 Z" fill="#0B192E" stroke="#a8bdd6" stroke-width="1.5" />
    <!-- Ten 32 pounders (five port, five starboard) -->
    <rect x="82" y="34" width="12" height="8" fill="#a8bdd6" />
    <rect x="114" y="34" width="12" height="8" fill="#a8bdd6" />
    <rect x="146" y="34" width="12" height="8" fill="#a8bdd6" />
    <rect x="178" y="34" width="12" height="8" fill="#a8bdd6" />
    <rect x="210" y="34" width="12" height="8" fill="#a8bdd6" />
    <rect x="82" y="78" width="12" height="8" fill="#a8bdd6" />
    <rect x="114" y="78" width="12" height="8" fill="#a8bdd6" />
    <rect x="146" y="78" width="12" height="8" fill="#a8bdd6" />
    <rect x="178" y="78" width="12" height="8" fill="#a8bdd6" />
    <rect x="210" y="78" width="12" height="8" fill="#a8bdd6" />
    <!-- Two 68 pounder pivot guns -->
    <circle cx="56" cy="60" r="12" fill="rgba(200,125,40,0.26)" stroke="#D4943A" stroke-width="1.6" stroke-dasharray="3 2" />
    <rect x="48" y="57" width="16" height="6" rx="1" fill="#D4943A" />
    <circle cx="254" cy="60" r="12" fill="rgba(200,125,40,0.26)" stroke="#D4943A" stroke-width="1.6" stroke-dasharray="3 2" />
    <rect x="246" y="57" width="16" height="6" rx="1" fill="#D4943A" />
    <!-- Legend -->
    <text x="16" y="116" fill="#f4f7fb" font-family="DM Sans, sans-serif" font-size="13">10 x 32 pdr broadside</text>
    <text x="304" y="116" text-anchor="end" fill="#D4943A" font-family="DM Sans, sans-serif" font-size="13">2 x 68 pdr pivots</text>
  </svg>`;
}

function gunWeight32Svg() {
  return `
  <svg class="diag-svg" viewBox="0 0 320 126" role="img" aria-label="Weight comparison of 42 cwt upper deck and 56 cwt middle deck 32 pounder guns">
    <rect x="0" y="0" width="320" height="126" rx="2" fill="#060E1B" stroke="rgba(120,170,235,0.24)" />
    <text x="16" y="22" fill="#f4f7fb" font-family="DM Sans, sans-serif" font-size="13">32 pounder gun weight (from records)</text>
    <!-- Upper deck 42 cwt -->
    <text x="16" y="52" fill="#D4943A" font-family="DM Sans, sans-serif" font-size="13">Upper deck</text>
    <rect x="104" y="36" width="112" height="22" rx="2" fill="rgba(200,125,40,0.44)" stroke="#D4943A" stroke-width="1.5" />
    <text x="224" y="52" fill="#D4943A" font-family="Space Mono, monospace" font-size="13">42 cwt</text>
    <!-- Middle deck 56 cwt -->
    <text x="16" y="84" fill="#a8bdd6" font-family="DM Sans, sans-serif" font-size="13">Middle deck</text>
    <rect x="104" y="68" width="148" height="22" rx="2" fill="#122643" stroke="#a8bdd6" stroke-width="1.4" />
    <text x="260" y="84" fill="#f4f7fb" font-family="Space Mono, monospace" font-size="13">56 cwt</text>
    <text x="16" y="114" fill="#a8bdd6" font-family="DM Sans, sans-serif" font-size="13">Lighter guns aloft saved topweight</text>
  </svg>`;
}

function galleyPlanSvg() {
  return `
  <svg class="diag-svg" viewBox="0 0 320 126" role="img" aria-label="Upper deck zones from Navy practice showing aft cabins, waist, galley and sick bay">
    <rect x="0" y="0" width="320" height="126" rx="2" fill="#060E1B" stroke="rgba(120,170,235,0.24)" />
    <text x="16" y="21" fill="#f4f7fb" font-family="DM Sans, sans-serif" font-size="13">Upper deck zones (Navy practice)</text>
    <!-- Four zones -->
    <rect x="14" y="34" width="68" height="42" rx="2" fill="#0B192E" stroke="#a8bdd6" stroke-width="1.2" />
    <rect x="86" y="34" width="74" height="42" rx="2" fill="#0B192E" stroke="#a8bdd6" stroke-width="1.2" />
    <rect x="164" y="34" width="72" height="42" rx="2" fill="rgba(200,125,40,0.40)" stroke="#D4943A" stroke-width="1.8" />
    <rect x="240" y="34" width="66" height="42" rx="2" fill="#0B192E" stroke="#a8bdd6" stroke-width="1.2" />
    <text x="48" y="60" text-anchor="middle" fill="#a8bdd6" font-family="DM Sans, sans-serif" font-size="13">Cabins</text>
    <text x="123" y="60" text-anchor="middle" fill="#a8bdd6" font-family="DM Sans, sans-serif" font-size="13">Waist</text>
    <text x="200" y="60" text-anchor="middle" fill="#f4f7fb" font-family="DM Sans, sans-serif" font-size="13">Galley</text>
    <text x="273" y="60" text-anchor="middle" fill="#a8bdd6" font-family="DM Sans, sans-serif" font-size="13">Sick bay</text>
    <text x="14" y="96" fill="#a8bdd6" font-family="Space Mono, monospace" font-size="13">STERN</text>
    <text x="306" y="96" text-anchor="end" fill="#a8bdd6" font-family="Space Mono, monospace" font-size="13">BOW</text>
    <text x="160" y="116" text-anchor="middle" fill="#D4943A" font-family="DM Sans, sans-serif" font-size="13">Exact room plan not known</text>
  </svg>`;
}

function holystonePlankSvg() {
  return `
  <svg class="diag-svg" viewBox="0 0 320 128" role="img" aria-label="Large holystone and smaller handstone scrubbing bare wooden deck planks with sand">
    <rect x="0" y="0" width="320" height="128" rx="2" fill="#060E1B" stroke="rgba(120,170,235,0.24)" />
    <!-- Bare scrubbed deck planks -->
    <rect x="16" y="74" width="288" height="20" fill="#122643" stroke="#a8bdd6" stroke-width="1.4" />
    <line x1="16" y1="84" x2="304" y2="84" stroke="rgba(168,189,214,0.38)" stroke-width="1" />
    <!-- Large sandstone holystone with iron rings -->
    <rect x="50" y="44" width="76" height="28" rx="2" fill="rgba(200,125,40,0.38)" stroke="#D4943A" stroke-width="1.8" />
    <circle cx="44" cy="58" r="5" fill="none" stroke="#f4f7fb" stroke-width="1.5" />
    <circle cx="132" cy="58" r="5" fill="none" stroke="#f4f7fb" stroke-width="1.5" />
    <line x1="22" y1="54" x2="39" y2="58" stroke="#a8bdd6" stroke-width="1.5" />
    <line x1="137" y1="58" x2="154" y2="54" stroke="#a8bdd6" stroke-width="1.5" />
    <!-- Sand dots -->
    <circle cx="62" cy="73" r="1.4" fill="#D4943A" />
    <circle cx="84" cy="73" r="1.4" fill="#D4943A" />
    <circle cx="106" cy="73" r="1.4" fill="#D4943A" />
    <circle cx="222" cy="73" r="1.4" fill="#D4943A" />
    <circle cx="242" cy="73" r="1.4" fill="#D4943A" />
    <!-- Smaller handstone for under guns -->
    <rect x="206" y="54" width="48" height="18" rx="2" fill="rgba(200,125,40,0.28)" stroke="#D4943A" stroke-width="1.6" />
    <!-- Labels -->
    <text x="88" y="28" text-anchor="middle" fill="#f4f7fb" font-family="DM Sans, sans-serif" font-size="13">Large holystone</text>
    <text x="230" y="26" text-anchor="middle" fill="#f4f7fb" font-family="DM Sans, sans-serif" font-size="13">Handstone</text>
    <text x="230" y="42" text-anchor="middle" fill="#a8bdd6" font-family="DM Sans, sans-serif" font-size="13">(under guns)</text>
    <text x="160" y="116" text-anchor="middle" fill="#a8bdd6" font-family="DM Sans, sans-serif" font-size="13">Bare planks &amp; sand (Navy practice)</text>
  </svg>`;
}

function orlopSectionSvg() {
  return `
  <svg class="diag-svg" viewBox="0 0 320 142" role="img" aria-label="Hull cross section showing the orlop deck below the waterline with no guns">
    <rect x="0" y="0" width="320" height="142" rx="2" fill="#060E1B" stroke="rgba(120,170,235,0.24)" />
    <!-- Hull cross section -->
    <path d="M98 16 L222 16 L232 64 Q228 106 160 118 Q92 106 88 64 Z" fill="#0B192E" stroke="#a8bdd6" stroke-width="1.6" />
    <!-- Three gun decks above waterline -->
    <line x1="95" y1="32" x2="225" y2="32" stroke="rgba(120,170,235,0.45)" stroke-width="1.2" />
    <line x1="92" y1="48" x2="228" y2="48" stroke="rgba(120,170,235,0.45)" stroke-width="1.2" />
    <line x1="89" y1="64" x2="231" y2="64" stroke="rgba(120,170,235,0.45)" stroke-width="1.2" />
    <!-- Waterline -->
    <line x1="14" y1="68" x2="306" y2="68" stroke="#68a8e8" stroke-dasharray="5 4" stroke-width="1.4" />
    <!-- Orlop deck highlighted below waterline -->
    <rect x="92" y="74" width="136" height="18" fill="rgba(200,125,40,0.44)" stroke="#D4943A" stroke-width="1.8" />
    <!-- Labels -->
    <text x="14" y="45" fill="#a8bdd6" font-family="DM Sans, sans-serif" font-size="13">Gun decks</text>
    <text x="304" y="61" text-anchor="end" fill="#a8bdd6" font-family="DM Sans, sans-serif" font-size="13">Waterline</text>
    <text x="160" y="88" text-anchor="middle" fill="#f4f7fb" font-family="Space Mono, monospace" font-size="13">ORLOP</text>
    <text x="304" y="88" text-anchor="end" fill="#D4943A" font-family="DM Sans, sans-serif" font-size="13">No guns</text>
    <text x="160" y="109" text-anchor="middle" fill="#a8bdd6" font-family="DM Sans, sans-serif" font-size="13">Hold</text>
    <text x="160" y="134" text-anchor="middle" fill="#a8bdd6" font-family="DM Sans, sans-serif" font-size="13">Below waterline (Navy practice)</text>
  </svg>`;
}

function breadRoomSvg() {
  return `
  <svg class="diag-svg" viewBox="0 0 320 128" role="img" aria-label="Aft orlop bread room lined inside with sheet tin to protect ship biscuit">
    <rect x="0" y="0" width="320" height="128" rx="2" fill="#060E1B" stroke="rgba(120,170,235,0.24)" />
    <text x="160" y="20" text-anchor="middle" fill="#f4f7fb" font-family="DM Sans, sans-serif" font-size="13">Aft orlop bread room (Navy practice)</text>
    <!-- Outer oak bulkhead & hull -->
    <rect x="42" y="30" width="236" height="62" rx="2" fill="#122643" stroke="#a8bdd6" stroke-width="2" />
    <!-- Inner sheet-tin lining -->
    <rect x="52" y="38" width="216" height="46" fill="#0B192E" stroke="#f4f7fb" stroke-width="2.2" />
    <!-- Stowed biscuit sacks -->
    <ellipse cx="104" cy="70" rx="22" ry="11" fill="rgba(200,125,40,0.42)" stroke="#D4943A" stroke-width="1.6" />
    <ellipse cx="160" cy="70" rx="22" ry="11" fill="rgba(200,125,40,0.42)" stroke="#D4943A" stroke-width="1.6" />
    <ellipse cx="216" cy="70" rx="22" ry="11" fill="rgba(200,125,40,0.42)" stroke="#D4943A" stroke-width="1.6" />
    <!-- Labels -->
    <text x="14" y="114" fill="#a8bdd6" font-family="DM Sans, sans-serif" font-size="13">Oak wall</text>
    <text x="156" y="114" text-anchor="middle" fill="#f4f7fb" font-family="DM Sans, sans-serif" font-size="13">Sheet tin lining</text>
    <text x="304" y="114" text-anchor="end" fill="#D4943A" font-family="DM Sans, sans-serif" font-size="13">Biscuit</text>
  </svg>`;
}

function trunkEngineSvg() {
  return `
  <svg class="diag-svg" viewBox="0 0 320 138" role="img" aria-label="Simplified plan of a two cylinder John Penn trunk engine driving the screw shaft">
    <rect x="0" y="0" width="320" height="138" rx="2" fill="#060E1B" stroke="rgba(120,170,235,0.24)" />
    <g transform="translate(320 0) scale(-1 1)">
    <!-- Two horizontal cylinders -->
    <rect x="30" y="24" width="46" height="28" rx="2" fill="#1b3556" stroke="#f4f7fb" stroke-width="1.5" />
    <rect x="98" y="24" width="46" height="28" rx="2" fill="#1b3556" stroke="#f4f7fb" stroke-width="1.5" />
    <!-- Hollow trunks passing through both covers -->
    <rect x="46" y="14" width="14" height="48" fill="#0B192E" stroke="#D4943A" stroke-width="1.6" />
    <rect x="114" y="14" width="14" height="48" fill="#0B192E" stroke="#D4943A" stroke-width="1.6" />
    <!-- Connecting rods pinned inside trunks to crankshaft -->
    <line x1="53" y1="38" x2="53" y2="86" stroke="#f4f7fb" stroke-width="2.4" />
    <circle cx="53" cy="38" r="2.5" fill="#D4943A" />
    <line x1="121" y1="38" x2="121" y2="86" stroke="#f4f7fb" stroke-width="2.4" />
    <circle cx="121" cy="38" r="2.5" fill="#D4943A" />
    <!-- Crankshaft & propeller shaft running aft to screw -->
    <line x1="22" y1="86" x2="274" y2="86" stroke="#a8bdd6" stroke-width="3" />
    <rect x="46" y="79" width="14" height="14" rx="2" fill="rgba(200,125,40,0.45)" stroke="#D4943A" stroke-width="1.6" />
    <rect x="114" y="79" width="14" height="14" rx="2" fill="rgba(200,125,40,0.45)" stroke="#D4943A" stroke-width="1.6" />
    <!-- Screw propeller -->
    <ellipse cx="282" cy="86" rx="5" ry="16" fill="rgba(200,125,40,0.45)" stroke="#D4943A" stroke-width="1.6" />
    </g>
    <!-- Labels -->
    <text x="160" y="34" text-anchor="end" fill="#f4f7fb" font-family="DM Sans, sans-serif" font-size="13">Two cylinders</text>
    <text x="160" y="54" text-anchor="end" fill="#D4943A" font-family="DM Sans, sans-serif" font-size="13">Hollow trunks</text>
    <text x="233" y="109" text-anchor="middle" fill="#D4943A" font-family="DM Sans, sans-serif" font-size="13">Cranks</text>
    <text x="110" y="76" text-anchor="middle" fill="#a8bdd6" font-family="DM Sans, sans-serif" font-size="13">Shaft</text>
    <text x="38" y="114" text-anchor="middle" fill="#f4f7fb" font-family="DM Sans, sans-serif" font-size="13">Screw</text>
    <text x="160" y="130" text-anchor="middle" fill="#a8bdd6" font-family="DM Sans, sans-serif" font-size="13">Penn trunk engine (simplified)</text>
  </svg>`;
}

function boilerBunkersSvg() {
  return `
  <svg class="diag-svg" viewBox="0 0 320 136" role="img" aria-label="Simplified hold cross section showing box boilers flanked by side coal bunkers">
    <rect x="0" y="0" width="320" height="136" rx="2" fill="#060E1B" stroke="rgba(120,170,235,0.24)" />
    <!-- Waterline -->
    <line x1="14" y1="16" x2="306" y2="16" stroke="#68a8e8" stroke-dasharray="5 4" stroke-width="1.2" />
    <!-- Lower hold hull shell -->
    <path d="M24 22 L28 98 Q160 118 292 98 L296 22" fill="#0B192E" stroke="#a8bdd6" stroke-width="1.6" />
    <!-- Side coal bunkers -->
    <rect x="34" y="42" width="44" height="54" rx="2" fill="#122643" stroke="#a8bdd6" stroke-width="1.4" />
    <rect x="242" y="42" width="44" height="54" rx="2" fill="#122643" stroke="#a8bdd6" stroke-width="1.4" />
    <!-- Two rectangular box boilers -->
    <rect x="84" y="46" width="58" height="52" rx="2" fill="rgba(200,125,40,0.36)" stroke="#D4943A" stroke-width="1.6" />
    <rect x="178" y="46" width="58" height="52" rx="2" fill="rgba(200,125,40,0.36)" stroke="#D4943A" stroke-width="1.6" />
    <!-- Labels -->
    <text x="160" y="34" text-anchor="middle" fill="#f4f7fb" font-family="DM Sans, sans-serif" font-size="13">Stokehole</text>
    <line x1="160" y1="38" x2="160" y2="62" stroke="#f4f7fb" stroke-width="1.2" />
    <text x="56" y="74" text-anchor="middle" fill="#a8bdd6" font-family="DM Sans, sans-serif" font-size="13">Coal</text>
    <text x="264" y="74" text-anchor="middle" fill="#a8bdd6" font-family="DM Sans, sans-serif" font-size="13">Coal</text>
    <text x="113" y="77" text-anchor="middle" fill="#f4f7fb" font-family="DM Sans, sans-serif" font-size="13">Boiler</text>
    <text x="207" y="77" text-anchor="middle" fill="#f4f7fb" font-family="DM Sans, sans-serif" font-size="13">Boiler</text>
    <text x="160" y="126" text-anchor="middle" fill="#a8bdd6" font-family="DM Sans, sans-serif" font-size="13">Navy practice, simplified</text>
  </svg>`;
}

function fiveFloorsSvg() {
  return `
  <svg class="diag-svg" viewBox="0 0 320 162" role="img" aria-label="Five labelled interior floors from upper gun deck down to engine and hold">
    <rect x="0" y="0" width="320" height="162" rx="2" fill="#060E1B" stroke="rgba(120,170,235,0.24)" />
    <rect x="14" y="12" width="292" height="22" rx="2" fill="rgba(200,125,40,0.22)" stroke="#D4943A" stroke-width="1.2" />
    <rect x="14" y="38" width="292" height="22" rx="2" fill="rgba(200,125,40,0.28)" stroke="#D4943A" stroke-width="1.2" />
    <rect x="14" y="64" width="292" height="22" rx="2" fill="rgba(200,125,40,0.34)" stroke="#D4943A" stroke-width="1.2" />
    <rect x="14" y="90" width="292" height="22" rx="2" fill="rgba(18,38,67,0.85)" stroke="#a8bdd6" stroke-width="1.2" />
    <rect x="14" y="116" width="292" height="22" rx="2" fill="rgba(18,38,67,0.95)" stroke="#a8bdd6" stroke-width="1.2" />
    <text x="24" y="28" fill="#f4f7fb" font-family="DM Sans, sans-serif" font-size="13">1. Upper gun deck</text>
    <text x="296" y="28" text-anchor="end" fill="#D4943A" font-family="Space Mono, monospace" font-size="13">30 GUNS</text>
    <text x="24" y="54" fill="#f4f7fb" font-family="DM Sans, sans-serif" font-size="13">2. Middle gun deck</text>
    <text x="296" y="54" text-anchor="end" fill="#D4943A" font-family="Space Mono, monospace" font-size="13">30 GUNS</text>
    <text x="24" y="80" fill="#f4f7fb" font-family="DM Sans, sans-serif" font-size="13">3. Lower gun deck</text>
    <text x="296" y="80" text-anchor="end" fill="#D4943A" font-family="Space Mono, monospace" font-size="13">30 GUNS</text>
    <text x="24" y="106" fill="#f4f7fb" font-family="DM Sans, sans-serif" font-size="13">4. Orlop deck</text>
    <text x="296" y="106" text-anchor="end" fill="#a8bdd6" font-family="Space Mono, monospace" font-size="13">STORES</text>
    <text x="24" y="132" fill="#f4f7fb" font-family="DM Sans, sans-serif" font-size="13">5. Engine and hold</text>
    <text x="296" y="132" text-anchor="end" fill="#a8bdd6" font-family="Space Mono, monospace" font-size="13">STEAM</text>
    <text x="160" y="154" text-anchor="middle" fill="#a8bdd6" font-family="DM Sans, sans-serif" font-size="13">Deck heights estimated</text>
  </svg>`;
}

export function renderDiagram(diagramKey, stop) {
  const part = diagramKey && diagramKey.startsWith('profile:')
    ? diagramKey.slice(8)
    : (stop.floor || stop.view || 'whole');
  const profile = shipProfileSvg(part);
  if (diagramKey === 'broadside_decks') return profile + broadsideDecksSvg();
  if (diagramKey === 'hull_timber') return profile + hullTimberSvg();
  if (diagramKey === 'lifting_screw') return profile + liftingScrewSvg();
  if (diagramKey === 'open_deck_guns') return profile + openDeckGunsSvg();
  if (diagramKey === 'gun_weight_32') return profile + gunWeight32Svg();
  if (diagramKey === 'galley_plan') return profile + galleyPlanSvg();
  if (diagramKey === 'holystone_plank') return profile + holystonePlankSvg();
  if (diagramKey === 'gun_8in') return profile + gunDiagramSvg();
  if (diagramKey === 'mess_bay') return profile + messDiagramSvg();
  if (diagramKey === 'hammock_14in') return profile + hammockDiagramSvg();
  if (diagramKey === 'orlop_section') return profile + orlopSectionSvg();
  if (diagramKey === 'bread_room') return profile + breadRoomSvg();
  if (diagramKey === 'trunk_engine') return profile + trunkEngineSvg();
  if (diagramKey === 'boiler_bunkers') return profile + boilerBunkersSvg();
  if (diagramKey === 'five_floors') return profile + fiveFloorsSvg();
  return profile;
}
