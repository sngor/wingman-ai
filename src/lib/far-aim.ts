
export interface FarAimItem {
  id: string;
  title: string;
  content: string;
}

export const farAimData: FarAimItem[] = [
  {
    id: 'far-61-3',
    title: '§ 61.3 Requirement for certificates, ratings, and authorizations.',
    content: `(a) Required pilot certificate for operating a civil aircraft of the United States. No person may serve as a required pilot flight crewmember of a civil aircraft of the United States, unless that person:
(1) Has in the person\'s physical possession or readily accessible in the aircraft when exercising the privileges of that pilot certificate or authorization—
(i) A pilot certificate issued under this part and in accordance with § 61.19;
(ii) A special purpose pilot authorization issued under § 61.77;
(iii) A document conveying temporary authority to exercise certificate privileges issued by the FAA; or
(iv) When engaged in a flight operation within the territory of a foreign country, a pilot license issued by that country may be used.
(2) Has a photo identification that is in that person\'s physical possession or readily accessible in the aircraft when exercising the privileges of that pilot certificate or authorization. The photo identification must be a:
(i) Driver\'s license issued by a State, the District of Columbia, or a territory or possession of the United States;
(ii) Government identification card;
(iii) Passport;
(iv) Alien registration card; or
(v) Military identification card.`
  },
  {
    id: 'far-91-3',
    title: '§ 91.3 Responsibility and authority of the pilot in command.',
    content: `(a) The pilot in command of an aircraft is directly responsible for, and is the final authority as to, the operation of that aircraft.
(b) In an in-flight emergency requiring immediate action, the pilot in command may deviate from any rule of this part to the extent required to meet that emergency.
(c) Each pilot in command who deviates from a rule under paragraph (b) of this section shall, upon the request of the Administrator, send a written report of that deviation to the Administrator.`
  },
  {
    id: 'far-91-7',
    title: '§ 91.7 Civil aircraft airworthiness.',
    content: `(a) No person may operate a civil aircraft unless it is in an airworthy condition.
(b) The pilot in command of a civil aircraft is responsible for determining whether that aircraft is in condition for safe flight. The pilot in command shall discontinue the flight when unairworthy mechanical, electrical, or structural conditions occur.`
  },
  {
    id: 'far-91-103',
    title: '§ 91.103 Preflight action.',
    content: `Each pilot in command shall, before beginning a flight, become familiar with all available information concerning that flight. This information must include—
(a) For a flight under IFR or a flight not in the vicinity of an airport, weather reports and forecasts, fuel requirements, alternatives available if the planned flight cannot be completed, and any known traffic delays of which the pilot in command has been advised by ATC;
(b) For any flight, runway lengths at airports of intended use, and the following takeoff and landing distance information...`
  },
  {
    id: 'far-91-113',
    title: '§ 91.113 Right-of-way rules: Except water operations.',
    content: `(a) Inapplicability. This section does not apply to the operation of an aircraft on water.
(b) General. When weather conditions permit, regardless of whether an operation is conducted under instrument flight rules or visual flight rules, vigilance shall be maintained by each person operating an aircraft so as to see and avoid other aircraft.
(c) Converging. When aircraft of the same category are converging at approximately the same altitude (except head-on, or nearly so), the aircraft to the other\'s right has the right-of-way.
(d) Approaching head-on. When aircraft are approaching each other head-on, or nearly so, each pilot of each aircraft shall alter course to the right.
(e) Overtaking. Each aircraft that is being overtaken has the right-of-way and each pilot of an overtaking aircraft shall alter course to the right to pass well clear.`
  },
  {
    id: 'far-91-119',
    title: '§ 91.119 Minimum safe altitudes: General.',
    content: `Except when necessary for takeoff or landing, no person may operate an aircraft below the following altitudes:
(a) Anywhere. An altitude allowing, if a power unit fails, an emergency landing without undue hazard to persons or property on the surface.
(b) Over congested areas. Over any congested area of a city, town, or settlement, or over any open air assembly of persons, an altitude of 1,000 feet above the highest obstacle within a horizontal radius of 2,000 feet of the aircraft.
(c) Over other than congested areas. An altitude of 500 feet above the surface, except over open water or sparsely populated areas. In those cases, the aircraft may not be operated closer than 500 feet to any person, vessel, vehicle, or structure.`
  },
  {
    id: 'far-91-121',
    title: '§ 91.121 Altimeter settings.',
    content: `(a) Each person operating an aircraft shall maintain the cruising altitude or flight level of that aircraft, as the case may be, by reference to an altimeter that is set, when operating—
(1) Below 18,000 feet MSL, to—
(i) The current reported altimeter setting of a station along the route and within 100 nautical miles of the aircraft;
(ii) If there is no station within the area prescribed in paragraph (a)(1)(i) of this section, the current reported altimeter setting of an appropriate available station; or
(iii) In the case of an aircraft not equipped with a radio, the elevation of the departure airport or an appropriate altimeter setting available before departure.
(2) At or above 18,000 feet MSL, to 29.92" Hg.`
  },
  {
    id: 'far-91-123',
    title: '§ 91.123 Compliance with ATC clearances and instructions.',
    content: `(a) When an ATC clearance has been obtained, no pilot in command may deviate from that clearance unless an amended clearance is obtained, an emergency exists, or the deviation is in response to a traffic alert and collision avoidance system resolution advisory.
(b) Except in an emergency, no person may operate an aircraft contrary to an ATC instruction in an area in which air traffic control is exercised.`
  },
  {
    id: 'far-91-137',
    title: '§ 91.137 Temporary flight restrictions in the vicinity of disaster/hazard areas.',
    content: `(a) The Administrator will issue a Notice to Airmen (NOTAM) designating an area within which temporary flight restrictions apply and specifying the hazard or condition requiring their imposition, whenever he determines it is necessary in order to—
(1) Protect persons and property on the surface or in the air from a hazard associated with an incident on the surface;
(2) Provide a safe environment for the operation of disaster relief aircraft; or
(3) Prevent an unsafe congestion of sightseeing and other aircraft above an incident or event which may generate a high degree of public interest.`
  },
  {
    id: 'far-91-155',
    title: '§ 91.155 Basic VFR weather minimums.',
    content: `(a) Except as provided in paragraph (b) of this section and § 91.157, no person may operate an aircraft under VFR when the flight visibility is less, or at a distance from clouds that is less, than that prescribed for the corresponding altitude and class of airspace in the following table:

| Airspace | Flight visibility | Distance from clouds |
| :--- | :--- | :--- |
| Class B | 3 statute miles | Clear of Clouds. |
| Class C | 3 statute miles | 500 feet below. 1,000 feet above. 2,000 feet horizontal. |
| Class D | 3 statute miles | 500 feet below. 1,000 feet above. 2,000 feet horizontal. |
| Class E | | |
| Less than 10,000 feet MSL | 3 statute miles | 500 feet below. 1,000 feet above. 2,000 feet horizontal. |
| At or above 10,000 feet MSL | 5 statute miles | 1,000 feet below. 1,000 feet above. 1 statute mile horizontal. |
| Class G | | |
| 1,200 feet or less above the surface (regardless of MSL altitude) | | |
| Day | 1 statute mile | Clear of clouds. |
| Night | 3 statute miles | 500 feet below. 1,000 feet above. 2,000 feet horizontal. |
| More than 1,200 feet above the surface but less than 10,000 feet MSL | | |
| Day | 1 statute mile | 500 feet below. 1,000 feet above. 2,000 feet horizontal. |
| Night | 3 statute miles | 500 feet below. 1,000 feet above. 2,000 feet horizontal. |
| More than 1,200 feet above the surface and at or above 10,000 feet MSL | 5 statute miles | 1,000 feet below. 1,000 feet above. 1 statute mile horizontal. |`
  },
  {
    id: 'far-91-159',
    title: '§ 91.159 VFR cruising altitude or flight level.',
    content: `Except while holding in a holding pattern of 2 minutes or less, or while turning, each person operating an aircraft under VFR in level cruising flight more than 3,000 feet above the surface shall maintain the appropriate altitude or flight level prescribed below, unless otherwise authorized by ATC:
(a) When operating below 18,000 feet MSL and—
(1) On a magnetic course of zero degrees through 179 degrees, any odd thousand foot MSL altitude + 500 feet (such as 3,500, 5,500, or 7,500); or
(2) On a magnetic course of 180 degrees through 359 degrees, any even thousand foot MSL altitude + 500 feet (such as 4,500, 6,500, or 8,500).`
  },
  {
    id: 'far-91-205',
    title: '§ 91.205 Powered civil aircraft with standard category U.S. airworthiness certificates: Instrument and equipment requirements.',
    content: `(a) General. Except as provided in paragraphs (c)(3) and (e) of this section, no person may operate a powered civil aircraft with a standard category U.S. airworthiness certificate in any operation described in paragraphs (b) through (f) of this section unless that aircraft contains the instruments and equipment specified in those paragraphs (or FAA-approved equivalents) for that type of operation, and those instruments and items of equipment are in operable condition.
(b) Visual-flight rules (day). For VFR flight during the day, the following instruments and equipment are required: (ATOMATOFLAMES)
(1) Airspeed indicator.
(2) Altimeter.
(3) Magnetic direction indicator.
(4) Tachometer for each engine.
(5) Oil pressure gauge for each engine using pressure system.
(6) Temperature gauge for each liquid-cooled engine.
(7) Oil temperature gauge for each air-cooled engine.
(8) Manifold pressure gauge for each altitude engine.
(9) Fuel gauge indicating the quantity of fuel in each tank.
(10) Landing gear position indicator, if the aircraft has a retractable landing gear.
(11) An approved safety belt with an approved metal-to-metal latching device for each occupant 2 years of age or older.
(12) For small civil airplanes manufactured after July 18, 1978, an approved shoulder harness for each front seat.
(13) An emergency locator transmitter, if required by § 91.207.
(14) For normal, utility, and acrobatic category airplanes with a seating configuration, excluding pilot seats, of 9 or less, manufactured after December 12, 1986, a shoulder harness for...
(c) Visual flight rules (night). For VFR flight at night, the following instruments and equipment are required: (FLAPS)
(1) Instruments and equipment specified in paragraph (b) of this section.
(2) Approved position lights.
(3) An approved aviation red or aviation white anticollision light system on all U.S.-registered civil aircraft.
(4) If the aircraft is operated for hire, one electric landing light.
(5) An adequate source of electrical energy for all installed electrical and radio equipment.
(6) One spare set of fuses, or three spare fuses of each kind required, that are accessible to the pilot in flight.`
  },
  {
    id: 'far-91-207',
    title: '§ 91.207 Emergency locator transmitters.',
    content: `(a) Except as provided in paragraphs (e) and (f) of this section, no person may operate a U.S. registered civil airplane unless—
(1) There is attached to the airplane an approved automatic type emergency locator transmitter that is in operable condition...
(c) Batteries used in the emergency locator transmitters required by paragraphs (a) and (b) of this section must be replaced (or recharged, if the batteries are rechargeable)—
(1) When the transmitter has been in use for more than 1 cumulative hour; or
(2) When 50 percent of their useful life (or, for rechargeable batteries, 50 percent of their useful life of charge) has expired, as established by the transmitter manufacturer under its approval.`
  },
  {
    id: 'far-91-211',
    title: '§ 91.211 Supplemental oxygen.',
    content: `(a) General. No person may operate a civil aircraft of U.S. registry—
(1) At cabin pressure altitudes above 12,500 feet (MSL) up to and including 14,000 feet (MSL) unless the required minimum flight crew is provided with and uses supplemental oxygen for that part of the flight at those altitudes that is of more than 30 minutes duration;
(2) At cabin pressure altitudes above 14,000 feet (MSL) unless the required minimum flight crew is provided with and uses supplemental oxygen during the entire flight time at those altitudes; and
(3) At cabin pressure altitudes above 15,000 feet (MSL) unless each occupant of the aircraft is provided with supplemental oxygen.`
  },
  {
    id: 'far-91-213',
    title: '§ 91.213 Inoperative instruments and equipment.',
    content: `(a) Except as provided in paragraph (d) of this section, no person may take off an aircraft with inoperative instruments or equipment installed unless the following conditions are met:
(1) An approved Minimum Equipment List exists for that aircraft.
(2) The aircraft has within it a letter of authorization, issued by the responsible Flight Standards office, authorizing operation of the aircraft under the Minimum Equipment List.
...
(d) Except for operations conducted under paragraph (a) or (c) of this section, a person may takeoff an aircraft in operations conducted under this part with inoperative instruments and equipment without an approved Minimum Equipment List provided—
(1) The flight operation is conducted in a— (i) Rotorcraft, non-turbine-powered airplane, glider, or lighter-than-air aircraft for which a master minimum equipment list has not been developed; or (ii) Small rotorcraft, nonturbine-powered small airplane, glider, or lighter-than-air aircraft for which a Master Minimum Equipment List has been developed; and
(2) The inoperative instruments and equipment are not—
(i) Part of the VFR-day type certification instruments and equipment prescribed in the applicable airworthiness regulations under which the aircraft was type certificated;
(ii) Indicated as required on the aircraft\'s equipment list, or on the Kinds of Operations Equipment List for the kind of flight operation being conducted;
(iii) Required by § 91.205 or any other rule of this part for the specific kind of flight operation being conducted; or
(iv) Required to be operational by an airworthiness directive.
(3) The inoperative instruments and equipment are—
(i) Removed from the aircraft, the cockpit control placarded, and the maintenance recorded in accordance with § 43.9 of this chapter; or
(ii) Deactivated and placarded "Inoperative." If deactivation of the inoperative instrument or equipment involves maintenance, it must be accomplished and recorded in accordance with part 43 of this chapter.
(4) A determination is made by a pilot, who is certificated and appropriately rated under part 61 of this chapter, or by a person, who is certificated and appropriately rated to perform maintenance on the aircraft, that the inoperative instrument or equipment does not constitute a hazard to the aircraft.`
  }
];

    
