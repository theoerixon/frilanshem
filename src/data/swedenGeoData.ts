// Swedish geographical data - Counties (Län), Municipalities (Kommuner), and Cities

export interface City {
  name: string;
}

export interface Municipality {
  name: string;
  cities: string[];
}

export interface County {
  name: string;
  municipalities: Record<string, Municipality>;
  // SVG path coordinates for map rendering (simplified centroids)
  center: { x: number; y: number };
}

export const SWEDISH_COUNTIES: Record<string, County> = {
  stockholm: {
    name: "Stockholms län",
    center: { x: 320, y: 280 },
    municipalities: {
      stockholm: { name: "Stockholm", cities: ["Stockholm", "Kista", "Bromma", "Södermalm", "Östermalm"] },
      solna: { name: "Solna", cities: ["Solna", "Hagalund"] },
      sundbyberg: { name: "Sundbyberg", cities: ["Sundbyberg"] },
      nacka: { name: "Nacka", cities: ["Nacka", "Saltsjöbaden"] },
      huddinge: { name: "Huddinge", cities: ["Huddinge", "Flemingsberg"] },
      botkyrka: { name: "Botkyrka", cities: ["Tumba", "Alby", "Hallunda"] },
      haninge: { name: "Haninge", cities: ["Handen", "Vendelsö"] },
      taby: { name: "Täby", cities: ["Täby"] },
      danderyd: { name: "Danderyd", cities: ["Danderyd", "Djursholm"] },
      sollentuna: { name: "Sollentuna", cities: ["Sollentuna", "Tureberg"] },
      jarfalla: { name: "Järfälla", cities: ["Jakobsberg", "Barkarby"] },
      upplands_vasby: { name: "Upplands Väsby", cities: ["Upplands Väsby"] },
      sigtuna: { name: "Sigtuna", cities: ["Sigtuna", "Märsta", "Arlanda"] },
      norrtälje: { name: "Norrtälje", cities: ["Norrtälje", "Rimbo"] },
      vallentuna: { name: "Vallentuna", cities: ["Vallentuna"] },
      osteraker: { name: "Österåker", cities: ["Åkersberga"] },
      varmdo: { name: "Värmdö", cities: ["Gustavsberg"] },
      tyreso: { name: "Tyresö", cities: ["Tyresö"] },
      nynashamn: { name: "Nynäshamn", cities: ["Nynäshamn", "Ösmo"] },
      sodertalje: { name: "Södertälje", cities: ["Södertälje"] },
      salem: { name: "Salem", cities: ["Rönninge"] },
      ekerö: { name: "Ekerö", cities: ["Ekerö"] },
      lidingo: { name: "Lidingö", cities: ["Lidingö"] },
      vaxholm: { name: "Vaxholm", cities: ["Vaxholm"] },
      upplands_bro: { name: "Upplands-Bro", cities: ["Bro", "Kungsängen"] }
    }
  },
  vastra_gotaland: {
    name: "Västra Götalands län",
    center: { x: 180, y: 340 },
    municipalities: {
      goteborg: { name: "Göteborg", cities: ["Göteborg", "Angered", "Majorna", "Hisingen", "Frölunda"] },
      molndal: { name: "Mölndal", cities: ["Mölndal"] },
      partille: { name: "Partille", cities: ["Partille"] },
      kungalv: { name: "Kungälv", cities: ["Kungälv", "Ytterby"] },
      ale: { name: "Ale", cities: ["Nödinge", "Älvängen"] },
      lerum: { name: "Lerum", cities: ["Lerum", "Stenkullen"] },
      harryda: { name: "Härryda", cities: ["Mölnlycke", "Landvetter"] },
      kungsbacka: { name: "Kungsbacka", cities: ["Kungsbacka"] },
      boras: { name: "Borås", cities: ["Borås", "Sjömarken"] },
      trollhattan: { name: "Trollhättan", cities: ["Trollhättan"] },
      vanersborg: { name: "Vänersborg", cities: ["Vänersborg"] },
      uddevalla: { name: "Uddevalla", cities: ["Uddevalla"] },
      lysekil: { name: "Lysekil", cities: ["Lysekil"] },
      stromstad: { name: "Strömstad", cities: ["Strömstad"] },
      skovde: { name: "Skövde", cities: ["Skövde"] },
      lidkoping: { name: "Lidköping", cities: ["Lidköping"] },
      mariestad: { name: "Mariestad", cities: ["Mariestad"] },
      falkoping: { name: "Falköping", cities: ["Falköping"] },
      alingsas: { name: "Alingsås", cities: ["Alingsås"] },
      mark: { name: "Mark", cities: ["Kinna", "Skene"] }
    }
  },
  skane: {
    name: "Skåne län",
    center: { x: 220, y: 470 },
    municipalities: {
      malmo: { name: "Malmö", cities: ["Malmö", "Limhamn", "Bunkeflostrand"] },
      helsingborg: { name: "Helsingborg", cities: ["Helsingborg", "Ödåkra"] },
      lund: { name: "Lund", cities: ["Lund"] },
      kristianstad: { name: "Kristianstad", cities: ["Kristianstad", "Åhus"] },
      landskrona: { name: "Landskrona", cities: ["Landskrona"] },
      trelleborg: { name: "Trelleborg", cities: ["Trelleborg"] },
      ystad: { name: "Ystad", cities: ["Ystad"] },
      eslöv: { name: "Eslöv", cities: ["Eslöv"] },
      hassleholm: { name: "Hässleholm", cities: ["Hässleholm"] },
      angelholm: { name: "Ängelholm", cities: ["Ängelholm"] },
      hoganas: { name: "Höganäs", cities: ["Höganäs"] },
      lomma: { name: "Lomma", cities: ["Lomma", "Bjärred"] },
      staffanstorp: { name: "Staffanstorp", cities: ["Staffanstorp"] },
      svedala: { name: "Svedala", cities: ["Svedala"] },
      vellinge: { name: "Vellinge", cities: ["Vellinge", "Höllviken"] },
      kavlinge: { name: "Kävlinge", cities: ["Kävlinge", "Löddeköpinge"] },
      burlöv: { name: "Burlöv", cities: ["Arlöv"] }
    }
  },
  ostergotland: {
    name: "Östergötlands län",
    center: { x: 270, y: 340 },
    municipalities: {
      linkoping: { name: "Linköping", cities: ["Linköping", "Ljungsbro"] },
      norrkoping: { name: "Norrköping", cities: ["Norrköping"] },
      motala: { name: "Motala", cities: ["Motala"] },
      mjolby: { name: "Mjölby", cities: ["Mjölby"] },
      finspang: { name: "Finspång", cities: ["Finspång"] },
      soderköping: { name: "Söderköping", cities: ["Söderköping"] },
      vadstena: { name: "Vadstena", cities: ["Vadstena"] },
      atvidaberg: { name: "Åtvidaberg", cities: ["Åtvidaberg"] },
      kinda: { name: "Kinda", cities: ["Kisa"] },
      boxholm: { name: "Boxholm", cities: ["Boxholm"] }
    }
  },
  jonkoping: {
    name: "Jönköpings län",
    center: { x: 230, y: 370 },
    municipalities: {
      jonkoping: { name: "Jönköping", cities: ["Jönköping", "Huskvarna"] },
      nassjo: { name: "Nässjö", cities: ["Nässjö"] },
      vetlanda: { name: "Vetlanda", cities: ["Vetlanda"] },
      eksjo: { name: "Eksjö", cities: ["Eksjö"] },
      varnamo: { name: "Värnamo", cities: ["Värnamo"] },
      gislaved: { name: "Gislaved", cities: ["Gislaved", "Anderstorp"] },
      tranås: { name: "Tranås", cities: ["Tranås"] },
      savsjo: { name: "Sävsjö", cities: ["Sävsjö"] }
    }
  },
  kronoberg: {
    name: "Kronobergs län",
    center: { x: 240, y: 400 },
    municipalities: {
      vaxjo: { name: "Växjö", cities: ["Växjö"] },
      ljungby: { name: "Ljungby", cities: ["Ljungby"] },
      almhult: { name: "Älmhult", cities: ["Älmhult"] },
      alvesta: { name: "Alvesta", cities: ["Alvesta"] },
      markaryd: { name: "Markaryd", cities: ["Markaryd"] },
      tingsryd: { name: "Tingsryd", cities: ["Tingsryd"] },
      uppvidinge: { name: "Uppvidinge", cities: ["Åseda"] },
      lessebo: { name: "Lessebo", cities: ["Lessebo"] }
    }
  },
  kalmar: {
    name: "Kalmar län",
    center: { x: 280, y: 390 },
    municipalities: {
      kalmar: { name: "Kalmar", cities: ["Kalmar"] },
      vastervik: { name: "Västervik", cities: ["Västervik"] },
      oskarshamn: { name: "Oskarshamn", cities: ["Oskarshamn"] },
      nybro: { name: "Nybro", cities: ["Nybro"] },
      emmaboda: { name: "Emmaboda", cities: ["Emmaboda"] },
      monsteras: { name: "Mönsterås", cities: ["Mönsterås"] },
      hultsfred: { name: "Hultsfred", cities: ["Hultsfred", "Virserum"] },
      vimmerby: { name: "Vimmerby", cities: ["Vimmerby"] },
      borgholm: { name: "Borgholm", cities: ["Borgholm"] },
      morbylanga: { name: "Mörbylånga", cities: ["Mörbylånga", "Färjestaden"] }
    }
  },
  gotland: {
    name: "Gotlands län",
    center: { x: 340, y: 370 },
    municipalities: {
      gotland: { name: "Gotland", cities: ["Visby", "Hemse", "Slite"] }
    }
  },
  blekinge: {
    name: "Blekinge län",
    center: { x: 260, y: 440 },
    municipalities: {
      karlskrona: { name: "Karlskrona", cities: ["Karlskrona"] },
      karlshamn: { name: "Karlshamn", cities: ["Karlshamn"] },
      ronneby: { name: "Ronneby", cities: ["Ronneby"] },
      solvesborg: { name: "Sölvesborg", cities: ["Sölvesborg"] },
      olofstrom: { name: "Olofström", cities: ["Olofström"] }
    }
  },
  halland: {
    name: "Hallands län",
    center: { x: 180, y: 400 },
    municipalities: {
      halmstad: { name: "Halmstad", cities: ["Halmstad"] },
      varberg: { name: "Varberg", cities: ["Varberg"] },
      falkenberg: { name: "Falkenberg", cities: ["Falkenberg"] },
      kungsbacka: { name: "Kungsbacka", cities: ["Kungsbacka"] },
      laholm: { name: "Laholm", cities: ["Laholm"] },
      hylte: { name: "Hylte", cities: ["Hyltebruk"] }
    }
  },
  varmland: {
    name: "Värmlands län",
    center: { x: 195, y: 260 },
    municipalities: {
      karlstad: { name: "Karlstad", cities: ["Karlstad"] },
      kristinehamn: { name: "Kristinehamn", cities: ["Kristinehamn"] },
      arvika: { name: "Arvika", cities: ["Arvika"] },
      hagfors: { name: "Hagfors", cities: ["Hagfors"] },
      sunne: { name: "Sunne", cities: ["Sunne"] },
      filipstad: { name: "Filipstad", cities: ["Filipstad"] },
      saffle: { name: "Säffle", cities: ["Säffle"] },
      grums: { name: "Grums", cities: ["Grums"] },
      hammare: { name: "Hammarö", cities: ["Skoghall"] },
      forshaga: { name: "Forshaga", cities: ["Forshaga"] },
      munkfors: { name: "Munkfors", cities: ["Munkfors"] },
      storfors: { name: "Storfors", cities: ["Storfors"] },
      torsby: { name: "Torsby", cities: ["Torsby"] },
      årjang: { name: "Årjäng", cities: ["Årjäng"] },
      eda: { name: "Eda", cities: ["Charlottenberg"] },
      kil: { name: "Kil", cities: ["Kil"] }
    }
  },
  orebro: {
    name: "Örebro län",
    center: { x: 240, y: 280 },
    municipalities: {
      orebro: { name: "Örebro", cities: ["Örebro"] },
      karlskoga: { name: "Karlskoga", cities: ["Karlskoga"] },
      kumla: { name: "Kumla", cities: ["Kumla"] },
      hallsberg: { name: "Hallsberg", cities: ["Hallsberg"] },
      lindesberg: { name: "Lindesberg", cities: ["Lindesberg"] },
      nora: { name: "Nora", cities: ["Nora"] },
      askersund: { name: "Askersund", cities: ["Askersund"] },
      degerfors: { name: "Degerfors", cities: ["Degerfors"] },
      lekeberg: { name: "Lekeberg", cities: ["Fjugesta"] },
      ljusnarsberg: { name: "Ljusnarsberg", cities: ["Kopparberg"] },
      hällefors: { name: "Hällefors", cities: ["Hällefors"] },
      laxå: { name: "Laxå", cities: ["Laxå"] }
    }
  },
  vastmanland: {
    name: "Västmanlands län",
    center: { x: 275, y: 260 },
    municipalities: {
      vasteras: { name: "Västerås", cities: ["Västerås"] },
      koeping: { name: "Köping", cities: ["Köping"] },
      sala: { name: "Sala", cities: ["Sala"] },
      arboga: { name: "Arboga", cities: ["Arboga"] },
      fagersta: { name: "Fagersta", cities: ["Fagersta"] },
      hallstahammar: { name: "Hallstahammar", cities: ["Hallstahammar"] },
      surahammar: { name: "Surahammar", cities: ["Surahammar"] },
      kungsör: { name: "Kungsör", cities: ["Kungsör"] },
      norberg: { name: "Norberg", cities: ["Norberg"] },
      skinnskatteberg: { name: "Skinnskatteberg", cities: ["Skinnskatteberg"] }
    }
  },
  dalarna: {
    name: "Dalarnas län",
    center: { x: 230, y: 200 },
    municipalities: {
      falun: { name: "Falun", cities: ["Falun"] },
      borlange: { name: "Borlänge", cities: ["Borlänge"] },
      mora: { name: "Mora", cities: ["Mora"] },
      ludvika: { name: "Ludvika", cities: ["Ludvika"] },
      avesta: { name: "Avesta", cities: ["Avesta"] },
      hedemora: { name: "Hedemora", cities: ["Hedemora"] },
      leksand: { name: "Leksand", cities: ["Leksand"] },
      rattvik: { name: "Rättvik", cities: ["Rättvik"] },
      malung_salen: { name: "Malung-Sälen", cities: ["Malung", "Sälen"] },
      orsa: { name: "Orsa", cities: ["Orsa"] },
      alvdalen: { name: "Älvdalen", cities: ["Älvdalen"] },
      smedjebacken: { name: "Smedjebacken", cities: ["Smedjebacken"] },
      gagnef: { name: "Gagnef", cities: ["Gagnef"] },
      vansbro: { name: "Vansbro", cities: ["Vansbro"] },
      säter: { name: "Säter", cities: ["Säter"] }
    }
  },
  gavleborg: {
    name: "Gävleborgs län",
    center: { x: 280, y: 200 },
    municipalities: {
      gavle: { name: "Gävle", cities: ["Gävle"] },
      sandviken: { name: "Sandviken", cities: ["Sandviken"] },
      hudiksvall: { name: "Hudiksvall", cities: ["Hudiksvall"] },
      soderhamn: { name: "Söderhamn", cities: ["Söderhamn"] },
      bollnas: { name: "Bollnäs", cities: ["Bollnäs"] },
      ljusdal: { name: "Ljusdal", cities: ["Ljusdal"] },
      hofors: { name: "Hofors", cities: ["Hofors"] },
      ockelbo: { name: "Ockelbo", cities: ["Ockelbo"] },
      nordanstig: { name: "Nordanstig", cities: ["Bergsjö"] },
      ovanaker: { name: "Ovanåker", cities: ["Edsbyn"] }
    }
  },
  vasternorrland: {
    name: "Västernorrlands län",
    center: { x: 280, y: 150 },
    municipalities: {
      sundsvall: { name: "Sundsvall", cities: ["Sundsvall"] },
      harnosand: { name: "Härnösand", cities: ["Härnösand"] },
      ornskoldsvik: { name: "Örnsköldsvik", cities: ["Örnsköldsvik"] },
      solleftea: { name: "Sollefteå", cities: ["Sollefteå"] },
      kramfors: { name: "Kramfors", cities: ["Kramfors"] },
      timra: { name: "Timrå", cities: ["Timrå"] },
      ange: { name: "Ånge", cities: ["Ånge"] }
    }
  },
  jamtland: {
    name: "Jämtlands län",
    center: { x: 220, y: 130 },
    municipalities: {
      ostersund: { name: "Östersund", cities: ["Östersund"] },
      are: { name: "Åre", cities: ["Åre", "Duved"] },
      krokom: { name: "Krokom", cities: ["Krokom"] },
      berg: { name: "Berg", cities: ["Svenstavik"] },
      bracke: { name: "Bräcke", cities: ["Bräcke"] },
      harjedalen: { name: "Härjedalen", cities: ["Sveg", "Funäsdalen"] },
      ragunda: { name: "Ragunda", cities: ["Hammarstrand"] },
      stromsund: { name: "Strömsund", cities: ["Strömsund"] }
    }
  },
  vasterbotten: {
    name: "Västerbottens län",
    center: { x: 280, y: 100 },
    municipalities: {
      umea: { name: "Umeå", cities: ["Umeå"] },
      skelleftea: { name: "Skellefteå", cities: ["Skellefteå"] },
      lycksele: { name: "Lycksele", cities: ["Lycksele"] },
      vannas: { name: "Vännäs", cities: ["Vännäs"] },
      nordmaling: { name: "Nordmaling", cities: ["Nordmaling"] },
      robertsfors: { name: "Robertsfors", cities: ["Robertsfors"] },
      vindeln: { name: "Vindeln", cities: ["Vindeln"] },
      bjurholm: { name: "Bjurholm", cities: ["Bjurholm"] },
      asele: { name: "Åsele", cities: ["Åsele"] },
      dorotea: { name: "Dorotea", cities: ["Dorotea"] },
      vilhelmina: { name: "Vilhelmina", cities: ["Vilhelmina"] },
      sorsele: { name: "Sorsele", cities: ["Sorsele"] },
      storuman: { name: "Storuman", cities: ["Storuman"] },
      mala: { name: "Malå", cities: ["Malå"] },
      norsjo: { name: "Norsjö", cities: ["Norsjö"] }
    }
  },
  norrbotten: {
    name: "Norrbottens län",
    center: { x: 310, y: 60 },
    municipalities: {
      lulea: { name: "Luleå", cities: ["Luleå"] },
      pitea: { name: "Piteå", cities: ["Piteå"] },
      boden: { name: "Boden", cities: ["Boden"] },
      kiruna: { name: "Kiruna", cities: ["Kiruna"] },
      gallivare: { name: "Gällivare", cities: ["Gällivare", "Malmberget"] },
      haparanda: { name: "Haparanda", cities: ["Haparanda"] },
      kalix: { name: "Kalix", cities: ["Kalix"] },
      alvsbyn: { name: "Älvsbyn", cities: ["Älvsbyn"] },
      overkalix: { name: "Överkalix", cities: ["Överkalix"] },
      overtornea: { name: "Övertorneå", cities: ["Övertorneå"] },
      pajala: { name: "Pajala", cities: ["Pajala"] },
      jokkmokk: { name: "Jokkmokk", cities: ["Jokkmokk"] },
      arjeplog: { name: "Arjeplog", cities: ["Arjeplog"] },
      arvidsjaur: { name: "Arvidsjaur", cities: ["Arvidsjaur"] }
    }
  },
  uppsala: {
    name: "Uppsala län",
    center: { x: 295, y: 250 },
    municipalities: {
      uppsala: { name: "Uppsala", cities: ["Uppsala"] },
      enkoping: { name: "Enköping", cities: ["Enköping"] },
      osthammar: { name: "Östhammar", cities: ["Östhammar", "Öregrund"] },
      tierp: { name: "Tierp", cities: ["Tierp"] },
      knivsta: { name: "Knivsta", cities: ["Knivsta"] },
      haby_alunda: { name: "Håbo", cities: ["Bålsta"] },
      alvkarleby: { name: "Älvkarleby", cities: ["Skutskär"] },
      hebo: { name: "Heby", cities: ["Heby"] }
    }
  },
  sodermanland: {
    name: "Södermanlands län",
    center: { x: 285, y: 300 },
    municipalities: {
      eskilstuna: { name: "Eskilstuna", cities: ["Eskilstuna"] },
      nykoping: { name: "Nyköping", cities: ["Nyköping"] },
      katrineholm: { name: "Katrineholm", cities: ["Katrineholm"] },
      strangnas: { name: "Strängnäs", cities: ["Strängnäs", "Mariefred"] },
      flen: { name: "Flen", cities: ["Flen"] },
      oxelosund: { name: "Oxelösund", cities: ["Oxelösund"] },
      trosa: { name: "Trosa", cities: ["Trosa"] },
      vingaker: { name: "Vingåker", cities: ["Vingåker"] },
      gnesta: { name: "Gnesta", cities: ["Gnesta"] }
    }
  }
};

