export type RichBlock =
  | { kind: "p"; text: string }
  | { kind: "list"; items: string[] }
  | { kind: "facts"; items: string[] }
  | { kind: "table"; head: [string, string, string]; rows: [string, string, string][] };

export interface EnrichedTopic {
  title: string;
  blocks: RichBlock[];
}

export interface ScheduleEnrichment {
  overview: string[];
  topics: EnrichedTopic[];
  facts: string[];
  sources: string[];
  caution?: string;
}

export const scheduleEnrichment: Record<string, ScheduleEnrichment> = {
  "first-schedule": {
    overview: [
      "Article 1(2) says that the States and the territories thereof shall be as specified in the First Schedule. The Schedule is therefore the Constitution's authoritative record of India's internal territorial structure; without it, the Union described in Article 1(1) would have no legally defined member States.",
      "Articles 2 and 3 give Parliament the power to admit new States and to form, alter or rename existing ones; Article 4 requires the same law to amend the First and Fourth Schedules. At commencement the Schedule followed the 25 January 1950 amending order: nine Part A States, eight Part B States, ten Part C States and one Part D territory. India now has 28 States and 8 Union Territories.",
    ],
    topics: [
      {
        title: "States and Union Territories",
        blocks: [
          { kind: "p", text: "The Schedule has two parts: the States and the Union Territories. States have their own elected governments and constitutional relationship with the Union. Union Territories are administered by the Union through an Administrator or Lieutenant Governor; Delhi and Puducherry have their own legislatures, while others do not." },
          { kind: "p", text: "Creating a State, reorganising a State and creating or merging a Union Territory are different operations. All are done by an Act of Parliament under Articles 2 or 3, with a Presidential notification fixing the appointed day; Article 4 simultaneously adjusts the First and Fourth Schedules." },
        ],
      },
      {
        title: "From Part A–D to the present structure",
        blocks: [
          { kind: "p", text: "The 1950 classification reflected how territories were acquired and administered: Part A were former Governors' provinces, Part B were unions of princely States, Part C were Chief Commissioners' provinces and smaller States, and Part D was the Andaman and Nicobar Islands. The States Reorganisation Act, 1956 and the Constitution (Seventh Amendment) Act, 1956 replaced this structure from 1 November 1956 with States and Union Territories, broadly on linguistic lines." },
        ],
      },
      {
        title: "Milestones in state formation",
        blocks: [
          {
            kind: "table",
            head: ["Period / date", "Change", "Constitutional significance"],
            rows: [
              ["26 January 1950", "Original constitutional arrangement after the 25 January 1950 order", "Nine Part A, eight Part B and ten Part C States plus one Part D territory"],
              ["1 November 1956", "States Reorganisation Act, 1956 and Seventh Amendment", "Parts A–D abolished; linguistic reorganisation; States and Union Territories created"],
              ["1 November / 9 November / 15 November 2000", "Chhattisgarh, Uttaranchal and Jharkhand created", "Three new States formed by separate reorganisations Acts of 2000"],
              ["2 June 2014", "Telangana formed from Andhra Pradesh", "Andhra Pradesh Reorganisation Act, 2014; First and Fourth Schedules amended"],
              ["31 October 2019", "Jammu and Kashmir State reorganised", "Jammu and Kashmir Reorganisation Act, 2019 created two Union Territories"],
              ["26 January 2020", "Dadra and Nagar Haveli merged with Daman and Diu", "Merger of Union Territories Act, 2019 consolidated UT administration"],
            ],
          },
        ],
      },
    ],
    facts: [
      "Article 1(2) ties the existence of States to this Schedule.",
      "Article 4 requires every State-reorganisation law to amend the First and Fourth Schedules together.",
      "Present position: 28 States and 8 Union Territories.",
    ],
    sources: [
      "Constitution of India, Article 1 and First Schedule (Legislative Department, consolidated text)",
      "States Reorganisation Act, 1956 (Act 37 of 1956); Constitution (Seventh Amendment) Act, 1956",
      "Andhra Pradesh Reorganisation Act, 2014 (Act 6 of 2014); Jammu and Kashmir Reorganisation Act, 2019 (Act 34 of 2019)",
      "Dadra and Nagar Haveli and Daman and Diu (Merger of Union Territories) Act, 2019 (Act 44 of 2019)",
    ],
  },

  "second-schedule": {
    overview: [
      "The Second Schedule fixes the salaries, allowances and privileges of certain high constitutional office-holders. Articles 59(3), 65(3), 75(6), 97, 125, 148(3), 158(3), 164(5), 186 and 221 point to this Schedule so that the dignity and independence of these offices do not depend on an ordinary annual vote.",
      "The original Schedule contained Parts A, C, D and E. Part B was omitted by the Seventh Amendment, 1956, which also revised High Court salaries. The Constitution (Fifty-fourth Amendment) Act, 1986 raised the figures for Supreme Court and High Court judges. Ministers' remuneration is left to Parliament and State Legislatures by Articles 75(6) and 164(5).",
    ],
    topics: [
      {
        title: "President and Governors (Part A)",
        blocks: [
          { kind: "p", text: "Part A deals with the President and the Governors of States, including the Vice-President when acting as President and a person entitled to discharge a Governor's functions. The original text specified monthly salaries and allowed allowances and privileges comparable to those previously attached to the Governor-General and provincial governors." },
        ],
      },
      {
        title: "Presiding officers of legislatures (Part C)",
        blocks: [
          { kind: "p", text: "Part C covers the Speaker and Deputy Speaker of the Lok Sabha, the Chairman and Deputy Chairman of the Rajya Sabha, and the corresponding presiding officers in State Legislatures. Entrenching these positions supports the independence of legislative leadership." },
        ],
      },
      {
        title: "Judges and the Auditor-General (Parts D and E)",
        blocks: [
          { kind: "p", text: "Part D sets out the salaries and pension-related provisions for Supreme Court and High Court judges, including the Chief Justice, and provisions on official residence and what counts as actual service. Part E deals with the Comptroller and Auditor-General; the Comptroller and Auditor-General (Duties, Powers and Conditions of Service) Act, 1971 equates the CAG's salary with that of a Supreme Court judge." },
          { kind: "p", text: "The Fifty-fourth Amendment, 1986 revised the judicial salary figures in Part D. Later statutes have changed the amounts again for President, Governors and judges." },
        ],
      },
    ],
    facts: [
      "Part B was omitted by the Seventh Amendment, 1956 (effective 1 November 1956).",
      "The Fifty-fourth Amendment, 1986 revised Supreme Court and High Court judge salaries.",
      "Ministers' pay is governed by Article 75(6) / 164(5), not by this Schedule.",
    ],
    caution: "The exact current salary amounts are amended from time to time by statute. Check the latest official consolidated text of the Second Schedule before quoting figures.",
    sources: [
      "Constitution of India, Second Schedule and Articles 59, 65, 75, 97, 125, 148, 158, 164, 186, 221",
      "Constitution (Seventh Amendment) Act, 1956; Constitution (Fifty-fourth Amendment) Act, 1986",
      "Comptroller and Auditor-General (Duties, Powers and Conditions of Service) Act, 1971",
    ],
  },

  "third-schedule": {
    overview: [
      "The Third Schedule contains the forms of oaths or affirmations that office-holders must take before entering office. Articles 75(4), 99, 124(6), 148(2), 164(3), 188 and 219 require these oaths; Articles 84(a) and 173(a) also require a candidate for the legislature to have taken the prescribed oath.",
      "The common promises are true faith and allegiance to the Constitution, upholding the sovereignty and integrity of India, and faithful service without fear or favour, affection or ill-will. The Constitution (Sixteenth Amendment) Act, 1963 added the sovereignty-and-integrity clause to the relevant forms from 5 October 1963.",
    ],
    topics: [
      {
        title: "Union and State Ministers (Forms I, II, V, VI)",
        blocks: [
          { kind: "p", text: "Forms I and V are the oaths of office for Union and State Ministers; Forms II and VI are separate oaths of secrecy. The secrecy oath reinforces the confidence that Ministers owe to the President or Governor and to the legislative process." },
        ],
      },
      {
        title: "Candidates and members of legislatures (Forms III and VII)",
        blocks: [
          { kind: "p", text: "The Sixteenth Amendment, 1963 substituted Forms III and VII. Form III-A is for a candidate for Parliament, III-B for a member of Parliament; VII-A is for a candidate for a State Legislature and VII-B for its member. These forms added the promise to uphold the sovereignty and integrity of India." },
        ],
      },
      {
        title: "Judges and the Auditor-General (Forms IV and VIII)",
        blocks: [
          { kind: "p", text: "Form IV is used by Supreme Court judges and the Comptroller and Auditor-General; Form VIII by High Court judges. Both require allegiance to the Constitution and a promise to uphold the sovereignty and integrity of India while discharging judicial or audit duties faithfully." },
        ],
      },
      {
        title: "Why constitutional oaths matter",
        blocks: [
          { kind: "p", text: "An oath is a constitutional condition of office, not a ceremonial formality. It makes the office-holder publicly accountable to the Constitution and to the basic values of the Republic before exercising power." },
        ],
      },
    ],
    facts: [
      "Sixteenth Amendment, 1963 (effective 5 October 1963) added 'uphold the sovereignty and integrity of India' to Forms I, III-B, IV, V, VII-B and VIII.",
      "Separate secrecy oaths exist for Union and State Ministers.",
    ],
    sources: [
      "Constitution of India, Third Schedule and Articles 75(4), 99, 124(6), 148(2), 164(3), 188, 219",
      "Constitution (Sixteenth Amendment) Act, 1963, section 5",
    ],
  },

  "fourth-schedule": {
    overview: [
      "The Fourth Schedule allocates seats in the Council of States (Rajya Sabha) among the States and Union Territories. It gives effect to Article 80(2) and works with Article 4: whenever a new State is formed or boundaries change, the law must also amend this Schedule.",
      "The Constitution permits a maximum of 250 members: 238 representing States and Union Territories and 12 nominated by the President for distinction in literature, science, art or social service. The present House has 245 members—233 elected and 12 nominated. Members are elected by State Legislative Assemblies using proportional representation by single transferable vote.",
    ],
    topics: [
      {
        title: "Basis of allocation",
        blocks: [
          { kind: "p", text: "The original 1949 allocation used population: one seat for every million of the first five million people, and one for every additional two million or part thereof exceeding one million. The Schedule lists State-wise and UT-wise seats; it is revised whenever States are reorganised." },
        ],
      },
      {
        title: "Federal representation",
        blocks: [
          { kind: "p", text: "Rajya Sabha represents the States as units of the Union. Because seats are allocated by State rather than by population alone, smaller States are not lost inside a single national constituency. Union Territories with legislatures, such as Delhi and Puducherry, also receive representation." },
        ],
      },
      {
        title: "Changes following reorganisation",
        blocks: [
          { kind: "list", items: [
            "Seventh Amendment, 1956: Schedule substituted after the States Reorganisation Act, 1956.",
            "Bombay Reorganisation Act, 1960 and Punjab Reorganisation Act, 1966: representation of Gujarat, Maharashtra, Haryana and Himachal Pradesh adjusted.",
            "Reorganisation Acts of 2000: seats redistributed for Chhattisgarh, Uttaranchal and Jharkhand.",
            "Andhra Pradesh Reorganisation Act, 2014: seats redistributed between Andhra Pradesh and Telangana from 2 June 2014.",
            "Jammu and Kashmir Reorganisation Act, 2019: provision made for the Union Territory of Jammu and Kashmir from 31 October 2019.",
          ] },
        ],
      },
    ],
    facts: [
      "Maximum strength: 250 (238 elected + 12 nominated); present strength: 245 (233 + 12).",
      "Election is by proportional representation with the single transferable vote.",
    ],
    sources: [
      "Constitution of India, Article 80 and Fourth Schedule",
      "Rajya Sabha Secretariat, 'Rajya Sabha at Work', Chapter 2",
      "Andhra Pradesh Reorganisation Act, 2014; Jammu and Kashmir Reorganisation Act, 2019",
    ],
  },

  "fifth-schedule": {
    overview: [
      "The Fifth Schedule operates under Article 244(1) in Scheduled Areas and for Scheduled Tribes in States other than Assam, Meghalaya, Tripura and Mizoram. It was designed to protect tribal land, livelihood and customary life from alienation and exploitation while keeping these areas within the ordinary administration of the State.",
      "The Schedule combines three devices: a Tribes Advisory Council, special powers for the Governor to modify laws and make regulations, and overall Union oversight through the President. Scheduled Areas currently exist in ten States: Andhra Pradesh, Telangana, Chhattisgarh, Gujarat, Himachal Pradesh, Jharkhand, Madhya Pradesh, Maharashtra, Odisha and Rajasthan.",
    ],
    topics: [
      {
        title: "Scheduled Areas",
        blocks: [
          { kind: "p", text: "The President may declare an area to be a Scheduled Area and may increase, decrease or alter it. An increase or alteration generally follows consultation with the Governor. The declaration, not geography alone, determines where the special protections apply." },
        ],
      },
      {
        title: "Tribes Advisory Council",
        blocks: [
          { kind: "p", text: "Every State with Scheduled Areas must have a Tribes Advisory Council with not more than 20 members; as nearly as may be three-fourths of them must be representatives of Scheduled Tribes in the State Legislative Assembly. The Council advises the Governor on matters referred to it and is consulted before regulations are made. It is advisory, not a law-making body." },
        ],
      },
      {
        title: "Governor's protective powers",
        blocks: [
          { kind: "p", text: "The Governor may direct that an Act of Parliament or of the State Legislature shall not apply to a Scheduled Area, or shall apply with exceptions and modifications. The Governor may also make regulations for peace and good government, including restrictions on the transfer of land by or among Scheduled Tribes, the allotment of land to them, and money-lending to them. Such regulations require Presidential assent." },
          { kind: "p", text: "In Samatha v. State of Andhra Pradesh (11 July 1997), the Supreme Court held that the protection extends to government land in Scheduled Areas and that mining leases granted to non-tribals in breach of the scheme were void." },
        ],
      },
      {
        title: "Union oversight",
        blocks: [
          { kind: "p", text: "The Governor reports to the President on the administration of Scheduled Areas, and the Union may give directions to the State. Parliament can amend the Schedule by ordinary law under paragraph 7." },
        ],
      },
    ],
    facts: [
      "Article 244(1) governs; the Sixth Schedule is for four North-Eastern States.",
      "Tribes Advisory Council: maximum 20 members, about three-fourths drawn from ST members of the Assembly.",
      "Scheduled Areas exist in 10 States at present.",
    ],
    sources: [
      "Constitution of India, Article 244(1) and Fifth Schedule",
      "Ministry of Tribal Affairs, 'Land and Governance under Fifth Schedule' and Lok Sabha USQ 508 (6 February 2025)",
      "Samatha v. State of Andhra Pradesh, (1997) 8 SCC 191",
    ],
  },

  "sixth-schedule": {
    overview: [
      "The Sixth Schedule, under Article 244(2) and Article 275(1), creates autonomous districts and autonomous regions in Assam, Meghalaya, Tripura and Mizoram. Unlike the Fifth Schedule's advisory councils, it gives elected councils real legislative, executive, judicial and fiscal authority over listed tribal areas.",
      "The object is to protect customary law, land, chiefs and headmen, and tribal identity while keeping the areas within the Union. Autonomous District Councils and Regional Councils are bodies corporate; their laws generally require the Governor's assent.",
    ],
    topics: [
      {
        title: "Autonomous districts and regions",
        blocks: [
          { kind: "p", text: "The Governor may by notification create or alter autonomous districts and may divide a district into autonomous regions where different Scheduled Tribes inhabit it. A District Council has not more than 30 members, of whom not more than four may be nominated by the Governor; the rest are elected by adult suffrage for a five-year term. Each autonomous region has a Regional Council." },
        ],
      },
      {
        title: "Council powers",
        blocks: [
          { kind: "list", items: [
            "Make laws on land allotment and use, non-reserved forests, water for agriculture, shifting cultivation, village administration, Chiefs and Headmen, inheritance, marriage, divorce and social customs.",
            "Constitute village councils or courts for disputes where all parties are Scheduled Tribes, with limited appeals to the High Court and Supreme Court.",
            "Manage primary schools, dispensaries, markets, ferries, fisheries, roads and waterways.",
            "Levy taxes on lands and buildings, professions and trades, animals and vehicles, entry of goods, ferries and entertainment; receive a share of mineral royalties and grants under Article 275(1).",
          ] },
          { kind: "p", text: "Council laws normally require the Governor's assent. The Governor and Parliament also have powers to supersede councils or annul their laws in specified circumstances." },
        ],
      },
      {
        title: "Councils today",
        blocks: [
          { kind: "p", text: "Assam has the Bodoland Territorial Council, Karbi Anglong Autonomous Council and Dima Hasao Autonomous Council. Meghalaya has the Khasi, Jaintia and Garo Hills Autonomous District Councils; Tripura has the Tripura Tribal Areas Autonomous District Council; Mizoram has the Chakma, Lai and Mara Autonomous District Councils." },
        ],
      },
      {
        title: "Fifth Schedule versus Sixth Schedule",
        blocks: [
          {
            kind: "table",
            head: ["Feature", "Fifth Schedule", "Sixth Schedule"],
            rows: [
              ["Areas", "Scheduled Areas in 10 States outside the four NE States", "Tribal areas of Assam, Meghalaya, Tripura and Mizoram"],
              ["Local body", "Advisory Tribes Advisory Council", "Elected Autonomous District / Regional Councils"],
              ["Powers", "Governor makes regulations with Presidential assent", "Councils make laws, administer justice and levy taxes, subject to Governor's assent"],
              ["Union role", "President defines areas; Union gives directions", "Article 275(1) grants; Governor and Parliament retain oversight"],
            ],
          },
        ],
      },
      {
        title: "Historical changes",
        blocks: [
          { kind: "list", items: [
            "North-Eastern Areas (Reorganisation) Act, 1971 (effective 21 January 1972) and earlier Meghalaya arrangement of 2 April 1970 reshaped the scheduled tribal areas.",
            "Forty-ninth Amendment, 1984 brought Tripura within Article 244(2); the State of Mizoram Act, 1986 did so for Mizoram from 20 February 1987.",
            "Sixth Schedule to the Constitution (Amendment) Act, 2003 (Act 44 of 2003) created the Bodoland Territorial Areas District and Council with additional powers.",
            "The 101st Amendment, 2016 added 'taxes on entertainment and amusements' to paragraph 8(3).",
          ] },
        ],
      },
    ],
    facts: [
      "Article 244(2) is the enabling provision; Article 275(1) provides grants.",
      "District Councils: not more than 30 members, at most four nominated, five-year elected term.",
      "Bodoland Territorial Council was created by Act 44 of 2003.",
    ],
    sources: [
      "Constitution of India, Article 244(2), Article 275(1) and Sixth Schedule",
      "Ministry of Education, 'Sixth Schedule — Constitutional Provision'; NCST material on the Sixth Schedule",
      "Sixth Schedule to the Constitution (Amendment) Act, 2003 (Act 44 of 2003)",
    ],
  },

  "seventh-schedule": {
    overview: [
      "The Seventh Schedule distributes legislative power between the Union and the States. It carries forward the three-list structure of the Government of India Act, 1935: List I (Union) for subjects on which only Parliament may legislate, List II (State) for subjects on which State Legislatures have primary authority, and List III (Concurrent) on which both may legislate.",
      "Where Union and State laws conflict on a Concurrent List subject, the Union law generally prevails under Article 254, unless the State law has Presidential assent. Residuary powers belong to Parliament under Article 248 read with List I entry 97. Articles 249, 250 and 253 allow Parliament to legislate on State List matters in special situations.",
    ],
    topics: [
      {
        title: "Union List — examples",
        blocks: [
          { kind: "list", items: [
            "Defence, armed forces and their regulation; deployment of Union armed forces in a State (entry 2A, added in 1976).",
            "Foreign affairs, treaties, citizenship and immigration.",
            "Railways, atomic energy, currency, currency coinage, banking and insurance.",
          ] },
        ],
      },
      {
        title: "State List — examples",
        blocks: [
          { kind: "list", items: [
            "Public order, police and prisons.",
            "Local government, public health and sanitation.",
            "Agriculture, land, land revenue and liquor.",
          ] },
        ],
      },
      {
        title: "Concurrent List — examples",
        blocks: [
          { kind: "list", items: [
            "Criminal law and criminal procedure; evidence.",
            "Marriage, divorce, succession and adoption.",
            "Trade unions, economic and social planning, education and electricity.",
          ] },
        ],
      },
      {
        title: "Major changes to the lists",
        blocks: [
          {
            kind: "table",
            head: ["Amendment", "When", "Effect"],
            rows: [
              ["42nd Amendment", "Assent 18 December 1976; section 57 in force 3 January 1977", "Moved education, forests, wild animals and birds, weights and measures, and administration of justice from the State List to the Concurrent List; inserted Union List entry 2A"],
              ["101st Amendment (GST)", "Assent 8 September 2016; GST from 1 July 2017", "Inserted Article 246A and the GST Council; substituted or omitted several tax entries in Lists I and II"],
            ],
          },
          { kind: "p", text: "The numbered last entries are 97 (Union), 66 (State) and 47 (Concurrent), but the actual number of operative subjects differs because of omitted and lettered entries." },
        ],
      },
    ],
    facts: [
      "Article 254 governs repugnancy on Concurrent List subjects.",
      "Article 248 and List I entry 97 give Parliament residuary legislative power.",
      "The 42nd Amendment moved five important subjects from State to Concurrent List.",
    ],
    sources: [
      "Constitution of India, Article 246 and Seventh Schedule",
      "Constitution (Forty-second Amendment) Act, 1976, section 57",
      "Constitution (One Hundred First Amendment) Act, 2016 (GST); GST Council material",
      "EAC-PM Working Paper 13/2023, 'Enumeration of Legislative Powers in India'",
    ],
  },

  "eighth-schedule": {
    overview: [
      "The Eighth Schedule lists the languages recognised by the Constitution. Articles 344(1) and 351 refer to it: Article 344(1) sets up the Official Languages Commission, and Article 351 directs the Union to promote Hindi while drawing on the other Indian languages. Recognition in this Schedule does not make a language an official language of the Union—Article 343 makes Hindi in Devanagari the Union's official language, and English is not listed in the Schedule.",
      "The original Schedule of 1950 contained 14 languages, including Kashmiri. The present Schedule has 22 languages after additions made by the Twenty-first, Seventy-first and Ninety-second Amendments; the Ninety-sixth Amendment, 2011 only changed the spelling of 'Oriya' to 'Odia'.",
    ],
    topics: [
      {
        title: "The original fourteen (1950)",
        blocks: [
          { kind: "list", items: [
            "Assamese, Bengali, Gujarati, Hindi, Kannada, Kashmiri, Malayalam, Marathi, Oriya, Punjabi, Sanskrit, Tamil, Telugu and Urdu.",
          ] },
          { kind: "p", text: "Kashmiri was therefore an original entry; it was not added by a later language amendment." },
        ],
      },
      {
        title: "Chronology of additions",
        blocks: [
          {
            kind: "table",
            head: ["Date / effect", "Amendment", "Languages"],
            rows: [
              ["10 April 1967", "Twenty-first Amendment", "Sindhi added (15 languages)"],
              ["31 August 1992", "Seventy-first Amendment", "Konkani, Manipuri and Nepali added (18 languages)"],
              ["7 January 2004", "Ninety-second Amendment, 2003", "Bodo, Dogri, Maithili and Santhali added (22 languages)"],
              ["23 September 2011", "Ninety-sixth Amendment", "Only 'Oriya' renamed 'Odia'; no new language added"],
            ],
          },
        ],
      },
      {
        title: "Why recognition matters",
        blocks: [
          { kind: "p", text: "Inclusion in the Eighth Schedule supports the constitutional language policy, representation on the Official Languages Commission, and the development of the language as a medium of education, literature and public life. Article 351 uses the scheduled languages as a resource for the development of Hindi." },
        ],
      },
    ],
    facts: [
      "1950: 14 languages; present: 22 languages.",
      "Kashmiri was in the original Schedule; Sindhi was added in 1967.",
      "The 96th Amendment, 2011 changed 'Oriya' to 'Odia' only.",
    ],
    sources: [
      "Constitution of India, Articles 343, 344(1), 351 and Eighth Schedule",
      "Ministry of Home Affairs, Lok Sabha answers on Eighth Schedule languages (16 March 2021 and 14 March 2023)",
      "Constitution (Twenty-first, Seventy-first, Ninety-second and Ninety-sixth Amendment) Acts",
    ],
  },

  "ninth-schedule": {
    overview: [
      "The Ninth Schedule was created by the Constitution (First Amendment) Act, 1951 along with Article 31B. Its original purpose was to validate land-reform and zamindari-abolition laws that were being challenged under Part III, so that the elected legislatures' programme of agrarian reform could proceed.",
      "A law placed in the Ninth Schedule is deemed not void for inconsistency with Fundamental Rights, but that protection is not absolute. The Supreme Court's decision in I.R. Coelho v. State of Tamil Nadu (11 January 2007) held that insertions made on or after 24 April 1973 remain open to judicial review if they damage the basic structure of the Constitution.",
    ],
    topics: [
      {
        title: "Why it was introduced",
        blocks: [
          { kind: "p", text: "The First Amendment's Statement of Objects and Reasons referred to dilatory litigation over zamindari abolition laws. The original Schedule listed 13 State land-reform statutes. Article 31B validated them notwithstanding any judgment or order of a court." },
        ],
      },
      {
        title: "How Article 31B works",
        blocks: [
          { kind: "p", text: "Article 31B says that none of the Acts and Regulations specified in the Ninth Schedule shall be deemed void, or ever to have become void, on the ground of inconsistency with Part III. The legislature remains free to repeal or amend the law. The Schedule is a validation device, not a separate code of rights." },
        ],
      },
      {
        title: "Limits of the immunity",
        blocks: [
          { kind: "p", text: "Kesavananda Bharati v. State of Kerala was decided on 24 April 1973 and established the basic-structure doctrine. Waman Rao v. Union of India (1981) treated Ninth Schedule insertions on or after that date as open to challenge. A nine-judge bench in I.R. Coelho (2007) held that such laws can be tested against the basic features reflected in Article 21 read with Articles 14 and 19; entry into the Ninth Schedule cannot cure a basic-structure violation." },
          { kind: "p", text: "Laws already upheld by the Supreme Court are not reopened by Coelho, and finalised transactions under impugned Acts are not disturbed." },
        ],
      },
      {
        title: "Later additions",
        blocks: [
          { kind: "p", text: "Several amendments added batches of statutes after 1951—for example the Fourth, Seventh, Twenty-ninth, Thirty-fourth, Thirty-ninth, Fortieth, Forty-seventh, Sixty-sixth, Seventy-sixth and Seventy-eighth Amendments. The last numbered entry in the consolidated Schedule is 284; most entries concern land reform, with some later additions on other subjects." },
        ],
      },
    ],
    facts: [
      "Article 31B was inserted by the First Amendment, 1951 (18 June 1951).",
      "Kesavananda: 24 April 1973; I.R. Coelho: 11 January 2007, nine-judge bench.",
      "Post-24 April 1973 insertions are reviewable for basic-structure violation.",
    ],
    caution: "Sources differ on the exact number of subsisting entries after later omissions and repeals; this page therefore refers to the last numbered entry rather than asserting a single current count.",
    sources: [
      "Constitution of India, Article 31B and Ninth Schedule; Constitution (First Amendment) Act, 1951",
      "Kesavananda Bharati v. State of Kerala (24 April 1973); Waman Rao v. Union of India (1981)",
      "I.R. Coelho v. State of Tamil Nadu, Supreme Court JUDIS judgment 30879 (11 January 2007)",
    ],
  },

  "tenth-schedule": {
    overview: [
      "The Tenth Schedule contains the anti-defection law. It was inserted by the Constitution (Fifty-second Amendment) Act, 1985, which commenced on 1 March 1985, to check party hopping and the instability it caused. It added Article 102(2) for Parliament and Article 191(2) for State Legislatures.",
      "A member may be disqualified for voluntarily giving up party membership, for voting or abstaining against party directions without permission, or for joining a party after election as an independent or, in the case of a nominated member, after six months. The presiding officer decides such questions in the first instance.",
    ],
    topics: [
      {
        title: "Grounds of disqualification",
        blocks: [
          { kind: "list", items: [
            "An elected member voluntarily giving up membership of the political party on whose ticket they were elected.",
            "Voting or abstaining in the House contrary to a direction from the party or its authorised authority, unless condoned within 15 days.",
            "An independent member joining a political party after election.",
            "A nominated member joining a political party after six months from taking their seat.",
          ] },
        ],
      },
      {
        title: "Split and merger",
        blocks: [
          { kind: "p", text: "Paragraph 3 originally exempted a split by one-third of the members of a legislature party. The Constitution (Ninety-first Amendment) Act, 2003—assented to on 1 January 2004—omitted paragraph 3. Only a merger approved by at least two-thirds of the legislature party now remains as the group exception." },
        ],
      },
      {
        title: "Role of the Speaker or Chairman",
        blocks: [
          { kind: "p", text: "Questions of disqualification go to the Chairman (Rajya Sabha or Legislative Council) or the Speaker (Lok Sabha or Legislative Assembly). In Kihoto Hollohan v. Zachillhu (18 February 1992), a five-judge bench upheld the Schedule but struck down paragraph 7, which had excluded court jurisdiction, because it had not been ratified as required by the proviso to Article 368(2). The presiding officer acts as a tribunal whose decision is subject to review on limited grounds." },
        ],
      },
      {
        title: "The Ninety-first Amendment, 2003",
        blocks: [
          { kind: "p", text: "Besides removing the split exception, the amendment inserted Articles 75(1A) and 164(1A) capping the number of Ministers at 15 per cent of the popular House (with a State minimum of 12), andArticles 75(1B), 164(1B) and 361B debarring a disqualified member from holding remunerative political office until re-election or the end of the term." },
        ],
      },
    ],
    facts: [
      "Fifty-second Amendment, 1985; commenced 1 March 1985.",
      "Ninety-first Amendment, 2003 (assent 1 January 2004) removed the split exception.",
      "Kihoto Hollohan, 18 February 1992: paragraph 7 struck down; rest upheld.",
    ],
    sources: [
      "Constitution of India, Articles 102(2), 191(2) and Tenth Schedule",
      "Constitution (Fifty-second Amendment) Act, 1985; Constitution (Ninety-first Amendment) Act, 2003",
      "Lok Sabha Secretariat, 'Anti-Defection Law' (2005); Kihoto Hollohan v. Zachillhu, Supreme Court JUDIS 12491",
    ],
  },

  "eleventh-schedule": {
    overview: [
      "The Eleventh Schedule lists 29 matters that may be entrusted to Panchayats. It was added by the Constitution (Seventy-third Amendment) Act, 1992, which also inserted Part IX (Articles 243 to 243O) and gave rural local self-government a constitutional status. The amendment came into force on 24 April 1993.",
      "Article 243G says that a State Legislature may, by law, endow Panchayats with powers to prepare plans for economic development and social justice and to implement schemes relating to the 29 matters. The list is an enabling framework: actual devolution depends on State law, and it is not self-executing.",
    ],
    topics: [
      {
        title: "Rural economy and natural resources (1–7)",
        blocks: [
          { kind: "list", items: [
            "Agriculture, including agricultural extension.",
            "Land improvement, land reforms, land consolidation and soil conservation.",
            "Minor irrigation, water management and watershed development.",
            "Animal husbandry, dairying and poultry.",
            "Fisheries.",
            "Social forestry and farm forestry.",
            "Minor forest produce.",
          ] },
        ],
      },
      {
        title: "Rural industries, infrastructure and energy (8–15)",
        blocks: [
          { kind: "list", items: [
            "Small-scale industries, including food processing.",
            "Khadi, village and cottage industries.",
            "Rural housing.",
            "Drinking water.",
            "Fuel and fodder.",
            "Roads, culverts, bridges, ferries, waterways and other means of communication.",
            "Rural electrification, including distribution.",
            "Non-conventional energy sources.",
          ] },
        ],
      },
      {
        title: "Human development and social welfare (16–27)",
        blocks: [
          { kind: "list", items: [
            "Poverty alleviation programme.",
            "Education, including primary and secondary schools.",
            "Technical training and vocational education.",
            "Adult and non-formal education.",
            "Libraries.",
            "Cultural activities.",
            "Markets and fairs.",
            "Health and sanitation, including hospitals, primary health centres and dispensaries.",
            "Family welfare.",
            "Women and child development.",
            "Social welfare, including the handicapped and the mentally retarded.",
            "Welfare of weaker sections, particularly Scheduled Castes and Scheduled Tribes.",
          ] },
        ],
      },
      {
        title: "Other functions (28–29)",
        blocks: [
          { kind: "list", items: [
            "Public distribution system.",
            "Maintenance of community assets.",
          ] },
        ],
      },
    ],
    facts: [
      "Seventy-third Amendment, 1992; in force 24 April 1993.",
      "Article 243G is the link between Part IX and the Eleventh Schedule.",
      "Part IX provides Gram Sabha, three tiers, reservations, five-year terms and Finance Commissions.",
    ],
    sources: [
      "Constitution of India, Article 243G, Part IX and Eleventh Schedule",
      "Constitution (Seventy-third Amendment) Act, 1992; Gazette notification S.O. 267(E), 24 April 1993",
      "Ministry of Panchayati Raj / Ministry of Home Affairs material on the 73rd Amendment",
    ],
  },

  "twelfth-schedule": {
    overview: [
      "The Twelfth Schedule lists 18 functions that may be entrusted to municipalities. It was added by the Constitution (Seventy-fourth Amendment) Act, 1992, together with Part IXA (Articles 243P to 243ZG), and came into force on 1 June 1993.",
      "Article 243W allows a State Legislature to endow municipalities with powers to prepare plans for economic development and social justice and to implement schemes relating to these 18 matters. Like the Eleventh Schedule, it is an enabling list: the actual transfer of functions depends on State legislation.",
    ],
    topics: [
      {
        title: "Planning and land use (1–3)",
        blocks: [
          { kind: "list", items: [
            "Urban planning, including town planning.",
            "Regulation of land-use and construction of buildings.",
            "Planning for economic and social development.",
          ] },
        ],
      },
      {
        title: "Infrastructure and basic services (4–8)",
        blocks: [
          { kind: "list", items: [
            "Roads and bridges.",
            "Water supply for domestic, industrial and commercial purposes.",
            "Public health, sanitation, conservancy and solid waste management.",
            "Fire services.",
            "Urban forestry, protection of the environment and promotion of ecological aspects.",
          ] },
        ],
      },
      {
        title: "Social development and welfare (9–13)",
        blocks: [
          { kind: "list", items: [
            "Safeguarding the interests of weaker sections, including the handicapped and the mentally retarded.",
            "Slum improvement and upgradation.",
            "Urban poverty alleviation.",
            "Urban amenities and facilities such as parks, gardens and playgrounds.",
            "Promotion of cultural, educational and aesthetic aspects.",
          ] },
        ],
      },
      {
        title: "Regulatory and civic functions (14–18)",
        blocks: [
          { kind: "list", items: [
            "Burials and burial grounds; cremations, cremation grounds and electric crematoriums.",
            "Cattle pounds; prevention of cruelty to animals.",
            "Vital statistics, including registration of births and deaths.",
            "Public amenities including street lighting, parking lots, bus stops and public conveniences.",
            "Regulation of slaughterhouses and tanneries.",
          ] },
        ],
      },
    ],
    facts: [
      "Seventy-fourth Amendment, 1992; in force 1 June 1993.",
      "Article 243W links Part IXA to the Twelfth Schedule.",
      "Part IXA provides three types of municipalities, ward committees, reservations, five-year terms and Planning Committees.",
    ],
    sources: [
      "Constitution of India, Article 243W, Part IXA and Twelfth Schedule",
      "Constitution (Seventy-fourth Amendment) Act, 1992",
      "Comptroller and Auditor General, report on the 74th Constitutional Amendment (2021)",
    ],
  },
};