// Helper to get county by ID
export function getCountyById(countyId: string): County | undefined {
  return SWEDISH_COUNTIES[countyId];
}

// Helper to get municipality by county and municipality ID
export function getMunicipalityById(countyId: string, municipalityId: string): Municipality | undefined {
  const county = SWEDISH_COUNTIES[countyId];
  return county?.municipalities[municipalityId];
}

// Get county display name by ID
export function getCountyName(countyId: string): string {
  return SWEDISH_COUNTIES[countyId]?.name || countyId;
}

// Get municipality display name by IDs
export function getMunicipalityName(countyId: string, municipalityId: string): string {
  return SWEDISH_COUNTIES[countyId]?.municipalities[municipalityId]?.name || municipalityId;
}

// Get all counties as array for dropdown
export function getCountiesArray(): { id: string; name: string }[] {
  return Object.entries(SWEDISH_COUNTIES).map(([id, county]) => ({
    id,
    name: county.name
  })).sort((a, b) => a.name.localeCompare(b.name, 'sv'));
}

// Get all municipalities for a county as array
export function getMunicipalitiesArray(countyId: string): { id: string; name: string }[] {
  const county = SWEDISH_COUNTIES[countyId];
  if (!county) return [];
  
  return Object.entries(county.municipalities).map(([id, municipality]) => ({
    id,
    name: municipality.name
  })).sort((a, b) => a.name.localeCompare(b.name, 'sv'));
}

// Get all cities for a municipality as array
export function getCitiesArray(countyId: string, municipalityId: string): string[] {
  const municipality = getMunicipalityById(countyId, municipalityId);
  return municipality?.cities.sort((a, b) => a.localeCompare(b, 'sv')) || [];
}