export const scheduleCardSummaries: Record<string, string> = {
  "first-schedule": "Lists the States and Union Territories that constitute India.",
  "second-schedule": "Sets salaries, allowances and privileges of specified constitutional office-holders.",
  "third-schedule": "Prescribes the oaths and affirmations for constitutional office-holders.",
  "fourth-schedule": "Allocates Council of States seats among the States and Union Territories.",
  "fifth-schedule": "Provides for administration of Scheduled Areas and protection of Scheduled Tribes.",
  "sixth-schedule": "Provides autonomous councils for tribal areas in four North-Eastern States.",
  "seventh-schedule": "Distributes legislative powers between the Union and the States through three lists.",
  "eighth-schedule": "Lists the languages recognised by the Constitution.",
  "ninth-schedule": "Validates specified land-reform laws through Article 31B.",
  "tenth-schedule": "Contains the anti-defection rules for Members of Parliament and State Legislatures.",
  "eleventh-schedule": "Lists 29 subjects that may be entrusted to Panchayats under the 73rd Amendment.",
  "twelfth-schedule": "Lists 18 municipal functions under the 74th Amendment.",
};

export const scheduleCardTags: Record<string, string[]> = {
  "first-schedule": ["States", "Union Territories"],
  "second-schedule": ["President", "Governors", "Constitutional Offices"],
  "third-schedule": ["Oaths", "Affirmations"],
  "fourth-schedule": ["Rajya Sabha", "Federal Representation"],
  "fifth-schedule": ["Scheduled Areas", "Scheduled Tribes", "Governor"],
  "sixth-schedule": ["Autonomous Councils", "Tribal Areas", "North-East"],
  "seventh-schedule": ["Union List", "State List", "Concurrent List"],
  "eighth-schedule": ["Languages", "Official Language"],
  "ninth-schedule": ["Article 31B", "Land Reforms"],
  "tenth-schedule": ["Anti-defection", "52nd Amendment"],
  "eleventh-schedule": ["Panchayats", "73rd Amendment", "Rural Development"],
  "twelfth-schedule": ["Municipalities", "74th Amendment", "Urban Planning"],
};
